import { NextRequest, NextResponse } from 'next/server';
import { logPlanEvent } from '@/lib/planTrack';

export const runtime = 'nodejs';

// Public join page: counts the choice, then sends the visitor on to the normal sign-up step.
export async function GET(req: NextRequest) {
  const to = req.nextUrl.searchParams.get('to');
  const go = to === 'go';
  await logPlanEvent(go ? 'go' : 'free', 'join');
  return NextResponse.redirect(new URL(go ? '/join?plan=year' : '/join?plan=free', req.url), 303);
}
