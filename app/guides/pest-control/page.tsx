import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'Pest control for grounds and building sites: how to choose a pest controller | TLGB',
  description: 'When to call a pest controller for rats, mice, moles and rabbits on grounds, gardens and building sites, what to check before you appoint one, and what to ask them.',
  alternates: { canonical: '/guides/pest-control' },
};

const FAQS = [
  { q: 'When should I call a pest controller rather than deal with it myself?', a: 'Call one when you see signs of rats or mice on a site, when the problem is near food, water or the public, or when previous attempts have not worked. Professional-use rodenticides are only for trained users, so a competent contractor is the safer route.' },
  { q: 'What qualifications should a pest controller have?', a: 'Many hold a pest management qualification such as an RSPH award, and many are members of a trade body such as the British Pest Control Association. Ask to see the certificate rather than relying on a logo, and check it is current.' },
  { q: 'Do I need a written treatment plan?', a: 'It is good practice to ask for one. It should say what is being treated, the method, where any bait or traps are placed, how often they will visit and what proofing is recommended.' },
  { q: 'Is rodent control safe around children, pets and wildlife?', a: 'It can be if it is done properly. Ask what products and methods will be used, where they will be placed, how they are secured and how dead rodents are collected. Do not leave it to chance on a site open to the public.' },
  { q: 'How are moles and rabbits usually controlled?', a: 'Moles are usually trapped and rabbits are usually fenced out, trapped or shot by a competent person, depending on the site. Ask which method will be used and why, and make sure it suits your location and any wildlife on site.' },
  { q: 'Can I find a pest controller through The Little Green Book?', a: 'Yes. Search for pest control by postcode or browse the pest control trade page. Businesses marked Verified have had their company details, public liability insurance and accreditations checked by us before they were listed.' },
];

export default function PestControlGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Pest control for grounds and building sites: how to choose a pest controller',
    datePublished: '2026-12-20',
    dateModified: '2026-12-20',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Guides', item: 'https://www.tlgb.co.uk/guides' },
      { '@type': 'ListItem', position: 2, name: 'Pest control', item: 'https://www.tlgb.co.uk/guides/pest-control' },
    ],
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} />
      <p className="small muted"><Link href="/guides">Guides</Link></p>
      <h1>Pest control for grounds and building sites: how to choose a pest controller</h1>
      <p className="lead">
        Rats, mice, moles and rabbits turn up on grounds, gardens and building sites more often than people expect. This guide is for
        site managers, grounds teams, landscapers and homeowners who need to know when to call a pest controller, what to check
        before they appoint one and what to ask them.
      </p>
      <p className="small muted">This is general guidance, not legal or health advice. Follow your site rules and the pest controller&rsquo;s instructions.</p>

      <h2>Common pests on grounds and sites</h2>
      <ul>
        <li><strong>Rats and mice.</strong> Drawn by food waste, open skips, compost heaps, site cabins and cover from overgrown planting or stored materials.</li>
        <li><strong>Moles.</strong> Their mounds spoil lawns, sports turf and new planting.</li>
        <li><strong>Rabbits.</strong> They graze new planting and turf and dig into banks and verges.</li>
        <li><strong>Insects.</strong> Wasps, ants and others, usually where people work or the public walk.</li>
      </ul>

      <h2>Signs to look for</h2>
      <ul>
        <li>Droppings, gnawed material, grease marks along walls and runs through grass.</li>
        <li>Burrows and holes at the base of fences, buildings, banks and under sheds and cabins.</li>
        <li>Fresh earth mounds on lawns and turf, which point to moles.</li>
        <li>Damage to bags, packaging, cables and pipework.</li>
      </ul>

      <h2>Why rodents matter on site</h2>
      <p>
        Rats and mice can contaminate food and water and damage cabins, stores and services. Rat urine can carry leptospirosis, also
        called Weil&rsquo;s disease, so workers who handle ground or water that may be contaminated should cover cuts, wash their hands
        before eating and report any flu-like illness to a doctor, mentioning their work. Do not handle dead rodents with bare hands.
      </p>

      <h2>What to check before you appoint a pest controller</h2>
      <ul>
        <li>A current pest management qualification, and membership of a trade body if they claim it. Ask for the certificate.</li>
        <li>Public liability insurance, and the certificate itself. See <Link href="/guides/landscaping-insurance">insurance for landscapers: what cover you need</Link> for what to look for.</li>
        <li>That they follow industry guidance on the safe use of rodenticides, including secure bait stations and collecting dead rodents.</li>
        <li>A written treatment plan and a record of each visit.</li>
        <li>Proofing and prevention advice, not only treatment.</li>
      </ul>

      <h2>What to ask them</h2>
      <ul>
        <li>What will you use, and is it safe around children, pets and wildlife?</li>
        <li>Where will bait or traps go, and how will they be secured and checked?</li>
        <li>How often will you visit, and what happens if the problem continues?</li>
        <li>What should we change on site, such as waste storage, cover or gaps in fencing?</li>
        <li>What will you leave us in writing?</li>
      </ul>

      <h2>Wildlife and the law</h2>
      <p>
        Before clearing vegetation or treating a bank or building, check for nesting birds, badger setts and bat roosts, which have
        legal protection. If you find any, stop and get advice from an ecologist first. See{' '}
        <Link href="/trades/ecology">ecologists</Link> and <Link href="/guides/biodiversity-net-gain">biodiversity net gain</Link>.
      </p>

      <h2>Cutting the risk on site</h2>
      <ul>
        <li>Keep food waste in lidded bins and empty them regularly.</li>
        <li>Keep skips closed where you can, and clear spilled waste daily.</li>
        <li>Store materials off the ground and clear overgrown areas near cabins.</li>
        <li>Seal gaps in cabins, sheds and stores.</li>
      </ul>

      <h2>Finding a pest controller</h2>
      <p>
        Read about <Link href="/trades/pest-control">pest controllers</Link> and check what to ask, then{' '}
        <Link href="/search?trade=pest-control">search for pest control near you</Link>. For site clearance before work starts, see{' '}
        <Link href="/trades/waste-muckaway">waste and muckaway contractors</Link> and{' '}
        <Link href="/trades/biohazard-cleaning">biohazard cleaning</Link>.
        To compare any contractor, read <Link href="/guides/choosing-a-landscaping-subcontractor">how to find and check a landscaping subcontractor</Link>.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/search?trade=pest-control" className="sq sq-rust">find pest control</Link>
        <Link href="/trades/pest-control" className="sq" style={{ background: 'var(--forest)' }}>pest control guide</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
