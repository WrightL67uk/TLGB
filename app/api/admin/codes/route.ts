import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { cleanCode, pushToStripe, setActiveInStripe, AUDIENCES, type DiscountCode } from '@/lib/discounts';

export const runtime = 'nodejs';

// Behind the admin password (middleware). Create a code, switch one on or off, or send one to Stripe.
const back = (req: NextRequest, q: string) => NextResponse.redirect(new URL(`/admin/codes?${q}`, req.url), 303);
const msg = (s: string) => 'msg=' + encodeURIComponent(s);
const err = (s: string) => 'error=' + encodeURIComponent(s);

export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  if (!fd) return back(req, err('Nothing was sent.'));
  const action = String(fd.get('action') ?? '');

  if (action === 'create') {
    const code = cleanCode(fd.get('code'));
    const kindRaw = String(fd.get('kind') ?? '');
    const kind = kindRaw === 'amount' ? 'amount' : kindRaw === 'price' ? 'price' : 'percent';
    const value = Number(fd.get('value'));
    const durationRaw = String(fd.get('duration') ?? 'once');
    const years = Math.max(1, Math.min(11, Math.round(Number(fd.get('years') || 2))));
    const maxUses = Number(fd.get('max_uses') || 0);
    const expires = String(fd.get('expires_on') ?? '');

    if (code.length < 3) return back(req, err('Codes need at least 3 letters or numbers.'));
    if (!(value > 0)) return back(req, err('Enter how much the discount is.'));
    if (kind === 'percent' && value > 100) return back(req, err('A percentage discount cannot be more than 100.'));
    if (kind === 'price' && durationRaw !== 'months' && durationRaw !== 'forever') return back(req, err('A set monthly price lasts for a number of monthly payments, or for life. Choose one of those under How long it lasts.'));
    if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return back(req, err('The end date is not a valid date.'));

    const ticks = Object.fromEntries(AUDIENCES.map((a) => [a.field, fd.get(a.field) === 'on'])) as Record<string, boolean>;
    if (kind === 'price') { ticks.applies_suppliers = false; ticks.applies_recruiters = false; ticks.applies_trades = true; }
    if (!Object.values(ticks).some(Boolean)) return back(req, err('Tick who the code is for: trades, suppliers or recruiters.'));

    const duration = durationRaw === 'forever' ? 'forever' : durationRaw === 'years' || durationRaw === 'months' ? 'repeating' : 'once';
    const row = {
      code,
      kind,
      value,
      duration,
      duration_months: duration === 'repeating' ? (durationRaw === 'months' ? years : Math.min(10, years) * 12) : null,
      max_uses: maxUses > 0 ? Math.round(maxUses) : null,
      expires_on: expires || null,
      first_time_only: fd.get('first_time_only') === 'on',
      note: String(fd.get('note') ?? '').trim().slice(0, 200) || null,
    };
    let { data, error } = await db().from('discount_codes').insert({ ...row, ...ticks }).select('*').single();
    // Before migration 052 is run the three tick columns do not exist: save the code without them.
    if (error?.code === '42703') ({ data, error } = await db().from('discount_codes').insert(row).select('*').single());
    if (error || !data) return back(req, err(error?.code === '23505' ? `${code} already exists.` : 'Could not save the code.'));
    try {
      await pushToStripe(data as DiscountCode);
    } catch (e) {
      console.error('discount code to Stripe failed', e);
      return back(req, err(`${code} is saved, but Stripe said: ${(e as Error).message}. Use "Send to Stripe" to try again.`));
    }
    return back(req, msg(`${code} created.`));
  }

  const id = String(fd.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return back(req, err('Code not found.'));
  const { data: c } = await db().from('discount_codes').select('*').eq('id', id).maybeSingle();
  if (!c) return back(req, err('Code not found.'));

  if (action === 'audience') {
    const ticks = Object.fromEntries(AUDIENCES.map((a) => [a.field, fd.get(a.field) === 'on'])) as Record<string, boolean>;
    if (c.kind === 'price') return back(req, err('A code that sets a monthly price is for trades only.'));
    if (!Object.values(ticks).some(Boolean)) return back(req, err('Tick at least one of trades, suppliers or recruiters. To stop a code working, switch it off instead.'));
    const { error } = await db().from('discount_codes').update(ticks).eq('id', id);
    if (error) return back(req, err('Could not save that. Has migration 052_code_audiences.sql been run?'));
    return back(req, msg(`${c.code} saved.`));
  }

  try {
    if (action === 'off' || action === 'on') {
      const active = action === 'on';
      await setActiveInStripe(c as DiscountCode, active);
      await db().from('discount_codes').update({ active }).eq('id', id);
      return back(req, msg(`${c.code} switched ${active ? 'on' : 'off'}.`));
    }
    if (action === 'stripe') {
      await pushToStripe(c as DiscountCode);
      return back(req, msg(`${c.code} sent to Stripe.`));
    }
  } catch (e) {
    console.error('discount code action failed', e);
    return back(req, err(`Stripe said: ${(e as Error).message}`));
  }
  return back(req, err('Unknown action.'));
}
