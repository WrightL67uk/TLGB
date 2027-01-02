import Link from 'next/link';
import { TEMPLATES } from '@/lib/templates';
import GroupInvite from '../GroupInvite';
import '../resources.css';

export const metadata = {
  alternates: { canonical: '/toolkit' },
  title: 'Contractor toolkit: calculators, templates and guides | TLGB',
  description: 'Toolkit and contractor guides for landscaping and external works businesses: payment date and day rate calculators, supply chain finder, document signing, Word templates and how-to guides.',
};

const GUIDE_LINKS = [
  { href: '/guides/finding-leads', title: 'Finding leads worth chasing', text: 'Which leads turn into work, and how to work each type.' },
  { href: '/guides/winning-tenders', title: 'Winning tenders and PQQs', text: 'Prequalification, pricing to win and getting onto contractors’ approved lists.' },
  { href: '/guides/landscaping-insurance', title: 'Insurance for landscapers', text: 'Public liability, employers liability and professional indemnity, and what clients ask to see.' },
  { href: '/guides/chas-smas-constructionline', title: 'CHAS vs SMAS vs Constructionline', text: 'What each accreditation covers and which to get first.' },
  { href: '/guides/cis-for-landscapers-and-groundworkers', title: 'CIS for landscapers and groundworkers', text: 'The 20% and 30% deductions, what they are taken from and how to get money back.' },
  { href: '/guides/retention-ban', title: 'The retention ban', text: 'Where the law has got to, when it could start and what to do now.' },
];

const TOOLS = [
  { href: '/account/quotes', title: 'Estimates', text: 'Send one plant or materials list to several suppliers and compare their prices side by side. For members.', tag: 'Members' },
  { href: '/tools/payment-dates', title: 'Payment dates calculator', text: 'Every Construction Act deadline for an application, with the notices to send. Free.' },
  { href: '/tools/day-rate', title: 'Day rate calculator', text: 'Work out what to charge from your own pay, costs and working days. Free.' },
  { href: '/sign', title: 'Sign documents', text: 'Upload your own contract as a PDF and everyone signs from an emailed link. You all get the signed copy with a certificate.', tag: 'Log in' },
  { href: '/supply-chains', title: 'Supply chain finder', text: 'Where to register with main contractors, housebuilders, portals and frameworks.' },
  { href: '/accreditation-help', title: 'Help with Constructionline, CHAS and SSIP', text: 'Let us do the paperwork for your accreditation applications.' },
  { href: '/suppliers', title: 'Suppliers', text: 'Soil, turf, trees, fencing, paving and more. Free to search.' },
  { href: '/menu', title: 'Everything on TLGB', text: 'Every page, tool, template and download in one list, with a search box.' },
];

const MEMBER_TOOLS = [
  { href: '/account/compliance', title: 'Compliance pack', text: 'Insurance, accreditations, RAMS and policies in one place, with share links for contractors.' },
  { href: '/account/pqq', title: 'PQQ answer bank', text: 'Save the answers to the questions every PQQ asks, then copy them in.' },
  { href: '/account/rams', title: 'Quick Sign for RAMS', text: 'Upload a RAMS, pick your team and send it. Each person signs on their phone and you get a signed record.' },
  { href: '/account/team', title: 'Team and training', text: 'Every card and ticket your team holds, with expiry reminders and a downloadable matrix.' },
  { href: '/account/payments', title: 'Payment tracker', text: 'Every application, deadline and retention, with alerts and ready-made notices.' },
  { href: '/account/website', title: 'Your free website', text: 'A three-page website written from your listing, with an enquiry form.' },
];

export default function ToolkitPage() {
  return (
    <div>
      <h1>Contractor toolkit</h1>
      <p className="lead">The tools that save you time and paperwork, plus our <Link href="/guides">contractor guides</Link> on leads, tenders, insurance and accreditation.</p>

      <section style={{ marginBottom: 28 }}>
        <h2 style={{ color: 'var(--forest)', marginBottom: 4 }}>Tools and finders</h2>
        <p className="muted" style={{ margin: '0 0 12px' }}>Most are free to use without logging in.</p>
        <div className="guide-index">
          {TOOLS.map((k) => <Link key={k.href} href={k.href}><h2>{k.title}{k.tag ? <> <small className="muted">{k.tag}</small></> : null}</h2><p>{k.text}</p></Link>)}
        </div>
      </section>

      <section style={{ marginBottom: 28 }}>
        <h2 style={{ color: 'var(--forest)', marginBottom: 4 }}>Member tools</h2>
        <p className="muted" style={{ margin: '0 0 12px' }}>Included with membership. You will be asked to log in.</p>
        <div className="guide-index">
          {MEMBER_TOOLS.map((k) => <Link key={k.href} href={k.href}><h2>{k.title}</h2><p>{k.text}</p></Link>)}
        </div>
      </section>

      <section style={{ marginBottom: 28 }}>
        <h2 style={{ color: 'var(--forest)', marginBottom: 4 }}>Contractor guides</h2>
        <p className="muted" style={{ margin: '0 0 12px' }}>Plain guides for landscaping and external works contractors. <Link href="/guides">See all contractor guides</Link>.</p>
        <div className="guide-index">
          {GUIDE_LINKS.map((k) => <Link key={k.href} href={k.href}><h2>{k.title}</h2><p>{k.text}</p></Link>)}
        </div>
      </section>

      <section>
        <h2 style={{ color: 'var(--forest)', marginBottom: 4 }}>Templates (Word)</h2>
        <p className="muted" style={{ margin: '0 0 12px' }}>Starter documents with your company name filled in. Members can download them. Have a competent person check them before you use them.</p>
        <div className="guide-index">
          {TEMPLATES.map((t) => <Link key={t.slug} href={`/api/templates/${t.slug}`}><h2>{t.title}</h2><p>{t.note}</p></Link>)}
        </div>
      </section>

      <GroupInvite lead="Using the calculators and templates?" />
    </div>
  );
}
