interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Id of the visible text that names the switch. */
  labelledBy: string;
  /** Id of a short explanation under the name. */
  describedBy?: string;
  disabled?: boolean;
}

/**
 * An iOS switch (ADR-0021): 56 × 32 px to see, 56 × 46 px to tap (an invisible margin above and
 * below), emerald when on, with `role="switch"` for screen readers.
 */
export function Switch({ checked, onChange, labelledBy, describedBy, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => {
        onChange(!checked);
      }}
      className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors after:absolute after:inset-x-0 after:-inset-y-2 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-50 ${
        checked ? 'border-brand-700 bg-brand-700' : 'border-line bg-surface-muted'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-card transition-transform ${
          checked ? 'translate-x-6' : ''
        }`}
      />
    </button>
  );
}
