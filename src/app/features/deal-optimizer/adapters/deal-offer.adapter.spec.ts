import { OFFER_TRANSFER_STATES } from '../models/deal-offer-transfer.model';
import { prepareDealOffer } from './deal-offer.adapter';
import type { DealScenario } from '../models/deal-optimizer.model';
const baseline: DealScenario = {
  kind: 'baseline', purchasePrice: 650000, downPayment: 130000, loanAmount: 520000,
  sellerCredit: 0, closingCostCredit: 0, buydownSubsidy: 0, unusedConcession: 0,
  sellerProceedsBeforeExpenses: 650000, estimatedCashToClose: 150000,
  monthlyPrincipalAndInterest: 3300, firstYearPrincipalAndInterest: 3300,
  monthlyHousingCost: 4000, firstYearHousingCost: 4000, available: true
};
describe('prepareDealOffer', () => {
  it('converts baseline dollars to cents for all 46 states', () => {
    for (const state of OFFER_TRANSFER_STATES) {
      const result = prepareDealOffer('listing', state, baseline);
      expect(result.supported).toBe(true);
      if (result.supported) expect(result.terms.purchasePriceInCents).toBe(65000000);
    }
  });
  it('allows closing credits only in supported states', () => {
    const deal: DealScenario = { ...baseline, kind: 'closing-credit', sellerCredit: 10000, closingCostCredit: 10000 };
    for (const state of OFFER_TRANSFER_STATES.filter(state => state !== 'OK')) expect(prepareDealOffer('listing', state, deal).supported).toBe(true);
    expect(prepareDealOffer('listing', 'OK', deal).supported).toBe(false);
  });
  it('rejects buydowns, invalid amounts and unavailable strategies', () => {
    expect(prepareDealOffer('listing', 'NC', { ...baseline, kind: 'combined-concession' }).supported).toBe(false);
    expect(prepareDealOffer('listing', 'NC', { ...baseline, purchasePrice: NaN }).supported).toBe(false);
    expect(prepareDealOffer('listing', 'NC', { ...baseline, available: false }).supported).toBe(false);
  });
});
