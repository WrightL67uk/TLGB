import { notFound, redirect } from 'next/navigation';
import { ownedBusiness } from '@/lib/account';
import { isPaid } from '@/lib/membership';
import CancelForm from './CancelForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Cancel your membership | TLGB', robots: { index: false, follow: false } };

/** Shown before the Stripe cancel step. Every answer is optional and nothing here stops the cancellation. */
export default async function CancelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const own = await ownedBusiness(id);
  if (!own.ok) {
    if (own.status === 401) redirect(`/login?next=/account/${id}/cancel`);
    notFound();
  }
  const b = own.business;
  if (b.founding_member || !isPaid(b) || !b.stripe_subscription_id) redirect(`/account/${b.id}`);
  const first = (b.contact_name ?? '').split(' ')[0];

  return <CancelForm businessId={b.id} first={first} />;
}
