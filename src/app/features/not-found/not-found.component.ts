import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageSeoService } from '../../core/seo/page-seo.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `<main style="max-width: 720px; margin: 64px auto; padding: 24px">
    <h1>Page not found</h1>
    <p>The page you requested may have moved or is no longer available.</p>
    <p><a routerLink="/">Return to NavStreet</a> · <a routerLink="/homes/">Browse homes</a></p>
  </main>`
})
export class NotFoundComponent {
  constructor() {
    inject(PageSeoService).set('Page not found | NavStreet', 'The requested page is not available.', true);
  }
}
