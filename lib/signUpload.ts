// Browser helper: send a PDF straight to file storage so it never passes through the
// server (Vercel rejects request bodies over about 4.5 MB). Returns the stored path.
export async function uploadPdfDirect(file: File): Promise<{ path: string } | { error: string }> {
  if (file.size > 15 * 1024 * 1024) return { error: `That PDF is ${(file.size / 1048576).toFixed(1)} MB. The limit is 15 MB. Save it again as a smaller PDF and try again.` };
  const r = await fetch('/api/sign/upload-url', { method: 'POST' });
  const j = await r.json().catch(() => null);
  if (!j?.ok) return { error: j?.error ?? 'Could not start the upload. Please try again.' };
  const body = new FormData();
  body.append('cacheControl', '3600');
  body.append('', file);
  const up = await fetch(j.url as string, { method: 'PUT', body });
  if (!up.ok) return { error: `The upload failed (${up.status}). Please try again.` };
  return { path: j.path as string };
}
