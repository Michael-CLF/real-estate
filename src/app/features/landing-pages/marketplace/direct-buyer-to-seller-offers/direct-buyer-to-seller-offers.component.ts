import {
  Component,
  inject,
  OnInit,
  OnDestroy
} from '@angular/core';

import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageSeoService } from '../../../../core/seo/page-seo.service';

@Component({
  selector: 'app-direct-buyer-to-seller-offers',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './direct-buyer-to-seller-offers.component.html',
  styleUrl: './direct-buyer-to-seller-offers.component.scss'
})
export class DirectBuyerToSellerOffersComponent
  implements OnInit, OnDestroy {

  private readonly seo = inject(PageSeoService);
  private readonly document = inject(DOCUMENT);

  readonly canonicalUrl =
    'https://navstreet.com/direct-buyer-to-seller-offers/';

  readonly pageTitle =
    'Direct Buyer-to-Seller Real Estate Offers | NavStreet';

  readonly description =
    'Make purchase offers directly to homeowners on NavStreet. Submit digitally signed offers, review purchase terms, manage counteroffers and schedule showings without a required real estate agent intermediary.';

  private readonly schemaId =
    'direct-buyer-to-seller-offers-schema';

  // BUYER WORKFLOW

  readonly buyerSteps = [
    {
      number: '01',
      title: 'Find a Property',
      description:
        'Browse homes listed for sale by owner on NavStreet and review property photographs, descriptions, asking prices and available property information.'
    },
    {
      number: '02',
      title: 'Schedule a Showing',
      description:
        'Request a property showing directly from the homeowner using NavStreet’s online showing management tools.'
    },
    {
      number: '03',
      title: 'Prepare a Purchase Offer',
      description:
        'Use the available online purchase-offer tools to communicate your proposed purchase price and applicable transaction terms.'
    },
    {
      number: '04',
      title: 'Sign and Submit Your Offer',
      description:
        'Submit a digitally signed purchase offer directly to the homeowner where online offer functionality is supported.'
    },
    {
      number: '05',
      title: 'Review the Seller’s Response',
      description:
        'Review the homeowner’s response and any proposed counteroffer. Continue negotiating directly through the available platform tools.'
    },
    {
      number: '06',
      title: 'Proceed Toward Closing',
      description:
        'Work with the appropriate legal, lending, title and settlement professionals to satisfy contract requirements and complete the transaction.'
    }
  ];

  // SELLER WORKFLOW

  readonly sellerSteps = [
    {
      number: '01',
      title: 'List Your Property',
      description:
        'Publish your property on NavStreet’s independent FSBO marketplace for a one-time $49 listing fee.'
    },
    {
      number: '02',
      title: 'Market Your Home',
      description:
        'Promote your property using the integrated Marketing Toolkit, including shareable listing links, QR codes and social media marketing captions.'
    },
    {
      number: '03',
      title: 'Manage Property Showings',
      description:
        'Establish your showing availability and manage showing requests directly from interested buyers.'
    },
    {
      number: '04',
      title: 'Receive Purchase Offers',
      description:
        'Receive digitally signed purchase offers directly from prospective buyers where online offer functionality is available.'
    },
    {
      number: '05',
      title: 'Review Multiple Offers',
      description:
        'Review proposed purchase prices and transaction terms through the available offer management tools.'
    },
    {
      number: '06',
      title: 'Manage Counteroffers',
      description:
        'Respond to proposed purchase terms and manage counteroffers directly with prospective buyers where supported.'
    }
  ];

  // FREQUENTLY ASKED QUESTIONS

  readonly faqs = [
    {
      question:
        'Can buyers make purchase offers directly to homeowners online?',
      answer:
        'Yes. NavStreet is an independent for sale by owner real estate marketplace that allows buyers to submit digitally signed purchase offers directly to homeowners where online offer functionality is available. A real estate agent is not required to act as an intermediary on the platform.'
    },
    {
      question:
        'Can homeowners submit counteroffers directly to buyers?',
      answer:
        'Yes. NavStreet provides counteroffer management tools where supported, allowing homeowners to respond to proposed purchase terms and negotiate directly with prospective buyers.'
    },
    {
      question:
        'Can homeowners receive multiple purchase offers?',
      answer:
        'Yes. NavStreet supports multiple purchase offers, allowing homeowners to review offers and consider the proposed purchase terms before deciding how to respond.'
    },
    {
      question:
        'What is the difference between a buyer inquiry and a purchase offer?',
      answer:
        'A buyer inquiry is generally a request for information about a property. A purchase offer communicates proposed terms for purchasing the property. NavStreet provides both direct buyer communication and online purchase-offer tools where supported.'
    },
    {
      question:
        'Can buyers digitally sign purchase offers?',
      answer:
        'NavStreet supports digitally signed purchase offers where the feature is available. The legal effect of a signed offer or agreement depends on its terms, applicable state law and other transaction requirements.'
    },
    {
      question:
        'Can buyers schedule property showings directly with homeowners?',
      answer:
        'Yes. NavStreet provides online showing management tools that allow homeowners to establish their availability and receive showing requests directly from prospective buyers.'
    },
    {
      question:
        'Does NavStreet require a real estate agent?',
      answer:
        'No. NavStreet is designed to facilitate direct communication and independent real estate transactions between buyers and homeowners. Buyers and sellers may still choose to work with real estate agents, attorneys or other qualified professionals.'
    },
    {
      question:
        'Does NavStreet require an MLS listing?',
      answer:
        'No. NavStreet operates an independent FSBO marketplace. Homeowners can advertise their properties directly on NavStreet without purchasing an MLS listing. MLS placement is not included in the standard NavStreet listing.'
    },
    {
      question:
        'How much does it cost to list a home on NavStreet?',
      answer:
        'NavStreet charges a one-time $49 property listing fee. The listing includes property advertising, integrated marketing tools, direct buyer communication, showing management and purchase-offer tools where supported. An optional $10 featured listing upgrade is available.'
    },
    {
      question:
        'Does NavStreet charge a commission when my home sells?',
      answer:
        'NavStreet does not charge a traditional listing commission at closing. Homeowners pay a one-time property listing fee. Other transaction expenses, including legal fees, settlement charges, taxes and negotiated agent compensation, may still apply.'
    },
    {
      question:
        'Is an online purchase offer automatically a binding real estate contract?',
      answer:
        'Not necessarily. Whether an offer or agreement is legally binding depends on its terms, acceptance, signatures, delivery, applicable state law and other requirements. Buyers and sellers should obtain appropriate professional guidance before entering into a real estate agreement.'
    },
    {
      question:
        'Does NavStreet handle the legal closing of a real estate transaction?',
      answer:
        'NavStreet provides property marketing, communication, showing management and offer management tools. Buyers and sellers remain responsible for arranging appropriate legal, financing, title, escrow and settlement services required to complete their transaction.'
    },
    {
      question:
        'Does NavStreet verify buyers before they submit purchase offers?',
      answer:
        'Yes. Buyers must establish an active NavStreet account and complete identity verification before creating a purchase offer. Identity verification does not constitute mortgage preapproval, proof of funds or a guarantee of financial qualifications.'
    },
    {
      question:
        'Can other users see my purchase offers and counteroffers?',
      answer:
        'Purchase offers and counteroffer details are not publicly displayed on property listings. Access to transaction details is restricted to authorized participants.'
    },
    {
      question:
        'Is NavStreet a property advertising website or an interactive real estate marketplace?',
      answer:
        'NavStreet is an independent for sale by owner real estate marketplace that combines property advertising, direct buyer and seller communication, online showing management, digitally signed purchase offers and counteroffer management.'
    },
    {
      question:
        'Does NavStreet provide state-specific real estate purchase offers?',
      answer:
        'NavStreet provides structured, state-specific purchase-offer forms for supported states. These forms guide buyers through applicable transaction information, including purchase price, financing, deposits, inspection conditions, contract deadlines and disclosures.'
    }
  ];

  // COMPONENT INITIALIZATION

  ngOnInit(): void {
    this.configureSeo();
    this.configureStructuredData();
  }

  // SMOOTH SCROLLING

  scrollToSection(
    sectionId: string,
    event?: Event
  ): void {

    const section =
      this.document.getElementById(sectionId);

    if (section) {
      event?.preventDefault();

      section.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  // SEO METADATA

  private configureSeo(): void {

    this.seo.setPage({
      title: this.pageTitle,
      description: this.description,
      canonicalUrl: this.canonicalUrl
    });
  }

  // STRUCTURED DATA

  private configureStructuredData(): void {

    const schema = {
      '@context': 'https://schema.org',

      '@graph': [
        {
          '@type': 'WebPage',

          '@id':
            `${this.canonicalUrl}#webpage`,

          url: this.canonicalUrl,

          name: this.pageTitle,

          description: this.description,

          inLanguage: 'en-US',

          isPartOf: { '@id': 'https://navstreet.com/#website' },

          publisher: {
            '@type': 'Organization',
            '@id': 'https://navstreet.com/#organization',
            name: 'NavStreet',
            url: 'https://navstreet.com/'
          },

          breadcrumb: {
            '@id':
              `${this.canonicalUrl}#breadcrumb`
          }
        },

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
              name: 'Direct Buyer-to-Seller Offers',
              item: this.canonicalUrl
            }
          ]
        },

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

    this.document
      .getElementById(this.schemaId)
      ?.remove();

    const script =
      this.document.createElement('script');

    script.id = this.schemaId;

    script.type = 'application/ld+json';

    script.textContent =
      JSON.stringify(schema);

    this.document.head.appendChild(script);
  }

  // COMPONENT CLEANUP

  ngOnDestroy(): void {

    this.document
      .getElementById(this.schemaId)
      ?.remove();
  }
}