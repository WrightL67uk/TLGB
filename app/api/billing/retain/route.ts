import { NextRequest, NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/session';
import { ownedBusiness } from '@/lib/account';
import { db } from '@/lib/supabase';
import { applyStayOffer, stayOfferAvailable } from '@/lib/retention';

export const runtime = 'nodejs';

/** Member took the stay offer: 50% off their next six monthly payments. Once per member. */
export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  const id = String(fd?.get('business_id') ?? '');
  const f = String(fd?.get('f') ?? '');
  if (!sameOrigin(req)) return NextResponse.redirect(new URL('/account', req.url), 303);
  const own = await ownedBusiness(id);
  if (!own.ok) return NextResponse.redirect(new URL('/login?next=/account', req.url), 303);
  const b = own.business;
  const back = (msg: string) => NextResponse.redirect(new URL(`/account/${id}?billing=${encodeURIComponent(msg)}`, req.url), 303);
  try {
    if (!(await stayOfferAvailable(b)) || !b.stripe_subscription_id) return back('That offer is not available on your membership.');
    await applyStayOffer(b.stripe_subscription_id);
    if (/^[0-9a-f-]{36}$/.test(f)) await db().from('cancellation_feedback').update({ accepted_offer: true }).eq('id', f).eq('business_id', b.id);
    else await db().from('cancellation_feedback').insert({ business_id: b.id, business_name: b.trading_name, subscription_id: b.stripe_subscription_id, source: 'form', reason: 'not_given', offer_shown: true, accepted_offer: true });
    return back('Thank you for staying. Your next 6 monthly payments are half price.');
  } catch (err) {
    console.error('stay offer failed', err);
    return back('We could not apply the offer just now. Nothing has changed on your membership. Please try again shortly.');
  }
}
