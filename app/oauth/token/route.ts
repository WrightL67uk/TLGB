import { NextRequest, NextResponse } from 'next/server';
import { exchangeCode, refresh } from '@/lib/oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Cache-Control': 'no-store', Pragma: 'no-cache' };
export const OPTIONS = () => new NextResponse(null, { status: 204, headers: H });

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const p = new URLSearchParams(raw.length < 5000 ? raw : '');
  const g = (k: string) => p.get(k) ?? '';
  const out = g('grant_type') === 'authorization_code'
    ? await exchangeCode({ code: g('code'), client_id: g('client_id'), redirect_uri: g('redirect_uri'), code_verifier: g('code_verifier') })
    : g('grant_type') === 'refresh_token'
      ? await refresh({ refresh_token: g('refresh_token'), client_id: g('client_id') })
      : null;
  if (!out) return NextResponse.json({ error: 'invalid_grant' }, { status: 400, headers: H });
  return NextResponse.json(out, { headers: H });
}
