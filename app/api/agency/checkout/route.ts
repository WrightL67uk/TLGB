import { NextRequest, NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/session';
import { getAgency } from '@/lib/agencies';
import { agencyCheckoutUrl } from '@/lib/agencyCheckout';
import { stripeEnabled } from '@/lib/stripe';
import { db } from '@/lib/supabase';
import { cleanCode, findCode, usable, appliesTo } from '@/lib/discounts';

export const runtime = 'nodejs';

const back = (req: NextRequest, q: string) => NextResponse.redirect(new URL(`/recruiter?${q}`, req.url), 303);

/** Sends an approved agency to Stripe to start its annual plan. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.redirect(new URL('/recruiter', req.url), 303);
  const a = await getAgency();
  if (!a) return NextResponse.redirect(new URL('/login?next=/recruiter', req.url), 303);
  if (a.status === 'rejected' || a.status === 'suspended') return back(req, 'billing=' + encodeURIComponent('This account cannot take a plan. Contact admin@tlgb.co.uk.'));
  if (!stripeEnabled()) return back(req, 'billing=' + encodeURIComponent('Online payment is not switched on yet. We will be in touch.'));
  if (['active', 'trialing', 'past_due'].includes(a.subscription_status)) return back(req, 'billing=' + encodeURIComponent('Your plan is already active. Use Manage billing to change it.'));
  // A code typed on the plan page: check it is for recruiters, then keep it on the account so it is applied at payment.
  const fd = await req.formData().catch(() => null);
  const typed = cleanCode(fd?.get('code'));
  if (typed) {
    const found = await findCode(typed);
    if (!found) return back(req, 'billing=' + encodeURIComponent(`We do not recognise the code ${typed}. Check it and try again, or email admin@tlgb.co.uk.`));
    if (!usable(found.code, found.uses)) return back(req, 'billing=' + encodeURIComponent(`The code ${typed} has ended or been used up. Email admin@tlgb.co.uk and we will sort it.`));
    if (!appliesTo(found.code, 'recruiters') || found.code.kind === 'price') return back(req, 'billing=' + encodeURIComponent(`The code ${typed} is not for recruitment agency plans. Email admin@tlgb.co.uk if you think that is wrong.`));
    await db().from('agencies').update({ signup_code: found.code.code }).eq('id', a.id);
  }
  try {
    const url = await agencyCheckoutUrl(a, '/recruiter');
    if (!url) return back(req, 'billing=' + encodeURIComponent('Online payment is not switched on yet. We will be in touch.'));
    return NextResponse.redirect(url, 303);
  } catch (err) {
    console.error('agency checkout failed', err);
    return back(req, 'billing=' + encodeURIComponent('We could not open the payment page. Please try again in a minute.'));
  }
}
