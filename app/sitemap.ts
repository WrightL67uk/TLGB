import { businessPath } from '@/lib/businessUrl';
import type { MetadataRoute } from 'next';
import { db } from '@/lib/supabase';
import { siteUrl } from '@/lib/config';
import { HOW_TOS } from '@/lib/howTo';
import { LEGAL_PAGES } from '@/app/legal/pages';
import { publicListings } from '@/lib/seo';
import { ADVICE } from '@/lib/advice';
import { TRADES } from '@/lib/config';
import { TRADE_INFO } from '@/lib/tradeInfo';
import { LEAD_REGIONS } from '@/lib/regions';
import { liveSuppliers, openTypes } from '@/lib/supplierTypes';
import { ARTICLES } from '@/lib/articles';

export const revalidate = 3600;

const STATIC = [
  '/', '/search', '/tenders', '/leads', '/jobs', '/recruitment', '/looking-for-work', '/suppliers', '/suppliers/join', '/ai',
  '/help-hub', '/partners/perennial', '/landscaping-subcontractors', '/groundworks-subcontractors', '/guides', '/guides/finding-leads', '/guides/retention-ban', '/guides/cis-for-landscapers-and-groundworkers', '/guides/self-assessment-for-landscapers-and-groundworkers', '/guides/starting-out-self-employed-landscaper', '/guides/winning-tenders', '/guides/get-on-a-tier-1-supply-chain', '/guides/chas-smas-constructionline', '/guides/what-a-pqq-asks-for', '/guides/landscaping-insurance', '/guides/biodiversity-net-gain', '/guides/choosing-a-landscaping-subcontractor', '/guides/hoggin', '/guides/pest-control', '/guides/choosing-a-landscaping-supplier', '/trades',
  '/find', '/homeowners', '/toolkit', '/advice', '/magazine', '/accreditation-help', '/contact', '/supply-chains', '/contractors', '/contractors/join', '/join', '/tour', '/tools/payment-dates', '/tools/day-rate', '/christmas-tree-carbon', '/legal',
];

/** Tells Google which pages exist: public pages, guides, approved listings and live vacancies. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();
  const out: MetadataRoute.Sitemap = [
    ...STATIC.map((p) => ({ url: `${base}${p === '/' ? '' : p}` })),
    ...TRADES.filter((t) => TRADE_INFO[t.slug]).map((t) => ({ url: `${base}/trades/${t.slug}` })),
    ...ADVICE.map((a) => ({ url: `${base}/advice/${a.slug}` })),
    ...HOW_TOS.map((h) => ({ url: `${base}/guides/${h.slug}` })),
    ...(ARTICLES.length > 0 ? [{ url: `${base}/articles` }] : []),
    ...ARTICLES.map((a) => ({ url: `${base}/articles/${a.slug}`, lastModified: new Date(`${a.updated ?? a.published}T12:00:00Z`) })),
    ...LEAD_REGIONS.map((r) => ({ url: `${base}/tenders/in/${r.slug}` })),
    ...LEGAL_PAGES.map((l) => ({ url: `${base}/legal/${l.slug}` })),
  ];
  try {
    const [{ data: biz }, { data: vacs }, { data: sups }] = await Promise.all([
      db().from('businesses').select('id, trading_name').eq('status', 'approved').limit(5000),
      db().from('vacancies').select('id, updated_at').eq('status', 'live').gt('expires_at', now.toISOString()).limit(2000),
      db().from('suppliers').select('slug').eq('status', 'approved').not('tier', 'is', null).in('subscription_status', ['active', 'trialing', 'past_due']).not('slug', 'is', null).limit(2000),
    ]);
    for (const b of biz ?? []) out.push({ url: `${base}${businessPath(b.id, b.trading_name)}` });
    const listings = await publicListings();
    const trades = new Set<string>(), combos = new Set<string>();
    for (const l of listings) for (const t of new Set(l.trades)) { trades.add(t); combos.add(`${t}/${l.area.toLowerCase()}`); }
    for (const t of trades) out.push({ url: `${base}/find/${t}` });
    for (const c of combos) out.push({ url: `${base}/find/${c}` });
    for (const x of sups ?? []) out.push({ url: `${base}/suppliers/${x.slug}` });
    for (const t of openTypes(await liveSuppliers())) out.push({ url: `${base}/suppliers/type/${t.slug}` });
    for (const v of vacs ?? []) out.push({ url: `${base}/recruitment/vacancies/${v.id}`, lastModified: new Date(v.updated_at) });
  } catch {
    // The fixed pages are still listed if the database is unreachable
  }
  return out;
}
