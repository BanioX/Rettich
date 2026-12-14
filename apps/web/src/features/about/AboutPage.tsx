import { brand } from '@fridgeai/core';
import { Code, ExternalLink } from 'lucide-react';
import { messages } from '../../app/messages.de-CH';
import { appVersion } from '../../app/version';
import { BackLink } from '../../ui/BackLink';
import { GROUPED_ROW_LINK, GroupedList, GroupedListItem } from '../../ui/GroupedList';

const t = messages.about;

/**
 * «Über Onestrand Food» (ADR-0115): the mark and the word mark, the version, and what the GNU AGPLv3
 * asks of every deployment: the copyright line and a way to the source (section 13).
 */
export function AboutPage() {
  return (
    <div className="space-y-6">
      <div>
        <BackLink to="/settings" label={messages.pages.settings} />
        <h1 className="large-title">{messages.pages.about}</h1>
      </div>
      <section className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-4 py-8 text-center shadow-card">
        <img src="/icon.svg" alt="" width={80} height={80} className="rounded-[1.25rem]" />
        <p className="mt-2 mr-[-0.32em] text-[15px] font-semibold tracking-[0.32em]">
          {brand.wordmark}
        </p>
        <p className="text-ink-muted">{brand.claim.de}</p>
        <p className="text-sm text-ink-muted tabular-nums">{t.version(appVersion)}</p>
      </section>
      <GroupedList>
        <GroupedListItem>
          <a
            href={brand.source}
            target="_blank"
            rel="noopener noreferrer"
            className={`${GROUPED_ROW_LINK} flex min-h-14 items-center gap-3 py-2 pr-3 pl-4`}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-brand-700">
              <Code size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t.source}</span>
              <span className="block text-sm text-ink-muted">{t.sourceDetail}</span>
            </span>
            <ExternalLink size={18} aria-hidden="true" className="shrink-0 text-ink-muted/60" />
          </a>
        </GroupedListItem>
      </GroupedList>
      <section aria-labelledby="about-licence" className="space-y-2">
        <h2 id="about-licence" className="px-4 text-sm font-semibold text-ink-muted uppercase">
          {t.licenceTitle}
        </h2>
        <div className="space-y-3 rounded-2xl bg-surface p-4 shadow-card">
          <p>{t.licence}</p>
          <p>{t.marks}</p>
          <p className="text-sm text-ink-muted">{brand.copyright}</p>
        </div>
      </section>
      <section aria-labelledby="about-data" className="space-y-2">
        <h2 id="about-data" className="px-4 text-sm font-semibold text-ink-muted uppercase">
          {t.dataTitle}
        </h2>
        <p className="rounded-2xl bg-surface p-4 shadow-card">{t.data}</p>
      </section>
    </div>
  );
}
