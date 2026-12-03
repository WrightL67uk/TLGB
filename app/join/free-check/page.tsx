import Link from 'next/link';
import FreeCheck from '@/app/FreeCheck';
import { getPricing, yearlySaving } from '@/lib/pricing';
import { logPlanEvent } from '@/lib/planTrack';
import { verifiedShare } from '@/lib/verifiedShare';
import '../../plans.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Before you choose free | TLGB' };

export default async function JoinFreeCheck() {
  await logPlanEvent('view', 'join');
  const pricing = await getPricing();
  const m = pricing.membership;
  const save = yearlySaving(pricing);
  return (
    <FreeCheck
      name="Your company name"
      pct={await verifiedShare()}
      trial={m.trial_days}
      yearly={m.yearly}
      perMonth={save.perMonth}
      go={<Link href="/api/plan-choice?to=go" className="plan-btn plan-go plan-go-big">{m.trial_days ? 'Start free trial' : 'Go verified'}</Link>}
      free={<Link href="/api/plan-choice?to=free" className="plan-btn fc-free-btn">Continue with free</Link>}
    />
  );
}
