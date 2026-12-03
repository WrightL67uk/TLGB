import { notFound, redirect } from 'next/navigation';
import FreeCheck from '@/app/FreeCheck';
import { ownedBusiness } from '@/lib/account';
import { isPaid } from '@/lib/membership';
import { getPricing, yearlySaving } from '@/lib/pricing';
import { logPlanEvent } from '@/lib/planTrack';
import { verifiedShare } from '@/lib/verifiedShare';
import '../../../../plans.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Before you choose free | TLGB' };

export default async function AccountFreeCheck({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const own = await ownedBusiness(id);
  if (!own.ok) {
    if (own.status === 401) redirect(`/login?next=/account/${id}/plan/free-check`);
    notFound();
  }
  const b = own.business;
  const pricing = await getPricing();
  if (pricing.mode !== 'membership' || isPaid(b)) redirect(`/account/${b.id}`);
  await logPlanEvent('view', 'account', b.id);
  const m = pricing.membership;
  const save = yearlySaving(pricing);
  const trial = m.trial_days > 0 && !b.stripe_subscription_id ? m.trial_days : 0;
  return (
    <FreeCheck
      name={b.trading_name}
      pct={await verifiedShare()}
      trial={trial}
      yearly={m.yearly}
      perMonth={save.perMonth}
      go={
        <form method="post" action="/api/billing/checkout">
          <input type="hidden" name="business_id" value={b.id} />
          <input type="hidden" name="interval" value="year" />
          <input type="hidden" name="from" value="free_check" />
          <button type="submit" className="plan-go plan-go-big">{trial ? 'Start free trial' : 'Go verified'}</button>
        </form>
      }
      free={
        <form method="post" action="/api/billing/free">
          <input type="hidden" name="business_id" value={b.id} />
          <input type="hidden" name="from" value="free_check" />
          <button type="submit" className="fc-free-btn">Continue with free</button>
        </form>
      }
    />
  );
}
