import {
  PRODUCT_LABELS,
  type NovaGroup,
  type Nutrition,
  type ProductLabel,
} from '../model/inventory';
import { isValidGtin, type Gtin } from '../model/primitives';
import type { ProductSearch, ProductSearchHit } from '../ports';
import { normalizeFoodText } from './match';

const SAFE_IMAGE_PATH = /^[0-9a-z/_.-]{1,180}\.(?:jpe?g|png|webp)$/i;
const VALID_GRADES = new Set(['a', 'b', 'c', 'd', 'e']);
const VALID_LABELS = new Set<string>(PRODUCT_LABELS);
const LIQUID_SIZE = /\d\s*(ml|cl|dl|l)\b/i;

const NUTRITION_KEYS = [
  'energyKcal',
  'fat',
  'saturatedFat',
  'carbohydrates',
  'sugars',
  'fiber',
  'protein',
  'salt',
] as const;

function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  if (!isArray(value)) {
    return false;
  }
  for (const item of value) {
    if (typeof item !== 'string') {
      return false;
    }
  }
  return true;
}

function parseCatalogNutrition(tuple: unknown, size: string | null): Nutrition | undefined {
  if (!isArray(tuple) || tuple.length !== 8) {
    return undefined;
  }
  const fields: Partial<Record<(typeof NUTRITION_KEYS)[number], number>> = {};
  let hasAny = false;
  for (let index = 0; index < 8; index += 1) {
    const value: unknown = tuple[index];
    if (value === null) {
      continue;
    }
    const max = index === 0 ? 1000 : 100;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > max) {
      return undefined;
    }
    const key = NUTRITION_KEYS[index];
    if (key !== undefined) {
      fields[key] = value;
      hasAny = true;
    }
  }
  if (!hasAny) {
    return undefined;
  }
  return {
    basis: size !== null && LIQUID_SIZE.test(size) ? '100ml' : '100g',
    ...fields,
    source: 'off',
  };
}

export interface CatalogProduct {
  gtin?: Gtin;
  name: string;
  brand?: string;
  packSize?: string;
  /** Category hints of the source («yogurts», «Milchprodukte & Eier»). */
  hints: readonly string[];
  /** Shops that sell it («migros», «coop», «aldi» …). */
  shops: readonly string[];
  nutriScore?: 'a' | 'b' | 'c' | 'd' | 'e';
  novaGroup?: NovaGroup;
  labels?: readonly ProductLabel[];
  readyMade?: true;
  allergens?: readonly string[];
  nutrition?: Nutrition;
  imageUrl?: string;
  scans?: number;
}

/**
 * Reads a catalog file (`[id, name, brand, size, hints, shops, meta?]`, ADR-0045) defensively and
 * without per-row Zod allocations so 145k Swiss rows load in < 100 ms on a phone.
 */
export function parseCatalogFile(json: unknown): CatalogProduct[] {
  if (typeof json !== 'object' || json === null || !('products' in json)) {
    return [];
  }
  const rawProducts = json.products;
  if (!isArray(rawProducts)) {
    return [];
  }
  const out: CatalogProduct[] = [];
  for (const raw of rawProducts) {
    if (!isArray(raw) || (raw.length !== 6 && raw.length !== 7)) {
      continue;
    }
    const [id, name, brand, size, hints, shops, rawMeta] = raw;
    if (
      typeof id !== 'string' ||
      typeof name !== 'string' ||
      name.length < 1 ||
      name.length > 120 ||
      (brand !== null && (typeof brand !== 'string' || brand.length > 80)) ||
      (size !== null && (typeof size !== 'string' || size.length > 30)) ||
      !isStringArray(hints) ||
      !isStringArray(shops)
    ) {
      continue;
    }
    const brandValue: string | null = brand;
    const sizeValue: string | null = size;
    if (
      rawMeta !== undefined &&
      (typeof rawMeta !== 'object' || rawMeta === null || isArray(rawMeta))
    ) {
      continue;
    }
    const meta = rawMeta as Record<string, unknown> | undefined;
    if (meta !== undefined) {
      if (meta.n !== undefined && (typeof meta.n !== 'string' || !VALID_GRADES.has(meta.n))) {
        continue;
      }
      if (meta.v !== undefined && meta.v !== 1 && meta.v !== 2 && meta.v !== 3 && meta.v !== 4) {
        continue;
      }
      if (meta.r !== undefined && meta.r !== true) {
        continue;
      }
      if (
        meta.l !== undefined &&
        (!isStringArray(meta.l) || meta.l.some((label) => !VALID_LABELS.has(label)))
      ) {
        continue;
      }
      if (meta.a !== undefined && !isStringArray(meta.a)) {
        continue;
      }
      if (meta.i !== undefined && (typeof meta.i !== 'string' || meta.i.length > 180)) {
        continue;
      }
      if (
        meta.s !== undefined &&
        (typeof meta.s !== 'number' || !Number.isInteger(meta.s) || meta.s < 0)
      ) {
        continue;
      }
    }
    const nutrition = meta?.u === undefined ? undefined : parseCatalogNutrition(meta.u, sizeValue);
    if (meta?.u !== undefined && nutrition === undefined && isArray(meta.u)) {
      // Skip broken u tuple when values violated bounds; an all-null tuple simply yields no nutrition.
      const anyNonNull = meta.u.some((item) => item !== null);
      if (anyNonNull) {
        continue;
      }
    } else if (meta?.u !== undefined && !isArray(meta.u)) {
      continue;
    }
    const imageUrl =
      typeof meta?.i === 'string' && !meta.i.includes('..') && SAFE_IMAGE_PATH.test(meta.i)
        ? `https://images.openfoodfacts.org/images/products/${meta.i}`
        : undefined;
    const nutriScore = meta?.n as CatalogProduct['nutriScore'];
    const novaGroup = meta?.v as NovaGroup | undefined;
    const labels = meta?.l as ProductLabel[] | undefined;
    const allergens = meta?.a as string[] | undefined;
    const scans = meta?.s as number | undefined;
    out.push({
      ...(isValidGtin(id) ? { gtin: id as Gtin } : {}),
      name,
      ...(brandValue === null ? {} : { brand: brandValue }),
      ...(sizeValue === null ? {} : { packSize: sizeValue }),
      hints,
      shops,
      ...(nutriScore === undefined ? {} : { nutriScore }),
      ...(novaGroup === undefined ? {} : { novaGroup }),
      ...(meta?.r === true ? { readyMade: true } : {}),
      ...(labels === undefined || labels.length === 0 ? {} : { labels }),
      ...(allergens === undefined || allergens.length === 0 ? {} : { allergens }),
      ...(nutrition === undefined ? {} : { nutrition }),
      ...(imageUrl === undefined ? {} : { imageUrl }),
      ...(scans === undefined || scans === 0 ? {} : { scans }),
    });
  }
  return out;
}

/** A word of the query found in the product: the same word, a prefix, or a compound that ends with it. */
const fits = (word: string, words: readonly string[]) =>
  words.some(
    (candidate) =>
      candidate === word ||
      (word.length >= 3 && candidate.startsWith(word)) ||
      (word.length >= 4 && candidate.endsWith(word)),
  );

function toHit(product: CatalogProduct): ProductSearchHit {
  return {
    ...(product.gtin === undefined ? {} : { gtin: product.gtin }),
    name: product.name,
    ...(product.brand === undefined ? {} : { brand: product.brand }),
    ...(product.packSize === undefined ? {} : { packSize: product.packSize }),
    ...(product.hints.length === 0 ? {} : { hints: product.hints }),
    ...(product.shops.length === 0 ? {} : { shops: product.shops }),
  };
}

interface IndexedEntry {
  product: CatalogProduct;
  text: string;
  words?: readonly string[];
}

/**
 * Name search in the shipped catalog, on the device (ADR-0045): nothing leaves the phone. Indexes
 * lazily on first search, splits words only on substring candidates, and allocates result objects
 * only for the returned top hits.
 */
export function localCatalogSearch(products: readonly CatalogProduct[]): ProductSearch {
  let indexed: IndexedEntry[] | undefined;
  return {
    searchByName(query, limit) {
      const wanted = normalizeFoodText(query)
        .split(' ')
        .filter((word) => word.length >= 2);
      if (wanted.length === 0) {
        return Promise.resolve([]);
      }
      indexed ??= products.map((product) => ({
        product,
        text: normalizeFoodText(
          product.brand === undefined ? product.name : `${product.name} ${product.brand}`,
        ),
      }));
      const hits: {
        product: CatalogProduct;
        shared: number;
        scans: number;
        wordsCount: number;
      }[] = [];
      for (const entry of indexed) {
        let shared = 0;
        let words = entry.words;
        for (const word of wanted) {
          if (!entry.text.includes(word)) {
            continue;
          }
          words ??= entry.words = entry.text === '' ? [] : entry.text.split(' ');
          if (fits(word, words)) {
            shared += 1;
          }
        }
        if (shared > 0 && words !== undefined) {
          hits.push({
            product: entry.product,
            shared,
            scans: entry.product.scans ?? 0,
            wordsCount: words.length,
          });
        }
      }
      hits.sort(
        (a, b) =>
          b.shared - a.shared ||
          b.scans - a.scans ||
          (b.product.gtin !== undefined ? 1 : 0) - (a.product.gtin !== undefined ? 1 : 0) ||
          a.wordsCount - b.wordsCount,
      );
      return Promise.resolve(hits.slice(0, limit).map((entry) => toHit(entry.product)));
    },
  };
}
