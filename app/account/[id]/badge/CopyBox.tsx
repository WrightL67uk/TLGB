'use client';

import { useState } from 'react';

export default function CopyBox({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div>
      <textarea readOnly value={text} rows={4} style={{ width: '100%', fontFamily: 'monospace', fontSize: '.85rem' }} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="sq" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* select instead */ } }}>
        {done ? 'Copied' : 'Copy the code'}
      </button>
    </div>
  );
}
