import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { PageSeoService } from '../../../../core/seo/page-seo.service';
import { navstreetSchema } from '../../../../core/seo/navstreet-schema';

import { HouseFlippingToolComponent } from '../house-flipping-tool/house-flipping-tool.component';

@Component({
  selector: 'app-house-flipping-calculator',
  standalone: true,
  imports: [
    RouterLink,
    HouseFlippingToolComponent
  ],
  templateUrl: './house-flipping-calculator.component.html',
  styleUrl: './house-flipping-calculator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HouseFlippingCalculatorComponent {

  private readonly seo = inject(PageSeoService);

  constructor() {

    const title =
      'House Flipping Calculator | Fix and Flip Profit | NavStreet';

    const description =
      'Estimate house flipping profit, project costs, break-even resale price and ROI. Compare traditional selling expenses with a $49 NavStreet listing.';

    this.seo.setPage({
      title,
      description,
      canonicalUrl:
        'https://navstreet.com/calculators/house-flipping-calculator/',
      imageAlt: title,
      structuredData: navstreetSchema(
        '/calculators/house-flipping-calculator/',
        title,
        description
      )
    });

  }
}