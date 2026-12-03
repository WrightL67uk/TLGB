'use client';
import { uploadPdfDirect } from '@/lib/signUpload';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Person = { id: string; name: string; role: string | null };
type Row = { name: string; email: string; on: boolean };

const KEY = (bid: string) => `tlgb-rams-emails-${bid}`;
const MAX = 40;

export default function RamsForm({ businessId, me, team }: { businessId: string; me: string; team: Person[] }) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('Please read this RAMS before you start work, then sign to confirm you have read and understood it. Ask me if anything is unclear.');
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Row[]>(team.length ? team.map((p) => ({ name: p.name, email: '', on: false })) : [{ name: '', email: '', on: true }]);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Remember staff emails on this device only, so next time it is one tap
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY(businessId)) ?? '{}') as Record<string, string>;
      setRows((r) => r.map((x) => (x.email || !saved[x.name] ? x : { ...x, email: saved[x.name] })));
    } catch { /* storage not available */ }
  }, [businessId]);

  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const chosen = rows.filter((r) => r.on);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) return setError('Choose the RAMS PDF.');
    if (!chosen.length) return setError('Tick at least one person.');
    if (chosen.some((r) => !r.name.trim() || !/^\S+@\S+\.\S+$/.test(r.email.trim()))) return setError('Each person you tick needs a name and an email address.');
    if (!agree) return setError('Please tick the box to confirm.');
    setBusy(true);
    try {
      const up = await uploadPdfDirect(file);
      if ('error' in up) return setError(up.error);
      const fd = new FormData();
      fd.set('uploadPath', up.path); fd.set('fileName', file.name); fd.set('title', title); fd.set('message', message); fd.set('kind', 'rams');
      fd.set('signers', JSON.stringify(chosen.map((r) => ({ name: r.name.trim(), email: r.email.trim() }))));
      const res = await fetch('/api/sign/create', { method: 'POST', body: fd });
      const json = await res.json().catch(() => null);
      if (json?.ok) {
        try {
          const saved: Record<string, string> = {};
          for (const r of rows) if (r.name.trim() && r.email.trim()) saved[r.name.trim()] = r.email.trim();
          localStorage.setItem(KEY(businessId), JSON.stringify(saved));
        } catch { /* ignore */ }
        router.push(`/sign/${json.id}?msg=${encodeURIComponent(`Sent. ${chosen.length} ${chosen.length === 1 ? 'person has' : 'people have'} been emailed.`)}`);
      } else setError(json?.error ?? 'Something went wrong. Please try again.');
    } catch {
      setError('Could not connect. Check your internet and try again, then send again.');
    } finally { setBusy(false); }
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>Site or job<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={150} placeholder="e.g. Planting and turfing, Plot 12 to 40, Elm Road" /></label>
      <label>RAMS (PDF)<input type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /></label>

      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, marginBottom: 8 }}>Who needs to read and sign it?</legend>
        {team.length > 0 && (
          <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setRows((r) => r.map((x) => ({ ...x, on: true })))}>Tick everyone</button>
            <button type="button" onClick={() => setRows((r) => r.map((x) => ({ ...x, on: false })))}>Clear</button>
          </p>
        )}
        {rows.map((r, i) => (
          <div className="sign-signer" key={i} style={{ alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', margin: 0 }}>
              <input type="checkbox" checked={r.on} onChange={(e) => set(i, { on: e.target.checked })} aria-label={`Send to ${r.name || 'this person'}`} />
            </label>
            <input value={r.name} onChange={(e) => set(i, { name: e.target.value })} placeholder="Full name" maxLength={120} aria-label={`Person ${i + 1} name`} />
            <input type="email" value={r.email} onChange={(e) => set(i, { email: e.target.value, on: e.target.value ? true : r.on })} placeholder="Email address" maxLength={200} aria-label={`Person ${i + 1} email`} />
          </div>
        ))}
        <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {rows.length < MAX && <button type="button" onClick={() => setRows((r) => [...r, { name: '', email: '', on: true }])}>Add someone else</button>}
          {!rows.some((r) => r.email.toLowerCase() === me) && rows.length < MAX && <button type="button" onClick={() => setRows((r) => [...r, { name: '', email: me, on: true }])}>Add me</button>}
        </p>
        <p className="muted small">{chosen.length} selected, up to {MAX}. Everyone signs in their own time. Emails are remembered on this device for next time. Your team list on the Team page supplies the names.</p>
      </fieldset>

      <label>Message (optional)<textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={1500} /></label>
      <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I understand that TLGB only runs the signing. It does not write or check this RAMS, gives no safety or legal advice about it and is not a party to it. I have the right to send it.</label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="primary" type="submit" disabled={busy}>{busy ? 'Sending...' : `Send to ${chosen.length || ''} ${chosen.length === 1 ? 'person' : 'people'}`.replace('  ', ' ')}</button>
    </form>
  );
}
