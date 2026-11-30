import {
  localCatalogSearch,
  parseCatalogFile,
  type CatalogProduct,
  type ProductCatalog,
  type ProductSearch,
} from '@fridgeai/core';

/**
 * The catalog files shipped with the app (ADR-0045, ADR-0104), never a CDN: Open Food Facts in
 * six shards (`off-ch-1..6.json`, 144k Swiss products) and shop websites (`retail-ch.json`).
 */
export const OFF_SHARD_COUNT = 6;

export const CATALOG_URLS = [
  ...Array.from(
    { length: OFF_SHARD_COUNT },
    (_, index) => `${import.meta.env.BASE_URL}catalog/off-ch-${String(index + 1)}.json`,
  ),
  `${import.meta.env.BASE_URL}catalog/retail-ch.json`,
];

export const CATALOG_URL = CATALOG_URLS[0] ?? '/catalog/off-ch-1.json';

type Load = (url: string) => Promise<Response>;

async function loadOne(load: Load, url: string): Promise<CatalogProduct[] | null> {
  try {
    const response = await load(url);
    return response.ok ? parseCatalogFile(await response.json()) : null;
  } catch {
    return null;
  }
}

/**
 * The shipped catalog on the device: a name search and a barcode lookup over the catalog files.
 * Loaded on first use only and kept in memory; the service worker keeps them for offline use.
 * When none of the files can be loaded, the search says `unavailable`, the lookup knows nothing,
 * and both try again next time.
 */
export function shippedCatalog(
  load: Load = (url) => fetch(url, { credentials: 'omit' }),
  urls: readonly string[] = CATALOG_URLS,
): {
  search: ProductSearch;
  lookup: ProductCatalog;
} {
  let ready:
    | Promise<{ all: CatalogProduct[]; byGtin: ReadonlyMap<string, CatalogProduct> } | null>
    | undefined;
  let search: ProductSearch | undefined;
  async function loaded() {
    ready ??= Promise.all(urls.map((url) => loadOne(load, url))).then((parts) => {
      const ok = parts.filter((part): part is CatalogProduct[] => part !== null);
      if (ok.length === 0) {
        return null;
      }
      const all = ok.flat();
      const byGtin = new Map<string, CatalogProduct>();
      for (const entry of all) {
        if (entry.gtin !== undefined && !byGtin.has(entry.gtin)) {
          byGtin.set(entry.gtin, entry);
        }
      }
      return { all, byGtin };
    });
    const found = await ready;
    if (found === null) {
      ready = undefined;
    }
    return found;
  }
  return {
    search: {
      async searchByName(query, limit) {
        const state = await loaded();
        if (state === null) {
          return 'unavailable';
        }
        search ??= localCatalogSearch(state.all);
        return search.searchByName(query, limit);
      },
    },
    // A scan finds Swiss products without Open Food Facts too (ADR-0096), including Nutri-Score,
    // ready-made status and allergens when present in the catalog.
    lookup: {
      async lookupByGtin(gtin) {
        const product = (await loaded())?.byGtin.get(gtin);
        return product === undefined
          ? null
          : {
              gtin,
              name: product.name,
              ...(product.brand === undefined ? {} : { brand: product.brand }),
              ...(product.packSize === undefined ? {} : { packSize: product.packSize }),
              categoryHints: [...product.hints],
              ...(product.nutrition === undefined ? {} : { nutrition: product.nutrition }),
              ...(product.nutriScore === undefined ? {} : { nutriScore: product.nutriScore }),
              ...(product.novaGroup === undefined ? {} : { novaGroup: product.novaGroup }),
              ...(product.labels === undefined ? {} : { labels: [...product.labels] }),
              ...(product.readyMade === undefined ? {} : { readyMade: product.readyMade }),
              ...(product.allergens === undefined ? {} : { allergens: [...product.allergens] }),
              ...(product.imageUrl === undefined ? {} : { imageUrl: product.imageUrl }),
              source: 'off',
            };
      },
    },
  };
}

/** The name search alone, as before. */
export function shippedCatalogSearch(load?: Load, urls?: readonly string[]): ProductSearch {
  return shippedCatalog(load, urls).search;
}
