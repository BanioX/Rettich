import { afterEach, describe, expect, it } from 'vitest';
import {
  categoryFreezeNote,
  categoryKeywords,
  categoryName,
  categoryTips,
  setCategoryTexts,
} from '../src/catalog/category-text';
import { categoryById, matchCategoryByName } from '../src/catalog/match';

const milk = categoryById('dairy-milk');
const salad = categoryById('produce-salad');

describe('category texts in the app language (ADR-0116)', () => {
  afterEach(() => {
    setCategoryTexts({});
  });

  it('keeps the German texts until a language is set', () => {
    if (milk === undefined || salad === undefined) throw new Error('catalogue changed');
    expect(categoryName(milk)).toBe(milk.name.de);
    expect(categoryTips(milk)).toEqual(milk.tips.de);
    expect(categoryFreezeNote(salad)).toBe(salad.freezeNote?.de);
    expect(categoryFreezeNote(milk)).toBeUndefined();
  });

  it('shows the texts of the language and finds the category by its words', () => {
    if (milk === undefined || salad === undefined) throw new Error('catalogue changed');
    expect(matchCategoryByName('semi-skimmed milk')?.id).not.toBe('dairy-milk');
    setCategoryTexts({
      'dairy-milk': { name: 'Milk', tips: ['Keep it cold.'], keywords: ['semi-skimmed milk'] },
      'produce-salad': { name: 'Salad', tips: [], freezeNote: 'Goes mushy.', keywords: [] },
    });
    expect(categoryName(milk)).toBe('Milk');
    expect(categoryTips(milk)).toEqual(['Keep it cold.']);
    expect(categoryFreezeNote(salad)).toBe('Goes mushy.');
    expect(categoryKeywords(milk)).toContain('semi-skimmed milk');
    expect(matchCategoryByName('Semi-skimmed milk 1 l')?.id).toBe('dairy-milk');
  });
});
