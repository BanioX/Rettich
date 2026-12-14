import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { ESSENTIALS, writeExtras } from '../../app/extras';
import { messages } from '../../app/messages.de-CH';
import { SettingsPage } from './SettingsPage';

function renderSettings() {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>Start</p> },
      { path: '/settings', element: <SettingsPage /> },
    ],
    { initialEntries: ['/settings'] },
  );
  render(<RouterProvider router={router} />);
}

const hrefs = (region: HTMLElement) =>
  within(region)
    .getAllByRole('link')
    .map((link) => link.getAttribute('href'));

describe('«Einstellungen» (ADR-0098)', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('lists the household, the data and the functions of this device', () => {
    renderSettings();
    expect(screen.getByRole('heading', { level: 1, name: messages.pages.settings })).toBeDefined();
    const household = screen.getByRole('region', { name: messages.settings.household });
    expect(hrefs(household)).toEqual(['/settings/people', '/settings/data']);
    const device = screen.getByRole('region', { name: messages.settings.device });
    expect(hrefs(device)).toEqual(['/settings/extras']);
    const app = screen.getByRole('region', { name: messages.settings.app });
    expect(hrefs(app)).toEqual(['/settings/language', '/settings/about']);
  });

  it('hides «Personen» in Normal and names the set: Normal, Erweitert or an own choice', async () => {
    writeExtras(ESSENTIALS);
    renderSettings();
    const household = screen.getByRole('region', { name: messages.settings.household });
    expect(hrefs(household)).toEqual(['/settings/data']);
    expect(screen.getByRole('link', { name: /^Funktionen.*Normal/ })).toBeDefined();
    act(() => {
      writeExtras({ simple: false, on: true, groups: { ...ESSENTIALS.groups, nutrition: false } });
    });
    expect(await screen.findByRole('link', { name: /^Funktionen.*Eigene Auswahl/ })).toBeDefined();
    act(() => {
      writeExtras({ ...ESSENTIALS, on: true });
    });
    expect(await screen.findByRole('link', { name: /^Funktionen.*Erweitert/ })).toBeDefined();
  });

  it('leads back to the tab the gear was tapped on', () => {
    window.sessionStorage.setItem('fridgeai:settings-from', '/inventory');
    renderSettings();
    expect(screen.getByRole('link', { name: messages.pages.inventory }).getAttribute('href')).toBe(
      '/inventory',
    );
  });

  it('opened directly or from an unknown place, leads back to «Start»', () => {
    window.sessionStorage.setItem('fridgeai:settings-from', '/elsewhere');
    renderSettings();
    expect(screen.getByRole('link', { name: messages.pages.start }).getAttribute('href')).toBe('/');
  });
});
