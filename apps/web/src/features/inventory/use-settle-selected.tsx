import type { Id, InventoryItemView } from '@fridgeai/core';
import { Undo2 } from 'lucide-react';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { useAppData } from '../../app/AppData';
import { messages } from '../../app/messages.de-CH';
import { onListHint } from './min-stock-hint';
import { outcomeText, planOutcome, rebuyText } from './settle';
import { useToastTimer } from './use-toast-timer';

/** The toast stays this long, like the swipe toast; a hint needs a moment longer to read. */
const TOAST_MS = 8000;
const HINT_TOAST_MS = 10000;

interface Toast {
  text: string;
  hint?: string;
  /** Second line after deleting several items: the first names, then «und N weitere». */
  names?: string;
  /** Event ids of the outcomes just recorded; `null` when there is nothing to undo. */
  undo: Id[] | null;
  /** The undo restores deleted items (`undo` holds item ids) instead of undoing outcomes. */
  restore?: true;
}

/**
 * The pots (ADR-0055): settles the chosen items with one tap or drop. «Verwertet» and «Entsorgt»
 * record the whole rest of each item with `inventory.recordOutcome`, without asking anything
 * (ADR-0111: only what is thrown away counts). «Nachkaufen» puts the products on
 * the shopping list and leaves the stock alone. «Löschen» removes wrong entries (soft delete, no
 * outcome, no statistics) and can be undone by restoring them. `settle` resolves to `true` only
 * when everything worked, so the caller ends select mode; otherwise what failed is named and
 * stays selected.
 */
export function useSettleSelected(): {
  busy: boolean;
  settle: (
    items: readonly InventoryItemView[],
    action: 'eaten' | 'wasted' | 'rebuy' | 'delete',
  ) => Promise<boolean>;
  toast: ReactNode;
} {
  const { householdId, ids, inventory, shopping } = useAppData();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  /** Set at once, before React renders `busy`: a second tap in the same moment does nothing. */
  const running = useRef(false);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);
  const pause = useToastTimer(
    toast,
    toast?.hint === undefined ? TOAST_MS : HINT_TOAST_MS,
    closeToast,
  );

  const settleOutcome = useCallback(
    async (items: readonly InventoryItemView[], outcome: 'eaten' | 'wasted') => {
      const done: InventoryItemView[] = [];
      const eventIds: Id[] = [];
      const failed: InventoryItemView[] = [];
      let onList = 0;
      setBusy(true);
      for (const item of items) {
        try {
          const result = await inventory['inventory.recordOutcome']({
            commandId: ids.next(),
            householdId,
            itemId: item.id,
            outcome,
          });
          done.push(item);
          eventIds.push(result.eventId);
          if (result.addedToList === true) {
            onList += 1;
          }
        } catch {
          failed.push(item);
        }
      }
      const parts = [
        done.length === 0
          ? ''
          : outcomeText(
              done.map((item) => item.name),
              outcome,
            ),
        failed.length === 0
          ? ''
          : messages.inventory.settle.failedSome(failed.map((item) => item.name)),
      ].filter((part) => part !== '');
      const lines = [
        planOutcome(done, outcome).askStillGood ? messages.rescue.stillGood : undefined,
        onListHint(onList),
      ].filter((line) => line !== undefined);
      const hint = lines.length === 0 ? undefined : lines.join(' ');
      setToast({
        text: parts.join(' '),
        ...(hint === undefined ? {} : { hint }),
        undo: eventIds.length === 0 ? null : eventIds,
      });
      return failed.length === 0;
    },
    [householdId, ids, inventory],
  );

  const rebuy = useCallback(
    async (items: readonly InventoryItemView[]) => {
      setBusy(true);
      const added: string[] = [];
      const already: string[] = [];
      const failed: string[] = [];
      for (const item of items) {
        try {
          const result = await shopping['shopping.addItem']({
            commandId: ids.next(),
            householdId,
            name: item.name.slice(0, 80),
          });
          (result.alreadyOnList ? already : added).push(item.name);
        } catch {
          failed.push(item.name);
        }
      }
      const parts = [
        rebuyText(added, already),
        failed.length === 0 ? '' : messages.inventory.settle.failedSome(failed),
      ].filter((part) => part !== '');
      setToast({ text: parts.join(' '), undo: null });
      return failed.length === 0;
    },
    [householdId, ids, shopping],
  );

  const remove = useCallback(
    async (items: readonly InventoryItemView[]) => {
      setBusy(true);
      const done: InventoryItemView[] = [];
      const failed: string[] = [];
      for (const item of items) {
        try {
          await inventory['inventory.deleteItem']({
            commandId: ids.next(),
            householdId,
            itemId: item.id,
          });
          done.push(item);
        } catch {
          failed.push(item.name);
        }
      }
      const t = messages.inventory.settle;
      const parts = [
        done.length === 0
          ? ''
          : done.length === 1
            ? t.deletedOne(done[0]?.name ?? '')
            : t.deletedMany(done.length),
        failed.length === 0 ? '' : t.failedSome(failed),
      ].filter((part) => part !== '');
      setToast({
        text: parts.join(' '),
        ...(done.length > 1 ? { names: t.deletedNames(done.map((item) => item.name)) } : {}),
        undo: done.length === 0 ? null : done.map((item) => item.id),
        ...(done.length === 0 ? {} : { restore: true as const }),
      });
      return failed.length === 0;
    },
    [householdId, ids, inventory],
  );

  const settle = useCallback(
    async (
      items: readonly InventoryItemView[],
      action: 'eaten' | 'wasted' | 'rebuy' | 'delete',
    ) => {
      if (running.current || items.length === 0) {
        return false;
      }
      running.current = true;
      try {
        if (action === 'delete') {
          return await remove(items);
        }
        return action === 'rebuy' ? await rebuy(items) : await settleOutcome(items, action);
      } catch {
        setToast({ text: messages.inventory.select.failed, undo: null });
        return false;
      } finally {
        running.current = false;
        setBusy(false);
      }
    },
    [rebuy, remove, settleOutcome],
  );

  const undo = async (itemOrEventIds: readonly Id[], restore: boolean) => {
    if (running.current) {
      return;
    }
    running.current = true;
    setBusy(true);
    try {
      for (const id of itemOrEventIds) {
        if (restore) {
          await inventory['inventory.restoreItem']({
            commandId: ids.next(),
            householdId,
            itemId: id,
          });
        } else {
          await inventory['inventory.undoOutcome']({
            commandId: ids.next(),
            householdId,
            eventId: id,
          });
        }
      }
      setToast(null);
    } catch {
      setToast({ text: messages.inventory.undoFailed, undo: null });
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  return {
    busy,
    settle,
    // The live region stays mounted and only its content changes, so screen readers announce it.
    toast: (
      <>
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] lg:left-64 z-20 mx-auto max-w-xl px-4">
          <div
            role="status"
            {...pause}
            className="pointer-events-auto flex items-center justify-between gap-2 rounded-2xl bg-onyx py-2 pr-2 pl-4 text-white shadow-card empty:hidden"
          >
            {toast === null ? null : (
              <>
                <div>
                  <p className="font-semibold">{toast.text}</p>
                  {toast.names === undefined ? null : (
                    <p className="text-sm text-white/80">{toast.names}</p>
                  )}
                  {toast.hint === undefined ? null : (
                    <p className="text-sm text-white/80">{toast.hint}</p>
                  )}
                </div>
                {toast.undo === null ? null : (
                  <button
                    type="button"
                    disabled={busy}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 font-semibold text-white transition-colors hover:bg-white/10 disabled:opacity-50"
                    onClick={() => {
                      void undo(toast.undo ?? [], toast.restore === true);
                    }}
                  >
                    <Undo2 size={20} aria-hidden="true" />
                    {messages.inventory.undo}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </>
    ),
  };
}
