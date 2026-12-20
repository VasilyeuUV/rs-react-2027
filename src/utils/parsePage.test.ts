import { describe, expect, it } from 'vitest';
import { parsePage } from './parsePage';

describe('parsePage valid values', () => {
  it('parses positive integers', () => {
    expect(parsePage('1')).toBe(1);
    expect(parsePage('42')).toBe(42);
  });

  it('returns null for missing values', () => {
    expect(parsePage(null)).toBeNull();
    expect(parsePage('')).toBeNull();
  });
});

describe('parsePage invalid values', () => {
  it('rejects non-integers and non-numeric strings', () => {
    expect(parsePage('abc')).toBeNull();
    expect(parsePage('1.5')).toBeNull();
    expect(parsePage('-1')).toBeNull();
  });

  it('rejects zero and leading zeros', () => {
    expect(parsePage('0')).toBeNull();
    expect(parsePage('01')).toBeNull();
  });

  it('rejects unsafe integers', () => {
    expect(parsePage('9007199254740992')).toBeNull();
  });
});
