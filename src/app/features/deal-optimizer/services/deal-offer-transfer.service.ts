import { AnalyticsDataLayerService } from '../../../core/analytics/analytics-data-layer.service';
import type { OfferVersion } from '../../../core/domains/offers/models/offer-version.model';
import type { StateOfferTerms } from '../../../core/domains/offers/models/offer-terms.model';
import { applyDealTerms } from '../adapters/deal-offer-draft.adapter';
import { Injectable, inject } from '@angular/core';
import type { DealOfferTransfer, PilotOfferState } from '../models/deal-offer-transfer.model';

// Ephemeral handoff only. Never writes a draft or submits an offer.
@Injectable({ providedIn: 'root' })
export class DealOfferTransferService {
  private readonly analytics = inject(AnalyticsDataLayerService);
  private pending: { terms: DealOfferTransfer; expires: number } | null = null;
  stage(terms: DealOfferTransfer): void {
    this.pending = { terms: { ...terms }, expires: Date.now() + 10 * 60 * 1000 };
  }
  take(listingId: string, state: PilotOfferState): DealOfferTransfer | null {
    const pending = this.pending;
    this.clear();
    if (!pending || pending.expires < Date.now() || pending.terms.listingId !== listingId || pending.terms.state !== state) return null;
    return pending.terms;
  }
  review<T extends StateOfferTerms>(version: OfferVersion<T>, listingId: string, state: PilotOfferState, userUid: string): OfferVersion<T> {
    const terms = this.take(listingId, state);
    if (!terms || typeof window === 'undefined') return version;
    const updated = applyDealTerms(version, terms, userUid);
    if (!updated) {
      window.alert('The selected strategy could not be applied safely. Your existing draft is unchanged.');
      return version;
    }
    const money = (cents: number) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    const financing = state === 'TX' ? '\nExisting financing amount is retained; the cash portion is recalculated. Review financing before submitting.' : '\nExisting financing terms are retained; review financing and deposits before submitting.';
    const concession = state === 'OK' ? '\nExisting service agreement contribution is unchanged.' : `\nSeller closing cost contribution: ${money(terms.closingCostCreditInCents)}`;
    const confirmed = window.confirm(`Apply these terms to your purchase offer draft? Existing price and applicable concession terms will be replaced.\nPurchase price: ${money(terms.purchasePriceInCents)}${concession}${financing}\nYou must review and complete the offer before submission.`);
    if (!confirmed) return version;
    this.analytics.track('deal_offer_terms_applied', { optimizer_role: 'buyer', deal_strategy: terms.strategy, property_state: state });
    return updated;
  }
  clear(): void { this.pending = null; }
}
