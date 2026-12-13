import { httpsCallable } from 'firebase/functions';
import { functions } from '../../../../core/infrastructure/firebase/firebase';

import {
  Component,
  OnInit,
  inject,
  OnDestroy,
  signal,
  computed
} from '@angular/core';

import { CommonModule, DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  BlogArticle,
  BlogArticleInput
} from '../../../blog/models/blog-article.model';

import articleDefaults from '../../../blog/utils/article-defaults.json';
import { scopeArticleCss } from '../../../blog/utils/article-css';

import { BlogService } from '../../../blog/services/blog.service';
import { BlogImageUploadService } from '../../../blog/services/blog-image-upload.service';

import { PageSeoService } from '../../../../core/seo/page-seo.service';

@Component({
  selector: 'app-blog-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './blog-admin.component.html',
  styleUrl: './blog-admin.component.scss'
})
export class BlogAdminComponent implements OnInit, OnDestroy {
  private readonly blogService = inject(BlogService);
  private readonly imageUpload = inject(BlogImageUploadService);
  private readonly seo = inject(PageSeoService);
  private readonly document = inject(DOCUMENT);
  private previewStyleElement: HTMLStyleElement | null = null;

  readonly deploymentStatus = signal('Loading deployment status…');
  private deploymentTimer?: ReturnType<typeof setInterval>;
  readonly articles = signal<BlogArticle[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly uploadingImage = signal(false);
  readonly imageUploadProgress = signal(0);
  readonly publishing = signal(false);

  readonly error = signal('');
  readonly success = signal('');

  readonly editorOpen = signal(false);
  readonly previewOpen = signal(false);
  readonly editingSlug = signal<string | null>(null);
  readonly editingPublished = signal(false);
  readonly publishConfirmation = signal<string | null>(null);

  readonly publishedCount = computed(
    () => this.articles().filter(a => a.status === 'published').length
  );

  readonly draftCount = computed(
    () => this.articles().filter(a => a.status === 'draft').length
  );



  form: BlogArticleInput = this.emptyForm();

  ngOnInit(): void {
    this.seo.set(
      'Blog Administration | NavStreet',
      'Manage NavStreet blog articles.',
      true
    );

    void this.loadArticles();
    void this.refreshDeployment();
    this.deploymentTimer = setInterval(() => void this.refreshDeployment(), 15000);
  }

  private emptyForm(): BlogArticleInput {
    return {
      slug: '',
      title: '',
      summary: '',
      contentHtml: '',
      customCss: '',
      seoTitle: '',
      metaDescription: '',
      featuredImageUrl: '',
      featuredImagePath: '',
      featuredImageAlt: '',
      authorName: 'NavStreet'
    };
  }

  async loadArticles(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      const articles = await this.blogService.getAdminArticles();

      this.articles.set(
        [...articles].sort(
          (a, b) =>
            (b.updatedAt?.getTime() ?? 0) -
            (a.updatedAt?.getTime() ?? 0)
        )
      );
    } catch (error) {
      console.error('Unable to load blog articles:', error);
      this.error.set('Unable to load blog articles.');
    } finally {
      this.loading.set(false);
    }
  }

  createArticle(): void {
    this.form = this.emptyForm();
    this.editingSlug.set(null);
    this.editingPublished.set(false);
    this.editorOpen.set(true);
    this.removePreviewCss();
    this.previewOpen.set(false);
    this.publishConfirmation.set(null);
    this.error.set('');
    this.success.set('');
  }

  editArticle(article: BlogArticle): void {
    this.form = {
      slug: article.slug,
      title: article.title,
      summary: article.summary,
      contentHtml: article.contentHtml,
      customCss: article.customCss ?? '',
      seoTitle: article.seoTitle,
      metaDescription: article.metaDescription,
      featuredImageUrl: article.featuredImageUrl,
      featuredImagePath: article.featuredImagePath,
      featuredImageAlt: article.featuredImageAlt,
      authorName: article.authorName
    };

    this.editingSlug.set(article.slug);
    this.editingPublished.set(article.status === 'published');
    this.editorOpen.set(true);
    this.removePreviewCss();
    this.previewOpen.set(false);
    this.publishConfirmation.set(null);
    this.error.set('');
    this.success.set('');
  }

  generateSlug(): void {
    if (this.editingSlug()) {
      return;
    }

    this.form.slug = this.form.title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  updatePreviewCss(css: string): void {
    if (!this.previewOpen()) {
      return;
    }

    try {
      const scopedCss = scopeArticleCss(css ?? '');

      if (!this.previewStyleElement) {
        this.previewStyleElement =
          this.document.createElement('style');

        this.previewStyleElement.id =
          'navstreet-blog-admin-preview-css';

        this.document.head.appendChild(
          this.previewStyleElement
        );
      }

      this.previewStyleElement.textContent = articleDefaults.css + '\n' + scopedCss;
    } catch (error) {
      this.removePreviewCss();
      console.warn('Invalid article CSS:', error);
    }
  }

  private removePreviewCss(): void {
    this.previewStyleElement?.remove();
    this.previewStyleElement = null;
  }

  togglePreview(): void {
    const opening = !this.previewOpen();

    this.previewOpen.set(opening);

    if (opening) {
      this.updatePreviewCss(this.form.customCss ?? '');
    } else {
      this.removePreviewCss();
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.deploymentTimer);
    this.removePreviewCss();
  }

  insertFormatting(
    format: 'h2' | 'h3' | 'bold' | 'italic' | 'ul' | 'ol' | 'link'
  ): void {
    const textarea = this.document.getElementById(
      'article-content'
    ) as HTMLTextAreaElement | null;

    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = this.form.contentHtml.slice(start, end);

    let replacement = '';
    let cursorOffset = 0;

    switch (format) {
      case 'h2':
        replacement = `<h2>${selected || 'Heading'}</h2>`;
        cursorOffset = 4;
        break;
      case 'h3':
        replacement = `<h3>${selected || 'Heading'}</h3>`;
        cursorOffset = 4;
        break;
      case 'bold':
        replacement = `<strong>${selected || 'Bold text'}</strong>`;
        cursorOffset = 8;
        break;
      case 'italic':
        replacement = `<em>${selected || 'Italic text'}</em>`;
        cursorOffset = 4;
        break;
      case 'ul':
        replacement = `<ul><li>${selected || 'List item'}</li></ul>`;
        cursorOffset = 8;
        break;
      case 'ol':
        replacement = `<ol><li>${selected || 'List item'}</li></ol>`;
        cursorOffset = 8;
        break;
      case 'link':
        replacement = `<a href="https://example.com">${selected || 'Link text'}</a>`;
        cursorOffset = 30;
        break;
    }

    this.form.contentHtml =
      this.form.contentHtml.slice(0, start) +
      replacement +
      this.form.contentHtml.slice(end);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + cursorOffset,
        start + cursorOffset + (selected || '').length
      );
    });
  }


  closeEditor(): void {
    this.removePreviewCss();
    this.editorOpen.set(false);
    this.removePreviewCss();
    this.previewOpen.set(false);
    this.publishConfirmation.set(null);
    this.error.set('');
  }

  async onImageSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this.uploadingImage()) return;
    this.error.set('');
    this.success.set('');
    this.uploadingImage.set(true);
    this.imageUploadProgress.set(0);
    try {
      const uploaded = await this.imageUpload.upload(file, progress => {
        this.imageUploadProgress.set(progress);
      });
      this.form.featuredImageUrl = uploaded.url;
      this.form.featuredImagePath = uploaded.path;
      this.success.set('Featured image uploaded. Save the article to attach it.');
    } catch (error) {
      console.error('Blog image upload failed:', error);
      this.error.set(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      this.uploadingImage.set(false);
      input.value = '';
    }
  }
  async saveDraft(publish = false): Promise<void> {
    if (this.saving() || this.publishing()) return;
    if (publish && !this.editingPublished() && !this.document.defaultView?.confirm(`Publish "${this.form.title}"?`)) return;
    if (this.uploadingImage()) {
      this.error.set('Wait until the image finishes uploading.');
      return;
    }

    this.error.set('');
    this.success.set('');

    if (!this.form.title.trim()) {
      this.error.set('Article title is required.');
      return;
    }

    if (!this.form.slug.trim()) {
      this.error.set('Article URL slug is required.');
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(this.form.slug)) {
      this.error.set(
        'The URL slug must contain lowercase letters, numbers, and hyphens only.'
      );
      return;
    }

    if (!this.form.contentHtml.trim()) {
      this.error.set('Article content is required.');
      return;
    }

    try { scopeArticleCss(this.form.customCss ?? ''); } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Invalid custom CSS.');
      return;
    }

    this.saving.set(true);

    try {
      if (this.editingPublished()) {
        await this.blogService.updatePublishedArticle({
          ...this.form
        });

        this.success.set(
          'Published article updated successfully. Automatic deployment will follow.'
        );
      } else {
        await this.blogService.saveDraft({
          ...this.form
        });

        if (publish) {
          this.editingSlug.set(this.form.slug);
          await this.blogService.publishArticle(this.form.slug);
          this.success.set('Article published successfully. Automatic deployment will follow.');
        } else {
          this.success.set('Draft saved successfully.');
        }
      }

      this.editorOpen.set(false);
      this.removePreviewCss();
    this.previewOpen.set(false);
      this.editingSlug.set(null);
      this.editingPublished.set(false);

      await this.loadArticles();
      await this.refreshDeployment();
    } catch (error) {
      console.error('Unable to save blog article:', error);

      this.error.set(
        error instanceof Error
          ? error.message
          : 'Unable to save the blog article.'
      );
    } finally {
      this.saving.set(false);
    }
  }

  requestPublish(article: BlogArticle): void {
    if (article.status !== 'draft') {
      return;
    }

    this.publishConfirmation.set(article.slug);
    this.error.set('');
    this.success.set('');
  }

  cancelPublish(): void {
    this.publishConfirmation.set(null);
  }

  async confirmPublish(): Promise<void> {
    const slug = this.publishConfirmation();

    if (!slug || this.publishing()) {
      return;
    }

    const article = this.articles().find(
      item => item.slug === slug
    );

    if (!article || article.status !== 'draft') {
      this.error.set('Only saved drafts can be published.');
      this.publishConfirmation.set(null);
      return;
    }

    this.publishing.set(true);
    this.error.set('');
    this.success.set('');

    try {
      await this.blogService.publishArticle(slug);

      this.publishConfirmation.set(null);

      await this.loadArticles();

      this.success.set(
        `Article "${article.title}" published successfully.`
      );
    } catch (error) {
      console.error('Unable to publish blog article:', error);
      this.error.set('Unable to publish the article.');
    } finally {
      this.publishing.set(false);
    }
  }

  async refreshDeployment(): Promise<void> {
    try {
      const result = await httpsCallable<unknown, { status: string; attempts: number }>(functions, 'getBlogDeploymentStatus')({});
      this.deploymentStatus.set(`${result.data.status} (failed attempts: ${result.data.attempts})`);
    } catch { this.deploymentStatus.set('Deployment status unavailable'); }
  }

  async retryDeployment(): Promise<void> {
    try { await httpsCallable(functions, 'retryBlogDeployment')({}); await this.refreshDeployment(); }
    catch { this.error.set('Unable to retry deployment.'); }
  }

  async removeArticle(article: BlogArticle, remove: boolean): Promise<void> {
    if (this.saving() || !this.document.defaultView?.confirm(`${remove ? 'Permanently delete' : 'Unpublish'} "${article.title}"?`)) return;
    this.saving.set(true);
    try {
      await httpsCallable(functions, remove ? 'deleteBlogArticle' : 'unpublishBlogArticle')({ slug: article.slug });
      this.closeEditor();
      await this.loadArticles();
      await this.refreshDeployment();
    } catch { this.error.set('Unable to change article status.'); }
    finally { this.saving.set(false); }
  }

  formatDate(date: Date | null): string {
    if (!date) {
      return '—';
    }

    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  }
}
