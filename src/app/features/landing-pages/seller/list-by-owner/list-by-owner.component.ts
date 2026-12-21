
import {
  ChangeDetectionStrategy,
  Component,
  inject
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageSeoService } from '../../../../core/seo/page-seo.service';
import { navstreetSchema } from '../../../../core/seo/navstreet-schema';

@Component({
  selector: 'app-list-by-owner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './list-by-owner.component.html',
  styleUrl: './list-by-owner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListByOwnerComponent {
  private readonly pageSeo = inject(PageSeoService);

  constructor() {
    this.pageSeo.setPage({
      title: 'List Your House for Sale by Owner Online for $49 | NavStreet',
      description:
        'List your house for sale by owner online for $49. Learn how to create your NavStreet listing, market your property, arrange showings and connect directly with buyers.',
      canonicalUrl:
        'https://navstreet.com/list-house-for-sale-by-owner/',
      imageUrl:
        'https://navstreet.com/assets/images/navstreet-social.png',
      imageAlt:
        'NavStreet - List your house for sale by owner online for $49',
      structuredData: navstreetSchema('/list-house-for-sale-by-owner/',
        'List Your House for Sale by Owner Online for $49 | NavStreet',
        'List your house for sale by owner online for $49. Learn how to create your NavStreet listing, market your property, arrange showings and connect directly with buyers.',
        { service: true })
    });
  }

  readonly faqs = [
    {
      question: 'How much does it cost to list my home on NavStreet?',
      answer: 'The standard property listing costs $49. Optional enhancements, if selected, may cost extra.',
    },
    {
      question: 'Do I need a real estate agent to list my property?',
      answer: 'No. NavStreet is designed to help homeowners advertise their property for sale by owner. You remain responsible for your sale and any professional services you choose to use.',
    },
    {
      question: 'Can buyers contact me directly?',
      answer: 'NavStreet supports buyer inquiries and showing requests, giving you tools to communicate with interested buyers.',
    },
    {
      question: 'Does the $49 listing include MLS placement?',
      answer: 'No. NavStreet is an independent property advertising platform; a NavStreet listing is not an MLS listing.',
    },
    {
      question: 'Will I still have closing costs or other selling expenses?',
      answer: 'Possibly. Closing costs, professional fees, negotiated buyer-agent compensation, and other expenses depend on your transaction and location.',
    },
  ] as const;
}
