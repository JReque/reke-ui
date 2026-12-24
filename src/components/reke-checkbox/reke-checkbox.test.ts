import { describe, expect, it, vi } from 'vitest';
import './reke-checkbox.js';
import { runAxe } from '../../test-utils/a11y.js';
import type { RekeCheckbox } from './reke-checkbox.js';

function createElement(html: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.style.backgroundColor = '#0A0A0B';
  wrapper.style.padding = '16px';
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);
  return wrapper;
}

async function waitForUpdate(el: RekeCheckbox): Promise<void> {
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
}

describe('reke-checkbox', () => {
  // --- RENDERING ---

  it('renders unchecked by default', async () => {
    const wrapper = createElement('<reke-checkbox></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    expect(el.checked).toBe(false);
    expect(el.indeterminate).toBe(false);
    expect(el.disabled).toBe(false);

    const box = el.shadowRoot!.querySelector('.box')!;
    expect(box).toBeTruthy();
    expect(box.classList.contains('box--checked')).toBe(false);

    wrapper.remove();
  });

  it('renders checked state', async () => {
    const wrapper = createElement('<reke-checkbox checked></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    expect(el.checked).toBe(true);

    const box = el.shadowRoot!.querySelector('.box')!;
    expect(box.classList.contains('box--checked')).toBe(true);

    const checkmark = el.shadowRoot!.querySelector('.checkmark');
    expect(checkmark).toBeTruthy();

    wrapper.remove();
  });

  it('renders label when provided', async () => {
    const wrapper = createElement('<reke-checkbox label="Accept terms"></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const label = el.shadowRoot!.querySelector('.label')!;
    expect(label).toBeTruthy();
    expect(label.textContent).toBe('Accept terms');

    wrapper.remove();
  });

  // --- LAYOUT ---

  /** Vertical centre of the first rendered line of the label, in viewport px. */
  function firstLineCenter(label: HTMLElement): number {
    const cs = getComputedStyle(label);
    return (
      label.getBoundingClientRect().top + parseFloat(cs.paddingTop) + parseFloat(cs.lineHeight) / 2
    );
  }

  function boxCenter(box: HTMLElement): number {
    const rect = box.getBoundingClientRect();
    return rect.top + rect.height / 2;
  }

  it('aligns the box with the first line of a wrapping label', async () => {
    const wrapper = createElement(
      '<reke-checkbox style="width: 160px" label="Include archived portfolios and every merged source in the export"></reke-checkbox>',
    );
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const label = el.shadowRoot!.querySelector<HTMLElement>('.label')!;
    const box = el.shadowRoot!.querySelector<HTMLElement>('.box')!;
    const lineHeight = parseFloat(getComputedStyle(label).lineHeight);

    // Precondition: the label really wraps to several lines.
    expect(label.getBoundingClientRect().height).toBeGreaterThan(lineHeight * 2);
    expect(Math.abs(boxCenter(box) - firstLineCenter(label))).toBeLessThan(1);

    wrapper.remove();
  });

  it('keeps the single-line layout unchanged', async () => {
    const wrapper = createElement('<reke-checkbox label="Remember me"></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const container = el.shadowRoot!.querySelector<HTMLElement>('.container')!;
    const label = el.shadowRoot!.querySelector<HTMLElement>('.label')!;
    const box = el.shadowRoot!.querySelector<HTMLElement>('.box')!;
    const top = container.getBoundingClientRect().top;

    // 24px minimum target, box and text both centred in it.
    expect(container.getBoundingClientRect().height).toBe(24);
    expect(box.getBoundingClientRect().top - top).toBe(4);
    expect(firstLineCenter(label) - top).toBeCloseTo(12, 1);

    wrapper.remove();
  });

  it('keeps the box centred in the 24px target without a label', async () => {
    const wrapper = createElement('<reke-checkbox></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const container = el.shadowRoot!.querySelector<HTMLElement>('.container')!;
    const box = el.shadowRoot!.querySelector<HTMLElement>('.box')!;

    expect(container.getBoundingClientRect().height).toBe(24);
    expect(box.getBoundingClientRect().top - container.getBoundingClientRect().top).toBe(4);

    wrapper.remove();
  });

  // --- BEHAVIOR ---

  it('toggles on click', async () => {
    const wrapper = createElement('<reke-checkbox></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    expect(el.checked).toBe(false);

    const container = el.shadowRoot!.querySelector('.container')! as HTMLElement;
    container.click();
    await waitForUpdate(el);

    expect(el.checked).toBe(true);

    container.click();
    await waitForUpdate(el);

    expect(el.checked).toBe(false);

    wrapper.remove();
  });

  it('emits reke-change on toggle', async () => {
    const wrapper = createElement('<reke-checkbox></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const handler = vi.fn();
    el.addEventListener('reke-change', handler);

    const container = el.shadowRoot!.querySelector('.container')! as HTMLElement;
    container.click();

    expect(handler).toHaveBeenCalledOnce();
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({
      checked: true,
    });

    wrapper.remove();
  });

  it('does not toggle when disabled', async () => {
    const wrapper = createElement('<reke-checkbox disabled></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const handler = vi.fn();
    el.addEventListener('reke-change', handler);

    const container = el.shadowRoot!.querySelector('.container')! as HTMLElement;
    container.click();

    expect(el.checked).toBe(false);
    expect(handler).not.toHaveBeenCalled();

    wrapper.remove();
  });

  // --- ACCESSIBILITY ---

  it('passes axe-core a11y audit', async () => {
    const wrapper = createElement('<reke-checkbox label="Subscribe"></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const results = await runAxe(wrapper);
    const violations = results.violations.filter((v) => v.id !== 'color-contrast');
    expect(violations).toEqual([]);

    wrapper.remove();
  });

  it('passes a11y audit for disabled checkbox', async () => {
    const wrapper = createElement('<reke-checkbox label="Subscribe" disabled></reke-checkbox>');
    const el = wrapper.querySelector('reke-checkbox')! as RekeCheckbox;
    await waitForUpdate(el);

    const results = await runAxe(wrapper);
    const nonContrastViolations = results.violations.filter((v) => v.id !== 'color-contrast');
    expect(nonContrastViolations).toEqual([]);

    wrapper.remove();
  });
});
