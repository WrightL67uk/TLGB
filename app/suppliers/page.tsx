import Link from 'next/link';
import { getMembership } from '@/lib/membership';
import '../resources.css';
import { db, photoUrl } from '@/lib/supabase';
import { lookupPostcode } from '@/lib/postcodes';
import { reaches } from '@/lib/deliveryRadius';
import { SUPPLIER_CATEGORIES, supplierCategoryLabel, miles, shortUrl } from '@/lib/resources';
import { takesRequests, ratingsFor } from '@/lib/quotes';
import { isLive, hasProfile, standardLabel } from '@/lib/supplierAccount';
import { liveSuppliers, openTypes } from '@/lib/supplierTypes';
import FaqList from '../FaqList';
import './supplier.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Local landscaping suppliers UK: search by postcode | TLGB',
  alternates: { canonical: '/suppliers' },
  description: 'Find a local landscaping supplier by postcode: topsoil, turf, trees, fencing, paving, drainage and more, nearest first. Free to search, no account needed.',
};

type Supplier = {
  id: string; name: string; categories: string[]; description: string | null; website: string | null; phone: string | null;
  town: string | null; postcode: string | null; lat: number | null; lng: number | null; delivers_nationally: boolean; radius?: number | null;
  email: string | null; logo_path: string | null; quote_requests: boolean; quote_plan: string | null; quote_paid_until: string | null;
  standards?: string[]; status?: 'approved'; tier?: 'appear' | 'match' | null; subscription_status?: string; slug?: string | null; public_email?: string | null; does_domestic?: boolean;
};
const SUPPLIER_FAQS = [
  { q: 'How do I find a local landscaping supplier?', a: 'Enter your postcode in the search above and choose what you need, such as topsoil, turf, fencing or paving. Suppliers are listed nearest first. It is free to search and you do not need an account.' },
  { q: 'Will a supplier deliver to my site?', a: 'When you search by postcode, suppliers that say they do not deliver that far are left out. Each listing shows whether the supplier delivers nationally or within a set number of miles. Confirm delivery days and charges with the supplier before you order.' },
  { q: 'Can homeowners buy from these suppliers?', a: 'Some can. Tick "Sells to homeowners" to show only the suppliers that say they sell to the public. Others may not sell to the public, so ask before you visit.' },
  { q: 'What should I ask a supplier before ordering?', a: 'Ask what is included in the price, how it is delivered, what the minimum order is and what happens if the load is wrong. Our guide on how to choose a landscaping supplier has a full list of questions.' },
];

type SP = Promise<{ q?: string; category?: string; postcode?: string; home?: string }>;

export default async function SuppliersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const me = await getMembership();
  const q = (sp.q ?? '').trim().slice(0, 80);
  const category = SUPPLIER_CATEGORIES.some((c) => c.key === sp.category) ? sp.category! : '';
  const homeOnly = sp.home === '1';
  const pcIn = (sp.postcode ?? '').trim().slice(0, 10);
  const where = pcIn ? await lookupPostcode(pcIn) : null;

  let query = db()
    .from('suppliers')
    .select('id, name, categories, description, website, phone, town, postcode, lat, lng, delivers_nationally, email, logo_path, quote_requests, quote_plan, quote_paid_until, status, tier, subscription_status, slug, public_email, does_domestic, standards')
    .eq('status', 'approved')
    .order('name')
    .limit(500);
  if (category) query = query.contains('categories', [category]);
  if (homeOnly) query = query.eq('does_domestic', true);
  if (q) {
    const term = q.replace(/[%_,()]/g, ' ');
    query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%,town.ilike.%${term}%`);
  }
  let { data, error } = await query;
  if (error) {
    // Database not yet updated for estimate requests: fall back to the basic columns.
    let basic = db().from('suppliers').select('id, name, categories, description, website, phone, town, postcode, lat, lng, delivers_nationally').eq('status', 'approved').order('name').limit(500);
    if (category) basic = basic.contains('categories', [category]);
    if (q) { const term = q.replace(/[%_,()]/g, ' '); basic = basic.or(`name.ilike.%${term}%,description.ilike.%${term}%,town.ilike.%${term}%`); }
    ({ data, error } = await basic as unknown as { data: typeof data; error: typeof error });
  }
  // Plans that have lapsed drop out; paying suppliers (Match, then Appear) come first
  const rank = (s: Supplier) => (s.tier === 'match' ? 0 : s.tier === 'appear' ? 1 : 2);
  let rows = ((data ?? []) as Supplier[])
    .filter((s) => s.status === undefined || isLive({ status: 'approved', tier: s.tier ?? null, subscription_status: s.subscription_status ?? 'none' }))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
    .map((s) => ({
    ...s,
    dist: where?.ok && s.lat != null && s.lng != null ? miles(where.lat, where.lng, s.lat, s.lng) : null,
    profile: hasProfile({ status: 'approved', tier: s.tier ?? null, subscription_status: s.subscription_status ?? 'none', slug: s.slug ?? null }),
  }));
  const radii = new Map<string, number>();
  {
    // Ignored if the column is not there yet
    const { data: r } = await db().from('suppliers').select('id, delivery_radius_miles').in('id', rows.map((x) => x.id));
    for (const x of r ?? []) if (x.delivery_radius_miles) radii.set(x.id as string, Number(x.delivery_radius_miles));
  }
  rows = rows.map((s) => ({ ...s, radius: radii.get(s.id) ?? null }));
  // Searching by postcode: leave out suppliers who say they do not deliver that far
  if (where?.ok) rows = rows.filter((s) => reaches({ delivers_nationally: s.delivers_nationally, delivery_radius_miles: s.radius }, s.dist) !== false);
  const ratings = await ratingsFor(rows.map((r) => r.id));
  // Soil suppliers whose test certificates we have checked. Ignored if the column is not there yet.
  const soilChecked = new Set<string>();
  {
    const { data: sc } = await db().from('suppliers').select('id').eq('soil_status', 'approved').in('id', rows.map((r) => r.id));
    for (const x of sc ?? []) soilChecked.add(x.id as string);
  }
  if (where?.ok) {
    // Nearest first; national suppliers without a location go after the local ones
    rows = rows.sort((a, b) => rank(a) - rank(b) || (a.dist ?? 9999) - (b.dist ?? 9999));
  }

  // Paying suppliers: up to three are featured at the top, in a different order each day so the
  // first to sign up does not hold the top spot for ever. Only suppliers that fit the search are here.
  const day = new Date().toISOString().slice(0, 10);
  const shuffle = (id: string) => { let h = 0; for (const ch of id + day) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const featured = rows.filter((x) => x.profile).sort((a, b) => rank(a) - rank(b) || shuffle(a.id) - shuffle(b.id)).slice(0, 3);
  const featuredIds = new Set(featured.map((x) => x.id));
  const others = rows.filter((x) => !featuredIds.has(x.id));
  const photoOf = new Map<string, { path: string; caption: string | null }[]>();
  if (featured.length) {
    // Ignored if the table is not there
    const { data: ph } = await db().from('supplier_photos').select('supplier_id, storage_path, caption').in('supplier_id', featured.map((x) => x.id)).order('sort_order').order('created_at');
    for (const x of ph ?? []) {
      const list = photoOf.get(x.supplier_id as string) ?? [];
      if (list.length < 2) { list.push({ path: x.storage_path as string, caption: (x.caption as string | null) ?? null }); photoOf.set(x.supplier_id as string, list); }
    }
  }
  const tierName = (s: { tier?: 'appear' | 'match' | null }) => (s.tier === 'match' ? 'Match supplier' : 'Supplier member');
  // Links to the product pages. Left out if the list cannot be read.
  const types = await liveSuppliers().then(openTypes).catch(() => []);
  const estimateHref = me.loggedIn ? '/account/quotes' : '/login?next=/account/quotes';

  return (
    <div>
      <h1>Local landscaping suppliers directory</h1>
      <p className="lead">
        Topsoil, turf, trees and hedging, fencing, paving and everything else a landscaping job needs. Need help in the office? Virtual assistants, bid and tender writers and business development support and insurance brokers are here too. Free for everyone to search.
      </p>
      <p>
        To find a local landscaping supplier, enter your postcode below. Suppliers are listed nearest first, and any that say they do not deliver that far are left out. Choose a product, or browse by product, to narrow the list.
      </p>
      <p className="ok-box" style={{ marginTop: -8 }}>
        <strong>Members:</strong> send one plant or materials list to several of these suppliers and compare their prices side by side. {me.loggedIn
          ? <>Open <Link href="/account"><strong>Estimates</strong></Link> on your listing.</>
          : <><Link href="/login?next=/account">Log in</Link> and open <strong>Estimates</strong> on your listing.</>}
      </p>

      {types.length > 0 && (
        <p>
          <strong>Browse by product:</strong>{' '}
          {types.map((t, i) => <span key={t.slug}>{i > 0 && ' · '}<Link href={`/suppliers/type/${t.slug}`}>{t.name}</Link></span>)}
        </p>
      )}

      <p className="small muted">Not sure what to ask? Read <Link href="/guides/choosing-a-landscaping-supplier">how to choose a landscaping supplier</Link>.</p>

      <form className="res-filters" method="get" action="/suppliers">
        <label>What do you need?
          <select name="category" defaultValue={category}>
            <option value="">All suppliers</option>
            {SUPPLIER_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </label>
        <label>Near postcode
          <input name="postcode" defaultValue={pcIn} placeholder="e.g. SG1 2AB" />
        </label>
        <label>Name or product
          <input type="search" name="q" defaultValue={q} placeholder="e.g. hedging, mesh, topsoil" />
        </label>
        <label className="chk"><input type="checkbox" name="home" value="1" defaultChecked={homeOnly} /> Sells to homeowners</label>
        <button type="submit" className="sq sq-rust">search</button>
        {(q || category || pcIn || homeOnly) && <Link href="/suppliers">clear</Link>}
      </form>
      {where && !where.ok && <p className="err">{where.reason}</p>}

      {!rows.length && <p className="muted">No suppliers match that search yet.</p>}

      {featured.length > 0 && (
        <>
          <p className="muted small" style={{ margin: '4px 0 8px' }}>Paid supplier listings. These suppliers pay to be featured, and only appear when they fit your search.</p>
          {featured.map((s) => (
            <div key={s.id} className="sup-feature">
              <div className="sup-feature-top">
                {s.logo_path && <img src={photoUrl(s.logo_path)} alt={`${s.name} logo`} className="sup-feature-logo" />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className="sup-pill">{tierName(s)}</span>
                  <h2 style={{ margin: '4px 0 6px' }}><Link href={`/suppliers/${s.slug}`}>{s.name}</Link></h2>
                  <div className="badges">
                    {s.categories.slice(0, 3).map((c) => <span key={c} className="badge ok">{supplierCategoryLabel(c)}</span>)}
                    {s.delivers_nationally ? <span className="badge">delivers nationally</span> : s.radius ? <span className="badge">delivers within {s.radius} miles</span> : null}
                    {s.categories.length > 3 && <Link href={`/suppliers/${s.slug}`} className="small">View all categories</Link>}
                    {s.does_domestic && <span className="badge ok">Homeowners welcome</span>}
                    {soilChecked.has(s.id) && <span className="badge ok" title="We have checked their soil test certificates">Soil tests checked</span>}
                    {ratings[s.id] && <span className="badge" title="Rated by members after real orders"><span style={{ color: '#c98a00' }}>★</span> {ratings[s.id].avg.toFixed(1)} from {ratings[s.id].count} order{ratings[s.id].count === 1 ? '' : 's'}</span>}
                  </div>
                </div>
                <div className="sup-feature-cta">
                  {takesRequests(s) && <Link href={estimateHref} className="sq sq-rust">Request an estimate</Link>}
                  {s.website && <a href={s.website} target="_blank" rel="noopener">Visit website</a>}
                </div>
              </div>
              {s.description && <p style={{ margin: '10px 0 0' }}>{s.description}</p>}
              {(s.standards ?? []).length > 0 && (
                <p className="sup-ticks">{(s.standards ?? []).slice(0, 5).map((k) => <span key={k}>✓ {standardLabel(k)}</span>)}</p>
              )}
              {(photoOf.get(s.id) ?? []).length > 0 && (
                <div className="sup-feature-photos">
                  {(photoOf.get(s.id) ?? []).map((p) => <img key={p.path} src={photoUrl(p.path)} alt={p.caption ?? `${s.name} product`} />)}
                </div>
              )}
              <p className="res-meta" style={{ margin: '8px 0 0' }}>
                {s.phone && <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a>}
                {s.town && <span>{s.town}</span>}
                {s.dist != null && <span>{Math.round(s.dist)} miles away</span>}
                {(s.public_email || s.email) && <a href={`mailto:${s.public_email || s.email}`}>{s.public_email || s.email}</a>}
              </p>
            </div>
          ))}
          {others.length > 0 && <p className="muted small" style={{ margin: '18px 0 8px' }}>More suppliers</p>}
        </>
      )}

      <div className="res-list">
        {others.map((s) => (
          <div key={s.id} className={`res-card ${s.profile ? 'sup-paid' : ''}`}>
            <h2>{s.profile && s.logo_path && <img src={photoUrl(s.logo_path)} alt={`${s.name} logo`} className="card-logo" />}{s.profile ? <Link href={`/suppliers/${s.slug}`}>{s.name}</Link> : s.name}</h2>
            <div className="badges">
              {s.categories.map((c) => <span key={c} className="badge ok">{supplierCategoryLabel(c)}</span>)}
              {s.does_domestic && <span className="badge ok">Homeowners welcome</span>}
              {s.delivers_nationally ? <span className="badge">delivers nationally</span> : s.radius ? <span className="badge">delivers within {s.radius} miles</span> : null}
              {soilChecked.has(s.id) && <span className="badge ok" title="We have checked their soil test certificates">Soil tests checked</span>}
              {s.profile && <span className="badge ok">{tierName(s)}</span>}
              {takesRequests(s) && <span className="badge ok">takes estimate requests</span>}
              {ratings[s.id] && <span className="badge" title="Rated by members after real orders"><span style={{ color: '#c98a00' }}>★</span> {ratings[s.id].avg.toFixed(1)} from {ratings[s.id].count} order{ratings[s.id].count === 1 ? '' : 's'}</span>}
            </div>
            {s.description && <p>{s.description}</p>}
            <p className="res-meta">
              {s.website && <a href={s.website} target="_blank" rel="noopener">{shortUrl(s.website)}</a>}
              {s.profile && s.phone && <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a>}
              {s.town && <span>{s.town}</span>}
              {s.dist != null && <span>{Math.round(s.dist)} miles away</span>}
              {s.profile && (s.public_email || s.email) && <a href={`mailto:${s.public_email || s.email}`}>{s.public_email || s.email}</a>}
            </p>
            {s.profile && <p style={{ margin: '6px 0 0' }}><Link href={`/suppliers/${s.slug}`} className="sq">View company profile</Link></p>}
            {!s.profile && (
              <p className="muted small" style={{ margin: '6px 0 0' }}>
                Not taking estimate requests yet.
              </p>
            )}
          </div>
        ))}
      </div>

      <FaqList title="Finding a local landscaping supplier" faqs={SUPPLIER_FAQS} />

      <div className="res-form" style={{ marginTop: 32 }}>
        <h2 style={{ margin: 0 }}>Supply the landscaping trade?</h2>
        <p style={{ margin: 0 }}>Get your own company profile with pictures and contact details, and be matched to the estimate requests our members send. Yearly plans from the price shown on the plans page.</p>
        <Link href="/suppliers/join" className="sq sq-rust">see supplier plans</Link>
      </div>
    </div>
  );
}
