import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase';
import { getSessionEmail } from '@/lib/session';
import { getClient, getRequest } from '@/lib/oauth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Connect an AI assistant | The Little Green Book', robots: { index: false } };

export default async function Consent({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { r } = await searchParams;
  const reqRow = await getRequest(r ?? '');
  if (!reqRow) return <div style={{ maxWidth: 520 }}><h1>This link has expired</h1><p>Go back to your AI assistant and start the connection again.</p></div>;
  const email = await getSessionEmail();
  if (!email) redirect(`/login?next=${encodeURIComponent(`/oauth/authorize/consent?r=${reqRow.id}`)}`);
  const client = await getClient(reqRow.client_id);
  const { data: biz } = await db().from('businesses').select('trading_name').eq('email', email).neq('status', 'draft');
  const host = (() => { try { return new URL(reqRow.redirect_uri).host; } catch { return 'unknown'; } })();
  const names = (biz ?? []).map((b) => b.trading_name as string);

  if (!names.length) return <div style={{ maxWidth: 520 }}><h1>No TLGB listing found</h1><p>You are logged in as {email}, but there is no member listing on that email. Log in with the email you use for your TLGB membership.</p></div>;

  return (
    <div style={{ maxWidth: 520 }}>
      <h1>Connect an AI assistant to your TLGB account?</h1>
      <div style={{ border: '1px solid #c9a227', background: '#fbf6e3', borderRadius: 8, padding: '10px 14px' }}>
        <p style={{ margin: 0 }}>The app calls itself <strong>{client?.client_name ?? 'an AI assistant'}</strong> and will send you back to <strong>{host}</strong>. <strong>Only continue if you started this yourself</strong> from your AI assistant just now, and that address looks right (Claude is claude.ai). If someone sent you this link, choose No.</p>
      </div>
      <p>You are logged in as <strong>{email}</strong> ({names.join(', ')}).</p>
      <p>If you approve, it will be able to <strong>read</strong> your listing, your insurance, accreditation, compliance document and staff ticket expiry dates, your payment tracker, your supplier price requests and the leads that match your trades.</p>
      <p>It cannot change anything, and it cannot see or do anything to do with payments, refunds or your card. You can stop it at any time by letting the connection expire: it lasts 30 days from today and using it does not extend that.</p>
      <form method="post" action="/oauth/authorize/decision" style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <input type="hidden" name="r" value={reqRow.id} />
        <button className="sq sq-rust" type="submit" name="decision" value="allow">Yes, connect it</button>
        <button className="sq" type="submit" name="decision" value="deny">No thanks</button>
      </form>
    </div>
  );
}
