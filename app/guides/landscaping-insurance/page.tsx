import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'Insurance for landscapers: what cover you need | TLGB',
  description: 'Public liability, employers liability, professional indemnity, plant and tools: what UK landscapers, designers and consultants need, and what clients ask to see.',
  alternates: { canonical: '/guides/landscaping-insurance' },
};

const FAQS = [
  { q: 'Do landscapers need public liability insurance?', a: 'The law does not require it, but almost every main contractor and many private clients will not appoint you without it. It covers injury to other people and damage to their property caused by your work. Limits of £2 million and £5 million are common asks, and some larger sites ask for more, so check each contract.' },
  { q: 'Do I need employers liability insurance as a sole trader?', a: 'Not if you employ nobody. If you take on anyone as an employee, including part time, you normally need it by law, with at least £5 million of cover. Some limited company directors who own all the shares and have no other employees are also exempt. Check the Health and Safety Executive guidance if you are unsure.' },
  { q: 'Do landscape architects and garden designers need professional indemnity insurance?', a: 'If you give design advice, specify materials or plants, or prepare drawings that others build from, professional indemnity covers claims that your advice or design caused a loss. Public liability does not cover that. Many clients and appointments ask for it, with a stated limit and a period of cover after the work ends.' },
  { q: 'Do ecologists and tree consultants need insurance?', a: 'Reports and surveys that clients and planning authorities rely on are advice, so professional indemnity is the cover most clients look for, usually alongside public liability. Ask your broker to confirm the policy covers the type of reports you write.' },
  { q: 'Does my insurance cover tools, machinery and plant I hire?', a: 'Not automatically. Public liability does not cover your own tools or equipment. Tools and plant cover, and hired in plant cover, are usually separate and often need to be named on the policy.' },
  { q: 'What happens if my insurance runs out?', a: 'You may be uninsured for any claim made against work done after the expiry date, a main contractor can stop you working on site, and on this site a Verified listing shows as Unverified until you upload a renewed certificate.' },
];

export default function InsuranceGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Insurance for landscapers: what cover you need and what clients ask to see',
    datePublished: '2026-12-17',
    dateModified: '2026-12-17',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Guides', item: 'https://www.tlgb.co.uk/guides' },
      { '@type': 'ListItem', position: 2, name: 'Insurance for landscapers', item: 'https://www.tlgb.co.uk/guides/landscaping-insurance' },
    ],
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} />
      <p className="small muted"><Link href="/guides">Guides</Link></p>
      <h1>Insurance for landscapers: what cover you need and what clients ask to see</h1>
      <p className="lead">
        Insurance is the most common reason a landscaping business is turned down for a job or a tender. This guide explains the main
        types of cover in plain English, which ones are a legal requirement, and what main contractors usually ask for.
      </p>
      <p className="small muted">This is general guidance, not insurance advice. We are not insurers or brokers. Ask a broker to match cover to your work.</p>

      <h2>The short answer</h2>
      <ul>
        <li><strong>Employers liability</strong> is a legal requirement as soon as you employ anyone.</li>
        <li><strong>Public liability</strong> is not a legal requirement, but nearly every client and main contractor expects it.</li>
        <li><strong>Professional indemnity</strong> matters if you design, specify, advise or write reports.</li>
        <li><strong>Tools, plant and vehicles</strong> are usually covered separately.</li>
      </ul>

      <h2>Public liability</h2>
      <p>
        Pays out if your work injures someone or damages their property, for example a paving slab left loose that causes a fall, or
        a dug in cable. It is the cover clients ask to see first. The limit is the most the insurer will pay for one claim. Limits of
        £2 million and £5 million are common requests, and some larger sites ask for more. The contract or PQQ will state the figure,
        so check it before you price.
      </p>

      <h2>Employers liability</h2>
      <p>
        Covers claims from your own employees who are hurt or made ill by their work. The law requires at least £5 million of cover
        if you employ anyone, and you can be fined for each day you are without it. You do not need it if you are a sole trader with
        no employees, but many main contractors still ask for the certificate as part of their checks.
      </p>

      <h2>Professional indemnity</h2>
      <p>
        Covers claims that your advice or design was wrong and cost your client money. It is the key cover for{' '}
        <Link href="/trades/landscape-architect">landscape architects</Link>, garden designers and{' '}
        <Link href="/trades/consultancy">landscape consultants</Link>, and for{' '}
        <Link href="/trades/ecology">ecologists</Link> and other surveyors whose reports clients rely on. It is usually written on a
        claims made basis, so many clients ask you to keep it going for several years after a project finishes. Public liability does
        not replace it.
      </p>

      <h2>Tools, plant and vehicles</h2>
      <ul>
        <li><strong>Tools and equipment cover</strong> for your own mowers, strimmers, hand tools and small plant, which public liability does not cover.</li>
        <li><strong>Hired in plant cover</strong> for diggers, dumpers and rollers you hire for a job, often named on the policy or taken out through the hire company.</li>
        <li><strong>Contract works cover</strong> for the work in progress itself, if the contract asks for it.</li>
        <li><strong>Commercial vehicle insurance</strong> for vans and trailers, with business use stated.</li>
      </ul>

      <h2>Make sure the policy matches what you do</h2>
      <ol>
        <li>List every activity you carry out, such as tree work, working at height, groundworks, using heavy plant, or applying herbicides, and check each is covered. Some are excluded unless declared.</li>
        <li>Check what the policy excludes. Defective workmanship and faulty design are commonly not covered by public liability.</li>
        <li>Check the limit meets the contract before you sign, not after.</li>
        <li>Put the renewal date in your diary a month ahead. Insurers and clients both look at the expiry date on the certificate.</li>
      </ol>

      <h2>What clients ask to see</h2>
      <ul>
        <li>An in date certificate for each cover, with your correct business name and trading description</li>
        <li>The limit of cover on each certificate</li>
        <li>Employers liability certificate if you have staff</li>
        <li>Professional indemnity if you design or advise</li>
      </ul>
      <p>
        These certificates are also the first thing asked for in a <Link href="/guides/what-a-pqq-asks-for">PQQ</Link>, and they are
        needed to <Link href="/guides/get-on-a-tier-1-supply-chain">get on a tier 1 supply chain</Link>. Accreditations such as CHAS
        and SMAS Worksafe check insurance too, see <Link href="/guides/chas-smas-constructionline">CHAS vs SMAS vs Constructionline</Link>.
      </p>

      <h2>How insurance works on The Little Green Book</h2>
      <p>
        Businesses marked Verified have had their public liability insurance checked by us before they were listed, and the badge
        drops off if the insurance runs out. If you are hiring, you can <Link href="/search">search by trade and area</Link> and see
        which listings have been checked. If you are a trade, <Link href="/join">list your business</Link> and upload your certificates.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/guides/what-a-pqq-asks-for" className="sq sq-rust">what a PQQ asks for</Link>
        <Link href="/search" className="sq" style={{ background: 'var(--forest)' }}>find a checked trade</Link>
        <Link href="/join" className="sq" style={{ background: 'var(--teal)' }}>list your business</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
