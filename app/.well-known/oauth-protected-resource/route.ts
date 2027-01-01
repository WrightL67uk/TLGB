import { NextResponse } from 'next/server';
import { origin, MEMBER_MCP_URL } from '@/lib/oauth';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({ resource: MEMBER_MCP_URL(), authorization_servers: [origin()], bearer_methods_supported: ['header'] }, { headers: { 'Access-Control-Allow-Origin': '*' } });
}
