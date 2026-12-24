import { compareDeals, estimatedSellerNet, monthlyPrincipalAndInterest } from './deal-optimizer.engine';
import type { DealInputs } from '../models/deal-optimizer.model';

const input: DealInputs = {
  askingPrice: 450000, concessionBudget: 10000, downPaymentPercent: 20,
  annualInterestRate: 6.5, termYears: 30, eligibleClosingCosts: 12000,
  annualPropertyTax: 4800, annualHomeownersInsurance: 1800, monthlyHoa: 50, monthlyMortgageInsurance: 0
};

describe('Deal Optimizer engine', () => {
  it('calculates zero-interest payments', () => {
    expect(monthlyPrincipalAndInterest(120000, 0, 10)).toBe(1000);
  });
  it('compares closing credit and combined concessions at equal seller proceeds', () => {
    const [baseline, credit, buydown, combined] = compareDeals(input);
    expect(baseline.monthlyPrincipalAndInterest).toBeCloseTo(2275.44, 2);
    expect(combined.sellerProceedsBeforeExpenses).toBe(440000);
    expect(combined.closingCostCredit + combined.buydownSubsidy).toBeCloseTo(10000, 2);
    expect(combined.estimatedCashToClose).toBeCloseTo(102000 - combined.closingCostCredit, 2);
    expect(credit.sellerProceedsBeforeExpenses).toBe(440000);
    expect(credit.estimatedCashToClose).toBe(92000);
    expect(buydown.firstYearPrincipalAndInterest).toBeLessThan(buydown.monthlyPrincipalAndInterest);
    expect(buydown.available).toBe(true);
  });
  it('caps closing credits and flags an insufficient buydown budget', () => {
    expect(compareDeals({...input, eligibleClosingCosts: 2000})[1].sellerCredit).toBe(2000);
    expect(compareDeals({...input, concessionBudget: 100})[2].available).toBe(false);
    expect(compareDeals({...input, concessionBudget: 100})[3].available).toBe(false);
  });
  it('caps combined closing costs and reports unused budget', () => {
    const combined = compareDeals({...input, eligibleClosingCosts: 1000})[3];
    expect(combined.available).toBe(true);
    expect(combined.closingCostCredit).toBe(1000);
    expect(combined.unusedConcession).toBeCloseTo(10000 - combined.sellerCredit, 2);
    expect(combined.estimatedCashToClose).toBe(90000);
  });
  it('disables buydowns for cash purchases and insufficient terms', () => {
    expect(compareDeals({...input, downPaymentPercent: 100})[3].available).toBe(false);
    expect(compareDeals({...input, termYears: 1})[3].available).toBe(false);
  });
  it('rejects invalid assumptions', () => {
    expect(() => compareDeals({...input, downPaymentPercent: 101})).toThrow();
    expect(() => compareDeals({...input, askingPrice: NaN})).toThrow();
  });
  it('preserves a negative seller net', () => {
    expect(estimatedSellerNet(450000, 10000, 450000, 5000)).toBe(-15000);
  });
});
