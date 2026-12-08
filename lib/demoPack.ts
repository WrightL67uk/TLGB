import 'server-only';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import sharp from 'sharp';
import { deflateRawSync } from 'zlib';
import { db } from './supabase';

// Fake paperwork for the demo accounts. Every document says DEMONSTRATION PURPOSES ONLY on it.
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const ukd = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const inDays = (n: number) => ymd(new Date(Date.now() + n * 86_400_000));

async function fakePdf(title: string, lines: string[]): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  page.drawRectangle({ x: 0, y: 770, width: 595, height: 72, color: rgb(0.78, 0.1, 0.1) });
  page.drawText('DEMONSTRATION PURPOSES ONLY', { x: 40, y: 810, size: 22, font: bold, color: rgb(1, 1, 1) });
  page.drawText('Not a real document. Fictional company, policy and numbers.', { x: 40, y: 788, size: 11, font, color: rgb(1, 1, 1) });
  page.drawText(title, { x: 40, y: 720, size: 22, font: bold, color: rgb(0.09, 0.25, 0.15) });
  let y = 680;
  for (const l of lines) { page.drawText(l, { x: 40, y, size: 13, font }); y -= 26; }
  page.drawText('DEMONSTRATION PURPOSES ONLY', { x: 110, y: 330, size: 30, font: bold, color: rgb(0.9, 0.75, 0.75), rotate: degrees(30) });
  return Buffer.from(await pdf.save());
}

async function fakeImage(c1: string, c2: string, w = 1200, h = 800): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><ellipse cx="${w * 0.3}" cy="${h * 0.75}" rx="${w * 0.35}" ry="${h * 0.2}" fill="#ffffff22"/><ellipse cx="${w * 0.75}" cy="${h * 0.85}" rx="${w * 0.3}" ry="${h * 0.18}" fill="#00000018"/></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

type DemoDoc = { type: string; file: string; title: string; lines: string[] };
export function demoDocs(plExpiry: string, elExpiry: string, accr: Record<string, string>): DemoDoc[] {
  return [
    { type: 'letterhead', file: 'demo-letterhead.pdf', title: 'Letterhead: Trade Test', lines: ['Trade Test (fictional)', '1 Demonstration Way, Stevenage, SG1 1XA', 'Tel 01234 567890', 'Used to show how a letterhead upload looks.'] },
    { type: 'public_liability', file: 'demo-public-liability.pdf', title: 'Public liability insurance certificate', lines: ['Insured: Trade Test (fictional)', 'Insurer: Example Demo Insurance Co (fictional)', 'Policy number: DEMO-PL-000000', 'Limit of indemnity: GBP 10,000,000', `Expiry date: ${ukd(plExpiry)}`] },
    { type: 'employers_liability', file: 'demo-employers-liability.pdf', title: 'Employers liability insurance certificate', lines: ['Insured: Trade Test (fictional)', 'Insurer: Example Demo Insurance Co (fictional)', 'Policy number: DEMO-EL-000000', 'Limit of indemnity: GBP 10,000,000', `Expiry date: ${ukd(elExpiry)}`] },
    { type: 'accreditation', file: 'demo-chas.pdf', title: 'CHAS certificate (fictional)', lines: ['Contractor: Trade Test (fictional)', 'Scheme: CHAS (demonstration copy)', 'Certificate number: DEMO-CHAS-0000', `Expiry date: ${ukd(accr['CHAS'])}`] },
    { type: 'accreditation', file: 'demo-constructionline.pdf', title: 'Constructionline Gold certificate (fictional)', lines: ['Contractor: Trade Test (fictional)', 'Scheme: Constructionline Gold (demonstration copy)', 'Certificate number: DEMO-CL-0000', `Expiry date: ${ukd(accr['Constructionline Gold'])}`] },
  ];
}

export const demoExpiries = () => ({ pl: inDays(260), el: inDays(260), accr: { 'CHAS': inDays(300), 'Constructionline Gold': inDays(200), 'SafeContractor': inDays(25), 'ISO 9001': inDays(400) } as Record<string, string> });

/** Fills in both demo listings with fake insurance, accreditations, documents, photos and profile text. */
export async function fillDemoPack(tradeId: string, supplierId: string): Promise<void> {
  const accr: Record<string, string> = {
    'CHAS': inDays(300),
    'Constructionline Gold': inDays(200),
    'SafeContractor': inDays(25), // expiring soon, to show the reminder
    'ISO 9001': inDays(400),
  };
  const plExpiry = inDays(260), elExpiry = inDays(260);

  await db().from('businesses').update({
    accreditations: [...Object.keys(accr), 'CSCS/LISS cards'],
    accreditation_expiries: accr,
    pl_cover_amount: 10_000_000, pl_expiry: plExpiry,
    el_cover_amount: 10_000_000, el_expiry: elExpiry,
    website: 'https://www.tlgb.co.uk',
    business_address: '1 Demonstration Way, Stevenage, SG1 1XA',
    description: 'DEMONSTRATION LISTING. A fictional landscaping and hard landscaping contractor used to show how a trade listing looks. Not a real business. Fictional documents, photos and numbers.',
    recheck_required: false, recheck_reason: null,
  }).eq('id', tradeId);

  const docs = demoDocs(plExpiry, elExpiry, accr);
  await db().from('business_documents').delete().eq('business_id', tradeId).like('file_name', 'demo-%');
  for (const d of docs) {
    const buf = await fakePdf(d.title, d.lines);
    const path = `${tradeId}/${d.file}`;
    const up = await db().storage.from('documents').upload(path, buf, { contentType: 'application/pdf', upsert: true });
    if (up.error) throw up.error;
    await db().from('business_documents').insert({ business_id: tradeId, doc_type: d.type, storage_path: path, file_name: d.file, mime_type: 'application/pdf', size_bytes: buf.length });
  }
  // Photos: plain coloured pictures with no text, replaced on each switch-on
  const photoColours: [string, string][] = [['#3a7d2c', '#9ccc65'], ['#5b8c3a', '#d8e8b0'], ['#2f6b4a', '#7fb88f']];
  await db().from('business_photos').delete().eq('business_id', tradeId).like('storage_path', '%/demo-photo-%');
  let order = 0;
  for (let i = 0; i < photoColours.length; i++) {
    const path = `${tradeId}/demo-photo-${i + 1}.png`;
    const buf = await fakeImage(photoColours[i][0], photoColours[i][1]);
    const up = await db().storage.from('portfolio').upload(path, buf, { contentType: 'image/png', upsert: true });
    if (up.error) throw up.error;
    await db().from('business_photos').insert({ business_id: tradeId, storage_path: path, sort_order: order++ });
  }

  // Supplier profile and pictures
  const slogo = `suppliers/${supplierId}/demo-logo.png`;
  const logoBuf = await fakeImage('#163f27', '#9ccc65', 400, 400);
  const lu = await db().storage.from('portfolio').upload(slogo, logoBuf, { contentType: 'image/png', upsert: true });
  if (lu.error) throw lu.error;
  await db().from('suppliers').update({
    logo_path: slogo,
    website: 'https://www.tlgb.co.uk',
    public_email: 'suppliertest@example.com',
    address: '2 Demonstration Yard, Stevenage, SG1 1XA',
    about: 'DEMONSTRATION LISTING. A fictional nursery and landscape supplier used to show how a supplier listing looks. Not a real business. Fictional products, prices and photos.',
    year_established: 1998,
    delivery_options: ['own-fleet', 'courier', 'collection', 'site-offload'],
    delivers_nationally: false,
    delivery_radius_miles: 60,
    min_order: 'No minimum order (demonstration)',
    trade_accounts: true, trade_only: false,
    standards: ['bs3882', 'bs3936', 'plant-passport', 'peat-free', 'iso9001'],
    product_liability: true,
  }).eq('id', supplierId);
  await db().from('supplier_photos').delete().eq('supplier_id', supplierId).like('storage_path', '%/demo-photo-%');
  for (let i = 0; i < photoColours.length; i++) {
    const path = `suppliers/${supplierId}/demo-photo-${i + 1}.png`;
    const buf = await fakeImage(photoColours[i][1], photoColours[i][0]);
    const up = await db().storage.from('portfolio').upload(path, buf, { contentType: 'image/png', upsert: true });
    if (up.error) throw up.error;
    await db().from('supplier_photos').insert({ supplier_id: supplierId, storage_path: path, sort_order: i });
  }
}

// ---- Download pack: the same fake files as a zip, for uploading live during a demo ----
const CRC = (() => { const t: number[] = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); } return t; })();
const crc32 = (b: Buffer) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

function zip(files: { name: string; data: Buffer }[]): Buffer {
  const parts: Buffer[] = [], central: Buffer[] = [];
  let offset = 0;
  for (const f of files) {
    const name = Buffer.from(f.name), comp = deflateRawSync(f.data), crc = crc32(f.data);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8);
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(f.data.length, 22); h.writeUInt16LE(name.length, 26);
    parts.push(h, name, comp);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(f.data.length, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
    central.push(c, name);
    offset += h.length + name.length + comp.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cd, end]);
}

export async function demoPackZip(): Promise<Buffer> {
  const e = demoExpiries();
  const files: { name: string; data: Buffer }[] = [];
  for (const d of demoDocs(e.pl, e.el, e.accr)) files.push({ name: `trade/${d.file}`, data: await fakePdf(d.title, d.lines) });
  const cols: [string, string][] = [['#3a7d2c', '#9ccc65'], ['#5b8c3a', '#d8e8b0'], ['#2f6b4a', '#7fb88f']];
  for (let i = 0; i < cols.length; i++) files.push({ name: `photos/demo-photo-${i + 1}.png`, data: await fakeImage(cols[i][0], cols[i][1]) });
  files.push({ name: 'supplier/demo-supplier-logo.png', data: await fakeImage('#163f27', '#9ccc65', 400, 400) });
  files.push({ name: 'READ ME.txt', data: Buffer.from('TLGB demonstration pack\r\n\r\nEvery document here is fictional and marked DEMONSTRATION PURPOSES ONLY.\r\nUse them to show uploading insurance, accreditations, photos and a logo on the demo accounts.\r\nPhotos are plain coloured pictures with no text. Do not upload any of this to a real listing.\r\n') });
  return zip(files);
}
