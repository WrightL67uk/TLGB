import { ImageResponse } from 'next/og';

export const alt = 'Is a real Christmas tree carbon neutral? Kilograms of CO2e per tree';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const BARS = [
  { label: 'Real tree, chipped or composted', value: '3.5 kg', pct: 9, color: '#9ad3ae' },
  { label: 'Real tree sent to landfill', value: '16 kg', pct: 40, color: '#f0c466' },
  { label: 'Artificial tree, to make', value: 'about 40 kg', pct: 100, color: '#e9a07f' },
];

const FLAKES = [
  { x: 40, y: 30, s: 150 }, { x: 980, y: 20, s: 130 }, { x: 1060, y: 400, s: 110 },
  { x: 600, y: 470, s: 90 }, { x: 20, y: 440, s: 120 },
];

function Flake({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x, top: y, opacity: 0.14 }}>
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <g key={r} transform={`rotate(${r})`} stroke="#f4f3ec" strokeWidth="2" strokeLinecap="round" fill="none">
          <line x1="0" y1="0" x2="0" y2="-46" />
          <line x1="0" y1="-30" x2="-12" y2="-42" />
          <line x1="0" y1="-30" x2="12" y2="-42" />
          <line x1="0" y1="-17" x2="-8" y2="-25" />
          <line x1="0" y1="-17" x2="8" y2="-25" />
        </g>
      ))}
    </svg>
  );
}

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#12361f', color: '#f4f3ec', display: 'flex', flexDirection: 'column', padding: '56px 72px', position: 'relative', fontFamily: 'sans-serif' }}>
        {FLAKES.map((f) => <Flake key={f.x} {...f} />)}
        <div style={{ display: 'flex', fontSize: 22, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#d9b96a' }}>Christmas tree carbon footprint</div>
        <div style={{ display: 'flex', fontSize: 70, fontWeight: 700, lineHeight: 1.05, marginTop: 14 }}>Is a real tree carbon neutral?</div>
        <div style={{ display: 'flex', width: 90, height: 3, background: '#d9b96a', marginTop: 22 }} />
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 34 }}>
          {BARS.map((b) => (
            <div key={b.label} style={{ display: 'flex', flexDirection: 'column', marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 26, marginBottom: 8 }}>
                <span>{b.label}</span>
                <span style={{ color: b.color, fontSize: 34, fontWeight: 700 }}>{b.value}</span>
              </div>
              <div style={{ display: 'flex', width: '100%', height: 22, background: 'rgba(255,255,255,0.12)', borderRadius: 4 }}>
                <div style={{ display: 'flex', width: `${b.pct}%`, height: 22, background: b.color, borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', position: 'absolute', right: 72, bottom: 34, fontSize: 22, color: '#b4c2b9' }}>The Little Green Book</div>
      </div>
    ),
    size,
  );
}
