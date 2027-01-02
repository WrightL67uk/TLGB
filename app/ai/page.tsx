import Link from 'next/link';

export const metadata = {
  title: 'Connect TLGB to your AI assistant | The Little Green Book',
  description: 'Two AI connectors for The Little Green Book: a free public one to find checked landscaping trades and suppliers, and a private one for members to ask about their own account.',
  alternates: { canonical: '/ai' },
};

const PUBLIC_URL = 'https://www.tlgb.co.uk/mcp';
const MEMBER_URL = 'https://www.tlgb.co.uk/mcp/member';
const code = { padding: '6px 10px', background: '#f4f3ec', borderRadius: 6, wordBreak: 'break-all' as const };
const card = { border: '1px solid #d9d6c8', borderRadius: 10, padding: '14px 18px', margin: '14px 0' };

export default function AiPage() {
  return (
    <div style={{ maxWidth: 720 }}>
      <h1>Connect TLGB to your AI assistant</h1>
      <p className="lead">
        There are <strong>two separate connectors</strong>. They do different jobs and have different addresses, so pick the one you need. You can add both.
      </p>

      <div style={card}>
        <h2 style={{ marginTop: 0 }}>1. Find a trade or supplier (free, for anyone)</h2>
        <p>Ask your assistant to find a checked landscaper, groundworker, tree surgeon or supplier near a UK postcode. No login and no account needed. It shows only what is already public on our website.</p>
        <p><code style={code}>{PUBLIC_URL}</code></p>
      </div>

      <div style={card}>
        <h2 style={{ marginTop: 0 }}>2. Ask about your own account (TLGB members only)</h2>
        <p>Ask about your own renewals, staff tickets, documents, payments and leads. You sign in with your membership email and approve it, and it only ever shows your own account. It needs a TLGB listing, so it will not work for anyone else.</p>
        <p><code style={code}>{MEMBER_URL}</code></p>
        <p><Link href="/guides/ai-assistant">See everything you can ask as a member</Link></p>
      </div>

      <p><strong>Not sure which?</strong> If you are looking for a trade or supplier to hire, use number 1. If you are a TLGB member and want to check your own business, use number 2.</p>

      <h2>How to add either one</h2>
      <ol>
        <li><strong>Claude:</strong> on a computer, open claude.ai, go to Settings, then Connectors, choose Add custom connector, and paste the address. The phone app cannot add connectors, but a connector you have added works there too.</li>
        <li><strong>ChatGPT and other assistants:</strong> look for custom connectors or MCP servers in its settings and paste the same address. Not every assistant supports this yet.</li>
        <li><strong>Connector 2 only:</strong> when it asks you to sign in, log in with the email on your membership and choose &ldquo;Yes, connect it&rdquo;. The connection lasts 30 days, then you approve it again.</li>
      </ol>

      <h2>Connector 1: what you can ask</h2>
      <ul>
        <li>&ldquo;Find me a checked groundworker near SG1 1AA.&rdquo;</li>
        <li>&ldquo;Who supplies topsoil that delivers to ME1?&rdquo;</li>
        <li>&ldquo;Which CHAS accredited landscapers are near Manchester M1?&rdquo;</li>
        <li>&ldquo;What does TLGB check before listing a business?&rdquo;</li>
      </ul>

      <h2>Connector 2: what you can ask</h2>
      <ul>
        <li>&ldquo;Whose ticket runs out next?&rdquo;</li>
        <li>&ldquo;What is the next accreditation to expire, and on what date?&rdquo;</li>
        <li>&ldquo;Which of my payments are overdue?&rdquo;</li>
        <li>&ldquo;Find open tenders that match my trades.&rdquo;</li>
      </ul>
      <p>The full list is in the <Link href="/guides/ai-assistant">members&rsquo; AI guide</Link>.</p>

      <h2>What they share, and what they do not</h2>
      <p>
        Both are read-only. They cannot change anything, and neither can touch payments, refunds or your card. Connector 1 returns only what anyone can already see on the website: business names, trades, accreditations, public liability cover, rough distance and a link to the full listing. It does not share contact details, member tenders or anyone&rsquo;s private information. Connector 2 shows only the account of the member who signed in.
      </p>
      <p>
        Every business is approved by a person and checked against Companies House, public liability insurance and accreditations. An AI assistant can still make mistakes when summarising, so always check the listing or your own account before you act.
      </p>
      <p><Link href="/search">Prefer the website? Search trades here.</Link></p>
    </div>
  );
}
