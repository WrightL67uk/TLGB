import Crumbs from '@/app/Crumbs';
import { pageTitle, clip, DESC_MAX } from '@/lib/seoText';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { db, photoUrl } from '@/lib/supabase';
import { siteUrl } from '@/lib/config';
import { supplierCategoryLabel, shortUrl } from '@/lib/resources';
import { hasProfile, photosFor, videosFor, standardLabel, type Supplier } from '@/lib/supplierAccount';
import { DELIVERY_OPTIONS } from '@/lib/supplierOptions';
import { ratingsFor } from '@/lib/quotes';
import SoilPanel from '../SoilPanel';
import ReportButton from '@/app/ReportButton';
import '../../resources.css';
import '../supplier.css';

export const dynamic = 'force-dynamic';

async function load(slug: string) {
  const { data } = await db().from('suppliers').select('*').eq('slug', slug).maybeSingle();
  const s = data as Supplier | null;
  return s && hasProfile(s) ? s : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await load((await params).slug);
  if (!s) return { title: 'Supplier not found | The Little Green Book' };
  return { title: pageTitle(`${s.name} | Landscape supplier`, s.name), description: s.description ? clip(s.description, DESC_MAX) : undefined, alternates: { canonical: `/suppliers/${s.slug}` } };
}

/** A paying supplier's company profile: pictures, company information and contact details. */
export default async function SupplierProfile({ params }: { params: Promise<{ slug: string }> }) {
  const s = await load((await params).slug);
  if (!s) notFound();
  const [photos, videos, ratings] = await Promise.all([photosFor(s.id), videosFor(s.id, true), ratingsFor([s.id])]);
  const rating = ratings[s.id];
  const sx = s as Supplier & { soil?: unknown; soil_status?: string; soil_checked_at?: string | null };
  const soilOk = sx.soil_status === 'approved';
  let lastTest: string | null = null;
  if (soilOk) {
    const { data: t } = await db().from('supplier_docs').select('tested_on').eq('supplier_id', s.id).not('tested_on', 'is', null).order('tested_on', { ascending: false }).limit(1);
    lastTest = (t?.[0]?.tested_on as string | undefined) ?? null;
  }
  const mail = s.public_email || s.email;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: s.name,
    url: `${siteUrl()}/suppliers/${s.slug}`,
    ...(s.description ? { description: s.description } : {}),
    ...(s.website ? { sameAs: [s.website] } : {}),
    ...(s.town ? { address: { '@type': 'PostalAddress', addressLocality: s.town, addressCountry: 'GB' } } : {}),
    knowsAbout: s.categories.map(supplierCategoryLabel),
  };
  const facts: [string, string][] = [
    ...(s.year_established ? [['Established', String(s.year_established)] as [string, string]] : []),
    ...(s.min_order ? [['Minimum order', s.min_order] as [string, string]] : []),
    ['Delivery', [s.delivers_nationally ? 'Nationwide' : s.delivery_radius_miles ? `Within ${s.delivery_radius_miles} miles of ${s.town ?? 'their yard'}` : null, ...s.delivery_options.map((k) => DELIVERY_OPTIONS.find((d) => d.key === k)?.label)].filter(Boolean).join(' · ') || 'Ask for details'],
    ['Customers', s.trade_only ? 'Trade only' : 'Trade and public'],
    ...(s.trade_accounts ? [['Accounts', 'Trade accounts and credit terms available'] as [string, string]] : []),
    ...(s.ch_company_name ? [['Company', `${s.ch_company_name} (${s.company_number})`] as [string, string]] : []),
  ];
  const standards = [...s.standards.map(standardLabel), ...(s.standards_other ? [s.standards_other] : []), ...(s.product_liability ? ['Holds product liability insurance (stated by supplier)'] : [])];

  return (
    <div className="sup-profile">
      <Crumbs trail={[['Suppliers', '/suppliers'], [s.name, `/suppliers/${s.slug}`]]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <p className="small"><Link href="/suppliers">&larr; All suppliers</Link></p>
      <div className="sup-head">
        {s.logo_path && <img src={photoUrl(s.logo_path)} alt={`${s.name} logo`} className="sup-logo" />}
        <div>
          <h1>{s.name}</h1>
          <div className="badges">
            {s.categories.map((c) => <span key={c} className="badge ok">{supplierCategoryLabel(c)}</span>)}
            {s.other_category && s.other_category_ok && <span className="badge ok">{s.other_category}</span>}
            {s.ch_company_name && <span className="badge ok" title="Checked on Companies House">Company checked</span>}
            {soilOk && <span className="badge ok" title="We have checked their soil test certificates">Soil tests checked</span>}
            {s.quote_requests && <span className="badge ok">takes estimate requests</span>}
            {rating && <span className="badge"><span style={{ color: '#c98a00' }}>★</span> {rating.avg.toFixed(1)} from {rating.count} order{rating.count === 1 ? '' : 's'}</span>}
          </div>
          {s.description && <p className="lead" style={{ marginTop: 10 }}>{s.description}</p>}
        </div>
      </div>

      {photos.length > 0 && (
        <div className="sup-gallery big">
          {photos.map((p) => (
            <figure key={p.id} className="sup-pic">
              <img src={photoUrl(p.storage_path)} alt={p.caption ?? `${s.name} product`} loading="lazy" />
              {p.caption && <figcaption>{p.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      {videos.length > 0 && (
        <div className="sup-gallery big">
          {videos.map((v) => (
            <figure key={v.id} className="sup-pic">
              <video src={photoUrl(v.storage_path)} controls preload="metadata" playsInline style={{ width: '100%', borderRadius: 10, background: '#000' }} />
              {v.caption && <figcaption>{v.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      <div className="sup-cols">
        <div>
          {s.about && <><h2>About {s.name}</h2><p style={{ whiteSpace: 'pre-line' }}>{s.about}</p></>}
          {soilOk && <SoilPanel soil={sx.soil} checkedAt={sx.soil_checked_at ?? null} lastTest={lastTest} name={s.name} />}
          {standards.length > 0 && <><h2>Standards and assurance</h2><ul>{standards.map((x) => <li key={x}>{x}</li>)}</ul></>}
        </div>
        <aside className="panel sup-contact">
          <h2 style={{ marginTop: 0 }}>Contact</h2>
          {s.contact_name && <p style={{ margin: '0 0 6px' }}><strong>{s.contact_name}</strong></p>}
          {s.phone && <p style={{ margin: '0 0 6px' }}><a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></p>}
          {mail && <p style={{ margin: '0 0 6px' }}><a href={`mailto:${mail}`}>{mail}</a></p>}
          {s.website && <p style={{ margin: '0 0 6px' }}><a href={s.website} target="_blank" rel="noopener">{shortUrl(s.website)}</a></p>}
          {(s.address || s.town) && <p className="muted small" style={{ margin: '8px 0 0' }}>{[s.address, s.town, s.postcode].filter(Boolean).join(', ')}</p>}
          <dl className="sup-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <ReportButton kind="supplier" id={s.id} name={s.name} />
        </aside>
      </div>
    </div>
  );
}
