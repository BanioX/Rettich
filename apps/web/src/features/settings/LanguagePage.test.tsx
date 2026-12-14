import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chosenLanguage } from '../../app/language';
import { messages } from '../../app/messages.de-CH';
import { LanguageChoice } from '../today/LanguageChoice';
import { LanguagePage, switchLanguage } from './LanguagePage';

function renderAt(path: string, element: React.ReactNode) {
  const router = createMemoryRouter([{ path, element }], { initialEntries: [path] });
  render(<RouterProvider router={router} />);
}

describe('«Sprache» (ADR-0116)', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('names each language in itself and marks the one the app speaks', () => {
    renderAt('/settings/language', <LanguagePage />);
    expect(screen.getByRole('heading', { level: 1, name: messages.pages.language })).toBeDefined();
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Deutsch' }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'English' }).checked).toBe(false);
  });

  it('stores the choice and reloads only when the language changes', () => {
    const reload = vi.fn();
    switchLanguage('de-CH', reload);
    expect(chosenLanguage()).toBe('de-CH');
    expect(reload).not.toHaveBeenCalled();
    switchLanguage('en', reload);
    expect(chosenLanguage()).toBe('en');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('asks once at first start and then stays away', () => {
    renderAt('/', <LanguageChoice />);
    expect(screen.getByRole('heading', { name: messages.language.choose })).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Deutsch' }));
    expect(chosenLanguage()).toBe('de-CH');
    expect(screen.queryByRole('heading', { name: messages.language.choose })).toBeNull();
  });
});
