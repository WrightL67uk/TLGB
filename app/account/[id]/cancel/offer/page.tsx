import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ownedBusiness } from '@/lib/account';
import { stayOfferAvailable, STAY_OFFER } from '@/lib/retention';
import { getPricing } from '@/lib/pricing';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Before you go | TLGB', robots: { index: false, follow: false } };

export default async function OfferPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ f?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const own = await ownedBusiness(id);
  if (!own.ok) {
    if (own.status === 401) redirect(`/login?next=/account/${id}/cancel`);
    notFound();
  }
  const b = own.business;
  if (!(await stayOfferAvailable(b))) redirect(`/account/${b.id}/cancel`);
  const price = (await getPricing()).membership.monthly;
  const half = Math.round(price * (100 - STAY_OFFER.percent)) / 100;
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  const first = (b.contact_name ?? '').split(' ')[0];

  return (
    <div style={{ maxWidth: 640 }}>
      <h1>Thank you{first ? `, ${first}` : ''}. One more thing before you go</h1>
      <p>
        How about half price? Stay with us and we take <strong>{STAY_OFFER.percent}% off your next {STAY_OFFER.months} monthly payments</strong>:
        &pound;{fmt(half)} a month instead of &pound;{fmt(price)}. After that your membership goes back to &pound;{fmt(price)} a month, and you can still cancel any time.
      </p>
      <div className="panel" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <form method="post" action="/api/billing/retain">
          <input type="hidden" name="business_id" value={b.id} />
          <input type="hidden" name="f" value={sp.f ?? ''} />
          <button type="submit" className="primary">Yes, keep my membership at half price</button>
        </form>
        <form method="post" action="/api/billing/cancel">
          <input type="hidden" name="business_id" value={b.id} />
          <input type="hidden" name="go" value="1" />
          <button type="submit">No thanks, continue to cancel</button>
        </form>
      </div>
      <p className="muted small">The offer is once per member and can&rsquo;t be combined with another discount. Nothing changes unless you press the first button.</p>
    </div>
  );
}
