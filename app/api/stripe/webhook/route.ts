import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { db } from '@/lib/supabase';
import { stripe, verifyWebhook, mapStatus, periodEnd } from '@/lib/stripe';
import { emailAdminBilling, emailMemberPaymentFailed, emailAdminSupplier } from '@/lib/email';
import { addCredits, getAgencyPlan } from '@/lib/agencies';
import { PAID_STATUSES } from '@/lib/membership';
import { recordCommission, reverseCommission } from '@/lib/partners';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

async function findBusiness(by: { id?: string | null; sub?: string | null; customer?: string | null }) {
  const q = () => db().from('businesses').select('id, trading_name, email, subscription_status');
  if (by.id) { const { data } = await q().eq('id', by.id).maybeSingle(); if (data) return data; }
  if (by.sub) { const { data } = await q().eq('stripe_subscription_id', by.sub).maybeSingle(); if (data) return data; }
  if (by.customer) { const { data } = await q().eq('stripe_customer_id', by.customer).limit(1).maybeSingle(); if (data) return data; }
  return null;
}

async function findSupplier(by: { id?: string | null; sub?: string | null; customer?: string | null }) {
  const q = () => db().from('suppliers').select('id, name, email, tier, status, subscription_status, quote_plan');
  if (by.id) { const { data } = await q().eq('id', by.id).maybeSingle(); if (data) return data; }
  if (by.sub) { const { data } = await q().eq('stripe_subscription_id', by.sub).maybeSingle(); if (data) return data; }
  if (by.customer) { const { data } = await q().eq('stripe_customer_id', by.customer).limit(1).maybeSingle(); if (data) return data; }
  return null;
}

async function findAgency(by: { id?: string | null; sub?: string | null; customer?: string | null }) {
  const q = () => db().from('agencies').select('id, name, email, subscription_status');
  if (by.id) { const { data } = await q().eq('id', by.id).maybeSingle(); if (data) return data; }
  if (by.sub) { const { data } = await q().eq('stripe_subscription_id', by.sub).maybeSingle(); if (data) return data; }
  if (by.customer) { const { data } = await q().eq('stripe_customer_id', by.customer).limit(1).maybeSingle(); if (data) return data; }
  return null;
}

/** A recruitment agency's annual plan. Credits are added when each invoice is paid (see invoice.paid). */
async function applyAgencySubscription(sub: Json) {
  const a = await findAgency({ id: sub.metadata?.agency_id, sub: sub.id, customer: sub.customer });
  if (!a) { console.warn('webhook: no agency for subscription', sub.id); return; }
  const status = mapStatus(sub.status);
  await db().from('agencies').update({
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
    subscription_status: status,
    paid_until: periodEnd(sub),
  }).eq('id', a.id);
  if (status !== a.subscription_status && status === 'active' && (a.subscription_status === 'none' || a.subscription_status === 'cancelled')) {
    await emailAdminBilling(`New paying agency: ${a.name}`, `${a.name} has started the recruitment agency plan.`).catch(() => null);
  }
}

/** A supplier's yearly plan. Match also switches on estimate requests for as long as it is paid up. */
async function applySupplierSubscription(sub: Json) {
  const s = await findSupplier({ id: sub.metadata?.supplier_id, sub: sub.id, customer: sub.customer });
  if (!s) { console.warn('webhook: no supplier for subscription', sub.id); return; }
  const status = mapStatus(sub.status);
  const until = periodEnd(sub);
  const tier = sub.metadata?.tier === 'match' || sub.metadata?.tier === 'appear' ? sub.metadata.tier : s.tier;
  const paying = PAID_STATUSES.includes(status);
  const quote: Json = {};
  if (s.quote_plan !== 'founding') {
    if (tier === 'match' && paying && until) Object.assign(quote, { quote_requests: true, quote_plan: 'paid', quote_paid_until: until.slice(0, 10) });
    else if (s.quote_plan === 'paid') Object.assign(quote, { quote_requests: false, quote_plan: null, quote_paid_until: null });
  }
  await db().from('suppliers').update({
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
    subscription_status: status,
    paid_until: until,
    billing_interval: 'year',
    // When a paid plan ends for good, a live supplier drops back to the free Basic listing instead of vanishing
    ...(status === 'cancelled' && s.status === 'approved' ? { tier: null } : tier ? { tier } : {}),
    ...quote,
  }).eq('id', s.id);
  if (status !== s.subscription_status) {
    const label = tier === 'match' ? 'Match' : 'Appear';
    if (status === 'active' && (s.subscription_status === 'none' || s.subscription_status === 'cancelled')) {
      await emailAdminSupplier(`New paying supplier: ${s.name}`, `${s.name} has paid for the ${label} plan.`, s.id);
    }
    if (status === 'cancelled') {
      await emailAdminSupplier(`Supplier plan ended: ${s.name}`, `${s.name}'s ${label} plan has ended. Their listing no longer shows in the supplier directory.`, s.id);
    }
  }
}

/** Makes sure every member cancellation shows on the admin Cancellations page, even if they skipped our own
 *  "why are you leaving" page. Stripe's own reason (if it asked) is kept. One row per subscription. */
async function noteCancellation(sub: Json, b: { id: string; trading_name: string }) {
  if (!sub.cancel_at_period_end && sub.status !== 'canceled') return;
  const since = new Date(Date.now() - 90 * 86_400_000).toISOString();
  const { data: seen } = await db().from('cancellation_feedback').select('id').eq('subscription_id', sub.id).gte('created_at', since).limit(1);
  if (seen && seen.length) return;
  const fb = sub.cancellation_details?.feedback as string | undefined;
  const map: Record<string, string> = { too_expensive: 'too_expensive', missing_features: 'no_tenders', switched_service: 'found_other', unused: 'too_busy', customer_service: 'hard_to_use', too_complex: 'hard_to_use', low_quality: 'no_work', other: 'other' };
  await db().from('cancellation_feedback').insert({
    business_id: b.id,
    business_name: b.trading_name,
    subscription_id: sub.id,
    source: 'stripe',
    reason: fb && map[fb] ? map[fb] : 'not_given',
    detail: typeof sub.cancellation_details?.comment === 'string' ? sub.cancellation_details.comment.slice(0, 1000) : null,
  });
}

async function applySubscription(sub: Json) {
  if (sub.metadata?.agency_id) return applyAgencySubscription(sub);
  if (sub.metadata?.supplier_id) return applySupplierSubscription(sub);
  const b = await findBusiness({ id: sub.metadata?.business_id, sub: sub.id, customer: sub.customer });
  if (!b) { console.warn('webhook: no listing for subscription', sub.id); return; }
  const status = mapStatus(sub.status);
  await db().from('businesses').update({
    stripe_subscription_id: sub.id,
    stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
    subscription_status: status,
    paid_until: periodEnd(sub),
    ...(sub.metadata?.plan === 'pro' || sub.metadata?.plan === 'verified' ? { plan: sub.metadata.plan } : {}),
    ...(sub.metadata?.interval === 'month' || sub.metadata?.interval === 'year' ? { billing_interval: sub.metadata.interval } : {}),
  }).eq('id', b.id);
  await noteCancellation(sub, b).catch((err) => console.error('cancellation note failed', err));
  if (status !== b.subscription_status) {
    await db().from('review_events').insert({ business_id: b.id, action: 'billing', actor: 'stripe', detail: `Membership ${b.subscription_status} to ${status}` });
    if (status === 'active' && (b.subscription_status === 'none' || b.subscription_status === 'cancelled')) {
      await emailAdminBilling(`New paying member: ${b.trading_name}`, `${b.trading_name} has started a paid membership.`, b.id);
    }
    if (status === 'trialing' && b.subscription_status === 'none') {
      await emailAdminBilling(`New member on trial: ${b.trading_name}`, `${b.trading_name} has started a membership trial.`, b.id);
    }
    if (status === 'cancelled') {
      await emailAdminBilling(`Membership ended: ${b.trading_name}`, `${b.trading_name}'s membership has ended. Their listing no longer shows in search.`, b.id);
    }
  }
}

/** Notes which discount code a paid checkout used, for the admin Discount codes page. */
async function recordDiscount(session: Json) {
  const promo = (session.discounts ?? []).map((d: Json) => (typeof d.promotion_code === 'string' ? d.promotion_code : d.promotion_code?.id)).find(Boolean);
  // Codes that set the price are not Stripe promotion codes: the checkout carries our own code id instead
  const ours = typeof session.metadata?.tlgb_code_id === 'string' && /^[0-9a-f-]{36}$/.test(session.metadata.tlgb_code_id) ? session.metadata.tlgb_code_id : null;
  if (!promo && !ours) return;
  const { data: code } = ours
    ? await db().from('discount_codes').select('id').eq('id', ours).maybeSingle()
    : await db().from('discount_codes').select('id').eq('stripe_promo_id', promo).maybeSingle();
  if (!code) return;
  const sup = session.metadata?.supplier_id ? await findSupplier({ id: session.metadata.supplier_id, customer: session.customer }) : null;
  const agencyId = !sup && typeof session.metadata?.agency_id === 'string' && /^[0-9a-f-]{36}$/.test(session.metadata.agency_id) ? session.metadata.agency_id : null;
  const b = sup || agencyId ? null : await findBusiness({ id: session.metadata?.business_id ?? session.client_reference_id, customer: session.customer });
  const row = {
    code_id: code.id,
    business_id: b?.id ?? null,
    supplier_id: sup?.id ?? null,
    stripe_session_id: session.id,
    amount_off_pence: session.total_details?.amount_discount ?? null,
  };
  // agency_id needs migration 052: if it is not there yet, still record the use
  const { error } = await db().from('discount_redemptions').insert({ ...row, agency_id: agencyId });
  if (error?.code === '42703') await db().from('discount_redemptions').insert(row);
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get('stripe-signature'))) return NextResponse.json({ ok: false }, { status: 400 });
  const event = JSON.parse(raw) as Json;

  // Each event once only
  const { error: dupe } = await db().from('stripe_events').insert({ id: event.id, type: event.type });
  if (dupe) return NextResponse.json({ ok: true, duplicate: true });

  try {
    const obj = event.data?.object as Json;
    switch (event.type) {
      case 'checkout.session.completed': {
        if (obj.mode === 'subscription' && obj.subscription) {
          const sub = await stripe('GET', `subscriptions/${obj.subscription}`);
          sub.metadata = obj.metadata?.agency_id
            ? { agency_id: obj.metadata.agency_id, ...(sub.metadata ?? {}) }
            : obj.metadata?.supplier_id
            ? { supplier_id: obj.metadata.supplier_id, ...(sub.metadata ?? {}) }
            : { business_id: obj.metadata?.business_id ?? obj.client_reference_id, ...(sub.metadata ?? {}) };
          await applySubscription(sub);
          await recordDiscount(obj);
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await applySubscription(obj);
        break;
      case 'invoice.paid': {
        const subId = obj.subscription ?? obj.parent?.subscription_details?.subscription;
        if (subId) {
          const sub = await stripe('GET', `subscriptions/${subId}`);
          await applySubscription(sub);
          // A member introduced by a partner earns that partner a commission on each paid invoice (not the free trial)
          if (sub.metadata?.business_id && !sub.metadata?.agency_id && !sub.metadata?.supplier_id) {
            const interval = sub.metadata?.interval === 'year' || sub.items?.data?.[0]?.price?.recurring?.interval === 'year' ? 'year' : 'month';
            await recordCommission(obj, sub.metadata.business_id, interval);
          }
          // Each paid year gives an agency its credits, once per invoice. Unused credits roll over.
          if (sub.metadata?.agency_id) {
            const plan = await getAgencyPlan();
            await addCredits(sub.metadata.agency_id, Number(sub.metadata.credits) || plan.credits, 'plan', String(obj.id), 'Annual plan');
          }
        }
        break;
      }
      case 'charge.refunded': {
        // A fully refunded payment takes the partner's commission for that invoice back. Best effort: if Stripe
        // does not name the invoice on the charge, reverse it by hand in admin (Partners).
        const invoiceId = typeof obj.invoice === 'string' ? obj.invoice : obj.invoice?.id;
        if (invoiceId && obj.refunded) await reverseCommission(invoiceId, 'Payment refunded');
        break;
      }
      case 'invoice.payment_failed': {
        const ag = await findAgency({ customer: obj.customer });
        if (ag) {
          await emailMemberPaymentFailed(ag.email, ag.name);
          await emailAdminBilling(`Payment failed: ${ag.name}`, `A recruitment agency plan payment for ${ag.name} failed. Stripe will retry it automatically.`).catch(() => null);
          break;
        }
        const sup = await findSupplier({ customer: obj.customer });
        if (sup) {
          if (sup.email) await emailMemberPaymentFailed(sup.email, sup.name);
          await emailAdminSupplier(`Payment failed: ${sup.name}`, `A supplier plan payment for ${sup.name} failed. Stripe will retry it automatically.`, sup.id);
          break;
        }
        const b = await findBusiness({ customer: obj.customer });
        if (b) {
          await emailMemberPaymentFailed(b.email, b.trading_name);
          await emailAdminBilling(`Payment failed: ${b.trading_name}`, `A membership payment for ${b.trading_name} failed. Stripe will retry it automatically.`, b.id);
        }
        break;
      }
    }
    // Any billing change refreshes the admin VAT takings and 12-month estimate straight away
    if (/^(customer\.subscription|invoice|charge|checkout\.session)/.test(event.type)) revalidateTag('vat');
  } catch (err) {
    // Let Stripe retry: forget we saw it
    console.error('webhook handling failed', event.type, err);
    await db().from('stripe_events').delete().eq('id', event.id);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
