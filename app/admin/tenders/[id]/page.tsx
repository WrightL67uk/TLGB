import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/supabase';
import { isUuid } from '@/lib/contractors';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Who a tender was sent to | TLGB admin' };

const ukDateTime = (d: string) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default async function SentTo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { data: job } = await db().from('contractor_jobs').select('id, title, status, published_at, notified_count').eq('id', id).maybeSingle();
  if (!job) notFound();
  // If the table has not been created yet this just comes back empty
  const { data: rows } = await db().from('contractor_job_recipients').select('business_id, created_at').eq('job_id', id).order('created_at').limit(2000);
  const ids = (rows ?? []).map((r) => r.business_id as string);
  const { data: bs } = ids.length ? await db().from('businesses').select('id, trading_name, email, base_postcode, founding_member, subscription_status').in('id', ids) : { data: [] as never[] };
  const by = new Map((bs ?? []).map((b) => [b.id as string, b]));
  const { data: replies } = await db().from('contractor_job_replies').select('business_id, status').eq('job_id', id);
  const replied = new Map((replies ?? []).map((r) => [r.business_id as string, r.status as string]));
  const list = (rows ?? []).map((r) => ({ ...by.get(r.business_id as string), business_id: r.business_id as string, at: r.created_at as string })).filter((x) => 'trading_name' in x);

  return (
    <div className="narrow wide">
      <p><Link href="/admin/tenders">&larr; Member tenders</Link></p>
      <h1>Who this tender was sent to</h1>
      <p><Link href={`/jobs/${job.id}`}>{job.title}</Link> <span className="muted small">&middot; {job.status}{job.published_at ? ` · sent ${ukDateTime(job.published_at)}` : ''} &middot; count recorded: {job.notified_count}</span></p>
      {!list.length ? (
        <p className="muted">No names were recorded for this tender. Names are kept only for tenders sent after this was switched on, so older ones show the count only.</p>
      ) : (
        <>
          <p className="muted small">{list.length} member{list.length === 1 ? '' : 's'} emailed. Only admin can see this list.</p>
          <table>
            <thead><tr><th align="left">Member</th><th align="left">Email</th><th align="left">Postcode</th><th align="left">Replied</th></tr></thead>
            <tbody>
              {list.map((m) => (
                <tr key={m.business_id}>
                  <td><Link href={`/admin/${m.business_id}`}>{(m as { trading_name: string }).trading_name}</Link></td>
                  <td>{(m as { email: string }).email}</td>
                  <td>{(m as { base_postcode?: string }).base_postcode ?? ''}</td>
                  <td>{replied.has(m.business_id) ? replied.get(m.business_id) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
