import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageSeoService } from '../../../../core/seo/page-seo.service';

@Component({
  selector: 'app-find-homes-by-owner',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './find-homes-by-owner.component.html',
  styleUrl: './find-homes-by-owner.component.scss'
})
export class FindHomesByOwnerComponent implements OnInit {

  private readonly seo = inject(PageSeoService);

  ngOnInit(): void {

    const pageTitle =
      'Homes for Sale by Owner | Buy Directly From Sellers | NavStreet';

    const description =
      'Find homes for sale by owner on NavStreet. Search FSBO properties, contact homeowners, request showings and submit purchase offers directly to sellers online where available.';

    const pageUrl =
      'https://navstreet.com/homes-for-sale-by-owner/';

    this.seo.setPage({ title: pageTitle, description, canonicalUrl: pageUrl });
  }
}
