import { NextRequest, NextResponse } from 'next/server';
import { okRedirect, registerClient } from '@/lib/oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
export const OPTIONS = () => new NextResponse(null, { status: 204, headers: CORS });

// Dynamic client registration: AI assistants introduce themselves here. They get no access until a member approves.
export async function POST(req: NextRequest) {
  const raw = await req.text();
  let b: Record<string, unknown> = {};
  try { b = raw.length < 5000 ? JSON.parse(raw) : {}; } catch { /* handled below */ }
  const uris = Array.isArray(b.redirect_uris) ? b.redirect_uris.filter((u): u is string => typeof u === 'string').slice(0, 5) : [];
  if (!uris.length || !uris.every(okRedirect)) return NextResponse.json({ error: 'invalid_redirect_uri' }, { status: 400, headers: CORS });
  const name = typeof b.client_name === 'string' ? b.client_name : 'AI assistant';
  const client_id = await registerClient(name, uris).catch(() => null);
  if (!client_id) return NextResponse.json({ error: 'temporarily_unavailable' }, { status: 429, headers: CORS });
  return NextResponse.json({
    client_id, client_name: name.slice(0, 80), redirect_uris: uris, token_endpoint_auth_method: 'none',
    grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'],
  }, { status: 201, headers: CORS });
}
