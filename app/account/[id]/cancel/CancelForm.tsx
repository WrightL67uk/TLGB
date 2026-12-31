import Link from 'next/link';
import { CANCEL_REASONS, RETURN_OPTIONS } from '@/lib/cancelReasons';

/** The "why are you leaving" page. Used for real members and for the admin preview (which never submits). */
export default function CancelForm({ businessId, first, preview = false }: { businessId: string; first: string; preview?: boolean }) {
  return (
    <div style={{ maxWidth: 640 }}>
      <p><Link href={`/account/${businessId}#membership`}>&larr; Back to your account</Link></p>
      <h1>Sorry to see you go{first ? `, ${first}` : ''}</h1>
      <p>
        Before you cancel, would you tell us why? It takes a few seconds and it is how we make TLGB better for trades.
        Everything on this page is optional, and you can skip straight to cancelling.
      </p>

      <form method="post" action={preview ? undefined : '/api/billing/cancel'} className="panel">
        <input type="hidden" name="business_id" value={businessId} />

        <fieldset style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
          <legend><strong>What is the main reason you are cancelling?</strong></legend>
          {CANCEL_REASONS.map((r) => (
            <label key={r.key} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', cursor: 'pointer' }}>
              <input type="radio" name="reason" value={r.key} style={{ marginTop: 4 }} />
              <span>{r.label}</span>
            </label>
          ))}
        </fieldset>

        <label htmlFor="detail"><strong>Anything else you would like to tell us?</strong> <span className="muted small">(optional)</span></label>
        <textarea id="detail" name="detail" rows={4} maxLength={1000} placeholder="What would have made you stay?" style={{ width: '100%', margin: '6px 0 16px' }} />

        <fieldset style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
          <legend><strong>Would you come back if we fixed it?</strong> <span className="muted small">(optional)</span></legend>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', paddingTop: 6 }}>
            {RETURN_OPTIONS.map((o) => (
              <label key={o.key} style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                <input type="radio" name="would_return" value={o.key} /> {o.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type={preview ? 'button' : 'submit'} className="primary">Continue to cancel</button>
          <Link href={`/account/${businessId}#membership`}>Keep my membership</Link>
        </div>
        <p className="muted small" style={{ marginTop: 12 }}>
          You finish cancelling on the next page, on Stripe. We never block or delay a cancellation, and leaving this page blank is fine.
        </p>
      </form>
    </div>
  );
}
