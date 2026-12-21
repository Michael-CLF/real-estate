import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  afterNextRender
} from '@angular/core';

import {
  toSignal
} from '@angular/core/rxjs-interop';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  map, BehaviorSubject, combineLatest, switchMap, of, catchError, startWith
} from 'rxjs';

import {
  STATES,
  StateConfiguration
} from '../../../core/configuration/states.config';

import {
  PageSeoService
} from '../../../core/seo/page-seo.service';
import { navstreetSchema } from '../../../core/seo/navstreet-schema';

import { getStateDisclosureRequirements } from '../../../core/configuration/state-disclosures.config';

import { ListingCardComponent } from '../../marketplace/search/components/listing-card/listing-card.component';
import { getPrerenderedMarketplaceResult } from '../../../core/domains/marketplace/prerendered-marketplace-listings';
import { MarketplaceListingRepository } from '../../../core/domains/marketplace/repositories/marketplace-listing.repository';
import { FirestoreMarketplaceListingRepository } from '../../../core/domains/marketplace/repositories/firestore-marketplace-listing.repository';
import { ListingSearchFilters } from '../../../core/domains/marketplace/models/listing-search-filters.model';

@Component({
  providers: [{ provide: MarketplaceListingRepository, useClass: FirestoreMarketplaceListingRepository }],
  changeDetection:
    ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink, ListingCardComponent
  ],
  selector: 'app-state-page',
  standalone: true,
  styleUrl: './state-page.component.scss',
  templateUrl: './state-page.component.html'
})
export class StatePageComponent {
  private readonly activatedRoute =
    inject(ActivatedRoute);

  private readonly pageSeo =
    inject(PageSeoService);

  private readonly stateSlug = toSignal(
    this.activatedRoute.paramMap.pipe(
      map(parameters =>
        parameters.get('stateSlug') ?? ''
      )
    ),
    {
      initialValue: ''
    }
  );

  protected readonly state =
    computed<StateConfiguration | undefined>(() =>
      STATES.find(state =>
        state.slug === this.stateSlug()
      )
    );

  protected readonly disclosureTopics = computed(() => {
    const selectedState = this.state();
    if (!selectedState?.isActive) return [];
    return getStateDisclosureRequirements(selectedState.abbreviation)
      .filter(item => item.documentType !== 'lead-based-paint')
      .slice(0, 5);
  });

  private readonly repository = inject(MarketplaceListingRepository);
  private readonly browserRefresh = new BehaviorSubject(false);

  protected readonly showStateListings = computed(() =>
    !!this.state()?.isActive
  );

  protected readonly stateListings = toSignal(
    combineLatest([this.activatedRoute.paramMap, this.browserRefresh]).pipe(
      switchMap(([params, refreshed]) => {
        const slug = params.get('stateSlug');

        if (!slug || !STATES.some(state =>
          state.slug === slug && state.isActive
        )) {
          return of(null);
        }
        const filters: ListingSearchFilters = {
          stateSlug: slug,
          sort: 'newest',
          page: 1,
          pageSize: 6
        };
        const snapshot = getPrerenderedMarketplaceResult(filters);
        return refreshed
          ? this.repository.searchListings(filters).pipe(startWith(snapshot), catchError(() => of(snapshot)))
          : of(snapshot);
      })
    ), { initialValue: null }
  );

  protected readonly soldStateListings = toSignal(
    combineLatest([
      this.activatedRoute.paramMap,
      this.browserRefresh
    ]).pipe(
      switchMap(([params, refreshed]) => {
        const slug = params.get('stateSlug');

        if (!slug || !STATES.some(state =>
          state.slug === slug && state.isActive
        )) {
          return of(null);
        }

        const filters: ListingSearchFilters = {
          stateSlug: slug,
          listingStatuses: ['sold'],
          sort: 'newest',
          page: 1,
          pageSize: 6
        };

        const snapshot =
          getPrerenderedMarketplaceResult(filters);

        return refreshed
          ? this.repository.searchListings(filters).pipe(
            startWith(snapshot),
            catchError(() => of(snapshot))
          )
          : of(snapshot);
      })
    ),
    { initialValue: null }
  );

  constructor() {
    afterNextRender(() => this.browserRefresh.next(true));
    effect(() => {
      const state = this.state();

      if (!state?.isActive) {
        this.pageSeo.set(
          'State Marketplace Coming Soon | NavStreet',
          'NavStreet is expanding into additional states.',
          true
        );
        return;
      }

      const title = `Homes for Sale by Owner in ${state.name} | NavStreet`;
      const description = `Browse homes for sale by owner in ${state.name}, connect directly with homeowners, or list your property on NavStreet for just $49.`;
      this.pageSeo.setWithStructuredData(title, description,
        navstreetSchema(`/states/${state.slug}/`, title, description, {
          stateName: state.name, listings: this.stateListings()?.listings ?? []
        }));
    });
  }
}