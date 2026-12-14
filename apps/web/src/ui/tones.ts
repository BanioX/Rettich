/**
 * Semantic tones of the design system (see docs/design.md).
 * Colour always comes with text: a tone never carries meaning on its own. Only status has colour
 * (ADR-0075): amber for «bald», red for «heute», «abgelaufen» and «entsorgt»; the rest is silver.
 */
export type Tone = 'soon' | 'today' | 'danger' | 'neutral';

interface ToneClasses {
  /** Background + text for chips and badges. */
  chip: string;
}

export const toneClasses: Record<Tone, ToneClasses> = {
  soon: { chip: 'bg-soon-bg text-soon' },
  today: { chip: 'bg-today-bg text-today' },
  danger: { chip: 'bg-danger text-white' },
  neutral: { chip: 'bg-surface-muted text-ink-muted' },
};
