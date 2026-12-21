import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject
} from '@angular/core';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import {
  toSignal
} from '@angular/core/rxjs-interop';

import {
  EducationArticleCardComponent
} from '../../components/education-article-card/education-article-card.component';

import {
  EducationCategoryNavigationComponent
} from '../../components/education-category-navigation/education-category-navigation.component';

import {
  EducationContentService
} from '../../services/education-content.service';

import {
  effect
} from '@angular/core';

import {
  PageSeoService
} from '../../../../core/seo/page-seo.service';

@Component({
  selector:
    'app-education-article',

  standalone:
    true,

  imports: [
    RouterLink,
    EducationArticleCardComponent,
    EducationCategoryNavigationComponent
  ],

  templateUrl:
    './education-article.component.html',

  styleUrl:
    './education-article.component.scss',

  changeDetection:
    ChangeDetectionStrategy.OnPush
})
export class EducationArticleComponent {

  private readonly route =
    inject(ActivatedRoute);

  private readonly educationContentService =
    inject(EducationContentService);

  private readonly routeParameters =
    toSignal(
      this.route.paramMap,
      {
        initialValue:
          this.route.snapshot.paramMap
      }
    );

  private readonly pageSeo =
    inject(PageSeoService);

  constructor() {
    effect(() => {
      const article = this.article();
      const category = this.category();

      const categorySlug = this.categorySlug();
      const articleSlug = this.articleSlug();

      const canonicalUrl =
        `https://navstreet.com/education/${encodeURIComponent(categorySlug)}/${encodeURIComponent(articleSlug)}/`;

      const title = article
        ? `${article.title} | NavStreet`
        : 'Article unavailable | NavStreet';

      const description =
        article?.summary ??
        'This article is unavailable.';

      this.pageSeo.setPage({
        title,
        description,
        canonicalUrl,
        noIndex: !article,
        ogType: 'article',

        structuredData: article && category
          ? {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Article',
                '@id': `${canonicalUrl}#article`,
                headline: article.title,
                description: article.summary,
                url: canonicalUrl,
                mainEntityOfPage: {
                  '@type': 'WebPage',
                  '@id': canonicalUrl
                },
                author: {
                  '@type': 'Organization',
                  '@id': 'https://navstreet.com/#organization',
                  name: 'NavStreet',
                  url: 'https://navstreet.com/'
                },
                publisher: {
                  '@type': 'Organization',
                  '@id': 'https://navstreet.com/#organization',
                  name: 'NavStreet',
                  url: 'https://navstreet.com/'
                },
                articleSection: category.title,
                inLanguage: 'en-US'
              },
              {
                '@type': 'BreadcrumbList',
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
                    name: 'Education Center',
                    item: 'https://navstreet.com/education/'
                  },
                  {
                    '@type': 'ListItem',
                    position: 3,
                    name: category.title,
                    item: `https://navstreet.com/education/${encodeURIComponent(category.slug)}/`
                  },
                  {
                    '@type': 'ListItem',
                    position: 4,
                    name: article.title,
                    item: canonicalUrl
                  }
                ]
              }
            ]
          }
          : undefined
      });
    });
  }

  protected readonly categories =
    this.educationContentService
      .getCategories();

  protected readonly categorySlug =
    computed(
      () =>
        this.routeParameters().get(
          'categorySlug'
        ) ?? ''
    );

  protected readonly articleSlug =
    computed(
      () =>
        this.routeParameters().get(
          'articleSlug'
        ) ?? ''
    );

  protected readonly category =
    computed(
      () =>
        this.educationContentService
          .getCategoryBySlug(
            this.categorySlug()
          )
    );

  protected readonly article =
    computed(() => {
      const article =
        this.educationContentService
          .getArticleBySlug(
            this.articleSlug()
          );

      if (
        !article ||
        article.categorySlug !==
        this.categorySlug()
      ) {
        return null;
      }

      return article;
    });

  protected readonly relatedArticles =
    computed(() => {
      const article =
        this.article();

      if (!article) {
        return [];
      }

      return this.educationContentService
        .getRelatedArticles(article)
        .slice(0, 3);
    });

  protected printArticle(): void {
    window.print();
  }
}