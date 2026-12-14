import { RECIPES } from '@fridgeai/core';
import { describe, expect, it } from 'vitest';
import { recipeInLanguage } from './content';

describe('built-in data in the app language (ADR-0116)', () => {
  it('leaves recipes German while the app speaks German', () => {
    for (const recipe of RECIPES) expect(recipeInLanguage(recipe)).toBe(recipe);
  });

  it('lays a translation over a recipe by id and keeps its German words', () => {
    const recipe = RECIPES[0];
    if (recipe === undefined) throw new Error('no recipe');
    const text = {
      title: 'Title',
      ingredients: recipe.ingredients.map((_, index) => ({ text: `i${index}`, words: ['word'] })),
      steps: recipe.steps.map((_, index) => `s${index}`),
    };
    const english = recipeInLanguage(recipe, { [recipe.id]: text });
    expect(english.title).toBe('Title');
    expect(english.steps).toEqual(text.steps);
    english.ingredients.forEach((ingredient, index) => {
      expect(ingredient.text).toBe(`i${index}`);
      expect(ingredient.categories).toEqual(recipe.ingredients[index]?.categories);
      expect(ingredient.words).toEqual([...(recipe.ingredients[index]?.words ?? []), 'word']);
    });
  });

  it('keeps the German recipe when the steps do not line up', () => {
    const recipe = RECIPES[0];
    if (recipe === undefined) throw new Error('no recipe');
    const text = { title: 'Title', ingredients: [], steps: [] };
    expect(recipeInLanguage(recipe, { [recipe.id]: text })).toBe(recipe);
  });
});
