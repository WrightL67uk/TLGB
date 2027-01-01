import { NextResponse } from 'next/server';
import { origin } from '@/lib/oauth';

export const dynamic = 'force-dynamic';

export function GET() {
  const o = origin();
  return NextResponse.json({
    issuer: o,
    authorization_endpoint: `${o}/oauth/authorize`,
    token_endpoint: `${o}/oauth/token`,
    registration_endpoint: `${o}/oauth/register`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
  }, { headers: { 'Access-Control-Allow-Origin': '*' } });
}
