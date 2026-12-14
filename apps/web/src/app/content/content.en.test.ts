import { CATEGORIES, matchCategoryByName, setCategoryTexts } from '@fridgeai/core';
import { describe, expect, it } from 'vitest';
import { content } from './content.en';

describe('English built-in categories (ADR-0116)', () => {
  const texts = content.categories;

  it('names every category and no other', () => {
    expect(Object.keys(texts).sort()).toEqual(CATEGORIES.map((category) => category.id).sort());
  });

  it('follows the German texts line for line, within the same limits', () => {
    for (const category of CATEGORIES) {
      const text = texts[category.id];
      if (text === undefined) continue;
      expect(text.name.length, category.id).toBeLessThanOrEqual(40);
      expect(text.tips, category.id).toHaveLength(category.tips.de.length);
      for (const tip of text.tips) expect(tip.length, tip).toBeLessThanOrEqual(140);
      expect(text.freezeNote === undefined, category.id).toBe(category.freezeNote === undefined);
      expect((text.freezeNote ?? '').length, category.id).toBeLessThanOrEqual(140);
    }
  });

  it('has lower-case keywords', () => {
    for (const category of CATEGORIES) {
      const text = texts[category.id];
      if (text === undefined) continue;
      expect(text.keywords.length, category.id).toBeGreaterThan(0);
      for (const word of text.keywords) expect(word, category.id).toBe(word.toLowerCase());
    }
  });

  it('finds each category by every English keyword', () => {
    setCategoryTexts(texts);
    try {
      for (const category of CATEGORIES) {
        for (const word of texts[category.id]?.keywords ?? []) {
          expect(matchCategoryByName(word)?.id, word).toBe(category.id);
        }
      }
    } finally {
      setCategoryTexts({});
    }
  });
});
