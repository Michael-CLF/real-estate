import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject
} from '@angular/core';

import {
  RouterLink
} from '@angular/router';

import {
  AnalyticsDataLayerService
} from '../../core/analytics/analytics-data-layer.service';

import {
  AudiencePathComponent
} from './components/audience-path/audience-path.component';

import {
  CapabilityGridComponent
} from './components/capability-grid/capability-grid.component';

import {
  JourneyTimelineComponent
} from './components/journey-timeline/journey-timeline.component';

import {
  AUDIENCE_PATHS,
  BUYER_JOURNEY_STEPS,
  CAPABILITY_SECTIONS,
  PRODUCT_TOUR_ACTIONS,
  SELLER_JOURNEY_STEPS
} from './how-navstreet-works.config';

import {
  AudiencePath,
  ProductTourAction
} from './models/how-navstreet-works.models';

import {
  inject as injectSeo
} from '@angular/core';

import {
  PageSeoService
} from '../../core/seo/page-seo.service';
import { navstreetSchema } from '../../core/seo/navstreet-schema';

interface ProductTourQuestion {
  answer: string;
  question: string;
}

@Component({
  changeDetection:
    ChangeDetectionStrategy.OnPush,

  imports: [
    AudiencePathComponent,
    CapabilityGridComponent,
    JourneyTimelineComponent,
    RouterLink
  ],

  selector:
    'app-how-navstreet-works',

  standalone:
    true,

  styleUrl:
    './how-navstreet-works.component.scss',

  templateUrl:
    './how-navstreet-works.component.html'
})
export class HowNavStreetWorksComponent
  implements OnInit {

  private readonly analytics =
    inject(AnalyticsDataLayerService);

  private readonly pageSeo =
    injectSeo(PageSeoService);

  constructor() {
    const title = 'How For Sale by Owner Works on NavStreet | NavStreet';
    const description = 'List your home for $49, market your property, schedule showings, submit direct purchase offers and manage negotiations with NavStreet.';
    this.pageSeo.setWithStructuredData(title, description, navstreetSchema('/how-navstreet-works/', title, description, { service: true }));
  }

  protected readonly audiencePaths =
    AUDIENCE_PATHS;

  protected readonly buyerJourneySteps =
    BUYER_JOURNEY_STEPS;

  protected readonly capabilitySections =
    CAPABILITY_SECTIONS;

  protected readonly productTourActions =
    PRODUCT_TOUR_ACTIONS;

  protected readonly sellerJourneySteps =
    SELLER_JOURNEY_STEPS;

  protected readonly questions:
    readonly ProductTourQuestion[] = [
      {
        answer:
          'The listing process is organized into six clear steps: address, property details, features and amenities, photographs, pricing, and review. Your progress is saved so you can return later.',
        question:
          'How does the listing process work?'
      },
      {
        answer:
          'Sellers can upload as many as 20 photographs, arrange their order and select the primary listing photograph.',
        question:
          'How many photographs can I add?'
      },
      {
        answer:
          'No. Property enhancements are optional. Sellers can add information during listing creation or return to the listing later and continue improving it.',
        question:
          'Do I have to complete every enhancement?'
      },
      {
        answer:
          'A buyer can send a private property-specific message directly from the listing. The seller receives the inquiry information and an email notification.',
        question:
          'How do buyers contact sellers?'
      },
      {
        answer:
          'A buyer can request a preferred showing date and time. The seller can review the request, confirm it, decline it or propose an alternate time.',
        question:
          'How do showing requests work?'
      },
      {
        answer:
          'NavStreet includes mortgage, affordability and closing-cost tools. Calculations are estimates for informational purposes and are not loan approvals or offers of credit.',
        question:
          'Can buyers estimate mortgage costs?'
      },
      {
        answer:
          'Yes. Buyers can open an eligible property listing, select Make an Offer, complete the required identity verification, prepare the applicable purchase offer form and submit their offer directly to the homeowner.',
        question:
          'Can buyers submit offers online?'
      },
      {
        answer:
          'Yes. Sellers can review received purchase offers, accept or decline proposed terms, and create counteroffers through their NavStreet seller dashboard.',
        question:
          'Can sellers negotiate and counter purchase offers online?'
      },
      {
        answer:
          'Buyers must complete the required identity verification before submitting a purchase offer. Identity verification does not establish mortgage qualification or the availability of funds.',
        question:
          'Are buyers required to verify their identity before submitting an offer?'
      },
      {
        answer:
          'NavStreet provides state-specific purchase offer forms where supported. Buyers and sellers should consult qualified real estate attorneys when they need legal advice or assistance reviewing contract terms.',
        question:
          'Does NavStreet provide state-specific purchase offer forms?'
      },
      {
        answer:
          'NavStreet charges a one-time $49 property listing fee, which includes listing management, the Marketing Toolkit, buyer engagement tools and seller dashboard access. An optional Featured Listing upgrade costs an additional $10. Third-party transaction expenses are separate.',
        question:
          'How much does it cost to list a property on NavStreet?'
      },
      {
        answer:
          'The NavStreet property marketplace is currently available across 46 states. Hawaii, Massachusetts, New Jersey and New York are planned for future availability.',
        question:
          'Where is NavStreet available?'
      }
    ];

  ngOnInit(): void {
    this.analytics.track(
      'how_navstreet_works_viewed',
      {
        section_name:
          'product_tour'
      }
    );
  }

  protected trackAction(
    action: ProductTourAction
  ): void {
    this.analytics.track(
      'how_navstreet_cta_clicked',
      {
        cta_name:
          action.analyticsName,

        destination:
          action.destination,

        section_name:
          'final_actions'
      }
    );
  }

  protected trackAudiencePath(
    path: AudiencePath
  ): void {
    this.analytics.track(
      'how_navstreet_path_selected',
      {
        audience_path:
          path.analyticsName,

        destination:
          `#${path.destination}`,

        section_name:
          'audience_paths'
      }
    );
  }
}