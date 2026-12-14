'use client';

import { useState } from 'react';
import { money } from '@/lib/payDates';

const num = (v: string) => Math.max(0, Number(v.replace(/[£,\s%]/g, '')) || 0);

const COSTS = [
  { key: 'van', label: 'Van: finance or replacement, tax, MOT, repairs', eg: '5,000' },
  { key: 'fuel', label: 'Fuel', eg: '3,000' },
  { key: 'insurance', label: 'Insurance: liability, van, tools', eg: '2,000' },
  { key: 'kit', label: 'Tools, plant, hire and PPE', eg: '2,000' },
  { key: 'other', label: 'Phone, accountant, cards, training and anything else', eg: '1,500' },
];

export default function Calculator() {
  const [pay, setPay] = useState('35,000');
  const [costs, setCosts] = useState<Record<string, string>>(Object.fromEntries(COSTS.map((c) => [c.key, c.eg])));
  const [weeks, setWeeks] = useState('46');
  const [days, setDays] = useState('4.5');
  const [extra, setExtra] = useState('10');

  const totalCosts = COSTS.reduce((t, c) => t + num(costs[c.key]), 0);
  const paidDays = Math.min(num(weeks), 52) * Math.min(num(days), 7);
  const breakEven = paidDays > 0 ? (num(pay) + totalCosts) / paidDays : 0;
  const rate = breakEven * (1 + num(extra) / 100);

  return (
    <div className="pay-calc">
      <div className="pay-form">
        <div className="row">
          <label>Pay you want for the year, before tax (£)<input inputMode="decimal" value={pay} onChange={(e) => setPay(e.target.value)} /></label>
        </div>
        <h3 style={{ margin: '6px 0 0' }}>Your costs for a year (£)</h3>
        <div className="row">
          {COSTS.map((c) => (
            <label key={c.key}>{c.label}<input inputMode="decimal" value={costs[c.key]} onChange={(e) => setCosts({ ...costs, [c.key]: e.target.value })} /></label>
          ))}
        </div>
        <h3 style={{ margin: '6px 0 0' }}>Your working year</h3>
        <div className="row">
          <label>Weeks you work<input inputMode="decimal" value={weeks} onChange={(e) => setWeeks(e.target.value)} /></label>
          <label>Days a week you get paid for<input inputMode="decimal" value={days} onChange={(e) => setDays(e.target.value)} /></label>
          <label>Added on top for profit and bad weeks (%)<input inputMode="decimal" value={extra} onChange={(e) => setExtra(e.target.value)} /></label>
        </div>
      </div>

      <div aria-live="polite">
        {paidDays > 0 ? (
          <ol className="pay-timeline">
            <li><span>Lowest day rate to cover your pay and costs</span><b>{money(breakEven)}</b></li>
            <li className="key"><span>Day rate with {num(extra)}% on top</span><b style={{ fontSize: '1.6rem' }}>{money(rate)}</b><em>{Math.round(paidDays)} paid days a year. Costs of {money(totalCosts)}. Before VAT.</em></li>
          </ol>
        ) : <p>Enter the weeks and days you work to see your rate.</p>}
      </div>
    </div>
  );
}
