import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';

import {
  RouterLink
} from '@angular/router';

import {
  PageSeoService
} from '../../core/seo/page-seo.service';
import { navstreetSchema } from '../../core/seo/navstreet-schema';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.scss',
  changeDetection:
    ChangeDetectionStrategy.OnPush
})
export class PricingComponent {
  private readonly pageSeo =
    inject(PageSeoService);

  constructor() {
    const title = 'For Sale by Owner Listing Pricing | NavStreet';
    const description = 'List your home for a one-time $49 fee with NavStreet. Includes property marketing, showing scheduling, direct purchase offers and seller management tools.';
    this.pageSeo.setWithStructuredData(title, description, navstreetSchema('/pricing/', title, description, { service: true }));
  }
}