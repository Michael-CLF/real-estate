
import {
  Component,
  OnInit,
  OnDestroy,
  DestroyRef,
  inject,
  signal
} from '@angular/core';

import {
  CommonModule,
  DOCUMENT
} from '@angular/common';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  DomSanitizer,
  Meta,
  SafeHtml
} from '@angular/platform-browser';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import articleDefaults from '../../utils/article-defaults.json';
import { scopeArticleCss } from '../../utils/article-css';

import {
  BlogService
} from '../../services/blog.service';

import {
  BlogArticle
} from '../../models/blog-article.model';

import {
  PageSeoService
} from '../../../../core/seo/page-seo.service';

@Component({
  selector: 'app-blog-article',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './blog-article.component.html',
  styleUrl: './blog-article.component.scss'
})
export class BlogArticleComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly blogService = inject(BlogService);
  private readonly seo = inject(PageSeoService);
  private readonly meta = inject(Meta);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly document = inject(DOCUMENT);

  readonly article = signal<BlogArticle | null>(null);
  readonly articleHtml = signal<SafeHtml>('');
  private readonly destroyRef = inject(DestroyRef);
  private articleStyle: HTMLStyleElement | null = null;
  private loadVersion = 0;
  readonly loading = signal(true);
  readonly error = signal('');
  readonly notFound = signal(false);

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const slug = params.get('slug');

      if (!slug) {
        this.notFound.set(true);
        this.loading.set(false);
        return;
      }

      void this.loadArticle(slug, this.route.snapshot.data['prerenderArticle'] as BlogArticle | null);
    });
  }

  private async loadArticle(slug: string, prerenderArticle: BlogArticle | null): Promise<void> {
    const version = ++this.loadVersion;
    this.loading.set(true);
    this.error.set('');
    this.notFound.set(false);
    this.article.set(null);
    this.articleHtml.set('');
    this.removeArticleCss();
    this.removeArticleDates();

    try {
      const article =
        prerenderArticle?.slug === slug
          ? prerenderArticle
          : await this.blogService.getPublishedArticle(slug);

      if (version !== this.loadVersion) return;

      if (!article) {
        this.notFound.set(true);

        this.seo.set(
          'Article Not Found | NavStreet',
          'The requested NavStreet blog article could not be found.',
          true
        );

        this.removeArticleSchema();
        return;
      }

      this.article.set(article);
      let css = '';
      try { css = scopeArticleCss(article.customCss ?? ''); }
      catch (error) { console.warn('Ignoring invalid article CSS:', error); }
      this.articleStyle = this.document.getElementById('navstreet-blog-public-css') as HTMLStyleElement | null
        ?? this.document.createElement('style');
      this.articleStyle.id = 'navstreet-blog-public-css';
      this.articleStyle.textContent = articleDefaults.css + '\n' + css;
      if (!this.articleStyle.parentNode) this.document.head.appendChild(this.articleStyle);

      // Angular sanitizes HTML when bound with [innerHTML].
      // Do not bypass security for administrator-authored content.
      this.articleHtml.set(
        this.sanitizer.sanitize(1, article.contentHtml) ?? ''
      );

      if (slug === 'how-to-sell-an-inherited-property') {
        this.removeArticleSchema();
        const url = `https://navstreet.com/blog/${slug}/`;
        this.seo.setPage({
          title: article.seoTitle || `${article.title} | NavStreet`,
          description: article.metaDescription || article.summary,
          canonicalUrl: url,
          ogType: 'article',
          imageUrl: article.featuredImageUrl || undefined,
          imageAlt: article.featuredImageAlt || article.title,
          structuredData: {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: article.title,
            description: article.metaDescription || article.summary,
            url,
            mainEntityOfPage: { '@type': 'WebPage', '@id': url },
            image: article.featuredImageUrl || undefined,
            datePublished: article.publishedAt?.toISOString(),
            dateModified: (article.updatedAt ?? article.publishedAt)?.toISOString(),
            author: { '@type': 'Person', name: article.authorName || 'NavStreet' },
            publisher: { '@type': 'Organization', name: 'NavStreet', url: 'https://navstreet.com' }
          }
        });
        if (article.publishedAt) this.meta.updateTag({ property: 'article:published_time', content: article.publishedAt.toISOString() });
        const modified = article.updatedAt ?? article.publishedAt;
        if (modified) this.meta.updateTag({ property: 'article:modified_time', content: modified.toISOString() });
      } else {
        this.seo.set(
          article.seoTitle || `${article.title} | NavStreet`,
          article.metaDescription || article.summary
        );
        this.updateArticleSchema(article);
      }

    } catch (error) {
      if (version !== this.loadVersion) return;
      this.removeArticleCss();
      console.error('Unable to load blog article:', error);

      this.error.set(
        'This article is temporarily unavailable. Please try again later.'
      );

      this.seo.set(
        'Blog Article Unavailable | NavStreet',
        'The requested NavStreet article is temporarily unavailable.',
        true
      );

      this.removeArticleSchema();
    } finally {
      if (version === this.loadVersion) this.loading.set(false);
    }
  }

  private removeArticleCss(): void {
    this.articleStyle?.remove();
    this.articleStyle = null;
  }

  private removeArticleDates(): void {
    this.meta.removeTag('property="article:published_time"');
    this.meta.removeTag('property="article:modified_time"');
  }

  ngOnDestroy(): void {
    this.removeArticleDates();
    ++this.loadVersion;
    this.removeArticleCss();
    this.removeArticleSchema();
  }

  formatDate(date: Date | null): string {
    if (!date) {
      return '';
    }

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC'
    }).format(date);
  }

  private updateArticleSchema(article: BlogArticle): void {
    this.removeArticleSchema();

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.metaDescription || article.summary,
      image: article.featuredImageUrl || undefined,
      datePublished: article.publishedAt?.toISOString(),
      dateModified: article.updatedAt?.toISOString(),
      author: {
        '@type': 'Organization',
        name: article.authorName || 'NavStreet'
      },
      publisher: {
        '@type': 'Organization',
        name: 'NavStreet',
        url: 'https://navstreet.com'
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `https://navstreet.com/blog/${article.slug}`
      }
    };

    const script = this.document.createElement('script');
    script.id = 'navstreet-blog-article-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');

    this.document.head.appendChild(script);
  }

  private removeArticleSchema(): void {
    this.document
      .getElementById('navstreet-blog-article-schema')
      ?.remove();
  }
}
