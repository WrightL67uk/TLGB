import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'Hoggin for paths and drives: pros, cons and buying | TLGB',
  description: 'What hoggin is, how a hoggin path or drive is laid, the pros and cons, how it differs from loose gravel, and what to ask a supplier before you order a load.',
  alternates: { canonical: '/guides/hoggin' },
};

const FAQS = [
  { q: 'What is hoggin?', a: 'Hoggin is a mix of gravel, sand and clay or silt fines that binds together when it is wetted and compacted. It is used as a surface for paths, tracks and drives, and gives a natural, firm finish.' },
  { q: 'What is hoggin used for?', a: 'Mostly garden and park paths, farm and estate tracks, informal drives and parking areas, and heritage or rural settings where a loose gravel or tarmac look would not suit.' },
  { q: 'How thick should a hoggin surface be?', a: 'It depends on the grade and the use, so follow the supplier\u2019s advice and your specification. It is laid over a compacted sub-base, in layers, and each layer is compacted before the next goes on.' },
  { q: 'Is hoggin the same as self-binding gravel?', a: 'The terms overlap and suppliers use them differently. Both describe a graded mix that binds when compacted. Ask the supplier for the actual grading, and the clay or fines content, rather than relying on the name.' },
  { q: 'Is hoggin priced by the tonne?', a: 'Usually it is sold by the tonne, by the cubic metre or in bulk bags, depending on the supplier. Ask which unit the quote uses so you can compare like with like, and ask how many tonnes cover your area at the depth you need.' },
  { q: 'Can I buy hoggin from a supplier listed here?', a: 'Many aggregate suppliers list hoggin or self-binding gravel among their products. Use the topsoil and aggregate suppliers page, or search the supplier directory by postcode, and ask each one what grades they hold.' },
  { q: 'What are the pros and cons of a hoggin path?', a: 'On the plus side, it has a natural look that suits gardens, parks and rural settings, it binds firm when compacted, and it is usually simple to repair by raking and re-compacting. On the minus side, it can be soft in prolonged wet weather if the mix is too clayey or the drainage is poor, steep slopes can wash out the fines, and it needs occasional topping up and weeding.' },
  { q: 'Can I use hoggin for a driveway?', a: 'Yes, hoggin is used for informal drives and parking areas, mainly in rural and heritage settings. A drive needs a stronger, deeper sub-base than a garden path because of the vehicle loads, so ask the supplier or your contractor what build-up suits your ground and the vehicles that will use it.' },
  { q: 'What is the difference between hoggin and loose gravel?', a: 'Loose gravel is clean stone that stays loose and moves underfoot. Hoggin includes fines such as sand and clay or silt, so when it is damped and compacted it binds into a firm surface. Because of that it feels more like a path than a bed of stones.' },
  { q: 'Is it hoggin or hogging?', a: 'Both spellings are in use. Suppliers also sell similar products under other names, such as self-binding gravel, so check the grading with the supplier rather than relying on the name alone.' },
];

export default function HogginGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Hoggin for paths and drives: pros, cons and buying',
    datePublished: '2026-12-20',
    dateModified: '2026-12-26',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Guides', item: 'https://www.tlgb.co.uk/guides' },
      { '@type': 'ListItem', position: 2, name: 'Hoggin', item: 'https://www.tlgb.co.uk/guides/hoggin' },
    ],
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} />
      <p className="small muted"><Link href="/guides">Guides</Link></p>
      <h1>Hoggin for paths and drives: pros, cons and buying</h1>
      <p className="lead">
        Hoggin is a bound, natural looking surface for paths, tracks and drives. This guide is for landscapers, designers and site
        managers who are specifying it or ordering it, and for homeowners who want to know what they are being quoted for.
      </p>
      <p className="small muted">This is general guidance. Always follow your specification and the supplier&rsquo;s advice for the product you buy.</p>

      <h2>What hoggin is</h2>
      <p>
        Hoggin is a graded mix of gravel and sand with enough clay or silt fines to bind it. When it is wetted and compacted the
        fines hold the stone together and it sets firm. Colour and stone size vary with the pit it comes from, so two suppliers can
        sell quite different products under the same name.
      </p>

      <h2>Where it is used</h2>
      <ul>
        <li>Garden, park and woodland paths.</li>
        <li>Farm and estate tracks and informal drives.</li>
        <li>Parking areas where a loose gravel or tarmac finish would not suit.</li>
        <li>Heritage, rural and nature site settings where a natural finish is wanted.</li>
      </ul>

      <h2>How it is laid, in outline</h2>
      <ol>
        <li><strong>Dig out and prepare the formation.</strong> Remove topsoil and soft ground, and deal with any drainage problems first.</li>
        <li><strong>Lay and compact a sub-base.</strong> Crushed stone is common. The depth depends on the ground and the use.</li>
        <li><strong>Fit edgings.</strong> Edges hold the hoggin in and stop it spreading onto beds and lawn.</li>
        <li><strong>Spread in layers.</strong> Damp the material, spread it and compact each layer before adding the next.</li>
        <li><strong>Shape for water.</strong> Give the surface a fall or slight camber so rain runs off and does not stand on it.</li>
      </ol>

      <h2>Hoggin paths and drives: pros and cons</h2>
      <p>
        Hoggin suits people who want a firm but natural looking surface without the hard edge of tarmac or paving. It is not right
        everywhere, so weigh it up for your site.
      </p>
      <ul>
        <li><strong>In its favour:</strong> a natural look, a firm surface once compacted, and repairs that are usually a matter of raking and re-compacting.</li>
        <li><strong>Against it:</strong> it can soften in long wet spells, it can wash out on slopes, and it needs topping up and weeding from time to time.</li>
        <li><strong>Compared with loose gravel:</strong> hoggin includes fines so it binds into a surface, where loose gravel stays loose underfoot.</li>
        <li><strong>For a drive:</strong> allow for a deeper, stronger sub-base than a garden path, and ask your contractor what suits the vehicles and the ground.</li>
      </ul>

      <h2>Limits to know about</h2>
      <ul>
        <li>Steep slopes and areas with running water can wash out the fines, so they need a different surface or good drainage.</li>
        <li>It can be soft or muddy in prolonged wet weather if the mix has too much clay or the drainage is poor.</li>
        <li>It needs topping up and re-rolling from time to time, and weeds will grow in it if it is left.</li>
        <li>If the path must meet an accessibility requirement, check that the finished surface does, and ask the supplier for the grading.</li>
      </ul>

      <h2>What to ask a hoggin supplier</h2>
      <ul>
        <li>What is the grading, for example the largest stone size and the fines content?</li>
        <li>Is the colour consistent from load to load, and can I see a sample?</li>
        <li>Is it priced by the tonne, cubic metre or bulk bag, and how many tonnes cover my area at the depth I need?</li>
        <li>What is the delivery charge, and what vehicle will arrive, given the access?</li>
        <li>Do you hold the sub-base stone and edging as well, so I can order in one delivery?</li>
      </ul>
      <p>
        Browse <Link href="/suppliers/type/topsoil-and-aggregates">topsoil and aggregate suppliers</Link>, or{' '}
        <Link href="/suppliers">search the supplier directory by postcode</Link> to find one that delivers to your site.
        Hard surfaces such as paving are covered under <Link href="/suppliers/type/paving-and-stone">paving and stone suppliers</Link>.
      </p>

      <h2>Finding someone to lay it</h2>
      <p>
        Hoggin paths are normally laid by landscapers or groundworkers. Read about <Link href="/trades/landscaper">landscapers</Link>{' '}
        and <Link href="/trades/groundworks">groundworks contractors</Link>, then see{' '}
        <Link href="/guides/choosing-a-landscaping-subcontractor">how to find and check a landscaping subcontractor</Link>.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/suppliers/type/topsoil-and-aggregates" className="sq" style={{ background: 'var(--forest)' }}>aggregate suppliers</Link>
        <Link href="/search" className="sq sq-rust">find a checked trade</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
