import type { OfferVersion } from '../../../core/domains/offers/models/offer-version.model';
import type { StateOfferTerms } from '../../../core/domains/offers/models/offer-terms.model';
import type { DealOfferTransfer } from '../models/deal-offer-transfer.model';

export function applyDealTerms<T extends StateOfferTerms>(version: OfferVersion<T>, transfer: DealOfferTransfer, userUid: string): OfferVersion<T> | null {
  if (!userUid || version.initiatedByUid !== userUid || version.initiatedBy !== 'buyer' || version.versionNumber !== 1 || version.status !== 'draft' || version.stateCode !== transfer.state) return null;
  const terms = version.terms;
  const price = transfer.purchasePriceInCents;
  const credit = transfer.closingCostCreditInCents;
  if (terms.stateCode !== transfer.state || !Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(credit) || credit < 0 || credit >= price || transfer.buydownSubsidyInCents !== 0 || !['baseline', 'closing-credit'].includes(transfer.strategy) || (transfer.strategy === 'baseline' && credit !== 0)) return null;
  let updated: StateOfferTerms;
  switch (terms.stateCode) {
    case 'NC':
      updated = { ...terms, purchase: { ...terms.purchase, purchasePriceInCents: price }, concessions: { ...terms.concessions, concessionType: credit ? 'amount' : 'none', sellerConcessionInCents: credit, sellerConcessionPercentage: undefined } };
      break;
    case 'FL':
      if (terms.purchase.loanAmountInCents > price) return null;
      updated = { ...terms, purchase: { ...terms.purchase, purchasePriceInCents: price, sellerConcessionsInCents: credit } };
      break;
    case 'TX':
      if (terms.salesPrice.financingInCents > price || terms.salesPrice.financingInCents < 0) return null;
      updated = { ...terms, salesPrice: { ...terms.salesPrice, salesPriceInCents: price, cashPortionInCents: price - terms.salesPrice.financingInCents }, expenses: { ...terms.expenses, sellerContributionToBuyerExpensesType: credit ? 'amount' : 'none', sellerContributionToBuyerExpensesInCents: credit } };
      break;
    case 'OK':
      if (credit !== 0) return null;
      updated = { ...terms, purchase: { ...terms.purchase, purchasePriceInCents: price } };
      break;
    case 'CO': {
      const p = terms.purchase;
      const loan = p.financingType === 'new_loan' ? p.newLoanAmountInCents : p.financingType === 'assumption' ? (terms.sellerLoan?.estimatedBalanceInCents ?? 0) : 0;
      const cash = price - p.earnestMoneyInCents - loan;
      if (!Number.isSafeInteger(cash) || cash < 0) return null;
      updated = { ...terms, purchase: { ...p, purchasePriceInCents: price, sellerConcessionsInCents: credit, cashAtClosingInCents: cash } };
      break;
    }
    default:
      if (!Number.isSafeInteger(terms.purchase.loanAmountInCents) || terms.purchase.loanAmountInCents < 0 || terms.purchase.loanAmountInCents > price) return null;
      updated = { ...terms, purchase: { ...terms.purchase, purchasePriceInCents: price, sellerConcessionsInCents: credit } } as StateOfferTerms;
      break;
  }
  return { ...version, terms: updated as T };
}
