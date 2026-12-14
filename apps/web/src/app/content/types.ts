import type { CategoryText } from '@fridgeai/core';

/**
 * Texts of the built-in data in another language than German (ADR-0116): categories and recipes
 * keep their German texts in `@fridgeai/core`; a language overlays them by id, loaded only when
 * chosen.
 */
export interface RecipeText {
  title: string;
  /** Same number and order as the German ingredients. */
  ingredients: readonly {
    text: string;
    /** Words in item names that match this ingredient, lower case (as `words` in German). */
    words?: readonly string[];
  }[];
  /** Same number and order as the German steps. */
  steps: readonly string[];
}

export interface ContentTexts {
  categories: Readonly<Record<string, CategoryText>>;
  recipes: Readonly<Record<string, RecipeText>>;
}
