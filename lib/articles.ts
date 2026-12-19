// Industry articles. Rendered by app/articles/page.tsx and app/articles/[slug]/page.tsx.
//
// HOW TO ADD ONE: add an object to the top of ARTICLES below, newest first. That is all.
// The hub, the sitemap entry and the footer link only appear once there is at least one article.
//
// - slug: the web address, lower case words and hyphens. Never change it once published.
// - published and updated: ISO dates (2026-12-19). Set updated only when the content changes.
// - body: sections of plain text. Links inside text use [words](/path). Keep wording plain: no jargon, no em dashes.
// - Every claim must be true. Name the source of any figure or rule.

export type ArticleSection = { h?: string; p?: string[]; list?: string[]; quote?: string };

export type Article = {
  slug: string;
  title: string;
  /** One or two sentences, used under the title, in lists and as the search description. */
  summary: string;
  author: string;
  authorRole: string;
  published: string;
  updated?: string;
  /** Opening paragraph, shown larger. */
  intro: string;
  body: ArticleSection[];
  /** Guides, tools or pages to point readers to next. */
  related?: { href: string; label: string }[];
};

export const ARTICLES: Article[] = [];

export const article = (slug: string) => ARTICLES.find((a) => a.slug === slug);

/** Newest first, whatever order they were added in. */
export const articlesNewestFirst = () => [...ARTICLES].sort((a, b) => b.published.localeCompare(a.published));

export const hasArticles = ARTICLES.length > 0;

export const prettyDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
