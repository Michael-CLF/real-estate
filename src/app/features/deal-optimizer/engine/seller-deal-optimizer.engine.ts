import { compareDeals, estimatedSellerNet } from './deal-optimizer.engine';
import type { SellerInputs, SellerScenario } from '../models/seller-deal-optimizer.model';
export function compareSellerDeals(input: SellerInputs): SellerScenario[] {
  const { mortgagePayoff, sellingExpenses, minimumNet, ...buyer } = input;
  if (![mortgagePayoff, sellingExpenses, minimumNet].every(v => Number.isFinite(v) && v >= 0)) throw new RangeError('Invalid seller assumptions.');
  const [baseline, credit, buydown, combined] = compareDeals(buyer);
  const reduced = compareDeals({ ...buyer, askingPrice: buyer.askingPrice - buyer.concessionBudget, concessionBudget: 0 })[0];
  return [baseline, reduced, credit, buydown, combined].map((deal, index) => {
    const net = deal.available ? estimatedSellerNet(deal.purchasePrice, deal.sellerCredit, mortgagePayoff, sellingExpenses) : 0;
    return { kind: index === 1 ? 'price-reduction' : deal.kind, deal, net, meetsMinimum: net >= minimumNet,
      upfrontSavings: baseline.estimatedCashToClose - deal.estimatedCashToClose,
      monthlySavings: baseline.firstYearPrincipalAndInterest - deal.firstYearPrincipalAndInterest };
  });
}
