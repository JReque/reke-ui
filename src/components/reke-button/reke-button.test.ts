import { act, createElement as createReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import './reke-button.js';
import { Button } from '../../react.js';
import { runAxe } from '../../test-utils/a11y.js';
import type { RekeButton } from './reke-button.js';

// Lets React's `act()` flush renders without warning outside a test renderer.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function createElement(html: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);
  return wrapper;
}

async function waitForUpdate(el: RekeButton): Promise<void> {
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
}

describe('reke-button', () => {
  // --- RENDERING ---

  it('renders with default props', async () => {
    const wrapper = createElement('<reke-button>Click me</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    expect(el.variant).toBe('primary');
    expect(el.size).toBe('md');
    expect(el.disabled).toBe(false);
    expect(el.loading).toBe(false);

    const button = el.shadowRoot!.querySelector('button')!;
    expect(button).toBeTruthy();
    expect(button.classList.contains('button--primary')).toBe(true);
    expect(button.classList.contains('button--md')).toBe(true);

    wrapper.remove();
  });

  it('reflects attributes correctly', async () => {
    const wrapper = createElement(
      '<reke-button variant="danger" size="lg" disabled>Delete</reke-button>',
    );
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    expect(el.variant).toBe('danger');
    expect(el.size).toBe('lg');
    expect(el.disabled).toBe(true);

    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.classList.contains('button--danger')).toBe(true);
    expect(button.classList.contains('button--lg')).toBe(true);
    expect(button.disabled).toBe(true);

    wrapper.remove();
  });

  it('renders all variant classes', async () => {
    const variants = [
      'primary',
      'secondary',
      'ghost',
      'danger',
      'danger-outline',
      'icon-only',
    ] as const;

    for (const variant of variants) {
      const wrapper = createElement(`<reke-button variant="${variant}">btn</reke-button>`);
      const el = wrapper.querySelector('reke-button')! as RekeButton;
      await waitForUpdate(el);

      const button = el.shadowRoot!.querySelector('button')!;
      expect(button.classList.contains(`button--${variant}`)).toBe(true);

      wrapper.remove();
    }
  });

  it('renders xs size class', async () => {
    const wrapper = createElement('<reke-button size="xs">Tiny</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.classList.contains('button--xs')).toBe(true);

    wrapper.remove();
  });

  it('renders prefix and suffix slots', async () => {
    const wrapper = createElement(`
      <reke-button>
        <span slot="prefix">P</span>
        Label
        <span slot="suffix">S</span>
      </reke-button>
    `);
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const slots = el.shadowRoot!.querySelectorAll('slot');
    const slotNames = Array.from(slots).map((s) => s.name || 'default');
    expect(slotNames).toContain('prefix');
    expect(slotNames).toContain('suffix');

    wrapper.remove();
  });

  // --- BEHAVIOR ---

  it('emits reke-click event on click', async () => {
    const wrapper = createElement('<reke-button>Click</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const handler = vi.fn();
    el.addEventListener('reke-click', handler);

    const button = el.shadowRoot!.querySelector('button')!;
    button.click();

    expect(handler).toHaveBeenCalledOnce();

    wrapper.remove();
  });

  it('does not emit reke-click when disabled', async () => {
    const wrapper = createElement('<reke-button disabled>Click</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const handler = vi.fn();
    el.addEventListener('reke-click', handler);

    const button = el.shadowRoot!.querySelector('button')!;
    button.click();

    expect(handler).not.toHaveBeenCalled();

    wrapper.remove();
  });

  it('does not emit reke-click when loading', async () => {
    const wrapper = createElement('<reke-button loading>Click</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const handler = vi.fn();
    el.addEventListener('reke-click', handler);

    const button = el.shadowRoot!.querySelector('button')!;
    button.click();

    expect(handler).not.toHaveBeenCalled();

    wrapper.remove();
  });

  it('shows loading spinner when loading', async () => {
    const wrapper = createElement('<reke-button loading>Click</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.classList.contains('button--loading')).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');

    wrapper.remove();
  });

  // --- ACCESSIBILITY ---

  it('passes axe-core a11y audit', async () => {
    const wrapper = createElement('<reke-button>Accessible</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const results = await runAxe(wrapper);
    expect(results.violations).toEqual([]);

    wrapper.remove();
  });

  it('forwards a host aria-label as the inner button accessible name', async () => {
    const wrapper = createElement(
      '<reke-button aria-label="Portfolios of user@x">Portfolios</reke-button>',
    );
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Portfolios of user@x');
    // Playwright's accessible-name engine pierces the shadow root.
    await expect
      .element(
        page
          .elementLocator(wrapper)
          .getByRole('button', { name: 'Portfolios of user@x', exact: true }),
      )
      .toBeInTheDocument();

    wrapper.remove();
  });

  it('keeps the forwarded aria-label in sync with the host attribute', async () => {
    const wrapper = createElement('<reke-button>Portfolios</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);
    const button = el.shadowRoot!.querySelector('button')!;

    el.setAttribute('aria-label', 'Portfolios of a@x');
    await waitForUpdate(el);
    expect(button.getAttribute('aria-label')).toBe('Portfolios of a@x');

    el.setAttribute('aria-label', 'Portfolios of b@x');
    await waitForUpdate(el);
    expect(button.getAttribute('aria-label')).toBe('Portfolios of b@x');

    // The native ARIA reflection property writes the same attribute.
    el.ariaLabel = 'Portfolios of c@x';
    await waitForUpdate(el);
    expect(button.getAttribute('aria-label')).toBe('Portfolios of c@x');

    el.removeAttribute('aria-label');
    await waitForUpdate(el);
    expect(button.hasAttribute('aria-label')).toBe(false);

    wrapper.remove();
  });

  it('forwards aria-label passed as a prop through the React bridge', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const renderWith = async (label: string) => {
      await act(async () => {
        root.render(createReactElement(Button, { 'aria-label': label }, 'Portfolios'));
      });
      const el = container.querySelector('reke-button')! as RekeButton;
      await waitForUpdate(el);
      return el.shadowRoot!.querySelector('button')!;
    };

    expect((await renderWith('Portfolios of a@x')).getAttribute('aria-label')).toBe(
      'Portfolios of a@x',
    );
    expect((await renderWith('Portfolios of b@x')).getAttribute('aria-label')).toBe(
      'Portfolios of b@x',
    );

    await act(async () => root.unmount());
    container.remove();
  });

  it('leaves the inner button named by its text when no aria-label is set', async () => {
    const wrapper = createElement('<reke-button>Portfolios</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const button = el.shadowRoot!.querySelector('button')!;
    expect(button.hasAttribute('aria-label')).toBe(false);
    expect(el.hasAttribute('aria-label')).toBe(false);
    await expect
      .element(
        page.elementLocator(wrapper).getByRole('button', { name: 'Portfolios', exact: true }),
      )
      .toBeInTheDocument();

    wrapper.remove();
  });

  it('passes a11y audit with a host aria-label', async () => {
    const wrapper = createElement('<reke-button aria-label="Close panel">×</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const results = await runAxe(wrapper);
    expect(results.violations).toEqual([]);

    wrapper.remove();
  });

  it('passes a11y audit for disabled button', async () => {
    const wrapper = createElement('<reke-button disabled>Disabled</reke-button>');
    const el = wrapper.querySelector('reke-button')! as RekeButton;
    await waitForUpdate(el);

    const results = await runAxe(wrapper);
    expect(results.violations).toEqual([]);

    wrapper.remove();
  });
});
