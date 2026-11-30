// Builds the catalog files the app loads (ADR-0045, ADR-0104) from the raw crawls:
//   apps/web/public/catalog/off-ch-1..6.json  Open Food Facts, ODbL, with barcodes and full facts
//   apps/web/public/catalog/retail-ch.json    facts from shop websites (ALDI SUISSE, SPAR Schweiz)
// One product per line, so a refresh shows as a readable diff, and sharded under 5 MB per file.
//
//   node scripts/catalog/build.mjs <off.jsonl|-> <aldi.jsonl|-> [spar.jsonl|-]
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const [offFile, aldiFile, sparFile = '-'] = process.argv.slice(2);
if (offFile === undefined || aldiFile === undefined) {
  throw new Error('usage: build.mjs <off.jsonl|-> <aldi.jsonl|-> [spar.jsonl|-]');
}
const OUT = 'apps/web/public/catalog';
const SHARD_COUNT = 6;
const today = new Date().toISOString().slice(0, 10);

const lines = (file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));

const clean = (text) =>
  typeof text === 'string' && text.trim() !== '' ? text.replace(/\s+/g, ' ').trim() : null;

function buildOffRows(file) {
  const byCode = new Map();
  for (const item of lines(file)) {
    if (Array.isArray(item)) {
      if (typeof item[0] === 'string' && typeof item[1] === 'string' && !byCode.has(item[0])) {
        byCode.set(item[0], item);
      }
      continue;
    }
    const name = clean(item.product_name_de) ?? clean(item.product_name);
    if (!/^\d{8,14}$/.test(item.code ?? '') || name === null) continue;
    const known = byCode.get(item.code);
    if (known !== undefined) {
      const merged = new Set([...known[5], item._store].filter(Boolean));
      known[5] = [...merged].sort();
      continue;
    }
    byCode.set(item.code, [
      item.code,
      name.slice(0, 120),
      clean(item.brands?.split(',')[0])?.slice(0, 80) ?? null,
      clean(item.quantity)?.slice(0, 30) ?? null,
      (item.categories_tags ?? []).slice(-3).map((tag) => tag.replace(/^\w\w:/, '')),
      item._store ? [item._store] : [],
    ]);
  }
  return [...byCode.values()].sort(
    (a, b) => a[1].localeCompare(b[1], 'de') || a[0].localeCompare(b[0]),
  );
}

const ALDI_FOOD = new Set([
  'Vorräte',
  'Fleisch',
  'Fisch',
  'Milchprodukte & Eier',
  'Gekühlte Produkte',
  'Tiefgekühlte Produkte',
  'Brot & Backwaren',
  'Frühstück',
  'Süssigkeiten & Snacks',
  'Alkoholfreie Getränke',
  'Alkohol & Tabakwaren',
  'Grillen',
  'Vegetarisch & Vegan',
  'Gourmet',
  'Saveurs Suisses',
  'Retour aux sources (Bio)',
  'Früchte & Gemüse',
]);

const SPAR_NON_FOOD =
  /(reiniger|reinigungstücher|waschmittel|weichspüler|spülmittel|geschirrspül|entkalker|wc-|toipa|toilettenpapier|haushaltspapier|taschentücher|kosmetiktücher|feuchttücher|windeln|slipeinlagen|binden|tampons|watte|pflaster|seife|dusch|shampoo|spülung|zahnpasta|zahnbürste|mundspülung|deo\b|handcreme|bodylotion|lippenpflege|rasier|kerze|teelicht|zündhölzer|feuerzeug|alufolie|frischhaltefolie|backpapier|gefrierbeutel|abfallsack|kehrichtsack|schwamm|scheuer|putz|katzen|hunde|tiernahrung|vogelfutter|streu\b|batterie|glühbirne|blumen|pflanzenerde|universalerde|dünger|holzkohle|anzünder)/i;

function existingRetailPrefix(prefix) {
  const path = `${OUT}/retail-ch.json`;
  if (!existsSync(path)) return [];
  const parsed = JSON.parse(readFileSync(path, 'utf8'));
  return (parsed.products ?? []).filter(
    (row) => Array.isArray(row) && typeof row[0] === 'string' && row[0].startsWith(`${prefix}:`),
  );
}

const aldiRows =
  aldiFile === '-'
    ? existingRetailPrefix('aldi')
    : lines(aldiFile)
        .filter((row) => clean(row.name) !== null && row.sku !== undefined)
        .filter((row) => (row.categories ?? []).some((category) => ALDI_FOOD.has(category)))
        .map((row) => [
          `aldi:${row.sku}`,
          clean(row.name).slice(0, 120),
          clean(row.brand)?.slice(0, 80) ?? null,
          clean(row.size)?.slice(0, 30) ?? null,
          (row.categories ?? []).filter((category) => category !== 'Aktionen').slice(0, 3),
          ['aldi'],
        ]);

const sparRows =
  sparFile === '-'
    ? existingRetailPrefix('spar')
    : lines(sparFile)
        .filter((row) => clean(row.name) !== null && row.sku !== undefined)
        .filter(
          (row) => row.isFood === true || !SPAR_NON_FOOD.test(`${row.name} ${row.brand ?? ''}`),
        )
        .map((row) => {
          const name = clean(row.name).slice(0, 120);
          const brand = clean(row.brand)?.slice(0, 80) ?? null;
          const size = clean(row.size)?.slice(0, 30) ?? null;
          const isBio = /\bbio\b/i.test(`${name} ${brand ?? ''}`);
          return isBio
            ? [`spar:${row.sku}`, name, brand, size, [], ['spar'], { l: ['bio'] }]
            : [`spar:${row.sku}`, name, brand, size, [], ['spar']];
        });

const write = (file, header, rows) => {
  writeFileSync(
    `${OUT}/${file}`,
    `{${Object.entries(header)
      .map(([key, value]) => `${JSON.stringify(key)}:${JSON.stringify(value)}`)
      .join(',')},"columns":["id","name","brand","size","hints","shops","meta?"],"products":[\n` +
      rows.map((row) => JSON.stringify(row)).join(',\n') +
      '\n]}\n',
  );
  process.stdout.write(`${file}: ${String(rows.length)} products\n`);
};

if (offFile !== '-') {
  const off = buildOffRows(offFile);
  const perShard = Math.ceil(off.length / SHARD_COUNT);
  for (let index = 0; index < SHARD_COUNT; index += 1) {
    const slice = off.slice(index * perShard, (index + 1) * perShard);
    write(
      `off-ch-${String(index + 1)}.json`,
      {
        built: today,
        shard: index + 1,
        shards: SHARD_COUNT,
        source: 'Open Food Facts, https://world.openfoodfacts.org',
        license: 'Open Database License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/',
      },
      slice,
    );
  }
  if (existsSync(`${OUT}/off-ch.json`)) {
    rmSync(`${OUT}/off-ch.json`);
  }
}

if (aldiFile !== '-' || sparFile !== '-') {
  const seenIds = new Set();
  const retail = [...aldiRows, ...sparRows]
    .filter((row) => {
      if (seenIds.has(row[0])) return false;
      seenIds.add(row[0]);
      return true;
    })
    .sort((a, b) => a[1].localeCompare(b[1], 'de') || a[0].localeCompare(b[0]));
  write(
    'retail-ch.json',
    {
      built: today,
      source: 'Public product pages of www.aldi-suisse.ch and www.spar.ch (facts only, ADR-0045)',
    },
    retail,
  );
}
