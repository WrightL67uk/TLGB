import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import '../../../resources.css';
import '../../supplier.css';
import { siteUrl } from '@/lib/config';
import { supplierCategoryLabel, shortUrl } from '@/lib/resources';
import { hasProfile } from '@/lib/supplierAccount';
import { pageTitle, pageDescription } from '@/lib/seoText';
import { SUPPLIER_TYPES, liveSuppliers, suppliersOfType, openTypes } from '@/lib/supplierTypes';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params;
  const t = SUPPLIER_TYPES.find((x) => x.slug === type);
  if (!t) return { title: 'Page not found | The Little Green Book' };
  const title = pageTitle(`${t.title} UK`, t.title);
  const description = pageDescription(t.about, 'UK suppliers listed by name, with what to ask before you order. Free to search.', 'Free to search.');
  const url = `/suppliers/type/${t.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: 'The Little Green Book', type: 'website', images: ['/og.png'] } };
}

export default async function SupplierTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const t = SUPPLIER_TYPES.find((x) => x.slug === type);
  if (!t) notFound();
  const all = await liveSuppliers();
  const rows = suppliersOfType(all, t);
  const open = openTypes(all);
  if (!open.includes(t)) notFound();
  const base = siteUrl();
  const url = `${base}/suppliers/type/${t.slug}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: t.title,
      url,
      mainEntity: { '@type': 'ItemList', numberOfItems: rows.length, itemListElement: rows.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name })) },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Suppliers', item: `${base}/suppliers` },
        { '@type': 'ListItem', position: 2, name: t.name, item: url },
      ],
    },
  ];
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <p className="small"><Link href="/suppliers">&larr; All suppliers</Link></p>
      <h1>{t.title}</h1>
      <p className="lead">{t.about} {rows.length} suppliers are listed here. Free to search, no account needed.</p>
      {rows.some(hasProfile) && <p className="muted small">Suppliers marked as paid listings pay to be shown first.</p>}

      <div className="res-list">
        {rows.map((s) => {
          const paid = hasProfile(s);
          return (
            <div key={s.id} className={`res-card ${paid ? 'sup-paid' : ''}`}>
              <h2>{paid ? <Link href={`/suppliers/${s.slug}`}>{s.name}</Link> : s.name}</h2>
              <div className="badges">
                {paid && <span className="badge">Paid listing</span>}
                {(s.categories ?? []).slice(0, 4).map((c) => <span key={c} className="badge ok">{supplierCategoryLabel(c)}</span>)}
                {s.delivers_nationally && <span className="badge">delivers nationally</span>}
              </div>
              {s.description && <p>{s.description}</p>}
              <p className="res-meta">
                {s.website && <a href={s.website} target="_blank" rel="noopener">{shortUrl(s.website)}</a>}
                {paid && s.phone && <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a>}
                {s.town && <span>{s.town}</span>}
              </p>
            </div>
          );
        })}
      </div>

      <h2>Before you order</h2>
      <ul>{t.ask.map((a) => <li key={a}>{a}</li>)}</ul>
      {t.slug === 'topsoil-and-aggregates' && <p>Ordering hoggin for a path or drive? Read <Link href="/guides/hoggin">what hoggin is and what to ask a supplier</Link>.</p>}
      <p>Comparing suppliers? Read <Link href="/guides/choosing-a-landscaping-supplier">how to choose a landscaping supplier</Link>.</p>
      <p>To find suppliers that reach your site, <Link href="/suppliers">search the supplier directory by postcode</Link>.</p>

      <h2>Other products</h2>
      <p>{open.filter((x) => x.slug !== t.slug).map((x, i) => <span key={x.slug}>{i > 0 && ' · '}<Link href={`/suppliers/type/${x.slug}`}>{x.name}</Link></span>)}</p>

      <h2>Supply the landscaping trade?</h2>
      <p><Link href="/suppliers/join">See supplier plans</Link> or <Link href="/contact">contact us</Link>.</p>
    </div>
  );
}
