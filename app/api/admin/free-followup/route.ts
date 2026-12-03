import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';

export const runtime = 'nodejs';

// Behind the admin login. Switches the free-listing follow-up email on or off (off until you say so).
export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  const on = String(fd?.get('on') ?? '') === '1';
  await db().from('site_settings').upsert({ key: 'free_followup', value: on ? 'on' : 'off', updated_at: new Date().toISOString() });
  return NextResponse.redirect(new URL(`/admin?followup=${on ? 'on' : 'off'}`, req.url), 303);
}
