import { NextRequest, NextResponse } from 'next/server';
import { setDemo } from '@/lib/demoAccounts';

export const runtime = 'nodejs';

// Behind the admin login. Switches the two demo accounts on or off.
export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  const on = String(fd?.get('on') ?? '') === '1';
  try {
    await setDemo(on);
  } catch (e) {
    console.error('demo switch failed', e);
    return NextResponse.redirect(new URL(`/admin?demo_error=${encodeURIComponent(e instanceof Error ? e.message : 'failed')}`, req.url), 303);
  }
  return NextResponse.redirect(new URL(`/admin?demo=${on ? 'on' : 'off'}`, req.url), 303);
}
