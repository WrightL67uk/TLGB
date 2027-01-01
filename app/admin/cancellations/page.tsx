import Link from 'next/link';
import { db } from '@/lib/supabase';
import { reasonLabel } from '@/lib/cancelReasons';

export const dynamic = 'force-dynamic';

type Row = { id: string; business_id: string | null; business_name: string | null; source: string; reason: string; detail: string | null; would_return: string | null; offer_shown?: boolean; accepted_offer?: boolean; created_at: string };

export default async function AdminCancellations() {
  const { data, error } = await db().from('cancellation_feedback').select('*').order('created_at', { ascending: false }).limit(500);
  const rows = (data ?? []) as Row[];
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.reason, (counts.get(r.reason) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const when = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div>
      <p><Link href="/admin">&larr; Back to listings</Link></p>
      <h1>Cancellations</h1>
      <p><Link href="/admin/cancellations/preview">See the page members get before cancelling</Link></p>
      <p>
        Why members cancel. Answers come from the page shown before cancelling. If someone skips it, or cancels some other way, the row still appears with &ldquo;No reason given&rdquo;.
        A failed payment is not a cancellation and is not listed here.
      </p>
      {error && <p className="err big">The cancellations table is not set up yet. Run migration 061_cancellation_feedback.sql in Supabase.</p>}
      {!error && rows.length === 0 && <p className="ok-box">Nothing recorded yet.</p>}

      {top.length > 0 && (
        <>
          <h2>Reasons, most common first</h2>
          <table>
            <thead><tr><th>Reason</th><th>Members</th></tr></thead>
            <tbody>{top.map(([k, n]) => <tr key={k}><td>{reasonLabel(k)}</td><td>{n}</td></tr>)}</tbody>
          </table>

          <h2>Every cancellation</h2>
          <table>
            <thead><tr><th>Date</th><th>Member</th><th>Reason</th><th>Their words</th><th>Would return</th><th>Half price offer</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{when(r.created_at)}</td>
                  <td>{r.business_id ? <Link href={`/admin/${r.business_id}`}>{r.business_name ?? 'Member'}</Link> : (r.business_name ?? 'Deleted member')}</td>
                  <td>{reasonLabel(r.reason)}</td>
                  <td>{r.detail ?? ''}</td>
                  <td>{r.would_return ?? ''}</td>
                  <td>{r.accepted_offer ? 'Took it, stayed' : r.offer_shown ? 'Shown, declined' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
