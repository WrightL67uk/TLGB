import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import { TRADES } from '@/lib/config';
import { TRADE_INFO } from '@/lib/tradeInfo';
import { tradePluralCap } from '@/lib/seo';

export const metadata = {
  title: 'Landscaping and external works trades | TLGB',
  description: 'What each landscaping, groundworks and external works trade does, which accreditations to ask for, and how to find a vetted business.',
  alternates: { canonical: '/trades' },
};

export default function TradesIndex() {
  return (
    <div className="narrow">
      <h1>Trades</h1>
      <p className="lead">What each trade does and what to check before you appoint one. Every business listed as Verified has had its insurance and accreditations checked.</p>
      <ul>
        {TRADES.filter((t) => TRADE_INFO[t.slug]).map((t) => (
          <li key={t.slug}><Link href={`/trades/${t.slug}`}>{tradePluralCap(t.slug)}</Link></li>
        ))}
      </ul>
      <p>Looking for a subcontractor, or for subcontract work? See the <Link href="/landscaping-subcontractors">landscaping subcontractor directory</Link> or our page on <Link href="/groundworks-subcontractors">groundworks subcontractor work</Link>.</p>
      <GroupInvite />
    </div>
  );
}
