import 'server-only';
import { revalidateTag } from 'next/cache';
import { db } from './supabase';
import { setPassword } from './passwords';
import { freeSlug } from './supplierAccount';
import { fillDemoPack } from './demoPack';

// Two fake accounts for screen-share demos. Off by default: while off they are hidden from search and cannot log in.
export const DEMO_TRADE = { email: 'tradetest@example.com', password: 'trade test' };
export const DEMO_SUPPLIER = { email: 'suppliertest@example.com', password: 'supplier test' };
const KEY = 'demo_accounts';
/** The daily job switches the demo accounts off if they have been left on this long. */
export const DEMO_MAX_HOURS = 12;

export async function demoState(): Promise<{ on: boolean; since: string | null }> {
  const { data } = await db().from('site_settings').select('value').eq('key', KEY).maybeSingle();
  const v = data?.value as { on?: boolean; since?: string } | null;
  return { on: !!v?.on, since: v?.since ?? null };
}

async function saveState(on: boolean) {
  await db().from('site_settings').upsert({ key: KEY, value: { on, since: on ? new Date().toISOString() : null }, updated_at: new Date().toISOString() });
}

export async function setDemo(on: boolean): Promise<void> {
  const now = new Date().toISOString();
  const { data: t } = await db().from('businesses').select('id').eq('email', DEMO_TRADE.email).maybeSingle();
  const { data: s } = await db().from('suppliers').select('id, slug').eq('email', DEMO_SUPPLIER.email).maybeSingle();

  if (on) {
    const tradeFields = {
      status: 'approved', founding_member: true, reviewed_at: now, reviewed_by: 'demo', rejection_reason: null,
      recheck_required: false, recheck_reason: null,
    };
    if (t) {
      await db().from('businesses').update(tradeFields).eq('id', t.id);
    } else {
      const { error } = await db().from('businesses').insert({
        ...tradeFields,
        business_type: 'sole_trader',
        owner_full_name: 'Demo Trade',
        trading_name: 'Trade Test',
        contact_name: 'Demo Trade',
        email: DEMO_TRADE.email,
        phone: '01234 567890',
        base_postcode: 'SG1 1XA',
        lat: 51.9025,
        lng: -0.2025,
        radius_miles: 40,
        trades: ['landscaper', 'hard-landscaping'],
        accreditations: ['CHAS', 'Constructionline Gold'],
        turnover_band: '500k-2m',
        pl_cover_amount: 10000000,
        pl_expiry: '2030-12-31',
        description: 'Demo listing used to show how a trade listing looks. Not a real business.',
        does_domestic: false,
      });
      if (error) throw error;
    }

    const supplierFields = {
      status: 'approved', tier: 'match', subscription_status: 'active', reviewed_at: now, rejection_reason: null,
    };
    if (s) {
      await db().from('suppliers').update(supplierFields).eq('id', s.id);
    } else {
      const { error } = await db().from('suppliers').insert({
        ...supplierFields,
        name: 'Supplier Test',
        slug: await freeSlug('Supplier Test'),
        contact_name: 'Demo Supplier',
        phone: '01234 567891',
        email: DEMO_SUPPLIER.email,
        submitted_by: DEMO_SUPPLIER.email,
        business_type: 'sole_trader',
        categories: ['trees', 'shrubs', 'soil-aggregates'],
        description: 'Demo listing used to show how a supplier listing looks. Not a real business.',
        town: 'Stevenage',
        postcode: 'SG1 1XA',
        lat: 51.9025,
        lng: -0.2025,
        does_domestic: false,
        vat_registered: false,
      });
      if (error) throw error;
    }
    // Fake paperwork, photos and profile text (each document says DEMONSTRATION PURPOSES ONLY)
    const { data: t2 } = await db().from('businesses').select('id').eq('email', DEMO_TRADE.email).maybeSingle();
    const { data: s2 } = await db().from('suppliers').select('id').eq('email', DEMO_SUPPLIER.email).maybeSingle();
    if (t2 && s2) await fillDemoPack(t2.id as string, s2.id as string);
    await setPassword(DEMO_TRADE.email, DEMO_TRADE.password);
    await setPassword(DEMO_SUPPLIER.email, DEMO_SUPPLIER.password);
  } else {
    // Off: hidden from search, password removed, any open logins ended.
    if (t) await db().from('businesses').update({ status: 'suspended', reviewed_at: now, reviewed_by: 'demo', admin_notes: 'Demo account switched off' }).eq('id', t.id);
    if (s) await db().from('suppliers').update({ status: 'rejected', rejection_reason: 'Demo account switched off', quote_requests: false }).eq('id', s.id);
    await db().from('login_passwords').delete().in('email', [DEMO_TRADE.email, DEMO_SUPPLIER.email]);
    await db().from('sessions').delete().in('email', [DEMO_TRADE.email, DEMO_SUPPLIER.email]);
  }
  await saveState(on);
  revalidateTag('vat');
}

/** Called by the daily job: a demo left on is switched off after DEMO_MAX_HOURS. */
export async function demoAutoOff(): Promise<string> {
  const st = await demoState();
  if (!st.on || !st.since) return 'off';
  if (Date.now() - new Date(st.since).getTime() < DEMO_MAX_HOURS * 3_600_000) return 'still on';
  await setDemo(false);
  return 'switched off';
}
