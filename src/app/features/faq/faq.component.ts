import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal
} from '@angular/core';
import {
  RouterLink
} from '@angular/router';
import {
  inject as injectSeo
} from '@angular/core';

import {
  PageSeoService
} from '../../core/seo/page-seo.service';
import { navstreetSchema } from '../../core/seo/navstreet-schema';

type FaqCategory =
  | 'Getting started'
  | 'Costs and commissions'
  | 'Creating your listing'
  | 'Buyers and offers'
  | 'Contracts and closing'
  | 'Safety and support';

interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss',
  changeDetection:
    ChangeDetectionStrategy.OnPush
})
export class FaqComponent {
  protected readonly searchTerm = signal('');

  private readonly pageSeo =
    injectSeo(PageSeoService);

  constructor() {
    const title = 'For Sale by Owner FAQs | NavStreet';
    const description = 'Answers about NavStreet’s $49 FSBO listings, property marketing, online showing scheduling, direct purchase offers, counteroffers and closing.';
    this.pageSeo.setWithStructuredData(title, description, navstreetSchema('/faq/', title, description, { questions: this.faqItems }));
  }

  protected readonly faqItems:
    ReadonlyArray<FaqItem> = [
      {
        id: 'fsbo-definition',
        category: 'Getting started',
        question:
          'What does for sale by owner (FSBO) mean?',
        answer:
          'For sale by owner means the homeowner markets the property and manages the sale directly. On NavStreet, sellers create their listings and communicate with buyers. You can still hire qualified professionals for legal advice, inspections, financing and closing.'
      },
      {
        id: 'sell-without-agent',
        category: 'Getting started',
        question:
          'Can I sell my home for sale by owner without a listing agent?',
        answer:
          'Yes. Homeowners are generally allowed to sell their own property. NavStreet is designed to make that process less intimidating by guiding you through creating a professional listing, presenting your property, communicating with interested buyers and preparing for the major steps between listing and closing. You remain in control and can still hire an attorney, title company, inspector, appraiser or other professional whenever you need specialized assistance.'
      },
      {
        id: 'navstreet-purpose',
        category: 'Getting started',
        question:
          'What does NavStreet do for a home seller?',
        answer:
          'NavStreet provides a complete for-sale-by-owner marketplace where homeowners can create and publish property listings, use the included Marketing Toolkit, receive buyer inquiries, manage showing requests, review purchase offers and accept, decline or counter offers through their seller dashboard. The standard listing fee is a one-time $49 payment.'
      },
      {
        id: 'marketplace-availability',
        category: 'Getting started',
        question:
          'What states is NavStreet available in?',
        answer:
          'NavStreet operates its for-sale-by-owner property marketplace across 46 states. Hawaii, Massachusetts, New Jersey and New York are planned for future availability. Buyers and sellers can explore available state marketplaces directly from the NavStreet homepage.'
      },
      {
        id: 'experience-required',
        category: 'Getting started',
        question:
          'Do I need real estate experience to use NavStreet?',
        answer:
          'No. NavStreet is designed for homeowners, not just real estate professionals. The guided listing process breaks property listing creation into understandable steps. Educational resources, mortgage calculators and transaction-management tools help buyers and sellers make informed decisions. You should still obtain qualified professional advice when needed.'
      },
      {
        id: 'professional-help',
        category: 'Getting started',
        question:
          'Does selling on my own mean I must do everything alone?',
        answer:
          'No. Selling without a traditional listing agent does not mean completing every part of the transaction without help. You can hire individual professionals for the services you need, including a real estate attorney, title or escrow company, photographer, inspector, appraiser, surveyor or contractor. This lets you remain in control while purchasing specialized help where it provides value.'
      },
      {
        id: 'navstreet-fee',
        category: 'Costs and commissions',
        question:
          'How much does a for-sale-by-owner listing cost on NavStreet?',
        answer:
          'The standard NavStreet property listing costs a one-time $49 fee. This includes marketplace exposure, listing management, the Marketing Toolkit, buyer communication, showing management and purchase offer tools where supported. An optional Featured Listing upgrade costs an additional $10. Legal, title, inspection, repair, recording and other transaction expenses are separate.'
      },
      {
        id: 'save-money',
        category: 'Costs and commissions',
        question:
          'How can NavStreet help me save money?',
        answer:
          'Traditional listing arrangements commonly compensate a brokerage using a percentage of the sale price. NavStreet instead charges a flat listing fee for access to its marketplace and guided listing tools. Your actual savings depend on whether you hire other professionals, work with a buyer who has an agent, offer buyer-side compensation or have another brokerage agreement.'
      },
      {
        id: 'open-listing',
        category: 'Costs and commissions',
        question:
          'If I have an open listing and find the buyer myself, do I owe an agent a commission?',
        answer:
          'Under a true open listing, a commission is generally earned by the broker who successfully produces the buyer. If you independently find the buyer and complete the sale without a broker being the procuring cause, a listing commission may not be owed. However, the title of an agreement does not control by itself. Its exact language, any protection period, the source of the buyer, prior broker involvement and state law can affect the result. Review your signed agreement and obtain legal advice before concluding that no commission is due.'
      },
      {
        id: 'existing-agent-agreement',
        category: 'Costs and commissions',
        question:
          'Can I use NavStreet if I already signed an agreement with an agent?',
        answer:
          'Possibly, but you must first review that agreement. An exclusive-right-to-sell agreement may require payment even when the owner finds the buyer. An exclusive-agency or open-listing agreement may operate differently. NavStreet does not cancel or override an existing brokerage contract. Ask the broker or a qualified real estate attorney to explain your obligations before advertising or accepting an offer independently.'
      },
      {
        id: 'buyer-agent',
        category: 'Costs and commissions',
        question:
          'Can a buyer with an agent purchase my for-sale-by-owner home?',
        answer:
          'You can still consider an offer from a represented buyer. Any request for you to pay buyer-broker compensation should be clearly presented and evaluated as part of the offer. Compensation is negotiable; you may accept it, reject it or negotiate different terms. Make sure all compensation obligations are documented in writing and reviewed before you sign.'
      },
      {
        id: 'mls',
        category: 'Costs and commissions',
        question:
          'Does a NavStreet listing automatically place my home in the MLS?',
        answer:
          'No. Publishing on the NavStreet marketplace does not automatically mean that your property has been entered into a local Multiple Listing Service. MLS access generally requires a participating brokerage or a separate flat-fee MLS service. Do not advertise your property as MLS-listed unless it has actually been entered into the applicable MLS.'
      },
      {
        id: 'listing-content',
        category: 'Creating your listing',
        question:
          'What do I need to create a for-sale-by-owner listing?',
        answer:
          'You should be prepared to provide the property address, property type, bedroom and bathroom counts, square footage, year built, lot information, asking price, ownership details, a clear description and accurate photographs. Depending on the property and your state, you may also need association information, required disclosure forms and information about known material defects.'
      },
      {
        id: 'pricing',
        category: 'Creating your listing',
        question:
          'How should I determine my asking price?',
        answer:
          'Review recent comparable sales, current competing listings, property condition, improvements and local market activity. An asking price should be supported by the market rather than only by the amount you want to receive. If you are uncertain, consider ordering an appraisal or paying a qualified local professional for a pricing analysis without purchasing full-service representation.'
      },
      {
        id: 'disclosures',
        category: 'Creating your listing',
        question:
          'What disclosures do I need when selling my home for sale by owner?',
        answer:
          'Selling without a traditional agent does not eliminate federal, state or local disclosure obligations. Required forms and deadlines vary by location and property type. Known defects and other material facts may need to be disclosed even when they are not obvious. Consult a qualified real estate attorney or the appropriate state agency if you are unsure what must be disclosed.'
      },
      {
        id: 'edit-listing',
        category: 'Creating your listing',
        question:
          'Can I update my listing after it is published?',
        answer:
          'Yes. NavStreet allows sellers to manage editable listing information, including the price, description and photographs. Certain core property facts may be protected after publication to preserve listing accuracy. If a protected fact is incorrect, contact NavStreet support so the correction can be reviewed.'
      },
      {
        id: 'featured-listing',
        category: 'Creating your listing',
        question:
          'What is a Featured Listing?',
        answer:
          'A Featured Listing is an optional promotional upgrade that gives an eligible property more prominent exposure within NavStreet. Featured placement can improve visibility, but it does not guarantee inquiries, offers, a particular sale price or a completed transaction.'
      },
      {
        id: 'buyer-contact',
        category: 'Buyers and offers',
        question:
          'How do interested buyers contact me?',
        answer:
          'Buyers can contact homeowners directly from a NavStreet property listing using the property-specific messaging tools. Sellers can review inquiries and respond to interested buyers. Buyers can also request showings and submit formal purchase offers from eligible property listings.'
      },
      {
        id: 'direct-purchase-offers',
        category: 'Buyers and offers',
        question:
          'Can buyers submit purchase offers directly to homeowners on NavStreet?',
        answer:
          'Yes. Buyers can open an eligible property listing, select Make an Offer, complete the required identity verification, prepare the applicable purchase offer form and submit their offer directly to the homeowner. The seller can review the offer and accept, decline or create a counteroffer through their NavStreet dashboard.'
      },
      {
        id: 'online-negotiations',
        category: 'Buyers and offers',
        question:
          'Can buyers and sellers negotiate purchase offers online?',
        answer:
          'Yes. NavStreet allows sellers to review purchase offers, accept or decline proposed terms, and create counteroffers. Buyers and sellers can manage the offer and counteroffer process online while maintaining direct control over their negotiations and obtaining independent professional assistance when needed.'
      },
      {
        id: 'showings',
        category: 'Buyers and offers',
        question:
          'How should I handle property showings?',
        answer:
          'Buyers can request a preferred showing date and time directly from a NavStreet property listing. Sellers can confirm the request, decline it or propose an alternate time through their dashboard. Confirm the visitor’s identity when practical, secure valuables and personal documents, and never provide unrestricted property access to an unverified person.'
      },
      {
        id: 'offer-received',
        category: 'Buyers and offers',
        question:
          'What should I do when I receive an offer?',
        answer:
          'Sellers can review received purchase offers through their NavStreet dashboard and accept, decline or create a counteroffer online. Review the purchase price, financing, earnest money, inspection provisions, appraisal requirements, requested expenses, contingencies and proposed closing date. Consult a qualified real estate attorney if you need help understanding the legal or financial consequences of accepting an offer.'
      },
      {
        id: 'buyer-identity-verification',
        category: 'Buyers and offers',
        question:
          'Are buyers required to verify their identity before submitting an offer?',
        answer:
          'Yes. Buyers must complete the required identity verification before submitting a purchase offer through NavStreet. Identity verification does not establish mortgage qualification, proof of funds or the buyer’s ability to complete the purchase. Sellers should independently evaluate the buyer’s financial qualifications.'
      },
      {
        id: 'proof-of-funds',
        category: 'Buyers and offers',
        question:
          'How do I know whether a buyer can complete the purchase?',
        answer:
          'For a financed purchase, request a current lender preapproval or other appropriate financing evidence. For a cash purchase, request reasonable proof of available funds. These documents reduce uncertainty but do not guarantee closing. Independently verify unfamiliar lenders, financial institutions and contact information before relying on a document.'
      },
      {
        id: 'contract',
        category: 'Contracts and closing',
        question:
          'Does NavStreet provide state-specific purchase offer forms?',
        answer:
          'NavStreet provides state-specific purchase offer forms where supported, allowing buyers to prepare and submit proposed purchase terms directly to homeowners. Sellers can review and respond to these offers online. NavStreet is not a law firm and does not provide legal representation. Buyers and sellers should consult a qualified real estate attorney when they need assistance reviewing agreements or understanding their legal obligations.'
      },
      {
        id: 'earnest-money',
        category: 'Contracts and closing',
        question:
          'Should I personally hold the buyer’s earnest money?',
        answer:
          'Usually, using a properly authorized neutral holder is safer. Depending on state law and the contract, earnest money may be held by a closing attorney, title company, escrow company or licensed brokerage. Do not place transaction funds in a personal account without first confirming that doing so is lawful and consistent with the contract.'
      },
      {
        id: 'inspection-appraisal',
        category: 'Contracts and closing',
        question:
          'What happens during inspection and appraisal?',
        answer:
          'A buyer may inspect the property and request repairs, credits or other changes if the contract permits. A lender may also require an appraisal to evaluate the property’s value. Neither process automatically changes the contract. The parties must follow the deadlines and remedies contained in their signed agreement.'
      },
      {
        id: 'closing-professional',
        category: 'Contracts and closing',
        question:
          'Who handles the closing?',
        answer:
          'The closing may be handled by a real estate attorney, title company, escrow company or another authorized settlement professional, depending on state law and local practice. That professional coordinates documents, title work, loan funds, payoff information, recording and distribution of sale proceeds. Select the closing professional early enough to avoid unnecessary delays.'
      },
      {
        id: 'mortgage-payoff',
        category: 'Contracts and closing',
        question:
          'What happens to my current mortgage when I sell?',
        answer:
          'Your mortgage and other liens generally must be paid or otherwise resolved as part of closing. The settlement professional obtains payoff information and accounts for those obligations before distributing the remaining proceeds. Do not estimate your net proceeds using only the sale price and your approximate loan balance.'
      },
      {
        id: 'security',
        category: 'Safety and support',
        question:
          'How can I protect myself from real estate fraud?',
        answer:
          'Be suspicious of unexpected payment instructions, urgent wire requests, altered email addresses and anyone asking you to bypass normal closing procedures. Confirm wiring instructions through a trusted telephone number obtained independently. Never send money solely because of an email or text message, and do not provide passwords or one-time security codes to another person.'
      },
      {
        id: 'navstreet-guarantee',
        category: 'Safety and support',
        question:
          'Does NavStreet guarantee that my home will sell?',
        answer:
          'No marketplace, broker or advertising service can guarantee a sale, price or closing date. Results depend on pricing, condition, location, market demand, presentation, buyer qualification and contract terms. NavStreet gives you a more organized way to reach buyers and manage the process while keeping you in control.'
      },
      {
        id: 'navstreet-broker',
        category: 'Safety and support',
        question:
          'Is NavStreet my real estate broker, attorney or closing company?',
        answer:
          'No. Unless a specific service expressly states otherwise in a separate written agreement, NavStreet provides technology, marketplace access and educational information. It does not act as your real estate broker, attorney, lender, appraiser, inspector, title insurer or escrow agent.'
      },
      {
        id: 'support',
        category: 'Safety and support',
        question:
          'What if I need help using the platform?',
        answer:
          'Contact NavStreet support if you experience a technical problem, cannot access your listing or need help understanding how a platform feature works. For legal, tax, title, lending, property-condition or contract advice, contact a professional qualified to advise you in the state where the property is located.'
      }
    ];

  protected readonly categories:
    ReadonlyArray<FaqCategory> = [
      'Getting started',
      'Costs and commissions',
      'Creating your listing',
      'Buyers and offers',
      'Contracts and closing',
      'Safety and support'
    ];

  protected readonly filteredFaqItems = computed(() => {
    const searchTerm =
      this.searchTerm().trim().toLowerCase();

    if (!searchTerm) {
      return this.faqItems;
    }

    return this.faqItems.filter(item =>
      [
        item.category,
        item.question,
        item.answer
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm)
    );
  });

  protected updateSearchTerm(event: Event): void {
    const input =
      event.target as HTMLInputElement;

    this.searchTerm.set(input.value);
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
  }

  protected getFaqItemsByCategory(
    category: FaqCategory
  ): ReadonlyArray<FaqItem> {
    return this.filteredFaqItems().filter(
      item => item.category === category
    );
  }
}