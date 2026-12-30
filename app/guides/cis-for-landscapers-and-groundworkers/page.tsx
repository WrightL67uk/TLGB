import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import FaqList from '@/app/FaqList';
import GuideLd from '@/app/GuideLd';
import '../../resources.css';

export const metadata = {
  title: 'CIS for landscapers and groundworkers: deductions explained | TLGB',
  description: 'How the Construction Industry Scheme works for self-employed landscapers and groundworkers: the 20% and 30% deductions, what is deducted from, monthly statements and getting it back.',
  alternates: { canonical: '/guides/cis-for-landscapers-and-groundworkers' },
};

const FAQS = [
  { q: 'What are the CIS deduction rates?', a: 'Under the Construction Industry Scheme a contractor deducts 20% from payments to a subcontractor who is registered with HMRC, and 30% if the subcontractor is not registered. A subcontractor with gross payment status is paid in full with nothing deducted.' },
  { q: 'Is CIS deducted from materials?', a: 'No. The deduction is taken from the labour part of the payment. It is not taken from VAT, or from the cost of materials you buy yourself and pass on, provided you can show what they cost.' },
  { q: 'Is the money deducted under CIS lost?', a: 'No. It counts as a payment on account towards your own tax and National Insurance. If more has been taken than you owe by the end of the tax year, HMRC refunds the difference.' },
  { q: 'What happens if I am not registered for CIS?', a: 'The contractor has to deduct 30% instead of 20%. Registering with HMRC as a subcontractor is free and usually brings the deduction down to 20%.' },
  { q: 'Does CIS apply to grass cutting and garden maintenance?', a: 'Routine grounds maintenance on its own is generally outside the scheme. Landscaping done as part of a construction job, such as paving, drainage, groundworks and hard landscaping, often falls inside it. The line is not always clear, so check HMRC guidance or ask your accountant about your own work.' },
  { q: 'When should I get a CIS statement?', a: 'A contractor who has made deductions should give you a payment and deduction statement each month. The tax month ends on the 5th, and the statement is due within 14 days of that. Keep every one for your tax return.' },
  { q: 'How do I get gross payment status?', a: 'You apply to HMRC and have to pass tests on your business, your turnover and your record of filing returns and paying tax on time. The details and any recent changes are on GOV.UK, so read the current guidance before you apply.' },
];

export default function CisGuide() {
  return (
    <article className="guide">
      <GuideLd slug="cis-for-landscapers-and-groundworkers" title="CIS for landscapers and groundworkers: deductions explained" description="How the Construction Industry Scheme works for self-employed landscapers and groundworkers: the deduction rates, what is deducted from, monthly statements and getting money back." />
      <h1>CIS for landscapers and groundworkers</h1>
      <p className="lead">
        If you work self-employed for a main contractor, you will probably be paid under the Construction Industry Scheme, or CIS.
        This guide explains what the contractor takes off, what it is taken from, and how you get it back.
      </p>
      <p className="muted small">General guide for England, Scotland, Wales and Northern Ireland. Rules and rates can change, so check GOV.UK, and ask an accountant about your own case. This is not tax advice.</p>

      <h2>What CIS is</h2>
      <p>
        Under CIS, a contractor takes a deduction from what they pay a subcontractor for construction work and passes it to HMRC.
        The money is not an extra tax. It counts towards your own income tax and National Insurance bill.
      </p>

      <h2>The three rates</h2>
      <ul>
        <li><strong>20%</strong> if you are registered with HMRC as a CIS subcontractor.</li>
        <li><strong>30%</strong> if you are not registered. This is the most expensive mistake to make, and it is easy to fix by registering.</li>
        <li><strong>0%</strong> if you have gross payment status. You are paid in full and you pay your own tax later.</li>
      </ul>

      <h2>What the deduction is taken from</h2>
      <p>
        It comes off the labour part of your invoice. It does not come off VAT, and it does not come off materials you have bought
        yourself and are passing on at cost. So if you invoice £1,000 for labour and £400 for stone you paid for, the deduction is worked out on
        the £1,000. Show the two parts separately on the invoice, so the contractor can see what is labour and what is materials.
      </p>
      <p>
        Your own tools, van and fuel are not materials. They sit inside your labour charge.
      </p>

      <h2>Does it cover my work?</h2>
      <p>
        Groundworks, drainage, paving, kerbing, fencing and hard landscaping done as part of a construction job are usually inside the scheme.
        Routine grounds maintenance, such as cutting grass or tidying beds, is generally outside it. A mixed job can be both, so
        ask the contractor how they treat it, and check HMRC guidance or ask your accountant if you are unsure.
      </p>

      <h2>Your monthly statement</h2>
      <p>
        A contractor that has deducted tax from you should give you a statement showing what they paid and what they took off. The tax month
        ends on the 5th, and the statement is due within 14 days. Keep every one. You need them when you do your tax return, and
        they are your proof if a contractor has not passed the money on.
      </p>

      <h2>Getting money back</h2>
      <p>
        Add up the deductions at the end of the tax year. If they come to more than your tax and National Insurance bill, HMRC refunds the difference
        through your tax return. Costs such as the van, fuel, tools, insurance and training are set against your income first, so
        the deductions can turn out to be more than you owe.
      </p>
      <p>
        To work out how much you really need to charge, start with the free <Link href="/tools/day-rate">day rate calculator</Link>, and
        use the <Link href="/tools/payment-dates">payment dates calculator</Link> to see when each payment should reach you.
      </p>

      <h2>Common mistakes</h2>
      <ul>
        <li>Working for a contractor before you are registered, and being deducted at 30%.</li>
        <li>Putting materials and labour on one line, so the deduction is taken from the lot.</li>
        <li>Not keeping the monthly statements.</li>
        <li>Spending the full payment with nothing set aside for tax, when you have gross payment status or the deductions will not cover your bill.</li>
        <li>Assuming all the work is inside CIS, or all outside it, without checking.</li>
      </ul>

      <h2>Where to find help</h2>
      <p>
        The official guidance is on GOV.UK under the Construction Industry Scheme. For help with your own figures, ask an
        accountant who works with construction subcontractors.
      </p>

      <FaqList faqs={FAQS} />

      <GroupInvite lead="Got a CIS question, or a tip for a newer subcontractor?" />
    </article>
  );
}
