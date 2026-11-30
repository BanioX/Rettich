import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  markSwipeBack,
  takeSwipeArrival,
  targetPath,
  transitionKind,
  withPageTransitions,
} from './page-transition';

describe('transitionKind', () => {
  it('cross-fades between the tabs', () => {
    expect(transitionKind('/', '/inventory')).toBe('tab');
    expect(transitionKind('/inventory', '/more')).toBe('tab');
    expect(transitionKind('/more/', '/')).toBe('tab');
  });

  it('pushes a deeper page in and goes back to a parent', () => {
    expect(transitionKind('/inventory', '/inventory/abc')).toBe('forward');
    expect(transitionKind('/', '/check')).toBe('forward');
    expect(transitionKind('/more', '/more/reports/view')).toBe('forward');
    expect(transitionKind('/inventory/abc', '/inventory')).toBe('back');
    expect(transitionKind('/more/reports/view', '/more/reports')).toBe('back');
    expect(transitionKind('/check', '/')).toBe('back');
  });

  it('follows the history and keeps still on the same page', () => {
    expect(transitionKind('/inventory/abc', -1)).toBe('back');
    expect(transitionKind('/inventory', 1)).toBe('forward');
    expect(transitionKind('/inventory', 0)).toBe('none');
    expect(transitionKind('/inventory', '/inventory')).toBe('none');
  });

  it('pushes a page of another section in', () => {
    expect(transitionKind('/inventory/abc', '/knowledge/recipes/x')).toBe('forward');
  });
});

describe('targetPath', () => {
  it('resolves strings and path objects', () => {
    expect(targetPath('/inventory?view=kind', '/')).toBe('/inventory');
    expect(targetPath('reports', '/more/')).toBe('/more/reports');
    expect(targetPath({ pathname: '/check' }, '/')).toBe('/check');
    expect(targetPath({ search: '?q=milch' }, '/inventory')).toBe('/inventory');
  });
});

describe('withPageTransitions', () => {
  afterEach(() => {
    delete document.documentElement.dataset.transition;
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, 'startViewTransition');
    window.sessionStorage.clear();
  });

  /** The router's own navigate stays reachable as `spy` after the wrapper replaces it. */
  function fakeRouter() {
    const spy = vi.fn<(to: unknown, options?: unknown) => Promise<void>>(() => Promise.resolve());
    return { spy, navigate: spy, subscribe: vi.fn(() => () => undefined) };
  }

  /** A browser that animates (or not); its transitions run the update at once, like Chromium. */
  function allowMotion(reduce: boolean) {
    const start = vi.fn((update: () => Promise<void> | void) => {
      const updateCallbackDone = Promise.resolve(update());
      return { updateCallbackDone, finished: updateCallbackDone, ready: updateCallbackDone };
    });
    Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: reduce })),
    );
    return start;
  }

  /**
   * A window of its own for each test: the history listener of an earlier test would otherwise
   * hear the same event and decide too.
   */
  function ownWindow(idx: number) {
    window.history.replaceState({ idx }, '');
    const events = new EventTarget();
    const win = Object.assign(events, {
      document,
      history: window.history,
      location: window.location,
      sessionStorage: window.sessionStorage,
      matchMedia: (query: string) => window.matchMedia(query),
    }) as unknown as Window;
    const step = (to: number) => {
      events.dispatchEvent(new PopStateEvent('popstate', { state: { idx: to } }));
    };
    return { win, step };
  }

  it('starts the transition itself and lets the router render inside it at once', async () => {
    const start = allowMotion(false);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner);
    await router.navigate('/inventory', { replace: false });
    expect(start).toHaveBeenCalledTimes(1);
    expect(inner.spy).toHaveBeenCalledWith('/inventory', { replace: false, flushSync: true });
    expect(document.documentElement.dataset.transition).toBe('tab');
  });

  it('never asks the router for a view transition, so it never replays one on a step back', async () => {
    // The router remembers every way it animated and replays it when the history steps back;
    // on the iPhone that showed the old page once more after the back swipe.
    allowMotion(false);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner);
    await router.navigate('/inventory/new', { viewTransition: true });
    for (const call of inner.spy.mock.calls) {
      expect(call[1]).not.toHaveProperty('viewTransition');
    }
  });

  it('forgets the movements an older version asked the router to replay', () => {
    window.sessionStorage.setItem('remix-router-transitions', '{"/":["/inventory"]}');
    withPageTransitions(() => fakeRouter());
    expect(window.sessionStorage.getItem('remix-router-transitions')).toBeNull();
  });

  it('leaves a step in the history to the router, without a movement', async () => {
    const start = allowMotion(false);
    const { win, step } = ownWindow(3);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner, win);
    document.documentElement.dataset.transition = 'forward';
    await router.navigate(-1);
    expect(inner.spy).toHaveBeenCalledWith(-1, undefined);
    step(2);
    expect(start).not.toHaveBeenCalled();
    expect(document.documentElement.dataset.transition).toBeUndefined();
  });

  it('leaves the navigation as it is without motion', async () => {
    const start = allowMotion(true);
    const inner = fakeRouter();
    const router = withPageTransitions(() => inner);
    await router.navigate('/inventory/new');
    expect(start).not.toHaveBeenCalled();
    expect(inner.spy).toHaveBeenCalledWith('/inventory/new', undefined);
    expect(document.documentElement.dataset.transition).toBeUndefined();
  });

  it('lets the page behind slide in once after the edge swipe of Rettich', () => {
    allowMotion(false);
    const { win, step } = ownWindow(3);
    withPageTransitions(() => fakeRouter(), win);
    markSwipeBack();
    step(2);
    expect(takeSwipeArrival()).toBe(true);
    expect(takeSwipeArrival()).toBe(false);
    // A step the system made: nothing slides.
    step(1);
    expect(takeSwipeArrival()).toBe(false);
  });
});
