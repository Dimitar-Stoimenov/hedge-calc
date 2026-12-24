// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import App from './App';

/**
 * The void rule switch (2026-12-22). Polymarket's new markets pay the last fair market price on a void; older texts and
 * some market types (NBA spreads / totals / props, NHL, most NFL lines on that day) still say 50-50, so the old maths
 * stays one click away. Fair price is the default.
 */
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const setup = () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {}))); // the FX lookup never answers: DEFAULT_XE stays
  const r = render(<App />);
  fireEvent.change(screen.getByDisplayValue('2.55'), { target: { value: '6.55' } });
  fireEvent.change(screen.getAllByDisplayValue('50')[0], { target: { value: '83' } });
  return r;
};

describe('void rule switch', () => {
  it('fair price (checkbox off): a dear 83¢ hedge shows the fee only, no amber warning', () => {
    const { container } = setup();
    fireEvent.click(screen.getByLabelText(/Void 50-50/));
    const line = container.querySelector('.void-tail')!;
    expect(line.textContent).toMatch(/Void ≈ −0\.05× stake/);
    expect(line.textContent).toMatch(/each 10¢ lower costs 0\.6[56]× stake/);
    expect(line.className).not.toMatch(/void-warn/);
  });

  it('50-50 (default, checkbox on): the same hedge shows the big tail and the amber warning', () => {
    const { container } = setup();
    expect((screen.getByLabelText(/Void 50-50/) as HTMLInputElement).checked).toBe(true);
    const line = container.querySelector('.void-tail')!;
    expect(line.textContent).toMatch(/Void tail 2\.\d\d× stake/);
    expect(line.textContent).toMatch(/−EV if void chance/);
    expect(line.className).toMatch(/void-warn/);
  });

  it('the table column follows the switch', () => {
    const { container } = setup();
    const cell = () => container.querySelector('.col-void')!.textContent!;
    const fair = cell();
    fireEvent.click(screen.getByLabelText(/Void 50-50/));
    expect(cell()).not.toBe(fair);
  });
});
