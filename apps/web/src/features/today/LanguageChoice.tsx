import { useState } from 'react';
import { chosenLanguage, suggestedLanguage, type Language } from '../../app/language';
import { messages } from '../../app/messages';
import { switchLanguage } from '../settings/LanguagePage';

const t = messages.language;

/**
 * At first start (ADR-0116): German or English, before anything else, with the device's language
 * first. Shown until the person has chosen; later the choice lives under «Einstellungen › Sprache».
 */
export function LanguageChoice() {
  const [open, setOpen] = useState(() => chosenLanguage() === null);
  if (!open) return null;
  const first = suggestedLanguage();
  const order: Language[] = first === 'en' ? ['en', 'de-CH'] : ['de-CH', 'en'];
  return (
    <section aria-labelledby="language-choice" className="space-y-2">
      <h2 id="language-choice" className="px-4 text-sm font-semibold text-ink-muted uppercase">
        {t.choose}
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {order.map((language) => (
          <button
            key={language}
            type="button"
            lang={language}
            onClick={() => {
              switchLanguage(language);
              setOpen(false);
            }}
            className="min-h-12 rounded-xl bg-surface px-4 font-semibold shadow-card hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {t.names[language]}
          </button>
        ))}
      </div>
    </section>
  );
}
