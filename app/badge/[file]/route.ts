import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

const TICK = '<circle cx="30" cy="30" r="14" fill="#fff"/><path d="m23 30 5 5 9-10" fill="none" stroke="#163f27" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
const svg = (top: string, label: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="60" viewBox="0 0 220 60" role="img" aria-label="${top} ${label}"><rect width="220" height="60" rx="10" fill="#163f27"/>${TICK}<text x="54" y="25" font-family="Arial,Helvetica,sans-serif" font-size="12" fill="#cfe5c8">${top}</text><text x="54" y="44" font-family="Arial,Helvetica,sans-serif" font-size="16" font-weight="700" fill="#fff">${label}</text></svg>`;

const BADGES: Record<string, string> = {
  'verified.svg': svg('Verified member of', 'The Little Green Book'),
  'listed.svg': svg('Listed on', 'The Little Green Book'),
};

// The "Verified" and "Listed" badges members put on their own websites.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const body = BADGES[(await params).file];
  if (!body) return new Response('Not found', { status: 404 });
  return new Response(body, { headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
}
