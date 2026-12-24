import type { DealInputs, DealScenario, DealScenarioKind } from '../models/deal-optimizer.model';

const cents = (value: number): number => Math.round(value * 100) / 100;

export function monthlyPrincipalAndInterest(principal: number, annualRate: number, years: number): number {
  if (![principal, annualRate, years].every(Number.isFinite) || principal < 0 || annualRate < 0 || !Number.isInteger(years) || years < 1 || years > 50) {
    throw new RangeError('Invalid mortgage assumptions.');
  }
  const months = years * 12;
  const rate = annualRate / 1200;
  return rate === 0 ? principal / months : principal * rate / -Math.expm1(-months * Math.log1p(rate));
}

export function compareDeals(input: DealInputs): DealScenario[] {
  if (!Object.values(input).every(value => Number.isFinite(value) && value >= 0) ||
      input.askingPrice <= 0 || input.concessionBudget >= input.askingPrice ||
      input.downPaymentPercent > 100 || input.annualInterestRate > 30 ||
      !Number.isInteger(input.termYears) || input.termYears < 1 || input.termYears > 50) {
    throw new RangeError('Invalid deal assumptions.');
  }
  const housingExtras = (input.annualPropertyTax + input.annualHomeownersInsurance) / 12 + input.monthlyHoa + input.monthlyMortgageInsurance;
  const make = (kind: DealScenarioKind, price: number, credit: number, buydown = false): DealScenario => {
    const down = price * input.downPaymentPercent / 100;
    const loan = price - down;
    const payment = monthlyPrincipalAndInterest(loan, input.annualInterestRate, input.termYears);
    const first = buydown ? monthlyPrincipalAndInterest(loan, Math.max(0, input.annualInterestRate - 1), input.termYears) : payment;
    const subsidy = buydown ? cents((payment - first) * 12) : 0;
    const budget = Math.floor(input.concessionBudget * 100 + 1e-8) / 100;
    const eligible = Math.floor(input.eligibleClosingCosts * 100 + 1e-8) / 100;
    const available = !buydown || (loan > 0 && input.annualInterestRate >= 1 && input.termYears > 1 && subsidy <= budget);
    const closingCostCredit = kind === 'combined-concession' && available
      ? cents(Math.min(eligible, Math.max(0, budget - subsidy)))
      : Math.min(credit, eligible, budget);
    const sellerCredit = cents(subsidy + closingCostCredit);
    return {
      kind, purchasePrice: cents(price), downPayment: cents(down), loanAmount: cents(loan),
      sellerCredit, closingCostCredit, buydownSubsidy: subsidy,
      unusedConcession: cents(Math.max(0, budget - sellerCredit)), sellerProceedsBeforeExpenses: cents(price - sellerCredit),
      estimatedCashToClose: cents(down + input.eligibleClosingCosts - closingCostCredit),
      monthlyPrincipalAndInterest: cents(payment), firstYearPrincipalAndInterest: cents(first),
      monthlyHousingCost: cents(payment + housingExtras), firstYearHousingCost: cents(first + housingExtras),
      available
    };
  };
  return [
    make('baseline', input.askingPrice, 0),
    make('closing-credit', input.askingPrice, Math.min(input.concessionBudget, input.eligibleClosingCosts)),
    make('temporary-buydown', input.askingPrice, 0, true),
    make('combined-concession', input.askingPrice, 0, true)
  ];
}

export function estimatedSellerNet(purchasePrice: number, sellerCredit: number, payoff: number, otherExpenses: number): number {
  if (![purchasePrice, sellerCredit, payoff, otherExpenses].every(value => Number.isFinite(value) && value >= 0) || sellerCredit > purchasePrice) {
    throw new RangeError('Invalid seller assumptions.');
  }
  return cents(purchasePrice - sellerCredit - payoff - otherExpenses);
}
