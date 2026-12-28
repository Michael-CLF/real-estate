import {
  Routes, ActivatedRouteSnapshot
} from '@angular/router';

import {
  PublicLayoutComponent
} from '../layout/layouts/public-layout/public-layout.component';

import {
  authGuard
} from '../core/authentication/guards/auth.guard';

import {
  accountGuard
} from '../core/authentication/guards/account.guard';

import {
  guestGuard
} from '../core/authentication/guards/guest.guard';

import {
  offerAccessGuard
} from '../core/domains/offers/guards/offer-access.guard';

import {
  offerIdentityGuard
} from '../core/domains/identity/guards/offer-identity.guard';

import { inject } from '@angular/core';
import { BlogService } from '../features/blog/services/blog.service';

import { ShowingService } from '../core/domains/showings/services/showing.service';
import { ShowingRepository } from '../core/domains/showings/repositories/showing.repository';
import { FirebaseShowingRepository } from '../core/infrastructure/firebase/showings/firebase-showing.repository';

export const PUBLIC_ROUTES:
  Routes = [
    {
      path: '',

      component:
        PublicLayoutComponent,

      children: [
        /*
         * Homepage
         */
        {
          path: '',

          pathMatch: 'full',

          loadComponent: () =>
            import(
              '../features/home/home.component'
            ).then(
              component =>
                component.HomeComponent
            )
        },
        /*
 * SEO Landing Pages — Seller Acquisition
 *
 * Publicly accessible.
 * Lazy-loaded to protect the main bundle size.
 */
        {
          path: 'list-house-for-sale-by-owner',

          pathMatch: 'full',

          title: 'List Your House for Sale by Owner Online for $49 | NavStreet',

          loadComponent: () =>
            import(
              '../features/landing-pages/seller/list-by-owner/list-by-owner.component'
            ).then(
              component => component.ListByOwnerComponent
            )
        },
        {
          path: 'homes-for-sale-by-owner',

          pathMatch: 'full',

          title: 'Homes for Sale by Owner | Buy Directly From Sellers | NavStreet',

          loadComponent: () =>
            import(
              '../features/landing-pages/buyer/find-homes-by-owner/find-homes-by-owner.component'
            ).then(
              component => component.FindHomesByOwnerComponent
            )
        },

        {
          path: 'best-fsbo-websites',
          loadComponent: () =>
            import(
              '../features/landing-pages/seller/best-fsbo-websites/best-fsbo-websites.component'
            ).then(m => m.BestFsboWebsitesComponent)
        },
        {
          path: 'home-offer-comparison-calculator',
          pathMatch: 'full',
          title: 'Home Offer Comparison Calculator | NavStreet',
          loadComponent: () =>
            import(
              '../features/landing-pages/seller/home-offer-comparison/home-offer-comparison.component'
            ).then(m => m.HomeOfferComparisonComponent)
        },
        {
          path: 'sell-investment-property',

          pathMatch: 'full',

          title: 'Sell Investment Property Without a Real Estate Agent | NavStreet',

          loadComponent: () =>
            import(
              '../features/landing-pages/seller/sell-investment-property/sell-investment-property.component'
            ).then(
              component => component.SellInvestmentPropertyComponent
            )
        },
        /*
 * SEO Landing Pages — Marketplace
 *
 * Publicly accessible.
 * Lazy-loaded for buyers and sellers.
 */
        {
          path: 'direct-buyer-to-seller-offers',

          pathMatch: 'full',

          title: 'Direct Buyer-to-Seller Real Estate Offers | NavStreet',

          loadComponent: () =>
            import(
              '../features/landing-pages/marketplace/direct-buyer-to-seller-offers/direct-buyer-to-seller-offers.component'
            ).then(
              component =>
                component.DirectBuyerToSellerOffersComponent
            )
        },


        /*
         * How NavStreet Works
         */
        {
          path:
            'how-navstreet-works',

          loadComponent: () =>
            import(
              '../features/how-navstreet-works/how-navstreet-works.component'
            ).then(
              component =>
                component
                  .HowNavStreetWorksComponent
            )
        },
        /*
 * Pricing
 */
        {
          path: 'pricing',

          loadComponent: () =>
            import(
              '../features/pricing/pricing.component'
            ).then(
              component =>
                component.PricingComponent
            )
        },

        /*
         * NavStreet Blog
         * Publicly accessible — no authentication required.
         */
        {
          path: 'blog',
          pathMatch: 'full',

          loadComponent: () =>
            import(
              '../features/blog/pages/blog/blog.component'
            ).then(
              component =>
                component.BlogComponent
            )
        },

        /*
         * Individual Blog Article
         */
        {
          path: 'blog/:slug',
          resolve: {
            prerenderArticle: (route: ActivatedRouteSnapshot) => inject(BlogService).resolvePrerenderArticle(route.paramMap.get('slug') ?? '')
          },

          loadComponent: () =>
            import(
              '../features/blog/pages/blog-article/blog-article.component'
            ).then(
              component =>
                component.BlogArticleComponent
            )
        },


        /*
 * Public Education Center
 *
 * Educational content is available to all visitors
 * and search engine crawlers without authentication.
 *
 * Account-specific actions remain protected by
 * their respective route guards.
 */
        {
          path: 'education',

          children: [
            /*
             * Education homepage
             */
            {
              path: '',

              pathMatch: 'full',

              loadComponent: () =>
                import(
                  '../features/education/pages/education-center/education-center.component'
                ).then(
                  component =>
                    component
                      .EducationCenterComponent
                )
            },

            /*
             * Article
             *
             * Keep this above :categorySlug.
             */
            {
              path:
                ':categorySlug/:articleSlug',

              loadComponent: () =>
                import(
                  '../features/education/pages/education-article/education-article.component'
                ).then(
                  component =>
                    component
                      .EducationArticleComponent
                )
            },

            /*
             * Category
             */
            {
              path:
                ':categorySlug',

              loadComponent: () =>
                import(
                  '../features/education/pages/education-center/education-center.component'
                ).then(
                  component =>
                    component
                      .EducationCenterComponent
                )
            }
          ]
        },

        /*
         * Professional profile setup
         */
        {
          path:
            'professionals/:stateSlug/profile/setup',

          loadComponent: () =>
            import(
              '../features/professionals/pages/professional-profile-setup/professional-profile-setup.component'
            ).then(
              component =>
                component
                  .ProfessionalProfileSetupComponent
            )
        },

        /*
         * Terms
         */
        {
          path: 'terms',

          loadComponent: () =>
            import(
              '../features/legal/terms-of-service/terms-of-service.component'
            ).then(
              component =>
                component
                  .TermsOfServiceComponent
            )
        },

        /*
         * Privacy
         */
        {
          path: 'privacy',

          loadComponent: () =>
            import(
              '../features/legal/privacy-policy/privacy-policy.component'
            ).then(
              component =>
                component
                  .PrivacyPolicyComponent
            )
        },

        {
          path: 'accessibility',
          loadComponent: () => import('../features/legal/accessibility/accessibility.component').then(m => m.AccessibilityComponent)
        },

        /*
         * FAQ
         */
        {
          path: 'faq',

          loadComponent: () =>
            import(
              '../features/faq/faq.component'
            ).then(
              component =>
                component.FaqComponent
            )
        },

        /*
         * Calculators
         *
         * Account required.
         */
        {
          path: 'calculators',

          children: [
            /*
             * Calculator center
             */
            {
              path: '',

              pathMatch: 'full',

              loadComponent: () =>
                import(
                  '../features/calculators/calculators.component'
                ).then(
                  component =>
                    component
                      .CalculatorsComponent
                )
            },

            /*
             * Mortgage payment
             */
            {
              path:
                'mortgage-payment',

              loadComponent: () =>
                import(
                  '../features/calculators/components/mortgage-payment-calculator/mortgage-payment-calculator.component'
                ).then(
                  component =>
                    component
                      .MortgagePaymentCalculatorComponent
                )
            },

            /*
             * Affordability
             */
            {
              path:
                'affordability',

              loadComponent: () =>
                import(
                  '../features/calculators/components/affordability-calculator/affordability-calculator.component'
                ).then(
                  component =>
                    component
                      .AffordabilityCalculatorComponent
                )
            },

            /*
             * Interest only
             */
            {
              path:
                'interest-only',

              loadComponent: () =>
                import(
                  '../features/calculators/components/interest-only-calculator/interest-only-calculator.component'
                ).then(
                  component =>
                    component
                      .InterestOnlyCalculatorComponent
                )
            },

            /*
             * Balloon payment
             */
            {
              path:
                'balloon-payment',

              loadComponent: () =>
                import(
                  '../features/calculators/components/balloon-payment-calculator/balloon-payment-calculator.component'
                ).then(
                  component =>
                    component
                      .BalloonPaymentCalculatorComponent
                )
            },

            /*
             * Loan to value
             */
            {
              path:
                'loan-to-value',

              loadComponent: () =>
                import(
                  '../features/calculators/components/loan-to-value-calculator/loan-to-value-calculator.component'
                ).then(
                  component =>
                    component
                      .LoanToValueCalculatorComponent
                )
            },

            /*
             * Extra payment
             */
            {
              path:
                'extra-payment',

              loadComponent: () =>
                import(
                  '../features/calculators/components/extra-payment-calculator/extra-payment-calculator.component'
                ).then(
                  component =>
                    component
                      .ExtraPaymentCalculatorComponent
                )
            },
            /*
  * Real Estate Commission Savings
  */
            {
              path: 'commission-savings',

              loadComponent: () =>
                import(
                  '../features/calculators/components/commission-savings-calculator/commission-savings-calculator.component'
                ).then(
                  component =>
                    component.CommissionSavingsCalculatorComponent
                )
            },
            {
              path: 'commission-savings',

              loadComponent: () =>
                import(
                  '../features/calculators/components/commission-savings-calculator/commission-savings-calculator.component'
                ).then(
                  component =>
                    component.CommissionSavingsCalculatorComponent
                )
            },
            {
              path: 'house-flipping-calculator',

              loadComponent: () =>
                import(
                  '../features/calculators/components/house-flipping-calculator/house-flipping-calculator.component'
                ).then(
                  component =>
                    component.HouseFlippingCalculatorComponent
                )
            }
          ]
        },

        /*
         * NavStreet Research
         *
         * Publicly accessible.
         * No authentication required.
         */
        {
          path: 'research',

          children: [
            {
              path: '',
              pathMatch: 'full',

              loadComponent: () =>
                import(
                  '../features/research/research.component'
                ).then(
                  component =>
                    component.ResearchComponent
                )
            },
            {
              path: 'real-estate-commission-savings-by-state',

              loadComponent: () =>
                import(
                  '../features/research/components/commission-savings-by-state/commission-savings-by-state.component'
                ).then(
                  component =>
                    component.CommissionSavingsByStateComponent
                )
            }
          ]
        },


        /*
    * Professional registration.
    * Reuses the existing registration component.
    */
        {
          path: 'professionals/register',
          pathMatch: 'full',

          loadComponent: () =>
            import(
              '../features/professionals/pages/professional-registration/professional-registration.component'
            ).then(component =>
              component.ProfessionalRegistrationComponent
            )
        },

        /*
         * Preserve existing state-specific registration links.
         */
        {
          path: 'professionals/register/:stateSlug',

          loadComponent: () =>
            import(
              '../features/professionals/pages/professional-registration/professional-registration.component'
            ).then(component =>
              component.ProfessionalRegistrationComponent
            )
        },

        /*
         * Legacy directory shortcut.
         */
        {
          path: 'professionals',
          redirectTo: 'find-a-pro',
          pathMatch: 'full'
        },

        /*
         * National directory.
         * A signed-in, active account is required.
         */
        {
          path: 'find-a-pro',

          canActivate: [
            authGuard,
            accountGuard
          ],

          canActivateChild: [
            authGuard,
            accountGuard
          ],

          children: [
            {
              path: '',
              pathMatch: 'full',

              loadComponent: () =>
                import(
                  '../features/professionals/professionals.component'
                ).then(component =>
                  component.ProfessionalsComponent
                )
            },

            {
              path: ':stateSlug/:professionalSlug',

              loadComponent: () =>
                import(
                  '../features/professionals/pages/professional-profile/professional-profile.component'
                ).then(component =>
                  component.ProfessionalProfileComponent
                )
            },

            {
              path: ':stateSlug',

              loadComponent: () =>
                import(
                  '../features/professionals/professionals.component'
                ).then(component =>
                  component.ProfessionalsComponent
                )
            }
          ]
        },

        /*
         * Contact
         */
        {
          path: 'contact',

          loadComponent: () =>
            import(
              '../features/contact/contact.component'
            ).then(
              component =>
                component.ContactComponent
            )
        },

        /*
         * Legacy route aliases
         */
        {
          path: 'buy',

          redirectTo:
            'homes',

          pathMatch: 'full'
        },

        {
          path: 'about',

          redirectTo:
            'faq',

          pathMatch: 'full'
        },

        {
          path: 'mortgage',

          redirectTo:
            'calculators',

          pathMatch: 'full'
        },

        /*
         * Registration
         */
        {
          path: 'register',

          canActivate: [
            guestGuard
          ],

          loadComponent: () =>
            import(
              '../features/authentication/pages/register/register.component'
            ).then(
              component =>
                component.RegisterComponent
            )
        },

        /*
         * Sign in
         */
        {
          path: 'sign-in',

          canActivate: [
            guestGuard
          ],

          loadComponent: () =>
            import(
              '../features/authentication/pages/sign-in/sign-in.component'
            ).then(
              component =>
                component.SignInComponent
            )
        },

        /*
         * Marketplace
         *
         * KEEP your existing marketplace.routes.ts.
         */
        {
          path: 'homes',

          loadChildren: () =>
            import(
              '../features/marketplace/marketplace.routes'
            ).then(
              routes =>
                routes.MARKETPLACE_ROUTES
            )
        },

        /*
         * Marketing share link
         */
        {
          path:
            'h/:shareCode',

          loadComponent: () =>
            import(
              '../features/marketplace/listing-marketing-link-redirect/listing-marketing-link-redirect.component'
            ).then(
              component =>
                component
                  .ListingMarketingLinkRedirectComponent
            )
        },

        /*
         * Public listing
         */
        {
          path:
            'listings/:listingId',

          providers: [
            ShowingService,
            { provide: ShowingRepository, useExisting: FirebaseShowingRepository }
          ],

          loadComponent: () =>
            import(
              '../features/marketplace/listings/pages/listing-details/listing-details.component'
            ).then(
              component =>
                component
                  .ListingDetailsComponent
            )
        },

        /*
         * Return from Stripe Identity.
         *
         * This route must remain outside offerIdentityGuard so it can
         * check Stripe's result before reopening the offer wizard.
         */
        {
          path:
            'listings/:listingUid/offer/verification-return',

          canActivate: [
            authGuard,
            accountGuard
          ],

          loadComponent: () =>
            import(
              '../features/identity/offer-verification-return/offer-verification-return.component'
            ).then(
              component =>
                component
                  .OfferVerificationReturnComponent
            )
        },

        /*
         * Create/resume offer
         *
         * Account and verified identity required.
         */
        {
          path:
            'listings/:listingUid/offer',

          canActivate: [
            authGuard,
            accountGuard,
            offerIdentityGuard
          ],

          loadComponent: () =>
            import(
              '../features/offers/engine/offer-entry/offer-entry.component'
            ).then(
              component =>
                component.OfferEntryComponent
            )
        },

        /* Utah and future state entry: creation and editing are separate actions. */
        {
          path: 'listings/:listingUid/offers/new',
          canActivate: [authGuard, accountGuard, offerIdentityGuard],
          loadComponent: () => import('../features/offers/engine/offer-entry/offer-entry.component').then(c => c.OfferEntryComponent)
        },
        {
          path: 'offers/:offerUid/versions/:offerVersionUid/edit',
          canActivate: [authGuard, accountGuard, offerAccessGuard],
          loadComponent: () => import('../features/offers/engine/offer-entry/offer-entry.component').then(c => c.OfferEntryComponent)
        },

        /*
         * Offer and counteroffer details
         *
         * Only buyers and sellers recorded on the offer
         * may open this route.
         */
        {
          path:
            'offers/:offerUid',

          canActivate: [
            authGuard,
            accountGuard,
            offerAccessGuard
          ],

          loadComponent: () =>
            import(
              '../features/offers/offer-details/offer-details.component'
            ).then(
              component =>
                component
                  .OfferDetailsComponent
            )
        },

        /*
         * State page
         */
        {
          path:
            'states/:stateSlug',

          loadComponent: () =>
            import(
              '../features/states/state-page/state-page.component'
            ).then(
              component =>
                component.StatePageComponent
            )
        },

        /*
         * Legacy professional profile URL
         *
         * This MUST remain below the more-specific
         * profile/setup and register routes above.
         */
        {
          path:
            'professionals/:stateSlug/:professionalSlug',

          redirectTo:
            'find-a-pro/:stateSlug/:professionalSlug',

          pathMatch: 'full'
        },
        {
          path: '**',
          loadComponent: () => import('../features/not-found/not-found.component').then(m => m.NotFoundComponent)
        }
      ]
    }
  ];
