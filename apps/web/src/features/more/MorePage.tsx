import { daysBetween } from '@fridgeai/core';
import {
  Award,
  ClipboardCheck,
  FileChartColumn,
  HistoryIcon,
  Leaf,
  MapPin,
  Plane,
  ShoppingBasket,
  Smartphone,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useAppData } from '../../app/AppData';
import { extrasLevel, isShown, useExtras, type ExtraGroup } from '../../app/extras';
import { messages } from '../../app/messages.de-CH';
import { isParked, type Parked } from '../../app/parked';
import { Card } from '../../ui/Card';
import { MenuList, type MenuEntry } from '../../ui/MenuList';
import { SettingsButton } from '../../ui/SettingsButton';
import { readLastCheck } from '../check/check-state';

const t = messages.more;

/** Already started from the home screen (iPhone: navigator.standalone, others: display mode). */
function isInstalled(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return (
    iosStandalone ||
    // Typed as always there, but missing in older WebViews and in test DOMs.
    (typeof (window.matchMedia as unknown) === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches)
  );
}

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);

/**
 * «Mehr» (ADR-0031): everything that is not the daily fridge – Nachkaufen, the balance, reports,
 * the install hint – as one menu. Settings and the person's data sit behind the gear (ADR-0098).
 */
export function MorePage() {
  const { today } = useAppData();
  const [lastCheck] = useState(readLastCheck);
  const extras = useExtras();
  /** Two groups as in the iOS settings (ADR-0076): what you use each week comes first. */
  const groups: {
    id: string;
    title: string;
    entries: (MenuEntry & { extra?: ExtraGroup; parked?: Parked })[];
  }[] = [
    {
      id: 'daily',
      title: t.groups.daily,
      entries: [
        {
          to: '/shopping',
          icon: ShoppingBasket,
          title: messages.pages.shopping,
          detail: t.shoppingDetail,
        },
        {
          to: '/check',
          icon: ClipboardCheck,
          title: messages.pages.check,
          detail: t.checkDetail(lastCheck === null ? null : daysBetween(lastCheck, today)),
          extra: 'routines',
        },
        {
          to: '/more/spots',
          icon: MapPin,
          title: messages.pages.spots,
          detail: t.spotsDetail,
          extra: 'spots',
        },
        {
          to: '/more/vacation',
          icon: Plane,
          title: t.vacationLabel,
          detail: t.vacationDetail,
          extra: 'routines',
        },
      ],
    },
    {
      id: 'balance',
      title: t.groups.balance,
      entries: [
        {
          to: '/more/history',
          icon: HistoryIcon,
          title: messages.pages.history,
          detail: t.historyDetail,
        },
        {
          parked: 'climate' as const,
          to: '/more/climate',
          icon: Leaf,
          title: messages.pages.climate,
          detail: t.climateDetail,
          extra: 'insights',
        },
        {
          parked: 'achievements' as const,
          to: '/more/achievements',
          icon: Award,
          title: messages.pages.achievements,
          detail: t.achievementsDetail,
          extra: 'insights',
        },
        {
          to: '/more/reports',
          icon: FileChartColumn,
          title: messages.reports.title,
          detail: t.reportsDetail,
          extra: 'insights',
        },
      ],
    },
  ];
  // Extras the person has not switched on stay out of the menu (ADR-0095); their pages still open.
  const shown = groups.map((group) => ({
    ...group,
    entries: group.entries.filter(
      (entry) =>
        (entry.extra === undefined || isShown(extras, entry.extra)) &&
        (entry.parked === undefined || !isParked(entry.parked)),
    ),
  }));
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="large-title">{messages.pages.more}</h1>
        <SettingsButton />
      </div>

      {isInstalled() ? null : (
        <Card variant="tip">
          <h2 className="flex items-center gap-2 font-semibold">
            <Smartphone size={20} aria-hidden="true" />
            {t.install}
          </h2>
          <p className="mt-1">{isIos() ? t.installIos : t.installOther}</p>
        </Card>
      )}

      {shown.map((group) => (
        <section key={group.id} aria-labelledby={`more-${group.id}`} className="space-y-2">
          <h2
            id={`more-${group.id}`}
            className="px-4 text-sm font-semibold text-ink-muted uppercase"
          >
            {group.title}
          </h2>
          <MenuList entries={group.entries} />
        </section>
      ))}

      {extrasLevel(extras) === 'extended' ? null : (
        <p className="px-4 text-sm text-ink-muted">
          {t.moreFunctionsBefore}
          <Link
            to="/settings/extras"
            className="font-semibold text-basil-700 underline underline-offset-2"
          >
            {t.moreFunctionsLink}
          </Link>
        </p>
      )}
    </div>
  );
}
