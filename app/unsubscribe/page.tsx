import type { Metadata } from 'next';
import { validOptOut } from '@/lib/optOut';

export const metadata: Metadata = { title: 'Unsubscribe | The Little Green Book', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** Reached from the unsubscribe link. A button does the work, so email scanners that open links change nothing. */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ b?: string; k?: string; done?: string; error?: string }> }) {
  const sp = await searchParams;
  if (sp.done) {
    return (
      <main className="container narrow">
        <h1>You have been unsubscribed</h1>
        <p>We will not email you about our other services. You will still get emails about your account, listing and payments.</p>
      </main>
    );
  }
  const b = sp.b ?? ''; const k = sp.k ?? '';
  if (sp.error || !validOptOut(b, k)) {
    return (
      <main className="container narrow">
        <h1>We could not do that</h1>
        <p>Email <a href="mailto:admin@tlgb.co.uk">admin@tlgb.co.uk</a> and we will unsubscribe you.</p>
      </main>
    );
  }
  return (
    <main className="container narrow">
      <h1>Unsubscribe?</h1>
      <p>We will stop emailing you about our other services. Your listing stays as it is.</p>
      <form method="post" action="/api/unsubscribe">
        <input type="hidden" name="b" value={b} /><input type="hidden" name="k" value={k} />
        <button className="primary">Unsubscribe</button>
      </form>
    </main>
  );
}
