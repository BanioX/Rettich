import { Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { messages } from '../app/messages.de-CH';

const KEY = 'fridgeai:settings-from';

/** The tabs that carry the gear, with the name «Zurück» shows (ADR-0098). */
export const SETTINGS_ORIGINS: Readonly<Record<string, string>> = {
  '/': messages.pages.start,
  '/inventory': messages.pages.inventory,
  '/knowledge': messages.pages.knowledge,
  '/more': messages.pages.more,
};

/** The tab the gear was tapped on; it survives the pages under «Einstellungen». Unknown: «Start». */
export function settingsOrigin(): string {
  try {
    const from = window.sessionStorage.getItem(KEY);
    return from !== null && from in SETTINGS_ORIGINS ? from : '/';
  } catch {
    return '/';
  }
}

/**
 * The gear at the top right of every tab (ADR-0098). Always the same place and the same sign, so
 * the settings are found, not remembered (consistency; recognition rather than recall).
 */
export function SettingsButton() {
  const { pathname } = useLocation();
  return (
    <Link
      to="/settings"
      aria-label={messages.settings.open}
      title={messages.settings.open}
      onClick={() => {
        try {
          window.sessionStorage.setItem(KEY, pathname);
        } catch {
          // Private mode without storage: «Zurück» then leads to «Start».
        }
      }}
      className="relative -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
    >
      <Settings size={24} strokeWidth={1.75} aria-hidden="true" />
    </Link>
  );
}
