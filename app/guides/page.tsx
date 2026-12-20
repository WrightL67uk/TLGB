import Link from 'next/link';
import { HOW_TOS, GROUPS } from '@/lib/howTo';
import GroupInvite from '../GroupInvite';
import '../resources.css';

export const metadata = {
  alternates: { canonical: '/guides' },
  title: 'Guides | The Little Green Book',
  description: 'How to use every part of The Little Green Book, plus practical guides on finding leads, winning tenders and the retention ban.',
};

const KNOW_HOW = [
  { href: '/guides/finding-leads', title: 'Finding leads worth chasing', text: 'Which leads turn into work, and how to work each type.' },
  { href: '/guides/get-on-a-tier-1-supply-chain', title: 'Getting onto a tier 1 supply chain', text: 'What main contractors ask for, how to register and how to stay on their approved lists.' },
  { href: '/guides/chas-smas-constructionline', title: 'CHAS vs SMAS vs Constructionline', text: 'What each accreditation covers and which to get first.' },
  { href: '/guides/what-a-pqq-asks-for', title: 'What a PQQ asks for', text: 'Section by section, and the evidence to have ready.' },
  { href: '/guides/winning-tenders', title: 'Winning tenders and PQQs', text: 'Prequalification, pricing to win and getting onto contractors’ approved lists.' },
  { href: '/guides/landscaping-insurance', title: 'Insurance for landscapers', text: 'Public liability, employers liability and professional indemnity, and what clients ask to see.' },
  { href: '/guides/biodiversity-net-gain', title: 'Biodiversity net gain', text: 'What the 10% rule means in England, who does what, and what to ask an ecologist.' },
  { href: '/guides/choosing-a-landscaping-subcontractor', title: 'Finding and checking a subcontractor', text: 'Where to find landscaping subcontractors, what to check before you appoint one and the warning signs.' },
  { href: '/guides/pest-control', title: 'Pest control for grounds and sites', text: 'When to call a pest controller, what to check before you appoint one and what to ask them.' },
  { href: '/guides/choosing-a-landscaping-supplier', title: 'Choosing a landscaping supplier', text: 'How to find suppliers that deliver to you, what to ask before you order and how to compare quotes.' },
  { href: '/guides/hoggin', title: 'Hoggin', text: 'What hoggin is, where it is used for paths and drives, its limits and what to ask a supplier.' },
  { href: '/guides/retention-ban', title: 'The retention ban', text: 'Where the law has got to, when it could start and what to do now.' },
];

export default function GuidesPage() {
  return (
    <div>
      <h1>Guides</h1>
      <p className="lead">How to use every part of the site, and straight answers on finding work, winning it and getting paid. Tools and templates are in the <Link href="/toolkit">Toolkit</Link>.</p>

      <GroupInvite lead="Got a question the guides do not answer?" />

      {GROUPS.map((g) => (
        <section key={g.key} style={{ marginBottom: 28 }}>
          <h2 style={{ color: 'var(--forest)', marginBottom: 4 }}>{g.title}</h2>
          <p className="muted" style={{ margin: '0 0 12px' }}>{g.blurb}</p>
          <div className="guide-index">
            {HOW_TOS.filter((h) => h.group === g.key).map((h) => (
              <Link key={h.slug} href={`/guides/${h.slug}`}>
                <h2>{h.title}</h2>
                <p>{h.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section style={{ marginBottom: 28 }}>
        <h2 style={{ color: 'var(--forest)', marginBottom: 4 }}>Know-how</h2>
        <p className="muted" style={{ margin: '0 0 12px' }}>Practical advice for landscaping and external works businesses.</p>
        <div className="guide-index">
          {KNOW_HOW.map((k) => <Link key={k.href} href={k.href}><h2>{k.title}</h2><p>{k.text}</p></Link>)}
        </div>
      </section>

      <p className="muted">Also: <Link href="/christmas-tree-carbon">is a real Christmas tree carbon neutral?</Link> and <Link href="/partners/perennial">Perennial, our charity partner</Link>.</p>

      <p className="muted">Looking for a calculator, template or finder? See the <Link href="/toolkit">Toolkit</Link>.</p>
    </div>
  );
}
