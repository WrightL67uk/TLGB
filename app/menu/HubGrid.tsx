'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { MenuSection } from './MenuList';

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Most used first. Anything not listed goes after these, in its original order.
const ORDER = ['Find work', 'Find trades and suppliers', 'Member tools', 'Toolkit', 'Guides and help', 'Staff and job seekers',
  'For main contractors', 'Templates (Word)', 'Downloads', 'Your account', 'Legal and policies'];
const TONES = ['green', 'rust', 'teal', 'forest', 'leaf'];
const LIMIT = 8;

const I = (d: string) => <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>;
const ICONS: Record<string, React.ReactNode> = {
  'Find work': I('M3 7h18v12H3zM8 7V4h8v3M3 12h18'),
  'Find trades and suppliers': <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>,
  'Member tools': I('M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.4 2.4-2.6-.6-.6-2.6z'),
  'Toolkit': I('M4 20h16M6 20V10m6 10V4m6 16v-7'),
  'Guides and help': I('M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM8 8h7M8 12h7'),
  'Staff and job seekers': <svg viewBox="0 0 24 24" aria-hidden><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M16 5a3.5 3.5 0 0 1 0 7M18 14c2 .6 3.3 2.5 3.5 6" /></svg>,
  'For main contractors': I('M4 21V8l8-5 8 5v13zM9 21v-6h6v6'),
  'Templates (Word)': I('M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7'),
  'Downloads': I('M12 3v12m0 0-4-4m4 4 4-4M4 20h16'),
  'Your account': <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 4-7 8-7s7 2 8 7" /></svg>,
  'Legal and policies': I('M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6zM9 12l2 2 4-4'),
};

export type Step = { label: string; href: string; done: boolean };

export default function HubGrid({ sections, paid, steps = [] }: { sections: MenuSection[]; paid: boolean; steps?: Step[] }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);

  const ordered = useMemo(() => {
    const rank = (t: string) => { const i = ORDER.indexOf(t); return i < 0 ? 99 : i; };
    return [...sections].sort((a, b) => rank(a.title) - rank(b.title));
  }, [sections]);

  const shown = useMemo(() => ordered
    .map((s, n) => ({
      ...s, n,
      items: s.items.filter((i) => {
        const hay = `${s.title} ${i.label} ${i.note} ${i.k ?? ''} ${i.href.replace(/[-/_?=#]/g, ' ')}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      }),
    }))
    .filter((s) => s.items.length), [ordered, words.join(' ')]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = sections.reduce((n, s) => n + s.items.length, 0);

  return (
    <>
      <div className="band hub-hero">
        <div className="band-in hub-hero-in">
          <span className="hero-tag">everything in one place</span>
          <h1>Find any page or tool in a tap</h1>
          <div className="hub-search">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. RAMS, tenders, turf" aria-label="Search the site" autoComplete="off" />
          </div>
          {!q && (
            <nav className="hub-chips" aria-label="Sections">
              {ordered.map((s) => <a key={s.title} href={`#${slug(s.title)}`}>{s.title}</a>)}
            </nav>
          )}
          <p className="hero-note">{total} pages, tools and guides in {sections.length} groups.</p>
        </div>
      </div>

      {!q && steps.length > 0 && steps.some((s) => !s.done) && (
        <section className="band hub-band">
          <div className="band-in hub-in tone-green">
            <div className="hub-head">
              <span className="hub-icon">{I('M5 12l4 4 10-10')}</span>
              <div>
                <h2>get set up</h2>
                <p className="hub-intro">{steps.filter((s) => s.done).length} of {steps.length} done. Members who finish these get the most out of TLGB.</p>
              </div>
            </div>
            <div className="hub-bar"><span style={{ width: `${(steps.filter((s) => s.done).length / steps.length) * 100}%` }} /></div>
            <ul className="hub-steps">
              {steps.map((s) => (
                <li key={s.label} className={s.done ? 'done' : ''}>
                  <Link href={s.href}><span className="hub-tick" aria-hidden>{s.done ? '✓' : ''}</span>{s.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {shown.length === 0 && <p className="hub-none">Nothing matches &ldquo;{q}&rdquo;.</p>}

      {shown.map((s) => {
        const tone = TONES[s.n % TONES.length];
        const long = !q && s.items.length > LIMIT && !open[s.title];
        const items = long ? s.items.slice(0, LIMIT) : s.items;
        return (
          <section key={s.title} id={slug(s.title)} className={`band hub-band ${s.n % 2 ? 'hub-alt' : ''}`}>
            <div className={`band-in hub-in tone-${tone}`}>
              <div className="hub-head">
                <span className="hub-icon">{ICONS[s.title] ?? I('M4 4h16v16H4z')}</span>
                <div>
                  <h2>{s.title.toLowerCase()}</h2>
                  {s.intro && <p className="hub-intro">{s.intro}</p>}
                </div>
              </div>
              <div className="hub-grid">
                {items.map((i) => (
                  <Link key={i.href + i.label} href={i.href} className="hub-card" title={i.note} {...(i.download ? { prefetch: false } : {})}>
                    <span className="hub-name">{i.label}</span>
                    <span className="hub-note">{i.note}</span>
                    {i.tag && !paid && <span className="hub-tag">{i.tag}</span>}
                    <span className="hub-go" aria-hidden>→</span>
                  </Link>
                ))}
              </div>
              {long && <button type="button" className="hub-more" onClick={() => setOpen({ ...open, [s.title]: true })}>Show all {s.items.length}</button>}
            </div>
          </section>
        );
      })}
    </>
  );
}
