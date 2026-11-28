import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { TRADES, isNationwide } from '@/lib/config';

export const revalidate = 300;

const label = (slug: string) => TRADES.find((t) => t.slug === slug)?.label ?? slug;

export async function GET() {
  const { data } = await db()
    .from('businesses')
    .select('id, trading_name, lat, lng, radius_miles, trades')
    .eq('status', 'approved')
    .not('lat', 'is', null);
  const members = (data ?? []).map((b) => ({
    name: b.trading_name,
    id: b.id,
    lat: Number(b.lat),
    lng: Number(b.lng),
    miles: isNationwide(b.radius_miles) ? null : Number(b.radius_miles ?? 0),
    trades: (b.trades ?? []).map(label),
  }));
  return NextResponse.json({ members, updated: new Date().toISOString() });
}
