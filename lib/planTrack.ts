import 'server-only';
import { db } from './supabase';

/** Counts a view of, or a choice on, the "before you choose free" page. Never blocks the page. */
export async function logPlanEvent(event: 'view' | 'go' | 'free', source: 'join' | 'account', businessId?: string | null) {
  try { await db().from('plan_choice_events').insert({ event, source, business_id: businessId ?? null }); } catch { /* table may not exist yet */ }
}
