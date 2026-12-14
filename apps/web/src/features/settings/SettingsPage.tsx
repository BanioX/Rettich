import { Info, Languages, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';
import { useState } from 'react';
import { extrasLevel, isShown, useExtras } from '../../app/extras';
import { startLanguage } from '../../app/language';
import { messages } from '../../app/messages';
import { BackLink } from '../../ui/BackLink';
import { MenuList, type MenuEntry } from '../../ui/MenuList';
import { SETTINGS_ORIGINS, settingsOrigin } from '../../ui/SettingsButton';

const t = messages.settings;

/**
 * «Einstellungen» (ADR-0098): who lives here, the person's data and which functions this device
 * shows. Opened by the gear at the top right of every tab, so «Mehr» keeps only what is used.
 */
export function SettingsPage() {
  const extras = useExtras();
  /** Back to the tab the gear was tapped on, also after a visit to a page underneath. */
  const [from] = useState(settingsOrigin);
  const household: MenuEntry[] = [
    ...(isShown(extras, 'household')
      ? [
          {
            to: '/settings/people',
            icon: Users,
            title: messages.pages.people,
            detail: messages.more.peopleDetail,
          },
        ]
      : []),
    {
      to: '/settings/data',
      icon: ShieldCheck,
      title: messages.pages.data,
      detail: messages.more.dataDetail,
    },
  ];
  const device: MenuEntry[] = [
    {
      to: '/settings/extras',
      icon: SlidersHorizontal,
      title: messages.pages.extras,
      detail: messages.more.extrasDetail[extrasLevel(extras)],
    },
  ];
  const app: MenuEntry[] = [
    {
      to: '/settings/language',
      icon: Languages,
      title: messages.pages.language,
      detail: messages.language.names[startLanguage],
    },
    { to: '/settings/about', icon: Info, title: messages.pages.about, detail: t.aboutDetail },
  ];
  const groups = [
    { id: 'household', title: t.household, entries: household },
    { id: 'device', title: t.device, entries: device },
    { id: 'app', title: t.app, entries: app },
  ];
  return (
    <div className="space-y-6">
      <div>
        <BackLink to={from} label={SETTINGS_ORIGINS[from] ?? messages.pages.start} />
        <h1 className="large-title">{messages.pages.settings}</h1>
      </div>
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`settings-${group.id}`} className="space-y-2">
          <h2
            id={`settings-${group.id}`}
            className="px-4 text-sm font-semibold text-ink-muted uppercase"
          >
            {group.title}
          </h2>
          <MenuList entries={group.entries} />
        </section>
      ))}
    </div>
  );
}
