import { messages } from '../../app/messages.de-CH';
import { EXTRA_GROUPS, useExtras, writeExtras, type ExtrasState } from '../../app/extras';
import { BackLink } from '../../ui/BackLink';
import { GroupedList, GroupedListItem } from '../../ui/GroupedList';
import { Switch } from '../../ui/Switch';

const t = messages.extras;

type Level = 'simple' | 'basis' | 'extended';
const LEVELS: readonly Level[] = ['simple', 'basis', 'extended'];

/** The level the radio shows: «Erweitert» also covers an own choice of groups. */
function levelOf(state: ExtrasState): Level {
  if (state.simple) return 'simple';
  return state.on ? 'extended' : 'basis';
}

/** Switching the level keeps the groups, so going back to «Erweitert» restores the own choice. */
function choose(state: ExtrasState, level: Level): ExtrasState {
  return { ...state, simple: level === 'simple', on: level === 'extended' };
}

/**
 * «Einstellungen › Funktionen» (ADR-0095, ADR-0099): three levels, Einfach, Normal and Erweitert; under
 * «Erweitert» every group of extras on its own, like the iOS settings. The choice belongs to this device and changes no data.
 */
export function ExtrasPage() {
  const extras = useExtras();
  const current = levelOf(extras);

  return (
    <div className="space-y-6">
      <div>
        <BackLink to="/settings" label={messages.pages.settings} />
        <h1 className="large-title">{messages.pages.extras}</h1>
      </div>
      <p className="text-ink-muted">{t.intro}</p>

      <fieldset className="space-y-2">
        <legend className="mb-2 px-4 text-sm font-semibold text-ink-muted uppercase">
          {t.levelTitle}
        </legend>
        <GroupedList>
          {LEVELS.map((level) => (
            <GroupedListItem key={level}>
              <label className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2">
                <input
                  type="radio"
                  name="extras-level"
                  value={level}
                  checked={current === level}
                  aria-describedby={`extras-level-${level}`}
                  onChange={() => {
                    writeExtras(choose(extras, level));
                  }}
                  className="size-5 shrink-0 accent-basil-700"
                />
                <span className="min-w-0">
                  <span className="block font-semibold">{t.levels[level].title}</span>
                  <span id={`extras-level-${level}`} className="block text-sm text-ink-muted">
                    {t.levels[level].detail}
                  </span>
                </span>
              </label>
            </GroupedListItem>
          ))}
        </GroupedList>
      </fieldset>

      {current === 'extended' ? (
        <section aria-labelledby="extras-groups" className="space-y-2">
          <h2 id="extras-groups" className="px-4 text-sm font-semibold text-ink-muted uppercase">
            {t.groupsTitle}
          </h2>
          <GroupedList>
            {EXTRA_GROUPS.map((group) => (
              <GroupedListItem
                key={group}
                className="flex min-h-14 items-center justify-between gap-4 px-4 py-2"
              >
                <div className="min-w-0">
                  <span id={`extras-${group}`} className="block font-semibold">
                    {t.groups[group].title}
                  </span>
                  <span id={`extras-${group}-detail`} className="block text-sm text-ink-muted">
                    {t.groups[group].detail}
                  </span>
                </div>
                <Switch
                  checked={extras.groups[group]}
                  labelledBy={`extras-${group}`}
                  describedBy={`extras-${group}-detail`}
                  onChange={(checked) => {
                    writeExtras({ ...extras, groups: { ...extras.groups, [group]: checked } });
                  }}
                />
              </GroupedListItem>
            ))}
          </GroupedList>
        </section>
      ) : null}
    </div>
  );
}
