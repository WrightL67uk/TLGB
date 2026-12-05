import { NextRequest, NextResponse } from 'next/server';
import { sameOrigin } from '@/lib/session';
import { ownedSupplier, isSubscribed } from '@/lib/supplierAccount';
import { stripeEnabled } from '@/lib/stripe';
import { getSupplierPricing, tierKey } from '@/lib/supplierPricing';
import { openSupplierCheckout } from '@/lib/supplierCheckout';
import { claimPaidInvoice } from '@/lib/supplierInvoice';
import { db } from '@/lib/supabase';
import { cleanCode, findCode, usable, appliesTo } from '@/lib/discounts';

export const runtime = 'nodejs';

const back = (req: NextRequest, id: string, q: string) => NextResponse.redirect(new URL(`/supplier/${id}?${q}`, req.url), 303);

/** Sends a supplier to Stripe to pay for (or switch to) a yearly plan. */
export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  const id = String(fd?.get('supplier_id') ?? '');
  if (!sameOrigin(req)) return NextResponse.redirect(new URL('/account', req.url), 303);
  const own = await ownedSupplier(id);
  if (!own.ok) return NextResponse.redirect(new URL('/login?next=/account', req.url), 303);
  const s = own.supplier;
  const tier = tierKey(fd?.get('tier')) ?? s.tier ?? 'appear';
  if (!stripeEnabled()) return back(req, id, 'billing=' + encodeURIComponent('Online payment is not switched on yet. We will be in touch.'));
  if (isSubscribed(s)) return back(req, id, 'billing=' + encodeURIComponent('Your plan is already active. Use Manage billing to change it.'));
  const invoiced = await getSupplierPricing().then((p) => claimPaidInvoice(s.id, own.email, p)).catch((e) => { console.error('invoice check failed', e); return null; });
  if (invoiced) return NextResponse.redirect(new URL(`/supplier/${id}${s.status === 'started' ? '/details' : ''}?invoice=1`, req.url), 303);
  // A code typed on this page: check it is for suppliers, then keep it on the account so it is applied at payment.
  let signupCode = s.signup_code;
  const typed = cleanCode(fd?.get('code'));
  if (typed) {
    const found = await findCode(typed);
    if (!found) return back(req, id, 'billing=' + encodeURIComponent(`We do not recognise the code ${typed}. Check it and try again, or email admin@tlgb.co.uk.`));
    if (!usable(found.code, found.uses)) return back(req, id, 'billing=' + encodeURIComponent(`The code ${typed} has ended or been used up. Email admin@tlgb.co.uk and we will sort it.`));
    if (!appliesTo(found.code, 'suppliers') || found.code.kind === 'price') return back(req, id, 'billing=' + encodeURIComponent(`The code ${typed} is not for supplier plans. Email admin@tlgb.co.uk if you think that is wrong.`));
    signupCode = found.code.code;
    await db().from('suppliers').update({ signup_code: signupCode }).eq('id', s.id);
  }
  try {
    // A free Basic listing keeps showing while they pay: the plan is set when the payment comes through.
    if (s.tier && tier !== s.tier) await db().from('suppliers').update({ tier }).eq('id', s.id);
    const r = await openSupplierCheckout({ ...s, tier, signup_code: signupCode }, await getSupplierPricing(), tier);
    if ('error' in r) return back(req, id, 'billing=' + encodeURIComponent(r.error));
    return NextResponse.redirect(r.url, 303);
  } catch (err) {
    console.error('supplier checkout failed', err);
    return back(req, id, 'billing=' + encodeURIComponent('We could not open the payment page. Please try again in a minute.'));
  }
}
