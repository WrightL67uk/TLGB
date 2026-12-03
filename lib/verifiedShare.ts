import 'server-only';
import { db } from './supabase';
import { isPaid } from './membership';

/** Share of approved members who are verified (paid or founding). Null when it would not be a fair, useful number. */
export async function verifiedShare(): Promise<number | null> {
  const { data } = await db().from('businesses').select('status, founding_member, subscription_status').eq('status', 'approved');
  const rows = data ?? [];
  if (rows.length < 10) return null;
  const pct = Math.round((rows.filter((r) => isPaid(r as { status: string; founding_member: boolean; subscription_status: string })).length / rows.length) * 100);
  // A low number would work against the page, so only say it when it helps
  return pct >= 25 ? pct : null;
}
