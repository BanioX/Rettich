import { describe, expect, it } from 'vitest';
import {
  createMemoryStorage,
  createReceiptMatchUseCases,
  IsoDateTimeSchema,
  localCatalogSearch,
  localDate,
  parseCatalogFile,
  uuidV7,
  type Id,
  type ProductSearch,
} from '../src';

const file = {
  built: '2026-11-08',
  products: [
    [
      '7613404169025',
      'Joghurt Erdbeer',
      'Migros',
      '180 g',
      ['yogurts'],
      ['migros'],
      {
        n: 'c',
        v: 4,
        r: true,
        l: ['bio', 'lactose-free'],
        a: ['milk'],
        u: [94, 2.8, 1.8, 13.2, 12.1, null, 3.8, 0.1],
        i: '761/340/416/9025/front_de.1.200.jpg',
        s: 42,
      },
    ],
    ['7610200000019', 'Vollmilch UHT', 'M-Budget', '1 l', ['milks'], ['migros'], { s: 120 }],
    ['aldi:000000000000106896', 'Holländischer Gouda', 'MILSANI', '450 g', ['cheeses'], ['aldi']],
    ['not-a-row'],
    ['123', '', null, null, [], []],
  ],
};

describe('parseCatalogFile (ADR-0045, ADR-0104)', () => {
  it('reads valid rows with optional nutrition and metadata, and skips broken rows', () => {
    const products = parseCatalogFile(file);
    expect(products).toHaveLength(3);
    expect(products[0]).toEqual({
      gtin: '7613404169025',
      name: 'Joghurt Erdbeer',
      brand: 'Migros',
      packSize: '180 g',
      hints: ['yogurts'],
      shops: ['migros'],
      nutriScore: 'c',
      novaGroup: 4,
      labels: ['bio', 'lactose-free'],
      readyMade: true,
      allergens: ['milk'],
      nutrition: {
        basis: '100g',
        energyKcal: 94,
        fat: 2.8,
        saturatedFat: 1.8,
        carbohydrates: 13.2,
        sugars: 12.1,
        protein: 3.8,
        salt: 0.1,
        source: 'off',
      },
      imageUrl:
        'https://images.openfoodfacts.org/images/products/761/340/416/9025/front_de.1.200.jpg',
      scans: 42,
    });
    expect(products[2]?.gtin).toBeUndefined();
    expect(parseCatalogFile(null)).toEqual([]);
    expect(parseCatalogFile({ products: 'x' })).toEqual([]);
  });
});

describe('localCatalogSearch', () => {
  const search = localCatalogSearch(parseCatalogFile(file));

  it('finds barcode and shop-website products by their words, popularity and match count first', async () => {
    expect(await search.searchByName('Vollmilch UHT', 5)).toEqual([
      {
        gtin: '7610200000019',
        name: 'Vollmilch UHT',
        brand: 'M-Budget',
        packSize: '1 l',
        hints: ['milks'],
        shops: ['migros'],
      },
    ]);
    expect(await search.searchByName('Gouda', 5)).toEqual([
      {
        name: 'Holländischer Gouda',
        brand: 'MILSANI',
        packSize: '450 g',
        hints: ['cheeses'],
        shops: ['aldi'],
      },
    ]);
    expect(await search.searchByName('Kirschen', 5)).toEqual([]);
  });

  it('finds a product from the start of a word with three letters or more', async () => {
    const names = async (query: string) => {
      const hits = await search.searchByName(query, 5);
      return hits === 'unavailable' ? hits : hits.map((hit) => hit.name);
    };
    expect(await names('Vollm')).toEqual(['Vollmilch UHT']);
    expect(await names('Jog erd')).toEqual(['Joghurt Erdbeer']);
    expect(await names('Vo')).toEqual([]);
  });
});

describe('receipts.matchLine with the shipped catalog', () => {
  const householdId = uuidV7(1_762_500_000_001, new Uint8Array(10));
  const now = IsoDateTimeSchema.parse('2026-11-08T09:00:00.000Z');

  function setup(search?: ProductSearch) {
    let counter = 10;
    const queries: string[] = [];
    const network: ProductSearch = {
      searchByName: (query) => {
        queries.push(query);
        return search === undefined ? Promise.resolve([]) : search.searchByName(query, 8);
      },
    };
    const useCases = createReceiptMatchUseCases({
      storage: createMemoryStorage(),
      clock: { now: () => now, today: () => localDate('2026-11-08') },
      ids: { next: (): Id => uuidV7(1_762_500_000_000 + (counter += 1), new Uint8Array(10)) },
      actor: householdId,
      search: network,
      localSearch: localCatalogSearch(parseCatalogFile(file)),
    });
    return { match: useCases['receipts.matchLine'], queries };
  }

  it('takes a sure hit from the device and sends no name over the network', async () => {
    const { match, queries } = setup();
    const result = await match({ householdId, name: 'M-Budget Vollmilch UHT 1L' });
    expect(result).toEqual({
      match: {
        gtin: '7610200000019',
        name: 'Vollmilch UHT',
        brand: 'M-Budget',
        packSize: '1 l',
        source: 'catalog',
        confidence: 'sure',
      },
      openDatabase: 'none',
    });
    expect(queries).toEqual([]);
  });

  it('asks Open Food Facts when the catalog has no sure hit', async () => {
    const { match, queries } = setup();
    const result = await match({ householdId, name: 'Guacamole Chunky' });
    expect(queries).not.toEqual([]);
    expect(result).toEqual({ openDatabase: 'searched' });
  });
});
