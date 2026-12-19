import { siteUrl } from '@/lib/config';
import type { Article } from '@/lib/articles';

/** Article and breadcrumb structured data for an article page. */
export default function ArticleLd({ a }: { a: Article }) {
  const base = siteUrl();
  const url = `${base}/articles/${a.slug}`;
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: a.title,
      description: a.summary,
      mainEntityOfPage: url,
      datePublished: a.published,
      dateModified: a.updated ?? a.published,
      author: { '@type': 'Person', name: a.author, jobTitle: a.authorRole },
      publisher: { '@type': 'Organization', name: 'The Little Green Book', url: base },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Articles', item: `${base}/articles` },
        { '@type': 'ListItem', position: 2, name: a.title, item: url },
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
