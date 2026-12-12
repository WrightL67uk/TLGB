import { TRADE_INFO } from '@/lib/tradeInfo';
import Crumbs from '@/app/Crumbs';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { publicListings, knownTrade, tradePlural, tradePluralCap, areaName } from '@/lib/seo';
import { tradeLabel } from '@/lib/config';
import { tradeFaqs } from '@/lib/faqs';
import FaqList from '@/app/FaqList';
import { pageTitle, pageDescription, tradeShort } from '@/lib/seoText';

export const revalidate = 3600;

async function load(trade: string) {
  if (!knownTrade(trade)) return null;
  const list = (await publicListings()).filter((l) => l.trades.includes(trade));
  return list.length ? list : null;
}

export async function generateMetadata({ params }: { params: Promise<{ trade: string }> }): Promise<Metadata> {
  const { trade } = await params;
  const list = await load(trade);
  if (!list) return { title: 'Not found | The Little Green Book', robots: { index: false } };
  const plural = tradePlural(trade);
  const full = tradePluralCap(trade);
  const v = list.filter((l) => l.verified).length;
  const members = `${v} verified member${v === 1 ? '' : 's'}`;
  return {
    title: pageTitle(`${full} by area`, `${tradeShort(trade, full)} by area`),
    description: v
      ? pageDescription(`Find ${plural} across the UK by area.`, `${members}, with insurance and accreditations shown on their profile.`, `${members}.`)
      : pageDescription(`Find ${plural} across the UK by area.`, 'Each listing says whether we have checked it.'),
    alternates: { canonical: `/find/${trade}` },
  };
}

export default async function TradePage({ params }: { params: Promise<{ trade: string }> }) {
  const { trade } = await params;
  const list = await load(trade);
  if (!list) notFound();
  const areas = new Map<string, number>();
  for (const l of list) areas.set(l.area, (areas.get(l.area) ?? 0) + 1);
  const sorted = [...areas.entries()].sort((a, b) => (areaName(a[0]) ?? '').localeCompare(areaName(b[0]) ?? ''));
  return (
    <div className="narrow">
      <Crumbs trail={[['Find a trade', '/find'], [tradePluralCap(trade), `/find/${trade}`]]} />
      <p><Link href="/find">&larr; All trades</Link></p>
      <h1>{tradePluralCap(trade)} by area</h1>
      <p className="lead">Choose an area to see the {tradePlural(trade)} based there, with their insurance and accreditations.</p>
      <ul>
        {sorted.map(([code, n]) => <li key={code}><Link href={`/find/${trade}/${code.toLowerCase()}`}>{areaName(code)} ({code} postcodes)</Link> <span className="muted">({n})</span></li>)}
      </ul>
      <p>Not in the list? <Link href={`/search?trade=${trade}`}>Search by postcode and distance</Link>, since many trades cover a wide area around where they are based.</p>
      {TRADE_INFO[trade] && <p><Link href={`/trades/${trade}`}>What to check before you hire {tradePlural(trade)}</Link></p>}
      <FaqList faqs={tradeFaqs(trade)} />
      <p><Link href="/advice">More advice on hiring a trade</Link></p>
    </div>
  );
}
