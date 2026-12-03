import type { ReactNode } from 'react';
import { FOUNDING_OFFER } from '@/lib/pricing';

const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** One calm screen shown before someone settles for the free listing. Same weight on both choices. */
export default function FreeCheck({ name, pct, trial, yearly, perMonth, free, go }: {
  name: string; pct: number | null; trial: number; yearly: number; perMonth: number; free: ReactNode; go: ReactNode;
}) {
  return (
    <div className="plans-page free-check">
      <h1>Before you choose free</h1>
      <p className="muted">Here is how {name} would look in search either way.</p>

      <div className="fc-compare">
        <div className="fc-card fc-free">
          <span className="fc-tag fc-tag-free">Free listing</span>
          <h2>{name}</h2>
          <p className="fc-sub">Unverified</p>
          <p className="fc-line">Shown below verified members</p>
          <p className="fc-line">No verified badge</p>
          <p className="fc-line">No leads, jobs or member tools</p>
        </div>
        <div className="fc-card fc-paid">
          <span className="fc-tag fc-tag-paid">Verified</span>
          <h2>{name} <span className="fc-tick" aria-label="Verified">✓</span></h2>
          <p className="fc-sub fc-sub-ok">Verified member</p>
          <p className="fc-line">Shown first in search</p>
          <p className="fc-line">Verified badge contractors can trust</p>
          <p className="fc-line">Every lead and contractor job</p>
        </div>
      </div>

      <h2 className="fc-h">What verified members get</h2>
      <ul className="fc-list">
        <li><strong>Found first.</strong> Contractors searching your trade and area see verified members at the top.</li>
        <li><strong>Trusted.</strong> The badge shows main contractors you have been checked by hand.</li>
        <li><strong>Work coming in.</strong> Every lead and contractor job, plus the compliance pack, PQQ bank and estimates.</li>
      </ul>

      {pct != null && <p className="fc-proof">{pct}% of our members are already verified.</p>}
      <p className="fc-price">
        {trial > 0 ? <>Start with <strong>{trial} days free</strong>, then </> : null}
        {pounds(yearly)} a year, which is <strong>{pounds(perMonth)} a month</strong>. One job covers it.
        {yearly < FOUNDING_OFFER.yearlyWas && <> Founding price until {FOUNDING_OFFER.ends}.</>}
      </p>

      <div className="fc-buttons">
        {go}
        {free}
      </div>
      <p className="muted small">You can upgrade at any time.</p>
    </div>
  );
}
