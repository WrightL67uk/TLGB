import { businessPath } from '@/lib/businessUrl';
import type { Metadata } from 'next';
import Link from 'next/link';
import { TRADE_INFO } from '@/lib/tradeInfo';
import { db, photoUrl } from '@/lib/supabase';
import { UNVERIFIED_TEXT } from '@/lib/membership';
import { lookupPostcode } from '@/lib/postcodes';
import { ACCREDITATIONS, accreditationLabel, accreditationsForTrade, gbp, tradeLabel } from '@/lib/config';
import SearchForm from './SearchForm';

export const dynamic = 'force-dynamic';

type Result = {
  id: string; trading_name: string; business_type: string; trades: string[];
  accreditations: string[]; pl_cover_amount: number | null; base_postcode: string;
  distance_miles: number; description: string | null; verified: boolean; unverified_reason: 'membership' | 'insurance' | 'free' | null;
};

type SP = Promise<Record<string, string | string[] | undefined>>;

/**
 * A search for one trade is a filter, not a page of its own. Point Google at the trade guide for that trade
 * (which has real content), and keep searches that include a postcode out of the index.
 */
export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const trade = typeof sp.trade === 'string' ? sp.trade : '';
  const hasPostcode = typeof sp.postcode === 'string' && sp.postcode !== '';
  const guide = trade && TRADE_INFO[trade] ? `/trades/${trade}` : '/search';
  return {
    title: 'Search trades | The Little Green Book',
    alternates: { canonical: guide },
    ...(hasPostcode ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function Search({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const postcode = typeof sp.postcode === 'string' ? sp.postcode : '';
  const trade = typeof sp.trade === 'string' ? sp.trade : '';
  const minPl = typeof sp.pl === 'string' ? sp.pl : '';
  const accreds = ([] as string[]).concat(sp.accred ?? []).filter((a) => (ACCREDITATIONS as readonly string[]).includes(a));
  // "Verified members only" is ticked unless the search form was sent with it unticked
  const verifiedOnly = sp.v ? sp.verified === '1' : true;
  const homeOnly = sp.home === '1';

  // Link that drops one filter but keeps the rest of the search
  const withoutParam = (key: string, value: string) => {
    const q = new URLSearchParams();
    if (postcode) q.set('postcode', postcode);
    if (trade) q.set('trade', trade);
    if (minPl && !(key === 'pl' && value === minPl)) q.set('pl', minPl);
    for (const a of accreds) if (!(key === 'accred' && a === value)) q.append('accred', a);
    q.set('v', '1');
    if (verifiedOnly) q.set('verified', '1');
    if (homeOnly) q.set('home', '1');
    return `/search?${q.toString()}`;
  };
  // On result cards, show the filters asked for first, then that trade's own qualifications
  const tradeKeys = trade ? accreditationsForTrade(trade).map((a) => a.key) : [];
  const rank = (a: string) => (accreds.includes(a) ? 0 : tradeKeys.includes(a) ? 1 : 2);
  const badgeOrder = (list: string[]) => [...list].sort((x, y) => rank(x) - rank(y));

  let results: Result[] | null = null;
  let thumbs = new Map<string, string>();
  const logos = new Map<string, string>();
  const domestic = new Set<string>();
  let searchError: string | null = null;
  let fellBack = false;

  if (postcode) {
    const pc = await lookupPostcode(postcode);
    if (!pc.ok) searchError = pc.reason;
    else {
      const runSearch = (verified: boolean) => db().rpc('search_businesses', {
        job_lat: pc.lat,
        job_lng: pc.lng,
        trade_slug: trade || null,
        required_accreds: accreds,
        min_pl_cover: minPl ? Number(minPl) : null,
        verified_only: verified,
      });
      let { data, error } = await runSearch(verifiedOnly);
      // Nothing verified nearby: show everyone listed, each one labelled, rather than an empty page
      if (!error && verifiedOnly && !(data as Result[] | null)?.length) {
        const wider = await runSearch(false);
        if (!wider.error && (wider.data as Result[] | null)?.length) { data = wider.data; fellBack = true; }
      }
      if (error) {
        console.error(error);
        searchError = 'Search failed. Please try again.';
      } else {
        results = data as Result[];
        if (results.length) {
          const { data: dom } = await db().from('businesses').select('id').in('id', results.map((r) => r.id)).eq('does_domestic', true);
          for (const d of dom ?? []) domestic.add(d.id as string);
          if (homeOnly) results = results.filter((r) => domestic.has(r.id));
        }
        if (results.length) {
          const { data: photos } = await db()
            .from('business_photos')
            .select('business_id, storage_path, sort_order')
            .in('business_id', results.map((r) => r.id))
            .order('sort_order');
          for (const p of photos ?? []) if (!thumbs.has(p.business_id)) thumbs.set(p.business_id, photoUrl(p.storage_path));
        }
        // Verified members show their logo on the card
        const paidIds = results.filter((r) => r.verified).map((r) => r.id);
        if (paidIds.length) {
          const { data: lg } = await db().from('businesses').select('id, logo_path').in('id', paidIds).not('logo_path', 'is', null);
          for (const l of lg ?? []) logos.set(l.id as string, photoUrl(l.logo_path as string));
        }
      }
    }
  }

  return (
    <div>
      <section className="hero">
        <h1>Find vetted trades for your job</h1>
        <p className="lead">Landscapers, arborists, groundworkers and more. Verified members have their insurance and accreditations checked before they are listed.</p>

        <SearchForm postcode={postcode} trade={trade} minPl={minPl} accreds={accreds} verifiedOnly={verifiedOnly} homeOnly={homeOnly} />
        <p className="muted small" style={{ marginTop: 8 }}>Looking for someone to do your own garden? Tick <strong>Homeowner jobs</strong>, or see our <Link href="/homeowners">guide for homeowners</Link>.</p>
      </section>

      {searchError && <p className="err big">{searchError}</p>}
      {results && fellBack && (
        <p className="verified-warning" role="alert">
          <strong>No verified members cover this search yet, so these are listed businesses that are not currently verified.</strong> Each one is labelled. Ask for current insurance certificates before you hire.
        </p>
      )}
      {results && !verifiedOnly && (
        <p className="verified-warning" role="alert">
          <strong>You are seeing unverified businesses too.</strong> Their membership has lapsed or their insurance has expired, so we
          cannot vouch for their insurance, accreditations or company details. Ask to see current certificates before you hire.
        </p>
      )}

      {results && (
        <section>
          <h2>{results.length} {results.length === 1 ? 'business covers' : 'businesses cover'} {postcode.toUpperCase()}{trade ? ` for ${tradeLabel(trade)}` : ''}{homeOnly ? ', working for homeowners' : ''}</h2>
          {(accreds.length > 0 || minPl) && (
            <p className="active-filters">
              <span className="muted small">Must have:</span>
              {minPl && <a className="chip-on" href={withoutParam('pl', minPl)}>PL {gbp(Number(minPl))} or more <span aria-hidden>×</span></a>}
              {accreds.map((a) => (
                <a key={a} className="chip-on" href={withoutParam('accred', a)} title="Remove this filter">{accreditationLabel(a)} <span aria-hidden>×</span></a>
              ))}
            </p>
          )}
          {results.length === 0 && <p className="muted">Nobody matches yet. Try removing a filter.</p>}
          <div className="results">
            {results.map((r) => (
              <Link href={businessPath(r.id, r.trading_name)} key={r.id} className="card">
                {thumbs.get(r.id) ? <img src={thumbs.get(r.id)} alt={`${r.trading_name} work photo`} /> : <div className="noimg" />}
                <div className="card-body">
                  <h3>{logos.get(r.id) && <img src={logos.get(r.id)} alt={`${r.trading_name} logo`} className="card-logo" />}{r.trading_name}</h3>
                  <p className="muted">{r.trades.map(tradeLabel).join(', ')}</p>
                  {domestic.has(r.id) && <p className="badges"><span className="badge ok">Homeowners welcome</span></p>}
                  {r.verified ? (
                    <p className="badges">
                      <span className="badge ok">Verified member</span>
                      <span className="badge ok">{r.business_type === 'ltd' ? 'Companies House checked' : 'Sole trader, checked'}</span>
                      <span className="badge ok">PL {gbp(r.pl_cover_amount)}</span>
                      {badgeOrder(r.accreditations).slice(0, 4).map((a) => <span className="badge ok" key={a}>{accreditationLabel(a)}</span>)}
                      {r.accreditations.length > 4 && <span className="badge ok">+{r.accreditations.length - 4} more</span>}
                    </p>
                  ) : (
                    <p className="badges">
                      <span className="badge unverified">Unverified</span>
                      <span className="muted small">{UNVERIFIED_TEXT[r.unverified_reason ?? 'membership']}</span>
                    </p>
                  )}
                  <p className="muted small">{r.base_postcode}, {r.distance_miles.toFixed(0)} miles away</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
