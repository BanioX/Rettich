import { brand } from '@fridgeai/core';
import { cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { messages } from '../../app/messages.de-CH';
import { AboutPage } from './AboutPage';

const root = resolve(import.meta.dirname, '..', '..', '..', '..', '..');
const rootPackage = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
  version: string;
};

function renderAbout() {
  const router = createMemoryRouter([{ path: '/settings/about', element: <AboutPage /> }], {
    initialEntries: ['/settings/about'],
  });
  render(<RouterProvider router={router} />);
}

describe('«Über» (ADR-0115)', () => {
  afterEach(cleanup);

  it('shows the word mark, the claim and the released version', () => {
    renderAbout();
    expect(screen.getByRole('heading', { level: 1, name: messages.pages.about })).toBeDefined();
    expect(screen.getByText(brand.wordmark)).toBeDefined();
    expect(screen.getByText(brand.claim.de)).toBeDefined();
    expect(screen.getByText(`Version ${rootPackage.version}`)).toBeDefined();
  });

  it('offers the source and keeps the copyright line (GNU AGPLv3, section 13)', () => {
    renderAbout();
    const source = screen.getByRole('link', { name: new RegExp(messages.about.source) });
    expect(source.getAttribute('href')).toBe(brand.source);
    expect(source.getAttribute('rel')).toBe('noopener noreferrer');
    expect(screen.getByText(brand.copyright)).toBeDefined();
    expect(screen.getByText(messages.about.marks)).toBeDefined();
  });

  it('names a copyright line that NOTICE also carries', () => {
    const notice = readFileSync(resolve(root, 'NOTICE'), 'utf8');
    expect(notice).toContain(brand.copyright.replace('©', 'Copyright (C)'));
  });
});
