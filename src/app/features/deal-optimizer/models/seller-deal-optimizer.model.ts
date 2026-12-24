import type { DealInputs, DealScenario } from './deal-optimizer.model';
export interface SellerInputs extends DealInputs {
  mortgagePayoff: number;
  sellingExpenses: number;
  minimumNet: number;
}
export interface SellerScenario {
  kind: DealScenario['kind'] | 'price-reduction';
  deal: DealScenario;
  net: number;
  meetsMinimum: boolean;
  upfrontSavings: number;
  monthlySavings: number;
}
