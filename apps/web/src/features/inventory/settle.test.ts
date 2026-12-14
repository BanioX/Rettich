import { describe, expect, it } from 'vitest';
import { localDate } from '@fridgeai/core';
import { outcomeText, planOutcome, rebuyText } from './settle';

const item = (name: string, expiresOn: string, expiryKind: 'best_before' | 'use_by') => ({
  name,
  expiresOn: localDate(expiresOn),
  expiryKind,
  location: 'fridge' as const,
  // Came home long before: the «läuft bald ab» days count as at risk.
  purchasedAt: '2026-10-20T10:00:00.000Z',
});

describe('planOutcome', () => {
  const fresh = item('Butter', '2026-12-20', 'best_before');
  const useBy = item('Hackfleisch', '2026-11-12', 'use_by');

  it('hints «Ist das noch gut?» for thrown-away best-before food, not for use-by food', () => {
    expect(planOutcome([fresh, useBy], 'wasted').askStillGood).toBe(true);
    expect(planOutcome([useBy], 'wasted').askStillGood).toBe(false);
    expect(planOutcome([fresh], 'eaten').askStillGood).toBe(false);
  });
});

describe('toast texts', () => {
  it('names one item and counts several', () => {
    expect(outcomeText(['Joghurt'], 'eaten')).toBe('Joghurt verwertet.');
    expect(outcomeText(['Joghurt', 'Milch', 'Eier'], 'eaten')).toBe('3 Artikel verwertet.');
    expect(outcomeText(['Joghurt'], 'wasted')).toBe('Joghurt entsorgt.');
    expect(outcomeText(['Joghurt', 'Milch'], 'wasted')).toBe('2 Artikel entsorgt.');
  });

  it('says what went on the shopping list and what was there already', () => {
    expect(rebuyText(['Milch'], [])).toBe('Milch steht bei «Nachkaufen».');
    expect(rebuyText(['Milch', 'Eier', 'Brot'], [])).toBe('3 Artikel stehen bei «Nachkaufen».');
    expect(rebuyText([], ['Milch'])).toBe('Milch stand schon bei «Nachkaufen».');
    expect(rebuyText(['Eier'], ['Milch', 'Brot'])).toBe(
      'Eier steht bei «Nachkaufen». 2 Artikel standen schon bei «Nachkaufen».',
    );
  });
});
