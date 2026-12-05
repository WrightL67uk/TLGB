import 'server-only';
import { db } from './supabase';
import { isPaid } from './membership';
import { isNationwide, siteUrl } from './config';
import { createLoginToken } from './session';
import { emailFreeFollowup, type MissedLead } from './email';
import { miles } from './leadAlertJob';
import { optOutUrl } from './optOut';

const money = (n: number | null, c: string | null) =>
  n == null ? null : `${c && c !== 'GBP' ? `${c} ` : '£'}${n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}m` : n >= 1000 ? `${Math.round(n / 1000)}k` : n}`;

const PER_RUN = 10;

/**
 * Daily. One email, to an approved free listing 7 to 45 days after they joined, showing how many matching
 * public tenders they missed in the last fortnight. Sent once per listing, at most 10 a day, and only when
 * switched on from the admin page. Nothing is sent when no tender matched.
 */
export async function runFreeFollowups() {
  const { data: flag } = await db().from('site_settings').select('value').eq('key', 'free_followup').maybeSingle();
  if (flag?.value !== 'on') return { sent: 0, note: 'switched off' };
  const now = Date.now();
  const { data: members, error } = await db().from('businesses')
    .select('id, email, contact_name, trading_name, trades, lat, lng, radius_miles, status, founding_member, subscription_status, created_at')
    .eq('status', 'approved').eq('free_listing', true).is('free_followup_at', null).is('marketing_opt_out_at', null)
    .lte('created_at', new Date(now - 7 * 86_400_000).toISOString())
    .gte('created_at', new Date(now - 45 * 86_400_000).toISOString())
    .limit(100);
  if (error) return { sent: 0, note: 'not set up yet (run migrations 054 and 056)' };

  const since = new Date(now - 14 * 86_400_000).toISOString();
  const nowIso = new Date(now).toISOString();
  let sent = 0;
  for (const b of members ?? []) {
    if (sent >= PER_RUN) break;
    if (isPaid(b)) continue;
    const trades = (b.trades ?? []) as string[];
    if (!trades.length) continue;
    let q = db().from('leads').select('id, kind, region, lat, lng, value_amount, currency, deadline')
      .gt('created_at', since).or(`deadline.is.null,deadline.gte.${nowIso}`).overlaps('trades', trades).order('created_at', { ascending: false }).limit(200);
    if (!trades.includes('arborist')) q = q.neq('kind', 'trees');
    const { data } = await q;
    let leads = (data ?? []) as { kind: string; region: string | null; lat: number | null; lng: number | null; value_amount: number | null; currency: string | null; deadline: string | null }[];
    if (b.lat != null && b.lng != null && !isNationwide(b.radius_miles)) {
      leads = leads.filter((l) => l.lat == null || l.lng == null || miles(b.lat, b.lng, l.lat, l.lng) <= (b.radius_miles ?? 30) + 10);
    }
    if (!leads.length) continue;
    const examples: MissedLead[] = leads.slice(0, 3).map((l) => ({
      kind: l.kind === 'trees' ? 'Tree work' : 'Landscaping tender', region: l.region, value: money(l.value_amount, l.currency), deadline: l.deadline ? l.deadline.slice(0, 10) : null,
    }));
    const token = await createLoginToken(b.email as string, 7 * 24 * 60, 'nudge');
    const link = `${siteUrl()}/login/verify?token=${encodeURIComponent(token)}&next=${encodeURIComponent(`/account/${b.id}/plan`)}`;
    await emailFreeFollowup(b.email as string, (b.contact_name as string) || '', b.trading_name as string, leads.length, examples, link, optOutUrl(b.id as string));
    await db().from('businesses').update({ free_followup_at: nowIso }).eq('id', b.id);
    sent++;
  }
  return { sent };
}
