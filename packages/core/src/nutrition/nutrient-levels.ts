import type { Nutrition } from '../model/inventory';

export type NutrientLevel = 'low' | 'moderate' | 'high';

export const TRAFFIC_NUTRIENTS = ['fat', 'saturatedFat', 'sugars', 'salt'] as const;

export type TrafficNutrient = (typeof TRAFFIC_NUTRIENTS)[number];

export interface NutrientLevelRow {
  key: TrafficNutrient;
  grams: number;
  level: NutrientLevel;
}

/**
 * Public front-of-pack traffic-light thresholds (UK FSA / Department of Health, also used by Open
 * Food Facts): `[lowMax, highAbove]` in g per 100 g for solids and per 100 ml for drinks.
 */
const THRESHOLDS: Record<'100g' | '100ml', Record<TrafficNutrient, readonly [number, number]>> = {
  '100g': {
    fat: [3, 17.5],
    saturatedFat: [1.5, 5],
    sugars: [5, 22.5],
    salt: [0.3, 1.5],
  },
  '100ml': {
    fat: [1.5, 8.75],
    saturatedFat: [0.75, 2.5],
    sugars: [2.5, 11.25],
    salt: [0.3, 0.75],
  },
};

export function nutrientLevel(
  key: TrafficNutrient,
  grams: number,
  basis: '100g' | '100ml',
): NutrientLevel {
  const [lowMax, highAbove] = THRESHOLDS[basis][key];
  if (grams <= lowMax) {
    return 'low';
  }
  return grams > highAbove ? 'high' : 'moderate';
}

/** Classifies fat, saturated fat, sugars and salt into low / moderate / high when present. */
export function nutrientLevels(
  nutrition: Pick<Nutrition, 'basis' | TrafficNutrient>,
): NutrientLevelRow[] {
  return TRAFFIC_NUTRIENTS.flatMap((key) => {
    const grams = nutrition[key];
    return grams === undefined
      ? []
      : [{ key, grams, level: nutrientLevel(key, grams, nutrition.basis) }];
  });
}
