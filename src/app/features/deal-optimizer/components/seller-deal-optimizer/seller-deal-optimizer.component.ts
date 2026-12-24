import { AnalyticsDataLayerService } from '../../../../core/analytics/analytics-data-layer.service';
import { CurrencyPipe } from '@angular/common';
import { Component, ChangeDetectionStrategy, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { compareSellerDeals } from '../../engine/seller-deal-optimizer.engine';
import type { SellerInputs, SellerScenario } from '../../models/seller-deal-optimizer.model';
@Component({ selector: 'app-seller-deal-optimizer', standalone: true, imports: [CurrencyPipe],
  templateUrl: './seller-deal-optimizer.component.html', styleUrl: './seller-deal-optimizer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush })
export class SellerDealOptimizerComponent {
  readonly listingPrice = input.required<number>();
  readonly listingId = input.required<string>();
  readonly expanded = signal(false);
  private readonly analytics = inject(AnalyticsDataLayerService);
  private viewedListing = '';
  private engagedListing = '';
  toggleOptimizer(): void {
    this.expanded.update(value => !value);
    if (this.expanded() && this.viewedListing !== this.listingId()) {
      this.viewedListing = this.listingId();
      this.analytics.track('deal_optimizer_view', { optimizer_role: 'seller' });
    }
  }
  private trackEngagement(): void {
    if (this.engagedListing === this.listingId()) return;
    this.engagedListing = this.listingId();
    this.analytics.track('deal_optimizer_engaged', { optimizer_role: 'seller' });
  }
  readonly assumptions = linkedSignal<SellerInputs>(() => { this.listingId(); const price = this.listingPrice(); return {
    askingPrice: price, concessionBudget: Math.round(price * .02), mortgagePayoff: 0, sellingExpenses: 0, minimumNet: 0,
    downPaymentPercent: 20, annualInterestRate: 6.5, termYears: 30, eligibleClosingCosts: Math.round(price * .03),
    annualPropertyTax: 0, annualHomeownersInsurance: 0, monthlyHoa: 0, monthlyMortgageInsurance: 0 }; });
  readonly fields: {key: keyof SellerInputs; label: string; money: boolean}[] = [
    {key:'askingPrice',label:'Proposed selling price ($)',money:true},
    {key:'concessionBudget',label:'Maximum potential concession ($)',money:true},
    {key:'mortgagePayoff',label:'Mortgage and lien payoff ($)',money:true},
    {key:'sellingExpenses',label:'Other selling expenses ($)',money:true},
    {key:'minimumNet',label:'Minimum acceptable net proceeds ($)',money:true},
    {key:'eligibleClosingCosts',label:'Estimated eligible buyer closing costs ($)',money:true},
    {key:'downPaymentPercent',label:'Buyer down payment (%)',money:false},
    {key:'annualInterestRate',label:'Buyer interest rate (%)',money:false},
    {key:'termYears',label:'Buyer loan term (years)',money:false} ];
  readonly labels: Record<SellerScenario['kind'],string> = {baseline:'Proposed selling price','price-reduction':'Price reduction','closing-credit':'Seller-paid closing costs','temporary-buydown':'Temporary 1-0 buydown','combined-concession':'Combined concession strategy'};
  readonly results = computed(() => { try { return compareSellerDeals(this.assumptions()); } catch { return null; } });
  concessionApplied(s: SellerScenario): number {
    return s.kind === 'price-reduction' ? this.assumptions().askingPrice - s.deal.purchasePrice : s.deal.sellerCredit;
  }
  targetDifference(s: SellerScenario): number { return Math.abs(s.net - this.assumptions().minimumNet); }
  display(key: keyof SellerInputs, money: boolean): string { const v = this.assumptions()[key]; return Number.isFinite(v) ? (money ? v.toLocaleString('en-US',{maximumFractionDigits:2}) : String(v)) : ''; }
  update(key: keyof SellerInputs, event: Event): void { this.trackEngagement(); const raw = (event.target as HTMLInputElement).value.replace(/,/g,'').trim(); const value = /^\d+(\.\d*)?$/.test(raw) ? Number(raw) : NaN; this.assumptions.update(v => ({...v,[key]:value})); }
  format(key: keyof SellerInputs, money: boolean, event: Event): void { (event.target as HTMLInputElement).value = this.display(key,money); }
}
