import { compareDeals } from './deal-optimizer.engine';
import type { DealInputs, DealScenario } from '../models/deal-optimizer.model';
export type BuyerGoal = 'upfront' | 'initial' | 'longterm' | 'balanced';
export function recommendDeal(input: DealInputs, goal: BuyerGoal) {
  const [baseline, closing, buydown, combined] = compareDeals(input);
  const reduced = compareDeals({ ...input, askingPrice: input.askingPrice - input.concessionBudget, concessionBudget: 0 })[0];
  const upfront = (d: DealScenario) => Math.round((baseline.estimatedCashToClose - d.estimatedCashToClose) * 100) / 100;
  const monthly = (d: DealScenario) => Math.round((baseline.firstYearPrincipalAndInterest - d.firstYearPrincipalAndInterest) * 100) / 100;
  let deal: DealScenario | null = null;
  if (goal === 'upfront' && upfront(closing) > 0) deal = closing;
  if (goal === 'initial' && buydown.available && monthly(buydown) > 0) deal = buydown;
  if (goal === 'balanced' && combined.available && upfront(combined) > 0 && monthly(combined) > 0) deal = combined;
  if (goal === 'longterm' && reduced.monthlyPrincipalAndInterest < baseline.monthlyPrincipalAndInterest) deal = reduced;
  return deal ? { deal, upfront: upfront(deal), monthly: monthly(deal), priceReduction: goal === 'longterm' } : null;
}
