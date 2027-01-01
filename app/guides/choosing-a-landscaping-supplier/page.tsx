import Link from 'next/link';
import GroupInvite from '@/app/GroupInvite';
import '../../resources.css';
import FaqList from '@/app/FaqList';

export const metadata = {
  title: 'Choosing a landscaping supplier: questions and example | TLGB',
  description: 'How a landscaping business can choose a supplier for topsoil, turf, plants, paving or fencing: best practice questions, a worked example and comparing quotes.',
  alternates: { canonical: '/guides/choosing-a-landscaping-supplier' },
};

const FAQS = [
  { q: 'How do I find a landscaping supplier near me?', a: 'Search the supplier directory by postcode, or pick the product you need and browse the suppliers listed for it. Check each one delivers to your site, because some deliver locally and some nationally.' },
  { q: 'Should I buy from a supplier or a builders\u2019 merchant?', a: 'Both can work. A specialist supplier usually knows its product, grades and stock in more detail. A merchant can be handy for a mixed order in one delivery. Ask each for the same quote so you compare like with like.' },
  { q: 'What should a supplier quote include?', a: 'The product and grade, the quantity and unit, the delivery charge, any minimum order, the vehicle that will arrive, and how long the quote stays valid. If any of these are missing, ask.' },
  { q: 'Can I ask for a sample before ordering?', a: 'Yes, and for products where colour or grading matters, such as topsoil, stone or paving, you should. Ask whether the sample matches what will be delivered.' },
  { q: 'What if the load is wrong or damaged?', a: 'Check the delivery against your order before the vehicle leaves, and note any problem on the delivery note. Contact the supplier straight away and keep photos. Ask about their returns policy before you order, not after.' },
  { q: 'What are the best practices for choosing a supplier for a landscaping business?', a: 'Write down exactly what you need, ask every supplier the same questions, compare the total cost delivered, ask for a sample where grade or colour matters, and check how they handle returns before you order. Keep the quotes and delivery notes for each job.' },
  { q: 'How do I find suppliers for my landscaping business?', a: 'Search the supplier directory by postcode or browse by product, then shortlist two or three that deliver to your sites. Ask each for the same written quote. Suppliers that deliver to where you work matter more than the nearest on a map.' },
  { q: 'How do I choose a landscaper rather than a supplier?', a: 'A landscaper installs the work and a supplier sells the materials. To choose a landscaper, compare written quotes, ask about insurance and accreditations, and look at recent similar work. See the guide to finding and checking a landscaping subcontractor.' },
  { q: 'How do I compare two suppliers fairly?', a: 'Compare the total cost delivered, not just the price per tonne or per unit. Include the delivery charge, the minimum order, lead time and any charge for pallets or bulk bags.' },
];

export default function ChoosingSupplierGuide() {
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'How to choose a landscaping supplier: what to ask before you order',
    datePublished: '2026-12-20',
    dateModified: '2027-01-01',
    author: { '@type': 'Organization', name: 'The Little Green Book' },
    publisher: { '@type': 'Organization', name: 'The Little Green Book' },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Guides', item: 'https://www.tlgb.co.uk/guides' },
      { '@type': 'ListItem', position: 2, name: 'Choosing a landscaping supplier', item: 'https://www.tlgb.co.uk/guides/choosing-a-landscaping-supplier' },
    ],
  };
  return (
    <article className="guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} />
      <p className="small muted"><Link href="/guides">Guides</Link></p>
      <h1>How to choose a landscaping supplier: what to ask before you order</h1>
      <p className="lead">
        A good supplier saves you time and mistakes on site. This guide is for landscapers, groundworkers, designers and
        homeowners who need topsoil, turf, plants, paving, fencing or drainage products and want to compare suppliers properly.
      </p>
      <p className="small muted">This is general guidance. Always check the specification for your job and the supplier&rsquo;s own advice for the product you buy.</p>

      <h2>Start with what you need</h2>
      <p>
        Write down the product, the grade or size, the quantity and the unit it is sold in, the delivery address and the date you
        need it. A supplier can only quote accurately if you give the same details to each one. If you are unsure of the quantity,
        ask the supplier how they work it out for your area and depth.
      </p>

      <h2>Find suppliers that deliver to you</h2>
      <p>
        Search the <Link href="/suppliers">supplier directory by postcode</Link>, or go straight to the product you need:
      </p>
      <ul>
        <li><Link href="/suppliers/type/topsoil-and-aggregates">Topsoil, mulch and aggregates</Link> for soil, sub-base stone and surfacing material.</li>
        <li><Link href="/suppliers/type/turf-and-grass-seed">Turf and grass seed</Link>.</li>
        <li><Link href="/suppliers/type/trees-shrubs-and-plants">Trees, hedging and plants</Link>.</li>
        <li><Link href="/suppliers/type/paving-and-stone">Paving, kerbs and stone</Link>.</li>
        <li><Link href="/suppliers/type/fencing-and-gates">Fencing and gates</Link>.</li>
        <li><Link href="/suppliers/type/drainage-and-tree-pits">Drainage and tree pit products</Link>.</li>
        <li><Link href="/suppliers/type/builders-and-landscape-merchants">Builders and landscape merchants</Link> for mixed orders.</li>
        <li><Link href="/suppliers/type/compost-and-growing-media">Compost and growing media</Link>.</li>
      </ul>

      <h2>What to ask every supplier</h2>
      <ul>
        <li><strong>Delivery.</strong> Do you deliver to my postcode, what is the charge, and what vehicle will arrive? Will it fit the access?</li>
        <li><strong>Stock and lead time.</strong> Is it in stock, or made or grown to order? How long until it arrives?</li>
        <li><strong>Quantity and unit.</strong> Is it priced by the tonne, cubic metre, bulk bag, pallet or square metre, and is there a minimum order?</li>
        <li><strong>Grade and source.</strong> What exactly am I getting, and can I see a sample or a specification sheet?</li>
        <li><strong>Consistency.</strong> Will a repeat order match the first, in colour, grading or size?</li>
        <li><strong>Quote validity.</strong> How long does the price hold?</li>
        <li><strong>Returns and problems.</strong> What happens if the load is wrong, short or damaged?</li>
      </ul>

      <h2>Compare quotes like for like</h2>
      <p>
        Put the quotes side by side and compare the total cost delivered, not just the headline price per unit. Delivery, pallet
        or bulk bag charges and minimum orders can change which supplier is cheapest. If one quote looks very different from the
        others, check that it is for the same product and quantity.
      </p>

      <h2>An example: choosing a topsoil supplier</h2>
      <p>
        Say a landscaping business needs topsoil for a planting bed and a lawn at a customer&rsquo;s house. It writes down the
        product (screened topsoil), the quantity and unit, the delivery postcode and the date, then sends the same request to three
        suppliers from the <Link href="/suppliers/type/topsoil-and-aggregates">topsoil and aggregates list</Link>.
      </p>
      <ol>
        <li>One supplier does not deliver that far, so it drops out at once.</li>
        <li>The other two quote. One price looks lower, but it leaves out delivery and is for bulk bags, not a loose load. Asked again for the same terms, the two are much closer.</li>
        <li>The business asks both for a sample and for the grade and source of the soil, and picks the one whose sample suits the planting.</li>
        <li>It confirms the delivery day and the vehicle in writing, and checks the load against the order when it arrives.</li>
      </ol>
      <p>
        The example is only an illustration of the method. The same steps work for turf, paving, fencing or plants.
      </p>

      <h2>On the day of delivery</h2>
      <ul>
        <li>Check the product, quantity and grade against your order before the vehicle leaves.</li>
        <li>Note any shortfall or damage on the delivery note and take photos.</li>
        <li>Make sure there is somewhere safe to tip or unload, and that someone is there to receive it.</li>
        <li>Tell the supplier straight away about any problem, and keep the delivery note.</li>
      </ul>

      <h2>Selling to landscapers?</h2>
      <p>
        If you supply the landscaping trade, see <Link href="/suppliers/join">supplier plans</Link> to be listed in the directory.
      </p>

      <h2>Need someone to install it?</h2>
      <p>
        Read about <Link href="/trades/landscaper">landscapers</Link> and <Link href="/trades/hard-landscaping">hard landscapers</Link>,
        then see <Link href="/guides/choosing-a-landscaping-subcontractor">how to find and check a landscaping subcontractor</Link>.
      </p>

      <FaqList faqs={FAQS} />

      <div className="next">
        <Link href="/suppliers" className="sq" style={{ background: 'var(--forest)' }}>supplier directory</Link>
        <Link href="/search" className="sq sq-rust">find a checked trade</Link>
      </div>
      <GroupInvite />
    </article>
  );
}
