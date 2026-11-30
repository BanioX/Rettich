import type { To } from 'react-router';

/** How a navigation moves, iOS style (ADR-0088): deeper pages push in, tabs cross-fade. */
export type TransitionKind = 'forward' | 'back' | 'tab' | 'none';

/** Rettich's own swipe from the edge moved the page out; the page behind slides in after it. */
let swipedBack = false;
/** The step back that followed Rettich's own swipe has arrived; the new page may slide in. */
let arrivedBySwipe = false;

export function markSwipeBack(): void {
  swipedBack = true;
}

/** True once after the step back of Rettich's own edge swipe: the new page slides in. */
export function takeSwipeArrival(): boolean {
  const arrived = arrivedBySwipe;
  arrivedBySwipe = false;
  return arrived;
}

/** The roots of the tab bar (AppShell); `/` is Start. */
const TAB_ROOTS: readonly string[] = ['/', '/inventory', '/add', '/knowledge', '/more'];

const trim = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/** Start, Vorrat, Erfassen, Wissen and Mehr: pages without a page behind them. */
export const isTabRoot = (path: string) => TAB_ROOTS.includes(trim(path));

const isWithin = (path: string, parent: string) =>
  parent === '/' ? path !== '/' : path.startsWith(`${parent}/`);

/** The kind of transition from one path to another; `to` as a number is a step in the history. */
export function transitionKind(fromPath: string, to: string | number): TransitionKind {
  if (typeof to === 'number') {
    return to < 0 ? 'back' : to > 0 ? 'forward' : 'none';
  }
  const from = trim(fromPath);
  const next = trim(to);
  if (from === next) {
    // Same page, other filter or search: nothing should move.
    return 'none';
  }
  if (TAB_ROOTS.includes(from) && TAB_ROOTS.includes(next)) {
    return 'tab';
  }
  if (isWithin(from, next) && next !== '/') {
    // Up to a parent page in the same section, e.g. an item back to «Vorrat».
    return 'back';
  }
  if (next === '/' && from !== '/') {
    return TAB_ROOTS.includes(from) ? 'tab' : 'back';
  }
  return 'forward';
}

/** The path a navigation goes to, relative links resolved against the current address. */
export function targetPath(to: To, current: string): string {
  if (typeof to === 'string') {
    return new URL(to, `http://localhost${current}`).pathname;
  }
  return to.pathname ?? current;
}

interface NavigatingRouter {
  navigate: (...args: never[]) => unknown;
  subscribe: (listener: () => void) => () => void;
}

/** True when the browser can animate and the person has not asked for less motion. */
export function canAnimate(win: Window = window): boolean {
  return (
    typeof win.document.startViewTransition === 'function' &&
    !win.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Where React Router keeps the movements it replays on a step back (`remix-router-transitions`). */
const REPLAYS_KEY = 'remix-router-transitions';

/**
 * Creates the router with a view transition for every navigation Rettich starts itself: links and
 * buttons. A step in the history (the back swipe of iOS, the back button of the browser, Rettich's
 * own edge swipe) changes the page at once, without any view transition (ADR-0107).
 *
 * Why Rettich starts the transition itself instead of the router's `viewTransition` option: the
 * router remembers every way it animated and replays the movement when the history steps back
 * along it. On the iPhone the system has already moved the page with the finger; the replay needs
 * several rounds of React before the new page stands, and in that gap iOS shows the old page once
 * more. Here the router never hears of a transition, so it renders a step back right away; its
 * own navigations render inside the transition with `flushSync`.
 *
 * The kind lands on `<html data-transition>`, where the CSS in index.css picks the animation.
 */
export function withPageTransitions<R extends NavigatingRouter>(
  createRouter: () => R,
  win: Window = window,
): R {
  const html = win.document.documentElement;
  // Movements an older version of Rettich asked the router for would still be replayed.
  try {
    win.sessionStorage.removeItem(REPLAYS_KEY);
  } catch {
    // Storage blocked: nothing was stored either.
  }
  win.addEventListener('popstate', () => {
    // A step in the history never animates; only Rettich's own swipe lets the next page slide in.
    delete html.dataset.transition;
    arrivedBySwipe = swipedBack;
    swipedBack = false;
  });

  const router = createRouter();
  const navigate = router.navigate.bind(router) as (
    to: To | number | null,
    options?: Record<string, unknown>,
  ) => Promise<void>;
  const wrapped = (to: To | number | null, options?: Record<string, unknown>) => {
    const { viewTransition, ...rest } = options ?? {};
    const plain = options === undefined ? undefined : rest;
    if (to === null || typeof to === 'number') {
      // A step in the history: the router renders it at once (see above).
      return navigate(to, plain);
    }
    const from = win.location.pathname;
    const kind = transitionKind(from, targetPath(to, from));
    if (kind === 'none' || viewTransition === false || !canAnimate(win)) {
      return navigate(to, plain);
    }
    html.dataset.transition = kind;
    let done: Promise<void> = Promise.resolve();
    const transition = win.document.startViewTransition(() => {
      // Rendered inside the transition, so the browser takes the new picture after it.
      done = navigate(to, { ...rest, flushSync: true });
      return done;
    });
    return transition.updateCallbackDone.then(
      () => done,
      () => done,
    );
  };
  (router as { navigate: unknown }).navigate = wrapped;
  return router;
}
