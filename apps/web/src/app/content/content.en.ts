import { categoriesEn1 } from './categories-1.en';
import { categoriesEn2 } from './categories-2.en';
import { categoriesEn3 } from './categories-3.en';
import { recipesEn1 } from './recipes-1.en';
import { recipesEn2 } from './recipes-2.en';
import type { ContentTexts } from './types';

/** The built-in data in English (ADR-0116): loaded only when the app speaks English. */
export const content: ContentTexts = {
  categories: { ...categoriesEn1, ...categoriesEn2, ...categoriesEn3 },
  recipes: { ...recipesEn1, ...recipesEn2 },
};
