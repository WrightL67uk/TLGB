import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'CHAS vs SMAS vs Constructionline: which do you need? | The Little Green Book',
  description: 'The difference between CHAS, SMAS Worksafe and Constructionline for landscapers and subcontractors, what each one checks, and which to get first.',
  alternates: { canonical: '/guides/chas-smas-constructionline' },
};

const FAQS = [
  { q: 'What is the difference between CHAS, SMAS and Constructionline?', a: 'CHAS and SMAS Worksafe are SSIP health and safety accreditation schemes. Constructionline is a wider prequalification service that checks health and safety, finances, insurance and policies, and can accept an SSIP certificate as part of its health and safety check.' },
  { q: 'Do I need both CHAS and SMAS?', a: 'Usually not. SSIP schemes recognise each other, so one is normally accepted in place of another. A few clients name a specific scheme, so check what your target contractors ask for.' },
  { q: 'Which should I get first as a landscaper?', a: 'Get an SSIP accreditation first, since nearly every contractor asks for one. Add Constructionline once you are targeting main contractors and public sector work.' },
  { q: 'What is SSIP?', a: 'SSIP stands for Safety Schemes in Procurement. It is a body that recognises health and safety prequalification schemes so that contractors can accept a certificate from any member scheme.' },
  { q: 'Does Constructionline replace a PQQ?', a: 'It answers many standard questions in one place, which saves time, but most bids still ask project specific questions that you answer separately.' },
];

export default function ChasGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'CHAS vs SMAS vs Constructionline: which do you need?',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <h1>CHAS vs SMAS vs Constructionline: which do you need?</h1>
      <p className="lead">
        If you want commercial work you will be asked for at least one of these. They overlap, but they are not the same thing.
        This guide explains what each one is and which to get first.
      </p>

      <h2>The short answer</h2>
      <ul>
        <li><strong>CHAS and SMAS Worksafe</strong> are health and safety accreditations. One is normally accepted in place of the other.</li>
        <li><strong>Constructionline</strong> is a wider vetting service: health and safety, finances, insurance and policies.</li>
        <li>For most landscapers, the order is an SSIP accreditation first, then Constructionline for contractor and public work.</li>
      </ul>

      <h2>CHAS and SMAS Worksafe</h2>
      <p>
        Both are SSIP schemes. They assess your health and safety policy, risk assessments, method statements, training records and
        accident history, and issue a certificate you can show to clients. SSIP schemes recognise each other, so a contractor that
        accepts SSIP should accept either. SafeContractor is a third scheme in the same group.
      </p>
      <p>
        Pick the one your target contractors name most often. If you are unsure, check the registration pages of the five or six
        contractors you want to work with.
      </p>

      <h2>Constructionline</h2>
      <p>
        Constructionline is a prequalification database used by main contractors, housebuilders and public bodies. It checks a
        wider set of things than health and safety, including financial standing, insurance, quality, environmental and equality
        policies. It comes in levels. Silver and Gold are the ones most subcontractors are asked for, and Gold goes further on
        the checks, which saves time on standard PQQ questions.
      </p>
      <p>
        If you already hold an SSIP certificate, Constructionline can accept it for the health and safety part, so you do not do the
        same work twice.
      </p>

      <h2>Side by side</h2>
      <table>
        <thead><tr><th></th><th>CHAS / SMAS Worksafe</th><th>Constructionline</th></tr></thead>
        <tbody>
          <tr><td><strong>What it covers</strong></td><td>Health and safety</td><td>Health and safety, finances, insurance, policies</td></tr>
          <tr><td><strong>Who asks for it</strong></td><td>Nearly every contractor and housebuilder</td><td>Many main contractors and public bodies</td></tr>
          <tr><td><strong>Interchangeable?</strong></td><td>Yes, within SSIP, in most cases</td><td>No. It is a different kind of check</td></tr>
          <tr><td><strong>Levels</strong></td><td>One pass or fail certificate</td><td>Bronze, Silver, Gold and above</td></tr>
          <tr><td><strong>Renewal</strong></td><td>Yearly</td><td>Yearly</td></tr>
        </tbody>
      </table>
      <p className="muted">Fees and exact requirements change, so check the current prices on each scheme&rsquo;s website before you apply.</p>

      <h2>Which should you get first?</h2>
      <ol>
        <li>Get an SSIP accreditation (CHAS or SMAS). It is the one almost every contractor asks for.</li>
        <li>Get Constructionline Silver or Gold once you are approaching main contractors, housebuilders or public bodies.</li>
        <li>Keep insurance certificates, accounts and policies in one folder, because every scheme asks for them again.</li>
      </ol>
      <p>
        We hold all three ourselves in our own landscaping business, and we know how long the forms take. If you would rather hand the
        paperwork over, see <Link href="/accreditation-help">accreditation help</Link>.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/guides/get-on-a-tier-1-supply-chain" className="sq sq-rust">get on a supply chain</Link>
        <Link href="/guides/winning-tenders" className="sq" style={{ background: 'var(--forest)' }}>winning tenders</Link>
        <Link href="/accreditation-help" className="sq" style={{ background: 'var(--teal)' }}>accreditation help</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
