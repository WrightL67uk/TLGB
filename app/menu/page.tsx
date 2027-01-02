import { db } from '@/lib/supabase';
import { getMembership } from '@/lib/membership';
import { TEMPLATES } from '@/lib/templates';
import { HOW_TOS } from '@/lib/howTo';
import HubGrid from './HubGrid';
import type { MenuSection } from './MenuList';
import './hub.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Everything on TLGB | The Little Green Book',
  description: 'Every page, tool, guide, template and download on The Little Green Book in one place.',
};

export default async function HubPage() {
  const m = await getMembership();

  // With one listing, member links go straight to it; otherwise via the listing picker
  let myId: string | null = null;
  if (m.loggedIn) {
    const { data } = await db().from('businesses').select('id').eq('email', m.email!).neq('status', 'draft');
    if (data?.length === 1) myId = data[0].id as string;
  }
  const mine = (path: string, fallback: string) => (myId ? `/account/${myId}${path}` : fallback);
  const memberTag = m.paid ? undefined : 'Members';

  // Set-up checklist for a trade with one listing: what is done and what is left
  type Step = { label: string; href: string; done: boolean };
  let steps: Step[] = [];
  if (myId) {
    const [{ data: b }, { data: al, error: alErr }, { count: photos }, { count: docs }, { count: used, error: usedErr }] = await Promise.all([
      db().from('businesses').select('pl_expiry, accreditations').eq('id', myId).maybeSingle(),
      db().from('businesses').select('lead_alerts').eq('id', myId).maybeSingle(),
      db().from('business_photos').select('id', { count: 'exact', head: true }).eq('business_id', myId),
      db().from('compliance_docs').select('id', { count: 'exact', head: true }).eq('business_id', myId).is('archived_at', null),
      db().from('tool_usage').select('tool', { count: 'exact', head: true }).eq('business_id', myId),
    ]);
    steps = [
      { label: 'Add your public liability insurance', href: `/account/${myId}/details`, done: !!b?.pl_expiry },
      { label: 'Add your accreditations', href: `/account/${myId}/details`, done: (b?.accreditations?.length ?? 0) > 0 },
      { label: 'Add photos of your work', href: `/account/${myId}`, done: (photos ?? 0) > 0 },
      { label: 'Upload a certificate to your compliance pack', href: `/account/${myId}/compliance`, done: (docs ?? 0) > 0 },
      ...(m.paid && !alErr ? [{ label: 'Switch on email alerts for new public tenders', href: '/leads', done: !!al?.lead_alerts }] : []),
      ...(!usedErr ? [{ label: 'Try a tool, such as the PQQ answer bank', href: `/account/${myId}/pqq`, done: (used ?? 0) > 0 }] : []),
    ];
  }

  const sections: MenuSection[] = [
    {
      title: 'Find trades and suppliers',
      items: [
        { label: 'Browse trades by area', href: '/find', note: 'Landscapers, groundworkers, tree surgeons and more, by trade and postcode area.', k: 'find browse area location town county trade directory' },
        { label: 'Advice on hiring a trade', href: '/advice', note: 'How to check a trade is genuine, red flags, quotes and insurance.', k: 'advice guide rogue trader red flags quote insurance' },
        { label: 'Find a trade', href: '/search', note: 'Search checked landscaping and external works trades by trade and postcode.' },
        { label: 'Suppliers', href: '/suppliers', note: 'Soil, turf, trees, fencing, paving, plant hire and merchants near your job.' },
        { label: 'Add a supplier', href: '/suppliers/add', note: 'Suggest a supplier for the directory.' },
        { label: 'What we check', href: '/#checks', note: 'The checks every business passes before it is listed.' },
      ],
    },
    {
      title: 'Find work',
      items: [
        { label: 'Tenders', href: '/tenders', note: 'Public Tenders and TLGB Tenders in one place, and the difference between them.', k: 'tenders work opportunities leads jobs' },
        { label: 'Public Tenders', href: '/leads', note: 'Public contracts and planning leads for landscaping and external works.', k: 'tenders work opportunities contracts finder planning', tag: memberTag ? 'Full feed for members' : undefined },
        { label: 'TLGB Tenders', href: '/jobs', note: 'Packages posted direct by main contractors and housebuilders. Matching jobs are emailed to members.', k: 'contractor packages tenders price invite', tag: memberTag },
        { label: 'Supply chain finder', href: '/supply-chains', note: 'Where to register with main contractors, housebuilders, portals and frameworks.' },
        { label: 'Help Hub', href: '/help-hub', note: 'Need a hand on a job, or have spare capacity? Ask other trades.' },
        { label: 'Post on the Help Hub', href: '/help-hub/new', note: 'Ask for labour, a subcontractor, a machine or cover.', tag: memberTag },
      ],
    },
    {
      title: 'Staff and job seekers',
      intro: 'Free profiles for people looking for landscaping and external works jobs.',
      items: [
        { label: 'Recruitment', href: '/recruitment', note: 'Search job seekers by skill, role, cards and distance. Members and checked contractors see names and contact details.', k: 'staff labour recruit hire workers operatives employees job seekers cv candidates', tag: memberTag ? 'Contact details for members' : undefined },
        { label: 'Post a job seeker profile', href: '/looking-for-work', note: 'Free for anyone looking for landscaping, grounds maintenance or groundworks jobs.', k: 'job seeker cv looking for work employment jobs free profile' },
        { label: 'My job seeker profile', href: '/seeker', note: 'Edit, pause, renew or delete your profile.', k: 'job seeker profile edit' },
      ],
    },
    {
      title: 'Guides and help',
      items: [
        { label: 'Contact us', href: '/contact', note: 'Job seekers, trades, suppliers, agencies and contractors: send us a message and we reply within two working days.', k: 'contact email message enquiry support help get in touch' },
        { label: 'The retention ban', href: '/guides/retention-ban', note: 'Where the Commercial Payments Bill has got to, when the ban could start, and what to do now.', k: 'retention ban commercial payments bill retentions bond defects 60 day payment terms law change' },
        { label: 'CIS for landscapers and groundworkers', href: '/guides/cis-for-landscapers-and-groundworkers', note: 'The 20% and 30% deductions, what they come off and how to get money back.', k: 'cis construction industry scheme deduction subcontractor tax gross payment status 20% 30% statement' },
        { label: 'Self assessment for landscapers and groundworkers', href: '/guides/self-assessment-for-landscapers-and-groundworkers', note: 'The 31 January deadline, what to gather and what to do if you are late.', k: 'self assessment tax return 31 january deadline sole trader self employed hmrc records payments on account' },
        { label: 'Starting out self-employed', href: '/guides/starting-out-self-employed-landscaper', note: 'A checklist for going self-employed in landscaping or groundworks.', k: 'starting out self employed sole trader start business landscaper groundworker new subcontractor checklist hmrc cis insurance' },
        { label: 'All guides', href: '/guides', note: 'Every how-to and know-how guide in one list.' },
        { label: 'Magazine', href: '/magazine', note: 'TLGB In Focus, our free monthly magazine. Read the latest issue or sign up.', k: 'newsletter magazine in focus monthly issue news subscribe' },
        ...HOW_TOS.map((h) => ({ label: `How to: ${h.title}`, href: `/guides/${h.slug}`, note: h.summary, k: 'how to guide help instructions' })),
        { label: 'Finding leads worth chasing', href: '/guides/finding-leads', note: 'Which leads turn into work and how to work each type.' },
        { label: 'Winning tenders and PQQs', href: '/guides/winning-tenders', note: 'Prequalification, pricing to win and getting on approved lists.', k: 'pqq tender bid' },
        { label: 'Accreditation help', href: '/accreditation-help', note: 'Help with Constructionline, CHAS and SSIP applications.', k: 'smas safecontractor accreditation gold silver' },
      ],
    },
    {
      title: 'Toolkit',
      items: [
        { label: 'Toolkit', href: '/toolkit', note: 'Every tool, finder and template in one list.' },
        { label: 'Day rate calculator', href: '/tools/day-rate', note: 'What to charge a day, from your own pay, costs and working days. Free.', k: 'day rate price pricing charge subcontractor cis hourly' },
        { label: 'Payment dates calculator', href: '/tools/payment-dates', note: 'Due date, payment notice, pay less notice and final date under the Construction Act. Free.', k: 'payment notice pay less final date scheme construction act late payment interest suspend' },
      ],
    },
    {
      title: 'Member tools',
      items: [
        { label: 'My listing', href: m.loggedIn ? mine('', '/account') : '/login?next=/account', note: 'Edit your details, insurance, accreditations, photos and membership.', k: 'account profile certificate expiry renew payment billing subscription logo', tag: m.loggedIn ? undefined : 'Log in' },
        { label: 'Compliance pack', href: m.loggedIn ? mine('/compliance', '/account/compliance') : '/login?next=/account/compliance', note: 'Insurance, accreditations, RAMS and policies in one place, with share links for contractors.', k: 'documents certificates upload share link chas smas constructionline ssip method statement risk assessment policy expiry', tag: memberTag },
        { label: 'PQQ answer bank', href: m.loggedIn ? mine('/pqq', '/account/pqq') : '/login?next=/account/pqq', note: 'Save answers to the questions every PQQ and supplier portal asks, then copy them in.', k: 'prequalification questionnaire tender portal answers turnover accident figures sq selection', tag: memberTag },
        { label: 'Team and training', href: m.loggedIn ? mine('/team', '/account/team') : '/login?next=/account/team', note: 'Every card and ticket your team holds, with expiry reminders and a training matrix you can download.', k: 'cscs liss cpcs npors pa1 pa6 first aid sssts smsts training matrix cards tickets qualifications operatives staff expiry', tag: memberTag },
        { label: 'Your free website', href: m.loggedIn ? mine('/website', '/account/website') : '/login?next=/account/website', note: 'A three-page website at yourname.tlgb.co.uk, written from your listing, with an enquiry form.', k: 'website site web page domain subdomain online presence enquiries', tag: memberTag },
        { label: 'Estimates', href: m.loggedIn ? mine('/quotes', '/account/quotes') : '/login?next=/account/quotes', note: 'Send one plant or materials list to several suppliers and compare their prices side by side.', k: 'quote quotes price prices plants trees hedging topsoil turf materials suppliers nursery compare order buy rfq', tag: memberTag },
        { label: 'Payment tracker', href: m.loggedIn ? mine('/payments', '/account/payments') : '/login?next=/account/payments', note: 'Every application, deadline and retention, with alerts and ready-made notices.', k: 'payment notice pay less final date retention suspend interest late payment construction act application valuation', tag: memberTag },
        { label: 'Sign documents', href: m.loggedIn ? '/sign' : '/login?next=/sign', note: 'Upload your own contract as a PDF, and everyone signs from an emailed link. You all get the signed copy with a certificate.', k: 'esign electronic signature docusign contract agreement sign pdf', tag: m.loggedIn ? undefined : 'Log in' },
        { label: 'Your website badge', href: m.loggedIn ? mine('/badge', '/account') : '/login?next=/account', note: 'Paste a TLGB badge onto your own website or email signature. It links to your listing and helps people find you on Google.', k: 'badge backlink logo verified website embed signature' },
        { label: 'Project references', href: m.loggedIn ? `${mine('/pqq', '/account/pqq')}#sec-projects` : '/login?next=/account/pqq', note: 'Your library of past jobs and client references for tenders.', k: 'case studies experience similar contracts referees', tag: memberTag },
      ],
    },
    {
      title: 'Downloads',
      items: [
        { label: 'Training matrix (Word)', href: myId ? `/api/team/matrix?b=${myId}` : (m.loggedIn ? '/account' : '/login?next=/account'), note: 'Everyone on your team and the cards they hold, coloured by expiry.', k: 'training matrix download word cscs cards', tag: memberTag, download: !!myId && m.paid },
        { label: 'Company profile (Word)', href: myId ? `/api/pqq/export?b=${myId}` : (m.loggedIn ? '/account/pqq' : '/login?next=/account/pqq'), note: 'All your saved PQQ answers and project references as one Word document.', k: 'pqq export download word doc', tag: memberTag, download: !!myId },
        { label: 'Compliance pack documents', href: m.loggedIn ? mine('/compliance', '/account/compliance') : '/login?next=/account/compliance', note: 'Download any certificate or policy you have uploaded, or send a share link.', tag: memberTag },
      ],
    },
    {
      title: 'Templates (Word)',
      intro: 'Starter documents with your company name filled in. Have a competent person check them before you use them.',
      items: TEMPLATES.map((t) => ({ label: t.title, href: `/api/templates/${t.slug}`, note: t.note, tag: memberTag, download: m.paid, k: 'template word policy document download' + (t.slug.startsWith('rams') ? ' rams method statement risk assessment' : '') })),
    },
    {
      title: 'For main contractors',
      intro: 'Free accounts for main contractors, housebuilders and developers.',
      items: [
        { label: 'How it works for contractors', href: '/contractors', note: 'Shortlist checked trades, post packages and get replies with paperwork attached.', k: 'main contractor housebuilder developer free' },
        { label: 'Create a contractor account', href: '/contractors/join', note: 'Free. We check your company before you can post jobs.', k: 'sign up register' },
        { label: 'Contractor dashboard', href: '/contractor', note: 'Your shortlist, jobs, replies and team.', k: 'favourites shortlist post job replies team' },
        { label: 'Shortlist and paperwork alerts', href: '/contractor/shortlist', note: 'Saved trades, with an email when their insurance or accreditations are about to expire, lapse or are renewed.', k: 'favourites alerts insurance expiry accreditation lapsed renewed' },
        { label: 'Post a job', href: '/contractor/jobs/new', note: 'Send a package to every member who matches your trade, area and requirements.', k: 'package tender invite' },
      ],
    },
    {
      title: 'Legal and policies',
      items: [
        { label: 'Website terms', href: '/legal/terms', note: 'The rules for using this website.', k: 'terms and conditions' },
        { label: 'Member terms', href: '/legal/member-terms', note: 'Membership, payment, renewal, cancellation and refunds for listed trades.', k: 'subscription cancel refund payment' },
        { label: 'Contractor terms', href: '/legal/contractor-terms', note: 'Using the free contractor account and posting jobs.' },
        { label: 'Privacy notice', href: '/legal/privacy', note: 'What personal data we hold, why, who we share it with and your rights.', k: 'gdpr data protection personal information' },
        { label: 'Cookie policy', href: '/legal/cookies', note: 'The one cookie we use and why.', k: 'cookies' },
        { label: 'Acceptable use', href: '/legal/acceptable-use', note: 'What you must not do on the site.' },
        { label: 'Complaints', href: '/legal/complaints', note: 'How to raise a complaint and what happens next.', k: 'complain dispute' },
      ],
    },
    {
      title: 'Your account',
      items: m.loggedIn
        ? [
            { label: 'All my listings', href: '/account', note: 'Pick a listing if you have more than one.' },
            { label: 'List another business', href: '/join', note: 'Add a second business to the directory.' },
          ]
        : [
            { label: 'List your business', href: '/join', note: 'Apply to be listed. We check every business by hand.' },
            { label: 'Supplier plans', href: '/suppliers/join', note: 'Be found by contractors and matched to their estimate requests.', k: 'supplier sign up appear match' },
            { label: 'Log in', href: '/login', note: 'We email you a login link. No password needed.' },
          ],
    },
  ];
  return (
    <div className="hub-page">
      <HubGrid sections={sections} paid={m.paid} steps={steps} />
    </div>
  );
}
