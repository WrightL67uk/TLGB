import { NextRequest, NextResponse } from 'next/server';
import { getSessionEmail, sameOrigin } from '@/lib/session';
import { getRequest, issueCode } from '@/lib/oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  if (!fd || !sameOrigin(req)) return new NextResponse('Please use the buttons on our website.', { status: 400 });
  const row = await getRequest(String(fd.get('r') ?? ''));
  if (!row) return new NextResponse('This link has expired. Start the connection again from your AI assistant.', { status: 400 });
  const email = await getSessionEmail();
  if (!email) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(`/oauth/authorize/consent?r=${row.id}`)}`, req.url), 303);
  const target = new URL(row.redirect_uri);
  if (row.state) target.searchParams.set('state', row.state);
  if (fd.get('decision') === 'allow') target.searchParams.set('code', await issueCode(row, email));
  else target.searchParams.set('error', 'access_denied');
  return NextResponse.redirect(target, 303);
}
