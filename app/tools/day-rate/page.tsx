import Link from 'next/link';
import Calculator from './Calculator';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import '../../pay.css';

export const metadata = {
  alternates: { canonical: '/tools/day-rate' },
  title: 'Day rate calculator for subcontractors | TLGB',
  description: 'Free day rate calculator for landscaping and groundworks subcontractors. Work out what to charge from your own pay, costs and working days.',
};

export default function DayRatePage() {
  return (
    <article className="guide pay-guide">
      <h1>Day rate calculator for subcontractors</h1>
      <p className="lead">Put in what you want to earn, what it costs you to trade and how many days you get paid for. It works out the lowest day rate that covers it, and a rate with something on top.</p>
      <Calculator />
      <h2>What people often leave out</h2>
      <ul>
        <li><strong>Days you are not paid for:</strong> pricing visits, paperwork, travel to merchants, rain days, gaps between jobs, holidays and sickness.</li>
        <li><strong>Replacing kit:</strong> the van, mower, breaker or whacker plate will need replacing. Set money aside for it each year.</li>
        <li><strong>Cards and tickets:</strong> renewals, training days and accreditation fees, including the days off to do them.</li>
        <li><strong>Waiting to be paid:</strong> retentions and late payments tie up your money. Our free <Link href="/tools/payment-dates">payment dates calculator</Link> shows when you should be paid.</li>
      </ul>
      <p>
        Enter your pay before tax. If you are paid under CIS, the deductions are payments on account towards your own tax
        and National Insurance, so do not add them again as a cost. Figures here leave out VAT: if you are VAT registered,
        it goes on top.
      </p>
      <p className="muted small">The figures already filled in are only examples, not typical or recommended rates. Replace them with your own. This is a guide to your own sums, not tax or financial advice.</p>
      <GroupInvite lead="How do you price your days?" />
    </article>
  );
}
