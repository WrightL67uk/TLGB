import Link from 'next/link';
import { db } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

type Row = { created_at: string; tool: string; client: string | null; area: string | null; results: number | null; failed: boolean };
const RANGES = [7, 30, 90];
const SEARCHES = ['search_trades', 'search_suppliers'];

export default async function AdminAiUsage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const sp = await searchParams;
  const days = RANGES.includes(Number(sp.days)) ? Number(sp.days) : 30;
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const { data, error } = await db().from('mcp_calls').select('created_at, tool, client, area, results, failed').gte('created_at', since).order('created_at', { ascending: false }).limit(20000);
  const rows = (data ?? []) as Row[];

  const count = <T,>(items: T[], key: (r: T) => string | null) => {
    const m = new Map<string, number>();
    for (const i of items) { const k = key(i); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const byTool = count(rows, (r) => r.tool);
  const byArea = count(rows.filter((r) => r.area), (r) => r.area).slice(0, 15);
  const byClient = count(rows, (r) => r.client).slice(0, 10);
  const searches = rows.filter((r) => SEARCHES.includes(r.tool));
  const empty = searches.filter((r) => r.results === 0).length;
  const failed = rows.filter((r) => r.failed).length;
  const perDay = new Map<string, number>();
  for (const r of rows) { const d = r.created_at.slice(0, 10); perDay.set(d, (perDay.get(d) ?? 0) + 1); }
  const recent = [...perDay.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 14);

  return (
    <div>
      <p><Link href="/admin">&larr; Back to listings</Link></p>
      <h1>AI connector usage</h1>
      <p>
        How often AI assistants use the public connector at tlgb.co.uk/mcp. Only the tool, the outward part of the postcode and how many results came back are kept. No personal data.
        {' '}Show: {RANGES.map((r) => r === days ? <strong key={r}>{r} days </strong> : <span key={r}><Link href={`/admin/ai-usage?days=${r}`}>{r} days</Link>{' '}</span>)}
      </p>
      {error && <p className="err big">The usage table is not set up yet. Run migration 063_mcp_calls.sql in Supabase.</p>}
      {!error && rows.length === 0 && <p className="ok-box">Nothing recorded yet. Calls appear as people connect their AI assistant.</p>}

      {rows.length > 0 && (
        <>
          <p><strong>{rows.length}</strong> calls, <strong>{searches.length}</strong> searches, <strong>{empty}</strong> searches with no results, <strong>{failed}</strong> errors.</p>

          <h2>By tool</h2>
          <table><thead><tr><th>Tool</th><th>Calls</th></tr></thead><tbody>{byTool.map(([k, n]) => <tr key={k}><td>{k}</td><td>{n}</td></tr>)}</tbody></table>

          <h2>Where people search (postcode area)</h2>
          <table><thead><tr><th>Area</th><th>Searches</th></tr></thead><tbody>{byArea.map(([k, n]) => <tr key={k}><td>{k}</td><td>{n}</td></tr>)}</tbody></table>

          <h2>Which assistants</h2>
          <table><thead><tr><th>Client</th><th>Calls</th></tr></thead><tbody>{byClient.map(([k, n]) => <tr key={k}><td>{k}</td><td>{n}</td></tr>)}</tbody></table>

          <h2>Last 14 days</h2>
          <table><thead><tr><th>Day</th><th>Calls</th></tr></thead><tbody>{recent.map(([k, n]) => <tr key={k}><td>{k}</td><td>{n}</td></tr>)}</tbody></table>
        </>
      )}
    </div>
  );
}
