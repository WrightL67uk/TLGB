import Link from 'next/link';
import { hasPassword } from '@/lib/passwords';
import { notFound, redirect } from 'next/navigation';
import { db, photoUrl } from '@/lib/supabase';
import { ownedBusiness, DOC_TYPE_LABEL } from '@/lib/account';
import AccountEditor from './AccountEditor';
import { expiryItems, daysUntil, fmtDate } from '@/lib/expiries';
import { isPaid, unverifiedReason, type Pending, planChosen } from '@/lib/membership';
import { accreditationLabel } from '@/lib/config';
import { stripeEnabled } from '@/lib/stripe';
import { PAID_STATUSES } from '@/lib/membership';
import { getPricing, bandPrice, bandsWithPrices, PLAN_INFO, type PlanKey } from '@/lib/pricing';
import { CORE_COUNT, DOC_TYPES } from '@/lib/complianceTypes';
import { PQQ_COUNTABLE } from '@/lib/pqq';
import '../../compliance.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My listing | TLGB' };

const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB');

export default async function ListingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ paid?: string; billing?: string; sent?: string; logo?: string }> }) {
  const { id } = await params;
  const { paid: justPaid, billing: billingMsg, sent: justSent, logo: logoMsg } = await searchParams;
  const own = await ownedBusiness(id);
  if (!own.ok) {
    if (own.status === 401) redirect('/login');
    notFound();
  }
  const b = own.business;
  const pricing = await getPricing();
  const passwordSet = await hasPassword(b.email);
  const band = bandPrice(pricing, b.turnover_band);
  // Quick sign-ups that haven't sent their details yet carry on where they left off
  if (b.status === 'started') {
    redirect(pricing.mode === 'membership' && !planChosen(b) ? `/account/${b.id}/plan` : `/account/${b.id}/details`);
  }
  // Free, monthly or yearly: approved listings that have not chosen yet go to the plan screen first
  if (pricing.mode === 'membership' && b.status === 'approved' && !planChosen(b) && b.subscription_status !== 'cancelled' && !justPaid) {
    redirect(`/account/${b.id}/plan`);
  }

  const [{ data: docs }, { data: photos }, { count: listingCount }, { data: packDocs }, { count: packLinks }, { count: pqqCount }] = await Promise.all([
    db().from('business_documents').select('id, doc_type, file_name, created_at').eq('business_id', b.id).order('created_at', { ascending: false }),
    db().from('business_photos').select('id, storage_path').eq('business_id', b.id).order('sort_order'),
    db().from('businesses').select('id', { count: 'exact', head: true }).eq('email', own.email).neq('status', 'draft'),
    db().from('compliance_docs').select('doc_type, status').eq('business_id', b.id).is('archived_at', null),
    db().from('pack_links').select('id', { count: 'exact', head: true }).eq('business_id', b.id).is('revoked_at', null),
    db().from('pqq_answers').select('key', { count: 'exact', head: true }).eq('business_id', b.id),
  ]);
  const packFilled = DOC_TYPES.filter((t) => t.core && (packDocs ?? []).some((d) => d.doc_type === t.key && d.status !== 'rejected')).length;
  const packWaiting = (packDocs ?? []).filter((d) => d.status === 'pending').length;

  const logoPath = (b as { logo_path?: string | null }).logo_path ?? null;
  const today = new Date();
  const pend: Pending = b.pending_dates ?? {};
  const pendingList = [
    ...(pend.pl ? [`Public liability to ${fmtDate(pend.pl.expiry)}`] : []),
    ...(pend.el ? [pend.el.expiry ? `Employers liability to ${fmtDate(pend.el.expiry)}` : 'Employers liability'] : []),
    ...Object.entries(pend.acc ?? {}).map(([a, v]) => `${accreditationLabel(a)}${v ? ` to ${fmtDate(v)}` : ''}`),
  ];
  const reason = b.status === 'approved' ? unverifiedReason(b) : null;
  const plDays = b.pl_expiry ? Math.ceil((new Date(b.pl_expiry).getTime() - today.getTime()) / 86_400_000) : null;

  return (
    <div className="narrow">
      <div className="account-head">
        <div>
          {(listingCount ?? 0) > 1 && <p className="small"><Link href="/account">All my listings</Link></p>}
          <h1>{b.trading_name}</h1>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link href={`/account/password?back=/account/${b.id}`} className="small">{passwordSet ? 'Change password' : 'Set a password'}</Link>
          <form action="/api/auth/logout" method="post"><button type="submit">Log out</button></form>
        </div>
      </div>
      {!passwordSet && (
        <p className="ok-box small">Log in faster next time: <Link href={`/account/password?back=/account/${b.id}`}>set a password</Link> and use it with your email.</p>
      )}

      {pricing.mode === 'membership' && b.status === 'approved' && b.free_listing && !isPaid(b) && (
        <div className="panel upgrade-panel">
          <p style={{ margin: 0 }}>
            <strong>You are on the free listing, shown to contractors as Unverified.</strong>{' '}
            Verified members get the badge, appear first, and see every lead and contractor job.
          </p>
          <p style={{ margin: '10px 0 0' }}>
            <Link href={`/account/${b.id}/plan`} className="primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
              {pricing.membership.trial_days > 0 && !b.stripe_subscription_id ? `Start ${pricing.membership.trial_days} day free trial` : 'Get verified'}
            </Link>
            <span className="muted small"> From &pound;{pricing.membership.monthly} a month. Cancel any time.</span>
          </p>
        </div>
      )}

      <section className="panel status-panel">
        {b.status === 'approved' && (
          <p><span className="status approved">Live</span> Your listing is showing in search.{' '}
            <Link href={`/b/${b.id}`}>View your public page</Link></p>
        )}
        {b.status === 'pending_review' && (
          <p><span className="status pending_review">Waiting for approval</span> {justSent ? 'Thank you, your details are with us. ' : ''}We check every business by hand, usually within one working day, and email you as soon as you are live.</p>
        )}
        {b.status === 'pending_review' && !b.stripe_subscription_id && !PAID_STATUSES.includes(b.subscription_status) && pricing.mode === 'membership' && pricing.membership.trial_days > 0 && (
          <p className="small">Want to go verified now? <Link href={`/account/${b.id}/plan`}>Start your {pricing.membership.trial_days}-day free trial</Link>. Nothing is charged until it ends, and you are not charged at all if we cannot approve your listing.</p>
        )}
        {b.status === 'rejected' && (
          <>
            <p><span className="status rejected">Not approved</span> {b.rejection_reason ? <>Reason: {b.rejection_reason}</> : null}</p>
            <p>Fix the problem below and save. Your listing then comes back to us for another look.</p>
          </>
        )}
        {b.status === 'suspended' && (
          <p><span className="status suspended">Suspended</span> Your listing is hidden. Reply to any of our emails to sort it out.</p>
        )}
        {b.status === 'approved' && b.recheck_required && (
          <p className="muted">We are checking your recent changes. Your listing stays live while we do.</p>
        )}
        {reason === 'insurance' && (
          <p className="warn">
            Your insurance has expired, so your listing shows as <strong>Unverified</strong> and is hidden from anyone searching for verified members only.
            {pend.pl || pend.el ? ' We have your new details and will check the certificate shortly.' : ' Upload your new certificate under Documents and enter the new expiry date below.'}
          </p>
        )}
        {pendingList.length > 0 && (
          <p className="muted">Waiting for us to check the certificate: {pendingList.join('; ')}. These count on your listing once we have confirmed them, usually within two working days.</p>
        )}
        {plDays !== null && plDays >= 0 && plDays <= 30 && (
          <p className="warn">Your public liability insurance expires on {fmt(b.pl_expiry!)}. Upload your renewed certificate before then to stay listed.</p>
        )}
        {expiryItems(b).filter((i) => i.key !== 'public_liability').map((i) => {
          const days = daysUntil(i.expiry);
          if (days > 30) return null;
          return (
            <p className="warn" key={i.key}>
              {days < 0
                ? <>{i.label} expired on {fmtDate(i.expiry)}{i.key.startsWith('acc:') ? ', so it no longer shows on your listing' : ''}. Upload the renewed certificate under Documents and enter the new date below.</>
                : <>{i.label} expires on {fmtDate(i.expiry)}. Upload the renewed certificate under Documents and enter the new date below.</>}
            </p>
          );
        })}
      </section>

      {b.status === 'approved' && (
        <section className="panel membership-panel" id="membership">
          <h2>Membership</h2>
          {justPaid && <p className="ok-box">Thank you. Your payment has gone through and your membership will show as active in a moment.</p>}
          {billingMsg && <p className="warn">{billingMsg}</p>}
          {b.founding_member ? (
            <p><span className="status approved">Founding member</span> Your listing and every member tool are free.</p>
          ) : isPaid(b) ? (
            <>
              <p>
                <span className="status approved">{b.subscription_status === 'trialing' ? 'Free trial' : b.subscription_status === 'past_due' ? 'Payment due' : 'Active'}</span>{' '}
                {pricing.mode === 'plans' && b.plan && <strong>{PLAN_INFO[b.plan === 'pro' ? 'pro' : 'verified'].label} plan. </strong>}
                {b.billing_interval && pricing.mode !== 'plans' && <strong>Verified, paid {b.billing_interval === 'month' ? 'monthly' : 'yearly'}. </strong>}
                {b.paid_until && <>{b.subscription_status === 'trialing' ? 'Trial ends' : 'Renews'} on {fmt(b.paid_until)}.</>}
                {b.subscription_status === 'past_due' && <> Your last payment did not go through. Update your card to keep your listing live.</>}
              </p>
              {b.stripe_customer_id && (
                <form method="post" action="/api/billing/portal">
                  <input type="hidden" name="business_id" value={b.id} />
                  <button type="submit">Manage billing</button>
                  <span className="muted small"> Change your card or download invoices.</span>
                </form>
              )}
              {b.stripe_customer_id && b.stripe_subscription_id && (
                <p className="small" style={{ marginTop: 10 }}><Link href={`/account/${b.id}/cancel`}>Cancel my membership</Link></p>
              )}
              {pricing.mode === 'plans' && b.plan === 'verified' && b.stripe_subscription_id && stripeEnabled() && (
                <form method="post" action="/api/billing/upgrade" style={{ marginTop: 12 }}>
                  <input type="hidden" name="business_id" value={b.id} />
                  <p className="small">{PLAN_INFO.pro.blurb} <strong>&pound;{pricing.plans.pro} a year.</strong></p>
                  <button type="submit" className="primary">Upgrade to Pro</button>
                  <span className="muted small"> You pay the difference for the rest of this membership year now, then &pound;{pricing.plans.pro} at renewal.</span>
                </form>
              )}
            </>
          ) : pricing.mode === 'membership' ? (
            <>
              <p>
                {b.free_listing && b.subscription_status !== 'cancelled'
                  ? <><span className="status pending">Free listing</span> You appear in search as <strong>Unverified</strong>. Go verified to get the badge, every lead and contractor job, and the member tools.</>
                  : b.subscription_status === 'cancelled'
                  ? 'Your membership has ended, so your listing shows as Unverified. Renew to become verified again.'
                  : 'Your listing is approved. Choose how you want to be listed.'}
              </p>
              <Link href={`/account/${b.id}/plan`} className="primary" style={{ display: "inline-block", textDecoration: "none" }}>{b.free_listing || b.subscription_status === 'cancelled' ? 'See verified options' : 'Choose how you are listed'}</Link>
              {pricing.membership.trial_days > 0 && !b.stripe_subscription_id && <span className="muted small"> {pricing.membership.trial_days} days free, from &pound;{pricing.membership.monthly} a month.</span>}
            </>
          ) : (
            <>
              <p>
                {b.subscription_status === 'cancelled' ? 'Renew your membership to show as verified again' : 'Your listing is approved. Start your membership to appear in search'}
                {pricing.mode === 'plans' ? '. Choose your plan:' : <> and get the full leads feed, the supply chain finder and the Help Hub.</>}
                {pricing.mode === 'bands' && band && <> Your price is <strong>&pound;{band.price} a year</strong> for the {band.label} turnover band.</>}
              </p>
              {stripeEnabled() && pricing.mode === 'plans' ? (
                <div className="plan-choice" style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', margin: '8px 0' }}>
                  {(['verified', 'pro'] as PlanKey[]).map((k) => (
                    <form key={k} method="post" action="/api/billing/checkout" className="panel" style={{ margin: 0 }}>
                      <input type="hidden" name="business_id" value={b.id} />
                      <input type="hidden" name="plan" value={k} />
                      <h3 style={{ marginTop: 0 }}>{PLAN_INFO[k].label} <span className="muted">&pound;{pricing.plans[k]} a year</span></h3>
                      <p className="small">{PLAN_INFO[k].blurb}</p>
                      <button type="submit" className={k === 'pro' ? 'primary' : undefined}>Choose {PLAN_INFO[k].label}</button>
                    </form>
                  ))}
                  <p className="muted small" style={{ gridColumn: '1 / -1', margin: 0 }}>Secure card payment through Stripe. Renews yearly; cancel any time. You can move from Verified to Pro later.</p>
                </div>
              ) : stripeEnabled() ? (
                <form method="post" action="/api/billing/checkout">
                  <input type="hidden" name="business_id" value={b.id} />
                  <button type="submit" className="primary">{b.subscription_status === 'cancelled' ? 'Renew membership' : 'Start membership'}</button>
                  <span className="muted small"> Secure card payment through Stripe. Renews yearly; cancel any time.</span>
                </form>
              ) : (
                <p className="muted">Online payment is not switched on yet. We will be in touch to set up your membership.</p>
              )}
              {b.subscription_status === 'cancelled' && <p className="warn">Your membership has ended, so your listing shows as <strong>Unverified</strong> and is hidden from anyone searching for verified members only. Renew to become verified again.</p>}
            </>
          )}
        </section>
      )}

      {b.status === 'approved' && isPaid(b) && (
        <section className="panel">
          <h2>Your verified badge</h2>
          <div className="cp-summary">
            <p>Put the verified member badge on your website, linked to your listing. We give you the code to paste in.</p>
            <Link href={`/account/${b.id}/badge`} className="sq sq-rust">Get my badge</Link>
          </div>
        </section>
      )}

      <section className="panel" id="logo">
        <h2>Your logo</h2>
        {logoMsg && (logoMsg === 'saved' || logoMsg === 'removed'
          ? <p className="ok-box">{logoMsg === 'saved' ? 'Logo saved.' : 'Logo removed.'}</p>
          : <p className="err">{logoMsg.slice(0, 200)}</p>)}
        <p className="muted">Verified members have their logo shown next to their name in search results and on their listing. JPG, PNG or WebP, under 2MB. Square logos look best.</p>
        {logoPath && <p><img src={photoUrl(logoPath)} alt="Your logo" className="listing-logo" /></p>}
        <form method="post" action="/api/account/logo" encType="multipart/form-data" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input type="hidden" name="business_id" value={b.id} />
          <input type="file" name="logo" accept="image/jpeg,image/png,image/webp" required />
          <button type="submit">{logoPath ? 'Replace logo' : 'Add logo'}</button>
        </form>
        {logoPath && (
          <form method="post" action="/api/account/logo" style={{ marginTop: 8 }}>
            <input type="hidden" name="business_id" value={b.id} />
            <input type="hidden" name="action" value="remove" />
            <button type="submit" className="linkish small">Remove logo</button>
          </form>
        )}
      </section>

      {b.status === 'approved' && (
        <section className="panel">
          <h2>Compliance pack</h2>
          {isPaid(b) ? (
            <div className="cp-summary">
              <p>
                {packFilled} of {CORE_COUNT} documents added{packLinks ? <>, {packLinks} share link{packLinks === 1 ? '' : 's'}</> : null}.
                {packWaiting > 0 && <> {packWaiting} waiting for our check.</>}
                <br /><span className="muted small">Insurance, accreditations, RAMS and policies in one place, with one link to send contractors.</span>
              </p>
              <Link href={`/account/${b.id}/compliance`} className="sq sq-rust">Open compliance pack</Link>
            </div>
          ) : (
            <p className="muted">Keep your insurance, accreditations, RAMS and policies in one place and send contractors one link. Included with membership.</p>
          )}
        </section>
      )}

      {b.status === 'approved' && isPaid(b) && (
        <section className="panel">
          <h2>PQQ answer bank</h2>
          <div className="cp-summary">
            <p>
              {Math.min(pqqCount ?? 0, PQQ_COUNTABLE.length)} of {PQQ_COUNTABLE.length} answers saved.
              <br /><span className="muted small">Save your answers to the questions every questionnaire and supplier portal asks, then copy them in seconds.</span>
            </p>
            <Link href={`/account/${b.id}/pqq`} className="sq sq-rust">Open answer bank</Link>
          </div>
        </section>
      )}

      {b.status === 'approved' && isPaid(b) && (
        <section className="panel">
          <h2>Team and training</h2>
          <div className="cp-summary">
            <p>
              Record your team&apos;s CSCS cards, plant tickets, PA1/PA6 and first aid. We remind you 60 days before anything runs out and build your training matrix.
            </p>
            <Link href={`/account/${b.id}/team`} className="sq sq-rust">Open team and training</Link>{' '}
            <Link href={`/account/${b.id}/rams`} className="sq sq-rust">Quick Sign for RAMS</Link>
            {b.status === 'approved' && <Link href={`/account/${b.id}/badge`} className="sq">Get your website badge</Link>}
          </div>
        </section>
      )}

      {b.status === 'approved' && isPaid(b) && (
        <section className="panel">
          <h2>Your free website</h2>
          <div className="cp-summary">
            <p>
              A three-page website at your own tlgb.co.uk address, written from your listing, with your photos, checked paperwork and an enquiry form.
            </p>
            <Link href={`/account/${b.id}/website`} className="sq sq-rust">Open my website</Link>
          </div>
        </section>
      )}

      {b.status === 'approved' && isPaid(b) && (
        <section className="panel">
          <h2>Estimates</h2>
          <div className="cp-summary">
            <p>
              Send one list of plants or materials to several suppliers at once. They price it online and you compare every estimate side by side, delivery included.
            </p>
            <Link href={`/account/${b.id}/quotes`} className="sq sq-rust">Open estimate requests</Link>
          </div>
        </section>
      )}

      {b.status === 'approved' && isPaid(b) && (
        <section className="panel">
          <h2>Vacancies</h2>
          <div className="cp-summary">
            <p>
              Post jobs on the public Recruitment page. Job seekers whose profile matches get an email the day you post. {b.vacancy_limit ?? 5} posts included.
            </p>
            <Link href={`/account/${b.id}/vacancies`} className="sq sq-rust">Open my vacancies</Link>
          </div>
        </section>
      )}

      {b.status === 'approved' && isPaid(b) && (
        <section className="panel">
          <h2>Payment tracker</h2>
          <div className="cp-summary">
            <p>
              Log each application and we work out every Construction Act deadline, warn you when a payment notice is missed or a payment is late, track retentions and write the notices for you.
            </p>
            <Link href={`/account/${b.id}/payments`} className="sq sq-rust">Open payment tracker</Link>
          </div>
        </section>
      )}

      {b.status === 'approved' && (
        <section className="panel" id="job-alerts">
          <h2>Jobs from main contractors</h2>
          {isPaid(b) ? (
            <div className="cp-summary">
              <p>
                Job emails are <strong>{(b as { job_alerts?: boolean }).job_alerts === false ? 'off' : 'on'}</strong>. We email you when a main contractor posts a job that matches your trades, area, insurance and accreditations.
                <br /><span className="muted small">Contractors can also invite you to price directly; those emails always come through.</span>
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <form method="post" action="/api/account/job-alerts">
                  <input type="hidden" name="business_id" value={b.id} />
                  <input type="hidden" name="on" value={(b as { job_alerts?: boolean }).job_alerts === false ? '1' : '0'} />
                  <button type="submit">{(b as { job_alerts?: boolean }).job_alerts === false ? 'Turn job emails on' : 'Turn job emails off'}</button>
                </form>
                <Link href="/jobs" className="sq sq-rust">See jobs</Link>
              </div>
              <p style={{ marginTop: 14 }}>
                Public tender emails are <strong>{(b as { lead_alerts?: boolean }).lead_alerts ? 'on' : 'off'}</strong>. {(b as { lead_alerts?: boolean }).lead_alerts ? 'We send one email a day when new public tenders match your trades and area.' : 'Switch them on and we email you once a day when new public tenders match your trades and area. Nothing is sent on days with none.'}
              </p>
              <form method="post" action="/api/account/lead-alerts">
                <input type="hidden" name="business_id" value={b.id} />
                <input type="hidden" name="on" value={(b as { lead_alerts?: boolean }).lead_alerts ? '0' : '1'} />
                <button type="submit">{(b as { lead_alerts?: boolean }).lead_alerts ? 'Turn tender emails off' : 'Turn tender emails on'}</button>
              </form>
            </div>
          ) : (
            <p className="muted">Main contractors post work packages here. Members get matching jobs by email and reply with their compliance pack attached.</p>
          )}
          <p style={{ marginTop: 12 }}>Need work priced? <Link href={`/account/${b.id}/tenders`}><strong>Post a tender</strong></Link> for other members to reply to, commercial, domestic or both. <span className="muted small">Free for every member.</span></p>
        </section>
      )}

      <AccountEditor
        b={{
          id: b.id,
          status: b.status,
          business_type: b.business_type,
          company_number: b.company_number,
          email: b.email,
          trading_name: b.trading_name,
          contact_name: b.contact_name,
          phone: b.phone,
          website: b.website ?? '',
          business_address: b.business_address ?? '',
          description: b.description ?? '',
          base_postcode: b.base_postcode,
          radius_miles: b.radius_miles,
          trades: b.trades,
          // The form shows what the trade last entered, including dates still waiting for our check
          accreditations: [...new Set([...b.accreditations, ...Object.keys(pend.acc ?? {})])],
          accreditation_expiries: { ...(b.accreditation_expiries ?? {}), ...Object.fromEntries(Object.entries(pend.acc ?? {}).filter(([, v]) => v)) } as Record<string, string>,
          turnover_band: b.turnover_band ?? '',
          does_domestic: !!b.does_domestic,
          pl_cover_amount: pend.pl?.cover ?? b.pl_cover_amount ?? '',
          pl_expiry: pend.pl?.expiry ?? b.pl_expiry ?? '',
          el_cover_amount: (pend.el ? pend.el.cover : b.el_cover_amount) ?? '',
          el_expiry: (pend.el ? pend.el.expiry : b.el_expiry) ?? '',
        }}
        docs={(docs ?? []).map((d) => ({ id: d.id, label: DOC_TYPE_LABEL[d.doc_type] ?? d.doc_type, fileName: d.file_name, date: fmt(d.created_at) }))}
        photos={(photos ?? []).map((p) => ({ id: p.id, url: photoUrl(p.storage_path) }))}
        bands={bandsWithPrices(pricing).map((x) => ({ ...x, price: pricing.mode === 'bands' ? x.price : null }))}
      />
    </div>
  );
}
