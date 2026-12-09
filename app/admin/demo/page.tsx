import Link from 'next/link';
import { DEMO_TRADE, DEMO_SUPPLIER, DEMO_RECRUITER, DEMO_RECRUITER_EMAILS, DEMO_MAX_HOURS } from '@/lib/demoAccounts';

export const dynamic = 'force-dynamic';

const box: React.CSSProperties = { border: '1px solid #cfd8cf', borderRadius: 8, padding: 12, background: '#fff', fontSize: 14, margin: '8px 0 4px' };
const tag: React.CSSProperties = { display: 'inline-block', padding: '1px 8px', borderRadius: 10, fontWeight: 700, fontSize: 12 };
const on: React.CSSProperties = { ...tag, background: '#dff0d8', color: '#163f27' };
const off: React.CSSProperties = { ...tag, background: '#eee', color: '#555' };
const btn: React.CSSProperties = { color: '#1a5fb4', textDecoration: 'underline' };
const fake: React.CSSProperties = { border: '1px solid #bbb', borderRadius: 6, padding: '6px 10px', background: '#f7f7f7', display: 'block', margin: '4px 0', maxWidth: 360 };

export default function DemoHelp() {
  return (
    <div style={{ maxWidth: 760 }}>
      <p className="small"><Link href="/admin">← Back to admin</Link></p>
      <h1>Demo accounts: how it works</h1>
      <p>Three fake accounts, a trade, a supplier and a recruitment agency, for showing the site on a screen share. They are off by default. While off they cannot be found in search and cannot log in. The pictures below are illustrations of what you will see, not live screenshots.</p>

      <h2>1. Find the switch</h2>
      <p>At the top of the admin page, under the free follow-up line.</p>
      <div style={box}>
        <strong>Demo accounts:</strong> <span style={off}>OFF</span> <span style={btn}>Switch on</span>
        <div className="muted small">Off: hidden from search and cannot log in. Switching on creates them the first time.</div>
      </div>

      <h2>2. Switch on, shortly before the demo</h2>
      <p>Click "Switch on". The first time, it creates both accounts and approves them. After that it just turns them back on. The trade is a free member. The supplier is on the Match plan with no payment taken, so you can show paid features.</p>
      <div style={box}>
        <strong>Demo accounts:</strong> <span style={on}>ON</span> <span style={btn}>Switch off</span> Saved.
        <div className="small">Trade: {DEMO_TRADE.email} / {DEMO_TRADE.password}. Supplier: {DEMO_SUPPLIER.email} / {DEMO_SUPPLIER.password}. Recruiters: {DEMO_RECRUITER_EMAILS.join(', ')} / {DEMO_RECRUITER.password}. They show in searches while on, and switch off by themselves after {DEMO_MAX_HOURS} hours.</div>
      </div>

      <h2>3. Log in as the trade or supplier</h2>
      <p>Open a private window so you stay logged in as admin in your normal one. Go to the login page and type the email and password from step 2.</p>
      <div style={box}>
        <strong>Log in</strong>
        <span style={fake}>{DEMO_TRADE.email}</span>
        <span style={fake}>{DEMO_TRADE.password}</span>
        <span className="muted small">Supplier and recruiter work the same way, with their own email and password.</span>
        <span style={{ ...fake, background: '#163f27', color: '#fff', textAlign: 'center' }}>Log in</span>
      </div>

      <h2>4. Fill the listings in once</h2>
      <p>Add a logo, a description and a few photos to each account. They are kept, so you only do this once. Check each listing looks right in search.</p>

      <h2>Demo pack</h2>
      <p>Switching on also fills the trade and supplier listings with fake insurance, accreditations, documents, photos and profile text. The recruiter gets an approved, paid agency profile, 120 credits and two fake live vacancies (marked DEMONSTRATION, and job seekers are never emailed about them). Every document is stamped DEMONSTRATION PURPOSES ONLY. One accreditation is set to expire in about 25 days, to show the reminder. Dates are reset each time you switch on, so nothing looks out of date.</p>
      <p><a href="/api/admin/demo/pack">Download the demo pack (zip)</a>: the same fake documents and photos, if you want to upload files live on the call.</p>

      <h2>5. Switch off straight after the demo</h2>
      <p>Click "Switch off". Both accounts disappear from search, the passwords are deleted and any open logins end. Your logo and text are kept for next time. If you forget, the daily job switches them off after {DEMO_MAX_HOURS} hours.</p>
      <div style={box}>
        <strong>Demo accounts:</strong> <span style={off}>OFF</span> <span style={btn}>Switch on</span> Saved.
      </div>

      <h2>Good to know</h2>
      <ul>
        <li>While on, the accounts show in real searches. Keep that window short.</li>
        <li>The password is simple and public, so anyone who learns it could log in while the accounts are on.</li>
        <li>The email addresses are fake, so no real person is ever emailed. Any email sent to them is simply lost.</li>
        <li>Do not share your admin screen on the call, because it shows real members.</li>
      </ul>
    </div>
  );
}
