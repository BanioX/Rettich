import type { Category } from './category';
import { addCategoryKeywords, categoryById } from './match';

/** The texts of one category in another language than German (ADR-0116). */
export interface CategoryText {
  /** At most 40 characters. */
  name: string;
  /** Same number and order as the German tips; each at most 140 characters. */
  tips: readonly string[];
  /** Only where the German category has a freeze note; at most 140 characters. */
  freezeNote?: string;
  /** Words people type in this language to find the category, lower case. */
  keywords: readonly string[];
}

let texts: Readonly<Record<string, CategoryText>> = {};

/**
 * Sets the category texts of the app's language, once at start, before anything is shown. The
 * catalogue keeps its German texts; without a call, every name, tip and note stays German.
 */
export function setCategoryTexts(language: Readonly<Record<string, CategoryText>>): void {
  texts = language;
  addCategoryKeywords(
    Object.fromEntries(Object.entries(language).map(([id, text]) => [id, text.keywords])),
  );
}

export function categoryName(category: Category): string {
  return texts[category.id]?.name ?? category.name.de;
}

/** The name for a category id, or the id itself when the catalogue no longer knows it. */
export function categoryNameById(id: string): string {
  const category = categoryById(id);
  return category === undefined ? id : categoryName(category);
}

export function categoryTips(category: Category): readonly string[] {
  return texts[category.id]?.tips ?? category.tips.de;
}

export function categoryFreezeNote(category: Category): string | undefined {
  if (category.freezeNote === undefined) return undefined;
  return texts[category.id]?.freezeNote ?? category.freezeNote.de;
}

/** The German keywords and those of the app's language: both find the category. */
export function categoryKeywords(category: Category): readonly string[] {
  return [...category.keywords, ...(texts[category.id]?.keywords ?? [])];
}
