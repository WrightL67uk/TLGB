import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { validOptOut } from '@/lib/optOut';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  const b = String(fd?.get('b') ?? ''); const k = String(fd?.get('k') ?? '');
  const to = (q: string) => NextResponse.redirect(new URL(`/unsubscribe?${q}`, req.url), 303);
  if (!validOptOut(b, k)) return to('error=1');
  const { error } = await db().from('businesses').update({ marketing_opt_out_at: new Date().toISOString() }).eq('id', b);
  return to(error ? 'error=1' : 'done=1');
}
