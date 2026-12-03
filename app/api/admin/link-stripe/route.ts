import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { stripe, stripeEnabled } from '@/lib/stripe';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Behind the admin password (middleware). Links a Stripe customer, for example one billed by a hand-made
// invoice, to a supplier or trade listing. Live subscriptions get tagged so the normal Stripe webhook
// switches the plan on, exactly as if they had paid through the site.
const back = (req: NextRequest, q: string) => NextResponse.redirect(new URL(`/admin?${q}#vat`, req.url), 303);
const bad = (req: NextRequest, msg: string) => back(req, `link_error=${encodeURIComponent(msg)}`);

export async function POST(req: NextRequest) {
  if (!stripeEnabled()) return bad(req, 'Stripe is not set up.');
  const fd = await req.formData().catch(() => null);
  if (!fd) return bad(req, 'Nothing was sent.');
  const customer = String(fd.get('customer') ?? '').trim();
  const target = String(fd.get('target') ?? '');
  const tier = String(fd.get('tier') ?? '');
  if (!/^cus_[A-Za-z0-9]+$/.test(customer)) return bad(req, 'That is not a Stripe customer ID.');
  const [kind, id] = target.split(':');
  if ((kind !== 'supplier' && kind !== 'trade') || !/^[0-9a-f-]{36}$/.test(id ?? '')) return bad(req, 'Choose who to link it to.');
  if (kind === 'supplier' && tier !== 'appear' && tier !== 'match') return bad(req, 'Choose the supplier plan: Appear or Match.');

  const table = kind === 'supplier' ? 'suppliers' : 'businesses';
  const nameCol = kind === 'supplier' ? 'name' : 'trading_name';
  const { data: rec } = await db().from(table).select(`id, ${nameCol}, stripe_customer_id`).eq('id', id).maybeSingle();
  if (!rec) return bad(req, 'That listing was not found.');
  const row = rec as unknown as Record<string, string | null>;
  if (row.stripe_customer_id && row.stripe_customer_id !== customer) return bad(req, `${row[nameCol]} is already linked to a different Stripe customer.`);
  // The customer must not already belong to another listing
  const [{ data: b1 }, { data: s1 }] = await Promise.all([
    db().from('businesses').select('id').eq('stripe_customer_id', customer).neq('id', kind === 'trade' ? id : '00000000-0000-0000-0000-000000000000').limit(1),
    db().from('suppliers').select('id').eq('stripe_customer_id', customer).neq('id', kind === 'supplier' ? id : '00000000-0000-0000-0000-000000000000').limit(1),
  ]);
  if ((b1 ?? []).length || (s1 ?? []).length) return bad(req, 'That Stripe customer is already linked to another listing.');

  try {
    const subs = await stripe<{ data: { id: string; status: string; metadata?: Record<string, string> }[] }>('GET', 'subscriptions', { customer, status: 'all', limit: 10 });
    const live = subs.data.filter((s) => ['active', 'trialing', 'past_due'].includes(s.status));
    if (!live.length) return bad(req, 'That customer has no live subscription in Stripe yet. Nothing was changed. If the invoice is unpaid, it needs paying first.');
    const { error } = await db().from(table).update({ stripe_customer_id: customer }).eq('id', id);
    if (error) return bad(req, 'Could not save the link. Please try again.');
    for (const s of live) {
      // Updating the subscription sends the usual webhook, which applies the plan
      await stripe('POST', `subscriptions/${s.id}`, kind === 'supplier'
        ? { metadata: { supplier_id: id, tier } }
        : { metadata: { business_id: id } });
    }
    return back(req, `linked=${encodeURIComponent(String(row[nameCol]))}`);
  } catch (e) {
    console.error('link-stripe failed', e);
    return bad(req, 'Stripe would not let us do that. Please try again.');
  }
}
