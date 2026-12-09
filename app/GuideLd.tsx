import { siteUrl } from '@/lib/config';

/** Article and breadcrumb structured data for a guide page. */
export default function GuideLd({ slug, title, description }: { slug: string; title: string; description: string }) {
  const base = siteUrl();
  const url = `${base}/guides/${slug}`;
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'The Little Green Book' },
      publisher: { '@type': 'Organization', name: 'The Little Green Book', url: base },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Guides', item: `${base}/guides` },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
