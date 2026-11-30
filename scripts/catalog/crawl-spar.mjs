// Public product facts from SPAR Schweiz (ADR-0045): robots.txt allows `?sitemap=products` and
// `/sortiment/artikel/*` (never fetch URLs with `cHash`, which robots.txt disallows). Facts only
// (name, brand, pack size), no images or marketing texts.
//
//   NODE_USE_ENV_PROXY=1 node scripts/catalog/crawl-spar.mjs out.jsonl [--limit 20]
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Blocked, fetchText, robotsRules, sleep } from './polite.mjs';

const ORIGIN = 'https://www.spar.ch';

const strip = (html) =>
  typeof html === 'string'
    ? html
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/˚/g, '°')
        .replace(/\s+/g, ' ')
        .trim()
    : '';

function normalizeSize(raw) {
  if (raw === '') return null;
  const match =
    /^(\d+(?:[.,]\d+)?(?:\s*x\s*\d+(?:[.,]\d+)?)?)\s*(liter|l|ml|cl|dl|kg|gramm|g|stk\.?|stück)\b/i.exec(
      raw,
    );
  if (match === null) return raw.length <= 25 ? raw : null;
  const unitMap = { liter: 'l', gramm: 'g', stück: 'Stk.', stk: 'Stk.', 'stk.': 'Stk.' };
  const unit = unitMap[match[2].toLowerCase()] ?? match[2].toLowerCase();
  return `${match[1].replace(/\s+/g, ' ')} ${unit}`;
}

export function sparProductOf(page, url) {
  const title = strip(
    /class="m-product-detail__top-content-title"[^>]*>([\s\S]*?)<\/h1>/i.exec(page)?.[1],
  );
  if (title === '') return null;
  const brand =
    strip(/class="m-product-detail__top-content-pretitle"[^>]*>([\s\S]*?)<\/p>/i.exec(page)?.[1]) ||
    null;
  const rawSize = strip(
    /class="m-product-detail__top-content-text"[^>]*>([\s\S]*?)<\/div>/i.exec(page)?.[1],
  );
  const slug = new URL(url).pathname.split('/').filter(Boolean).pop() ?? url;
  return {
    sku: slug.slice(0, 60),
    name: title.slice(0, 120),
    brand: brand === null ? null : brand.slice(0, 80),
    size: normalizeSize(rawSize),
    isFood: /Zutaten|Nährwert/i.test(page),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [out, flag, value] = process.argv.slice(2);
  const limit = flag === '--limit' ? Number(value) : Infinity;
  if (out === undefined) {
    throw new Error('usage: crawl-spar.mjs out.jsonl [--limit n]');
  }
  const allowed = await robotsRules(ORIGIN);
  const sitemapUrl = `${ORIGIN}/sitemap.xml?sitemap=products`;
  if (!allowed(sitemapUrl)) {
    throw new Error('Spar product sitemap disallowed by robots.txt');
  }
  const sitemap = await fetchText(sitemapUrl);
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter(allowed);
  const done = new Set(
    existsSync(out)
      ? readFileSync(out, 'utf8')
          .split('\n')
          .filter(Boolean)
          .map((line) => JSON.parse(line).url)
      : [],
  );
  let count = 0;
  for (const url of urls) {
    if (done.has(url) || count >= limit) continue;
    count += 1;
    await sleep(1500);
    try {
      const product = sparProductOf(await fetchText(url), url);
      appendFileSync(out, `${JSON.stringify({ ...product, url })}\n`);
    } catch (error) {
      if (error instanceof Blocked) throw error;
      appendFileSync(out, `${JSON.stringify({ url, error: String(error).slice(0, 200) })}\n`);
    }
  }
  process.stdout.write(`${String(count)} Spar pages read, ${String(urls.length)} in sitemap\n`);
}
