import SeoLanding from '../SeoLanding';

export const metadata = {
  title: 'Groundworks subcontractor work and tenders UK | The Little Green Book',
  description: 'Find groundworks subcontractors, or find groundworks work: public tenders, packages from main contractors and supply chains to join. Every business is checked by hand.',
  alternates: { canonical: '/groundworks-subcontractors' },
};

const FAQS = [
  { q: 'Where can groundworks subcontractors find work?', a: 'The Little Green Book gathers public tenders every morning, shows packages that main contractors post directly, and lists where to register with main contractors and housebuilders to get onto their approved supplier lists.' },
  { q: 'What do main contractors ask groundworks subcontractors for?', a: 'Usually public liability insurance, health and safety accreditation such as CHAS, SMAS or Constructionline, and relevant cards and tickets. For groundworks that often means CPCS or NPORS plant operator cards, NRSWA for street works and SMSTS or SSSTS for site management.' },
  { q: 'How do I find a groundworks subcontractor?', a: 'Search by trade and area. Each listing shows whether the business has been checked, and the page for the trade explains what to ask for before you appoint one.' },
  { q: 'Is it free to list a groundworks business?', a: 'Listing is free. Verified membership adds leads, contractor jobs and tools for compliance, PQQs and estimates.' },
];

export default function Page() {
  return (
    <SeoLanding
      h1="Groundworks subcontractor work"
      lead="Whether you are a groundworks subcontractor looking for work or a contractor looking for a groundworks sub, this is where to start."
      sections={[
        {
          h: 'Finding groundworks work',
          p: ['Work for groundworks subcontractors comes from three places, and The Little Green Book covers each of them.'],
          list: [
            { href: '/tenders', text: 'Public tenders, gathered every morning' },
            { href: '/jobs', text: 'Packages posted directly by main contractors and housebuilders' },
            { href: '/supply-chains', text: 'Where to register to get on main contractor supply chains' },
          ],
        },
        {
          h: 'What to have ready',
          p: ['Most contractors ask for the same things before they will invite you to price. Having them in one place saves time on every PQQ.'],
          list: [
            { text: 'Public liability and employers liability insurance certificates' },
            { text: 'CHAS, SMAS or Constructionline accreditation' },
            { text: 'Plant operator cards such as CPCS or NPORS, and NRSWA for street works where it applies' },
            { href: '/guides/what-a-pqq-asks-for', text: 'A guide to what a PQQ asks for' },
          ],
        },
        {
          h: 'Finding a groundworks subcontractor',
          p: ['Search by area to see who works near your site. Every business is checked by hand before it is listed.'],
          list: [{ href: '/trades/groundworks', text: 'What groundworkers do and what to check' }, { href: '/find', text: 'Search by trade and area' }, { href: '/contractors/join', text: 'Open a free contractor account to post a package' }],
        },
      ]}
      faqs={FAQS}
      cta={[{ label: 'See tenders', href: '/tenders' }, { label: 'List your business', href: '/join' }]}
    />
  );
}
