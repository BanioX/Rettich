import { chooseLanguage, LANGUAGES, startLanguage, type Language } from '../../app/language';
import { messages } from '../../app/messages';
import { BackLink } from '../../ui/BackLink';
import { GroupedList, GroupedListItem } from '../../ui/GroupedList';

const t = messages.language;

/** Stores the language and, if it changes, reloads: only the chosen catalogue is ever loaded. */
export function switchLanguage(
  language: Language,
  reload: () => void = () => {
    window.location.reload();
  },
) {
  chooseLanguage(language);
  if (language !== startLanguage) reload();
}

/**
 * «Einstellungen › Sprache» (ADR-0116): German or English, each named in its own language, so
 * anyone finds theirs. A change reloads the app; the data stays where it is.
 */
export function LanguagePage() {
  return (
    <div className="space-y-6">
      <div>
        <BackLink to="/settings" label={messages.pages.settings} />
        <h1 className="large-title">{messages.pages.language}</h1>
      </div>
      <p className="text-ink-muted">{t.intro}</p>
      <fieldset>
        <legend className="sr-only">{messages.pages.language}</legend>
        <GroupedList>
          {LANGUAGES.map((language) => (
            <GroupedListItem key={language} inset="text">
              <label
                lang={language}
                className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2"
              >
                <input
                  type="radio"
                  name="language"
                  value={language}
                  checked={startLanguage === language}
                  onChange={() => {
                    switchLanguage(language);
                  }}
                  className="size-5 shrink-0 accent-brand-700"
                />
                <span className="font-semibold">{t.names[language]}</span>
              </label>
            </GroupedListItem>
          ))}
        </GroupedList>
      </fieldset>
    </div>
  );
}
