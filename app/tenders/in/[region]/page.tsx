import Crumbs from '@/app/Crumbs';
import GroupInvite from '@/app/GroupInvite';
import { pageTitle, pageDescription } from '@/lib/seoText';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { db } from '@/lib/supabase';
import { KIND_LABEL, type LeadKind } from '@/lib/leads';
import { LEAD_REGIONS } from '@/lib/regions';

export const revalidate = 3600;

const KINDS = ['tender', 'pipeline', 'award', 'planning'] as LeadKind[];
const openNow = () => `deadline.is.null,deadline.gte.${new Date().toISOString()}`;

async function load(slug: string) {
  const r = LEAD_REGIONS.find((x) => x.slug === slug);
  if (!r) return null;
  const counts = await Promise.all(KINDS.map(async (k) => {
    const { count } = await db().from('leads').select('id', { count: 'exact', head: true }).eq('region', r.name).eq('kind', k).or(openNow());
    return [k, count ?? 0] as const;
  }));
  const { data: sample } = await db().from('leads')
    .select('title, buyer, value_amount, currency, deadline, kind')
    .eq('region', r.name).neq('kind', 'trees').or(openNow()).order('published_at', { ascending: false, nullsFirst: false }).limit(1);
  const total = counts.reduce((n, [, c]) => n + c, 0);
  return { r, counts, total, sample: sample?.[0] ?? null };
}

export async function generateMetadata({ params }: { params: Promise<{ region: string }> }): Promise<Metadata> {
  const d = await load((await params).region);
  if (!d) return { title: 'Not found | The Little Green Book', robots: { index: false } };
  return {
    title: pageTitle(`Landscaping tenders in ${d.r.phrase}`),
    description: pageDescription(`${d.total} live landscaping and external works leads in ${d.r.phrase}.`, 'Public tenders, contractor wins and planning applications, updated every morning.', 'Updated every morning.'),
    alternates: { canonical: `/tenders/in/${d.r.slug}` },
    robots: d.total ? undefined : { index: false, follow: true },
  };
}

export default async function RegionTenders({ params }: { params: Promise<{ region: string }> }) {
  const d = await load((await params).region);
  if (!d) notFound();
  const { r, counts, total, sample } = d;
  const when = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <div className="narrow">
      <Crumbs trail={[['Tenders', '/tenders'], [r.phrase.replace(/^the /, 'The '), `/tenders/in/${r.slug}`]]} />
      <h1>Landscaping and external works tenders in {r.phrase}</h1>
      <p className="lead">
        {total.toLocaleString('en-GB')} live leads in {r.phrase} for landscapers, groundworkers and other external works trades. We gather them every morning
        from public sources, so you search once instead of checking each site.
      </p>

      <ul className="results" style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        {counts.map(([k, c]) => (
          <li key={k} className="card" style={{ padding: 16 }}>
            <strong style={{ fontSize: '1.8rem', display: 'block' }}>{c.toLocaleString('en-GB')}</strong>
            <span className="muted">{KIND_LABEL[k]}</span>
          </li>
        ))}
      </ul>

      {sample && (
        <>
          <h2>The latest one</h2>
          <div className="card" style={{ padding: 16 }}>
            <strong>{sample.title}</strong>
            <p className="muted small" style={{ margin: '4px 0 0' }}>
              {[sample.buyer, sample.deadline ? `closes ${when(sample.deadline)}` : null].filter(Boolean).join(' · ')}
            </p>
          </div>
        </>
      )}

      <p style={{ marginTop: 20 }}>
        <Link href={`/leads?region=${encodeURIComponent(r.name)}`} className="sq sq-rust">see the {r.name} tenders</Link>
      </p>
      <p className="muted small">
        Members see every lead with its buyer, value, deadline and a link to the original notice, and can switch on an email when new ones match their trade.
        New to this? Read <Link href="/guides/finding-leads">how to pick the leads worth chasing</Link>, or <Link href="/join">list your business</Link>.
      </p>

      <h2>Other regions</h2>
      <p>
        {LEAD_REGIONS.filter((x) => x.slug !== r.slug).map((x, i) => (
          <span key={x.slug}>{i ? ' · ' : ''}<Link href={`/tenders/in/${x.slug}`}>{x.name}</Link></span>
        ))}
      </p>

      <GroupInvite lead={`Looking for work in ${r.phrase}?`} />
    </div>
  );
}
