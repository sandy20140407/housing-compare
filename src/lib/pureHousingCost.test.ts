import { describe, it, expect } from 'vitest';
import { DEFAULT_INPUTS } from './calc';
import { pureHousingCost } from './pureHousingCost';
const base = {...DEFAULT_INPUTS, price:900000, isNewLaunch:false, buyerProfile:'SPR' as const, propertyIndex:1 as const, loanRate:2, loanYears:25, monthlyRent:3500, rentIncrease:2, horizonYears:10};
describe('pure housing cost',()=>{
 it('reconciles payments, equity and net cost',()=>{
  const c=pureHousingCost(base);
  expect(c.ownerTax).toBe(80);
  expect(c.buyerTax).toBeCloseTo(66600);
  expect(c.rent).toBeCloseTo(42000*(Math.pow(1.02,10)-1)/.02,5);
  expect(c.principal+c.balance).toBeCloseTo(c.loan,5);
  expect(c.principal+c.interest).toBeCloseTo(c.installment*120,5);
  expect(c.netCost).toBeCloseTo(c.unrecoverable+c.sellingCosts,5);
  expect(c.saleValue).toBe(900000);
 });
 it('ignores investment and CPF assumptions',()=>{
  expect(pureHousingCost({...base,investmentReturn:15,useCPF:false,cpfOABalance:0})).toEqual(pureHousingCost(base));
 });
 it('stops mortgage payments after payoff and handles zero rate',()=>{
  const c=pureHousingCost({...base,loanYears:5,loanRate:0});
  expect(c.balance).toBeCloseTo(0);
  expect(c.principal).toBeCloseTo(c.loan);
  expect(c.interest).toBe(0);
 });
 it('accounts for price change, repairs, renovation and selling costs',()=>{
  const a=pureHousingCost(base), b=pureHousingCost(base,1,10000,100);
  expect(b.netCost).toBeCloseTo(a.netCost+10000+b.repair-(b.saleValue-a.saleValue)*.98,5);
 });
});
