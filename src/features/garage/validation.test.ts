import { describe, expect, it } from 'vitest';
import { isValidCarName } from './validation';

describe('isValidCarName', () => {
  it('rejects empty or whitespace-only names', () => {
    expect(isValidCarName('')).toBe(false);
    expect(isValidCarName('   ')).toBe(false);
  });

  it('rejects names longer than 40 characters', () => {
    expect(isValidCarName('a'.repeat(41))).toBe(false);
  });

  it('accepts a reasonable name', () => {
    expect(isValidCarName('Tesla Model S')).toBe(true);
    expect(isValidCarName('a'.repeat(40))).toBe(true);
  });
});
