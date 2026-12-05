'use client';

import { useState } from 'react';
import Link from 'next/link';

/** Asks before remembering who sent the visitor. Nothing is stored unless they accept. */
export default function PartnerConsent({ code, name }: { code: string; name: string }) {
  const [state, setState] = useState<'ask' | 'yes' | 'no' | 'failed'>('ask');

  async function accept() {
    const res = await fetch('/api/partner-cookie', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) }).catch(() => null);
    setState(res?.ok ? 'yes' : 'failed');
  }

  return (
    <div className="ok-box" role="region" aria-label="Who introduced you">
      {state === 'ask' && (
        <>
          <p style={{ marginTop: 0 }}>
            <strong>{name}</strong> sent you here. May we set a cookie for 90 days to remember that, so they are credited if you join?{' '}
            <Link href="/legal/cookies">Cookie policy</Link>
          </p>
          <button type="button" className="primary" onClick={accept}>Accept</button>{' '}
          <button type="button" onClick={() => setState('no')}>No thanks</button>
        </>
      )}
      {state === 'yes' && <>Thank you. <strong>{name}</strong> will be credited if you join.</>}
      {state === 'no' && <>No cookie set. To credit <strong>{name}</strong>, type <strong>{code}</strong> in the code box when you choose your plan.</>}
      {state === 'failed' && <>We could not save that. Type <strong>{code}</strong> in the code box when you choose your plan.</>}
    </div>
  );
}
