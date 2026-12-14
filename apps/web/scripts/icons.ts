/**
 * Makes the app icons from the geometry of the ONESTRAND mark in the colours of the app (ADR-0114,
 * docs/marke.md): the Möbius band of the house, its human strand in Elfenbein and its machine strand
 * in mint, on a Smaragd tile, the ground of the earlier icon. Nothing is drawn by hand.
 *
 *   node scripts/icons.ts [path to a checkout of BanioX/onestrand]   (default: ../onestrand)
 *
 * The brand repository is copied (`git archive`) into a temporary folder, so the checkout stays as
 * it is. In the copy, `ribbonTone` in `strand-core.js` gets the tones of the app instead of silver
 * and blue; then the house's own generator (`tools/build-assets.mjs`) writes the flat band, and this
 * script puts it on Smaragd and photographs it with Chromium:
 *
 * - icon.svg (the band on a rounded tile: favicon, sidebar, lock screen, PDF)
 * - favicon-32.png (32 px, for browsers without SVG favicons)
 * - apple-touch-icon.png (180 px, full bleed: iOS rounds the corners itself)
 * - icon-192.png and icon-512.png (Android and desktop installs, full bleed)
 * - icon-maskable-512.png (the band inside the 80 % safe zone)
 *
 * The files are committed; run this again only when the mark or the colours change. Set
 * PW_CHROMIUM_EXECUTABLE if Playwright's own Chromium is not installed.
 */
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';

/** Smaragd, the ground of the icon (brand-700). */
const TILE = '#135e42';
/**
 * The two strands as [shade, light] in linear 0–1 RGB, in place of the house's silver and blue:
 * Elfenbein (#F8F6F1) for the human strand, mint from brand-400 (#59A884) to brand-100 (#D7F1E3)
 * for the machine strand.
 */
const HUMAN = [
  [0.62, 0.6, 0.55],
  [0.97, 0.965, 0.945],
];
const MACHINE = [
  [0.35, 0.66, 0.52],
  [0.84, 0.95, 0.89],
];

const repoRoot = resolve(import.meta.dirname, '..', '..', '..');
const publicDir = resolve(import.meta.dirname, '..', 'public');
const brandRepo = resolve(process.argv[2] ?? join(repoRoot, '..', 'onestrand'));

const lerps = ([shade, light]: number[][]) =>
  `[${[0, 1, 2].map((i) => `lerp(${String(shade?.[i])}, ${String(light?.[i])}, light)`).join(', ')}]`;

const work = await mkdtemp(join(tmpdir(), 'onestrand-mark-'));
try {
  const archive = execFileSync('git', ['-C', brandRepo, 'archive', 'HEAD'], {
    maxBuffer: 1 << 28,
  });
  execFileSync('tar', ['-x', '-C', work], { input: archive });

  const corePath = join(work, 'site/assets/js/strand-core.js');
  const core = await readFile(corePath, 'utf8');
  const tones = /( {2}const silver = )\[[^\n]*\];\n( {2}const blue = )\[[^\n]*\];/;
  if (!tones.test(core)) {
    throw new Error('ribbonTone in strand-core.js has changed; update scripts/icons.ts');
  }
  await writeFile(corePath, core.replace(tones, `$1${lerps(HUMAN)};\n$2${lerps(MACHINE)};`));
  // Vector marks only: the generator needs no dependency for these.
  execFileSync(process.execPath, ['tools/build-assets.mjs'], { cwd: work, stdio: 'ignore' });

  const mark = (await readFile(join(work, 'site/assets/img/favicon.svg'), 'utf8')).replace(
    /<rect [^>]*fill="#000"[^>]*\/>/,
    `<rect width="100" height="100" rx="22" fill="${TILE}" stroke="none"/>`,
  );
  if (!mark.includes(TILE)) throw new Error('No tile found in favicon.svg of the brand repository');
  await writeFile(join(publicDir, 'icon.svg'), mark);
  process.stdout.write('icon.svg\n');

  // Full bleed: the platform rounds the corners. Maskable: the band shrinks into the safe zone.
  const square = mark.replace(/rx="22"/, 'rx="0"');
  const maskable = square
    .replace(/(<rect [^>]*\/>)/, '$1<g transform="translate(10 10) scale(0.8)">')
    .replace('</svg>', '</g></svg>');

  const executablePath = process.env.PW_CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const icons = [
    { file: 'favicon-32.png', size: 32, svg: mark },
    { file: 'apple-touch-icon.png', size: 180, svg: square },
    { file: 'icon-192.png', size: 192, svg: square },
    { file: 'icon-512.png', size: 512, svg: square },
    { file: 'icon-maskable-512.png', size: 512, svg: maskable },
  ];
  try {
    for (const { file, size, svg } of icons) {
      const page = await browser.newPage({ viewport: { width: size, height: size } });
      const source = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
      await page.setContent(
        `<body style="margin:0"><img src="${source}" width="${String(size)}" height="${String(size)}" style="display:block"></body>`,
      );
      await page.locator('img').evaluate((image: HTMLImageElement) => image.decode());
      await page.screenshot({ path: join(publicDir, file), type: 'png', omitBackground: true });
      await page.close();
      process.stdout.write(`${file} (${String(size)} px)\n`);
    }
  } finally {
    await browser.close();
  }
} finally {
  await rm(work, { recursive: true, force: true });
}
