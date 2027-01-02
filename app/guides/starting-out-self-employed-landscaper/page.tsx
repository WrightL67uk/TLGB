import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import FaqList from '@/app/FaqList';
import GuideLd from '@/app/GuideLd';
import '../../resources.css';

export const metadata = {
  title: 'Starting out self-employed as a landscaper or groundworker: checklist | TLGB',
  description: 'A plain checklist for going self-employed in landscaping or groundworks in the UK: registering with HMRC, CIS, insurance, pricing your day rate, accreditations and finding your first work.',
  alternates: { canonical: '/guides/starting-out-self-employed-landscaper' },
};

const FAQS = [
  { q: 'How do I become a self-employed landscaper in the UK?', a: 'Register as self-employed with HMRC, sort out insurance, work out a day rate that covers your costs, and start keeping records from day one. If you will work for contractors, register for CIS too. The official steps are on GOV.UK.' },
  { q: 'Do I need to register for CIS as a subcontractor?', a: 'If you do construction work for a contractor, you are normally treated as a subcontractor under CIS. You can register before you start. If you do not, contractors must deduct tax at a higher rate. See our CIS guide and check GOV.UK for the current rates.' },
  { q: 'Do I need insurance to start?', a: 'There is no single rule for every job, but most clients and contractors will ask to see public liability cover before you start, and many ask for a set amount of cover. Employers liability is usually needed once you employ people. Our insurance guide explains the types.' },
  { q: 'Do I need CHAS, SMAS or Constructionline straight away?', a: 'Not always. Small domestic jobs often do not ask for one. Main contractors and larger clients often do, so it helps to know what they cover and plan for it. Our CHAS, SMAS and Constructionline guide compares them.' },
  { q: 'Should I work as a sole trader or set up a limited company?', a: 'Most people start as a sole trader because it is simple. A limited company has different tax, paperwork and responsibilities, so it is worth asking an accountant who works with construction subcontractors before you decide.' },
  { q: 'How much should I charge as a new subcontractor?', a: 'Start from your costs, not from what others charge. Work out what you need to take home, add your yearly costs such as insurance, the van, tools and tax, divide by the days you can realistically be paid for, and add a margin. The free day rate calculator does this.' },
];

export default function StartingOutGuide() {
  return (
    <article className="guide">
      <GuideLd slug="starting-out-self-employed-landscaper" title="Starting out self-employed as a landscaper or groundworker: checklist" description="A plain checklist for going self-employed in landscaping or groundworks in the UK: HMRC, CIS, insurance, day rate, accreditations and finding your first work." />
      <h1>Starting out self-employed as a landscaper or groundworker</h1>
      <p className="lead">
        Going out on your own is mostly a few jobs done in the right order. This checklist puts them in that order, with a link to a plain guide for each one.
      </p>
      <p className="muted small">General guide for the UK. Rules and rates can change, so check GOV.UK, and ask an accountant about your own case. This is not tax or legal advice.</p>

      <h2>1. Tell HMRC</h2>
      <p>
        Register as self-employed with HMRC. You will need to file a self assessment tax return each year, and there is a deadline for registering, so do it early.
        The steps are on GOV.UK. Our <Link href="/guides/self-assessment-for-landscapers-and-groundworkers">self assessment guide</Link> covers the dates and the records to keep.
      </p>

      <h2>2. Register for CIS</h2>
      <p>
        If you will do construction work for contractors, you will usually be paid under the Construction Industry Scheme, where the contractor takes tax off your pay.
        Registering as a subcontractor before you start means a lower deduction. Read the <Link href="/guides/cis-for-landscapers-and-groundworkers">CIS guide</Link> to see how it works.
      </p>

      <h2>3. Get insured</h2>
      <p>
        Before you start on a client's site, get public liability insurance. Clients and contractors will ask to see the certificate, and it is one of the first things a PQQ asks for.
        If you will take on staff, ask about employers liability. The <Link href="/guides/landscaping-insurance">insurance guide</Link> explains the main types.
      </p>

      <h2>4. Work out your day rate</h2>
      <p>
        Many new subcontractors price from what they think others charge, and find at the end of the year that it does not cover the van, the tools, the insurance and the tax.
        Use the free <Link href="/tools/day-rate">day rate calculator</Link> to work out the lowest rate that covers your costs, then a rate with a margin.
      </p>

      <h2>5. Set up simple records</h2>
      <ul>
        <li>Keep a folder, paper or phone, for every invoice you send and every payment you receive.</li>
        <li>Photograph receipts the same day, for fuel, tools, materials and insurance.</li>
        <li>Keep your CIS statements together, and chase any that do not arrive.</li>
        <li>Put some money aside from every payment for tax, as CIS deductions may not cover the bill.</li>
      </ul>

      <h2>6. Plan your accreditations</h2>
      <p>
        You may not need an accreditation for small domestic work, but main contractors and larger clients often ask for one.
        Find out what CHAS, SMAS Worksafe and Constructionline cover in our <Link href="/guides/chas-smas-constructionline">comparison guide</Link>,
        and if you want help with the paperwork, see <Link href="/accreditation-help">accreditation help</Link>.
      </p>

      <h2>7. Find your first work</h2>
      <p>
        Word of mouth comes first for most people. After that, being listed where contractors search helps, and so does knowing what a tender asks for.
        See <Link href="/guides/finding-leads">finding leads worth chasing</Link>, <Link href="/guides/winning-tenders">winning tenders and PQQs</Link> and <Link href="/looking-for-work">looking for work</Link>.
      </p>

      <h2>8. Get paid on time</h2>
      <p>
        Agree the payment terms before you start, put them on your invoice, and keep the dates. The free <Link href="/tools/payment-dates">payment dates calculator</Link> shows when an invoice should be paid.
      </p>

      <h2>Common mistakes</h2>
      <ul>
        <li>Starting work with no insurance, then being asked for the certificate on site.</li>
        <li>Not registering for CIS until after the first payments.</li>
        <li>Pricing from other people's rates instead of your own costs.</li>
        <li>Losing receipts and CIS statements, then paying more tax than needed.</li>
        <li>Spending every payment, with nothing put aside for the tax bill.</li>
      </ul>

      <FaqList faqs={FAQS} />

      <GroupInvite lead="Just started out, or been at it a few years and got a tip for someone who has?" />
    </article>
  );
}
