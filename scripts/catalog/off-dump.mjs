// Streams the Open Food Facts bulk CSV (ODbL, ADR-0045, ADR-0104) in constant memory and writes
// every valid Swiss food product with full metadata (Nutri-Score, NOVA, labels, allergens,
// nutrition per 100 g/ml, image path and scan popularity) to a JSONL file.
//
//   node scripts/catalog/off-dump.mjs out.jsonl [--input cached.tsv.gz]
import {
  appendFileSync,
  createReadStream,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { createGunzip } from 'node:zlib';
import { USER_AGENT } from './polite.mjs';

const DUMP_URL = 'https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz';
const CATALOG_DIR = 'apps/web/public/catalog';
const IMG_PREFIX = 'https://images.openfoodfacts.org/images/products/';
const SAFE_IMG = /^[0-9a-z/_.-]{1,180}\.(?:jpe?g|png|webp)$/i;
const LABEL_ORDER = ['bio', 'vegan', 'vegetarian', 'gluten-free', 'lactose-free'];

const SHOP_PATTERNS = [
  ['migros', /\b(migros|migrolino|voi)\b/i],
  ['coop', /\b(coop)\b/i],
  ['denner', /\b(denner)\b/i],
  ['aldi', /\b(aldi\s*suisse|\baldi\b)\b/i],
  ['lidl', /\b(lidl\s*schweiz|\blidl\b)\b/i],
  ['volg', /\b(volg|prima)\b/i],
  ['spar', /\b(spar|eurospar)\b/i],
  ['landi', /\b(landi)\b/i],
  ['manor', /\b(manor)\b/i],
  ['alnatura', /\b(alnatura)\b/i],
];

const CH_ONLY_STORES =
  /\b(migros|migrolino|voi|coop\s*pronto|denner|volg|landi|manor|aldi\s*suisse|lidl\s*schweiz|globus|ottos|otto's|farmy)\b/i;

const BRAND_TO_SHOP = [
  [
    'migros',
    /\b(m-classic|m classic|m-budget|m budget|migros|anna'?s best|terrasuisse|subito|m-check|migros bio|aha!|sélection|farmer\b|blévita|blevita|frey\b|milette|aproz|elmer\b|micarna|jowa|bischofszell|elsa\b|midor|delica)\b/i,
  ],
  [
    'coop',
    /\b(naturaplan|prix garantie|qualit[eé]\s*&\s*prix|betty bossi|karma\b|fine food|free from|miini region|bell\b|halba|délicorn|delicorn|jamadu|oecoplan|coop)\b/i,
  ],
  ['denner', /\b(denner)\b/i],
  [
    'aldi',
    /\b(aldi\s*suisse|saveurs suisses|retour aux sources|milsani|cucina nobile|moser roth|choceur|rio d'?oro|all seasons|golden seafood|panetteria)\b/i,
  ],
  [
    'lidl',
    /\b(milbona|chef select|solevita|combino|freeway|alesto|pikok|fin carré|fin carre|dulano)\b/i,
  ],
  ['volg', /\b(volg|agri natura|familien preis)\b/i],
  ['spar', /\b(spar natur\*?pur)\b/i],
  ['landi', /\b(landi)\b/i],
  ['manor', /\b(manor)\b/i],
  ['alnatura', /\b(alnatura)\b/i],
];

const READY_TAGS = new Set([
  'desserts',
  'dairy-desserts',
  'cheesecakes',
  'puddings',
  'mousses',
  'tiramisu',
  'meals',
  'prepared-meals',
  'ready-meals',
  'sandwiches',
  'pizzas',
  'lasagnes',
  'frozen-desserts',
]);

function isValidGtin(value) {
  const len = value.length;
  if (len !== 8 && len !== 12 && len !== 13 && len !== 14) return false;
  for (let i = 0; i < len; i += 1) {
    const c = value.charCodeAt(i);
    if (c < 48 || c > 57) return false;
  }
  let sum = 0;
  for (let i = len - 2, pos = 0; i >= 0; i -= 1, pos += 1) {
    sum += (value.charCodeAt(i) - 48) * (pos % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10 === value.charCodeAt(len - 1) - 48;
}

const clean = (s) =>
  typeof s === 'string'
    ? s
        .replace(/\p{Cc}/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : '';

function num(raw, min, max) {
  if (!raw || raw.trim() === '') return null;
  const v = Number(raw);
  if (!Number.isFinite(v) || v < min || v > max) return null;
  return Math.round(v * 10) / 10;
}

/** Detaches a substring from V8's SlicedString parent so a 20 KB TSV line is not retained. */
const unslice = (s) => Buffer.from(s).toString('utf8');

function loadKnownNames() {
  const known = new Map();
  try {
    for (const entry of readdirSync(CATALOG_DIR)) {
      if (!entry.startsWith('off-ch') || !entry.endsWith('.json')) continue;
      const parsed = JSON.parse(readFileSync(`${CATALOG_DIR}/${entry}`, 'utf8'));
      for (const row of parsed.products ?? []) {
        if (typeof row[0] === 'string' && typeof row[1] === 'string' && !/^\d+$/.test(row[1])) {
          known.set(row[0], { name: row[1], shops: row[5] ?? [] });
        }
      }
    }
  } catch {
    // Empty catalog on first build.
  }
  return known;
}

async function openInput(localPath) {
  if (localPath !== undefined) {
    return createReadStream(localPath).pipe(createGunzip());
  }
  const response = await fetch(DUMP_URL, { headers: { 'user-agent': USER_AGENT } });
  if (!response.ok || response.body === null) {
    throw new Error(`Open Food Facts dump failed with HTTP ${String(response.status)}`);
  }
  return Readable.fromWeb(response.body).pipe(createGunzip());
}

const [out, flag, inputPath] = process.argv.slice(2);
if (out === undefined) {
  throw new Error('usage: off-dump.mjs out.jsonl [--input cached.tsv.gz]');
}
writeFileSync(out, '');

const existingDe = loadKnownNames();
const stream = await openInput(flag === '--input' ? inputPath : undefined);
const rl = createInterface({ input: stream, crlfDelay: Infinity });

let cols = null;
let kept = 0;
const seenGtins = new Set();
let buffer = [];

for await (const line of rl) {
  if (cols === null) {
    const names = line.split('\t');
    cols = Object.fromEntries(names.map((name, index) => [name, index]));
    continue;
  }
  const starts76 =
    (line.charCodeAt(0) === 55 && line.charCodeAt(1) === 54) ||
    (line.charCodeAt(0) === 48 && line.charCodeAt(1) === 55 && line.charCodeAt(2) === 54);
  const low = starts76 ? '' : line.toLowerCase();
  if (
    !starts76 &&
    !low.includes('switzerland') &&
    !low.includes('migros') &&
    !low.includes('coop') &&
    !low.includes('denner') &&
    !low.includes('volg') &&
    !low.includes('landi') &&
    !low.includes('manor') &&
    !low.includes('aldi suisse') &&
    !low.includes('lidl schweiz') &&
    !low.includes('alnatura')
  ) {
    continue;
  }

  const parts = line.split('\t');
  const code = unslice(clean(parts[cols.code]));
  if (!isValidGtin(code)) continue;
  const codeKey = BigInt(code);
  if (seenGtins.has(codeKey)) continue;

  const countries = parts[cols.countries_tags] ?? '';
  const storesField = parts[cols.stores] ?? '';
  const brandsField = `${parts[cols.brands] ?? ''} ${parts[cols.brand_owner] ?? ''}`;
  const isGs1Ch = /^76\d{11}$/.test(code);
  const inCh =
    countries.includes('en:switzerland') ||
    isGs1Ch ||
    CH_ONLY_STORES.test(storesField) ||
    CH_ONLY_STORES.test(brandsField);
  if (!inCh) continue;

  const prev = existingDe.get(code);
  const rawName = unslice(
    prev?.name ??
      (clean(parts[cols.product_name]) ||
        clean(parts[cols.abbreviated_product_name]) ||
        clean(parts[cols.generic_name])),
  );
  if (rawName === '' || /^\d+$/.test(rawName) || rawName.length < 2) continue;

  const categoriesTags = [
    ...(parts[cols.categories_tags] ?? '').split(','),
    ...(parts[cols.food_groups_tags] ?? '').split(','),
  ]
    .map((tag) => unslice(tag.trim().replace(/^[a-z]{2}:/, '')))
    .filter(Boolean);

  if (
    categoriesTags.some((tag) =>
      /^(non-food|pet-food|cat-food|dog-food|cosmetics|cleaning|tobacco|cigarettes)/.test(tag),
    )
  ) {
    continue;
  }

  seenGtins.add(codeKey);

  const shops = new Set(prev?.shops ?? []);
  for (const [id, re] of SHOP_PATTERNS) {
    if (re.test(storesField)) shops.add(id);
  }
  for (const [id, re] of BRAND_TO_SHOP) {
    if (re.test(brandsField) || re.test(rawName)) shops.add(id);
  }
  const shopList = [...shops].sort();

  const grade = (parts[cols.nutriscore_grade] ?? '').trim().toLowerCase();
  const n = ['a', 'b', 'c', 'd', 'e'].includes(grade) ? grade : undefined;

  const nova = Number(parts[cols.nova_group]);
  const v = nova === 1 || nova === 2 || nova === 3 || nova === 4 ? nova : undefined;
  const r = nova === 4 || categoriesTags.some((tag) => READY_TAGS.has(tag)) ? true : undefined;

  const labelSet = new Set();
  for (const rawTag of (parts[cols.labels_tags] ?? '').split(',')) {
    const tag = rawTag
      .trim()
      .toLowerCase()
      .replace(/^[a-z]{2}:/, '');
    if (
      tag === 'organic' ||
      tag === 'eu-organic' ||
      tag === 'bio' ||
      tag === 'bio-suisse' ||
      /^ch-bio-\d+$/.test(tag) ||
      tag === 'ab-agriculture-biologique'
    ) {
      labelSet.add('bio');
    } else if (
      tag === 'vegan' ||
      tag === 'european-vegetarian-union-vegan' ||
      tag === 'the-vegan-society'
    ) {
      labelSet.add('vegan');
    } else if (tag === 'vegetarian' || tag === 'european-vegetarian-union-vegetarian') {
      labelSet.add('vegetarian');
    } else if (tag === 'no-gluten' || tag === 'gluten-free') {
      labelSet.add('gluten-free');
    } else if (tag === 'no-lactose' || tag === 'lactose-free') {
      labelSet.add('lactose-free');
    }
  }
  const lList = LABEL_ORDER.filter((lbl) => labelSet.has(lbl));

  const aList = [
    ...new Set(
      `${parts[cols.allergens] ?? ''},${parts[cols.allergens_en] ?? ''}`
        .split(',')
        .map((tag) =>
          unslice(
            tag
              .trim()
              .toLowerCase()
              .replace(/^[a-z]{2}:/, ''),
          ),
        )
        .filter((tag) => /^[a-z][a-z0-9-]{1,40}$/.test(tag)),
    ),
  ].slice(0, 15);

  let kcal = num(parts[cols['energy-kcal_100g']], 0, 1000);
  if (kcal === null) {
    const kj = num(parts[cols['energy-kj_100g']] || parts[cols.energy_100g], 0, 4200);
    if (kj !== null) kcal = Math.round((kj / 4.184) * 10) / 10;
  }
  const uTuple = [
    kcal,
    num(parts[cols.fat_100g], 0, 100),
    num(parts[cols['saturated-fat_100g']], 0, 100),
    num(parts[cols.carbohydrates_100g], 0, 100),
    num(parts[cols.sugars_100g], 0, 100),
    num(parts[cols.fiber_100g], 0, 100),
    num(parts[cols.proteins_100g], 0, 100),
    num(parts[cols.salt_100g], 0, 100),
  ];
  const hasNutr = uTuple.some((item) => item !== null);

  const rawImg = clean(parts[cols.image_small_url]);
  const relCandidate = rawImg.startsWith(IMG_PREFIX) ? rawImg.slice(IMG_PREFIX.length) : '';
  const imgRel =
    relCandidate !== '' && !relCandidate.includes('..') && SAFE_IMG.test(relCandidate)
      ? unslice(relCandidate)
      : undefined;

  const scansRaw = Number(parts[cols.unique_scans_n]);
  const s = Number.isInteger(scansRaw) && scansRaw > 0 ? scansRaw : undefined;

  const meta = {
    ...(n === undefined ? {} : { n }),
    ...(v === undefined ? {} : { v }),
    ...(r === undefined ? {} : { r }),
    ...(lList.length === 0 ? {} : { l: lList }),
    ...(aList.length === 0 ? {} : { a: aList }),
    ...(hasNutr ? { u: uTuple } : {}),
    ...(imgRel === undefined ? {} : { i: imgRel }),
    ...(s === undefined ? {} : { s }),
  };

  const brandRaw = clean((parts[cols.brands] ?? '').split(',')[0]).slice(0, 80);
  const sizeRaw = clean(parts[cols.quantity]).slice(0, 30);
  const brandClean = brandRaw === '' ? null : unslice(brandRaw);
  const sizeClean = sizeRaw === '' ? null : unslice(sizeRaw);
  const uniqueHints = [...new Set(categoriesTags)].slice(-4);

  const row =
    Object.keys(meta).length > 0
      ? [code, rawName.slice(0, 120), brandClean, sizeClean, uniqueHints, shopList, meta]
      : [code, rawName.slice(0, 120), brandClean, sizeClean, uniqueHints, shopList];

  buffer.push(JSON.stringify(row));
  if (buffer.length >= 2000) {
    appendFileSync(out, `${buffer.join('\n')}\n`);
    buffer = [];
  }
  kept += 1;
}
if (buffer.length > 0) {
  appendFileSync(out, `${buffer.join('\n')}\n`);
}
process.stdout.write(`off-dump: ${String(kept)} Swiss products written\n`);
