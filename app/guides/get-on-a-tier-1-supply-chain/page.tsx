import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';
import { SUPPLY_CHAINS } from '@/lib/supplyChains';

export const metadata = {
  title: 'How to get onto main contractor supply chains (tier 1) | The Little Green Book',
  description: 'A step by step guide for landscaping and groundworks subcontractors: what tier 1 contractors ask for, how to register, who to contact and why invitations dry up.',
  alternates: { canonical: '/guides/get-on-a-tier-1-supply-chain' },
};

const FAQS = [
  { q: 'What is a tier 1 contractor?', a: 'A tier 1 contractor is a main contractor that holds the building contract directly with the client. Subcontractors such as landscapers and groundworkers are appointed by them, and often sit on an approved supplier list.' },
  { q: 'Do I need Constructionline to get onto a supply chain?', a: 'Not always, but many main contractors use it to vet subcontractors, and some will only look at firms that hold it. An SSIP health and safety accreditation such as CHAS or SMAS is the other common requirement.' },
  { q: 'Can a small landscaping firm get onto a tier 1 supply chain?', a: 'Yes. Contractors often need small, reliable firms for packages the larger subcontractors do not want. What matters is having the paperwork in order, working in the regions they build in, and pricing the invitations you receive.' },
  { q: 'Why do tier 1 contractors stop inviting me to price?', a: 'The usual reasons are not returning prices, pricing too high without explanation, slow replies, missing or expired documents, or a poor record on an earlier job. Answer every invitation, even to decline politely, and keep your certificates in date.' },
  { q: 'Who should I contact at a main contractor?', a: 'Start with their supply chain or procurement registration. Then contact the regional commercial manager or buyer for the area you want to work in. Say which of their local jobs you have seen and what you could price.' },
];

export default function Tier1Guide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'How to get onto a tier 1 supply chain',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <h1>How to get onto a tier 1 supply chain</h1>
      <p className="lead">
        Most commercial landscaping and groundworks work goes to firms that are already on a main contractor&rsquo;s approved list.
        This guide covers what you need, how to register and how to stay on the list once you are there.
      </p>

      <h2>The short version</h2>
      <ol>
        <li>Get an SSIP health and safety accreditation (CHAS, SMAS Worksafe or SafeContractor).</li>
        <li>Get Constructionline at Silver or Gold.</li>
        <li>Have your insurance, accounts, policies and case studies ready in one folder.</li>
        <li>Pick ten to twenty contractors who build in your area and complete their registration fully.</li>
        <li>Introduce yourself to the regional buyer, then price every invitation.</li>
      </ol>

      <h2>1. Understand how tier 1 contractors choose subcontractors</h2>
      <p>
        A main contractor has to show its client that every subcontractor has been checked. So they keep an approved supplier list,
        and they only invite firms from that list. Getting on the list is the hard part. Once you are on it, invitations to price
        follow, as long as you keep responding.
      </p>

      <h2>2. Get the accreditations they ask for</h2>
      <ul>
        <li><strong>An SSIP accreditation.</strong> CHAS, SMAS Worksafe and SafeContractor are all SSIP schemes, and one is normally accepted in place of another. <Link href="/guides/chas-smas-constructionline">Here is how they compare</Link>.</li>
        <li><strong>Constructionline.</strong> A single registration that many contractors use to check your financial standing, insurance and policies. Silver or Gold is the usual ask.</li>
        <li><strong>Insurance.</strong> Public liability (&pound;5m is common, &pound;10m for some contractors), employers liability, and professional indemnity if you design.</li>
        <li><strong>Trade cards.</strong> CSCS or LISS cards for everyone on site, plus pesticide, chainsaw and plant tickets for the work you do.</li>
      </ul>
      <p>Short of time? We can do the applications for you: <Link href="/accreditation-help">accreditation help</Link>.</p>

      <h2>3. Have your paperwork in one folder</h2>
      <ul>
        <li>Your last two years of accounts and a bank or credit reference.</li>
        <li>Health and safety, environmental, quality and equality policies.</li>
        <li>Three to five case studies with client, value, dates, a photo and a referee who has agreed to be contacted.</li>
        <li>Your method statements and risk assessments for the main work you do.</li>
      </ul>

      <h2>4. Choose which contractors to approach</h2>
      <p>
        Do not send one generic email to every contractor in the country. Pick ten to twenty who build in the area you cover and in
        the sectors you want, such as housing, schools, healthcare or highways. The
        {' '}<Link href="/supply-chains">supply chain finder</Link> lists {SUPPLY_CHAINS.length} registration routes, covering contractors,
        housebuilders, frameworks and tender portals, so you can see how each one vets suppliers. It is a members only tool.
      </p>

      <h2>5. Register properly, then make contact</h2>
      <ol>
        <li>Complete the contractor&rsquo;s registration in full. Half finished profiles are ignored.</li>
        <li>Find the regional commercial manager or buyer for the area you want to work in.</li>
        <li>Email them with one short paragraph: what you do, where you work, one relevant job, and a link to your profile.</li>
        <li>Go to their supply chain events and meet the buyer days if you can.</li>
        <li>Follow up once after a few weeks, then wait for an invitation.</li>
      </ol>

      <h2>6. Price every invitation, especially the first few</h2>
      <p>
        Declining early invitations is the quickest way to drop off a list. Price what you are sent, even small packages. If you
        cannot price one, say so quickly and say why. Buyers remember reliable firms.
      </p>

      <h2>7. Stay on the list</h2>
      <ul>
        <li>Keep certificates and insurance in date, and send renewals before they lapse.</li>
        <li>Reply to every request for information within a day or two.</li>
        <li>Deliver the first job well. Poor snagging and late programmes are what remove firms from lists.</li>
        <li>Check the payment terms and retention before you sign, and track them. Our <Link href="/tools/payment-dates">payment dates tool</Link> helps.</li>
      </ul>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/guides/winning-tenders" className="sq sq-rust">winning tenders</Link>
        <Link href="/supply-chains" className="sq" style={{ background: 'var(--forest)' }}>supply chain finder</Link>
        <Link href="/join" className="sq" style={{ background: 'var(--teal)' }}>list your business</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
