import Link from 'next/link';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

type Row = { business_id: string; tool: string; day: string; hits: number };
const RANGES = [7, 30, 90];

export default async function AdminUsage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const sp = await searchParams;
  const days = RANGES.includes(Number(sp.days)) ? Number(sp.days) : 30;
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

  const { data, error } = await db().from('tool_usage').select('business_id, tool, day, hits').gte('day', since).limit(50000);
  const rows = (data ?? []) as Row[];

  const ids = [...new Set(rows.map((r) => r.business_id))];
  const { data: bs } = ids.length ? await db().from('businesses').select('id, trading_name, plan, subscription_status, founding_member').in('id', ids) : { data: [] };
  const biz = new Map((bs ?? []).map((b) => [b.id as string, b]));

  const byTool = new Map<string, { members: Set<string>; hits: number; last: string }>();
  const byMember = new Map<string, { tools: Map<string, number>; hits: number; last: string }>();
  for (const r of rows) {
    const t = byTool.get(r.tool) ?? { members: new Set<string>(), hits: 0, last: '' };
    t.members.add(r.business_id); t.hits += r.hits; if (r.day > t.last) t.last = r.day;
    byTool.set(r.tool, t);
    const m = byMember.get(r.business_id) ?? { tools: new Map<string, number>(), hits: 0, last: '' };
    m.tools.set(r.tool, (m.tools.get(r.tool) ?? 0) + r.hits); m.hits += r.hits; if (r.day > m.last) m.last = r.day;
    byMember.set(r.business_id, m);
  }
  const tools = [...byTool.entries()].sort((a, b) => b[1].members.size - a[1].members.size || b[1].hits - a[1].hits);
  const members = [...byMember.entries()].sort((a, b) => b[1].hits - a[1].hits);
  const d = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  return (
    <div>
      <p><Link href="/admin">&larr; Back to listings</Link></p>
      <h1>Tool usage</h1>
      <p>
        Which signed-in members opened which tools. Counts page opens, one per visit, grouped by day. It only counts from the day this was switched on, and does not include demo accounts or downloads.
        {' '}Show: {RANGES.map((r) => r === days ? <strong key={r}>{r} days </strong> : <span key={r}><Link href={`/admin/usage?days=${r}`}>{r} days</Link>{' '}</span>)}
      </p>
      {error && <p className="err big">The usage table is not set up yet. Run migration 060_tool_usage.sql in Supabase.</p>}
      {!error && rows.length === 0 && <p className="ok-box">Nothing recorded yet. Counting starts as members open pages.</p>}

      {tools.length > 0 && (
        <>
          <h2>By tool</h2>
          <table>
            <thead><tr><th>Tool</th><th>Members</th><th>Opens</th><th>Last used</th></tr></thead>
            <tbody>{tools.map(([t, v]) => <tr key={t}><td>{t}</td><td>{v.members.size}</td><td>{v.hits}</td><td>{d(v.last)}</td></tr>)}</tbody>
          </table>

          <h2>By member</h2>
          <table>
            <thead><tr><th>Member</th><th>Opens</th><th>Last active</th><th>Tools used</th></tr></thead>
            <tbody>
              {members.map(([id, v]) => {
                const b = biz.get(id);
                return (
                  <tr key={id}>
                    <td><Link href={`/admin/${id}`}>{b?.trading_name ?? id}</Link></td>
                    <td>{v.hits}</td>
                    <td>{d(v.last)}</td>
                    <td>{[...v.tools.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t} (${n})`).join(', ')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
