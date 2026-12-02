import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';

@Component({
  selector: 'app-find-homes-by-owner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './find-homes-by-owner.component.html',
  styleUrl: './find-homes-by-owner.component.scss'
})
export class FindHomesByOwnerComponent implements OnInit {

  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  ngOnInit(): void {

    const pageTitle =
      'Homes for Sale by Owner | Buy Directly From Sellers | NavStreet';

    const description =
      'Find homes for sale by owner on NavStreet. Search FSBO properties, contact homeowners, request showings and submit purchase offers directly to sellers online where available.';

    const pageUrl =
      'https://navstreet.com/homes-for-sale-by-owner/';

    this.title.setTitle(pageTitle);

    this.meta.updateTag({
      name: 'description',
      content: description
    });

    this.meta.updateTag({
      name: 'robots',
      content: 'index, follow'
    });

    this.meta.updateTag({
      property: 'og:title',
      content: pageTitle
    });

    this.meta.updateTag({
      property: 'og:description',
      content: description
    });

    this.meta.updateTag({
      property: 'og:url',
      content: pageUrl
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
      name: 'twitter:card',
      content: 'summary'
    });

    this.meta.updateTag({
      name: 'twitter:title',
      content: pageTitle
    });

    this.meta.updateTag({
      name: 'twitter:description',
      content: description
    });
  }
}