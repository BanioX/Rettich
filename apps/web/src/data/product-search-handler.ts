import {
  categoryById,
  CONTRACT_V1,
  fallbackCategory,
  matchCategoryByName,
  normalizeFoodText,
  type OperationOutput,
} from '@fridgeai/core';
import type { Handler, HandlerContext } from './command';

type Found = OperationOutput<'products.search'>['products'][number];

/** Every typed word appears in the text («coop gipfeli» finds «Gipfeli», brand «Coop»). */
function matchesAllWords(query: string, text: string): boolean {
  const haystack = ` ${normalizeFoodText(text)} `;
  return normalizeFoodText(query)
    .split(' ')
    .filter((word) => word !== '')
    .every((word) => haystack.includes(word));
}

/**
 * `products.search`: the household's own products first (known names, no network), then the
 * shipped Swiss catalog on the device (TD-17), and only when more hits are wanted and allowed,
 * Open Food Facts over the network.
 */
export function createProductSearchHandler({ db, search, localSearch }: HandlerContext) {
  const toFound = (
    hits: readonly {
      gtin?: Found['gtin'];
      name: string;
      brand?: string;
      packSize?: string;
      hints?: readonly string[];
    }[],
    source: 'catalog' | 'off',
    seenGtins: Set<string>,
    seenNames: Set<string>,
  ): Found[] => {
    const out: Found[] = [];
    for (const hit of hits) {
      const key = normalizeFoodText(`${hit.name} ${hit.brand ?? ''} ${hit.packSize ?? ''}`);
      if ((hit.gtin !== undefined && seenGtins.has(hit.gtin)) || seenNames.has(key)) {
        continue;
      }
      if (hit.gtin !== undefined) {
        seenGtins.add(hit.gtin);
      }
      seenNames.add(key);
      out.push({
        ...(hit.gtin === undefined ? {} : { gtin: hit.gtin }),
        name: hit.name,
        ...(hit.brand === undefined ? {} : { brand: hit.brand }),
        ...(hit.packSize === undefined ? {} : { packSize: hit.packSize }),
        categoryId: (
          matchCategoryByName(hit.name) ??
          matchCategoryByName((hit.hints ?? []).join(' ')) ??
          fallbackCategory()
        ).id,
        source,
      });
    }
    return out;
  };

  const searchProducts: Handler<'products.search'> = async (raw) => {
    const input = CONTRACT_V1['products.search'].input.parse(raw);
    const own: Found[] = (
      await db.products.where('householdId').equals(input.householdId).toArray()
    )
      .filter(
        (product) =>
          product.deletedAt === undefined &&
          matchesAllWords(input.query, `${product.name} ${product.brand ?? ''}`),
      )
      .slice(0, input.limit)
      .map((product) => ({
        name: product.name,
        categoryId: (categoryById(product.categoryId) ?? fallbackCategory()).id,
        source: 'household' as const,
        ...(product.gtin === undefined ? {} : { gtin: product.gtin }),
        ...(product.brand === undefined ? {} : { brand: product.brand }),
        ...(product.packSize === undefined ? {} : { packSize: product.packSize }),
      }));
    if (input.scope === 'household' || (localSearch === undefined && search === undefined)) {
      return { products: own, openDatabase: 'none' };
    }
    const seenGtins = new Set(
      own.flatMap((product) => (product.gtin === undefined ? [] : [product.gtin])),
    );
    const seenNames = new Set(
      own.map((product) =>
        normalizeFoodText(`${product.name} ${product.brand ?? ''} ${product.packSize ?? ''}`),
      ),
    );
    const shipped =
      localSearch === undefined
        ? []
        : await localSearch.searchByName(input.query, Math.max(input.limit * 5, 50));
    const fromCatalog =
      shipped === 'unavailable'
        ? []
        : toFound(
            shipped.filter((hit) => matchesAllWords(input.query, `${hit.name} ${hit.brand ?? ''}`)),
            'catalog',
            seenGtins,
            seenNames,
          );
    const localPlusOwn = [...own, ...fromCatalog].slice(0, input.limit);
    if (search === undefined || localPlusOwn.length >= input.limit) {
      return {
        products: localPlusOwn,
        openDatabase: search === undefined ? 'none' : 'searched',
      };
    }
    const hits = await search.searchByName(input.query, input.limit);
    if (hits === 'unavailable') {
      return {
        products: localPlusOwn,
        openDatabase: fromCatalog.length > 0 ? 'searched' : 'unavailable',
      };
    }
    const fromOff = toFound(hits, 'off', seenGtins, seenNames);
    return {
      products: [...localPlusOwn, ...fromOff].slice(0, input.limit),
      openDatabase: 'searched',
    };
  };
  return { 'products.search': searchProducts };
}
