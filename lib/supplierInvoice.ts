import 'server-only';
import { db } from './supabase';
import { stripe, periodEnd, mapStatus } from './stripe';
import type { SupplierPricing, SupplierTier } from './supplierPricing';

// A supplier who has already paid a Stripe invoice (a subscription made by hand in the dashboard)
// signs up with the same email and is not asked to pay again.

type Sub = {
  id: string; status: string; collection_method: string; metadata?: Record<string, string>;
  items: { data: { quantity?: number; price: { unit_amount: number | null; recurring?: { interval: string } | null } }[] };
  latest_invoice: { status: string; amount_paid: number } | null;
};

export type InvoicePaid = { tier: SupplierTier; amountPence: number };

/** If this email has a paid, unclaimed yearly invoice, link it to the supplier and switch the plan on. */
export async function claimPaidInvoice(supplierId: string, email: string, pricing: SupplierPricing): Promise<InvoicePaid | null> {
  const customers = await stripe<{ data: { id: string }[] }>('GET', 'customers', { email: email.toLowerCase(), limit: 10 });
  for (const c of customers.data) {
    // Never take a customer that already belongs to another listing
    const taken = await Promise.all((['businesses', 'suppliers', 'agencies'] as const).map(async (t) => {
      const { data, error } = await db().from(t).select('id').eq('stripe_customer_id', c.id).neq('id', supplierId).limit(1);
      if (error) throw error;
      return !!data?.length;
    }));
    if (taken.some(Boolean)) continue;

    const subs = await stripe<{ data: Sub[] }>('GET', 'subscriptions', { customer: c.id, status: 'all', limit: 10, expand: ['data.latest_invoice'] });
    for (const s of subs.data) {
      const m = s.metadata ?? {};
      if (m.business_id || m.agency_id || (m.supplier_id && m.supplier_id !== supplierId)) continue;
      // Emailed invoices only, and the money must actually be in: Stripe calls these "active" before they are paid
      if (s.status !== 'active' || s.collection_method !== 'send_invoice') continue;
      if (s.latest_invoice?.status !== 'paid' || !(s.latest_invoice.amount_paid > 0)) continue;
      if (s.items.data[0]?.price.recurring?.interval !== 'year') continue;
      const paid = s.latest_invoice.amount_paid;
      const tier: SupplierTier | null = paid >= pricing.match * 100 ? 'match' : paid >= pricing.appear * 100 ? 'appear' : null;
      if (!tier) continue;

      const until = periodEnd(s);
      const { error } = await db().from('suppliers').update({
        stripe_customer_id: c.id,
        stripe_subscription_id: s.id,
        subscription_status: mapStatus(s.status),
        paid_until: until,
        billing_interval: 'year',
        tier,
        ...(tier === 'match' && until ? { quote_requests: true, quote_plan: 'paid', quote_paid_until: until.slice(0, 10) } : {}),
      }).eq('id', supplierId);
      if (error) throw error;
      // Tag the subscription so renewals and cancellations reach this listing
      await stripe('POST', `subscriptions/${s.id}`, { metadata: { supplier_id: supplierId, tier } });
      return { tier, amountPence: paid };
    }
  }
  return null;
}
