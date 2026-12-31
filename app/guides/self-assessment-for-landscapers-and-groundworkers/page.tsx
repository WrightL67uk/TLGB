import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import FaqList from '@/app/FaqList';
import GuideLd from '@/app/GuideLd';
import '../../resources.css';

export const metadata = {
  title: 'Self assessment for landscapers and groundworkers: 31 January checklist | TLGB',
  description: 'A plain checklist for self-employed landscapers and groundworkers filing a self assessment tax return: the 31 January deadline, records to gather, CIS statements and what to do if you are late.',
  alternates: { canonical: '/guides/self-assessment-for-landscapers-and-groundworkers' },
};

const FAQS = [
  { q: 'When is the self assessment deadline?', a: 'For an online return, the deadline is 31 January after the end of the tax year, and any tax owed is due the same day. The tax year runs from 6 April to 5 April, so the return for the 2025 to 2026 tax year is due by 31 January 2027. Paper returns have an earlier deadline, so check GOV.UK.' },
  { q: 'I am paid under CIS. Do I still need to file a return?', a: 'Usually yes. The CIS deductions are a payment on account towards your tax and National Insurance, and the return is where you set them against what you actually owe. If too much was taken, the return is how you claim the difference back.' },
  { q: 'What records should a self-employed landscaper keep?', a: 'Your invoices and what you were paid, your CIS monthly statements, and receipts for costs such as the van, fuel, tools, materials you bought, insurance and training. Keep them for the period HMRC requires, which is on GOV.UK.' },
  { q: 'What if I miss the 31 January deadline?', a: 'HMRC charges a penalty for a late return, and more penalties and interest can follow if the return or the tax stays unpaid. File as soon as you can, pay what you can, and contact HMRC or an accountant if you cannot pay in full. The current penalties are on GOV.UK.' },
  { q: 'What are payments on account?', a: 'If your bill is above a certain level, HMRC asks you to pay in advance towards next year\'s tax, in two instalments, usually due on 31 January and 31 July. Many people are caught out by the first one, so ask your accountant or check GOV.UK to see whether it applies to you.' },
  { q: 'Do I need an accountant?', a: 'You do not have to use one, and many sole traders file their own return. An accountant who works with construction subcontractors can be worth it if you have CIS deductions, a van, several customers or a mix of CIS and non-CIS work.' },
  { q: 'I only started working for myself this year. What do I do first?', a: 'Register for self assessment with HMRC. If you started in the 2025 to 2026 tax year and are not registered yet, do it now, as the registration deadline was 5 October 2026 and you should not wait any longer. If you started more recently, check the dates on GOV.UK.' },
];

export default function SelfAssessmentGuide() {
  return (
    <article className="guide">
      <GuideLd slug="self-assessment-for-landscapers-and-groundworkers" title="Self assessment for landscapers and groundworkers: 31 January checklist" description="A plain checklist for self-employed landscapers and groundworkers filing a self assessment tax return: the 31 January deadline, records to gather and CIS statements." />
      <h1>Self assessment for landscapers and groundworkers</h1>
      <p className="lead">
        If you are self-employed, your tax return for the last tax year is due online by 31 January. This is a checklist to get your paperwork
        together, so you are not doing it on the last night.
      </p>
      <p className="muted small">General guide for the UK. Dates, rules and penalties can change, so check GOV.UK, and ask an accountant about your own case. This is not tax advice.</p>

      <h2>The dates that matter</h2>
      <ul>
        <li><strong>6 April to 5 April:</strong> the tax year. The return due on 31 January 2027 is for the year that ended on 5 April 2026.</li>
        <li><strong>31 January:</strong> the deadline to file your return online and to pay what you owe.</li>
        <li><strong>31 July:</strong> the second payment on account, if you have to make them.</li>
      </ul>
      <p>
        If you have never filed a return, you need to register with HMRC first, and you will be sent a code in the post, which takes time. Do not leave it to the final week.
      </p>

      <h2>What to gather</h2>
      <ul>
        <li><strong>Income:</strong> your invoices and what you were paid, from every customer, whether or not it came under CIS.</li>
        <li><strong>CIS statements:</strong> the monthly statements from each contractor that deducted tax from you. Chase any that are missing. A contractor should send one within 14 days of the end of each tax month. See our <Link href="/guides/cis-for-landscapers-and-groundworkers">CIS guide</Link>.</li>
        <li><strong>Costs:</strong> receipts and bank records for the van, fuel, tools, materials you paid for, insurance, training and anything else you needed for the work. Mixed personal and business use needs working out carefully.</li>
        <li><strong>Your details:</strong> your National Insurance number and your Unique Taxpayer Reference.</li>
      </ul>

      <h2>Why it is worth doing early</h2>
      <p>
        With CIS deductions, many subcontractors are owed money back once costs are set against income. The sooner the return is in, the sooner a refund can be claimed.
        If you do owe, you will know the figure in time to set the money aside, rather than finding it in a week.
      </p>
      <p>
        Setting money aside through the year is easier if you know what you need to earn. The free <Link href="/tools/day-rate">day rate calculator</Link> helps you work out the day rate that
        covers your costs, and the <Link href="/tools/payment-dates">payment dates calculator</Link> shows when invoices should be paid.
      </p>

      <h2>If you are going to be late</h2>
      <p>
        File as soon as you can and pay what you are able to. HMRC charges for late returns and late payment, so waiting does not help. If you cannot pay in full, contact HMRC before the deadline.
        The current penalties and the ways to spread a payment are on GOV.UK.
      </p>

      <h2>Common mistakes</h2>
      <ul>
        <li>Losing the CIS statements, then not knowing what has been deducted.</li>
        <li>Not keeping receipts, so real costs are left out.</li>
        <li>Spending every payment, with nothing put aside for tax when the deductions will not cover the bill.</li>
        <li>Forgetting that the first payment on account can come on top of the bill for the year.</li>
        <li>Leaving the registration code until the last week.</li>
      </ul>

      <h2>Where to find help</h2>
      <p>
        The official steps are on GOV.UK under Self Assessment. For your own figures, ask an accountant who works with construction subcontractors.
      </p>

      <FaqList faqs={FAQS} />

      <GroupInvite lead="Sorting your tax return, or got a tip for a newer subcontractor?" />
    </article>
  );
}
