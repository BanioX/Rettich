import { z } from 'zod';
import {
  NovaGroupSchema,
  NutritionSchema,
  ProductLabelSchema,
  type NovaGroup,
  type Nutrition,
  type ProductLabel,
} from '../model/inventory';
import { GtinSchema, type Gtin } from '../model/primitives';
import type { ProductSearch, ProductSearchHit } from '../ports';
import { normalizeFoodText } from './match';

const Num = z.number().nullable();

/**
 * Optional facts in a catalog row (`[id, name, brand, size, hints, shops, meta?]`), so a scan or
 * name search knows full nutrition, Nutri-Score, NOVA group, labels, ready-made status, allergens,
 * image path and scan popularity offline without asking the network.
 */
const MetaSchema = z.object({
  n: z.enum(['a', 'b', 'c', 'd', 'e']).optional(),
  v: NovaGroupSchema.optional(),
  r: z.literal(true).optional(),
  l: z.array(ProductLabelSchema).optional(),
  a: z.array(z.string()).optional(),
  /** `[energyKcal, fat, saturatedFat, carbohydrates, sugars, fiber, protein, salt]` per 100 g/ml. */
  u: z.tuple([Num, Num, Num, Num, Num, Num, Num, Num]).optional(),
  /** Relative path under `https://images.openfoodfacts.org/images/products/`. */
  i: z.string().max(180).optional(),
  /** Real scan popularity in Open Food Facts, for tie-breaking common everyday products first. */
  s: z.int().min(0).optional(),
});

/**
 * One product of a catalog file the app ships (ADR-0045): `[id, name, brand, size, hints, shops, meta?]`.
 * The id is a barcode for Open Food Facts rows, a shop number (`aldi:…`, `spar:…`) for shop websites.
 */
const BaseCells = [
  z.string(),
  z.string().min(1).max(120),
  z.string().max(80).nullable(),
  z.string().max(30).nullable(),
  z.array(z.string()),
  z.array(z.string()),
] as const;
const RowSchema = z.union([z.tuple([...BaseCells]), z.tuple([...BaseCells, MetaSchema])]);
const FileSchema = z.object({ products: z.array(z.unknown()) });

const SAFE_IMAGE_PATH = /^(?!.*\.\.)[0-9a-z/_.-]{1,180}\.(?:jpe?g|png|webp)$/i;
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

function parseCatalogNutrition(
  tuple: readonly (number | null)[] | undefined,
  size: string | null,
): Nutrition | undefined {
  if (tuple === undefined) {
    return undefined;
  }
  const fields: Record<string, number> = {};
  NUTRITION_KEYS.forEach((key, index) => {
    const value = tuple[index];
    if (typeof value === 'number') {
      fields[key] = value;
    }
  });
  if (Object.keys(fields).length === 0) {
    return undefined;
  }
  const liquid = /\d\s*(ml|cl|dl|l)\b/i.test(size ?? '');
  const parsed = NutritionSchema.safeParse({
    basis: liquid ? '100ml' : '100g',
    ...fields,
    source: 'off',
  });
  return parsed.success ? parsed.data : undefined;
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

/** Reads a catalog file defensively: a broken file is an empty catalog, a broken row is skipped. */
export function parseCatalogFile(json: unknown): CatalogProduct[] {
  const file = FileSchema.safeParse(json);
  if (!file.success) {
    return [];
  }
  return file.data.products.flatMap((raw) => {
    const row = RowSchema.safeParse(raw);
    if (!row.success) {
      return [];
    }
    const [id, name, brand, size, hints, shops, meta] = row.data;
    const gtin = GtinSchema.safeParse(id);
    const nutrition = parseCatalogNutrition(meta?.u, size);
    const imageUrl =
      meta?.i !== undefined && SAFE_IMAGE_PATH.test(meta.i)
        ? `https://images.openfoodfacts.org/images/products/${meta.i}`
        : undefined;
    return [
      {
        ...(gtin.success ? { gtin: gtin.data } : {}),
        name,
        ...(brand === null ? {} : { brand }),
        ...(size === null ? {} : { packSize: size }),
        hints,
        shops,
        ...(meta?.n === undefined ? {} : { nutriScore: meta.n }),
        ...(meta?.v === undefined ? {} : { novaGroup: meta.v }),
        ...(meta?.r === undefined ? {} : { readyMade: meta.r }),
        ...(meta?.l === undefined || meta.l.length === 0 ? {} : { labels: meta.l }),
        ...(meta?.a === undefined || meta.a.length === 0 ? {} : { allergens: meta.a }),
        ...(nutrition === undefined ? {} : { nutrition }),
        ...(imageUrl === undefined ? {} : { imageUrl }),
        ...(meta?.s === undefined || meta.s === 0 ? {} : { scans: meta.s }),
      },
    ];
  });
}

/** A word of the query found in the product: the same word, a prefix, or a compound that ends with it. */
const fits = (word: string, text: string, words: readonly string[]) =>
  text.includes(word) &&
  words.some(
    (candidate) =>
      candidate === word ||
      (word.length >= 3 && candidate.startsWith(word)) ||
      (word.length >= 4 && candidate.endsWith(word)),
  );

/**
 * Name search in the shipped catalog, on the device (ADR-0045): nothing leaves the phone. Indexes
 * both barcode rows (`off-ch*.json`) and shop-website rows (`retail-ch.json`), and ranks by shared
 * words, everyday scan popularity and concise product names.
 */
export function localCatalogSearch(products: readonly CatalogProduct[]): ProductSearch {
  const indexed = products.map((product) => {
    const text = normalizeFoodText(`${product.name} ${product.brand ?? ''}`);
    const words = text.split(' ').filter((word) => word !== '');
    return {
      hit: {
        ...(product.gtin === undefined ? {} : { gtin: product.gtin }),
        name: product.name,
        ...(product.brand === undefined ? {} : { brand: product.brand }),
        ...(product.packSize === undefined ? {} : { packSize: product.packSize }),
        ...(product.hints.length === 0 ? {} : { hints: product.hints }),
        ...(product.shops.length === 0 ? {} : { shops: product.shops }),
      } satisfies ProductSearchHit,
      text,
      words,
      scans: product.scans ?? 0,
    };
  });
  return {
    searchByName(query, limit) {
      const wanted = normalizeFoodText(query)
        .split(' ')
        .filter((word) => word.length >= 2);
      if (wanted.length === 0) {
        return Promise.resolve([]);
      }
      const hits: { hit: ProductSearchHit; shared: number; scans: number; wordsCount: number }[] =
        [];
      for (const entry of indexed) {
        let shared = 0;
        for (const word of wanted) {
          if (fits(word, entry.text, entry.words)) {
            shared += 1;
          }
        }
        if (shared > 0) {
          hits.push({
            hit: entry.hit,
            shared,
            scans: entry.scans,
            wordsCount: entry.words.length,
          });
        }
      }
      hits.sort(
        (a, b) =>
          b.shared - a.shared ||
          b.scans - a.scans ||
          (b.hit.gtin !== undefined ? 1 : 0) - (a.hit.gtin !== undefined ? 1 : 0) ||
          a.wordsCount - b.wordsCount,
      );
      return Promise.resolve(hits.slice(0, limit).map((entry) => entry.hit));
    },
  };
}
