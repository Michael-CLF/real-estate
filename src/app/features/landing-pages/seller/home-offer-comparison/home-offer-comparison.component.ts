import { CurrencyPipe, DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageSeoService } from '../../../../core/seo/page-seo.service';
import { estimateOfferNet, type HomeOffer } from './home-offer-comparison.model';

const CANONICAL = 'https://navstreet.com/home-offer-comparison-calculator/';
const TITLE = 'Home Offer Comparison Calculator | NavStreet';
const DESCRIPTION = 'Compare two real estate purchase offers by estimated seller net proceeds, closing cost concessions, mortgage payoff and selling expenses.';
const INITIAL_A: HomeOffer = { price: 400000, concessions: 12000, payoff: 0, expenses: 0 };
const INITIAL_B: HomeOffer = { price: 395000, concessions: 2000, payoff: 0, expenses: 0 };

@Component({
  selector: 'app-home-offer-comparison',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './home-offer-comparison.component.html',
  styleUrl: './home-offer-comparison.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeOfferComparisonComponent implements OnInit, OnDestroy {
  private readonly seo = inject(PageSeoService);
  private readonly document = inject(DOCUMENT);
  private readonly schemaId = 'home-offer-comparison-schema';

  protected readonly offerA = signal<HomeOffer>({ ...INITIAL_A });
  protected readonly offerB = signal<HomeOffer>({ ...INITIAL_B });
  private readonly moneyFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  private readonly moneyDraft = signal<{ side: 'a' | 'b'; key: keyof HomeOffer; text: string } | null>(null);
  protected readonly fields: readonly { key: keyof HomeOffer; label: string }[] = [
    { key: 'price', label: 'Purchase offer price ($)' },
    { key: 'concessions', label: 'Seller-paid concessions ($)' },
    { key: 'payoff', label: 'Mortgage and lien payoff ($)' },
    { key: 'expenses', label: 'Other selling expenses ($)' }
  ];
  protected readonly netA = computed(() => estimateOfferNet(this.offerA()));
  protected readonly netB = computed(() => estimateOfferNet(this.offerB()));
  protected readonly difference = computed(() => {
    const a = this.netA();
    const b = this.netB();
    return a === null || b === null ? null : Math.round((a - b) * 100) / 100;
  });

  protected inputValue(side: 'a' | 'b', key: keyof HomeOffer): string {
    const draft = this.moneyDraft();
    if (draft?.side === side && draft.key === key) return draft.text;
    const value = (side === 'a' ? this.offerA() : this.offerB())[key];
    return Number.isFinite(value) ? this.moneyFormatter.format(value) : '';
  }

  protected readonly higherOffer = computed(() => {
    const gap = this.difference();
    return gap === null || gap === 0 ? null : gap > 0 ? 'a' : 'b';
  });

  protected updateOffer(side: 'a' | 'b', key: keyof HomeOffer, event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    const raw = text.trim().replace(/^\$\s*/, '').replace(/,/g, '');
    const value = /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw) ? Number(raw) : NaN;
    this.moneyDraft.set({ side, key, text });
    const offer = side === 'a' ? this.offerA : this.offerB;
    offer.update(current => ({ ...current, [key]: value }));
  }

  protected formatOffer(side: 'a' | 'b', key: keyof HomeOffer, event: FocusEvent): void {
    const draft = this.moneyDraft();
    if (draft?.side === side && draft.key === key) this.moneyDraft.set(null);
    (event.target as HTMLInputElement).value = this.inputValue(side, key);
  }

  protected reset(): void {
    this.moneyDraft.set(null);
    this.offerA.set({ ...INITIAL_A });
    this.offerB.set({ ...INITIAL_B });
  }

  ngOnInit(): void {
    this.seo.setPage({ title: TITLE, description: DESCRIPTION, canonicalUrl: CANONICAL });
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': CANONICAL + '#webpage',
          url: CANONICAL,
          name: TITLE,
          description: DESCRIPTION,
          inLanguage: 'en-US',
          isPartOf: { '@id': 'https://navstreet.com/#website' },
          publisher: { '@id': 'https://navstreet.com/#organization', '@type': 'Organization', name: 'NavStreet' },
          breadcrumb: { '@id': CANONICAL + '#breadcrumb' }
        },
        {
          '@type': 'BreadcrumbList',
          '@id': CANONICAL + '#breadcrumb',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://navstreet.com/' },
            { '@type': 'ListItem', position: 2, name: 'Home Offer Comparison Calculator', item: CANONICAL }
          ]
        }
      ]
    };
    this.document.getElementById(this.schemaId)?.remove();
    const script = this.document.createElement('script');
    script.id = this.schemaId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    this.document.head.appendChild(script);
  }

  ngOnDestroy(): void {
    this.document.getElementById(this.schemaId)?.remove();
  }
}
