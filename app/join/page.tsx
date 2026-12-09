import Link from 'next/link';
import { cookies } from 'next/headers';
import QuickStart from './QuickStart';
import PartnerConsent from './PartnerConsent';
import JoinSteps from './JoinSteps';
import PlanCards from '@/app/PlanCards';
import PromoVideo from '@/app/PromoVideo';
import { CODE_COOKIE, describe, findCode, usable, appliesTo } from '@/lib/discounts';
import { getPricing, bandsWithPrices, yearlySaving } from '@/lib/pricing';
import { stripeEnabled } from '@/lib/stripe';
import { findPartnerByCode, PARTNER_COOKIE } from '@/lib/partners';
import '../plans.css';

export const metadata = { alternates: { canonical: '/join' }, title: 'List your landscaping business | The Little Green Book', description: 'Add your landscaping, groundworks or external works business to The Little Green Book. Free and paid listings, checked by a person before they go live.' };
export const dynamic = 'force-dynamic';

const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
type Plan = 'free' | 'month' | 'year';

/** Sign-up: choose a plan first, then the account details, then payment (paid plans), then the rest. */
export default async function JoinPage({ searchParams }: { searchParams: Promise<{ code?: string; plan?: string; as?: string; partner?: string }> }) {
  const sp = await searchParams;
  const raw = sp.code || (await cookies()).get(CODE_COOKIE)?.value;
  const found = raw ? await findCode(raw).catch(() => null) : null;
  const offer = found && usable(found.code, found.uses) && appliesTo(found.code, 'trades') ? found.code : null;
  // A partner code (typed here, or from a partner's own link) is not a discount, but it is a valid code
  const jar = await cookies();
  const partner = offer ? null : await findPartnerByCode(sp.code || jar.get(PARTNER_COOKIE)?.value || raw, { approvedOnly: true }).catch(() => null);
  // Arrived on a partner's link: ask before remembering it
  const sent = sp.partner ? await findPartnerByCode(sp.partner, { approvedOnly: true }).catch(() => null) : null;
  const consent = sent && jar.get(PARTNER_COOKIE)?.value !== sent.code ? <PartnerConsent code={sent.code} name={sent.name} /> : null;
  const pricing = await getPricing();
  const bands = bandsWithPrices(pricing).map(({ key, label }) => ({ key, label }));
  const membership = pricing.mode === 'membership';
  const m = pricing.membership;
  const live = stripeEnabled();
  const plan: Plan | null = sp.plan === 'free' || sp.plan === 'month' || sp.plan === 'year' ? sp.plan : null;

  const offerBox = offer && (
    <p className="ok-box">Code <strong>{offer.code}</strong>: {describe(offer)}.{offer.kind === 'price' ? ' Choose monthly to use it.' : ' It will be taken off when you pay.'}</p>
  );

  // First question: a trade or a supplier? Each has its own sign-up. A plan already picked means a trade.
  if (!plan && sp.as !== 'trade') {
    const code = offer ? `?code=${encodeURIComponent(offer.code)}` : '';
    return (
      <div className="plans-page">
        <h1>Join The Little Green Book</h1>
        <p className="muted">First, tell us which you are, so we can show you the right sign-up.</p>
        {consent}
        {offerBox}
        <div className="who">
          <Link href={`/join?as=trade${offer ? `&code=${encodeURIComponent(offer.code)}` : ''}`}>
            <strong>I am a trade</strong>
            <b>We do the work</b>
            <span>Landscapers, gardeners, groundworkers, fencers, tree surgeons and other external works businesses that carry out the work on site.</span>
            <em>See trade membership</em>
          </Link>
          <Link href={`/suppliers/join${code}`}>
            <strong>I am a supplier</strong>
            <b>We supply the materials</b>
            <span>Nurseries, merchants, soil, turf, stone, fencing, machinery and plant hire businesses that sell or hire to the trade.</span>
            <em>See supplier plans</em>
          </Link>
        </div>
        <p className="small">
          Looking for work? <Link href="/looking-for-work">Post a free job seeker profile</Link>.{' '}
          A main contractor or housebuilder? <Link href="/contractors/join">Create a free contractor account</Link>.{' '}
          Already signed up? <Link href="/login">Log in</Link>.
        </p>
      </div>
    );
  }

  // Other pricing options keep the old order: account first, then details.
  if (!membership) {
    return (
      <div className="narrow">
        <JoinSteps on="account" free />
        <h1>List your business</h1>
        <p className="lead">Takes two minutes to start. Every business is checked by hand before it goes live, so contractors know who they are dealing with.</p>
        {offerBox}
        <QuickStart bands={bands} plan={null} priceLine="Next you add your details in your own time and send them to us to check." />
      </div>
    );
  }

  // Step 1: choose a plan
  if (!plan || (plan !== 'free' && !live)) {
    return (
      <div className="plans-page">
        <JoinSteps on="plan" />
        <h1>List your business on The Little Green Book</h1>
        <p className="muted">
          Choose how you want to be listed.{m.trial_days ? <> Both verified options start with <strong>{m.trial_days} days free</strong>, with nothing to pay today.</> : null}{' '}
          Every business is checked by hand before it goes live, free or paid.
        </p>
        <PromoVideo name="tlgb-trades" label="Everything in your membership, in 77 seconds." />
        {offerBox}
        <PlanCards monthly={offer?.kind === 'price' && Number(offer.value) < m.monthly ? Number(offer.value) : m.monthly} yearly={m.yearly} trial={m.trial_days} save={yearlySaving(pricing)} live={live} target={{ join: true }} />
        <p className="muted small">
          Secure card payment through Stripe.{m.trial_days ? ' We email you before your free trial ends, and you can cancel before then and pay nothing.' : ''}
          {' '}Prices exclude VAT. We are not VAT registered, so no VAT is charged at present.
          {!live && ' Online payment is not switched on yet, so only the free listing can be chosen for now.'}
        </p>
        {!offer && (
          <form method="get" action="/join" style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap', margin: '10px 0' }}>
            <input type="hidden" name="as" value="trade" />
            <label className="small">Have a code?
              <input name="code" maxLength={20} pattern="[A-Za-z0-9]{3,20}" style={{ textTransform: 'uppercase', width: 180 }} />
            </label>
            <button type="submit">Use code</button>
          </form>
        )}
        {partner && <p className="ok-box">Introduced by <strong>{partner.name}</strong>. Thank you for joining through them.</p>}
        {sp.code && !offer && !partner && <p className="err">That code is not valid. Check it and try again.</p>}
        <p className="small">Already signed up? <Link href="/login">Log in</Link>. Supply the trade? <Link href="/suppliers/join">See supplier plans</Link>. <Link href="/join">Back</Link>.</p>
      </div>
    );
  }

  // Step 2: the account
  const free = plan === 'free';
  const chosen = free
    ? 'Free listing, shown as unverified'
    : `Verified ${plan === 'month' ? `monthly, ${pounds(m.monthly)} a month` : `yearly, ${pounds(m.yearly)} a year`}${m.trial_days ? `, first ${m.trial_days} days free` : ''}`;
  const priceLine = free
    ? 'Next you add your details in your own time and send them to us to check.'
    : `Next you go to Stripe to add your card${m.trial_days ? `. Nothing is taken until your ${m.trial_days} free days are up` : ''}. Then you add your details in your own time.`;

  return (
    <div className="narrow">
      <JoinSteps on="account" free={free} />
      <h1>Set up your account</h1>
      <div className="plan-pick">
        <span>Your plan: <strong>{chosen}</strong></span>
        <Link href="/join?as=trade" className="small">change</Link>
      </div>
      {offerBox}
      <QuickStart bands={bands} plan={plan} priceLine={priceLine} />
      <p className="muted small">Questions before you sign up? <Link href="/contact?who=trade">Contact us</Link>.</p>
    </div>
  );
}
