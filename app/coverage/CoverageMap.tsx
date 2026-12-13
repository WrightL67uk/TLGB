'use client';
import { businessPath } from '@/lib/businessUrl';
import { useEffect, useRef, useState } from 'react';
import polygonClipping from 'polygon-clipping';
import UK from '@/lib/uk-outline.json';

// A circle as a ring of [lng, lat] points, so it can be cut to the UK coastline
function circleRing(lat: number, lng: number, metres: number) {
  const R = 6371008.8, d = metres / R, la = (lat * Math.PI) / 180, lo = (lng * Math.PI) / 180;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 96; i++) {
    const b = (i / 96) * 2 * Math.PI;
    const la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b));
    const lo2 = lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2));
    pts.push([(lo2 * 180) / Math.PI, (la2 * 180) / Math.PI]);
  }
  return pts;
}

type Member = { name: string; id: string; lat: number; lng: number; miles: number | null; trades: string[] };

export default function CoverageMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [members, setMembers] = useState<Member[] | null>(null);

  useEffect(() => {
    fetch('/api/coverage').then((r) => r.json()).then((d) => setMembers(d.members));
  }, []);

  useEffect(() => {
    if (!members || !ref.current) return;
    const el = ref.current;
    let map: any;
    const run = async () => {
      if (!document.getElementById('leaflet-css')) {
        const l = document.createElement('link');
        l.id = 'leaflet-css'; l.rel = 'stylesheet';
        l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(l);
      }
      const L = (await import('leaflet')).default;
      map = L.map(el, { scrollWheelZoom: false }).setView([54.3, -2.8], 6);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 18,
      }).addTo(map);
      for (const m of members) {
        if (m.miles) {
          // Only shade land inside the UK, not France, Ireland or the Netherlands
          let cut: any[] = [];
          try { cut = polygonClipping.intersection([circleRing(m.lat, m.lng, m.miles * 1609.34)] as any, UK as any) as any[]; } catch { cut = []; }
          const rings = cut.map((poly: any[]) => poly.map((ring: number[][]) => ring.map(([x, y]) => [y, x] as [number, number])));
          if (rings.length) L.polygon(rings as any, { color: '#4d8a2a', weight: 1, fillColor: '#9ccc65', fillOpacity: m.miles > 150 ? 0.08 : 0.22, interactive: false }).addTo(map);
        }
      }
      for (const m of members) {
        L.circleMarker([m.lat, m.lng], { radius: 6, color: '#fff', weight: 1.5, fillColor: '#163f27', fillOpacity: 1 })
          .bindPopup(`<strong><a href="${businessPath(m.id, m.name)}">${m.name}</a></strong><br>${m.miles ? m.miles + ' mile radius' : 'Nationwide'}<br><small>${m.trades.join(', ')}</small>`)
          .addTo(map);
      }
    };
    run();
    return () => { if (map) map.remove(); };
  }, [members]);

  const nat = members?.filter((m) => !m.miles) ?? [];
  return (
    <>
      <p className="muted">
        {members ? `${members.length} approved members. Shaded areas are each member's stated travel radius, within the UK.` : 'Loading members…'}
        {nat.length > 0 && ` ${nat.length} work nationwide: ${nat.map((m) => m.name).join(', ')}.`}
      </p>
      <div ref={ref} style={{ height: '72vh', minHeight: 480, borderRadius: 12, overflow: 'hidden', background: '#e9eee6' }} />
    </>
  );
}
