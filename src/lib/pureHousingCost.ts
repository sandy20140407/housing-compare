import { absd, bsd, pmt, ssdRate, type Inputs } from './calc';
import { monthlyPropertyTax } from './propertyTax';

/** Resale, immediate owner occupation. Nominal costs, no investment or CPF interest. */
export function pureHousingCost(i: Inputs, priceGrowth = 0, renovation = 0, repairMonthly = 0) {
  const years = Math.max(1, Math.round(i.horizonYears));
  const months = years * 12;
  const loan = i.price * (1 - i.downPaymentPct / 100);
  const down = i.price - loan;
  const rate = i.loanRate / 1200;
  const term = Math.max(1, Math.round(i.loanYears * 12));
  const installment = pmt(loan, rate, term);
  const ownerTax = i.propertyTaxUseAnnualValue ? monthlyPropertyTax(i.propertyTaxAnnualValue, true) : i.propertyTaxMonthly;
  const buyerTax = bsd(i.price) + absd(i.price, i.buyerProfile, i.propertyIndex);
  let balance = loan, interest = 0, principal = 0, rent = 0, tax = 0, maintenance = 0, insurance = 0, repair = 0;
  for (let m = 0; m < months; m++) {
    if (m < term && balance > 0) {
      const charge = balance * rate;
      const paid = m === term - 1 ? balance : Math.min(balance, Math.max(0, installment - charge));
      interest += charge;
      principal += paid;
      balance -= paid;
    }
    const y = Math.floor(m / 12);
    const factor = Math.pow(1 + i.holdingCostIncrease / 100, y);
    rent += i.monthlyRent * Math.pow(1 + i.rentIncrease / 100, y);
    tax += ownerTax * factor;
    maintenance += i.maintenanceMonthly * factor;
    insurance += i.insuranceMonthly * factor;
    repair += repairMonthly * factor;
  }
  const holding = tax + maintenance + insurance + repair;
  const unrecoverable = buyerTax + i.buyLegalFee + renovation + interest + holding;
  const outflow = down + principal + unrecoverable;
  const saleValue = i.price * Math.pow(1 + priceGrowth / 100, years);
  const sellingCosts = saleValue * (i.agentFeePct / 100 + ssdRate(months)) + i.sellLegalFee;
  const equity = saleValue - balance;
  const netSale = equity - sellingCosts;
  const netCost = outflow - netSale;
  return { years, months, down, loan, installment, ownerTax, buyerTax, principal, interest, balance, rent, tax, maintenance, insurance, repair, holding, unrecoverable, outflow, saleValue, sellingCosts, equity, netSale, netCost, savings: rent - netCost };
}
