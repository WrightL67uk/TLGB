import Link from 'next/link';
import './perennial.css';

// Private preview. Not linked from anywhere, not in the sitemap, and told to stay out of search engines.
export const metadata = {
  title: 'Perennial, the charity for people in horticulture | The Little Green Book',
  description: 'What Perennial does for people who work in landscaping and horticulture, and how to get involved.',
  robots: { index: false, follow: false, nocache: true },
};

const JOIN = '/p/PERENNIAL10';
const HELPLINE = '0800 093 8543';

const I = {
  phone: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>,
  user: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>,
  coin: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M14.8 9a3 3 0 0 0-2.8-1.5c-1.7 0-3 .9-3 2.3 0 3 6 1.5 6 4.4 0 1.4-1.3 2.3-3 2.3a3.3 3.3 0 0 1-3-1.6M12 6v1.5M12 16.5V18"/></svg>,
  heart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>,
  cap: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/></svg>,
  book: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17Z"/><path d="M4 21.5A2.5 2.5 0 0 0 6.5 24H20v-5"/></svg>,
};

const HELP = [
  { icon: I.phone, t: 'A free, confidential helpline', d: 'The first point of contact. People in horticulture call about health, housing, work, care and money, and the team talks through what could help, including longer term support.' },
  { icon: I.user, t: 'One-to-one casework', d: 'A network of caseworkers across the UK supports people and their families through life-changing events such as redundancy, serious illness, bereavement or relationship breakdown.' },
  { icon: I.coin, t: 'Money and debt advice', d: 'Free debt advice from a service regulated by the Financial Conduct Authority, plus practical help with money worries and planning for retirement.' },
  { icon: I.heart, t: 'Health and wellbeing', d: 'Support for physical and mental health, with information and guidance on issues that affect people working outdoors and in physical jobs.' },
  { icon: I.cap, t: 'Career and training help', d: 'A Career Hub, set up with Working Transitions, for people looking at a new role, retraining, or the next step in horticulture.' },
  { icon: I.book, t: 'Advice online, any time', d: 'Free information on topics such as ill health, caring for someone and bereavement, available online around the clock.' },
];

const GET_INVOLVED = [
  { t: 'Donate', d: 'One-off gifts, regular giving, gifts in memory and legacies. Gift Aid can add to what you give.', href: 'https://www.justgiving.com/charity/Perennial', l: 'Give on JustGiving' },
  { t: 'Fundraise', d: 'From a sponsored walk to a bake sale or a team challenge. Landscaping firms have walked hundreds of miles between them for Perennial.', href: 'https://perennial.org.uk/Corporate/corporate-fundraising', l: 'See fundraising ideas' },
  { t: 'Become a partner', d: 'Businesses of any size can become a Perennial Partner. Partners support the charity and get access to its tools and resources for their own people.', href: 'https://www.perennial.org.uk/support-us/become-a-partner/', l: 'Partner with Perennial' },
  { t: 'Speak up for them', d: 'Perennial has a speaker panel for people who can give talks, and attends trade shows around the UK where you can meet the team.', href: 'https://perennial.org.uk/', l: 'Visit perennial.org.uk' },
  { t: 'Visit a garden', d: 'Perennial looks after three gardens: Fullers Mill in Suffolk, The Laskett in Herefordshire and York Gate near Leeds. Visiting supports the charity.', href: 'https://perennial.org.uk/', l: 'Find the gardens' },
  { t: 'Use the support', d: 'The easiest way to help is to pass the helpline number to someone in your team who may need it. Free and confidential.', href: 'https://perennial.org.uk/ways-we-help/how-we-help/', l: 'How Perennial helps' },
];

const FAQ = [
  { q: 'Who can ask Perennial for help?', a: 'Anyone who works in, or has retired from, horticulture in the UK, and their family. That includes landscapers, arborists, groundworkers on landscape sites, nursery and garden centre staff, florists, groundskeepers and garden designers. Help is free and confidential.' },
  { q: 'Is Perennial only for gardeners?', a: 'No. The charity changed its name to Perennial in 2003 because its support covers every part of horticulture, not just gardening. People who work with plants, trees, flowers or grass can use it.' },
  { q: 'Is The Little Green Book part of Perennial?', a: 'No. We are an independent business. We admire what Perennial does and have agreed to give the charity a share of the fees from members who join through this page. This page is not run or checked by Perennial and does not speak for them.' },
  { q: 'Do I have to join The Little Green Book to get Perennial\u2019s help?', a: 'Not at all. Perennial\u2019s help is open to everyone in horticulture. Joining The Little Green Book is separate, and optional.' },
];

export default function PerennialPreview() {
  return (
    <div className="landing pn">
      <section className="band pn-hero">
        <div className="pn-hero-in">
          <div>
            <p className="eyebrow">The Little Green Book supports Perennial</p>
            <h1>The charity that looks after <em>the people who look after the outdoors</em></h1>
            <p className="lead">
              Perennial has helped people in horticulture and landscaping since 1839. It is free, confidential, and open to anyone who
              works in the industry or has retired from it, and to their families.
            </p>
            <div className="pn-actions">
              <a className="pn-btn pn-btn-pn" href="#involved">Get involved</a>
              <a className="pn-btn pn-btn-line" href="#help">What Perennial does</a>
            </div>
          </div>
          <aside className="pn-help" aria-label="Need help now">
            <h2>Need to talk to someone?</h2>
            <p>Perennial&apos;s helpline is free and confidential. Opening times can change, so check their website if you get no answer.</p>
            <a className="pn-phone" href="tel:08000938543">{HELPLINE}</a>
            <p className="small">Or use the contact form and the team will get back to you.</p>
            <a className="pn-btn" href="https://perennial.org.uk/contact-form" target="_blank" rel="noopener">Contact Perennial</a>
          </aside>
        </div>
      </section>

      <div className="band pn-strip">
        <p><strong>Our link with Perennial.</strong> The Little Green Book is an independent business. We give Perennial a share of what each business pays us when it joins through this page, and we say so here so you know exactly how it works.</p>
      </div>

      <section className="band pn-sec pn-sand">
        <div className="pn-wrap">
          <p className="eyebrow" style={{ color: 'var(--green)' }}>Perennial in numbers</p>
          <h2>An industry charity with a long memory</h2>
          <p className="intro">Founded in 1839, Perennial is the only UK charity dedicated to everyone working in horticulture. About 800,000 people work in the industry today.</p>
          <div className="pn-stats">
            <div className="pn-stat"><b>1839</b><span>the year it was founded, as the Gardeners&apos; Benevolent Institution</span></div>
            <div className="pn-stat"><b>800,000</b><span>people working in horticulture that Perennial exists to support</span></div>
            <div className="pn-stat"><b>2,445</b><span>people and their families supported one to one in its latest impact report</span></div>
            <div className="pn-stat"><b>19,753</b><span>preventative activities and information programmes delivered in the same report</span></div>
          </div>
          <p className="pn-foot">Figures are from Perennial&apos;s own published material and may be updated by the charity.</p>
        </div>
      </section>

      <section className="band pn-sec pn-white" id="help">
        <div className="pn-wrap">
          <p className="eyebrow" style={{ color: 'var(--green)' }}>How Perennial helps</p>
          <h2>Practical support when work, money or health gets hard</h2>
          <p className="intro">Landscaping is physical, seasonal and often self-employed. Perennial helps with the things that can knock a person or a small business off course.</p>
          <ul className="pn-chips" aria-label="Who Perennial helps">
            {['Landscapers', 'Arborists', 'Groundskeepers', 'Nursery and garden centre staff', 'Garden designers', 'Florists', 'Self-employed and sole traders', 'Retired from horticulture', 'Partners and children'].map((c) => <li key={c}>{c}</li>)}
          </ul>
          <div className="pn-cards">
            {HELP.map((h) => (
              <div className="pn-card" key={h.t}>
                <span className="pn-ico">{h.icon}</span>
                <h3>{h.t}</h3>
                <p>{h.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band pn-sec pn-dark">
        <div className="pn-wrap pn-two">
          <div>
            <p className="eyebrow" style={{ color: '#ffd36b' }}>For landscaping firms</p>
            <h2>Why it matters to a business like yours</h2>
            <p className="intro">Your people are the business. When one of them is struggling, the whole team feels it. Perennial gives them somewhere to turn, and costs you nothing to point them there.</p>
            <ul className="pn-ticks">
              <li>Free for your staff, subcontractors and their families, whatever the size of your firm</li>
              <li>Confidential, so people can ask for help without it being discussed on site</li>
              <li>Useful for the self-employed, who often have no employer to lean on</li>
              <li>Partners also get access to Perennial&apos;s online tools and resources for their own teams</li>
            </ul>
          </div>
          <div>
            <p className="pn-quote">
              Perennial says its partnerships help businesses strengthen staff wellbeing, which supports retention, productivity and morale.
              <small>From Perennial&apos;s corporate partnership information</small>
            </p>
            <p style={{ marginTop: 18 }}><a className="pn-btn pn-btn-pn" href="https://www.perennial.org.uk/support-us/become-a-partner/" target="_blank" rel="noopener">See Perennial for employers</a></p>
          </div>
        </div>
      </section>

      <section className="band pn-sec pn-white">
        <div className="pn-wrap">
          <p className="eyebrow" style={{ color: 'var(--green)' }}>Their story</p>
          <h2>Looking after horticulture for nearly two centuries</h2>
          <p className="intro">It began with pensions for gardeners who could no longer work. It now supports every part of the industry.</p>
          <div className="pn-time">
            <div className="pn-t"><b>1839</b><span>Founded on 17 January as the Gardeners&apos; Benevolent Institution, to support gardeners and nurserymen in need.</span></div>
            <div className="pn-t"><b>2003</b><span>Renamed Perennial, as support widens to every sector of horticulture.</span></div>
            <div className="pn-t"><b>2004</b><span>Alan Titchmarsh becomes the charity&apos;s President.</span></div>
            <div className="pn-t"><b>2005</b><span>A central helpline opens, and a free debt advice service follows.</span></div>
            <div className="pn-t"><b>2023</b><span>A Career Hub launches, and Perennial appoints its first Ambassador to speak to the landscaping sector.</span></div>
          </div>
        </div>
      </section>

      <section className="band pn-sec pn-sand" id="involved">
        <div className="pn-wrap">
          <p className="eyebrow" style={{ color: 'var(--green)' }}>Get involved</p>
          <h2>Ways to support Perennial</h2>
          <p className="intro">You do not need a big budget. A few hours, a phone number passed on, or a team challenge all help.</p>

          <div className="pn-vol">
            <div className="pn-vol-l">
              <p className="eyebrow">Volunteer</p>
              <h3>Give your time</h3>
              <p>Volunteering can be a single event or regular support. Perennial lists several ways to help:</p>
              <ul>
                <li>Garden volunteering at its gardens</li>
                <li>Events teams, with free entry to some events</li>
                <li>Office or warehouse support, using your own skills</li>
                <li>Fundraising, from raffle tickets to organising events</li>
                <li>The speaker panel, giving garden talks</li>
              </ul>
              <a className="pn-btn pn-btn-dark" href="https://perennial.org.uk/volunteers-make-it-all-possible/" target="_blank" rel="noopener">Volunteer with Perennial</a>
            </div>
            <div className="pn-vol-r">
              <h3>How to start</h3>
              <ol className="pn-steps">
                <li><strong>Fill in the short form.</strong><br />Perennial has a registration of interest form that takes about three minutes.</li>
                <li><strong>They get in touch.</strong><br />The team will talk through what is available and what suits you.</li>
                <li><strong>Get stuck in.</strong><br />Volunteers are covered by Perennial&apos;s safeguarding policy.</li>
              </ol>
              <p className="small" style={{ opacity: .85 }}>Volunteer enquiries go to Perennial directly, on 01372 373962 or info@perennial.org.uk. The helpline above is for people who need support.</p>
            </div>
          </div>

          <div className="pn-cards" style={{ marginTop: 22 }}>
            {GET_INVOLVED.map((g) => (
              <div className="pn-card" key={g.t}>
                <h3>{g.t}</h3>
                <p>{g.d}</p>
                <a className="more" href={g.href} target="_blank" rel="noopener">{g.l} &rarr;</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band pn-split">
        <div className="pn-split-l">
          <p className="eyebrow" style={{ color: '#cfe8b0' }}>The Little Green Book x Perennial</p>
          <h2>List your business, and help the charity</h2>
          <p>The Little Green Book is a directory of landscaping and external works trades. Every business is checked by hand before it goes live, so main contractors know who they are dealing with.</p>
          <p>When you join through this page, we pass a share of what you pay to Perennial. Your price is the same as everyone else's.</p>
          <p style={{ marginTop: 20 }}><Link href={JOIN} className="pn-btn pn-btn-pn">List your business</Link></p>
        </div>
        <div className="pn-split-r">
          <h2>How it works</h2>
          <ol className="pn-steps" style={{ color: 'var(--pn-ink)' }}>
            <li><strong>Apply through this page.</strong><br />Use the button here so we know you came from Perennial supporters.</li>
            <li><strong>We check your business.</strong><br />Insurance, accreditations and Companies House, looked at by a person.</li>
            <li><strong>Perennial benefits.</strong><br />A share of what you pay us goes to the charity.</li>
          </ol>
          <p className="pn-fine">The Little Green Book is independent and is not run by, or part of, Perennial. This page does not speak for the charity.</p>
        </div>
      </section>

      <section className="band pn-sec pn-white">
        <div className="pn-wrap pn-faq" style={{ maxWidth: 820 }}>
          <h2>Questions</h2>
          {FAQ.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
          <p className="pn-src" style={{ marginTop: 24 }}>
            Information on this page comes from Perennial&apos;s own website and published material:{' '}
            <a href="https://perennial.org.uk/" target="_blank" rel="noopener">perennial.org.uk</a>,{' '}
            <a href="https://perennial.org.uk/about-us/our-impact/innovation-in-services/" target="_blank" rel="noopener">25 years of innovation in services</a>,{' '}
            <a href="https://www.perennial.org.uk/support-us/become-a-partner/" target="_blank" rel="noopener">become a partner</a> and{' '}
            <a href="https://perennial.org.uk/volunteers-make-it-all-possible/" target="_blank" rel="noopener">volunteering</a>.
            Perennial is the working name of the Gardeners&apos; Royal Benevolent Society, registered charity 1155156 (England and Wales) and SC040180 (Scotland).
          </p>
        </div>
      </section>
    </div>
  );
}
