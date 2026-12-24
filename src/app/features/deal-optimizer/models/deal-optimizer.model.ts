export interface DealInputs {
  askingPrice: number;
  concessionBudget: number;
  downPaymentPercent: number;
  annualInterestRate: number;
  termYears: number;
  eligibleClosingCosts: number;
  annualPropertyTax: number;
  annualHomeownersInsurance: number;
  monthlyHoa: number;
  monthlyMortgageInsurance: number;
}

export type DealScenarioKind = 'baseline' | 'closing-credit' | 'temporary-buydown' | 'combined-concession';

export interface DealScenario {
  kind: DealScenarioKind;
  purchasePrice: number;
  downPayment: number;
  loanAmount: number;
  sellerCredit: number;
  closingCostCredit: number;
  buydownSubsidy: number;
  unusedConcession: number;
  sellerProceedsBeforeExpenses: number;
  estimatedCashToClose: number;
  monthlyPrincipalAndInterest: number;
  firstYearPrincipalAndInterest: number;
  monthlyHousingCost: number;
  firstYearHousingCost: number;
  available: boolean;
}
