'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { visit } from './visitPartner';

/** Asks before remembering who sent the visitor. Nothing is stored unless they accept. */
export default function PartnerConsent({ code, name }: { code: string; name: string }) {
  const [state, setState] = useState<'ask' | 'yes' | 'no' | 'failed'>('ask');

  useEffect(() => { visit.partner = code; }, [code]);

  async function accept() {
    const res = await fetch('/api/partner-cookie', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) }).catch(() => null);
    setState(res?.ok ? 'yes' : 'failed');
  }

  return (
    <div className="ok-box" role="region" aria-label="Who introduced you">
      {state === 'ask' && (
        <>
          <p style={{ marginTop: 0 }}>
            <strong>{name}</strong> sent you here. They are credited if you join now. May we set a cookie for 90 days, so they are still credited if you come back later?{' '}
            <Link href="/legal/cookies">Cookie policy</Link>
          </p>
          <button type="button" className="primary" onClick={accept}>Accept</button>{' '}
          <button type="button" onClick={() => setState('no')}>No thanks</button>
        </>
      )}
      {state === 'yes' && <>Thank you. <strong>{name}</strong> will be credited if you join.</>}
      {state === 'no' && <>No cookie set. <strong>{name}</strong> is credited if you join now. If you come back later, type <strong>{code}</strong> in the code box.</>}
      {state === 'failed' && <>We could not save that. If you come back later, type <strong>{code}</strong> in the code box.</>}
    </div>
  );
}
