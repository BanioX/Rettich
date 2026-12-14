// Proves the colours (docs/release-1.0.md, «Barrierefreiheit»): every pairing of text and ground
// the app uses meets WCAG AA in light and dark mode. Text needs 4.5:1, focus rings and the edges
// of controls 3:1 (WCAG 1.4.3, 1.4.11). The values come from apps/web/src/index.css, the one place
// for colour, so a new colour cannot ship without passing here.
import { readFileSync } from 'node:fs';

const CSS_PATH = 'apps/web/src/index.css';
const TEXT = 4.5;
const EDGE = 3;

/** [what, foreground class, background class, minimum]. Classes as in the components. */
const PAIRS = [
  ...['bg-oat', 'bg-surface', 'bg-surface-muted', 'bg-brand-50', 'bg-brand-100'].map((bg) => [
    'Text',
    'text-ink',
    bg,
    TEXT,
  ]),
  ...['bg-oat', 'bg-surface', 'bg-surface-muted', 'bg-brand-50'].map((bg) => [
    'Nebentext',
    'text-ink-muted',
    bg,
    TEXT,
  ]),
  ...['text-brand-600', 'text-brand-700', 'text-brand-800', 'text-brand-900'].flatMap((fg) =>
    ['bg-oat', 'bg-surface', 'bg-brand-50'].map((bg) => ['Akzent als Schrift', fg, bg, TEXT]),
  ),
  ['Knopf', 'text-white', 'bg-brand-700', TEXT],
  ['Knopf, gedrückt', 'text-white', 'bg-brand-800', TEXT],
  ['Dunkle Karte', 'text-white', 'bg-onyx', TEXT],
  ['Dunkle Karte, Nebentext', 'text-silver', 'bg-onyx', TEXT],
  ['Bald', 'text-soon', 'bg-soon-bg', TEXT],
  ['Bald', 'text-soon', 'bg-surface', TEXT],
  ...['bg-today-bg', 'bg-surface', 'bg-oat'].map((bg) => ['Heute', 'text-today', bg, TEXT]),
  ['Entsorgt', 'text-danger', 'bg-surface', TEXT],
  ['Entsorgt, Fläche', 'text-white', 'bg-danger', TEXT],
  ['Tiefkühler', 'text-ice', 'bg-ice-bg', TEXT],
  ['Vorratsschrank', 'text-wheat', 'bg-wheat-bg', TEXT],
  ['Notvorrat', 'text-olive', 'bg-olive-bg', TEXT],
  ...['bg-oat', 'bg-surface'].map((bg) => ['Fokusring, Feldrand', 'outline-brand-600', bg, EDGE]),
];

// Comments go first: they would otherwise stick to the selector that follows them.
const css = readFileSync(CSS_PATH, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The body of the block that starts at `start` (the index of its opening brace). */
function block(start) {
  let depth = 0;
  for (let index = start; index < css.length; index += 1) {
    if (css[index] === '{') depth += 1;
    if (css[index] === '}' && --depth === 0) return css.slice(start + 1, index);
  }
  throw new Error(`Unclosed block at ${String(start)} in ${CSS_PATH}`);
}

function tokens(body) {
  return Object.fromEntries(
    [...body.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2]]),
  );
}

const light = tokens(block(css.indexOf('{', css.indexOf('@theme'))));
const darkBody = block(css.indexOf('{', css.indexOf('@media (prefers-color-scheme: dark)')));
// Only the dark block's `:root` sets colour tokens; the rest of the block is text rules (below).
const dark = { ...light, ...tokens(darkBody) };

/** Rules in dark mode that give a text class another colour, e.g. `.text-brand-700 { … }`. */
const darkText = {};
for (const rule of darkBody.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const color = /(?:^|;)\s*color:\s*([^;]+);/.exec(rule[2]);
  if (color === null) continue;
  for (const selector of rule[1].split(',')) {
    const name = selector.trim();
    if (name.startsWith('.')) darkText[name.slice(1)] = color[1].trim();
  }
}

function resolve(value, palette) {
  const reference = /^var\(--color-([a-z0-9-]+)\)$/.exec(value.trim());
  return reference === null ? value.trim() : resolve(palette[reference[1]], palette);
}

function colorOf(className, palette, overrides) {
  if (className in overrides) return resolve(overrides[className], palette);
  const name = className.replace(/^(text|bg|outline|border)-/, '');
  if (name === 'white') return '#ffffff';
  if (!(name in palette)) throw new Error(`No colour --color-${name} in ${CSS_PATH}`);
  return resolve(palette[name], palette);
}

function luminance(hex) {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (match === null) throw new Error(`Not a six-digit hex colour: ${hex}`);
  const channels = [0, 2, 4].map((offset) => {
    const value = parseInt(match[1].slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function ratio(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const failures = [];
const rows = PAIRS.map(([what, fg, bg, minimum]) => {
  const cells = [
    ['hell', light, {}],
    ['dunkel', dark, darkText],
  ].map(([mode, palette, overrides]) => {
    const value = ratio(colorOf(fg, palette, overrides), colorOf(bg, palette, {}));
    if (value < minimum) failures.push(`${what}: ${fg} auf ${bg}, ${mode} ${value.toFixed(2)}:1`);
    return `${value.toFixed(2)}${value < minimum ? ' ✗' : ''}`;
  });
  return `${what.padEnd(32)} ${`${fg} / ${bg}`.padEnd(40)} ≥${String(minimum).padEnd(4)} ${cells
    .map((cell) => cell.padStart(8))
    .join(' ')}`;
});

const header = `${'Paarung'.padEnd(32)} ${'Klassen'.padEnd(40)} ${'Ziel'.padEnd(5)}     hell   dunkel`;
process.stdout.write(`${[header, ...rows].join('\n')}\n`);
if (failures.length > 0) {
  console.error(`\n${String(failures.length)} Paarung(en) unter WCAG AA:\n${failures.join('\n')}`);
  process.exit(1);
}
process.stdout.write(
  `\nAlle ${String(PAIRS.length)} Paarungen erfüllen WCAG AA, hell und dunkel.\n`,
);
