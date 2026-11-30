import 'server-only';
import { db } from '@/lib/supabase';
import { stripe, stripeEnabled } from '@/lib/stripe';

// Discount codes for the yearly listing. Each code lives in our table and, once Stripe is
// switched on, as a Stripe coupon (the discount) plus a promotion code (the word people type).

export const CODE_COOKIE = 'tlgb_code';
// Promotion codes are created on a pinned API version so the request shape stays the same
// whatever version the Stripe account defaults to.
const PROMO_VERSION = '2024-06-20';

export type DiscountCode = {
  id: string;
  created_at: string;
  code: string;
  /** percent and amount take money off. price sets the monthly membership price itself. */
  kind: 'percent' | 'amount' | 'price';
  value: number;
  duration: 'once' | 'repeating' | 'forever';
  duration_months: number | null;
  max_uses: number | null;
  expires_on: string | null;
  first_time_only: boolean;
  note: string | null;
  active: boolean;
  stripe_coupon_id: string | null;
  stripe_promo_id: string | null;
  /** Who the code works for. Missing until migration 052 is run, then the old behaviour applies. */
  applies_trades?: boolean;
  applies_suppliers?: boolean;
  applies_recruiters?: boolean;
};

export type Audience = 'trades' | 'suppliers' | 'recruiters';
export const AUDIENCES: { key: Audience; label: string; field: 'applies_trades' | 'applies_suppliers' | 'applies_recruiters'; join: string }[] = [
  { key: 'trades', label: 'Trades', field: 'applies_trades', join: '/join' },
  { key: 'suppliers', label: 'Suppliers', field: 'applies_suppliers', join: '/suppliers/join' },
  { key: 'recruiters', label: 'Recruiters', field: 'applies_recruiters', join: '/agencies/join' },
];

/** Does this code work for this kind of member? A code that sets a monthly price is for trades only. */
export function appliesTo(c: Pick<DiscountCode, 'kind' | 'applies_trades' | 'applies_suppliers' | 'applies_recruiters'>, who: Audience) {
  if (c.kind === 'price') return who === 'trades';
  const v = who === 'trades' ? c.applies_trades : who === 'suppliers' ? c.applies_suppliers : c.applies_recruiters;
  return v === undefined || v === null ? true : v; // before the migration, every code worked everywhere
}

export const audienceText = (c: DiscountCode) => AUDIENCES.filter((a) => appliesTo(c, a.key)).map((a) => a.label).join(', ') || 'Nobody';


export const cleanCode = (v: unknown) => String(v ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);

const money = (v: number) => `£${Number(v).toFixed(2).replace(/\.00$/, '')}`;

export function describe(c: Pick<DiscountCode, 'kind' | 'value' | 'duration' | 'duration_months'>) {
  if (c.kind === 'price') {
    if (c.duration === 'forever') return `monthly membership for ${money(c.value)} a month, for as long as you stay a member`;
    const n = c.duration_months ?? 3;
    return `monthly membership for ${money(c.value)} a month for your first ${n} monthly payment${n === 1 ? '' : 's'}`;
  }
  const off = c.kind === 'percent' ? `${Number(c.value)}% off` : `£${Number(c.value).toFixed(2).replace(/\.00$/, '')} off`;
  if (c.duration === 'once') return `${off} the first year`;
  if (c.duration === 'forever') return `${off} every year`;
  const months = c.duration_months ?? 12;
  if (months < 12) return `${off} each monthly payment for ${months} month${months === 1 ? '' : 's'}`;
  const years = Math.max(1, Math.round(months / 12));
  return `${off} for ${years} year${years === 1 ? '' : 's'}`;
}

/** True if the code can still be used, going by our own records. */
export function usable(c: DiscountCode, uses: number) {
  if (!c.active) return false;
  if (c.expires_on && new Date(c.expires_on + 'T23:59:59Z') < new Date()) return false;
  if (c.max_uses && uses >= c.max_uses) return false;
  return true;
}

export async function findCode(code: string) {
  const clean = cleanCode(code);
  if (!clean) return null;
  const { data } = await db().from('discount_codes').select('*').eq('code', clean).maybeSingle();
  if (!data) return null;
  const { count } = await db().from('discount_redemptions').select('id', { count: 'exact', head: true }).eq('code_id', data.id);
  return { code: data as DiscountCode, uses: count ?? 0 };
}

/** Makes the coupon and promotion code in Stripe for a code saved in our table. */
export async function pushToStripe(c: DiscountCode) {
  if (!stripeEnabled()) return c;
  const { getPricing } = await import('@/lib/pricing');
  const pricing = await getPricing();
  // A code that sets the monthly price is applied exactly when it comes through our plan page. It is
  // also mirrored into Stripe as money off (today's monthly price less the code price), so the same
  // word works if someone types it into the box on Stripe's payment page instead.
  const priceOff = c.kind === 'price' ? Math.round((pricing.membership.monthly - Number(c.value)) * 100) : 0;
  if (c.kind === 'price' && priceOff <= 0) return c;
  // Stripe counts a coupon's months from the day the membership starts, free trial included.
  // A code that lasts a few months is meant as that many PAID months, so the trial is added on top.
  let months = c.duration_months ?? (c.kind === 'price' ? 3 : 12);
  if (c.duration === 'repeating' && months < 12) {
    const trial = pricing.membership.trial_days;
    if (trial > 0) months += Math.ceil(trial / 30);
  }
  let coupon = c.stripe_coupon_id;
  if (!coupon) {
    const made = await stripe('POST', 'coupons', {
      name: `${c.code}: ${describe(c)}`.slice(0, 40),
      ...(c.kind === 'percent' ? { percent_off: Number(c.value) } : { amount_off: c.kind === 'price' ? priceOff : Math.round(Number(c.value) * 100), currency: 'gbp' }),
      duration: c.duration,
      ...(c.duration === 'repeating' ? { duration_in_months: months } : {}),
      metadata: { tlgb_code_id: c.id },
    });
    coupon = made.id as string;
    await db().from('discount_codes').update({ stripe_coupon_id: coupon }).eq('id', c.id);
  }
  let promo = c.stripe_promo_id;
  if (!promo) {
    const made = await stripe('POST', 'promotion_codes', {
      coupon,
      code: c.code,
      active: c.active ? 'true' : 'false',
      ...(c.max_uses ? { max_redemptions: c.max_uses } : {}),
      ...(c.expires_on ? { expires_at: Math.floor(new Date(c.expires_on + 'T23:59:59Z').getTime() / 1000) } : {}),
      ...(c.first_time_only ? { restrictions: { first_time_transaction: 'true' } } : {}),
      metadata: { tlgb_code_id: c.id },
    }, PROMO_VERSION);
    promo = made.id as string;
    await db().from('discount_codes').update({ stripe_promo_id: promo }).eq('id', c.id);
  }
  return { ...c, stripe_coupon_id: coupon, stripe_promo_id: promo };
}

export async function setActiveInStripe(c: DiscountCode, active: boolean) {
  if (!stripeEnabled() || !c.stripe_promo_id) return;
  await stripe('POST', `promotion_codes/${c.stripe_promo_id}`, { active: active ? 'true' : 'false' }, PROMO_VERSION);
}
