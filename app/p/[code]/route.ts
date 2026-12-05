import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { findPartnerByCode } from '@/lib/partners';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** A partner's own link, tlgb.co.uk/p/CODE: counts the visit and opens the sign-up, which asks before setting any cookie. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const partner = await findPartnerByCode(code, { approvedOnly: true }).catch(() => null);
  const url = new URL('/join', req.url);
  if (partner) {
    url.searchParams.set('partner', partner.code);
    // A visit count for the partner's dashboard. Nothing about the visitor is stored.
    await db().from('partner_clicks').insert({ partner_id: partner.id }).then(() => null, () => null);
  }
  return NextResponse.redirect(url, 307);
}
