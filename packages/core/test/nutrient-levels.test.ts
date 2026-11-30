import { describe, expect, it } from 'vitest';
import { nutrientLevel, nutrientLevels } from '../src';

describe('nutrientLevels (ADR-0105)', () => {
  it('classifies solids per 100 g by the public traffic-light thresholds', () => {
    expect(nutrientLevel('fat', 3, '100g')).toBe('low');
    expect(nutrientLevel('fat', 3.1, '100g')).toBe('moderate');
    expect(nutrientLevel('fat', 17.6, '100g')).toBe('high');
    expect(nutrientLevel('saturatedFat', 1.5, '100g')).toBe('low');
    expect(nutrientLevel('saturatedFat', 5.1, '100g')).toBe('high');
    expect(nutrientLevel('sugars', 5, '100g')).toBe('low');
    expect(nutrientLevel('sugars', 22.6, '100g')).toBe('high');
    expect(nutrientLevel('salt', 0.3, '100g')).toBe('low');
    expect(nutrientLevel('salt', 1.6, '100g')).toBe('high');
  });

  it('uses the stricter drink thresholds per 100 ml and omits missing nutrients', () => {
    expect(
      nutrientLevels({
        basis: '100ml',
        fat: 3.5,
        saturatedFat: 2.6,
        sugars: 2.5,
      }),
    ).toEqual([
      { key: 'fat', grams: 3.5, level: 'moderate' },
      { key: 'saturatedFat', grams: 2.6, level: 'high' },
      { key: 'sugars', grams: 2.5, level: 'low' },
    ]);
    expect(nutrientLevel('salt', 0.8, '100ml')).toBe('high');
  });
});
