import 'server-only';
import { db } from './supabase';
import { stripe, stripeEnabled } from './stripe';
import { isPaid } from './membership';

/** The stay offer: this much off, for this many monthly payments. */
export const STAY_OFFER = { percent: 50, months: 6, coupon: 'TLGB_STAY_50_6M' };

type B = { id: string; founding_member: boolean; status: string; subscription_status: string; billing_interval?: string | null; stripe_subscription_id?: string | null };

/** Monthly paying members get the offer once, and not if they already have a discount running. */
export async function stayOfferAvailable(b: B): Promise<boolean> {
  if (!stripeEnabled() || b.founding_member || !isPaid(b) || b.billing_interval !== 'month' || !b.stripe_subscription_id) return false;
  const { data: used, error } = await db().from('cancellation_feedback').select('id').eq('business_id', b.id).eq('accepted_offer', true).limit(1);
  if (error || (used && used.length)) return false;
  try {
    const sub = await stripe('GET', `subscriptions/${b.stripe_subscription_id}`);
    if (sub.cancel_at_period_end) return false;
    if ((sub.discounts?.length ?? 0) > 0 || sub.discount) return false;
  } catch { return false; }
  return true;
}

/** Puts the 50% off on the subscription, creating the Stripe coupon the first time it is needed. */
export async function applyStayOffer(subscriptionId: string) {
  try {
    await stripe('POST', 'coupons', { id: STAY_OFFER.coupon, percent_off: STAY_OFFER.percent, duration: 'repeating', duration_in_months: STAY_OFFER.months, name: `Stay offer: ${STAY_OFFER.percent}% off for ${STAY_OFFER.months} months` });
  } catch (err) {
    if (!/already exists/i.test(String((err as Error).message))) throw err;
  }
  await stripe('POST', `subscriptions/${subscriptionId}`, { discounts: [{ coupon: STAY_OFFER.coupon }] });
}
