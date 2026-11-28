import { describe, expect, it } from 'vitest';
import { annualPropertyTax, monthlyPropertyTax } from './propertyTax';

describe('IRAS progressive residential property tax', () => {
  it.each([
    [0, 0],
    [12_000, 0],
    [24_000, 480],
    [30_000, 720],
    [36_000, 960],
    [40_000, 1120],
    [42_000, 1240],
    [50_000, 1720],
    [75_000, 4220],
    [85_000, 5620],
    [100_000, 8620],
    [140_000, 19020],
    [150_000, 22220],
  ])('owner occupied AV %i yields annual property tax %i', (av, expected) => {
    expect(annualPropertyTax(av, true)).toBeCloseTo(expected, 6);
  });

  it.each([
    [24_000, 2880],
    [30_000, 3600],
    [36_000, 4800],
    [45_000, 6600],
    [48_000, 7440],
    [60_000, 10800],
    [70_000, 14400],
  ])('non-owner-occupied AV %i yields %i', (av, expected) => {
    expect(annualPropertyTax(av, false)).toBeCloseTo(expected, 6);
  });

  it('converts annual tax to monthly budget', () => {
    expect(monthlyPropertyTax(36_000, true)).toBe(80);
    expect(monthlyPropertyTax(36_000, false)).toBe(400);
  });
  it('handles empty or invalid AV conservatively as zero', () => {
    expect(annualPropertyTax(-1, true)).toBe(0);
    expect(annualPropertyTax(Number.NaN, false)).toBe(0);
  });
});
