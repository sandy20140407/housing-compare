/** Singapore residential property tax based on IRAS annual value (AV).
 * Owner-occupier tiers effective 1 Jan 2025; non-owner tiers effective 1 Jan 2024.
 * Excludes temporary annual rebates and partial-year ownership adjustments.
 * Source: https://www.iras.gov.sg/taxes/property-tax/property-owners/property-tax-rates
 */
const OWNER_TIERS: ReadonlyArray<readonly [number, number]> = [
  [12_000, 0], [40_000, 0.04], [50_000, 0.06],
  [75_000, 0.10], [85_000, 0.14], [100_000, 0.20],
  [140_000, 0.26], [Infinity, 0.32],
];
const NON_OWNER_TIERS: ReadonlyArray<readonly [number, number]> = [
  [30_000, 0.12], [45_000, 0.20], [60_000, 0.28], [Infinity, 0.36],
];

function progressiveTax(av: number, tiers: ReadonlyArray<readonly [number, number]>): number {
  if (!Number.isFinite(av) || av <= 0) return 0;
  let tax = 0;
  let lower = 0;
  for (const [upper, rate] of tiers) {
    const taxable = Math.max(0, Math.min(av, upper) - lower);
    tax += taxable * rate;
    if (av <= upper) break;
    lower = upper;
  }
  return tax;
}

export function annualPropertyTax(annualValue: number, ownerOccupied: boolean): number {
  return progressiveTax(annualValue, ownerOccupied ? OWNER_TIERS : NON_OWNER_TIERS);
}

export function monthlyPropertyTax(annualValue: number, ownerOccupied: boolean): number {
  return annualPropertyTax(annualValue, ownerOccupied) / 12;
}
