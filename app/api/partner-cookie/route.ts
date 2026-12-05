import { NextRequest, NextResponse } from 'next/server';
import { findPartnerByCode, PARTNER_COOKIE, PARTNER_DAYS } from '@/lib/partners';
import { sameOrigin } from '@/lib/session';

export const runtime = 'nodejs';

/** Sets the partner cookie, only when the visitor presses Accept. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  const body = await req.json().catch(() => null);
  const partner = await findPartnerByCode(body?.code, { approvedOnly: true }).catch(() => null);
  if (!partner) return NextResponse.json({ ok: false }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PARTNER_COOKIE, partner.code, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * PARTNER_DAYS,
  });
  return res;
}
