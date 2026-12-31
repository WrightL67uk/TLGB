import Link from 'next/link';
import CancelForm from '@/app/account/[id]/cancel/CancelForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Cancel page preview', robots: { index: false, follow: false } };

/** What a member sees before cancelling. Admin only. The button does nothing here, so nobody is cancelled. */
export default function CancelPreview() {
  return (
    <div>
      <p><Link href="/admin/cancellations">&larr; Back to Cancellations</Link></p>
      <p className="ok-box">Preview only. This is exactly what a paying member sees. The button is switched off here, and nothing is saved.</p>
      <CancelForm businessId="preview" first="Ed" preview />
    </div>
  );
}
