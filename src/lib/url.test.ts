import { describe, expect, it } from 'vitest';
import { decodeInputs, encodeInputs } from './url';
import { DEFAULT_INPUTS } from './calc';

describe('shared links and property tax', () => {
  it('uses AV-based owner tax by default', () => {
    expect(decodeInputs('').propertyTaxUseAnnualValue).toBe(true);
    expect(decodeInputs('').propertyTaxAnnualValue).toBe(36_000);
  });
  it('preserves older manual-tax links', () => {
    const i = decodeInputs('?propertyTaxMonthly=110&rentedPropertyTaxMonthly=390');
    expect(i.propertyTaxUseAnnualValue).toBe(false);
    expect(i.propertyTaxMonthly).toBe(110);
    expect(i.rentedPropertyTaxMonthly).toBe(390);
  });
  it('round-trips an explicit AV selection', () => {
    const i = { ...DEFAULT_INPUTS, propertyTaxAnnualValue: 42_000 };
    const out = decodeInputs('?' + encodeInputs(i));
    expect(out.propertyTaxUseAnnualValue).toBe(true);
    expect(out.propertyTaxAnnualValue).toBe(42_000);
  });
});
