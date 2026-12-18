import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'Biodiversity net gain: a guide for landscapers | TLGB',
  description: 'What biodiversity net gain means in England, who needs an ecologist, what landscapers and designers are asked to deliver, and what to check when hiring.',
  alternates: { canonical: '/guides/biodiversity-net-gain' },
};

const FAQS = [
  { q: 'What is biodiversity net gain?', a: 'In England it is a planning requirement that most new development leaves habitats in a measurably better state than before. The usual minimum is a 10% gain, measured with the statutory biodiversity metric, and the habitat has to be secured for at least 30 years.' },
  { q: 'Does biodiversity net gain apply in Scotland, Wales and Northern Ireland?', a: 'The mandatory 10% requirement described here is an English planning rule. The other nations have their own planning policies on biodiversity, so check the rules for the council area where the site is.' },
  { q: 'Do I need an ecologist for a landscaping job?', a: 'Not for most garden work. Where a site needs planning permission and the gain requirement applies, someone competent has to survey the habitats and complete the metric, and that is normally an ecologist. Ask the planning officer or the ecologist whether your job is affected.' },
  { q: 'Are any developments exempt?', a: 'Yes. Some applications are exempt, for example householder applications and developments that affect only very small areas of habitat, and there are other exemptions in the regulations. Check the current rules with the planning authority rather than assuming.' },
  { q: 'What do landscapers have to do under a biodiversity gain plan?', a: 'Build what the approved plans show: the right habitat types, species mixes, planting condition and finishes. The management and monitoring period that follows is set by the planning conditions or legal agreement, so ask for those documents before you price.' },
  { q: 'How do I find a biodiversity consultant?', a: 'Look for an ecologist with a relevant professional body membership, professional indemnity insurance and examples of metric reports accepted by planning authorities. You can search ecology and biodiversity businesses on this site and see which have been checked.' },
];

export default function BngGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Biodiversity net gain: a plain English guide for landscapers, designers and clients',
    datePublished: '2026-12-18',
    dateModified: '2026-12-18',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Guides', item: 'https://www.tlgb.co.uk/guides' },
      { '@type': 'ListItem', position: 2, name: 'Biodiversity net gain', item: 'https://www.tlgb.co.uk/guides/biodiversity-net-gain' },
    ],
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} />
      <p className="small muted"><Link href="/guides">Guides</Link></p>
      <h1>Biodiversity net gain: a plain English guide for landscapers, designers and clients</h1>
      <p className="lead">
        Biodiversity net gain, often shortened to BNG, now shapes the landscape plans for many planning applications in England.
        This guide explains what it is, who does what, and what to ask before you appoint a biodiversity consultant or price the
        landscaping.
      </p>
      <p className="small muted">This is general guidance, not planning or legal advice. Rules change and have exemptions, so check the current position with the local planning authority.</p>

      <h2>The short answer</h2>
      <ul>
        <li>In England, most planning permissions for new development must deliver a biodiversity gain of at least 10%, measured against the habitats on the site before work starts.</li>
        <li>The gain is calculated with the statutory biodiversity metric, usually by an ecologist.</li>
        <li>The habitats created or improved have to be secured and managed for at least 30 years.</li>
        <li>Where the gain cannot all be delivered on the site, it can be delivered off site or, as a last resort, bought as statutory credits.</li>
      </ul>

      <h2>How it works, step by step</h2>
      <ol>
        <li><strong>Survey.</strong> An ecologist records the habitats on the site as they are before development, with their type, area and condition.</li>
        <li><strong>Metric.</strong> The survey is entered into the statutory biodiversity metric to give the starting value, in biodiversity units.</li>
        <li><strong>Design.</strong> The design team, usually a <Link href="/trades/landscape-architect">landscape architect</Link> working with the ecologist, plans new and retained habitats so the proposed value is at least 10% higher.</li>
        <li><strong>Biodiversity gain plan.</strong> The plan is submitted to the planning authority and, in most cases, has to be approved before work can begin.</li>
        <li><strong>Delivery.</strong> The landscaping and habitat creation is built as shown, then managed and monitored for the period set out in the conditions or legal agreement.</li>
      </ol>

      <h2>What landscapers are asked to deliver</h2>
      <ul>
        <li>Habitat that matches the approved plans, such as species rich grassland, native hedgerow, woodland or scrub, wetland or ponds, and street trees</li>
        <li>Seed and plant mixes to the specification, with the supplier&rsquo;s records kept</li>
        <li>Soil preparation that suits the habitat, for example low fertility ground for wildflower grassland</li>
        <li>A start date for planting and sowing that fits the season, since the habitat has to reach its target condition</li>
        <li>Handover details that the maintenance team and ecologist can follow</li>
      </ul>
      <p>
        Before you price, ask for the planting drawings, the habitat management plan and the planning conditions. Establishment
        maintenance and the long management period are often separate packages, and a failed habitat can mean the gain is not met.
        If you build the scheme, tell the ecologist and designer early if the specification cannot be achieved on the ground.
      </p>

      <h2>When you need an ecologist</h2>
      <p>
        If a site needs planning permission and the gain requirement applies, a competent person has to complete the metric. In
        practice that is an ecologist. Small garden jobs that need no planning permission are not usually affected, and some
        planning applications are exempt, so ask the planning officer if you are not sure. Protected species and nesting birds have
        their own legal protections whatever the gain rules say, so stop work and take advice if you find them.
      </p>

      <h2>What to check when you hire a biodiversity consultant</h2>
      <ul>
        <li>Membership of a relevant professional body, such as CIEEM, and a code of conduct they work to</li>
        <li>Examples of metric reports and gain plans that planning authorities have accepted</li>
        <li>Professional indemnity insurance, because planning decisions and design choices rely on their reports. See <Link href="/guides/landscaping-insurance">insurance for landscapers: what cover you need</Link></li>
        <li>What is included in the fee: survey, metric, gain plan, plus any later monitoring reports</li>
        <li>Whether they have worked with your type of site, for example housing, commercial or public realm</li>
      </ul>

      <h2>Find a consultant or a landscaper through The Little Green Book</h2>
      <p>
        You can read what to check on our page for <Link href="/trades/ecology">ecology and biodiversity consultants</Link>, then{' '}
        <Link href="/search?trade=ecology">search for ecology businesses</Link> and see which listings have been checked. Businesses
        marked Verified have had their company details, public liability insurance and accreditations checked by us before they were
        listed. For the build, see <Link href="/trades/landscaper">landscapers</Link>. If you are a trade, <Link href="/join">list your business</Link>.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/trades/ecology" className="sq sq-rust">what to check when hiring an ecologist</Link>
        <Link href="/search?trade=ecology" className="sq" style={{ background: 'var(--forest)' }}>find an ecologist</Link>
        <Link href="/join" className="sq" style={{ background: 'var(--teal)' }}>list your business</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
