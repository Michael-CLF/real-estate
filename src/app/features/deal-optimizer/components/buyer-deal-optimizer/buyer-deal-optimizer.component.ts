import { AnalyticsDataLayerService } from '../../../../core/analytics/analytics-data-layer.service';
import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, linkedSignal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { prepareDealOffer } from '../../adapters/deal-offer.adapter';
import { DealOfferTransferService } from '../../services/deal-offer-transfer.service';
import { recommendDeal, type BuyerGoal } from '../../engine/deal-recommendation';
import { compareDeals } from '../../engine/deal-optimizer.engine';
import type { DealInputs, DealScenario, DealScenarioKind } from '../../models/deal-optimizer.model';

type EditableField = 'concessionBudget' | 'eligibleClosingCosts';
export type DealFinancing = Omit<DealInputs, EditableField>;

@Component({
  selector: 'app-buyer-deal-optimizer',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './buyer-deal-optimizer.component.html',
  styleUrl: './buyer-deal-optimizer.component.scss',
  styles: [`
    .allocation { margin-top: 1rem; }
    .allocation h3 { font-size: 1.25rem; }
    .allocation-total { font-size: 1.5rem; font-weight: 600; }
    .allocation-bar { display: flex; height: 1.25rem; overflow: hidden; border-radius: .4rem; margin: .75rem 0; }
    .allocation-bar span { flex-basis: 0; min-width: 0; }
    .allocation-buydown { background: #154360; }
    .allocation-closing { background: #168f8b; }
    .allocation-unused { background: #b8c8d5; }
    .allocation-dot { display: inline-block; width: .65rem; height: .65rem; border-radius: 50%; margin-right: .4rem; }
    .allocation-savings { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; border-top: 1px solid #dce3e6; padding-top: 1rem; margin-top: 1rem; }
    .allocation-savings strong { display: block; color: #176b45; font-size: 1.25rem; margin-top: .25rem; }
    @media (max-width: 480px) { .allocation-savings { grid-template-columns: 1fr; } }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BuyerDealOptimizerComponent {
  readonly offerState = input('');
  readonly offerPath = input<readonly string[]>([]);
  private readonly router = inject(Router);
  private readonly transfer = inject(DealOfferTransferService);
  readonly transferError = signal('');
  readonly openingOffer = signal(false);
  transferResult(deal: DealScenario) { return prepareDealOffer(this.listingId(), this.offerState(), deal); }
  async applyToOffer(deal: DealScenario): Promise<void> {
    const result = this.transferResult(deal);
    if (!result.supported || !this.offerPath().length || this.openingOffer()) return;
    this.openingOffer.set(true);
    this.transferError.set('');
    this.trackEngagement();
    this.analytics.track('deal_strategy_applied', { optimizer_role: 'buyer', deal_strategy: deal.kind, property_state: result.terms.state });
    this.transfer.stage(result.terms);
    try {
      if (!await this.router.navigate([...this.offerPath()], { queryParams: { dealOptimizer: '1' } })) {
        this.transfer.clear();
        this.transferError.set('The offer could not be opened. Please try again.');
      }
    } catch {
      this.transfer.clear();
      this.transferError.set('The offer could not be opened. Please try again.');
    } finally { this.openingOffer.set(false); }
  }
  readonly listingId = input.required<string>();
  readonly listingPrice = input.required<number>();
  readonly financing = input.required<DealFinancing>();
  readonly resetVersion = input(0);
  readonly expanded = signal(false);
  private readonly analytics = inject(AnalyticsDataLayerService);
  private viewedListing = '';
  private engagedListing = '';
  toggleOptimizer(): void {
    this.expanded.update(value => !value);
    if (this.expanded() && this.viewedListing !== this.listingId()) {
      this.viewedListing = this.listingId();
      this.analytics.track('deal_optimizer_view', { optimizer_role: 'buyer' });
    }
  }
  private trackEngagement(): void {
    if (this.engagedListing === this.listingId()) return;
    this.engagedListing = this.listingId();
    this.analytics.track('deal_optimizer_engaged', { optimizer_role: 'buyer' });
  }
  readonly extras = linkedSignal<Pick<DealInputs, EditableField>>(() => {
    this.listingId();
    this.resetVersion();
    const price = this.listingPrice();
    return {
      concessionBudget: Math.round(price * 0.02),
      eligibleClosingCosts: Math.round(price * 0.03)
    };
  });
  readonly assumptions = computed<DealInputs>(() => ({ ...this.financing(), ...this.extras() }));
  readonly fields: { key: EditableField; label: string; step: number; monetary?: boolean }[] = [
    { key: 'concessionBudget', label: 'Potential seller concession ($)', step: 100, monetary: true },
    { key: 'eligibleClosingCosts', label: 'Estimated eligible closing costs ($)', step: 100, monetary: true }
  ];
  readonly labels: Record<DealScenarioKind, string> = {
    baseline: 'Proposed purchase price',
    'closing-credit': 'Seller-paid closing costs', 'temporary-buydown': 'Temporary 1-0 rate buydown',
    'combined-concession': 'Combined concession strategy'
  };
  readonly scenarios = computed(() => {
    try { return compareDeals(this.assumptions()); } catch { return null; }
  });
  readonly goal = linkedSignal<BuyerGoal>(() => { this.listingId(); this.resetVersion(); return 'balanced'; });
  readonly goals: {value: BuyerGoal; label: string}[] = [
    {value: 'upfront', label: 'Minimize upfront expenses'},
    {value: 'initial', label: 'Reduce first-year monthly payments'},
    {value: 'longterm', label: 'Reduce long-term mortgage payments'},
    {value: 'balanced', label: 'Balance upfront and first-year monthly savings'}
  ];
  readonly recommendation = computed(() => {
    try { return recommendDeal(this.assumptions(), this.goal()); } catch { return null; }
  });
  readonly copyStatus = signal('');
  readonly copiedButton = signal<string | null>(null);
  private copyTimer: ReturnType<typeof setTimeout> | undefined;
  private copyAttempt = 0;
  constructor() {
    inject(DestroyRef).onDestroy(() => this.resetCopyFeedback());
  }

  private resetCopyFeedback(): void {
    this.copyAttempt++;
    clearTimeout(this.copyTimer);
    this.copiedButton.set(null);
  }
  async copyNegotiation(deal: DealScenario, button: string): Promise<void> {
    this.resetCopyFeedback();
    const attempt = this.copyAttempt;
    this.copyStatus.set('');
    const money = (n: number) => n.toLocaleString('en-US', {style: 'currency', currency: 'USD'});
    const summary = [
      'NavStreet — Proposed negotiation summary (not a binding offer)',
      `Purchase price: ${money(deal.purchasePrice)}`,
      `Requested seller concession: ${money(deal.sellerCredit)}`,
      `Proposed closing cost contribution: ${money(deal.closingCostCredit)}`,
      `Proposed temporary 1-0 buydown funding: ${money(deal.buydownSubsidy)}`,
      'Subject to seller agreement, lender approval and applicable financing requirements.'
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      this.trackEngagement();
      this.analytics.track('deal_summary_copied', { optimizer_role: 'buyer', deal_strategy: deal.kind });
      if (attempt !== this.copyAttempt) return;
      this.copiedButton.set(button);
      this.copyStatus.set('Negotiation summary copied.');
      this.copyTimer = setTimeout(() => {
        this.copiedButton.set(null);
        this.copyStatus.set('');
      }, 3000);
    } catch {
      if (attempt !== this.copyAttempt) return;
      this.copyStatus.set('Unable to copy automatically. Select and copy the summary below.');
    }
    this.summaryText.set(summary);
  }
  readonly summaryText = signal('');
  selectGoal(goal: BuyerGoal): void { this.trackEngagement(); this.analytics.track('deal_objective_selected', { optimizer_role: 'buyer', deal_objective: goal }); this.resetCopyFeedback(); this.goal.set(goal); this.copyStatus.set(''); this.summaryText.set(''); }
  private readonly moneyFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  readonly moneyDraft = signal<{ key: EditableField; text: string } | null>(null);

  moneyValue(key: EditableField): string {
    const draft = this.moneyDraft();
    if (draft?.key === key) return draft.text;
    const value = this.assumptions()[key];
    return Number.isFinite(value) ? this.moneyFormatter.format(value) : '';
  }

  editMoney(key: EditableField): void {
    const value = this.assumptions()[key];
    this.moneyDraft.set({ key, text: Number.isFinite(value) ? String(value) : '' });
  }

  updateMoney(key: EditableField, event: Event): void {
    this.trackEngagement();
    const text = (event.target as HTMLInputElement).value;
    const raw = text.replace(/,/g, '').trim();
    const value = /^\d+(?:\.\d{0,2})?$|^\.\d{1,2}$/.test(raw) ? Number(raw) : NaN;
    this.moneyDraft.set({ key, text });
    this.extras.update(current => ({ ...current, [key]: value }));
  }

  savings(deal: DealScenario, baseline: DealScenario): number {
    const difference = deal.kind === 'closing-credit'
      ? baseline.estimatedCashToClose - deal.estimatedCashToClose
      : baseline.firstYearHousingCost - deal.firstYearHousingCost;
    return Math.max(0, Math.round(difference * 100) / 100);
  }

}
