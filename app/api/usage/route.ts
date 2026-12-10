import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { getSessionEmail, sameOrigin } from '@/lib/session';
import { toolFor } from '@/lib/toolUsage';

export const runtime = 'nodejs';

/** Counts a page view against the signed-in member's listing. Best effort: never errors to the page. */
export async function POST(req: NextRequest) {
  const ok = NextResponse.json({ ok: true });
  try {
    if (!sameOrigin(req)) return ok;
    const { path } = await req.json();
    if (typeof path !== 'string' || path.length > 200) return ok;
    const tool = toolFor(path);
    const email = await getSessionEmail();
    if (!tool || !email || email.endsWith('@example.com')) return ok;
    const { data } = await db().from('businesses').select('id').eq('email', email).neq('status', 'draft').order('created_at');
    if (!data?.length) return ok;
    const inPath = path.match(/^\/account\/([0-9a-f-]{36})/)?.[1];
    const id = (data.find((b) => b.id === inPath) ?? data[0]).id as string;
    const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
    const { data: row } = await db().from('tool_usage').select('hits').eq('business_id', id).eq('tool', tool).eq('day', day).maybeSingle();
    if (row) await db().from('tool_usage').update({ hits: row.hits + 1 }).eq('business_id', id).eq('tool', tool).eq('day', day);
    else await db().from('tool_usage').insert({ business_id: id, tool, day, hits: 1 });
  } catch {}
  return ok;
}
