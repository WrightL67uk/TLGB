import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { TRADES, tradeLabel, siteUrl } from '@/lib/config';
import { TRADE_INFO } from '@/lib/tradeInfo';
import { tradePlural, tradePluralCap, publicListings } from '@/lib/seo';
import { tradeFaqs } from '@/lib/faqs';
import FaqList from '@/app/FaqList';
import GroupInvite from '@/app/GroupInvite';
import { pageTitle, pageDescription, tradeShort } from '@/lib/seoText';

// Picks up new listings for the link to the area pages
export const revalidate = 3600;
export const dynamicParams = false;

/** Supplier directory pages that matter to a trade. */
const SUPPLIES: Record<string, [string, string][]> = {
  landscaper: [['topsoil-and-aggregates', 'Topsoil and aggregate suppliers'], ['turf-and-grass-seed', 'Turf and grass seed suppliers'], ['paving-and-stone', 'Paving and stone suppliers']],
  'landscape-designer': [['trees-shrubs-and-plants', 'Tree and plant suppliers'], ['paving-and-stone', 'Paving and stone suppliers']],
  turfing: [['turf-and-grass-seed', 'Turf and grass seed suppliers'], ['topsoil-and-aggregates', 'Topsoil suppliers']],
  'hard-landscaping': [['paving-and-stone', 'Paving and stone suppliers'], ['builders-and-landscape-merchants', 'Builders and landscape merchants']],
  fencing: [['fencing-and-gates', 'Fencing and gate suppliers']],
  drainage: [['drainage-and-tree-pits', 'Drainage product suppliers']],
  arborist: [['trees-shrubs-and-plants', 'Tree and plant suppliers']],
  'grounds-maintenance': [['turf-and-grass-seed', 'Turf and grass seed suppliers'], ['compost-and-growing-media', 'Compost and growing media suppliers']],
  gardener: [['compost-and-growing-media', 'Compost and growing media suppliers']],
  groundworks: [['topsoil-and-aggregates', 'Aggregate suppliers'], ['drainage-and-tree-pits', 'Drainage product suppliers']],
};
export const generateStaticParams = () => TRADES.filter((t) => TRADE_INFO[t.slug]).map((t) => ({ slug: t.slug }));

/** Pages Google already shows for insurance searches get wording that says so. Each title is 60 characters or fewer and each description 160 or fewer. */
const INSURANCE_TITLE: Record<string, string> = {
  landscaper: 'What does a landscaper do? Jobs and what to check | TLGB',
  'landscape-architect': 'Landscape architects: insurance and what to check | TLGB',
  'landscape-designer': 'Landscape design help: garden designers and insurance | TLGB',
  ecology: 'Ecological and biodiversity consultants | TLGB',
  consultancy: 'Horticultural and landscape consultants | TLGB',
  'pest-control': 'Pest controllers: how to choose one and what to check | TLGB',
};
const INSURANCE_DESC: Record<string, string> = {
  landscaper: 'What does a landscaper do? The jobs they take on, how they differ from gardeners and designers, which checks and insurance to ask about before you hire one.',
  'landscape-architect': 'Landscape architect insurance explained: professional indemnity and public liability, what clients ask to see, and what else to check before you appoint.',
  'landscape-designer': 'Landscape design help: what a garden designer produces, how to brief one, when you need a landscape architect, and which insurance to check.',
  ecology: 'Ecological and biodiversity consultants: what they survey, what to check and which insurance to ask about before you appoint an ecologist.',
  consultancy: 'Horticultural, garden and landscape consultants: what they advise on, what to check, which insurance to ask about and how to brief one before you appoint.',
  'pest-control': 'How to choose a pest controller for rats, mice, moles and rabbits: qualifications to ask for, what a written treatment plan covers, and questions to ask first.',
};

/** Extra questions for the landscaper page, which Google shows for "what does a landscaper do" searches. */
const LANDSCAPER_FAQS = [
  { q: 'What do landscapers do day to day?', a: 'It depends on the job. A landscaper might prepare ground, lay turf or topsoil, plant beds, build paths, patios and walls, put up fencing and sort out drainage. Some work mainly on gardens and others on commercial sites, so ask whether they have done work like yours.' },
  { q: 'What is the difference between a landscaper and a gardener?', a: 'A landscaper builds or changes a space, for example paving, turfing, fencing and new planting. A gardener looks after a space that already exists, such as mowing, pruning and weeding. Some businesses do both, so say which you need.' },
  { q: 'Do landscapers design the garden as well?', a: 'Some do, but many build to a plan from a garden designer or landscape architect. If you want a design first, ask whether the landscaper offers one or whether you need a separate designer.' },
];

/** Extra questions for the consultancy page, which Google shows for horticultural and garden consulting searches. */
const CONSULTANCY_FAQS = [
  { q: 'What does a horticultural consultant do?', a: 'A horticultural consultant gives independent advice on plants, soils, planting schemes, turf, trees and the upkeep of grounds. Some write maintenance specifications or report on problems such as failing planting. Others advise growers and nurseries.' },
  { q: 'When should I use a garden or grounds consultant?', a: 'Consider one when you need advice that is independent of whoever will do the work, for example before tendering a grounds maintenance contract, when planting keeps failing, or when you want an audit of an existing contractor.' },
  { q: 'How do I brief a consultant?', a: 'Say what the site is, what the problem or decision is, what you need at the end (a report, a specification, a site visit) and by when. Send photographs, plans and any earlier reports.' },
  { q: 'Does The Little Green Book list greenhouse or plant protection consultants?', a: 'Listings depend on who has joined and been checked. Use the search to see consultants near you, and ask each one whether they cover your type of site before you book a visit.' },
];

/** Extra questions for the ecology page, which Google shows for ecological and biodiversity consultant searches. */
const ECOLOGY_FAQS = [
  { q: 'What does an ecological consultant do?', a: 'An ecological consultant surveys a site for habitats and protected species, writes a report that a planning authority can rely on, and advises on how to avoid, reduce or make up for harm to wildlife.' },
  { q: 'When do I need a biodiversity consultant?', a: 'Often when a development needs planning permission, because the council may ask for an ecological appraisal or a biodiversity net gain assessment. Ask the planning authority what it needs, then ask the consultant whether they have written that kind of report before.' },
  { q: 'How do I choose an ecological consultant?', a: 'Ask whether they belong to a professional body such as CIEEM, whether they hold the licences needed for any protected species on your site, and whether their surveys fall in the right season. Ask to see a sample report and their insurance certificate.' },
];

/** Extra questions for the pest control page, which Google shows for "pest controller" searches. */
const PEST_FAQS = [
  { q: 'How do I choose a pest controller?', a: 'Ask which qualification they hold and whether they belong to a trade body, ask for the certificate, and ask for the treatment plan in writing. Check that they carry public liability insurance and that the treatment suits your site, including any children, pets or wildlife nearby.' },
  { q: 'What should a pest controller tell me before they start?', a: 'They should say what pest they have found, what treatment they propose, whether it is safe around people, pets and wildlife, how many visits to expect and what you need to do, for example storing food or clearing waste.' },
  { q: 'Can a pest controller help with moles and rabbits as well as rats?', a: 'Many do rodent work, and some also deal with moles, rabbits and insects. Not every pest controller covers every pest, so say what you have found when you ask for a quote.' },
];

/** Extra questions for the garden designer page, which Google shows for "landscape design help". */
const DESIGN_HELP_FAQS = [
  { q: 'Do I need a garden designer or a landscaper?', a: 'A garden designer plans the space: the layout, the planting and the notes a builder works from. A landscaper builds it. Some designers also manage the build, so ask whether design only or design and build is on offer.' },
  { q: 'How do I brief a garden designer?', a: 'Say how you use the space, what you want to keep, your budget range and your timescale. Mention shade, soil and which way the garden faces if you know. Photographs and a rough sketch help.' },
  { q: 'When do I need a landscape architect instead?', a: 'Larger schemes, planning application landscape drawings and tender packages are usually landscape architect work. For a home garden or a small commercial site a garden designer is the usual choice.' },
];

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const info = TRADE_INFO[slug];
  if (!info) return { title: 'Not found | The Little Green Book', robots: { index: false } };
  const full = tradePluralCap(slug);
  return {
    title: INSURANCE_TITLE[slug] ?? pageTitle(`${full}: what they do and what to check`, `${full}: what to check`, `${tradeShort(slug, full)}: what to check`),
    description: INSURANCE_DESC[slug] ?? pageDescription(info.does, 'What to ask for, which accreditations matter, and how to find a vetted one.', 'What to check before you hire.'),
    alternates: { canonical: `/trades/${slug}` },
  };
}

export default async function TradeInfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const info = TRADE_INFO[slug];
  if (!info) notFound();
  const plural = tradePlural(slug);
  const base = siteUrl();
  const listed = await publicListings().then((all) => all.some((l) => l.trades.includes(slug))).catch(() => false);
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trades', item: `${base}/trades` },
      { '@type': 'ListItem', position: 2, name: tradeLabel(slug), item: `${base}/trades/${slug}` },
    ],
  };
  const faqs = [
    { q: `What does a ${tradeLabel(slug).toLowerCase()} do?`, a: info.does },
    { q: `What should I check before hiring ${plural}?`, a: `${info.checks.join('; ')}. Ask for the certificate rather than trusting a logo.` },
    { q: 'What should I ask before they start?', a: info.ask },
    ...tradeFaqs(slug).filter((f) => !f.q.toLowerCase().startsWith('what does')),
    ...(slug === 'landscape-designer' ? DESIGN_HELP_FAQS : []),
    ...(slug === 'consultancy' ? CONSULTANCY_FAQS : []),
    ...(slug === 'landscaper' ? LANDSCAPER_FAQS : []),
    ...(slug === 'pest-control' ? PEST_FAQS : []),
    ...(slug === 'ecology' ? ECOLOGY_FAQS : []),
  ];
  return (
    <div className="narrow">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} />
      <p><Link href="/trades">&larr; All trades</Link></p>
      <h1>{tradePluralCap(slug)}</h1>
      <p className="lead">{info.does}</p>

      <h2>Typical work</h2>
      <ul>{info.jobs.map((j) => <li key={j}>{j}</li>)}</ul>

      <h2>What to check before you appoint</h2>
      <ul>{info.checks.map((c) => <li key={c}>{c}</li>)}</ul>
      <p><strong>One question to ask:</strong> {info.ask}</p>

      {slug === 'landscape-designer' && (
        <>
          <h2>Landscape design help: what to expect</h2>
          <p>A garden or landscape designer works out how a space should be laid out and planted before anyone builds it. The usual result is a layout plan, a planting plan and notes for whoever does the work.</p>
          <p>To get the most from a designer, tell them how you use the space, what you want to keep, your budget range and your timescale. Photographs, and any detail you know about shade, soil and which way the garden faces, save time at the first visit.</p>
          <p>Some designers work on design only and others also manage the build, so ask which is on offer. For larger schemes, planning application drawings or tender packages, you are more likely to need a <Link href="/trades/landscape-architect">landscape architect</Link>.</p>
        </>
      )}

      {slug === 'landscaper' && (
        <>
          <h2>What does a landscaper do?</h2>
          <p>A landscaper builds or changes outdoor space. That can mean preparing the ground, laying turf or topsoil, planting beds, building paths, patios and walls, putting up fencing and dealing with drainage. Some landscapers work mainly on home gardens and others on commercial sites, so ask whether they have done work like yours.</p>
          <p>A landscaper is not the same as a gardener, who looks after a space that already exists, or a designer, who plans it. For a plan before the build, see <Link href="/trades/landscape-designer">garden designers</Link> or <Link href="/trades/landscape-architect">landscape architects</Link>. For ongoing upkeep, see <Link href="/trades/grounds-maintenance">grounds maintenance</Link>.</p>
        </>
      )}

      {slug === 'consultancy' && (
        <>
          <h2>Horticultural and garden consulting: what a consultant advises on</h2>
          <p>Horticultural, garden and landscape consultants give independent advice on plants, soils, turf, trees and the upkeep of grounds. They are usually paid for their advice, not for doing the work, which is why independence matters.</p>
          <p>Typical requests include a written maintenance specification for a tender, a site visit to find out why planting is failing, an audit of an existing grounds contract, or advice on a plant collection or growing space. Tell the consultant what decision the advice must support and agree what you will receive at the end.</p>
          <p>If your question is about design drawings, see <Link href="/trades/landscape-architect">landscape architects</Link> or <Link href="/trades/landscape-designer">garden designers</Link>. For wildlife and planning surveys, see <Link href="/trades/ecology">ecologists</Link>.</p>
        </>
      )}

      {slug === 'pest-control' && (
        <>
          <h2>Choosing a pest controller: what to expect</h2>
          <p>A pest controller finds out what is causing the problem, decides on a treatment and, where it suits the job, advises on stopping it coming back. For rats and mice that often means proofing as well as treatment, because poison alone does not fix the way in.</p>
          <p>Before you book, say what you have seen and where, and whether the site is used by children, pets or the public. Ask what qualification the pest controller holds, whether they belong to a trade body, and for the treatment plan in writing. Keep any certificate they give you.</p>
          <p>Moles, rabbits and some other animals have their own rules and methods, so ask whether the pest controller covers them. For grounds and building sites, read the <Link href="/guides/pest-control">pest control guide for grounds and sites</Link>.</p>
        </>
      )}

      {slug === 'ecology' && (
        <>
          <h2>Ecological and biodiversity consultants: what they do</h2>
          <p>An ecological consultant looks at the habitats and wildlife on a site, writes up what is there and says what a project needs to do about it. Typical work is a preliminary ecological appraisal, surveys for protected species and a biodiversity net gain assessment. Biodiversity consultants and ecological consultants are usually the same people under different names.</p>
          <p>Surveys can only be done at certain times of year, so ask early. Say what the planning authority has asked for, and ask the consultant whether they have written that kind of report before. Check the professional body they belong to and whether any licences needed for protected species work are in place.</p>
          <p>If your project also needs tree or planting advice, see <Link href="/trades/arb-consultant">arboricultural consultants</Link> and <Link href="/trades/landscape-architect">landscape architects</Link>.</p>
        </>
      )}

      {info.insurance && (
        <>
          <h2>Insurance for {plural}</h2>
          {info.insurance.map((t) => <p key={t}>{t}</p>)}
          <p>For the full picture, read <Link href="/guides/landscaping-insurance">insurance for landscapers: what cover you need</Link>.</p>
        </>
      )}

      <h2>How The Little Green Book vets {plural}</h2>
      <p>Businesses marked <strong>Verified</strong> have had their company details, public liability insurance and accreditations checked by us before they were listed. The badge drops off if insurance runs out. Listings we have not checked say so on the page.</p>
      <p>Not sure what cover to ask for? Read <Link href="/guides/landscaping-insurance">insurance for landscapers: what cover you need</Link>.</p>
      <p>Hiring for a job? Read <Link href="/guides/choosing-a-landscaping-subcontractor">how to find and check a landscaping subcontractor</Link>.</p>
      {(slug === 'ecology' || slug === 'landscape-architect' || slug === 'landscaper' || slug === 'landscape-designer') && (
        <p>Working on a planning application? Read <Link href="/guides/biodiversity-net-gain">biodiversity net gain: a guide for landscapers</Link>.</p>
      )}
      {(slug === 'landscaper' || slug === 'hard-landscaping' || slug === 'groundworks' || slug === 'landscape-designer' || slug === 'grounds-maintenance') && (
        <p>Buying materials or plants? Read <Link href="/guides/choosing-a-landscaping-supplier">how to choose a landscaping supplier</Link>.</p>
      )}
      {(slug === 'landscaper' || slug === 'hard-landscaping' || slug === 'groundworks') && (
        <p>Laying a path or drive? Read <Link href="/guides/hoggin">hoggin: what it is and what to ask a supplier</Link>.</p>
      )}
      {(slug === 'pest-control' || slug === 'waste-muckaway' || slug === 'biohazard-cleaning' || slug === 'grounds-maintenance' || slug === 'groundworks') && (
        <p>Rats, moles or rabbits on site? Read <Link href="/guides/pest-control">pest control for grounds and building sites</Link>.</p>
      )}
      <p><Link href={`/search?trade=${slug}`} className="sq sq-rust">Find {plural} near you</Link></p>

      {listed && <p><Link href={`/find/${slug}`}>{tradePluralCap(slug)} listed by area</Link></p>}
      {SUPPLIES[slug] && (
        <p>Buying materials? See {SUPPLIES[slug].map(([to, name], i) => <span key={to}>{i > 0 && ', '}<Link href={`/suppliers/type/${to}`}>{name.toLowerCase()}</Link></span>)}.</p>
      )}

      <FaqList faqs={faqs} />
      <p><Link href="/advice">More advice on hiring a trade</Link> &middot; <Link href="/join">Are you a {tradeLabel(slug).toLowerCase()}? List your business</Link></p>
      <GroupInvite />
    </div>
  );
}
