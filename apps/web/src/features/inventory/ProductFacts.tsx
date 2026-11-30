import {
  BLV_VERSION,
  formatDecimal,
  nutrientLevels,
  parseNutritionLabel,
  type InventoryItemView,
  type NutrientLevel,
  type Nutrition,
  type ProductLabel,
} from '@fridgeai/core';
import { Camera, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useAppData } from '../../app/AppData';
import { messages } from '../../app/messages.de-CH';
import { Button } from '../../ui/Button';

const t = messages.productFacts;
const GRADES = ['a', 'b', 'c', 'd', 'e'] as const;
const NUTRIENTS = [
  'energyKcal',
  'fat',
  'saturatedFat',
  'carbohydrates',
  'sugars',
  'fiber',
  'protein',
  'salt',
] as const satisfies readonly (keyof Nutrition)[];
const INDENTED = new Set<string>(['saturatedFat', 'sugars']);
const MAX_BYTES = 15 * 1024 * 1024;

/** Nutri-Score colours (A dark green … E red) with text that keeps >= 4.5:1 contrast on each. */
const GRADE_CLASSES = {
  a: 'bg-[#038141] text-white',
  b: 'bg-[#85bb2f] text-black',
  c: 'bg-[#fecb02] text-black',
  d: 'bg-[#ee8100] text-black',
  e: 'bg-[#e63e11] text-black',
} as const;

/** NOVA 1–4 colours with >= 4.5:1 text contrast in both light and dark mode. */
const NOVA_CLASSES = {
  1: GRADE_CLASSES.a,
  2: GRADE_CLASSES.c,
  3: GRADE_CLASSES.d,
  4: GRADE_CLASSES.e,
} as const;

/** Traffic-light dots (paired with the words wenig / mittel / viel, never colour alone). */
const LEVEL_DOT_CLASSES: Record<NutrientLevel, string> = {
  low: 'bg-[#038141]',
  moderate: 'bg-[#fecb02]',
  high: 'bg-[#e63e11]',
};

/** True when a pack carries product facts beyond the generic BLV category estimate (ADR-0105). */
export function hasRealProductFacts(item: InventoryItemView): boolean {
  return (
    (item.nutrition !== undefined && item.nutrition.source !== 'blv') ||
    item.nutriScore !== undefined ||
    item.novaGroup !== undefined ||
    (item.labels !== undefined && item.labels.length > 0) ||
    (item.allergens !== undefined && item.allergens.length > 0)
  );
}

/** The 14 allergens of Swiss and EU labelling law by name; unknown tags are left out. */
function allergenNames(tags: readonly string[]): string[] {
  return tags.flatMap((tag) => {
    const name = t.allergenNames[tag];
    return name === undefined ? [] : [name];
  });
}

/** Vegan implies vegetarian, so omit redundant «Vegetarisch» when «Vegan» is already shown. */
function visibleLabels(labels: readonly ProductLabel[] | undefined): ProductLabel[] {
  if (labels === undefined || labels.length === 0) {
    return [];
  }
  const hasVegan = labels.includes('vegan');
  return labels.filter((label) => !(hasVegan && label === 'vegetarian'));
}

function NutritionTable({ nutrition, caption }: { nutrition: Nutrition; caption?: string }) {
  const rows = NUTRIENTS.flatMap((key) => {
    const value = nutrition[key];
    return value === undefined ? [] : [{ key, value }];
  });
  if (rows.length === 0) {
    return null;
  }
  return (
    <table className="w-full text-sm tabular-nums">
      <caption className="mb-1 text-left text-ink-muted">
        {caption ?? t.per[nutrition.basis]}
      </caption>
      <tbody>
        {rows.map(({ key, value }) => (
          <tr key={key} className="border-t border-line/70">
            <th
              scope="row"
              className={`py-1.5 text-left font-normal ${INDENTED.has(key) ? 'pl-4 text-ink-muted' : ''}`}
            >
              {t.nutrients[key]}
            </th>
            <td className="py-1.5 text-right">
              {formatDecimal(value, { digits: 1 })} {key === 'energyKcal' ? 'kcal' : 'g'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Nutrition from a photo or screenshot of the label: read on the device with the receipt OCR
 * (ADR-0028), shown for a check, saved only on «Speichern». The picture is never stored or sent.
 */
function NutritionPhoto({ item, intro }: { item: InventoryItemView; intro: string }) {
  const { householdId, ids, inventory } = useAppData();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [preview, setPreview] = useState<Nutrition | null>(null);

  async function read(file: File) {
    setPreview(null);
    if (file.size > MAX_BYTES) {
      setStatus(t.photo.tooLarge);
      return;
    }
    setBusy(true);
    setStatus(t.photo.reading);
    try {
      const { readImageText } = await import('../receipts/read-image');
      const parsed = parseNutritionLabel(await readImageText(file));
      setPreview(parsed);
      setStatus(parsed === null ? t.photo.notFound : t.photo.preview);
    } catch {
      setStatus(t.photo.failed);
    } finally {
      setBusy(false);
    }
  }

  async function save(nutrition: Nutrition) {
    setBusy(true);
    try {
      await inventory['products.setNutrition']({
        commandId: ids.next(),
        householdId,
        itemId: item.id,
        nutrition,
      });
      setPreview(null);
      setStatus('');
    } catch {
      setStatus(t.photo.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-muted">{intro}</p>
      <label className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 font-semibold text-ink transition-colors hover:bg-surface-muted has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-basil-600">
        <Camera size={20} aria-hidden="true" />
        {t.photo.choose}
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file !== undefined) {
              void read(file);
            }
          }}
        />
      </label>
      <p role="status" className="text-sm font-semibold text-basil-800">
        {status}
      </p>
      {preview === null ? null : (
        <div className="space-y-3">
          <NutritionTable nutrition={preview} />
          <div className="flex gap-3">
            <Button disabled={busy} onClick={() => void save(preview)}>
              {t.photo.save}
            </Button>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => {
                setPreview(null);
                setStatus('');
              }}
            >
              {t.photo.discard}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Open Food Facts-style product card on the phone (ADR-0105), folded away by default: Nutri-Score
 * A–E strip, NOVA 1–4 processing level, dietary and organic labels, nutrient traffic light
 * (wenig / mittel / viel), allergen chips, nutrition per 100 g/ml and ODbL attribution link.
 */
export function ProductFacts({ item }: { item: InventoryItemView }) {
  const { nutrition, nutriScore, novaGroup } = item;
  const labels = visibleLabels(item.labels);
  const allergens = allergenNames(item.allergens ?? []);
  const fromPhoto = nutrition?.source === 'manual';
  const estimated = nutrition?.source === 'blv';
  const traffic = nutrition !== undefined && !estimated ? nutrientLevels(nutrition) : [];
  const offHref =
    item.gtin === undefined
      ? 'https://world.openfoodfacts.org'
      : `https://world.openfoodfacts.org/product/${item.gtin}`;

  return (
    <details className="group rounded-2xl border border-line bg-surface p-5 shadow-card">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
        <span>{t.title}</span>
        <span className="flex flex-wrap items-center justify-end gap-2">
          {nutriScore === undefined ? null : (
            <span
              className={`rounded-full px-3 py-1 text-sm font-bold whitespace-nowrap ${GRADE_CLASSES[nutriScore]}`}
            >
              {t.nutriScore(nutriScore.toUpperCase())}
            </span>
          )}
          {novaGroup === undefined ? null : (
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${NOVA_CLASSES[novaGroup]}`}
            >
              {t.novaBadge(novaGroup)}
            </span>
          )}
          <ChevronDown
            size={20}
            aria-hidden="true"
            className="text-ink-muted transition-transform group-open:rotate-180"
          />
        </span>
      </summary>
      <div className="mt-3 space-y-4">
        {labels.length === 0 ? null : (
          <ul aria-label={t.labelsHeading} className="flex flex-wrap gap-2">
            {labels.map((label) => (
              <li
                key={label}
                className="rounded-full border border-line bg-basil-50 px-3 py-1 text-xs font-semibold text-ink"
              >
                {t.labels[label]}
              </li>
            ))}
          </ul>
        )}
        {nutriScore === undefined ? null : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-oat px-3.5 py-2.5">
            <span className="text-sm font-semibold">{t.nutriScoreHeading}</span>
            <div aria-hidden="true" className="flex items-center gap-1">
              {GRADES.map((grade) => {
                const active = grade === nutriScore;
                return (
                  <span
                    key={grade}
                    className={`inline-flex items-center justify-center rounded-md uppercase ${GRADE_CLASSES[grade]} ${
                      active
                        ? 'h-9 w-8 text-base font-extrabold ring-2 ring-ink'
                        : 'h-6 w-6 text-xs font-bold'
                    }`}
                  >
                    {grade}
                  </span>
                );
              })}
            </div>
          </div>
        )}
        {novaGroup === undefined ? null : (
          <div className="flex items-center gap-3 rounded-xl border border-line bg-oat px-3.5 py-2.5 text-sm">
            <span
              aria-hidden="true"
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm font-extrabold ${NOVA_CLASSES[novaGroup]}`}
            >
              {novaGroup}
            </span>
            <div>
              <p className="font-semibold">{t.novaHeading(novaGroup)}</p>
              <p className="text-xs text-ink-muted">{t.novaGroups[novaGroup]}</p>
            </div>
          </div>
        )}
        {nutrition !== undefined && traffic.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink-muted">
              {t.trafficHeading(t.per[nutrition.basis])}
            </p>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {traffic.map(({ key, grams, level }) => (
                <li
                  key={key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-oat px-3 py-2 text-sm tabular-nums"
                >
                  <span>{t.trafficNutrients[key]}</span>
                  <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap">
                    <span
                      aria-hidden="true"
                      className={`h-3 w-3 shrink-0 rounded-full ${LEVEL_DOT_CLASSES[level]}`}
                    />
                    {`${formatDecimal(grams, { digits: 1 })} g · ${t.levels[level]}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {allergens.length === 0 ? null : (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-ink-muted">{t.allergens}</p>
            <ul aria-label={t.allergens} className="flex flex-wrap gap-1.5">
              {allergens.map((name) => (
                <li
                  key={name}
                  className="rounded-full border border-line bg-soon-bg px-3 py-1 text-xs font-semibold text-ink"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
        )}
        {nutrition === undefined ? (
          <NutritionPhoto item={item} intro={t.photo.missing} />
        ) : (
          <NutritionTable
            nutrition={nutrition}
            {...(estimated ? { caption: t.estimated.per(t.per[nutrition.basis]) } : {})}
          />
        )}
        {estimated ? (
          <>
            <p className="text-xs text-ink-muted">
              {item.nutritionFood === undefined
                ? null
                : `${t.estimated.average(item.nutritionFood)} `}
              {t.estimated.source(BLV_VERSION)}
            </p>
            <NutritionPhoto item={item} intro={t.estimated.photo} />
          </>
        ) : null}
        {estimated || (nutrition === undefined && item.productSource !== 'off') ? null : (
          <p className="text-xs text-ink-muted">
            {fromPhoto ? t.photo.note : t.hint}{' '}
            {item.productSource === 'off' && !fromPhoto ? (
              <a
                href={offHref}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                {messages.scanner.attribution}
              </a>
            ) : null}
          </p>
        )}
      </div>
    </details>
  );
}
