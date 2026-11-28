'use client';
import { useEffect, useRef, useState } from 'react';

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
          L.circle([m.lat, m.lng], { radius: m.miles * 1609.34, color: '#4d8a2a', weight: 1, fillColor: '#9ccc65', fillOpacity: m.miles > 150 ? 0.08 : 0.22 }).addTo(map);
        }
      }
      for (const m of members) {
        L.circleMarker([m.lat, m.lng], { radius: 6, color: '#fff', weight: 1.5, fillColor: '#163f27', fillOpacity: 1 })
          .bindPopup(`<strong><a href="/b/${m.id}">${m.name}</a></strong><br>${m.miles ? m.miles + ' mile radius' : 'Nationwide'}<br><small>${m.trades.join(', ')}</small>`)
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
        {members ? `${members.length} approved members. Shaded circles are each member's stated travel radius.` : 'Loading members…'}
        {nat.length > 0 && ` ${nat.length} work nationwide: ${nat.map((m) => m.name).join(', ')}.`}
      </p>
      <div ref={ref} style={{ height: '72vh', minHeight: 480, borderRadius: 12, overflow: 'hidden', background: '#e9eee6' }} />
    </>
  );
}
