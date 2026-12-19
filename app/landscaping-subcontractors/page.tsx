import SeoLanding from '../SeoLanding';
import { TRADES } from '@/lib/config';
import { TRADE_INFO } from '@/lib/tradeInfo';
import { tradePluralCap } from '@/lib/seo';

export const metadata = {
  title: 'Landscaping subcontractor directory UK | TLGB',
  description: 'Find landscaping and external works subcontractors across the UK. Listings show whether insurance and accreditations have been checked. Free to search.',
  alternates: { canonical: '/landscaping-subcontractors' },
};

const FAQS = [
  { q: 'How do I find a landscaping subcontractor?', a: 'Search The Little Green Book by trade and area. Each listing shows whether the business has been checked, and you can contact the ones that fit your job. Searching is free.' },
  { q: 'How are landscaping subcontractors checked?', a: 'Every business is checked by hand before it goes live. Limited companies are looked up on Companies House, sole traders upload a letterhead, and we check public liability insurance and any accreditations they list, such as CHAS, SMAS, Constructionline and BALI.' },
  { q: 'Can I post a package of work for subcontractors to price?', a: 'Yes. Main contractors and housebuilders can open a free account and post a package. Verified members can see the full job and reply to you.' },
  { q: 'I am a subcontractor. How do I get listed?', a: 'Apply on the join page. Listing is free, and verified membership adds leads, contractor jobs and tools for compliance, PQQs and estimates.' },
];

export default function Page() {
  const trades = TRADES.filter((t) => TRADE_INFO[t.slug]);
  return (
    <SeoLanding
      h1="Landscaping subcontractor directory"
      lead="The Little Green Book is a directory of landscaping and external works subcontractors, with every business checked by hand before it is listed."
      sections={[
        {
          h: 'Find a subcontractor',
          p: ['Search by trade and area to see who works near your site. Each listing shows whether insurance and accreditations have been checked, so you know what you are getting before you pick up the phone.'],
          list: [{ href: '/find', text: 'Search by trade and area' }, { href: '/trades', text: 'What each trade does and what to check' }],
        },
        {
          h: 'Trades covered',
          list: trades.map((t) => ({ href: `/trades/${t.slug}`, text: tradePluralCap(t.slug) })),
        },
        {
          h: 'What we check before a business goes live',
          list: [
            { text: 'Limited companies are looked up on Companies House' },
            { text: 'Sole traders provide a letterhead with their business name and address' },
            { text: 'Public liability insurance, and employers liability where they have staff' },
            { text: 'Accreditations such as CHAS, SMAS, Constructionline and BALI, with their certificates' },
          ],
        },
        {
          h: 'For main contractors and housebuilders',
          p: ['Open a free contractor account to find and check subcontractors, and post packages of work for them to price.'],
          list: [{ href: '/contractors/join', text: 'Open a free contractor account' }, { href: '/jobs', text: 'See the packages main contractors have posted' }, { href: '/guides/choosing-a-landscaping-subcontractor', text: 'How to find and check a subcontractor' }],
        },
        {
          h: 'For subcontractors',
          p: ['Get listed so contractors can find you, and use the member tools to win more work.'],
          list: [{ href: '/join', text: 'List your business' }, { href: '/tenders', text: 'Landscaping tenders for subcontractors' }, { href: '/supply-chains', text: 'Supply chain finder' }],
        },
      ]}
      faqs={FAQS}
      cta={[{ label: 'Search subcontractors', href: '/find' }, { label: 'List your business', href: '/join' }]}
    />
  );
}
