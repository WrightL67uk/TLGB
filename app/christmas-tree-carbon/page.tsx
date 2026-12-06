import type { Metadata } from 'next';
import Link from 'next/link';
import './christmas-tree-carbon.css';

export const metadata: Metadata = {
  title: 'Is a real Christmas tree carbon neutral? | The Little Green Book',
  description: 'A real Christmas tree is not strictly carbon neutral, but it is one of the lower-carbon choices if it is chipped or composted rather than sent to landfill.',
  alternates: { canonical: '/christmas-tree-carbon' },
  openGraph: {
    title: 'Is a real Christmas tree carbon neutral?',
    description: 'Not strictly, but it is one of the lower-carbon choices if it is chipped or composted rather than sent to landfill. The numbers in one page.',
    url: 'https://www.tlgb.co.uk/christmas-tree-carbon',
    siteName: 'The Little Green Book',
    type: 'article',
  },
  twitter: { card: 'summary_large_image' },
};

const BARS = [
  { label: 'Real tree, chipped, composted or replanted', value: '3.5 kg', pct: 9, cls: 'xt-b-leaf' },
  { label: 'Real tree sent to landfill', value: '16 kg', pct: 40, cls: 'xt-b-gold' },
  { label: 'Artificial tree, to make', value: 'about 40 kg', pct: 100, cls: 'xt-b-rust' },
];

const TIPS = [
  'Chip or compost it through your council collection',
  'Choose a pot-grown tree and replant or reuse it each year',
  'Buy from a local grower to cut transport emissions',
];

export default function ChristmasTreeCarbon() {
  return (
    <div className="xt-wrap">
      <article className="xt-card">
        <svg className="xt-snow" aria-hidden="true" viewBox="0 0 720 1120" preserveAspectRatio="xMidYMid slice">
          <defs>
            <symbol id="xt-sf" viewBox="-50 -50 100 100">
              <g fill="none" stroke="#f4f3ec" strokeWidth="2" strokeLinecap="round"><g transform="rotate(0)"><g><line x1="0" y1="0" x2="0" y2="-46"/><line x1="0" y1="-30" x2="-12" y2="-42"/><line x1="0" y1="-30" x2="12" y2="-42"/><line x1="0" y1="-17" x2="-8" y2="-25"/><line x1="0" y1="-17" x2="8" y2="-25"/></g></g><g transform="rotate(60)"><g><line x1="0" y1="0" x2="0" y2="-46"/><line x1="0" y1="-30" x2="-12" y2="-42"/><line x1="0" y1="-30" x2="12" y2="-42"/><line x1="0" y1="-17" x2="-8" y2="-25"/><line x1="0" y1="-17" x2="8" y2="-25"/></g></g><g transform="rotate(120)"><g><line x1="0" y1="0" x2="0" y2="-46"/><line x1="0" y1="-30" x2="-12" y2="-42"/><line x1="0" y1="-30" x2="12" y2="-42"/><line x1="0" y1="-17" x2="-8" y2="-25"/><line x1="0" y1="-17" x2="8" y2="-25"/></g></g><g transform="rotate(180)"><g><line x1="0" y1="0" x2="0" y2="-46"/><line x1="0" y1="-30" x2="-12" y2="-42"/><line x1="0" y1="-30" x2="12" y2="-42"/><line x1="0" y1="-17" x2="-8" y2="-25"/><line x1="0" y1="-17" x2="8" y2="-25"/></g></g><g transform="rotate(240)"><g><line x1="0" y1="0" x2="0" y2="-46"/><line x1="0" y1="-30" x2="-12" y2="-42"/><line x1="0" y1="-30" x2="12" y2="-42"/><line x1="0" y1="-17" x2="-8" y2="-25"/><line x1="0" y1="-17" x2="8" y2="-25"/></g></g><g transform="rotate(300)"><g><line x1="0" y1="0" x2="0" y2="-46"/><line x1="0" y1="-30" x2="-12" y2="-42"/><line x1="0" y1="-30" x2="12" y2="-42"/><line x1="0" y1="-17" x2="-8" y2="-25"/><line x1="0" y1="-17" x2="8" y2="-25"/></g></g></g>
            </symbol>
          </defs>
          <use href="#xt-sf" x="-20" y="40" width="150" height="150" opacity="0.16" /><use href="#xt-sf" x="560" y="10" width="110" height="110" opacity="0.14" /><use href="#xt-sf" x="610" y="330" width="70" height="70" opacity="0.12" /><use href="#xt-sf" x="20" y="470" width="100" height="100" opacity="0.12" /><use href="#xt-sf" x="500" y="640" width="160" height="160" opacity="0.14" /><use href="#xt-sf" x="-30" y="820" width="130" height="130" opacity="0.14" /><use href="#xt-sf" x="300" y="930" width="90" height="90" opacity="0.12" /><use href="#xt-sf" x="620" y="980" width="100" height="100" opacity="0.14" /><use href="#xt-sf" x="330" y="300" width="60" height="60" opacity="0.09" />
        </svg>

        <header className="xt-head">
          <div className="xt-eyebrow">Christmas tree carbon footprint</div>
          <h1>Is a real tree carbon neutral?</h1>
          <p>Not strictly. But it is one of the lower-carbon choices, if it is disposed of properly. What happens after Christmas matters most.</p>
          <div className="xt-rule" />
        </header>

        <section>
          <h2>Kilograms of CO2e per tree</h2>
          <div className="xt-bars">
            {BARS.map((b) => (
              <div key={b.label} className="xt-bar">
                <div className="xt-bar-top"><span>{b.label}</span><strong className={b.cls}>{b.value}</strong></div>
                <div className="xt-track"><div className={`xt-fill ${b.cls}`} style={{ width: `${b.pct}%` }} /></div>
              </div>
            ))}
          </div>
        </section>

        <section className="xt-stats">
          <div>
            <strong className="xt-b-gold">16 vs 3.5</strong>
            <p>Landfill releases methane as the wood rots, so the same tree has a far bigger footprint.</p>
          </div>
          <div>
            <strong className="xt-b-rust">10 years</strong>
            <p>An artificial tree needs about a decade of reuse to beat a real one.</p>
          </div>
        </section>

        <section>
          <h2>How to keep it low</h2>
          <ol className="xt-tips">
            {TIPS.map((t, i) => <li key={t}><b>{i + 1}</b><span>{t}</span></li>)}
          </ol>
        </section>

        <p className="xt-note">Figures are ballpark, based on an older Carbon Trust study. CO2e means carbon dioxide equivalent.</p>
      </article>

      <p className="muted small xt-after">
        The carbon a tree absorbs while growing is released again when it rots or burns, so the figures above count only the emissions from farming, transport and disposal.
        {' '}<Link href="/">Back to The Little Green Book</Link>
      </p>
    </div>
  );
}
