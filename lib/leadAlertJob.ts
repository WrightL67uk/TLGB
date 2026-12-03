import 'server-only';
import { db } from './supabase';
import { isPaid } from './membership';
import { isNationwide, siteUrl } from './config';
import { emailLeadDigest, type LeadDigestItem } from './email';

export function miles(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

const money = (n: number | null, c: string | null) =>
  n == null ? null : `${c && c !== 'GBP' ? `${c} ` : '£'}${n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}m` : n >= 1000 ? `${Math.round(n / 1000)}k` : n}`;

type Lead = { id: string; title: string; buyer: string | null; contractor: string | null; region: string | null; lat: number | null; lng: number | null; value_amount: number | null; currency: string | null; deadline: string | null; kind: string; trades: string[] };

/**
 * Daily, after the tenders are fetched: emails each paying member who switched it on one
 * digest of the public tenders added since their last email that match their trades and area.
 * Never emails anyone who has not opted in. Does nothing until the 053 migration has been run.
 */
export async function runLeadAlerts() {
  const started = new Date().toISOString();
  const { data: members, error } = await db()
    .from('businesses')
    .select('id, email, contact_name, trading_name, trades, lat, lng, radius_miles, status, founding_member, subscription_status, lead_alerts_at')
    .eq('lead_alerts', true)
    .eq('status', 'approved')
    .limit(2000);
  if (error) return { sent: 0, note: 'not set up yet (run migration 053)' };

  let sent = 0;
  for (const b of members ?? []) {
    if (!isPaid(b)) continue;
    const since: string | null = b.lead_alerts_at;
    // First run after switching on: start counting from now, so the first email is only new tenders
    if (!since) { await db().from('businesses').update({ lead_alerts_at: started }).eq('id', b.id); continue; }
    const trades = (b.trades ?? []) as string[];
    if (!trades.length) continue;

    let q = db()
      .from('leads')
      .select('id, title, buyer, contractor, region, lat, lng, value_amount, currency, deadline, kind, trades')
      .gt('created_at', since)
      .or(`deadline.is.null,deadline.gte.${started}`)
      .overlaps('trades', trades)
      .order('created_at', { ascending: false })
      .limit(200);
    if (!trades.includes('arborist')) q = q.neq('kind', 'trees');
    const { data } = await q;
    let leads = (data ?? []) as Lead[];
    if (b.lat != null && b.lng != null && !isNationwide(b.radius_miles)) {
      leads = leads.filter((l) => l.lat == null || l.lng == null || miles(b.lat, b.lng, l.lat, l.lng) <= (b.radius_miles ?? 30) + 10);
    }
    if (leads.length) {
      const items: LeadDigestItem[] = leads.slice(0, 15).map((l) => ({
        title: l.title,
        who: l.buyer ?? l.contractor ?? null,
        region: l.region,
        value: money(l.value_amount, l.currency),
        deadline: l.deadline ? l.deadline.slice(0, 10) : null,
      }));
      await emailLeadDigest(b.email, b.contact_name, b.trading_name, items, leads.length, b.id);
      sent++;
    }
    await db().from('businesses').update({ lead_alerts_at: started }).eq('id', b.id);
  }
  return { sent, members: (members ?? []).length, site: siteUrl() };
}
