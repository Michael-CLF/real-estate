
import { Injectable, PLATFORM_ID, TransferState, inject, makeStateKey } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { environment } from '../../../../environments/environment';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  where,
  Timestamp
} from 'firebase/firestore';

import {
  httpsCallable
} from 'firebase/functions';

import {
  firestore,
  functions
} from '../../../core/infrastructure/firebase/firebase';

import {
  BlogArticle,
  BlogArticleInput,
  BlogArticleStatus
} from '../models/blog-article.model';

interface BlogArticleResponse {
  id: string;
  slug: string;
  title: string;
  summary: string;
  contentHtml: string;
  customCss?: string;
  seoTitle: string;
  metaDescription: string;
  featuredImageUrl: string;
  featuredImagePath: string;
  featuredImageAlt: string;
  authorName: string;
  status: BlogArticleStatus;
  createdAt: unknown;
  updatedAt: unknown;
  publishedAt: unknown;
}

interface AdminArticlesResponse {
  articles: BlogArticleResponse[];
}

interface BlogOperationResponse {
  success: boolean;
  slug: string;
}

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly transferState = inject(TransferState);
  private readonly collectionName = 'blogArticles';

  private articlesCollection() {
    return collection(firestore, this.collectionName);
  }

  private toDate(value: unknown): Date | null {
    if (value instanceof Timestamp) {
      return value.toDate();
    }

    if (value instanceof Date) {
      return value;
    }

    if (typeof value === 'string') {
      const date = new Date(value);

      return Number.isNaN(date.getTime())
        ? null
        : date;
    }

    if (
      value &&
      typeof value === 'object' &&
      'seconds' in value &&
      typeof value.seconds === 'number'
    ) {
      return new Date(value.seconds * 1000);
    }

    return null;
  }

  private mapArticle(
    id: string,
    data: Record<string, unknown>
  ): BlogArticle {
    return {
      id,
      slug: String(data['slug'] ?? ''),
      title: String(data['title'] ?? ''),
      summary: String(data['summary'] ?? ''),
      contentHtml: String(data['contentHtml'] ?? ''),
      customCss: String(data['customCss'] ?? ''),
      seoTitle: String(data['seoTitle'] ?? ''),
      metaDescription: String(data['metaDescription'] ?? ''),
      featuredImageUrl: String(data['featuredImageUrl'] ?? ''),
      featuredImagePath: String(data['featuredImagePath'] ?? ''),
      featuredImageAlt: String(data['featuredImageAlt'] ?? ''),
      authorName: String(data['authorName'] ?? ''),
      status: data['status'] === 'published'
        ? 'published'
        : 'draft',
      createdAt: this.toDate(data['createdAt']),
      updatedAt: this.toDate(data['updatedAt']),
      publishedAt: this.toDate(data['publishedAt'])
    };
  }

  /*
   * PUBLIC: Published blog articles
   */
  async getPublishedArticles(): Promise<BlogArticle[]> {
    const articlesQuery = query(
      this.articlesCollection(),
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc')
    );

    const snapshot = await getDocs(articlesQuery);

    return snapshot.docs.map(article =>
      this.mapArticle(article.id, article.data())
    );
  }

  /*
   * PUBLIC: Individual published article
   */
  async getPublishedArticle(
    slug: string
  ): Promise<BlogArticle | null> {
    const articleRef = doc(
      firestore,
      this.collectionName,
      slug
    );

    const snapshot = await getDoc(articleRef);

    if (!snapshot.exists()) {
      return null;
    }

    const article = this.mapArticle(
      snapshot.id,
      snapshot.data()
    );

    return article.status === 'published'
      ? article
      : null;
  }

  /** Discover only publicly readable published documents during the build. */
  async getPublishedPrerenderSlugs(): Promise<string[]> {
    const project = encodeURIComponent(environment.firebase.projectId);
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents:runQuery`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ structuredQuery: {
          from: [{ collectionId: this.collectionName }],
          where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'published' } } },
          select: { fields: [{ fieldPath: 'slug' }] }
        } }),
        signal: AbortSignal.timeout(30000)
      }
    );
    if (!response.ok) throw new Error(`Blog route discovery failed: HTTP ${response.status}`);
    const rows = await response.json() as Array<{ document?: { name: string; fields?: { slug?: { stringValue?: string } } } }>;
    const slugs = new Set<string>();
    for (const row of rows) {
      if (!row.document) continue;
      const slug = row.document.fields?.slug?.stringValue;
      if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || row.document.name.split('/').pop() !== slug || slugs.has(slug)) {
        throw new Error('Invalid or duplicate published blog slug during route discovery.');
      }
      slugs.add(slug);
    }
    return [...slugs].sort();
  }

  /** Resolve published articles before route activation, including hydration. */
  async resolvePrerenderArticle(slug: string): Promise<BlogArticle | null> {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
    const key = makeStateKey<Record<string, unknown> | null>(`navstreet-blog:${slug}`);
    if (this.transferState.hasKey(key)) {
      const data = this.transferState.get(key, null);
      this.transferState.remove(key);
      return data ? this.mapArticle(slug, data) : null;
    }
    if (!isPlatformServer(this.platformId)) return null;

    // Public Firestore REST read: no browser SDK session, Admin SDK, or secret.
    const project = encodeURIComponent(environment.firebase.projectId);
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/blogArticles/${encodeURIComponent(slug)}`,
      { signal: AbortSignal.timeout(20000) }
    );
    if (!response.ok) {
      throw new Error(`Blog prerender read failed: HTTP ${response.status}`);
    }
    const document = await response.json() as {
      fields?: Record<string, { stringValue?: string; timestampValue?: string }>;
    };
    const data: Record<string, unknown> = {};
    for (const [name, field] of Object.entries(document.fields ?? {})) {
      data[name] = field.stringValue ?? field.timestampValue ?? null;
    }
    const article = this.mapArticle(slug, data);
    if (article.status !== 'published' || article.slug !== slug || !article.title || !article.contentHtml) {
      throw new Error(`Invalid or unpublished prerender article: ${slug}`);
    }
    // Transfer only the public model, with explicit JSON-safe dates.
    this.transferState.set(key, {
      ...article,
      createdAt: article.createdAt?.toISOString() ?? null,
      updatedAt: article.updatedAt?.toISOString() ?? null,
      publishedAt: article.publishedAt?.toISOString() ?? null
    });
    return article;
  }

  /*
   * ADMIN: Retrieve all articles, including drafts.
   * Uses a secured Firebase callable function.
   */
  async getAdminArticles(): Promise<BlogArticle[]> {
    const callable = httpsCallable<
      Record<string, never>,
      AdminArticlesResponse
    >(
      functions,
      'getBlogAdminArticles'
    );

    const result = await callable({});

    return result.data.articles.map(article =>
      this.mapArticle(
        article.id,
        article as unknown as Record<string, unknown>
      )
    );
  }

  /*
   * ADMIN: Create or update an unpublished draft.
   */
  async saveDraft(
    input: BlogArticleInput
  ): Promise<void> {
    const callable = httpsCallable<
      BlogArticleInput,
      BlogOperationResponse
    >(
      functions,
      'saveBlogDraft'
    );

    const result = await callable(input);

    if (!result.data.success) {
      throw new Error('Unable to save the blog draft.');
    }
  }

  /*
   * ADMIN: Publish an existing draft.
   */
  async publishArticle(
    slug: string
  ): Promise<void> {
    const callable = httpsCallable<
      { slug: string },
      BlogOperationResponse
    >(
      functions,
      'publishBlogArticle'
    );

    const result = await callable({ slug });

    if (!result.data.success) {
      throw new Error('Unable to publish the blog article.');
    }
  }
  
  /**
   * ADMIN: Update an existing published article.
   * Preserves its URL, publication date, and published status.
   */
  async updatePublishedArticle(
    input: BlogArticleInput
  ): Promise<void> {
    const callable = httpsCallable<
      BlogArticleInput,
      BlogOperationResponse
    >(
      functions,
      'updatePublishedBlogArticle'
    );

    const result = await callable(input);

    if (!result.data.success) {
      throw new Error(
        'Unable to update the published blog article.'
      );
    }
  }
}
