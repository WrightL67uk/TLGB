import Link from 'next/link';

export const metadata = {
  title: 'Connect TLGB to your AI assistant | The Little Green Book',
  description: 'Add The Little Green Book to Claude, ChatGPT or any MCP-compatible AI assistant and ask it to find checked landscaping trades and suppliers near any UK postcode. Free, no login.',
  alternates: { canonical: '/ai' },
};

const URL_ = 'https://www.tlgb.co.uk/mcp';

export default function AiPage() {
  return (
    <div style={{ maxWidth: 720 }}>
      <h1>Connect TLGB to your AI assistant</h1>
      <p className="lead">
        Ask your AI assistant to find a checked landscaper, groundworker, tree surgeon or supplier near any UK postcode, and it answers from The Little Green Book. Free, and no login or account needed.
      </p>

      <h2>The connector address</h2>
      <p><code style={{ padding: '6px 10px', background: '#f4f3ec', borderRadius: 6, wordBreak: 'break-all' }}>{URL_}</code></p>

      <h2>How to add it</h2>
      <ol>
        <li><strong>Claude:</strong> open Settings, then Connectors, choose Add custom connector, and paste the address above.</li>
        <li><strong>ChatGPT and other assistants:</strong> look for custom connectors or MCP servers in its settings and paste the same address. Not every assistant supports this yet.</li>
      </ol>

      <h2>What you can ask</h2>
      <ul>
        <li>&ldquo;Find me a checked groundworker near SG1 1AA.&rdquo;</li>
        <li>&ldquo;Who supplies topsoil that delivers to ME1?&rdquo;</li>
        <li>&ldquo;Which CHAS accredited landscapers are near Manchester M1?&rdquo;</li>
        <li>&ldquo;What does TLGB check before listing a business?&rdquo;</li>
      </ul>

      <h2>For TLGB members: your own account</h2>
      <p>
        Members can also connect a second, private connector that lets their assistant read their own account: insurance, accreditation and staff ticket expiry dates (for example whose CSCS card runs out next), the payment tracker with Construction Act dates, supplier price requests, and open leads matching their trades. It is read-only, and you approve it by logging in with your usual TLGB email link.
      </p>
      <p><code style={{ padding: '6px 10px', background: '#f4f3ec', borderRadius: 6, wordBreak: 'break-all' }}>https://www.tlgb.co.uk/mcp/member</code></p>
      <p>Add it the same way as above. When your assistant asks you to sign in, log in with the email on your membership and choose &ldquo;Yes, connect it&rdquo;. The connection lasts 30 days. It cannot change anything, and it never touches payments or your card.</p>

      <h2>What it shares, and what it does not</h2>
      <p>
        It only returns what anyone can already see on the website: business names, trades, accreditations, public liability cover, rough distance and a link to the full listing. It is read-only, it cannot change anything, and it does not share contact details, member tenders or anyone&rsquo;s private information.
      </p>
      <p>
        Every business is approved by a person and checked against Companies House, public liability insurance and accreditations. An AI assistant can still make mistakes when summarising, so always check the listing before you hire.
      </p>
      <p>Members: see the full list of questions you can ask in the <Link href="/guides/ai-assistant">AI assistant guide</Link>.</p>
      <p><Link href="/search">Prefer the website? Search trades here.</Link></p>
    </div>
  );
}
