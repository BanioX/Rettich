import type { LocalDate } from '@fridgeai/core';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { useAppData } from '../../app/AppData';
import { useMoney } from '../../app/money';
import { messages } from '../../app/messages.de-CH';
import { Card } from '../../ui/Card';
import { OutcomeRings } from '../../ui/OutcomeRings';
import { ringShare } from '../../ui/ring-share';

const t = messages.today;

/** «November» for any day in November, for «Bilanz November». */
const monthName = (day: LocalDate) =>
  messages.reports.monthNames[Number(day.slice(5, 7)) - 1] ?? '';

/**
 * «Bilanz November» (step 6, US-06, ADR-0047): «Verwertet» and «Entsorgt» as two rings (ADR-0046)
 * and the link to the journal. Only what is thrown away counts (ADR-0111); rescues are no longer
 * shown. Hidden until something was closed in the period.
 */
export function ImpactCard({ from, to }: { from: LocalDate; to: LocalDate }) {
  const { householdId, inventory } = useAppData();
  const money = useMoney();
  const stats = useLiveQuery(
    () => inventory['stats.waste']({ householdId, from, to }),
    [householdId, from, to],
  );
  if (stats === undefined || stats.usedCount + stats.wastedCount === 0) {
    return null;
  }
  const used = { rappen: stats.usedRappen, count: stats.usedCount };
  const wasted = { rappen: stats.wastedRappen, count: stats.wastedCount };

  return (
    <Card>
      <h2 className="text-center font-display text-xl font-semibold">
        {t.impactTitle(monthName(from))}
      </h2>
      <div className="mt-4">
        <OutcomeRings
          used={{
            label: t.used,
            share: ringShare(used, wasted),
            value: money.format(stats.usedRappen),
            detail: t.wastedCount(stats.usedCount),
            to: '/more/history?outcome=eaten',
          }}
          wasted={{
            label: t.wasted,
            share: ringShare(wasted, used),
            value: money.format(stats.wastedRappen),
            detail: t.wastedCount(stats.wastedCount),
            to: '/more/history?outcome=wasted',
          }}
        />
      </div>
      <Link
        to="/more/history"
        className="mt-2 -mb-1 inline-flex min-h-11 items-center gap-0.5 font-semibold text-brand-700"
      >
        {messages.history.link}
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
    </Card>
  );
}
