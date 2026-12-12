import Link from 'next/link';
import FaqList from './FaqList';
import GroupInvite from './GroupInvite';
import type { Faq } from '@/lib/faqs';

export type LandingSection = { h: string; p?: string[]; list?: { href?: string; text: string }[] };

/** A plain, useful landing page for one thing people search for. Content is passed in; every claim must be true of the live site. */
export default function SeoLanding({ h1, lead, sections, faqs, cta }: { h1: string; lead: string; sections: LandingSection[]; faqs: Faq[]; cta: { label: string; href: string }[] }) {
  return (
    <div className="narrow">
      <h1>{h1}</h1>
      <p className="lead">{lead}</p>
      {sections.map((s) => (
        <section key={s.h} style={{ marginTop: 22 }}>
          <h2>{s.h}</h2>
          {(s.p ?? []).map((t, i) => <p key={i}>{t}</p>)}
          {s.list && (
            <ul>{s.list.map((l) => <li key={l.text}>{l.href ? <Link href={l.href}>{l.text}</Link> : l.text}</li>)}</ul>
          )}
        </section>
      ))}
      <FaqList faqs={faqs} />
      <p style={{ marginTop: 28, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {cta.map((c, i) => <Link key={c.href} href={c.href} className={i === 0 ? 'sq sq-rust' : 'sq'}>{c.label}</Link>)}
      </p>
      <GroupInvite />
    </div>
  );
}
