import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { db } from '@/lib/supabase';
import { getSessionEmail, sameOrigin } from '@/lib/session';
import { tooMany } from '@/lib/rateLimit';
import { SIGN_BUCKET, ownerFolder } from '@/lib/signing';

export const runtime = 'nodejs';

// Gives a logged-in member a one-off link to upload a PDF straight to storage.
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: 'Please send the form from our website.' }, { status: 400 });
  const owner = await getSessionEmail();
  if (!owner) return NextResponse.json({ ok: false, error: 'Please log in first.' }, { status: 401 });
  if (await tooMany('sign-upload', owner, 60, 60 * 24)) return NextResponse.json({ ok: false, error: 'Too many uploads today. Please try again tomorrow.' }, { status: 429 });
  const path = `${ownerFolder(owner)}/${randomUUID()}.pdf`;
  const { data, error } = await db().storage.from(SIGN_BUCKET).createSignedUploadUrl(path);
  if (error || !data) { console.error('signed upload url failed', error); return NextResponse.json({ ok: false, error: 'Could not start the upload. Please try again.' }, { status: 500 }); }
  return NextResponse.json({ ok: true, path, url: data.signedUrl });
}
