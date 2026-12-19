import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'How to find and check a landscaping subcontractor | TLGB',
  description: 'Where to find landscaping and external works subcontractors in the UK, what to check before you appoint one, and the warning signs to look for.',
  alternates: { canonical: '/guides/choosing-a-landscaping-subcontractor' },
};

const FAQS = [
  { q: 'How do I find a good landscaping subcontractor?', a: 'Start with the trade and the area, then ask for the same evidence from every business: insurance certificates, accreditations, references for similar work and a clear scope and price. You can search by trade and area on this site, ask other contractors for recommendations, or post the package of work and let businesses come to you.' },
  { q: 'What should I check before appointing a landscaping subcontractor?', a: 'Company details, insurance in date and at the limit your contract needs, accreditations such as CHAS, SMAS Worksafe or Constructionline where your client expects them, health and safety documents for the work, and references or photos of similar finished jobs.' },
  { q: 'Is a lower price a warning sign?', a: 'Not by itself, but compare like with like. A low price can mean the scope is different, materials are cheaper, or something is left out such as site clearance, waste removal or aftercare. Ask each business to price against the same written scope.' },
  { q: 'Do subcontractors need public liability insurance?', a: 'The law does not require it, but most main contractors will not let a subcontractor on site without it. Employers liability is a legal requirement if they employ anyone. Our insurance guide for landscapers explains the types of cover.' },
  { q: 'How many quotes should I get?', a: 'Three is a common rule of thumb for private clients. On larger packages many main contractors ask for more, and some frameworks set their own rules. Whatever the number, give everyone the same drawings, specification and programme.' },
  { q: 'What does Verified mean on The Little Green Book?', a: 'Businesses marked Verified have had their company details, public liability insurance and accreditations checked by us before they were listed. The badge drops off if insurance runs out. Listings we have not checked say so on the page.' },
];

export default function ChoosingSubcontractorGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'How to find and check a landscaping subcontractor',
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Guides', item: 'https://www.tlgb.co.uk/guides' },
      { '@type': 'ListItem', position: 2, name: 'Choosing a landscaping subcontractor', item: 'https://www.tlgb.co.uk/guides/choosing-a-landscaping-subcontractor' },
    ],
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} />
      <p className="small muted"><Link href="/guides">Guides</Link></p>
      <h1>How to find and check a landscaping subcontractor</h1>
      <p className="lead">
        A weak subcontractor costs you time, money and sometimes your client. This guide is for main contractors, housebuilders,
        landscape designers and site managers who need to find landscaping or external works subcontractors, and want to check them
        properly before they start.
      </p>
      <p className="small muted">This is general guidance. Always follow the requirements in your own contract and your client&rsquo;s procurement rules.</p>

      <h2>Step 1: write down the scope first</h2>
      <p>
        Good quotes come from a clear brief. Note the trade or trades involved, the site address and access, the drawings and
        specification, the programme, and anything the price must include, such as clearance, waste removal, topsoil or aftercare.
        Send every business the same information so the prices can be compared.
      </p>

      <h2>Step 2: find the right trade</h2>
      <p>
        Landscaping covers many separate trades. Soft landscaping, hard landscaping and paving, fencing, groundworks, tree work and
        ecology are different skills, and often different businesses. Our <Link href="/trades">trade guides</Link> explain each
        one and the question to ask it. Then you can:
      </p>
      <ul>
        <li><Link href="/search">Search by trade and area</Link>, or browse <Link href="/find">trades by area</Link>.</li>
        <li>See <Link href="/landscaping-subcontractors">landscaping subcontractors</Link> and <Link href="/groundworks-subcontractors">groundworks subcontractors</Link> listed on this site.</li>
        <li>Open a <Link href="/contractors/join">free contractor account</Link> and <Link href="/jobs">post the package of work</Link> so businesses can price it.</li>
        <li>Ask other contractors and site managers who they have used on similar work.</li>
      </ul>

      <h2>Step 3: ask every business for the same evidence</h2>
      <ol>
        <li><strong>Company details.</strong> A limited company can be looked up on Companies House. A sole trader should give a trading name and address you can match to their paperwork.</li>
        <li><strong>Insurance.</strong> An in date certificate for public liability at the limit your contract asks for, and employers liability if they have staff. Read <Link href="/guides/landscaping-insurance">insurance for landscapers</Link> for what each cover does.</li>
        <li><strong>Accreditations.</strong> CHAS, SMAS Worksafe or Constructionline, if your client or framework expects them. See <Link href="/guides/chas-smas-constructionline">CHAS vs SMAS vs Constructionline</Link>.</li>
        <li><strong>Health and safety documents.</strong> A risk assessment and method statement for the work, and training records for anyone using machinery or working at height.</li>
        <li><strong>Experience.</strong> Photos or references for similar finished jobs of a similar size.</li>
        <li><strong>Ecology and permits.</strong> For work affecting habitats, trees or protected species, check who holds the right competence. See <Link href="/guides/biodiversity-net-gain">biodiversity net gain</Link> if a planning condition applies.</li>
      </ol>

      <h2>Step 4: compare quotes like for like</h2>
      <ul>
        <li>Check each quote covers the same scope, materials and quantities.</li>
        <li>Look for what is left out: clearance, waste, topsoil, edging, aftercare or making good.</li>
        <li>Ask how long the quote is held for and what the payment terms are.</li>
        <li>Make sure the programme fits yours, and who is on site day to day.</li>
      </ul>

      <h2>Warning signs</h2>
      <ul>
        <li>They cannot show an insurance certificate, or it has expired.</li>
        <li>The certificate does not match the name they trade under.</li>
        <li>They will not put the scope, price and start date in writing.</li>
        <li>They ask for a large payment up front for materials before any work starts.</li>
        <li>No examples of similar work, or references that cannot be contacted.</li>
      </ul>

      <h2>Step 5: confirm in writing and keep records</h2>
      <p>
        Agree the scope, price, programme and payment terms in writing before work starts. Keep a copy of the insurance and
        accreditation certificates and diary the expiry dates, because cover can lapse part way through a job. Tracking
        due dates is easier with the free <Link href="/tools/payment-dates">payment dates calculator</Link>.
      </p>

      <h2>How The Little Green Book helps</h2>
      <p>
        Businesses marked <strong>Verified</strong> have had their company details, public liability insurance and accreditations
        checked by us before they were listed, and the badge drops off if insurance runs out. Listings we have not checked say so on
        the page, so you know which evidence you still need to ask for.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/search" className="sq" style={{ background: 'var(--forest)' }}>find a checked trade</Link>
        <Link href="/contractors/join" className="sq sq-rust">open a contractor account</Link>
        <Link href="/guides/landscaping-insurance" className="sq" style={{ background: 'var(--teal)' }}>insurance guide</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
