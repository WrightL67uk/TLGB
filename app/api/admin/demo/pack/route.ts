import { demoPackZip } from '@/lib/demoPack';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Behind the admin login. A zip of the fake demo documents and photos.
export async function GET() {
  const buf = await demoPackZip();
  return new Response(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="tlgb-demo-pack.zip"',
      'Cache-Control': 'no-store',
    },
  });
}
