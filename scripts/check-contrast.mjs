// Proves the colour pairs of the design system (docs/design.md, ADR-0075): reads the tokens from
// apps/web/src/index.css, light and dark, and checks every pair against its WCAG minimum.
// Usage: pnpm contrast   (exit code 1 if a pair fails or a token is missing)
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../apps/web/src/index.css', import.meta.url), 'utf8');

/** `--color-name: value;` declarations of one block: #rrggbb or `rgb(r g b / a)`. */
function tokens(block) {
  const map = new Map();
  for (const [, name, value] of block.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)) {
    map.set(name, value.trim().toLowerCase());
  }
  return map;
}

const themeBlock = /@theme\s*\{([\s\S]*?)\n\}/.exec(css)?.[1];
const darkBlock = /prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([\s\S]*?)\n\s{2}\}/.exec(
  css,
)?.[1];
if (themeBlock === undefined || darkBlock === undefined) {
  console.error('Could not find the @theme block or the dark :root block in index.css');
  process.exit(1);
}
const light = tokens(themeBlock);
const dark = new Map([...light, ...tokens(darkBlock)]);

/** Red as text on the dark ground is set on `.text-today` and `.text-danger`, not on a token. */
const darkRed = /\.text-danger\s*\{\s*color:\s*(#[0-9a-f]{6})/i.exec(css)?.[1]?.toLowerCase();
if (darkRed === undefined) {
  console.error('Could not find the dark red text colour (.text-danger) in index.css');
  process.exit(1);
}

/** [r, g, b, alpha] of a token value. */
function parse(value) {
  const hex = /^#([0-9a-f]{6})$/.exec(value);
  if (hex !== null) {
    const n = Number.parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgb = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\s*\)$/.exec(value);
  if (rgb !== null) {
    return [
      Number(rgb[1]),
      Number(rgb[2]),
      Number(rgb[3]),
      rgb[4] === undefined ? 1 : Number(rgb[4]),
    ];
  }
  throw new Error(`Cannot read colour ${value}`);
}

/** A colour with alpha laid over an opaque background. */
function over(foreground, background) {
  const [r, g, b, a] = parse(foreground);
  const [br, bg, bb] = parse(background);
  return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)];
}

function luminance([r, g, b]) {
  const channel = (value) => {
    const v = value / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(foreground, background) {
  const [high, low] = [luminance(over(foreground, background)), luminance(parse(background))].sort(
    (x, y) => y - x,
  );
  return (high + 0.05) / (low + 0.05);
}

const WHITE = '#ffffff';
const failures = [];
let checked = 0;

function check(mode, label, foreground, background, minimum) {
  if (foreground === undefined || background === undefined) {
    failures.push(`${mode}  ${label}: token missing`);
    process.stdout.write(`FAIL ${mode.padEnd(5)} ${label}: token missing\n`);
    return;
  }
  checked += 1;
  const value = ratio(foreground, background);
  const line = `${mode.padEnd(5)} ${label.padEnd(46)} ${value.toFixed(2).padStart(6)}  (min ${minimum})`;
  if (value < minimum) failures.push(line);
  process.stdout.write(`${value < minimum ? 'FAIL ' : 'ok   '}${line}\n`);
}

for (const [mode, t, red] of [
  ['light', light, light.get('today')],
  ['dark', dark, darkRed],
]) {
  for (const surface of ['oat', 'surface', 'surface-muted']) {
    check(mode, `ink on ${surface}`, t.get('ink'), t.get(surface), 7);
    check(mode, `ink-muted on ${surface}`, t.get('ink-muted'), t.get(surface), 4.5);
    check(mode, `accent (blue text, link) on ${surface}`, t.get('accent'), t.get(surface), 4.5);
    check(mode, `red text on ${surface}`, red, t.get(surface), 4.5);
    check(mode, `soon on ${surface}`, t.get('soon'), t.get(surface), 4.5);
    // The focus ring and the chosen border are graphics: 3:1.
    check(mode, `focus ring (accent) on ${surface}`, t.get('accent'), t.get(surface), 3);
  }
  // The chosen segment on its track is a graphic: 3:1.
  check(
    mode,
    'chosen segment (action) on surface-muted',
    t.get('action'),
    t.get('surface-muted'),
    3,
  );
  // Fills with white text.
  check(mode, 'white on action (button)', WHITE, t.get('action'), 4.5);
  check(mode, 'white on action-pressed', WHITE, t.get('action-pressed'), 4.5);
  check(mode, 'white on danger («Nicht mehr verwenden»)', WHITE, t.get('danger'), 4.5);
  // The one dark card.
  check(mode, 'white on onyx (dark card)', WHITE, t.get('onyx'), 7);
  check(mode, 'silver on onyx', t.get('silver'), t.get('onyx'), 4.5);
  // Tints with their text.
  check(mode, 'accent on accent-tint (tip card)', t.get('accent'), t.get('accent-tint'), 4.5);
  check(
    mode,
    'accent on accent-tint-strong (tab)',
    t.get('accent'),
    t.get('accent-tint-strong'),
    4.5,
  );
  check(mode, 'ink on accent-tint', t.get('ink'), t.get('accent-tint'), 7);
  check(mode, 'soon on soon-bg', t.get('soon'), t.get('soon-bg'), 4.5);
  check(mode, 'red text on today-bg', red, t.get('today-bg'), 4.5);
}

process.stdout.write(`\n${String(checked)} pairs checked, ${String(failures.length)} failed.\n`);
if (failures.length > 0) {
  console.error(`\nContrast too low:\n${failures.join('\n')}`);
  process.exit(1);
}
