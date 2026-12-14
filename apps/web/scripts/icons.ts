/**
 * Makes the app icons from the geometry of the ONESTRAND mark (ADR-0112, docs/marke.md): the
 * Möbius band on black, the same band the ONESTRAND website animates. Nothing is drawn by hand.
 *
 *   node scripts/icons.ts [path to a checkout of BanioX/onestrand]   (default: ../onestrand)
 *
 * The brand repository is copied (`git archive`) into a temporary folder, so the checkout stays as
 * it is. Its own generator (`tools/build-assets.mjs`) writes the vector mark; its render page
 * (`tools/render.html`) draws the band in 3D, which this script photographs with Chromium:
 *
 * - icon.svg (the band on a black tile: favicon, sidebar, lock screen, PDF)
 * - favicon-32.png (32 px, for browsers without SVG favicons)
 * - apple-touch-icon.png (180 px, full bleed: iOS rounds the corners itself)
 * - icon-192.png and icon-512.png (Android and desktop installs)
 * - icon-maskable-512.png (the band inside the 80 % safe zone)
 *
 * The files are committed; run this again only when the mark changes. Set PW_CHROMIUM_EXECUTABLE
 * if Playwright's own Chromium is not installed.
 */
import { execFileSync } from 'node:child_process';
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const repoRoot = resolve(import.meta.dirname, '..', '..', '..');
const publicDir = resolve(import.meta.dirname, '..', 'public');
const brandRepo = resolve(process.argv[2] ?? join(repoRoot, '..', 'onestrand'));

const work = await mkdtemp(join(tmpdir(), 'onestrand-mark-'));
try {
  const archive = execFileSync('git', ['-C', brandRepo, 'archive', 'HEAD'], {
    maxBuffer: 1 << 28,
  });
  execFileSync('tar', ['-x', '-C', work], { input: archive });
  // Vector marks only: the generator needs no dependency for these.
  execFileSync(process.execPath, ['tools/build-assets.mjs'], { cwd: work, stdio: 'ignore' });
  await copyFile(join(work, 'site/assets/img/favicon.svg'), join(publicDir, 'icon.svg'));
  process.stdout.write('icon.svg\n');

  const types: Record<string, string> = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.json': 'application/json',
  };
  const server = createServer((request, response) => {
    const path = normalize(new URL(request.url ?? '/', 'http://x').pathname).replace(/^[/\\]+/, '');
    readFile(join(work, path)).then(
      (body) => {
        response.writeHead(200, {
          'content-type': types[extname(path)] ?? 'application/octet-stream',
        });
        response.end(body);
      },
      () => {
        response.writeHead(404);
        response.end();
      },
    );
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : 0;

  const executablePath = process.env.PW_CHROMIUM_EXECUTABLE;
  // WebGL without a graphics card: the band is drawn in software.
  const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  const browser = await chromium.launch(executablePath ? { executablePath, args } : { args });
  const icons = [
    { file: 'favicon-32.png', size: 32, scene: 'scene=icon' },
    { file: 'apple-touch-icon.png', size: 180, scene: 'scene=app' },
    { file: 'icon-192.png', size: 192, scene: 'scene=app' },
    { file: 'icon-512.png', size: 512, scene: 'scene=app' },
    { file: 'icon-maskable-512.png', size: 512, scene: 'scene=app&maskable=1' },
  ];
  try {
    for (const { file, size, scene } of icons) {
      const page = await browser.newPage({ viewport: { width: size, height: size } });
      page.on('pageerror', (e) => process.stderr.write(`pageerror: ${e.message}\n`));
      await page.goto(`http://127.0.0.1:${String(port)}/tools/render.html?${scene}`);
      await page.waitForFunction(() => (window as { __ready?: boolean }).__ready === true);
      await page.screenshot({ path: join(publicDir, file), type: 'png' });
      await page.close();
      process.stdout.write(`${file} (${String(size)} px)\n`);
    }
  } finally {
    await browser.close();
    server.close();
  }
} finally {
  await rm(work, { recursive: true, force: true });
}
