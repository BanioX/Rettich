import { GtinSchema } from '@fridgeai/core';
import { describe, expect, it, vi } from 'vitest';
import { CATALOG_URLS, shippedCatalog, shippedCatalogSearch } from './local-catalog';

const offFile = {
  products: [
    [
      '7610200000019',
      'Vollmilch UHT',
      'M-Budget',
      '1 l',
      ['milks'],
      ['migros'],
      { n: 'b', v: 1, l: ['bio'], a: ['milk'], u: [64, 3.5, 2.3, 4.8, 4.8, null, 3.2, 0.1] },
    ],
  ],
};
const retailFile = {
  products: [
    [
      'aldi:000000000000288459',
      'Apfelschorle',
      'FLIRT',
      '1.5 l',
      ['Alkoholfreie Getränke'],
      ['aldi'],
    ],
  ],
};

describe('shippedCatalogSearch (ADR-0045, ADR-0104)', () => {
  it('loads all catalog shards and retail-ch.json once and searches barcode and shop products', async () => {
    const load = vi.fn((url: string) =>
      Promise.resolve(
        Response.json(
          url.includes('retail')
            ? retailFile
            : url.endsWith('off-ch-1.json')
              ? offFile
              : { products: [] },
        ),
      ),
    );
    const search = shippedCatalogSearch(load);
    expect(load).not.toHaveBeenCalled();
    expect(await search.searchByName('Vollmilch', 5)).toHaveLength(1);
    expect(await search.searchByName('Apfelschorle', 5)).toHaveLength(1);
    expect(load).toHaveBeenCalledTimes(CATALOG_URLS.length);
  });

  it('says unavailable when no file can be loaded and tries again next time', async () => {
    const load = vi
      .fn<(url: string) => Promise<Response>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(new Response('nope', { status: 404 }))
      .mockResolvedValue(Response.json(offFile));
    const search = shippedCatalogSearch(load, ['/catalog/off-ch.json']);
    expect(await search.searchByName('Vollmilch', 5)).toBe('unavailable');
    expect(await search.searchByName('Vollmilch', 5)).toBe('unavailable');
    expect(await search.searchByName('Vollmilch', 5)).toHaveLength(1);
    expect(load).toHaveBeenCalledTimes(3);
  });
});

describe('shippedCatalog lookup (ADR-0096, ADR-0104)', () => {
  it('knows barcode, Nutri-Score, NOVA, labels, allergens and nutrition offline, sharing one load', async () => {
    const load = vi.fn(() => Promise.resolve(Response.json(offFile)));
    const catalog = shippedCatalog(load, ['/catalog/off-ch.json']);
    const gtin = GtinSchema.parse('7610200000019');
    expect(await catalog.lookup.lookupByGtin(gtin)).toMatchObject({
      gtin,
      name: 'Vollmilch UHT',
      brand: 'M-Budget',
      packSize: '1 l',
      categoryHints: ['milks'],
      nutriScore: 'b',
      novaGroup: 1,
      labels: ['bio'],
      allergens: ['milk'],
      nutrition: { basis: '100ml', energyKcal: 64, protein: 3.2, source: 'off' },
    });
    expect(await catalog.lookup.lookupByGtin(GtinSchema.parse('7610200000026'))).toBeNull();
    expect(await catalog.search.searchByName('Vollmilch', 5)).toHaveLength(1);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
