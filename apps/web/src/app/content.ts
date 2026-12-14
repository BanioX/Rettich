import { localRecipes, setCategoryTexts, type Recipe, type RecipeProvider } from '@fridgeai/core';
import { startLanguage } from './language';
import type { ContentTexts } from './content/types';

/**
 * The built-in data (categories, recipes) in the app's language (ADR-0116). German lives in
 * `@fridgeai/core`; another language is loaded only when chosen and laid over it by id. Imported
 * once from `main.tsx`, before anything matches or shows a category.
 */
export const content: ContentTexts | null =
  startLanguage === 'en' ? (await import('./content/content.en')).content : null;

if (content !== null) setCategoryTexts(content.categories);

/** A built-in recipe in the app's language; its German words keep matching German item names. */
export function recipeInLanguage(
  recipe: Recipe,
  texts: ContentTexts['recipes'] = content?.recipes ?? {},
): Recipe {
  const text = texts[recipe.id];
  if (text?.steps.length !== recipe.steps.length) return recipe;
  return {
    ...recipe,
    title: text.title,
    ingredients: recipe.ingredients.map((ingredient, index) => {
      const own = text.ingredients[index];
      return own === undefined
        ? ingredient
        : { ...ingredient, text: own.text, words: [...ingredient.words, ...(own.words ?? [])] };
    }),
    steps: [...text.steps],
  };
}

/** The built-in recipes for the recipe queries, in the app's language (ADR-0116). */
export const recipesInLanguage: RecipeProvider = {
  recipes: async () => (await localRecipes.recipes()).map((recipe) => recipeInLanguage(recipe)),
};
