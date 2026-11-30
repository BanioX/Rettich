// Guards the production bundle size in CI (TD-18):
// 1. Initial JavaScript loaded or preloaded by index.html (gzip) stays lean so Start opens fast.
// 2. Service Worker precache (raw bytes in sw.js) stays bounded so offline install stays light;
//    large data (OCR engine, catalog shards) uses runtime caching instead.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = 'apps/web/dist';
const MAX_INITIAL_JS_GZIP = 320 * 1024;
const MAX_PRECACHE_RAW = Math.round(4.7 * 1024 * 1024);

const indexPath = join(DIST, 'index.html');
const swPath = join(DIST, 'sw.js');
if (!existsSync(indexPath) || !existsSync(swPath)) {
  console.error(`Missing ${indexPath} or ${swPath}. Run "pnpm build" first.`);
  process.exit(1);
}

const html = readFileSync(indexPath, 'utf8');
const initialJsFiles = [
  ...new Set([...html.matchAll(/(?:src|href)="\/([^"]+\.js)"/g)].map((match) => match[1])),
];
if (initialJsFiles.length === 0) {
  console.error('No initial JavaScript files found in apps/web/dist/index.html.');
  process.exit(1);
}

let initialJsGzip = 0;
for (const file of initialJsFiles) {
  initialJsGzip += gzipSync(readFileSync(join(DIST, file))).length;
}

const sw = readFileSync(swPath, 'utf8');
const precachedUrls = [...new Set([...sw.matchAll(/url:"([^"]+)"/g)].map((match) => match[1]))];
if (precachedUrls.length === 0) {
  console.error('No precached entries found in apps/web/dist/sw.js.');
  process.exit(1);
}

let precacheRaw = 0;
for (const url of precachedUrls) {
  precacheRaw += statSync(join(DIST, url)).size;
}

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
const mib = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;

const problems = [];
if (initialJsGzip > MAX_INITIAL_JS_GZIP) {
  problems.push(
    `Initial JS (gzip) is ${kib(initialJsGzip)}, exceeding budget ${kib(MAX_INITIAL_JS_GZIP)}.`,
  );
}
if (precacheRaw > MAX_PRECACHE_RAW) {
  problems.push(
    `Service Worker precache is ${mib(precacheRaw)}, exceeding budget ${mib(MAX_PRECACHE_RAW)}.`,
  );
}

if (problems.length > 0) {
  console.error(`Bundle budget exceeded (TD-18):\n${problems.join('\n')}`);
  process.exit(1);
}

process.stdout.write(
  `Bundle budget OK: initial JS ${kib(initialJsGzip)} gzip (<= ${kib(MAX_INITIAL_JS_GZIP)}), ` +
    `precache ${mib(precacheRaw)} across ${String(precachedUrls.length)} files (<= ${mib(MAX_PRECACHE_RAW)}).\n`,
);
