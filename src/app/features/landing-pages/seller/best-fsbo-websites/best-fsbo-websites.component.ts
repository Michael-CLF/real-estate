import {
  Component,
  inject,
  OnInit,
  OnDestroy
} from '@angular/core';

import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';

@Component({
  selector: 'app-best-fsbo-websites',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './best-fsbo-websites.component.html',
  styleUrl: './best-fsbo-websites.component.scss'
})
export class BestFsboWebsitesComponent implements OnInit, OnDestroy {

  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  readonly canonicalUrl =
    'https://navstreet.com/best-fsbo-websites/';

  readonly pageTitle =
    'Best FSBO Websites in 2027: Compare Costs & Features';

  readonly description =
    'Compare the best FSBO websites in 2027, including NavStreet, Zillow, FSBO.com and Houzeo. Explore listing fees, marketing tools, purchase offers and MLS services.';

  readonly lastReviewed = 'December 6, 2026';

  // PLATFORM COMPARISON

  readonly platforms = [
    {
      name: 'NavStreet',

      price: '$49',

      pricing:
        'One-time listing fee. No NavStreet commission at closing. Optional $10 featured listing upgrade.',

      type:
        'Dedicated FSBO marketplace',

      businessFocus:
        'Built specifically to help homeowners advertise, market, negotiate and manage their property sales independently while allowing buyers to purchase directly from homeowners.',

      mls:
        'Not included. Dedicated independent FSBO marketplace.',

      marketing:
        'Integrated Marketing Toolkit with shareable property links, social media marketing captions, QR codes and optional featured property placement.',

      showings:
        'Integrated online showing management, including seller-controlled availability and direct showing requests from prospective buyers.',

      offers:
        'Receive multiple digitally signed purchase offers directly from buyers, review purchase terms, negotiate and manage counteroffers online where supported.',

      bestFor:
        'Homeowners seeking an affordable, comprehensive FSBO platform with integrated marketing, direct buyer communication, showing management and transaction tools without paying NavStreet a traditional listing commission.',

      featured: true
    },
    {
      name: 'Zillow',
      price: 'Free',
      pricing:
        'Free for 90 days. Sellers must manually extend their listing for an additional 90 days.',
      type: 'General real estate marketplace',
      businessFocus:
        'A general real estate marketplace featuring agent-listed properties, owner-listed homes, rentals and mortgage services. Zillow is not a dedicated FSBO marketplace. Direct owner listings are displayed separately from agent-listed properties.',
      mls:
        'No. Direct FSBO listings are not submitted to the Multiple Listing Service (MLS).',
      marketing:
        'Property advertising, photos and descriptions. FSBO properties appear in a separate listing category that buyers must select to view owner-listed homes.',
      showings:
        'Integrated showing management for direct FSBO listings has not been confirmed.',
      offers:
        'Integrated digitally signed purchase offers, negotiations and counteroffer management for direct FSBO listings have not been confirmed.',
      bestFor:
        'Homeowners seeking free property advertising who are comfortable independently managing showings, purchase offers, negotiations and the remaining transaction process. Listing verification may take up to 72 hours. Geographic restrictions may apply.',
      featured: false
    },
    {
      name: 'FSBO.com',
      price: '$0–$399',
      pricing:
        'Published Starter, Plus and MLS plans; confirm current pricing',
      type: 'FSBO advertising and MLS listing services',
      businessFocus:
        'A for sale by owner advertising platform offering multiple listing packages, including optional MLS exposure through participating real estate brokers.',
      mls:
        'Available with applicable MLS plans',
      marketing:
        'Property advertising and marketing features vary by selected package',
      showings:
        'Confirm availability by selected plan',
      offers:
        'Offer management capabilities vary by package and availability',
      bestFor:
        'Homeowners seeking independent property advertising or optional MLS listing packages',
      featured: false
    },
    {
      name: 'Houzeo',
      price: '$399+',
      pricing:
        'Additional fees may apply depending on plan and location; confirm current pricing',
      type: 'Flat-fee MLS listing platform',
      businessFocus:
        'Primarily focused on helping homeowners obtain MLS exposure through participating real estate brokers, rather than operating solely as an independent FSBO marketplace.',
      mls:
        'Included in applicable MLS plans',
      marketing:
        'MLS exposure and listing syndication',
      showings:
        'Online showing tools on applicable plans',
      offers:
        'Offer management on applicable plans',
      bestFor:
        'Homeowners prioritizing MLS exposure through a flat-fee brokerage arrangement',
      featured: false
    }
  ];

  // FREQUENTLY ASKED QUESTIONS

  readonly faqs = [
    {
      question:
        'What are the best FSBO websites in 2027?',
      answer:
        'The best FSBO website depends on your budget, selling goals and preferred selling process. NavStreet is a dedicated for sale by owner marketplace offering property advertising, marketing tools, showing management and direct purchase offers. Zillow is a general real estate marketplace that also accommodates owner listings. FSBO.com offers independent advertising and optional MLS packages, while Houzeo primarily focuses on flat-fee MLS services.'
    },
    {
      question:
        'Are there for sale by owner websites under $100?',
      answer:
        'Yes. NavStreet offers a one-time $49 property listing with integrated marketing and selling tools. Zillow offers free FSBO listings where available, and FSBO.com advertises introductory listing packages. Homeowners should compare the available features, listing duration, optional upgrades and additional costs before selecting a platform.'
    },
    {
      question:
        'Can buyers submit purchase offers directly to homeowners?',
      answer:
        'Yes. NavStreet allows buyers to submit digitally signed purchase offers directly to homeowners where the feature is available. Sellers can receive multiple purchase offers, review proposed terms and manage counteroffers through the platform.'
    },
    {
      question:
        'What is the difference between an FSBO website and a flat-fee MLS service?',
      answer:
        'A dedicated FSBO marketplace allows homeowners to advertise properties and connect directly with potential buyers. A flat-fee MLS service typically uses a licensed real estate broker to place a property in a Multiple Listing Service for an agreed fee. The two approaches provide different types of property exposure, services and transaction management capabilities.'
    },
    {
      question:
        'Do FSBO websites provide marketing tools?',
      answer:
        'Some do. NavStreet includes an integrated Marketing Toolkit designed to help homeowners promote their properties using shareable listing links, marketing captions and QR codes. Other platforms provide different marketing features depending on the selected listing package.'
    },
    {
      question:
        'Can I manage property showings online without a real estate agent?',
      answer:
        'Yes. NavStreet provides online showing management tools that allow homeowners to establish their availability and receive showing requests directly from interested buyers. Sellers can manage property showings through their seller dashboard.'
    },
    {
      question:
        'Does selling FSBO eliminate all selling costs?',
      answer:
        'No. Selling independently may reduce traditional listing agent commission expenses, but homeowners may still incur legal fees, title and settlement charges, taxes, marketing expenses and negotiated buyer-agent compensation. NavStreet charges a one-time $49 property listing fee rather than a traditional listing agent commission.'
    },
    {
      question:
        'Can I list my property on more than one FSBO website?',
      answer:
        'Generally, homeowners can advertise their properties on multiple websites, subject to the terms of each platform and any existing listing agreements. Sellers should maintain consistent property information, pricing and availability across all active listings.'
    },
    {
      question:
        'Is Zillow a dedicated for sale by owner website?',
      answer:
        'No. Zillow is a general real estate marketplace featuring properties listed by real estate agents and homeowners, along with rentals and other real estate services. Although Zillow accommodates direct owner listings, it is not exclusively focused on independent home sales. Direct FSBO listings have an initial 90-day listing period and require renewal to remain active.'
    },
    {
      question:
        'What are the limitations of listing a home for sale by owner on Zillow?',
      answer:
        'Zillow offers free direct FSBO property advertising where available. Listings remain active for 90 days and must be manually extended for another 90 days. Direct FSBO listings are not submitted to the MLS and appear separately from agent-listed properties in search results. Listing verification may take up to 72 hours, and geographic restrictions may apply. Homeowners should also confirm which showing, purchase offer and transaction management tools are available for direct FSBO listings.'
    },
    {
      question:
        'What is the difference between NavStreet and Houzeo?',
      answer:
        'NavStreet is a dedicated FSBO marketplace offering a one-time $49 property listing with integrated marketing, direct buyer communication, online showing management and purchase offer tools where available. Houzeo primarily provides flat-fee MLS listing services through participating real estate brokers. The platforms offer different approaches to selling a home independently.'
    },
    {
      question:
        'What should I look for in a dedicated FSBO website?',
      answer:
        'Homeowners should evaluate listing costs, listing duration, direct buyer communication, property marketing tools, showing management and the ability to receive and negotiate purchase offers. A dedicated FSBO platform should help homeowners manage more of the selling process independently rather than simply provide a place to advertise their property.'
    }
  ];

  // COMPONENT INITIALIZATION

  ngOnInit(): void {
    this.configureSeo();
    this.configureStructuredData();
  }

  // SMOOTH SCROLLING

  scrollToComparison(event?: Event): void {
    event?.preventDefault();

    const comparison =
      this.document.getElementById('comparison');

    if (comparison) {
      comparison.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  // SEO METADATA

  private configureSeo(): void {

    this.title.setTitle(this.pageTitle);

    this.meta.updateTag({
      name: 'description',
      content: this.description
    });

    this.meta.updateTag({
      name: 'robots',
      content: 'index, follow'
    });

    // OPEN GRAPH

    this.meta.updateTag({
      property: 'og:title',
      content: this.pageTitle
    });

    this.meta.updateTag({
      property: 'og:description',
      content: this.description
    });

    this.meta.updateTag({
      property: 'og:url',
      content: this.canonicalUrl
    });

    this.meta.updateTag({
      property: 'og:type',
      content: 'website'
    });

    this.meta.updateTag({
      property: 'og:site_name',
      content: 'NavStreet'
    });

    this.meta.updateTag({
      property: 'og:locale',
      content: 'en_US'
    });

    // TWITTER / X METADATA

    this.meta.updateTag({
      name: 'twitter:card',
      content: 'summary_large_image'
    });

    this.meta.updateTag({
      name: 'twitter:title',
      content: this.pageTitle
    });

    this.meta.updateTag({
      name: 'twitter:description',
      content: this.description
    });

    // CANONICAL URL

    let canonical =
      this.document.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]'
      );

    if (!canonical) {

      canonical =
        this.document.createElement('link');

      canonical.setAttribute(
        'rel',
        'canonical'
      );

      this.document.head.appendChild(canonical);
    }

    canonical.setAttribute(
      'href',
      this.canonicalUrl
    );
  }

  // STRUCTURED DATA

  private configureStructuredData(): void {

    const schema = {

      '@context': 'https://schema.org',

      '@graph': [

        // WEBPAGE SCHEMA

        {
          '@type': 'WebPage',

          '@id':
            `${this.canonicalUrl}#webpage`,

          url: this.canonicalUrl,

          name: this.pageTitle,

          description: this.description,

          datePublished: '2026-12-07',

          dateModified: '2026-12-07',

          inLanguage: 'en-US',

          publisher: {
            '@type': 'Organization',
            name: 'NavStreet',
            url: 'https://navstreet.com/'
          },

          breadcrumb: {
            '@id':
              `${this.canonicalUrl}#breadcrumb`
          }
        },

        // BREADCRUMB SCHEMA

        {
          '@type': 'BreadcrumbList',

          '@id':
            `${this.canonicalUrl}#breadcrumb`,

          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://navstreet.com/'
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Best FSBO Websites',
              item: this.canonicalUrl
            }
          ]
        },

        // FAQ SCHEMA

        {
          '@type': 'FAQPage',

          '@id':
            `${this.canonicalUrl}#faq`,

          mainEntity: this.faqs.map(faq => ({
            '@type': 'Question',

            name: faq.question,

            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer
            }
          }))
        }

      ]
    };

    const scriptId =
      'best-fsbo-websites-schema';

    this.document
      .getElementById(scriptId)
      ?.remove();

    const script =
      this.document.createElement('script');

    script.id = scriptId;

    script.type = 'application/ld+json';

    script.textContent =
      JSON.stringify(schema);

    this.document.head.appendChild(script);
  }

  // COMPONENT CLEANUP

  ngOnDestroy(): void {

    this.document
      .getElementById(
        'best-fsbo-websites-schema'
      )
      ?.remove();
  }

}