import { NextRequest, NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/session';
import { ownedBusiness } from '@/lib/account';
import { stripe, stripeEnabled } from '@/lib/stripe';
import { siteUrl } from '@/lib/config';
import { db } from '@/lib/supabase';
import { CANCEL_REASONS, RETURN_OPTIONS } from '@/lib/cancelReasons';

export const runtime = 'nodejs';

/** Saves the optional "why are you leaving" answers, then sends the member to Stripe's cancel step. */
export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  const id = String(fd?.get('business_id') ?? '');
  if (!sameOrigin(req)) return NextResponse.redirect(new URL('/account', req.url), 303);
  const own = await ownedBusiness(id);
  if (!own.ok) return NextResponse.redirect(new URL('/login?next=/account', req.url), 303);
  const b = own.business;
  const customer = b.stripe_customer_id;
  const sub = b.stripe_subscription_id;
  if (!stripeEnabled() || !customer) return NextResponse.redirect(new URL(`/account/${id}`, req.url), 303);

  // Feedback is best effort. A failure here must never get in the way of cancelling.
  try {
    const reason = String(fd?.get('reason') ?? '');
    const detail = String(fd?.get('detail') ?? '').trim().slice(0, 1000);
    const ret = String(fd?.get('would_return') ?? '');
    const okReason = CANCEL_REASONS.some((r) => r.key === reason);
    const okRet = RETURN_OPTIONS.some((r) => r.key === ret);
    if (okReason || detail || okRet) {
      await db().from('cancellation_feedback').insert({
        business_id: b.id,
        business_name: b.trading_name,
        subscription_id: sub ?? null,
        source: 'form',
        reason: okReason ? reason : 'not_given',
        detail: detail || null,
        would_return: okRet ? ret : null,
      });
    }
  } catch (err) {
    console.error('cancellation feedback not saved', err);
  }

  const back = `${siteUrl()}/account/${id}`;
  try {
    const s = await stripe('POST', 'billing_portal/sessions', {
      customer,
      return_url: back,
      ...(sub ? { flow_data: { type: 'subscription_cancel', subscription_cancel: { subscription: sub }, after_completion: { type: 'redirect', redirect: { return_url: back } } } } : {}),
    });
    return NextResponse.redirect(s.url as string, 303);
  } catch {
    // Fall back to the ordinary billing page, where cancelling is still available
    try {
      const s = await stripe('POST', 'billing_portal/sessions', { customer, return_url: back });
      return NextResponse.redirect(s.url as string, 303);
    } catch (err) {
      console.error('cancel portal failed', err);
      return NextResponse.redirect(new URL(`/account/${id}?billing=${encodeURIComponent('Billing is not available right now. Please try again shortly.')}`, req.url), 303);
    }
  }
}
