import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ownedBusiness } from '@/lib/account';
import { isPaid } from '@/lib/membership';
import CopyBox from './CopyBox';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your website badge | The Little Green Book' };

export default async function BadgePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const own = await ownedBusiness(id);
  if (!own.ok) {
    if (own.status === 401) redirect(`/login?next=/account/${id}/badge`);
    notFound();
  }
  const b = own.business;
  if (b.status !== 'approved') redirect(`/account/${b.id}`);
  const verified = isPaid(b);
  const file = verified ? 'verified.svg' : 'listed.svg';
  const alt = verified ? 'Verified landscaping and external works trade, member of The Little Green Book (TLGB)' : 'Landscaping and external works trade listed on The Little Green Book (TLGB)';
  const page = `https://www.tlgb.co.uk/b/${b.id}`;
  const html = `<a href="${page}" target="_blank" rel="noopener"><img src="https://www.tlgb.co.uk/badge/${file}" alt="${alt}" width="220" height="60"></a>`;
  return (
    <div className="narrow">
      <h1>Your website badge</h1>
      <p className="lead">Add this to your own website, email signature or tender submissions. It links to your {verified ? 'verified ' : ''}listing, so people can see you have been checked.</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <p><img src={`/badge/${file}`} alt={alt} width={220} height={60} /></p>
      <h2>Paste this into your website</h2>
      <CopyBox text={html} />
      <p className="muted small">Using a website builder such as Wix or Squarespace? Add an HTML or embed block and paste the code in. Or add a plain text link to {page}.</p>
      {!verified && <p>Verified members get the Verified badge. <Link href={`/account/${b.id}/plan`}>See membership</Link>.</p>}
      <p className="small"><Link href={`/account/${b.id}`}>Back to my listing</Link></p>
    </div>
  );
}
