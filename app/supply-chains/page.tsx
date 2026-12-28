import Link from 'next/link';
import { getPricing, upgradeHref, upgradeLabel, type Pricing } from '@/lib/pricing';
import '../resources.css';
import { GROUP_HELP, GROUP_LABEL, SUPPLY_CHAINS, type ChainGroup } from '@/lib/supplyChains';
import { shortUrl } from '@/lib/resources';
import { getMembership } from '@/lib/membership';
import FaqList from '../FaqList';
import GroupInvite from '../GroupInvite';

export const metadata = {
  alternates: { canonical: '/supply-chains' },
  title: 'Approved supplier lists: supply chain finder | TLGB',
  description: 'How to get onto approved supplier lists with main contractors, housebuilders and frameworks, and where to register. Hiring? Find checked subcontractors.',
};

type SP = Promise<{ q?: string; group?: string }>;
const GROUPS = Object.keys(GROUP_LABEL) as ChainGroup[];

export const dynamic = 'force-dynamic';


export default async function SupplyChainsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const m = await getMembership();
  if (!m.pro) return <MembersOnly loggedIn={m.loggedIn} approved={m.approved} unpaidId={m.unpaidId} upgradeId={m.paidNotPro} pricing={await getPricing()} />;
  const q = (sp.q ?? '').trim().toLowerCase().slice(0, 80);
  const group = GROUPS.includes(sp.group as ChainGroup) ? (sp.group as ChainGroup) : '';
  const rows = SUPPLY_CHAINS.filter(
    (r) => (!group || r.group === group) && (!q || `${r.name} ${r.note} ${r.needs ?? ''}`.toLowerCase().includes(q))
  );

  return (
    <div>
      <h1>Supply chain finder</h1>
      <p className="lead">
        Where to register to get onto approved supplier lists: main contractors, housebuilders, tender portals, frameworks and
        the accreditations they ask for. Read <Link href="/guides/winning-tenders">winning tenders and PQQs</Link> first if you are new to this.
      </p>

      <form className="res-filters" method="get" action="/supply-chains">
        <label>Search
          <input type="search" name="q" defaultValue={sp.q ?? ''} placeholder="e.g. Kier, Constructionline, housing" />
        </label>
        <label>Type
          <select name="group" defaultValue={group}>
            <option value="">Everything</option>
            {GROUPS.map((g) => <option key={g} value={g}>{GROUP_LABEL[g]}</option>)}
          </select>
        </label>
        <button type="submit" className="sq sq-rust">search</button>
        {(q || group) && <Link href="/supply-chains">clear</Link>}
      </form>

      {!rows.length && <p className="muted">Nothing matches that search.</p>}

      {GROUPS.filter((g) => rows.some((r) => r.group === g)).map((g) => (
        <section key={g} className="res-group">
          <h2>{GROUP_LABEL[g]}</h2>
          <p>{GROUP_HELP[g]}</p>
          <div className="res-list">
            {rows.filter((r) => r.group === g).map((r) => (
              <div key={r.name} className="res-card">
                <h3>{r.name}</h3>
                <p>{r.note}</p>
                <p className="res-meta">
                  <a href={r.url} target="_blank" rel="noopener">{shortUrl(r.url)}</a>
                  {r.needs && <span>Asks for: {r.needs}</span>}
                  {r.code && <span>Published sign-up code: <span className="code">{r.code}</span></span>}
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}

      <ApprovedLists />
      <HirerLinks />
      <p className="muted small" style={{ marginTop: 32 }}>
        Links checked October 2026. Sign-up codes are the ones each buyer published on Constructionline and can change.
        Know a supply chain page that should be here? Email it to us and we will add it.
      </p>
    </div>
  );
}

const APPROVED_LIST_FAQS = [
  { q: 'What is an approved supplier list?', a: 'An approved supplier list (also called an approved list of suppliers or a supplier database) is the set of subcontractors and suppliers a main contractor, housebuilder or client has vetted and is happy to invite to price work. Firms that are not on it are often not asked.' },
  { q: 'How do I get onto a main contractor\'s approved supplier list?', a: 'Most main contractors have a supply chain or procurement registration page. You usually supply company details, insurance certificates, a health and safety accreditation and references. Then follow up with the regional buyer for the area you want to work in. The finder on this page lists where to register.' },
  { q: 'Do I need Constructionline or CHAS to be on an approved list?', a: 'Many buyers ask for a prequalification scheme such as Constructionline and an SSIP health and safety accreditation such as CHAS or SMAS, but each buyer sets its own rules. Check what the buyer asks for before you apply.' },
  { q: 'Is being on an approved list a guarantee of work?', a: 'No. It means you can be invited to price. Answer every invitation, keep your insurance and accreditation certificates in date, and price the packages you are sent.' },
  { q: 'I am hiring, not registering. Where do I find checked subcontractors?', a: 'This page is for firms that want to join other companies\' approved lists. To hire, search by trade and postcode on the search page, or browse landscaping and groundworks subcontractors.' },
];

function ApprovedLists() {
  return (
    <section className="res-group">
      <h2>Approved supplier lists: how they work</h2>
      <p>
        Approved supplier lists decide who gets invited to price. Read <Link href="/guides/get-on-a-tier-1-supply-chain">how to get onto a tier 1 supply chain</Link>,
        see what <Link href="/guides/chas-smas-constructionline">CHAS, SMAS and Constructionline</Link> mean, or get
        <Link href="/accreditation-help"> help with an accreditation</Link>.
      </p>
      <FaqList title="Approved supplier lists: common questions" faqs={APPROVED_LIST_FAQS} />
    </section>
  );
}

function HirerLinks() {
  return (
    <section className="res-group">
      <h2>Hiring rather than registering? Find subcontractors online</h2>
      <p>
        This page is for contractors who want to join other firms&apos; approved supplier lists. If you need to hire, browse
        <Link href="/landscaping-subcontractors"> landscaping subcontractors</Link> or
        <Link href="/groundworks-subcontractors"> groundworks subcontractors</Link>, search by trade and postcode on the
        <Link href="/search"> search page</Link>, or read <Link href="/guides/choosing-a-landscaping-subcontractor">how to find and check a subcontractor</Link>.
      </p>
    </section>
  );
}

function MembersOnly({ loggedIn, approved, unpaidId, upgradeId, pricing }: { loggedIn: boolean; approved: boolean; unpaidId: string | null; upgradeId: string | null; pricing: Pricing }) {
  return (
    <div>
      <h1>Supply chain finder</h1>
      <p className="lead">
        Where to register to get onto approved supplier lists: main contractors, housebuilders, tender portals, frameworks and
        the accreditations they ask for. Included with paid Little Green Book membership.
      </p>
      <div className="lead-gate" style={{ margin: '0 0 24px' }}>
        <h2>{SUPPLY_CHAINS.length} supply chain and tender links for members</h2>
        <p>
          {upgradeId
            ? 'The supply chain finder is part of Pro. Upgrade to use it.'
            : !loggedIn
            ? 'List your business to get the supply chain finder, the full leads feed and the Help Hub.'
            : approved
              ? 'Start your membership to use the supply chain finder.'
              : 'Your listing needs to be approved before you can start your membership.'}
        </p>
        <div className="gate-btns">
          {upgradeId
            ? <Link href={`/account/${upgradeId}#membership`} className="sq sq-rust">upgrade to pro</Link>
            : loggedIn
            ? <Link href={unpaidId ? upgradeHref(pricing, unpaidId) : '/account'} className="sq sq-rust">{approved ? upgradeLabel(pricing) : 'check my listing'}</Link>
            : <>
                <Link href="/join" className="sq sq-rust">list your business</Link>
                <Link href="/login?next=/supply-chains" className="sq sq-ghost">log in</Link>
              </>}
        </div>
      </div>
      {GROUPS.map((g) => {
        const rows = SUPPLY_CHAINS.filter((r) => r.group === g);
        return (
          <section key={g} className="res-group">
            <h2>{GROUP_LABEL[g]} <span className="muted small">({rows.length})</span></h2>
            <p>{GROUP_HELP[g]}</p>
          </section>
        );
      })}
      <ApprovedLists />
      <HirerLinks />
      <GroupInvite lead="Trying to get onto approved supplier lists?" />
      <p>Free reading: <Link href="/guides/winning-tenders">winning tenders and PQQs</Link>. Hiring instead? See <Link href="/guides/choosing-a-landscaping-subcontractor">how to find and check a subcontractor</Link>.</p>
    </div>
  );
}
