import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { PageSeoService } from '../../../../core/seo/page-seo.service';
import { navstreetSchema } from '../../../../core/seo/navstreet-schema';

import { HouseFlippingToolComponent } from '../../../calculators/components/house-flipping-tool/house-flipping-tool.component';

@Component({
  selector: 'app-sell-investment-property',
  standalone: true,
  imports: [
    RouterLink,
    HouseFlippingToolComponent
  ],
  templateUrl: './sell-investment-property.component.html',
  styleUrl: './sell-investment-property.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SellInvestmentPropertyComponent {

  private readonly seo = inject(PageSeoService);

  constructor() {

    const title =
      'Sell Investment Property Without a Real Estate Agent | NavStreet';

    const description =
      'Sell your rental property or renovated investment home by owner. Compare selling costs with our free profit calculator and advertise on NavStreet for $49.';

    this.seo.setPage({
      title,
      description,
      canonicalUrl:
        'https://navstreet.com/sell-investment-property/',
      imageAlt: title,
      structuredData: navstreetSchema(
        '/sell-investment-property/',
        title,
        description,
        { service: true }
      )
    });

  }
}