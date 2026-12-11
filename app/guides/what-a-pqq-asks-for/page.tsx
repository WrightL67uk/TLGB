import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'PQQ help for landscapers: what a PQQ asks for | The Little Green Book',
  description: 'What a pre-qualification questionnaire (PQQ) asks for, section by section, what evidence to have ready, and how to answer without losing marks.',
  alternates: { canonical: '/guides/what-a-pqq-asks-for' },
};

const FAQS = [
  { q: 'What is a PQQ?', a: 'A PQQ, or pre-qualification questionnaire, is a form a client or main contractor uses to decide whether a business is suitable to be invited to tender. It checks your company details, finances, insurance, health and safety, experience and policies before any price is looked at.' },
  { q: 'What is the difference between a PQQ and an ITT?', a: 'A PQQ is the first filter and asks who you are and whether you are capable. An ITT, or invitation to tender, comes afterwards and asks for your price and method for a specific job.' },
  { q: 'What documents do I need for a PQQ?', a: 'Usually your latest accounts, insurance certificates, an SSIP or Constructionline certificate, health and safety and other policies, case studies with references, and details of key staff and their qualifications.' },
  { q: 'How long does a PQQ take to complete?', a: 'A first one can take a day or more. If your policies, insurance and case studies are already gathered, later ones can take a few hours, because most questions repeat.' },
  { q: 'Can Constructionline or CHAS answer a PQQ for me?', a: 'They answer many of the standard questions, which saves time, and many clients accept the certificate. Most PQQs still add questions specific to the project, which you answer yourself.' },
  { q: 'Why do small firms fail PQQs?', a: 'Common reasons are out of date insurance, missing policies, accounts that show weak finances with no explanation, thin case studies, and answers that describe the company without saying what was delivered, for whom and with what result.' },
];

export default function PqqGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'What a PQQ asks for: a guide for landscape subcontractors',
    datePublished: '2026-11-29',
    dateModified: '2026-11-29',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <h1>What a PQQ asks for: a guide for landscape subcontractors</h1>
      <p className="lead">
        A PQQ is the first filter between you and a tender. Get through it and you are invited to price the job. This guide goes
        through what is usually asked, section by section, and the evidence to have ready.
      </p>

      <h2>The short answer</h2>
      <ul>
        <li>A PQQ checks <strong>who you are, whether you are safe, whether you are financially stable, and whether you have done this before</strong>.</li>
        <li>Most questions repeat from one PQQ to the next, so build a bank of answers and documents once.</li>
        <li>Scored questions reward specific evidence, not general claims.</li>
      </ul>

      <h2>1. Company details</h2>
      <p>
        Legal name, company number, registered address, directors, ownership and any parent company, VAT number, and how long you
        have traded. Some forms ask for a Dun and Bradstreet number. Keep these in one place so every form matches.
      </p>

      <h2>2. Financial standing</h2>
      <p>
        Usually your last two or three years of accounts, turnover for each year, and sometimes a bank reference or credit check.
        Clients often look for turnover that is sensible for the size of the contract. If a year looks weak, add a short, honest
        explanation rather than leaving it to be guessed at.
      </p>

      <h2>3. Insurance</h2>
      <p>
        Employers&rsquo; liability, public liability and often professional indemnity, with the limits of cover stated. Check the
        certificates are in date and the limits meet what the client asks for before you start, because this is a common reason for
        a quick rejection.
      </p>

      <h2>4. Health and safety</h2>
      <p>
        Your health and safety policy, accident and incident record, risk assessments and method statements, training records, and
        any enforcement action. An SSIP certificate such as CHAS or SMAS Worksafe usually answers most of this section. See{' '}
        <Link href="/guides/chas-smas-constructionline">CHAS vs SMAS vs Constructionline</Link>.
      </p>

      <h2>5. Quality, environment and policies</h2>
      <p>
        Expect questions on quality management, environmental policy, waste, modern slavery, equality and diversity, and data
        protection. You do not always need ISO certificates, but you do need written policies that you actually follow. Many clients
        also ask about social value, such as local employment, apprenticeships and community work.
      </p>

      <h2>6. Experience and references</h2>
      <p>
        Usually two or three recent projects of similar size and type, with the client, value, dates, your scope and a contact who
        can confirm it. Landscaping examples work best when they show scale, programme, and anything tricky such as late access,
        phased handovers or aftercare.
      </p>

      <h2>7. People and resources</h2>
      <p>
        Key staff and their qualifications, such as supervisors with CSCS cards and relevant LANTRA or similar tickets, plus how you
        resource a job: your own team, labour agencies and plant. Some clients ask how you manage your own supply chain.
      </p>

      <h2>How to answer so you score</h2>
      <ol>
        <li>Answer the exact question asked, in the order it is asked.</li>
        <li>Give figures, dates and outcomes. &ldquo;Planted 12,000 plants across four phases, handed over on programme&rdquo; beats &ldquo;we deliver high quality work&rdquo;.</li>
        <li>Stay inside any word limit, and do not paste a generic company brochure.</li>
        <li>Check every attachment is the current version before you submit.</li>
        <li>Keep a copy of each answer so the next PQQ takes hours, not days.</li>
      </ol>

      <h2>Documents to have ready</h2>
      <ul>
        <li>Last three years of accounts</li>
        <li>Insurance certificates, in date</li>
        <li>SSIP certificate and Constructionline certificate</li>
        <li>Health and safety, quality, environmental and other policies</li>
        <li>Three to five case studies with references</li>
        <li>CVs and tickets for key staff</li>
      </ul>
      <p>
        If the paperwork is the sticking point, see <Link href="/accreditation-help">accreditation help</Link>, or read how to{' '}
        <Link href="/guides/get-on-a-tier-1-supply-chain">get on a tier 1 supply chain</Link>.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/guides/winning-tenders" className="sq sq-rust">winning tenders</Link>
        <Link href="/guides/chas-smas-constructionline" className="sq" style={{ background: 'var(--forest)' }}>CHAS vs SMAS vs Constructionline</Link>
        <Link href="/accreditation-help" className="sq" style={{ background: 'var(--teal)' }}>accreditation help</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
