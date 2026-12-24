import type { DealScenario } from '../models/deal-optimizer.model';
import { isOfferTransferState, type TransferResult } from '../models/deal-offer-transfer.model';
export function prepareDealOffer(listingId: string, state: string, deal: DealScenario): TransferResult {
  const code = state.trim().toUpperCase();
  const fail = (reason: string): TransferResult => ({ supported: false, reason });
  if (!listingId.trim() || !isOfferTransferState(code)) return fail('Offer transfer is not available for this listing.');
  if (!deal.available) return fail('This strategy is unavailable.');
  const amounts = [deal.purchasePrice, deal.closingCostCredit, deal.buydownSubsidy, deal.sellerCredit];
  if (amounts.some(v => !Number.isFinite(v) || v < 0 || !Number.isSafeInteger(Math.round(v * 100)))) return fail('Invalid financial terms.');
  const [price, closing, subsidy, total] = amounts.map(v => Math.round(v * 100));
  if (price <= 0 || total !== closing + subsidy || total >= price) return fail('Invalid concession allocation.');
  if (deal.kind !== 'baseline' && deal.kind !== 'closing-credit') return fail('Buydown terms require manual contract review.');
  if (subsidy !== 0 || (deal.kind === 'baseline' && total !== 0)) return fail('Unexpected concession allocation.');
  if (code === 'OK' && closing > 0) return fail('Oklahoma closing cost contributions require manual contract review.');
  return { supported: true, terms: { listingId, state: code, strategy: deal.kind, purchasePriceInCents: price, closingCostCreditInCents: closing, buydownSubsidyInCents: subsidy } };
}
