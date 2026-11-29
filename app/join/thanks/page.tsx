import Link from 'next/link';
import { TLGB_EMAIL } from '@/lib/config';

export default function ThanksPage() {
  return (
    <div className="narrow center">
      <h1>Application received</h1>
      <p className="lead">
        Thanks. We have emailed you a confirmation and will review your documents, usually within two working days.
      </p>
      <p className="ok-box">
        Not seeing our email? Check your junk folder, and add{' '}
        <strong>{TLGB_EMAIL}</strong> to your contacts so our approval email reaches your inbox.
      </p>
      <p>
        While you wait, join our free{' '}
        <a href="https://www.facebook.com/groups/tlgbtrades" target="_blank" rel="noopener noreferrer">Facebook group for trades</a>{' '}
        to meet other businesses and hear about new leads and tips.
      </p>
      <p><Link href="/">Back to the home page</Link></p>
    </div>
  );
}
