'use client';

import { useCallback, useEffect, useState } from 'react';

type F = { id: string; name: string; mime: string | null };
const isImage = (f: F) => /^image\//.test(f.mime ?? '') || /\.(jpe?g|png|gif|webp)$/i.test(f.name);

/** Drawings as large thumbnails that open full size on a click. Other file types stay as simple links. */
export default function JobGallery({ files }: { files: F[] }) {
  const images = files.filter(isImage);
  const others = files.filter((f) => !isImage(f));
  const [open, setOpen] = useState<number | null>(null);

  const step = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (open == null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [open, step]);

  const cur = open != null ? images[open] : null;

  return (
    <>
      {images.length > 0 && (
        <div className="job-gallery">
          {images.map((f, i) => (
            <button key={f.id} type="button" className="job-thumb" onClick={() => setOpen(i)} aria-label={`Open ${f.name} full size`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/jobs/file/${f.id}?inline=1`} alt={f.name} loading="lazy" decoding="async" />
              <span>{f.name}</span>
            </button>
          ))}
        </div>
      )}
      {others.length > 0 && <ul className="ct-files">{others.map((f) => <li key={f.id}><a href={`/api/jobs/file/${f.id}`}>{f.name}</a></li>)}</ul>}

      {cur && (
        <div className="job-lightbox" role="dialog" aria-modal="true" aria-label={cur.name} onClick={() => setOpen(null)}>
          <div className="job-lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <span>{cur.name} ({(open ?? 0) + 1} of {images.length})</span>
            <a href={`/api/jobs/file/${cur.id}`} className="job-lb-btn">Download</a>
            <button type="button" className="job-lb-btn" onClick={() => setOpen(null)}>Close</button>
          </div>
          {images.length > 1 && <button type="button" className="job-lb-nav prev" aria-label="Previous" onClick={(e) => { e.stopPropagation(); step(-1); }}>‹</button>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/jobs/file/${cur.id}?inline=1`} alt={cur.name} onClick={(e) => e.stopPropagation()} />
          {images.length > 1 && <button type="button" className="job-lb-nav next" aria-label="Next" onClick={(e) => { e.stopPropagation(); step(1); }}>›</button>}
        </div>
      )}
    </>
  );
}
