import { siteUrl } from '@/lib/config';

/** Breadcrumb structured data: [name, path] pairs from the top of the site down to this page. */
export default function Crumbs({ trail }: { trail: [string, string][] }) {
  const base = siteUrl();
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${base}${path}` })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
