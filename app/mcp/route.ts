import { NextRequest, NextResponse } from 'next/server';
import { handle, limited } from '@/lib/mcp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Public, read-only AI connector (MCP over HTTP). Stateless: every request stands alone.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization',
  'Access-Control-Max-Age': '86400',
};

export function OPTIONS() { return new NextResponse(null, { status: 204, headers: CORS }); }

// Browsers get sent to the how-to page. Streams are not offered, so other GETs are politely refused as the protocol allows.
export function GET(req: NextRequest) {
  if ((req.headers.get('accept') ?? '').includes('text/html')) return NextResponse.redirect(new URL('/ai', req.url), 302);
  return new NextResponse(null, { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS' } });
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return NextResponse.json({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Too many requests. Please slow down.' } }, { status: 429, headers: CORS });
  const raw = await req.text();
  if (raw.length > 20_000) return NextResponse.json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Request too large' } }, { status: 413, headers: CORS });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400, headers: CORS }); }

  const client = (req.headers.get('user-agent') ?? '').slice(0, 60) || null;
  const msgs = Array.isArray(body) ? body.slice(0, 10) : [body];
  const replies = (await Promise.all(msgs.map((m) => (m && typeof m === 'object' ? handle(m as Record<string, unknown>, client) : null)))).filter(Boolean);
  if (!replies.length) return new NextResponse(null, { status: 202, headers: CORS });
  return NextResponse.json(Array.isArray(body) ? replies : replies[0], { headers: CORS });
}
