import Link from 'next/link';
import UpgradePanel from '@/app/UpgradePanel';
import { notFound, redirect } from 'next/navigation';
import { ownedBusiness } from '@/lib/account';
import { isPaid } from '@/lib/membership';
import { loadTeam } from '@/lib/team';
import RamsForm from './RamsForm';
import '../../../sign/sign.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Quick Sign for RAMS | TLGB' };

export default async function RamsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const own = await ownedBusiness(id);
  if (!own.ok) {
    if (own.status === 401) redirect(`/login?next=/account/${id}/rams`);
    notFound();
  }
  const b = own.business;

  if (!isPaid(b)) {
    return (
      <div className="narrow">
        <p className="small"><Link href={`/account/${b.id}`}>Back to my listing</Link></p>
        <h1>Quick Sign for RAMS</h1>
        <p className="lead">Upload a RAMS, pick your team and send it. Each person gets a link by email to read it and sign it on their phone. You see who has signed, and you get a signed record when everyone has.</p>
        <UpgradePanel b={b} feature="Quick Sign for RAMS" />
      </div>
    );
  }

  const team = await loadTeam(b.id);
  return (
    <div className="narrow">
      <p className="small"><Link href={`/account/${b.id}`}>Back to my listing</Link> · <Link href="/sign">Documents sent for signing</Link></p>
      <h1>Quick Sign for RAMS</h1>
      <p className="muted">Upload your RAMS as a PDF (in Word, choose Save as PDF), choose who needs to read it, and send. Each person gets a private link by email and signs on their phone. The link works for 30 days. When everyone has signed, you all get the signed PDF with a certificate showing who signed and when.</p>
      <RamsForm businessId={b.id} me={own.email} team={team.map((p) => ({ id: p.id, name: p.name, role: p.role }))} />
    </div>
  );
}
