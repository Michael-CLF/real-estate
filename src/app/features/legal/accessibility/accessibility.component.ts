import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageSeoService } from '../../../core/seo/page-seo.service';

@Component({
  selector: 'app-accessibility',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="accessibility" data-navstreet-sitemap="landing" aria-labelledby="accessibility-heading">
      <h1 id="accessibility-heading">Accessibility Statement</h1>
      <p>NavStreet aims to make its real estate marketplace accessible to people with disabilities.</p>
      <h2>Our commitment</h2>
      <p>We aim to support accessible navigation, readable content, keyboard interaction and compatibility with assistive technologies. Accessibility is an ongoing effort, and some features may present barriers.</p>
      <h2>Request assistance</h2>
      <p>If you encounter difficulty browsing properties, creating a listing, using a form or accessing other information, please <a routerLink="/contact/">contact NavStreet</a> to request assistance or an alternative way to access the information.</p>
      <h2>Report an accessibility issue</h2>
      <p>When reporting a problem, please include the page address, a description of the difficulty and, if relevant, the browser or assistive technology you use. Please do not include passwords or sensitive personal information.</p>
      <h2>Ongoing improvements</h2>
      <p>We welcome accessibility feedback to help identify barriers and guide future improvements.</p>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .accessibility { max-width: 850px; margin: 0 auto; padding: 3rem 1rem; color: #154360; line-height: 1.7; }
    h1 { font-size: clamp(2rem, 5vw, 3rem); line-height: 1.2; }
    h2 { font-size: 1.4rem; margin-top: 2rem; }
    a { color: inherit; text-decoration: underline; }
    a:focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }
  `]
})
export class AccessibilityComponent {
  constructor() {
    inject(PageSeoService).set(
      'Accessibility Statement | NavStreet',
      'Learn about NavStreet accessibility, request assistance and report barriers when using our real estate marketplace.'
    );
  }
}
