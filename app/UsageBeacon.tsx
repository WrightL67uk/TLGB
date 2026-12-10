'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Tells the server which page a signed-in member opened, so admin can see which tools get used. */
export default function UsageBeacon() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith('/admin')) return;
    fetch('/api/usage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path }), keepalive: true }).catch(() => {});
  }, [path]);
  return null;
}
