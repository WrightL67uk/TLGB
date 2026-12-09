import 'server-only';
import { revalidateTag } from 'next/cache';
import { db } from './supabase';
import { setPassword } from './passwords';
import { freeSlug } from './supplierAccount';
import { fillDemoPack } from './demoPack';
import { newReferralCode, creditBalance, addCredits } from './agencies';

// Two fake accounts for screen-share demos. Off by default: while off they are hidden from search and cannot log in.
export const DEMO_TRADE = { email: 'tradetest@example.com', password: 'trade test' };
export const DEMO_SUPPLIER = { email: 'suppliertest@example.com', password: 'supplier test' };
export const DEMO_RECRUITER = { email: 'recruitertest@example.com', password: 'recruiter test' };
export const DEMO_RECRUITER_EMAILS = [DEMO_RECRUITER.email, ...[1, 2, 3, 4, 5].map((n) => `recruitertest${n}@example.com`)];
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
  const { data: ags } = await db().from('agencies').select('id').in('email', DEMO_RECRUITER_EMAILS);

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
    // Recruitment agency, with two fake live vacancies and some credits
    for (const [idx, email] of DEMO_RECRUITER_EMAILS.entries()) {
      const agencyFields = {
        status: 'approved', subscription_status: 'active', paid_until: new Date(Date.now() + 30 * 86_400_000).toISOString(),
        approved_at: now, rejection_reason: null,
      };
      const { data: ag } = await db().from('agencies').select('id').eq('email', email).maybeSingle();
      let agencyId = ag?.id as string | undefined;
      if (agencyId) {
        await db().from('agencies').update(agencyFields).eq('id', agencyId);
      } else {
        const { data: created, error } = await db().from('agencies').insert({
          ...agencyFields,
          name: idx === 0 ? 'Recruiter Test (demonstration)' : `Recruiter Test ${idx} (demonstration)`,
          website: 'https://www.tlgb.co.uk',
          email_domain: 'example.com',
          phone: '01234 567892',
          email: email,
          contact_name: 'Demo Recruiter',
          job_title: 'Director',
          roles: ['operative', 'skilled', 'chargehand', 'supervisor'],
          placement_types: ['temporary', 'permanent'],
          covers: 'London and the South East (demonstration listing, not a real agency)',
          el_expiry: new Date(Date.now() + 260 * 86_400_000).toISOString().slice(0, 10),
          pl_expiry: new Date(Date.now() + 260 * 86_400_000).toISOString().slice(0, 10),
          memberships: ['rec'],
          rtw_confirmed: true,
          terms_accepted_at: now,
          referral_code: newReferralCode(),
        }).select('id').single();
        if (error) throw error;
        agencyId = created.id as string;
      }
      const bal = await creditBalance(agencyId);
      if (bal < 120) await addCredits(agencyId, 120 - bal, 'demo', `demo-${Date.now()}`, 'Demo top-up');
      // Fake vacancies: alerts_done_at is set so job seekers are never emailed about them
      await db().from('vacancies').delete().eq('agency_id', agencyId).like('title', '%(demonstration)');
      const expires = new Date(Date.now() + 30 * 86_400_000).toISOString();
      const base = {
        agency_id: agencyId, business_id: null, status: 'live', expires_at: expires, approved_at: now, alerts_done_at: now,
        client_name: 'Confidential client (demonstration)', postcode: 'SG1 1XA', area: 'Stevenage', lat: 51.9025, lng: -0.2025,
        apply_email: email, own_vehicle: false,
      };
      const { error: ve } = await db().from('vacancies').insert([
        { ...base, title: 'Landscape operative (demonstration)', level: 'operative', skills: ['mini_digger'], cards: [], work_types: ['full_time'], pay_min: 13, pay_max: 16, pay_period: 'hour',
          description: 'DEMONSTRATION VACANCY. Not a real job. Shows how an agency vacancy looks to job seekers and members.' },
        { ...base, title: 'Landscape supervisor (demonstration)', level: 'supervisor', skills: ['running_team', 'drawings'], cards: [], work_types: ['full_time', 'day_rate'], pay_min: 190, pay_max: 230, pay_period: 'day',
          description: 'DEMONSTRATION VACANCY. Not a real job. Shows how an agency vacancy looks to job seekers and members.' },
      ]);
      if (ve) throw ve;
      await setPassword(email, DEMO_RECRUITER.password);
    }
    await setPassword(DEMO_TRADE.email, DEMO_TRADE.password);
    await setPassword(DEMO_SUPPLIER.email, DEMO_SUPPLIER.password);
  } else {
    // Off: hidden from search, password removed, any open logins ended.
    if (t) await db().from('businesses').update({ status: 'suspended', reviewed_at: now, reviewed_by: 'demo', admin_notes: 'Demo account switched off' }).eq('id', t.id);
    if (s) await db().from('suppliers').update({ status: 'rejected', rejection_reason: 'Demo account switched off', quote_requests: false }).eq('id', s.id);
    for (const ag of ags ?? []) {
      await db().from('agencies').update({ status: 'rejected', rejection_reason: 'Demo account switched off' }).eq('id', ag.id);
      await db().from('vacancies').update({ status: 'removed' }).eq('agency_id', ag.id).like('title', '%(demonstration)');
    }
    const emails = [DEMO_TRADE.email, DEMO_SUPPLIER.email, ...DEMO_RECRUITER_EMAILS];
    await db().from('login_passwords').delete().in('email', emails);
    await db().from('sessions').delete().in('email', emails);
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
