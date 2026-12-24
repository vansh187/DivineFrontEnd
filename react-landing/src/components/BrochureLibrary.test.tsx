import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { portfolioBrochure, projectBrochures } from '../data/brochures';
import { BrochureLibrary } from './BrochureLibrary';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let container: HTMLDivElement;

// jsdom has no modal dialogs: stand in for the two calls the component makes.
beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  });
});

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  document.body.className = '';
});

function render(open: boolean, onClose = () => {}) {
  act(() => root.render(<BrochureLibrary open={open} onClose={onClose} />));
  return container.querySelector('dialog')!;
}

describe('BrochureLibrary', () => {
  it('opens as a modal and locks the page, then unlocks when closed', () => {
    const dialog = render(true);
    expect(dialog.open).toBe(true);
    expect(document.body.classList.contains('au-lock')).toBe(true);

    render(false);
    expect(dialog.open).toBe(false);
    expect(document.body.classList.contains('au-lock')).toBe(false);
  });

  it('offers the portfolio and one card per project, each with download and view', () => {
    const dialog = render(true);
    const downloads = Array.from(dialog.querySelectorAll<HTMLAnchorElement>('a[download]'));
    expect(downloads.map((a) => a.getAttribute('href'))).toEqual([
      portfolioBrochure.href,
      ...projectBrochures.map((item) => item.brochure.href),
    ]);
    expect(downloads.map((a) => a.getAttribute('download'))).toEqual([
      portfolioBrochure.fileName,
      ...projectBrochures.map((item) => item.brochure.fileName),
    ]);
    const views = dialog.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]');
    expect(views).toHaveLength(projectBrochures.length + 1);
    views.forEach((a) => expect(a.rel).toContain('noopener'));
    expect(dialog.querySelectorAll('.au-br-item')).toHaveLength(projectBrochures.length);
    expect(dialog.textContent).toContain('PDF · 34.5 MB');
    // Few projects: no search box yet.
    expect(dialog.querySelector('input[type="search"]')).toBeNull();
  });

  it('marks a download as started, and forgets that when opened again', () => {
    const dialog = render(true);
    const first = dialog.querySelector<HTMLAnchorElement>('a[download]')!;
    // Stop jsdom from trying to navigate to the PDF.
    first.addEventListener('click', (event) => event.preventDefault(), { once: true });
    act(() => first.click());
    expect(first.textContent).toBe('Started');
    expect(first.getAttribute('aria-label')).toMatch(/^Download started:/);

    render(false);
    render(true);
    expect(dialog.querySelector<HTMLAnchorElement>('a[download]')!.textContent).toBe('Download');
  });

  it('closes from the X button and from a click on the backdrop, not from inside the card', () => {
    const onClose = vi.fn();
    const dialog = render(true, onClose);
    act(() => dialog.querySelector<HTMLElement>('.au-br-card')!.click());
    expect(onClose).not.toHaveBeenCalled();

    act(() => dialog.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!.click());
    expect(onClose).toHaveBeenCalledTimes(1);

    act(() => dialog.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
