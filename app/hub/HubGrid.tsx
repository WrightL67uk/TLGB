'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { MenuSection } from '../menu/MenuList';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function HubGrid({ sections, paid }: { sections: MenuSection[]; paid: boolean }) {
  const [q, setQ] = useState('');
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = useMemo(() => sections
    .map((s) => ({
      ...s,
      items: s.items.filter((i) => {
        const hay = `${s.title} ${i.label} ${i.note} ${i.k ?? ''} ${i.href.replace(/[-/_?=#]/g, ' ')}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      }),
    }))
    .filter((s) => s.items.length), [sections, words.join(' ')]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="hub-search">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. RAMS, tenders, turf" aria-label="Search the site" autoComplete="off" />
      </div>
      {shown.length === 0 && <p className="hub-none">Nothing matches &ldquo;{q}&rdquo;.</p>}
      {shown.map((s, n) => (
        <section key={s.title} id={slug(s.title)} className={`hub-band hub-b${n % 5}`}>
          <h2>{s.title}</h2>
          {s.intro && <p className="hub-intro">{s.intro}</p>}
          <div className="hub-grid">
            {s.items.map((i) => (
              <Link key={i.href + i.label} href={i.href} className="hub-card" title={i.note} {...(i.download ? { prefetch: false } : {})}>
                <span className="hub-name">{i.label}</span>
                {i.tag && !paid && <span className="hub-tag">{i.tag}</span>}
                <span className="hub-note">{i.note}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
