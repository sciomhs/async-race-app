import { describe, expect, it } from 'vitest';
import { formatSeconds, msToSeconds, pageCount } from './format';

describe('msToSeconds', () => {
  it('converts milliseconds to seconds rounded to two decimals', () => {
    expect(msToSeconds(2920)).toBe(2.92);
    expect(msToSeconds(1000)).toBe(1);
    expect(msToSeconds(1234)).toBe(1.23);
  });
});

describe('formatSeconds', () => {
  it('always shows two decimal places', () => {
    expect(formatSeconds(1)).toBe('1.00');
    expect(formatSeconds(2.5)).toBe('2.50');
  });
});

describe('pageCount', () => {
  it('returns at least one page even when empty', () => {
    expect(pageCount(0, 7)).toBe(1);
  });

  it('rounds up partial pages', () => {
    expect(pageCount(8, 7)).toBe(2);
    expect(pageCount(14, 7)).toBe(2);
    expect(pageCount(15, 7)).toBe(3);
  });
});
