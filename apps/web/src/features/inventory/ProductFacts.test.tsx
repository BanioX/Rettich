import { GtinSchema, type InventoryItemView } from '@fridgeai/core';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasRealProductFacts, ProductFacts } from './ProductFacts';

vi.mock('../../app/AppData', () => ({
  useAppData: () => ({ householdId: 'h', ids: { next: () => 'c' }, inventory: {} }),
}));

const base = { id: 'x', name: 'Vollmilch' } as InventoryItemView;
const gtin = GtinSchema.parse('7610000000004');

describe('ProductFacts (ADR-0105)', () => {
  afterEach(cleanup);

  it('shows Nutri-Score, NOVA, labels, traffic light, allergen chips, nutrition and direct OFF link', () => {
    render(
      <ProductFacts
        item={{
          ...base,
          gtin,
          nutrition: {
            basis: '100ml',
            energyKcal: 64,
            fat: 3.5,
            saturatedFat: 2.6,
            sugars: 2.5,
            salt: 0.1,
            source: 'off',
          },
          nutriScore: 'b',
          novaGroup: 1,
          labels: ['bio', 'vegan', 'vegetarian', 'gluten-free'],
          allergens: ['milk', 'gluten', 'unknown-tag'],
          productSource: 'off',
        }}
      />,
    );
    expect(screen.getByText('Nutri-Score B')).toBeDefined();
    expect(screen.getByText('NOVA 1')).toBeDefined();
    expect(screen.getByText('NOVA-Gruppe 1')).toBeDefined();
    expect(screen.getByText('Unverarbeitet oder minimal verarbeitet')).toBeDefined();

    const labels = screen.getByRole('list', { name: 'Eigenschaften' });
    expect(within(labels).getByText('Bio')).toBeDefined();
    expect(within(labels).getByText('Vegan')).toBeDefined();
    expect(within(labels).getByText('Glutenfrei')).toBeDefined();
    // Vegan implies vegetarian, so no redundant second plant chip.
    expect(within(labels).queryByText('Vegetarisch')).toBeNull();

    expect(screen.getByText('Nährwert-Ampel pro 100 ml')).toBeDefined();
    expect(screen.getByText('3.5 g · mittel')).toBeDefined();
    expect(screen.getByText('2.6 g · viel')).toBeDefined();
    expect(screen.getByText('2.5 g · wenig')).toBeDefined();

    const allergens = screen.getByRole('list', { name: 'Enthält' });
    expect(within(allergens).getByText('Milch')).toBeDefined();
    expect(within(allergens).getByText('Gluten')).toBeDefined();

    const table = screen.getByRole('table', { name: 'pro 100 ml' });
    expect(within(table).getByRole('rowheader', { name: 'Energie' })).toBeDefined();
    expect(within(table).getByText('64 kcal')).toBeDefined();
    expect(within(table).getByText('3.5 g')).toBeDefined();
    expect(within(table).getByRole('rowheader', { name: 'davon Zucker' })).toBeDefined();

    const link = screen.getByRole('link', { name: 'Daten: Open Food Facts (ODbL)' });
    expect(link.getAttribute('href')).toBe('https://world.openfoodfacts.org/product/7610000000004');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('offers the photo import when nutrition is missing, and no attribution for other sources', () => {
    render(<ProductFacts item={{ ...base, nutriScore: 'e', productSource: 'manual' }} />);
    expect(screen.getByText('Nutri-Score E')).toBeDefined();
    expect(screen.getByText(/Nährwerte fehlen\. Fotografiere die Nährwerttabelle/)).toBeDefined();
    expect(screen.getByLabelText('Foto oder Screenshot wählen')).toBeDefined();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('keeps the ODbL attribution for Open Food Facts and notes values read from a photo', () => {
    const { container } = render(<ProductFacts item={{ ...base, productSource: 'off' }} />);
    const link = screen.getByRole('link', { name: 'Daten: Open Food Facts (ODbL)' });
    expect(link.getAttribute('href')).toBe('https://world.openfoodfacts.org');
    container.remove();
    cleanup();
    render(
      <ProductFacts
        item={{
          ...base,
          productSource: 'off',
          nutrition: { basis: '100g', energyKcal: 250, fat: 8.5, source: 'manual' },
        }}
      />,
    );
    expect(
      screen.getByText('Aus deinem Bild gelesen, ohne Gewähr. Massgebend ist die Packung.'),
    ).toBeDefined();
    expect(screen.getByText('8.5 g · mittel')).toBeDefined();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByLabelText('Foto oder Screenshot wählen')).toBeNull();
    expect(screen.getByText('250 kcal')).toBeDefined();
  });

  it('labels values of the BLV database as estimated without traffic light, with food and source', () => {
    render(
      <ProductFacts
        item={{
          ...base,
          name: 'Thunfischsteak',
          nutrition: { basis: '100g', energyKcal: 114, fat: 1, protein: 25.8, source: 'blv' },
          nutritionFood: 'Thunfisch, roh',
        }}
      />,
    );
    expect(screen.getByRole('table', { name: 'Nährwerte pro 100 g · geschätzt' })).toBeDefined();
    expect(screen.queryByText(/Nährwert-Ampel/)).toBeNull();
    expect(screen.getByText('114 kcal')).toBeDefined();
    expect(
      screen.getByText(/Durchschnitt für Thunfisch, roh\. Unverarbeitet, darum ohne Etikett\./),
    ).toBeDefined();
    expect(screen.getByText(/Quelle: Schweizer Nährwertdatenbank V 7\.1, BLV/)).toBeDefined();
    expect(screen.getByLabelText('Foto oder Screenshot wählen')).toBeDefined();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('distinguishes real product facts from generic BLV estimates for Normal mode', () => {
    expect(hasRealProductFacts(base)).toBe(false);
    expect(
      hasRealProductFacts({
        ...base,
        nutrition: { basis: '100g', energyKcal: 52, source: 'blv' },
      }),
    ).toBe(false);
    expect(
      hasRealProductFacts({
        ...base,
        nutrition: { basis: '100g', energyKcal: 250, source: 'off' },
      }),
    ).toBe(true);
    expect(hasRealProductFacts({ ...base, nutriScore: 'a' })).toBe(true);
    expect(hasRealProductFacts({ ...base, novaGroup: 4 })).toBe(true);
    expect(hasRealProductFacts({ ...base, labels: ['bio'] })).toBe(true);
    expect(hasRealProductFacts({ ...base, allergens: ['milk'] })).toBe(true);
  });
});
