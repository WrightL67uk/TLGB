import { NextRequest, NextResponse } from 'next/server';
import { getClient, saveRequest } from '@/lib/oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const bad = (m: string) => new NextResponse(`Sorry, this connection request is not valid (${m}).`, { status: 400 });

// Start of the sign-in: checks the request, keeps it safely, and sends the member to the approve page.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const client = await getClient(q.get('client_id') ?? '');
  const redirect = q.get('redirect_uri') ?? '';
  if (!client || !client.redirect_uris.includes(redirect)) return bad('unknown app');
  const back = (err: string) => { const u = new URL(redirect); u.searchParams.set('error', err); const s = q.get('state'); if (s) u.searchParams.set('state', s); return NextResponse.redirect(u, 302); };
  if (q.get('response_type') !== 'code') return back('unsupported_response_type');
  const challenge = q.get('code_challenge') ?? '';
  if (q.get('code_challenge_method') !== 'S256' || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) return back('invalid_request');
  const id = await saveRequest({ client_id: client.client_id, redirect_uri: redirect, state: (q.get('state') ?? '').slice(0, 500) || null, code_challenge: challenge });
  return NextResponse.redirect(new URL(`/oauth/authorize/consent?r=${id}`, req.url), 302);
}
