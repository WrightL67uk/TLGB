import Link from 'next/link';
import { db } from '@/lib/supabase';
import { demoState, DEMO_TRADE, DEMO_SUPPLIER, DEMO_RECRUITER, DEMO_RECRUITER_EMAILS, DEMO_MAX_HOURS } from '@/lib/demoAccounts';
import { expiryItems, daysUntil, fmtDate, type Expiries } from '@/lib/expiries';
import type { LeadStatus } from '@/lib/leads';
import { getTakings, getForecast, VAT_THRESHOLD, VAT_REVIEW_AT, VAT_WARN_AT, type Takings, type Payment, type Forecast } from '@/lib/takings';

export const dynamic = 'force-dynamic';

const gbp0 = (n: number) => `£${Math.round(n).toLocaleString('en-GB')}`;

/** Takings over the last 12 months against the VAT registration threshold. */
function VatWatch({ t, who, f, split, fwho, people }: { people: { id: string; name: string; kind: 'supplier' | 'trade' }[]; t: Takings | 'error'; who: Map<string, { name: string; kind: string; href: string }>; f: Forecast | 'error'; split: { trades: number; suppliers: number; agencies: number; other: number }; fwho: Map<string, { name: string; kind: string; href: string }> }) {
  if (t === null) return null;
  if (t === 'error') return <p className="muted small">VAT watch: could not read takings from Stripe just now.</p>;
  const pct = Math.min(100, (t.year / VAT_THRESHOLD) * 100);
  const level = t.year >= VAT_WARN_AT || t.month >= VAT_THRESHOLD ? 'red' : t.year >= VAT_REVIEW_AT ? 'amber' : 'green';
  const colour = level === 'red' ? 'var(--danger)' : level === 'amber' ? 'var(--warn, #b54708)' : 'var(--accent, #2f6b2a)';
  return (
    <div className="panel vat-watch" style={{ borderColor: colour }}>
      <div className="vat-row">
        <strong>VAT watch</strong>
        <span>
          Takings in the last 12 months: <b>{gbp0(t.year)}</b> of {gbp0(VAT_THRESHOLD)} ({Math.round(pct)}%)
          <span className="muted small"> · last 30 days {gbp0(t.month)}</span>
        </span>
      </div>
      <div className="vat-bar"><span style={{ width: `${pct}%`, background: colour }} /></div>
      {f === 'error' ? (
        <p className="muted small" style={{ margin: '8px 0 0' }}>Estimated turnover: could not read subscriptions from Stripe just now.</p>
      ) : f ? (
        <div className="vat-row" style={{ marginTop: 8 }}>
          <strong>Estimated turnover</strong>
          <span>
            Next 12 months, if nobody leaves: <b>{gbp0(f.total)}</b> ({Math.round((f.total / VAT_THRESHOLD) * 100)}% of the threshold)
            <span className="muted small"> · trades {gbp0(split.trades)} · suppliers {gbp0(split.suppliers)}{split.agencies ? ` · agencies ${gbp0(split.agencies)}` : ''}{split.other ? ` · other ${gbp0(split.other)}` : ''} · {f.subs.length} live {f.subs.length === 1 ? 'subscription' : 'subscriptions'}</span>
          </span>
        </div>
      ) : null}
      {f && f !== 'error' && f.subs.length > 0 && (
        <details style={{ marginTop: 6 }}>
          <summary style={{ cursor: 'pointer' }}>Who makes up the estimate ({f.subs.length})</summary>
          <table className="table" style={{ marginTop: 6 }}>
            <thead><tr><th>Who</th><th>Charges in 12 months</th><th style={{ textAlign: 'right' }}>Next 12 months</th></tr></thead>
            <tbody>
              {[...f.subs].sort((a, b) => b.next12 - a.next12).map((x, i) => {
                const w = x.customer ? fwho.get(x.customer) : undefined;
                return (
                  <tr key={i}>
                    <td>{w ? <><Link href={w.href}>{w.name}</Link> <span className="muted small">({w.kind})</span></> : <span className="muted">Not matched: {x.name || x.email || 'no name in Stripe'}{x.name && x.email ? ` (${x.email})` : ''}{x.customer && <> · <a href={`https://dashboard.stripe.com/customers/${x.customer}`} target="_blank" rel="noopener">Open in Stripe</a></>}</span>}
                      {!w && x.customer && (
                        <details style={{ marginTop: 6 }}>
                          <summary className="small" style={{ cursor: 'pointer' }}>Link to a listing</summary>
                          <form method="post" action="/api/admin/link-stripe" className="small" style={{ display: 'grid', gap: 6, marginTop: 6 }}>
                            <input type="hidden" name="customer" value={x.customer} />
                            <select name="target" required defaultValue="">
                              <option value="" disabled>Choose the listing</option>
                              <optgroup label="Suppliers">{people.filter((p) => p.kind === 'supplier').map((p) => <option key={p.id} value={`supplier:${p.id}`}>{p.name}</option>)}</optgroup>
                              <optgroup label="Trades">{people.filter((p) => p.kind === 'trade').map((p) => <option key={p.id} value={`trade:${p.id}`}>{p.name}</option>)}</optgroup>
                            </select>
                            <select name="tier" defaultValue="appear"><option value="appear">Supplier plan: Appear</option><option value="match">Supplier plan: Match</option></select>
                            <button type="submit">Link and switch the plan on</button>
                          </form>
                        </details>
                      )}
                    </td>
                    <td className="small">{x.charges}</td>
                    <td style={{ textAlign: 'right' }}>£{x.next12.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
      )}
      {level === 'amber' && <p className="small" style={{ color: colour, margin: '6px 0 0' }}>Halfway to the VAT threshold. Time to review registering with your accountant.</p>}
      {level === 'red' && (
        <p className="small" style={{ color: colour, margin: '6px 0 0' }}>
          {t.year >= VAT_THRESHOLD
            ? 'Over the VAT threshold. You must register with HMRC within 30 days of the end of the month you went over, and give members 30 days’ notice.'
            : 'Close to the VAT threshold. Register now so members get their 30 days’ notice in time.'}
        </p>
      )}
      <details style={{ marginTop: 8 }}>
        <summary style={{ cursor: 'pointer' }}>Who has paid what ({t.payments.length} {t.payments.length === 1 ? 'payment' : 'payments'})</summary>
        {t.payments.length === 0 ? <p className="muted small">No card payments in the last 12 months.</p> : (
          <table className="table" style={{ marginTop: 6 }}>
            <thead><tr><th>Date</th><th>Who</th><th>For</th><th style={{ textAlign: 'right' }}>Paid</th><th style={{ textAlign: 'right' }}>Refunded</th></tr></thead>
            <tbody>
              {t.payments.map((p: Payment) => {
                const w = p.customer ? who.get(p.customer) : undefined;
                return (
                  <tr key={p.id}>
                    <td>{new Date(p.created * 1000).toLocaleDateString('en-GB')}</td>
                    <td>{w ? <><Link href={w.href}>{w.name}</Link> <span className="muted small">({w.kind})</span></> : (p.name || p.email || 'Not matched')}</td>
                    <td className="small">{p.what}</td>
                    <td style={{ textAlign: 'right' }}>£{p.paid.toFixed(2)}</td>
                    <td style={{ textAlign: 'right' }}>{p.refunded ? `£${p.refunded.toFixed(2)}` : ''}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot><tr><td colSpan={3}><strong>Total, less refunds</strong></td><td colSpan={2} style={{ textAlign: 'right' }}><strong>£{t.year.toFixed(2)}</strong></td></tr></tfoot>
          </table>
        )}
      </details>
      <p className="muted small" style={{ margin: '4px 0 0' }}>Card payments through Stripe, less refunds. The estimate adds up what every current subscription will be charged over the next 12 months at today’s prices, free trials and discounts, with no one cancelling and no new sign-ups. Updated hourly. Amber at {gbp0(VAT_REVIEW_AT)}, red at {gbp0(VAT_WARN_AT)}.</p>
      <form action="/api/admin/refresh-vat" method="post" style={{ marginTop: 6 }}><button type="submit">Refresh these figures from Stripe now</button></form>
    </div>
  );
}

const TABS = [
  { key: 'pending_review', label: 'Awaiting approval' },
  { key: 'started', label: 'Signed up, details not sent' },
  { key: 'recheck', label: 'Changes to check' },
  { key: 'expiring', label: 'Expiring or expired' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'suspended', label: 'Suspended' },
];

/** Paid or free, in plain words, for the admin list. */
function memberLabel(r: { founding_member: boolean; subscription_status: string; free_listing: boolean | null; billing_interval: string | null }) {
  const per = r.billing_interval === 'month' ? ' (monthly)' : r.billing_interval === 'year' ? ' (yearly)' : '';
  if (r.founding_member) return <strong>Free (founding)</strong>;
  if (r.subscription_status === 'active') return <strong>Paid{per}</strong>;
  if (r.subscription_status === 'trialing') return <strong>Paid, free trial{per}</strong>;
  if (r.subscription_status === 'past_due') return <strong className="warn">Paid, payment failed</strong>;
  if (r.subscription_status === 'cancelled') return <span className="muted">Cancelled</span>;
  if (r.free_listing) return 'Free listing';
  return <span className="muted">Not chosen yet</span>;
}

export default async function AdminQueue({ searchParams }: { searchParams: Promise<{ status?: string; leads?: string; deleted?: string; delete_error?: string; linked?: string; link_error?: string; followup?: string; demo?: string; demo_error?: string }> }) {
  const sp = await searchParams;
  const { status: s, leads: leadsMsg } = sp;
  const status = TABS.some((t) => t.key === s) ? s! : 'pending_review';

  // Approved listings with insurance or an accreditation due within 30 days, or already expired
  const { data: live } = await db()
    .from('businesses')
    .select('id, created_at, trading_name, business_type, company_number, base_postcode, email, pl_expiry, el_expiry, el_cover_amount, accreditations, accreditation_expiries')
    .eq('status', 'approved')
    .limit(2000);
  const expiring = (live ?? [])
    .map((b) => {
      const due = expiryItems({ ...b, accreditation_expiries: b.accreditation_expiries as Expiries })
        .map((i) => ({ ...i, days: daysUntil(i.expiry) }))
        .filter((i) => i.days <= 30)
        .sort((x, y) => x.days - y.days);
      return { ...b, due };
    })
    .filter((b) => b.due.length > 0)
    .sort((x, y) => x.due[0].days - y.due[0].days);

  // "recheck" is approved listings with changes waiting for a look; the rest are statuses
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scope = (q: any, key: string) =>
    key === 'recheck' ? q.eq('status', 'approved').eq('recheck_required', true) : q.eq('status', key === 'expiring' ? '__none__' : key);

  const [{ data: rows }, counts]: [{ data: { id: string; created_at: string; trading_name: string; business_type: string; company_number: string | null; base_postcode: string; email: string; pl_expiry: string | null; founding_member: boolean; subscription_status: string; free_listing: boolean | null; billing_interval: string | null; nudge_count: number | null; stuck_at: string | null; stuck_note: string | null }[] | null }, Record<string, number>] = await Promise.all([
    scope(
      db()
        .from('businesses')
        .select('id, created_at, trading_name, business_type, company_number, base_postcode, email, pl_expiry, founding_member, subscription_status, free_listing, billing_interval, nudge_count, stuck_at, stuck_note'),
      status
    )
      .order('created_at', { ascending: status === 'pending_review' || status === 'recheck' })
      .limit(200),
    Promise.all(
      TABS.map(async (t) => {
        const { count } = await scope(db().from('businesses').select('id', { count: 'exact', head: true }), t.key);
        return [t.key, t.key === 'expiring' ? expiring.length : count ?? 0] as const;
      })
    ).then((x) => Object.fromEntries(x)),
  ]);

  // New supplier submissions and unanswered enquiries, so they are visible from the main admin screen
  const [{ count: newSuppliers }, { count: newEnquiries }] = await Promise.all([
    db().from('suppliers').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    db().from('service_enquiries').select('id', { count: 'exact', head: true }).eq('handled', false),
  ]);
  const waiting = (newSuppliers ?? 0) + (newEnquiries ?? 0);
  const { count: seekersWaiting = 0 } = await db().from('job_seekers').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  const { count: agenciesWaiting = 0 } = await db().from('agencies').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  const { count: agencyVacsWaiting = 0 } = await db().from('vacancies').select('id', { count: 'exact', head: true }).eq('status', 'pending').not('agency_id', 'is', null);
  const { count: tendersWaiting = 0 } = await db().from('contractor_jobs').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  const { count: contractorsWaiting = 0 } = await db().from('contractor_companies').select('id', { count: 'exact', head: true }).eq('status', 'pending');

  // Compliance pack certificates waiting for a check, grouped by listing
  const { data: packPending } = await db().from('compliance_docs').select('business_id, title').eq('status', 'pending').is('archived_at', null).limit(500);
  const packIds = [...new Set((packPending ?? []).map((d) => d.business_id as string))];
  const { data: packBiz } = packIds.length
    ? await db().from('businesses').select('id, trading_name').in('id', packIds)
    : { data: [] as { id: string; trading_name: string }[] };

  const [takings, forecast] = await Promise.all([getTakings(), getForecast()]);
  const { data: ls } = await db().from('site_settings').select('value').eq('key', 'leads_status').maybeSingle();
  const leadStatus = (ls?.value ?? null) as LeadStatus | null;
  // Match Stripe customers to the trade or supplier they belong to
  const who = new Map<string, { name: string; kind: string; href: string }>();
  if (takings && takings !== 'error' && takings.payments.length) {
    const ids = [...new Set(takings.payments.map((p) => p.customer).filter(Boolean))] as string[];
    const [{ data: bs }, { data: ss }] = await Promise.all([
      db().from('businesses').select('id, trading_name, stripe_customer_id').in('stripe_customer_id', ids),
      db().from('suppliers').select('id, name, stripe_customer_id').in('stripe_customer_id', ids),
    ]);
    for (const b of bs ?? []) who.set(b.stripe_customer_id as string, { name: b.trading_name as string, kind: 'trade', href: `/admin/${b.id}` });
    for (const x of ss ?? []) who.set(x.stripe_customer_id as string, { name: x.name as string, kind: 'supplier', href: '/admin/resources' });
  }

  // Split the 12-month estimate into trades and suppliers by matching Stripe customers
  const split = { trades: 0, suppliers: 0, agencies: 0, other: 0 };
  const fwho = new Map<string, { name: string; kind: string; href: string }>();
  if (forecast && forecast !== 'error' && forecast.subs.length) {
    const ids = [...new Set(forecast.subs.map((x) => x.customer).filter(Boolean))] as string[];
    const [{ data: bs }, { data: ss }] = await Promise.all([
      db().from('businesses').select('id, trading_name, stripe_customer_id').in('stripe_customer_id', ids),
      db().from('suppliers').select('id, name, stripe_customer_id').in('stripe_customer_id', ids),
    ]);
    for (const b of bs ?? []) fwho.set(b.stripe_customer_id as string, { name: b.trading_name as string, kind: 'trade', href: `/admin/${b.id}` });
    for (const x of ss ?? []) fwho.set(x.stripe_customer_id as string, { name: x.name as string, kind: 'supplier', href: '/admin/resources' });
    // Subscriptions whose customer id is not stored on any listing: try the Stripe email instead
    const emails = [...new Set(forecast.subs.filter((x) => x.customer && !fwho.has(x.customer) && x.email).map((x) => x.email!.toLowerCase()))];
    if (emails.length) {
      const [{ data: eb }, { data: es }, { data: ea }] = await Promise.all([
        db().from('businesses').select('id, trading_name, email').in('email', emails),
        db().from('suppliers').select('id, name, email').in('email', emails),
        db().from('agencies').select('id, name, email').in('email', emails),
      ]);
      for (const x of forecast.subs) {
        if (!x.customer || fwho.has(x.customer) || !x.email) continue;
        const e = x.email.toLowerCase();
        const b = (eb ?? []).find((r) => (r.email as string).toLowerCase() === e);
        const su = (es ?? []).find((r) => (r.email as string).toLowerCase() === e);
        const ag = (ea ?? []).find((r) => (r.email as string).toLowerCase() === e);
        if (b) fwho.set(x.customer, { name: b.trading_name as string, kind: 'trade', href: `/admin/${b.id}` });
        else if (su) fwho.set(x.customer, { name: su.name as string, kind: 'supplier', href: '/admin/resources' });
        else if (ag) fwho.set(x.customer, { name: ag.name as string, kind: 'agency', href: '/admin/agencies' });
      }
    }
    const tradeIds = new Set((bs ?? []).map((b) => b.stripe_customer_id as string));
    const supplierIds = new Set((ss ?? []).map((x) => x.stripe_customer_id as string));
    for (const x of forecast.subs) {
      const kind = x.customer ? fwho.get(x.customer)?.kind : undefined;
      if (kind === 'trade' || (x.customer && tradeIds.has(x.customer))) split.trades += x.next12;
      else if (kind === 'supplier' || (x.customer && supplierIds.has(x.customer))) split.suppliers += x.next12;
      else if (kind === 'agency') split.agencies += x.next12;
      else split.other += x.next12;
    }
  }

  // Free-check page counts (last 30 days) and the follow-up email switch. Both ignore a missing table.
  const since30 = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data: ev } = await db().from('plan_choice_events').select('event').gte('created_at', since30).limit(5000);
  const evCount = (k: string) => (ev ?? []).filter((e) => e.event === k).length;
  const { data: fu } = await db().from('site_settings').select('value').eq('key', 'free_followup').maybeSingle();
  const followupOn = fu?.value === 'on';
  const demo = await demoState().catch(() => ({ on: false, since: null as string | null }));

  // Emails that failed even after retrying (last 7 days). Ignored if the table is not there yet.
  const { data: failed } = await db().from('email_failures').select('created_at, to_email, subject, error').gte('created_at', new Date(Date.now() - 7 * 86_400_000).toISOString()).order('created_at', { ascending: false }).limit(10);

  // Listings an unmatched Stripe payment could be linked to
  let people: { id: string; name: string; kind: 'supplier' | 'trade' }[] = [];
  if (forecast && forecast !== 'error' && forecast.subs.some((x) => x.customer && !fwho.has(x.customer))) {
    const [{ data: ps }, { data: pb }] = await Promise.all([
      db().from('suppliers').select('id, name').order('name'),
      db().from('businesses').select('id, trading_name').neq('status', 'draft').order('trading_name'),
    ]);
    people = [
      ...(ps ?? []).map((x) => ({ id: x.id as string, name: x.name as string, kind: 'supplier' as const })),
      ...(pb ?? []).map((x) => ({ id: x.id as string, name: x.trading_name as string, kind: 'trade' as const })),
    ];
  }

  return (
    <div>
      <section className="small" style={{ margin: '0 0 12px' }}>
        <strong>Before you choose free, last 30 days:</strong> {evCount('view')} views, {evCount('go')} chose verified, {evCount('free')} chose free.
        <form method="post" action="/api/admin/free-followup" style={{ display: 'inline', marginLeft: 10 }}>
          <input type="hidden" name="on" value={followupOn ? '0' : '1'} />
          Free follow-up email is <strong>{followupOn ? 'ON' : 'OFF'}</strong>. <button type="submit" className="link">{followupOn ? 'Switch off' : 'Switch on'}</button>
        </form>
        {sp.followup && <> Saved.</>}
      </section>
      <section className="small" style={{ margin: '0 0 12px' }}>
        <strong>Demo accounts:</strong> <strong>{demo.on ? 'ON' : 'OFF'}</strong> <Link href="/admin/demo">info</Link> · <a href="/api/admin/demo/pack">Download demo pack</a>
        <form method="post" action="/api/admin/demo" style={{ display: 'inline', marginLeft: 10 }}>
          <input type="hidden" name="on" value={demo.on ? '0' : '1'} />
          <button type="submit" className="link">{demo.on ? 'Switch off' : 'Switch on'}</button>
        </form>
        {demo.on ? (
          <> Trade: {DEMO_TRADE.email} / {DEMO_TRADE.password}. Supplier: {DEMO_SUPPLIER.email} / {DEMO_SUPPLIER.password}. Recruiters: {DEMO_RECRUITER_EMAILS.join(', ')} / {DEMO_RECRUITER.password}. They show in searches while on, and switch off by themselves after {DEMO_MAX_HOURS} hours.</>
        ) : (
          <> Off: hidden from search and cannot log in. Switching on creates them the first time.</>
        )}
        {sp.demo && <> Saved.</>}
        {sp.demo_error && <span className="err"> Could not switch: {sp.demo_error}</span>}
      </section>
      {(failed ?? []).length > 0 && (
        <details open className="err-box" style={{ margin: '0 0 12px' }}>
          <summary><strong>{(failed ?? []).length} email{(failed ?? []).length === 1 ? '' : 's'} failed to send in the last 7 days</strong></summary>
          <ul className="small" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {(failed ?? []).map((f, i) => <li key={i}>{new Date(f.created_at as string).toLocaleString('en-GB')}: {f.subject as string} to {f.to_email as string}{f.error ? ` (${String(f.error).slice(0, 120)})` : ''}</li>)}
          </ul>
        </details>
      )}
      {sp.linked && <p className="ok-box">Linked to {sp.linked}. Stripe will confirm in a moment and their plan switches on.</p>}
      {sp.link_error && <p className="err big">{sp.link_error}</p>}
      <VatWatch t={takings} who={who} f={forecast} split={split} fwho={fwho} people={people} />
      <div className="admin-head">
        <h1>Admin</h1>
        {sp.deleted && <p className="ok-box">Deleted {sp.deleted}.</p>}
        {sp.delete_error && <p className="err big">{sp.delete_error}</p>}
        <form action="/api/admin/leads-import" method="post" className="inline">
          <input type="hidden" name="days" value="14" />
          <button type="submit">Fetch leads now (last 14 days)</button>
        </form>
        <Link href="/admin/tenders">
          Member tenders
          {(tendersWaiting ?? 0) > 0 && <span className="count"> {tendersWaiting} waiting</span>}
        </Link>
        <Link href="/admin/contractors">
          Main contractors
          {(contractorsWaiting ?? 0) > 0 && <span className="count"> {contractorsWaiting} waiting</span>}
        </Link>
        <Link href="/admin/agencies">
          Recruitment agencies
          {((agenciesWaiting ?? 0) + (agencyVacsWaiting ?? 0)) > 0 && <span className="count"> {(agenciesWaiting ?? 0) + (agencyVacsWaiting ?? 0)} waiting</span>}
        </Link>
        <Link href="/admin/workers">
          Job seekers
          {(seekersWaiting ?? 0) > 0 && <span className="count"> {seekersWaiting} waiting</span>}
        </Link>
        <Link href="/admin/usage">Tool usage</Link>
        <Link href="/admin/cancellations">Cancellations</Link>
        <Link href="/admin/ai-usage">AI connector</Link>
        <Link href="/admin/waitlist">Waiting list</Link>
        <Link href="/admin/newsletter">Newsletter</Link>
        <Link href="/admin/vacancies">Vacancies</Link>
        <Link href="/admin/admins">Admins</Link>
        <Link href="/admin/codes">Discount codes</Link>
        <Link href="/admin/partners">Partners</Link>
        <Link href="/admin/prices">Prices</Link>
        <Link href="/coverage">Coverage map</Link>
        <Link href="/admin/resources">
          Suppliers, enquiries and Help Hub
          {waiting > 0 && <span className="count"> {waiting} waiting</span>}
        </Link>
      </div>
      {leadsMsg && <p className="ok-box">{leadsMsg}</p>}
      {leadStatus && (
        <details className="panel" style={{ borderColor: Object.values(leadStatus.sources).some((x) => !x.ok) ? 'var(--danger)' : undefined }}>
          <summary style={{ cursor: 'pointer' }}>
            <strong>Lead sources</strong>: last run {new Date(leadStatus.at).toLocaleString('en-GB')}, {leadStatus.saved} leads saved,{' '}
            {Object.values(leadStatus.sources).filter((x) => !x.ok).length ? <span className="err">{Object.values(leadStatus.sources).filter((x) => !x.ok).length} source(s) failing</span> : 'all sources working'}
          </summary>
          <table className="table" style={{ marginTop: 6 }}>
            <thead><tr><th>Source</th><th>Last run</th><th>Last worked</th></tr></thead>
            <tbody>
              {Object.entries(leadStatus.sources).map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td className={v.ok ? '' : 'err'}>{v.ok ? '✓ ' : '✗ '}{v.note}</td>
                  <td className="small">{leadStatus.lastOk[k] ? new Date(leadStatus.lastOk[k]).toLocaleString('en-GB') : 'never'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
      {packIds.length > 0 && (
        <div className="panel" style={{ borderColor: 'var(--warn)' }}>
          <strong>Compliance pack certificates to check: {packPending!.length}</strong>
          <ul className="docs">
            {(packBiz ?? []).map((b) => (
              <li key={b.id}><Link href={`/admin/${b.id}#pack`}>{b.trading_name}</Link>
                <span className="muted small"> {packPending!.filter((d) => d.business_id === b.id).map((d) => d.title).join(', ')}</span></li>
            ))}
          </ul>
        </div>
      )}
      <nav className="tabs">
        {TABS.map((t) => (
          <Link key={t.key} href={`/admin?status=${t.key}`} className={t.key === status ? 'on' : ''}>
            {t.label} <span className="count">{counts[t.key]}</span>
          </Link>
        ))}
      </nav>

      {status === 'expiring' ? (
        !expiring.length ? <p className="muted">Nothing due in the next 30 days.</p> : (
          <table className="table">
            <thead><tr><th>Business</th><th>Due</th></tr></thead>
            <tbody>
              {expiring.map((b) => (
                <tr key={b.id}>
                  <td><Link href={`/admin/${b.id}`}>{b.trading_name}</Link><br /><span className="muted small">{b.email}</span></td>
                  <td>{b.due.map((i) => (
                    <div key={i.key} className={i.days < 0 ? 'warn' : ''}>
                      {i.label}: {i.days < 0 ? `expired ${fmtDate(i.expiry)}` : `${fmtDate(i.expiry)} (${i.days} days)`}
                    </div>
                  ))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      ) : !rows?.length ? (
        <p className="muted">Nothing here.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Submitted</th><th>Business</th><th>Type</th><th>Postcode</th><th>Membership</th><th>PL expiry</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{new Date(r.created_at).toLocaleDateString('en-GB')}</td>
                <td><Link href={`/admin/${r.id}`}>{r.trading_name}</Link>{r.stuck_at && <> <span className="status rejected">needs help</span></>}<br /><span className="muted small">{r.email}</span>
                  {r.stuck_at && <><br /><span className="small" style={{ color: '#b4532a' }}>Pressed &ldquo;I&rsquo;m stuck&rdquo; {new Date(r.stuck_at).toLocaleDateString('en-GB')}{r.stuck_note ? `: ${r.stuck_note}` : ''}</span></>}
                  {status === 'started' && !r.stuck_at && <><br /><span className="muted small">{r.nudge_count ? `${r.nudge_count} reminder${r.nudge_count > 1 ? 's' : ''} sent` : 'no reminder yet'}</span></>}</td>
                <td>{r.business_type === 'ltd' ? `Ltd ${r.company_number}` : 'Sole trader'}</td>
                <td>{r.base_postcode}</td>
                <td>{memberLabel(r)}</td>
                <td>{r.pl_expiry ? new Date(r.pl_expiry).toLocaleDateString('en-GB') : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
