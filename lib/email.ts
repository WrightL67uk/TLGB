import { badgeCode, BADGE_PATH, BADGE_W, BADGE_H } from './badge';
import 'server-only';
import { getPricing, WAITLIST_OFFER } from './pricing';
import { db } from './supabase';
import sgMail from '@sendgrid/mail';
import { env, siteUrl, TLGB_EMAIL } from './config';
import { CONTACT_RECIPIENTS } from './contact';

let ready = false;
function init() {
  if (!ready) {
    sgMail.setApiKey(env('SENDGRID_API_KEY'));
    ready = true;
  }
}

/** Admin alerts always go to the shared TLGB inbox, which Ed and Trudy both read. */
const adminList = () => [TLGB_EMAIL];

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// Deliverability choices made here (see README "Keeping emails out of spam"):
// - Proper HTML document plus a matching plain-text version. HTML-only mail scores worse.
// - Click and open tracking switched off. Tracking rewrites links through a
//   third-party domain and adds a hidden pixel, both of which spam filters dislike
//   and neither of which we need for transactional emails.
// - A real Reply-To mailbox, consistent From name, and a footer saying who we are
//   and why they got the email.
// - Admin emails go one per recipient, so admins never see each other's addresses.

function footer() {
  const addr = process.env.BUSINESS_POSTAL_ADDRESS;
  return `<p style="color:#777;font-size:12px;margin-top:32px;border-top:1px solid #eee;padding-top:12px">
The Little Green Book${addr ? `, ${esc(addr)}` : ''}<br>
You are receiving this because of an account, listing or application on ${esc(siteUrl().replace(/^https?:\/\//, ''))}. <a href="${siteUrl()}/legal/privacy" style="color:#777">Privacy notice</a>
</p>`;
}

function wrap(subject: string, body: string) {
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:24px;background:#ffffff">
<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a;max-width:560px">
${body}
${footer()}
</div>
</body></html>`;
}

/** Plain-text twin of the HTML. Links become "text (url)". */
function toText(html: string) {
  return html
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, '$2 ($1)')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function send(to: string | string[], subject: string, body: string, category: string, replyTo: string = TLGB_EMAIL, fromName = 'The Little Green Book', attachments?: { content: string; filename: string; type: string; disposition: string }[]) {
  // Lets the site run for demos before SendGrid is set up: emails are skipped, not crashed on.
  if (!process.env.SENDGRID_API_KEY) {
    console.warn(`Email skipped (SendGrid not configured): ${subject}`);
    return;
  }
  init();
  const html = wrap(subject, body);
  const text = toText(body + footer());
  const recipients = Array.isArray(to) ? to : [to];
  for (const rcpt of recipients) {
    const msg = {
      to: rcpt,
      from: { email: TLGB_EMAIL, name: fromName },
      replyTo,
      subject,
      html,
      text,
      categories: ['transactional', category],
      ...(attachments ? { attachments } : {}),
      trackingSettings: {
        clickTracking: { enable: false, enableText: false },
        openTracking: { enable: false },
      },
    };
    // Try up to three times for problems that usually pass (busy, timeouts, server errors). A bad address is not retried.
    let lastErr: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await sgMail.send(msg);
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        const code = (err as { code?: number })?.code;
        const retryable = typeof code !== 'number' || code === 429 || code >= 500;
        if (!retryable || attempt === 2) break;
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1) ** 2));
      }
    }
    if (lastErr) {
      // Never fail the user's request because an email bounced; keep a record for the admin page.
      console.error('SendGrid send failed', subject, lastErr);
      try {
        const e = lastErr as { code?: number; message?: string; response?: { body?: unknown } };
        const detail = `${e.code ?? ''} ${e.message ?? ''} ${e.response?.body ? JSON.stringify(e.response.body) : ''}`.trim().slice(0, 500);
        await db().from('email_failures').insert({ to_email: rcpt, subject: subject.slice(0, 200), category, error: detail });
      } catch { /* table may not exist yet */ }
    }
  }
}

const FB_GROUP_URL = 'https://www.facebook.com/groups/tlgbtrades';
const fbLine = () => `<p>Want to meet other trades and hear about new leads and tips? Join our free <a href="${FB_GROUP_URL}">Facebook group for trades</a>.</p>`;

export type ApplicationSummary = {
  id: string;
  tradingName: string;
  businessType: 'ltd' | 'sole_trader';
  contactName: string;
  email: string;
  companyNumber?: string | null;
  postcode: string;
  risk?: { level: string; flags: { text: string }[] } | null;
};

/** Sent to the TLGB admin inbox each time an application needs approval. */
export async function emailAdminNewApplication(a: ApplicationSummary) {
  const admins = adminList();
  const link = `${siteUrl()}/admin/${a.id}`;
  const check =
    a.businessType === 'ltd'
      ? `Limited company ${esc(a.companyNumber ?? '')}, checked as active on Companies House.`
      : 'Sole trader. Letterhead uploaded, needs a manual check.';
  const r = a.risk;
  const riskLine = r
    ? r.level === 'green' && !r.flags.length
      ? '<p style="color:#2d6a3e"><strong>Companies House risk check: nothing flagged.</strong></p>'
      : `<p style="color:${r.level === 'red' ? '#b4532a' : '#8a6d00'}"><strong>Companies House risk check: ${r.level.toUpperCase()}</strong></p><ul>${r.flags.map((f) => `<li>${esc(f.text)}</li>`).join('')}</ul>`
    : '';

  await send(
    admins,
    `Approval needed: ${a.tradingName}`,
    `<p>A new listing is waiting for approval.</p>
<p><strong>${esc(a.tradingName)}</strong><br>
${esc(a.contactName)} (${esc(a.email)})<br>
Base postcode: ${esc(a.postcode)}<br>
${check}</p>
${riskLine}
<p><a href="${link}" style="display:inline-block;background:#111;color:#fff;padding:10px 18px;text-decoration:none;border-radius:4px">Review application</a></p>`,
    'admin-approval'
  );
}

export async function emailApplicantReceived(a: ApplicationSummary) {
  await send(
    a.email,
    'We have your application',
    `<p>Hi ${esc(a.contactName)},</p>
<p>Thanks for applying to list <strong>${esc(a.tradingName)}</strong> on The Little Green Book.</p>
<p>We check every business by hand before it goes live, so we will look over your documents and be in touch, usually within two working days.</p>
${fbLine()}`,
    'application-received'
  );
}

/** The verified badge, with the code that puts it on the member's own website and links back to their listing. */
function badgeBlock(businessId: string) {
  const code = badgeCode(businessId);
  return `<h3 style="margin:24px 0 6px">Your verified member badge</h3>
<p>Show customers you have been checked. Add this badge to your website, quotes and email signature.</p>
<p><img src="${siteUrl()}${BADGE_PATH}" alt="Verified landscaping and external works trade, member of The Little Green Book (TLGB)" width="${BADGE_W}" height="${BADGE_H}" style="border:0"></p>
<p><strong>To add it to your website</strong>, paste this code where you want the badge to show, or forward this email to whoever looks after your site. It shows the badge and links it to your TLGB listing.</p>
<p style="font-family:monospace;font-size:12px;background:#f3f1ea;border:1px solid #ddd8cc;border-radius:6px;padding:10px;word-break:break-all">${esc(code)}</p>
<p>You can copy the code and download the badge at any time from <a href="${siteUrl()}/account/${businessId}/badge">your badge page</a>.</p>`;
}

export async function emailApplicantApproved(to: string, name: string, tradingName: string, founding = false, chosen: 'paid' | 'free' | null = null, businessId: string | null = null) {
  const pricing = await getPricing();
  const membershipMode = pricing.mode === 'membership';
  const trialDays = pricing.membership.trial_days;
  const login = `<a href="${siteUrl()}/login?next=/account">${esc(siteUrl().replace(/^https?:\/\//, ''))}/login</a>`;
  const loginLine = `<p>Log in at ${login} with your email and password. Forgotten your password, or not set one? Press <strong>Email me a login link</strong> on that page.</p>`;
  const hi = `<p>Hi ${esc(name || 'there')},</p>`;
  let body: string;
  if (founding) {
    body = `${hi}<p>Good news. <strong>${esc(tradingName)}</strong> has been approved and is now listed on The Little Green Book as a founding member, free of charge.</p>
<p>Contractors searching your area can now find you, and you have the full leads feed, the supply chain finder and the Help Hub. Keep your insurance documents up to date so your listing stays live.</p>${loginLine}`;
  } else if (chosen === 'paid') {
    body = `${hi}<p>Good news. <strong>${esc(tradingName)}</strong> has been approved and is now live with the <strong>Verified</strong> badge.</p>
<p>Contractors searching your area can find you, and you have every lead and contractor job, the compliance pack, PQQ answer bank, estimate requests and your own website. Log in and make the most of them.</p>${loginLine}${businessId ? badgeBlock(businessId) : ''}`;
  } else if (chosen === 'free') {
    body = `${hi}<p>Good news. <strong>${esc(tradingName)}</strong> has been approved and is now live as a free listing, shown to contractors as Unverified.</p>
<p>Go verified at any time${trialDays ? `, starting with ${trialDays} days free` : ''}, to get the badge, be shown first, and see every lead and contractor job.</p>${loginLine}`;
  } else {
    body = `${hi}<p>Good news. <strong>${esc(tradingName)}</strong> has been approved.</p>
${membershipMode
  ? `<p>Log in to choose how you are listed: a free listing, or verified membership paid monthly or yearly${trialDays ? `, starting with ${trialDays} days free` : ''}. Verified members get the badge, every lead and contractor job, and all the member tools.</p>`
  : `<p>To go live, log in and press <strong>Start membership</strong> on your listing page. Once you have paid, contractors searching your area can find you, and you get the full leads feed, the supply chain finder and the Help Hub.</p>`}${loginLine}`;
  }
  await send(to, `${tradingName} is approved`, body + fbLine(), 'application-approved');
}

export async function emailApplicantRejected(to: string, name: string, tradingName: string, reason: string) {
  await send(
    to,
    `Your application for ${tradingName}`,
    `<p>Hi ${esc(name)},</p>
<p>We could not approve <strong>${esc(tradingName)}</strong> this time.</p>
<p><strong>Reason:</strong> ${esc(reason)}</p>
<p>If you can sort this out, log in at <a href="${siteUrl()}/login">${esc(siteUrl().replace(/^https?:\/\//, ''))}/login</a>
with this email address, update your listing and it will come back to us for another look.</p>`,
    'application-rejected'
  );
}

export async function emailLoginLink(to: string, link: string, minutes: number) {
  await send(
    to,
    'Your login link for The Little Green Book',
    `<p>Here is your link to log in and manage your listing.</p>
<p><a href="${link}" style="display:inline-block;background:#111;color:#fff;padding:10px 18px;text-decoration:none;border-radius:4px">Log in</a></p>
<p>The link works once and expires in ${minutes} minutes. If you did not ask for it, you can ignore this email.</p>`,
    'login-link'
  );
}

/** Tells admins that an approved trade changed something worth checking, or resubmitted after a rejection. */
export async function emailAdminChanges(
  a: { id: string; tradingName: string },
  kind: 'changed' | 'resubmitted',
  detail: string
) {
  const admins = adminList();
  const link = `${siteUrl()}/admin/${a.id}`;
  const subject = kind === 'resubmitted' ? `Resubmitted: ${a.tradingName}` : `Changes to check: ${a.tradingName}`;
  const intro =
    kind === 'resubmitted'
      ? 'A trade you rejected has updated their listing and sent it back for review.'
      : 'An approved trade has changed details that need checking. Their listing stays live meanwhile.';
  await send(
    admins,
    subject,
    `<p>${intro}</p>
<p><strong>${esc(a.tradingName)}</strong><br>${esc(detail)}</p>
<p><a href="${link}" style="display:inline-block;background:#111;color:#fff;padding:10px 18px;text-decoration:none;border-radius:4px">Open in admin</a></p>`,
    kind === 'resubmitted' ? 'admin-resubmitted' : 'admin-changes'
  );
}

export type ExpiryNotice = { label: string; expiry: string; stage: '30d' | '7d' | 'expired'; days: number };

const ukDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC' });

/** Daily reminder to a trade about insurance or accreditations running out. One email per listing per day. */
export async function emailTradeExpiries(
  b: { id: string; email: string; contactName: string; tradingName: string },
  items: ExpiryNotice[],
  shortlisted = 0
) {
  const expired = items.filter((i) => i.stage === 'expired');
  const subject = expired.length
    ? `Action needed: ${expired.map((i) => i.label).join(', ')} expired`
    : `Reminder: ${items.map((i) => i.label).join(', ')} due to expire`;
  const lines = items
    .map((i) =>
      i.stage === 'expired'
        ? `<li><strong>${esc(i.label)}</strong> expired on ${ukDate(i.expiry)}.${i.label.includes('liability') ? ' Your listing is hidden from search until you update it.' : ' It no longer shows on your listing.'}</li>`
        : `<li><strong>${esc(i.label)}</strong> expires on ${ukDate(i.expiry)} (${i.days === 0 ? 'today' : `in ${i.days} day${i.days === 1 ? '' : 's'}`}).</li>`
    )
    .join('');
  await send(
    b.email,
    subject,
    `<p>Hi ${esc(b.contactName)},</p>
<p>This is about your listing for <strong>${esc(b.tradingName)}</strong> on The Little Green Book.</p>
<ul>${lines}</ul>
${shortlisted ? `<p><strong>${shortlisted} main contractor${shortlisted === 1 ? ' has' : 's have'} you on ${shortlisted === 1 ? 'its' : 'their'} shortlist.</strong> They are told when insurance or an accreditation is about to run out or lapses, and again when it is renewed.</p>` : ''}
<p>When you have renewed, log in, upload the new certificate and enter the new expiry date. We will check it and your listing carries on as normal.</p>
<p><a href="${siteUrl()}/login" style="display:inline-block;background:#111;color:#fff;padding:10px 18px;text-decoration:none;border-radius:4px">Update my listing</a></p>`,
    'expiry-reminder'
  );
}

/** Daily round-up for admins of everything that hit a reminder stage today. */
export async function emailAdminExpiries(rows: { id: string; tradingName: string; items: ExpiryNotice[] }[]) {
  if (!rows.length) return;
  const admins = adminList();
  const expiredCount = rows.reduce((n, r) => n + r.items.filter((i) => i.stage === 'expired').length, 0);
  const body = rows
    .map(
      (r) => `<p><a href="${siteUrl()}/admin/${r.id}"><strong>${esc(r.tradingName)}</strong></a><br>${r.items
        .map((i) => `${esc(i.label)}: ${i.stage === 'expired' ? `<strong>expired ${ukDate(i.expiry)}</strong>` : `expires ${ukDate(i.expiry)} (${i.days} days)`}`)
        .join('<br>')}</p>`
    )
    .join('');
  await send(
    admins,
    `Expiry flags: ${rows.length} listing${rows.length === 1 ? '' : 's'}${expiredCount ? `, ${expiredCount} expired` : ''}`,
    `<p>These listings hit a reminder point today. The trades have been emailed too.</p>${body}
<p><a href="${siteUrl()}/admin?status=expiring">See everything due in the next 30 days</a></p>`,
    'admin-expiries'
  );
}



export type Enquiry = { name: string; business?: string | null; email: string; phone?: string | null; schemes: string[]; message?: string | null };

/** Accreditation help enquiry: one to admins, one confirmation to the customer. */
export async function emailAccreditationEnquiry(e: Enquiry) {
  await send(
    adminList(),
    `Accreditation help enquiry: ${e.business || e.name}`,
    `<p><strong>${esc(e.name)}</strong>${e.business ? ` from ${esc(e.business)}` : ''} wants help with accreditation applications.</p>
<p>Schemes: ${esc(e.schemes.join(', ') || 'not sure yet')}<br>
Email: <a href="mailto:${esc(e.email)}">${esc(e.email)}</a><br>
Phone: ${esc(e.phone || 'not given')}</p>
${e.message ? `<p>${esc(e.message).replace(/\n/g, '<br>')}</p>` : ''}`,
    'enquiry-admin'
  );
  await send(
    e.email,
    'We have your accreditation enquiry',
    `<p>Hello ${esc(e.name.split(' ')[0])},</p>
<p>Thanks for getting in touch about ${esc(e.schemes.join(', ') || 'your accreditation applications')}. We will be in touch within two working days to talk it through and give you a fixed price.</p>
<p>The Little Green Book</p>`,
    'enquiry-customer'
  );
}

/** Contact form: to Ed, Trudy and admin (Reply-To is the sender), plus a copy back to the sender. */
export async function emailContactMessage(m: { who: string; name: string; email: string; business: string | null; message: string; page?: string | null }) {
  await send(
    CONTACT_RECIPIENTS,
    `${m.page ? 'Support request' : 'Contact form'} (${m.who}): ${m.business || m.name}`,
    `<p><strong>${esc(m.name)}</strong>${m.business ? ` from ${esc(m.business)}` : ''} wrote in through the contact form.</p>
<p>Who they are: ${esc(m.who)}<br>
${m.page ? `Page they were on: ${esc(m.page)}<br>\n` : ''}
Email: <a href="mailto:${esc(m.email)}">${esc(m.email)}</a></p>
<p>${esc(m.message).replace(/\n/g, '<br>')}</p>
<p>Reply to this email to answer them directly. A copy is also saved in admin under Resources.</p>`,
    'contact-admin',
    m.email
  );
  await send(
    m.email,
    'We have your message',
    `<p>Hello ${esc(m.name.split(' ')[0])},</p>
<p>Thanks for getting in touch. We have your message and will be in touch as soon as we can. Here is what you sent us:</p>
<p style="border-left:3px solid #ccc;padding-left:10px;color:#444">${esc(m.message).replace(/\n/g, '<br>')}</p>
<p>The Little Green Book</p>`,
    'contact-customer'
  );
}

/** Someone reported a listed business. To the team, plus a short receipt to the reporter. The business is never told. */
export async function emailReport(m: { business: string; kind: string; reason: string; name: string; email: string; message: string; adminLink: string }) {
  await send(
    CONTACT_RECIPIENTS,
    `Report about ${m.business}: ${m.reason}`,
    `<p><strong>${esc(m.name)}</strong> reported <strong>${esc(m.business)}</strong> (${esc(m.kind)}).</p>
<p>Reason: ${esc(m.reason)}<br>
Email: <a href="mailto:${esc(m.email)}">${esc(m.email)}</a><br>
Admin: https://tlgb.co.uk${esc(m.adminLink)}</p>
<p>${esc(m.message).replace(/\n/g, '<br>')}</p>
<p>Reply to this email to ask them for more detail. Do not pass their details to the business. A copy is saved in admin under Resources.</p>`,
    'report-admin',
    m.email
  );
  await send(
    m.email,
    'We have your report',
    `<p>Hello ${esc(m.name.split(' ')[0])},</p>
<p>Thanks for telling us about ${esc(m.business)}. We look into every report and may email you if we need more detail. We do not tell the business who reported them.</p>
<p>The Little Green Book</p>`,
    'report-customer'
  );
}

/** A supplier asked to be listed. */
export async function emailAdminSupplierSubmission(name: string, website: string | null, email: string, wantsRequests = false) {
  await send(
    adminList(),
    `New supplier to check: ${name}`,
    `<p><strong>${esc(name)}</strong> has asked to be listed on the supplier page.${wantsRequests ? ' They would also like to receive estimate requests from members.' : ''}</p>
<p>${website ? `Website: <a href="${esc(website)}">${esc(website)}</a><br>` : ''}Submitted by: ${esc(email)}</p>
<p><a href="${siteUrl()}/admin/resources">Review it in admin</a></p>`,
    'supplier-admin'
  );
}

/** A trade posted on the Help Hub. */
export async function emailAdminHelpRequest(business: string | null, email: string, title: string, details: string) {
  await send(
    adminList(),
    `New Help Hub post: ${title}`,
    `<p><strong>${esc(business ?? email)}</strong> posted on the Help Hub.</p>
<p><strong>${esc(title)}</strong><br>${esc(details).replace(/\n/g, '<br>')}</p>
<p><a href="${siteUrl()}/help-hub">See the Help Hub</a> or <a href="${siteUrl()}/admin/resources">remove it in admin</a> if it should not be there.</p>`,
    'help-admin'
  );
}

/** Membership changes: new subscriber, cancellation, failed payment. */
export async function emailAdminBilling(subject: string, line: string, businessId?: string) {
  await send(
    adminList(),
    subject,
    `<p>${esc(line)}</p>${businessId ? `<p><a href="${siteUrl()}/admin/${businessId}">Open the listing in admin</a></p>` : ''}`,
    'billing-admin'
  );
}

/** Tells admin something happened with a supplier (sign-up, payment, details sent). */
export async function emailAdminSupplier(subject: string, line: string, supplierId?: string) {
  await send(
    adminList(),
    subject,
    `<p>${esc(line)}</p>${supplierId ? `<p><a href="${siteUrl()}/admin/resources#suppliers">Open suppliers in admin</a></p>` : ''}`,
    'supplier-admin'
  );
}

/** Tells a supplier their profile is live. */
export async function emailSupplierLive(to: string, name: string, slug: string | null) {
  await send(
    to,
    'Your Little Green Book supplier listing is live',
    `<p>Good news: ${esc(name)} is now live on The Little Green Book.</p>${slug ? `<p><a href="${siteUrl()}/suppliers/${esc(slug)}">See your company profile</a></p>` : ''}<p>You can update your details and pictures any time from <a href="${siteUrl()}/login?next=/account">your account</a>.</p>`,
    'supplier-live'
  );
}

/** Tells a soil supplier the result of the check on their soil details. */
export async function emailSoilResult(to: string, name: string, approved: boolean, note: string | null) {
  await send(
    to,
    approved ? 'Your soil tests are checked on The Little Green Book' : 'About your soil details on The Little Green Book',
    approved
      ? `<p>We have checked the soil details and test certificates for ${esc(name)}. Your listing now shows a "soil tests checked" badge with your answers.</p><p>If you change your answers or upload new results, we check them again before buyers see the changes.</p>`
      : `<p>We could not approve the soil details for ${esc(name)} yet.</p>${note ? `<p>${esc(note)}</p>` : ''}<p>You can update your answers or upload more results from <a href="${siteUrl()}/login?next=/account">your account</a> and send them again.</p>`,
    'soil-result'
  );
}

/** Tells a supplier whether a video they uploaded is now live. */
export async function emailVideoResult(to: string, name: string, approved: boolean, note: string | null) {
  await send(
    to,
    approved ? 'Your video is live on The Little Green Book' : 'About the video you uploaded to The Little Green Book',
    approved
      ? `<p>We have checked the video you uploaded for ${esc(name)} and it now shows on your company profile.</p>`
      : `<p>We could not put the video you uploaded for ${esc(name)} on your profile.</p>${note ? `<p>${esc(note)}</p>` : ''}<p>You are welcome to upload a different one from <a href="${siteUrl()}/login?next=/account">your account</a>.</p>`,
    'video-result'
  );
}

/** Tells a supplier their application was not approved. */
export async function emailSupplierRejected(to: string, name: string, reason: string) {
  await send(
    to,
    'Your Little Green Book supplier application',
    `<p>Thank you for applying with ${esc(name)}. We could not approve it this time.</p><p>${esc(reason)}</p><p>Your payment will be refunded. Reply to this email if you would like to talk it through.</p>`,
    'supplier-rejected'
  );
}

/** Tells a member their renewal payment failed. Stripe retries automatically. */
export async function emailMemberPaymentFailed(to: string, tradingName: string) {
  await send(
    to,
    'Your Little Green Book payment did not go through',
    `<p>We could not take the payment for your listing for ${esc(tradingName)}.</p>
<p>Your card provider may have declined it, or the card may have expired. We will try again over the next few days. To update your card, log in and press <strong>Manage billing</strong> on your listing.</p>
<p><a href="${siteUrl()}/login?next=/account">Log in to update your card</a></p>`,
    'billing-member'
  );
}

// A table cell with a bgcolor attribute keeps its colour in email apps that strip CSS backgrounds,
// so the white label never ends up on a white page.
const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table"><tr><td bgcolor="#b8562a" style="background:#b8562a;border-radius:4px"><a href="${href}" style="display:inline-block;padding:11px 20px;color:#ffffff;text-decoration:none;font-weight:bold;font-family:Arial,sans-serif"><font color="#ffffff">${esc(label)}</font></a></td></tr></table>`;

/** A member uploaded an insurance or accreditation certificate to their compliance pack. */
export async function emailAdminComplianceUpload(b: { id: string; tradingName: string }, title: string) {
  await send(
    adminList(),
    `Compliance pack certificate to check: ${b.tradingName}`,
    `<p><strong>${esc(b.tradingName)}</strong> has uploaded <strong>${esc(title)}</strong> to their compliance pack.</p>
<p>Contractors will not see it until it has been checked.</p>
<p><a href="${siteUrl()}/admin/${b.id}#pack">Check it in admin</a></p>`,
    'pack-admin'
  );
}

/** Tells a member we have checked, or not accepted, a certificate in their pack. */
export async function emailComplianceChecked(
  m: { email: string; contactName: string; tradingName: string; businessId: string },
  title: string,
  accepted: boolean,
  reason?: string,
) {
  await send(
    m.email,
    accepted ? `${title} has been checked` : `${title} needs another look`,
    accepted
      ? `<p>Hi ${esc(m.contactName)},</p>
<p>We have checked <strong>${esc(title)}</strong> in the compliance pack for ${esc(m.tradingName)}. It now shows as <strong>Checked by TLGB</strong> on every link you have shared.</p>
<p>${button(`${siteUrl()}/account/${m.businessId}/compliance`, 'Open my compliance pack')}</p>`
      : `<p>Hi ${esc(m.contactName)},</p>
<p>We could not accept <strong>${esc(title)}</strong> in the compliance pack for ${esc(m.tradingName)}.</p>
<p>Reason: ${esc(reason ?? '')}</p>
<p>Upload a corrected copy and we will check it again. If you had an earlier version in date, contractors still see that one.</p>
<p>${button(`${siteUrl()}/account/${m.businessId}/compliance`, 'Open my compliance pack')}</p>`,
    'pack-checked'
  );
}

export type PackReminder = { title: string; kind: 'exp30' | 'exp7' | 'expired' | 'review'; date: string; days: number; links: number };

/** Daily round-up to a member of pack documents that need attention. */
export async function emailPackReminders(
  m: { email: string; contactName: string; tradingName: string; businessId: string },
  items: PackReminder[],
) {
  const first = items[0];
  const subject = items.length === 1
    ? first.kind === 'expired' ? `Your ${first.title} has expired`
      : first.kind === 'review' ? `Time to review your ${first.title}`
      : `Your ${first.title} expires in ${first.days} day${first.days === 1 ? '' : 's'}`
    : `${items.length} documents in your compliance pack need attention`;
  const line = (i: PackReminder) =>
    i.kind === 'expired' ? `<li><strong>${esc(i.title)}</strong> expired on ${ukDate(i.date)}. Contractors see it in red.</li>`
    : i.kind === 'review' ? `<li><strong>${esc(i.title)}</strong> was last reviewed on ${ukDate(i.date)}. Read it through, update it if anything has changed, and upload it with today's date.</li>`
    : `<li><strong>${esc(i.title)}</strong> expires on ${ukDate(i.date)}${i.links ? ` (${i.links} active link${i.links === 1 ? ' includes' : 's include'} it)` : ''}.</li>`;
  await send(
    m.email,
    subject,
    `<p>Hi ${esc(m.contactName)},</p>
<p>This is about the compliance pack for <strong>${esc(m.tradingName)}</strong>.</p>
<ul>${items.map(line).join('')}</ul>
<p>Upload the new version and every link you have shared will update by itself.</p>
<p>${button(`${siteUrl()}/account/${m.businessId}/compliance`, 'Open my compliance pack')}</p>`,
    'pack-reminder'
  );
}

/** Once a year: time to update turnover and accident figures in the PQQ answer bank. */
export async function emailPqqFigures(m: { email: string; contactName: string; tradingName: string; businessId: string }) {
  await send(
    m.email,
    'Time to update your PQQ figures',
    `<p>Hi ${esc(m.contactName)},</p>
<p>It has been a year since you updated the turnover and accident figures in the PQQ answer bank for <strong>${esc(m.tradingName)}</strong>.</p>
<p>Most questionnaires ask for the last three years, so add your latest year now and every answer you copy or share stays up to date.</p>
<p>${button(`${siteUrl()}/account/${m.businessId}/pqq#sec-finance`, 'Update my figures')}</p>`,
    'pqq-reminder'
  );
}

// ---------------------------------------------------------------
// Main contractors
// ---------------------------------------------------------------
const para = (s: string) => esc(s).replace(/\n/g, '<br>');

export async function emailAdminNewContractor(c: { id: string; name: string; companyNumber: string | null; website: string | null; userName: string; email: string; domainNote: string }) {
  await send(
    adminList(),
    `Contractor to approve: ${c.name}`,
    `<p>A main contractor has asked to join.</p>
<p><strong>${esc(c.name)}</strong>${c.companyNumber ? ` (company ${esc(c.companyNumber)})` : ''}<br>
${esc(c.userName)} (${esc(c.email)})<br>
${c.website ? `Website: ${esc(c.website)}<br>` : ''}${esc(c.domainNote)}</p>
<p>${button(`${siteUrl()}/admin/contractors`, 'Review in admin')}</p>`,
    'admin-contractor'
  );
}

export async function emailContractorReceived(to: string, name: string, company: string) {
  await send(
    to,
    'We have your contractor account request',
    `<p>Hi ${esc(name)},</p>
<p>Thanks for registering <strong>${esc(company)}</strong> on The Little Green Book.</p>
<p>We check every contractor before they can post jobs, usually within one working day. In the meantime you can log in, search trades and start saving them to your shortlist.</p>
<p>${button(`${siteUrl()}/login?next=/contractor`, 'Log in')}</p>`,
    'contractor-received'
  );
}

export async function emailContractorDecision(to: string, name: string, company: string, approved: boolean, reason?: string | null) {
  await send(
    to,
    approved ? `${company} is approved on The Little Green Book` : `Your contractor account for ${company}`,
    approved
      ? `<p>Hi ${esc(name)},</p>
<p>Good news: <strong>${esc(company)}</strong> is approved. You can now post jobs, invite trades from your shortlist to price, and add colleagues to your account.</p>
<p>It is free to use.</p>
<p>${button(`${siteUrl()}/login?next=/contractor`, 'Go to my dashboard')}</p>`
      : `<p>Hi ${esc(name)},</p>
<p>We could not approve the contractor account for <strong>${esc(company)}</strong>.</p>
${reason ? `<p>Reason: ${para(reason)}</p>` : ''}
<p>If you think this is a mistake, reply to this email.</p>`,
    approved ? 'contractor-approved' : 'contractor-rejected'
  );
}

export async function emailContractorUserAdded(to: string, name: string, company: string, addedBy: string) {
  await send(
    to,
    `You have been added to ${company} on The Little Green Book`,
    `<p>Hi ${esc(name)},</p>
<p>${esc(addedBy)} has added you to the <strong>${esc(company)}</strong> account on The Little Green Book, where your team keeps its shortlist of landscaping and external works trades and posts work packages.</p>
<p>There is no password. Log in with this email address and we will send you a link.</p>
<p>${button(`${siteUrl()}/login?next=/contractor`, 'Log in')}</p>`,
    'contractor-user-added'
  );
}

export type JobAlert = { sector?: string; id: string; title: string; company: string; town: string | null; postcode: string; trades: string; value: string | null; returnDate: string | null; startDate: string | null };

/** To a matching member, or a trade the contractor invited. */
export async function emailJobAlert(to: string, contactName: string, tradingName: string, j: JobAlert, invited: boolean) {
  const where = j.town ? `${j.town} (${j.postcode.split(' ')[0]})` : j.postcode.split(' ')[0];
  await send(
    to,
    invited ? `${j.company} has invited you to price: ${j.title}` : `New job from ${j.company}: ${j.title}`,
    `<p>Hi ${esc(contactName)},</p>
<p>${invited
      ? `<strong>${esc(j.company)}</strong> has invited <strong>${esc(tradingName)}</strong> to price a job.`
      : `<strong>${esc(j.company)}</strong> has posted a job that matches <strong>${esc(tradingName)}</strong>: your trade, your area and their requirements.`}</p>
<p><strong>${esc(j.title)}</strong><br>
${esc(j.trades)}<br>
Location: ${esc(where)}<br>
${j.value ? `Value: ${esc(j.value)}<br>` : ''}${j.startDate ? `Start: ${esc(ukDate(j.startDate))}<br>` : ''}${j.returnDate ? `Reply by: ${esc(ukDate(j.returnDate))}` : ''}</p>
<p>${button(`${siteUrl()}/jobs/${j.id}`, 'See the job and reply')}</p>
<p style="color:#777;font-size:13px">You get these because your listing matches jobs posted by main contractors. Turn job emails off from your listing page.</p>`,
    invited ? 'job-invite' : 'job-alert'
  );
}

export type LeadDigestItem = { title: string; who: string | null; region: string | null; value: string | null; deadline: string | null };

/** Daily digest of new public tenders to a member who switched it on. */
export async function emailLeadDigest(to: string, contactName: string, tradingName: string, items: LeadDigestItem[], total: number, businessId: string) {
  const list = items.map((i) => `<li style="margin-bottom:8px"><strong>${esc(i.title)}</strong><br>${[i.who, i.region, i.value, i.deadline ? `closes ${ukDate(i.deadline)}` : null].filter(Boolean).map((x) => esc(String(x))).join(', ')}</li>`).join('');
  await send(
    to,
    total === 1 ? `1 new public tender for ${tradingName}` : `${total} new public tenders for ${tradingName}`,
    `<p>Hi ${esc(contactName)},</p>
<p>${total === 1 ? 'A new public tender matches' : `${total} new public tenders match`} the trades and area on your <strong>${esc(tradingName)}</strong> listing:</p>
<ul style="padding-left:18px">${list}</ul>
${total > items.length ? `<p>And ${total - items.length} more on the site.</p>` : ''}
<p>${button(`${siteUrl()}/leads`, 'See them on TLGB')}</p>
<p style="color:#777;font-size:13px">You get this because you switched on tender emails. <a href="${siteUrl()}/account/${businessId}#job-alerts">Turn them off from your listing page</a> any time.</p>`,
    'lead-digest'
  );
}


export type MissedLead = { kind: string; region: string | null; value: string | null; deadline: string | null };

/** One email, a week or so after someone picks the free listing: what verified members could see that they could not. */
export async function emailFreeFollowup(to: string, contactName: string, tradingName: string, total: number, examples: MissedLead[], link: string, unsubscribe: string) {
  const list = examples.map((i) => `<li style="margin-bottom:6px">${[i.kind, i.region, i.value, i.deadline ? `closes ${ukDate(i.deadline)}` : null].filter(Boolean).map((x) => esc(String(x))).join(', ')}</li>`).join('');
  await send(
    to,
    `${total === 1 ? '1 tender' : `${total} tenders`} near ${tradingName} this fortnight`,
    `<p>Hi ${esc(contactName)},</p>
<p>In the last two weeks, <strong>${total}</strong> public ${total === 1 ? 'tender' : 'tenders'} matching your trades and area ${total === 1 ? 'was' : 'were'} added to The Little Green Book. As a free listing, ${esc(tradingName)} cannot see ${total === 1 ? 'it' : 'them'}. Verified members can, along with every contractor job.</p>
<ul style="padding-left:18px">${list}</ul>
<p>${button(link, 'See what verified members get')}</p>
<p style="color:#777;font-size:13px">This is the only email like this we will send you. Your free listing stays as it is. <a href="${unsubscribe}">Unsubscribe from emails about our services</a></p>`,
    'free-followup'
  );
}

export async function emailAdminNewJob(j: { id: string; title: string; company: string; matched: number }) {
  await send(
    adminList(),
    `Job posted: ${j.title}`,
    `<p><strong>${esc(j.company)}</strong> posted a job and it was sent to ${j.matched} matching member${j.matched === 1 ? '' : 's'}.</p>
<p><strong>${esc(j.title)}</strong></p>
<p>${button(`${siteUrl()}/admin/contractors`, 'Open contractor admin')}</p>`,
    'admin-job'
  );
}

export async function emailAdminTenderToApprove(j: { title: string; poster: string; sector: string }) {
  await send(
    adminList(),
    `Tender to approve: ${j.title}`,
    `<p><strong>${esc(j.poster)}</strong> (a member) has sent a ${esc(j.sector.toLowerCase())} tender for approval.</p>
<p><strong>${esc(j.title)}</strong></p>
<p>${button(`${siteUrl()}/admin/tenders`, 'Review tenders')}</p>`,
    'admin-tender'
  );
}

export async function emailTenderDecision(to: string, name: string, j: { id: string; title: string; businessId: string }, approved: boolean, matched: number, reason: string | null) {
  await send(
    to,
    approved ? `Your tender is live: ${j.title}` : `Your tender was not approved: ${j.title}`,
    approved
      ? `<p>Hi ${esc(name)},</p><p>Your tender <strong>${esc(j.title)}</strong> has been approved and sent to ${matched} matching member${matched === 1 ? '' : 's'}. We email you when someone replies.</p>
<p>${button(`${siteUrl()}/account/${j.businessId}/tenders/${j.id}`, 'See your tender')}</p>`
      : `<p>Hi ${esc(name)},</p><p>We could not approve your tender <strong>${esc(j.title)}</strong>${reason ? `: ${esc(reason)}` : '.'}</p>
<p>You can edit it and send it again.</p><p>${button(`${siteUrl()}/account/${j.businessId}/tenders/${j.id}`, 'Edit your tender')}</p>`,
    approved ? 'tender-approved' : 'tender-rejected'
  );
}

export async function emailContractorNewReply(to: string[], j: { id: string; title: string }, tradingName: string, message: string | null) {
  await send(
    to,
    `${tradingName} replied to ${j.title}`,
    `<p><strong>${esc(tradingName)}</strong> is interested in <strong>${esc(j.title)}</strong>.</p>
${message ? `<p>${para(message)}</p>` : ''}
<p>${button(`${siteUrl()}/contractor/jobs/${j.id}`, 'See replies')}</p>`,
    'job-reply'
  );
}

export async function emailAdminJobReport(j: { id: string; title: string }, by: string, reason: string) {
  await send(
    adminList(),
    `Job reported: ${j.title}`,
    `<p>${esc(by)} reported a job.</p><p><strong>${esc(j.title)}</strong></p><p>${para(reason || 'No reason given')}</p>
<p>${button(`${siteUrl()}/admin/contractors`, 'Open contractor admin')}</p>`,
    'admin-job-report'
  );
}

// ---------------------------------------------------------------
// Payment tracker
// ---------------------------------------------------------------
export type PayAlert = { job: string; contractor: string; line: string; jobId: string };

/** One email a day at most, listing every payment deadline that needs attention. */
export async function emailPaymentAlerts(m: { email: string; contactName: string; tradingName: string; businessId: string }, items: PayAlert[]) {
  const list = items.map((i) => `<li><strong>${esc(i.job)}</strong> (${esc(i.contractor)}): ${esc(i.line)} <a href="${siteUrl()}/account/${m.businessId}/payments/${i.jobId}">Open</a></li>`).join('');
  await send(
    m.email,
    items.length === 1 ? `Payment alert: ${items[0].job}` : `${items.length} payment alerts for ${m.tradingName}`,
    `<p>Hi ${esc(m.contactName)},</p>
<p>Your payment tracker has spotted ${items.length === 1 ? 'something' : 'some things'} that need${items.length === 1 ? 's' : ''} attention:</p>
<ul>${list}</ul>
<p>Each job page has the right notice ready to download, filled in with the dates and amounts.</p>
<p>${button(`${siteUrl()}/account/${m.businessId}/payments`, 'Open my payment tracker')}</p>`,
    'payment-alert'
  );
}

// ---------------------------------------------------------------
// Team and training, and shortlist alerts
// ---------------------------------------------------------------
export type TeamReminder = { person: string; card: string; expiry: string; days: number };

/** Daily, grouped per member: cards and courses expiring in 60 or 30 days, or just expired. */
export async function emailTeamReminders(m: { email: string; contactName: string; tradingName: string; businessId: string }, items: TeamReminder[]) {
  const expired = items.filter((i) => i.days < 0);
  const subject = items.length === 1
    ? `${items[0].person}'s ${items[0].card} ${items[0].days < 0 ? 'has expired' : `expires in ${items[0].days} days`}`
    : `${items.length} training renewals${expired.length ? `, ${expired.length} expired` : ' coming up'}`;
  const line = (i: TeamReminder) => `<li><strong>${esc(i.person)}</strong>: ${esc(i.card)} ${i.days < 0 ? `expired on ${ukDate(i.expiry)}` : `expires on ${ukDate(i.expiry)} (in ${i.days} day${i.days === 1 ? '' : 's'})`}.</li>`;
  await send(
    m.email,
    subject,
    `<p>Hi ${esc(m.contactName)},</p>
<p>These cards and courses for <strong>${esc(m.tradingName)}</strong> need renewing:</p>
<ul>${items.map(line).join('')}</ul>
<p>Courses and card tests can book up weeks ahead, so it is worth booking now. Once renewed, update the expiry date and your training matrix updates by itself.</p>
<p>${button(`${siteUrl()}/account/${m.businessId}/team`, 'Open team and training')}</p>`,
    'team-reminder'
  );
}

export type ShortlistChange = { businessId: string; tradingName: string; line: string; tone: 'good' | 'bad' | 'warn' };

/** Daily digest to a contractor: paperwork changes for trades on their shortlist. */
export async function emailShortlistAlerts(to: string[], company: string, changes: ShortlistChange[]) {
  if (!to.length || !changes.length) return;
  const bad = changes.filter((c) => c.tone === 'bad').length;
  const names = [...new Set(changes.map((c) => c.tradingName))];
  const subject = names.length === 1
    ? `${names[0]}: ${changes[0].line.replace(/\.$/, '')}`
    : `Shortlist update: ${names.length} trades${bad ? `, ${bad} lapsed` : ''}`;
  const byTrade = names.map((n) => {
    const mine = changes.filter((c) => c.tradingName === n);
    return `<p><a href="${siteUrl()}/b/${mine[0].businessId}"><strong>${esc(n)}</strong></a><br>${mine.map((c) => `${c.tone === 'bad' ? '&#10007;' : c.tone === 'good' ? '&#10003;' : '!'} ${esc(c.line)}`).join('<br>')}</p>`;
  }).join('');
  await send(
    to,
    subject,
    `<p>Paperwork has changed for ${names.length === 1 ? 'a trade' : 'trades'} on the ${esc(company)} shortlist:</p>
${byTrade}
<p>We check insurance and accreditation certificates by hand before showing them as in date.</p>
<p>${button(`${siteUrl()}/contractor/shortlist`, 'Open your shortlist')}</p>
<p style="color:#777;font-size:13px">You can turn these emails off on your shortlist page.</p>`,
    'shortlist-alert'
  );
}

/** Someone registered interest in the retention bond and defects cover scheme. */
export async function emailAdminRetentionInterest(e: { name: string; business: string | null; email: string; band: string | null; wants: string[] }) {
  await send(
    adminList(),
    `Retention scheme interest: ${e.business ?? e.name}`,
    `<p><strong>${esc(e.name)}</strong>${e.business ? ` from ${esc(e.business)}` : ''} (${esc(e.email)}) registered interest.</p>
<ul>${e.wants.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
${e.band ? `<p>Retention held: ${esc(e.band)}</p>` : ''}
<p><a href="${siteUrl()}/admin/resources">See all enquiries</a></p>`,
    'retention-admin'
  );
}

// ---------------------------------------------------------------
// Job seekers
// ---------------------------------------------------------------
/** Sent when someone starts (or comes back to) a free job seeker profile. */
export async function emailSeekerWelcome(to: string, firstName: string, link: string, minutes: number, returning: boolean) {
  await send(
    to,
    returning ? 'Your link to your job seeker profile' : 'Finish your free job seeker profile',
    `<p>Hi ${esc(firstName)},</p>
<p>${returning ? 'Here is your link to log in and update your job seeker profile.' : 'Thanks for starting a job seeker profile on The Little Green Book. Use the link below to add your experience, skills, cards and availability, then publish it.'}</p>
<p>${button(link, returning ? 'Log in' : 'Finish my profile')}</p>
<p>The link works once and expires in ${minutes} minutes. After that you can always get a new one from the log in page.</p>
<p>Your profile is free. Landscaping firms and main contractors who use the site can see it once you publish it, and you can pause or delete it at any time.</p>`,
    'seeker-welcome'
  );
}

/** Admin: a job seeker profile has just gone live. */
export async function emailAdminNewSeeker(s: { id: string; name: string; headline: string | null; area: string | null; needsApproval?: boolean }) {
  await send(
    adminList(),
    s.needsApproval ? `Job seeker profile to approve: ${s.name}` : `New job seeker profile: ${s.name}`,
    `<p><strong>${esc(s.name)}</strong>${s.area ? ` (${esc(s.area)})` : ''} ${s.needsApproval ? 'has sent a job seeker profile for approval. It is not on the board until you approve it.' : 'published a job seeker profile.'}</p>
${s.headline ? `<p>${esc(s.headline)}</p>` : ''}
<p><a href="${siteUrl()}/admin/workers">${s.needsApproval ? 'Review and approve it in admin' : 'Manage profiles in admin'}</a>.</p>`,
    'seeker-admin'
  );
}

/** Admin approved the profile: it is on the board. */
export async function emailSeekerApproved(to: string, firstName: string, days: number) {
  await send(
    to,
    'Your job seeker profile is live',
    `<p>Hi ${esc(firstName)},</p>
<p>Your profile has been checked and is now live on our <a href="${siteUrl()}/recruitment">Recruitment</a> page. Employers can find you for the next ${days} days, and you can keep it live from your account.</p>
<p><a href="${siteUrl()}/seeker">Open my profile</a></p>`,
    'seeker-approved'
  );
}

/** Admin did not approve the profile. */
export async function emailSeekerNotApproved(to: string, firstName: string, reason: string | null) {
  await send(
    to,
    'Your job seeker profile was not approved',
    `<p>Hi ${esc(firstName)},</p>
<p>Sorry, we could not approve your job seeker profile this time.</p>
${reason ? `<p>${esc(reason)}</p>` : ''}
<p>If you think this is a mistake, reply to this email and we will take another look.</p>`,
    'seeker-rejected'
  );
}

/** A week before a profile drops off the board. */
export async function emailSeekerExpiring(to: string, firstName: string, expires: string, views: number) {
  await send(
    to,
    'Your job seeker profile comes off the board next week',
    `<p>Hi ${esc(firstName)},</p>
<p>Your profile on The Little Green Book will stop showing on ${ukDate(expires)}.${views ? ` Employers have looked at it ${views} time${views === 1 ? '' : 's'} so far.` : ''}</p>
<p>If you are still looking, log in and press <strong>Keep it live</strong>. Check your availability dates while you are there. If you have found work, you do not need to do anything.</p>
<p>${button(`${siteUrl()}/login?next=/seeker`, 'Keep my profile live')}</p>`,
    'seeker-expiring'
  );
}

/** Admin: someone reported a job seeker profile. */
export async function emailAdminSeekerReport(s: { id: string; name: string }, by: string, reason: string) {
  await send(
    adminList(),
    `Job seeker profile reported: ${s.name}`,
    `<p><strong>${esc(by)}</strong> reported the profile for <strong>${esc(s.name)}</strong>.</p>
<p>${esc(reason).replace(/\n/g, '<br>')}</p>
<p><a href="${siteUrl()}/recruitment/${s.id}">View the profile</a> or <a href="${siteUrl()}/admin/workers">remove it in admin</a>.</p>`,
    'seeker-report'
  );
}

// ---------- Estimates ----------

const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export type PriceRequestMail = { reference: string; tradingName: string; area: string | null; lines: number; closesAt: string; neededBy: string | null; summary: string[] };

/** To a supplier: a member wants prices. The link works without a password. */
export async function emailSupplierPriceRequest(to: string, supplierName: string, r: PriceRequestMail, link: string) {
  await send(
    to,
    `Estimate request from ${r.tradingName}: ${r.lines} item${r.lines === 1 ? '' : 's'}${r.area ? ` to ${r.area}` : ''}`,
    `<p>Hello ${esc(supplierName)},</p>
<p><strong>${esc(r.tradingName)}</strong>, a landscaping firm listed on The Little Green Book, would like prices for ${r.lines} item${r.lines === 1 ? '' : 's'}${r.area ? ` delivered to ${esc(r.area)}` : ''}.</p>
<p>${r.summary.map(esc).join('<br>')}${r.lines > r.summary.length ? `<br>and ${r.lines - r.summary.length} more` : ''}</p>
<p>Reference: ${esc(r.reference)}<br>
${r.neededBy ? `Needed by: ${esc(ukDate(r.neededBy))}<br>` : ''}Prices wanted by: <strong>${esc(dateTime(r.closesAt))}</strong></p>
<p>${button(link, 'See the full list and price it')}</p>
<p style="color:#777;font-size:13px">No login needed: the button takes you straight to this request. Price what you can, offer alternatives where you are short, or tell them you cannot give an estimate. Please keep this email, as the link is only for you.</p>`,
    'quote-request'
  );
}

export async function emailSupplierQuoteReminder(to: string, supplierName: string, reference: string, tradingName: string, closesAt: string, link: string) {
  await send(
    to,
    `Reminder: prices for ${tradingName} wanted by ${dateTime(closesAt)}`,
    `<p>Hello ${esc(supplierName)},</p>
<p>${esc(tradingName)} is still waiting for your prices for <strong>${esc(reference)}</strong>. Prices are wanted by ${esc(dateTime(closesAt))}.</p>
<p>${button(link, 'Price the list')}</p>
<p style="color:#777;font-size:13px">If you cannot supply this one, press "We cannot give an estimate for this one" on the page and we will not remind you again.</p>`,
    'quote-reminder'
  );
}

export async function emailMemberQuoteIn(to: string, contactName: string, reference: string, supplierName: string, quoted: number, invited: number, url: string) {
  await send(
    to,
    `${supplierName} has priced ${reference}`,
    `<p>Hi ${esc(contactName)},</p>
<p><strong>${esc(supplierName)}</strong> has sent prices for <strong>${esc(reference)}</strong>. That is ${quoted} of ${invited} supplier${invited === 1 ? '' : 's'} so far.</p>
<p>${button(url, 'Compare prices')}</p>`,
    'quote-in'
  );
}

export async function emailMemberQuotesClosed(to: string, contactName: string, reference: string, quoted: number, invited: number, url: string) {
  await send(
    to,
    quoted ? `Your prices are in: ${reference}` : `No prices came back for ${reference}`,
    `<p>Hi ${esc(contactName)},</p>
<p>The deadline for <strong>${esc(reference)}</strong> has passed. ${quoted} of ${invited} supplier${invited === 1 ? '' : 's'} sent prices.${quoted ? ' Compare them side by side and accept the one you want.' : ' You can send the list again to more suppliers from the request page.'}</p>
<p>${button(url, quoted ? 'Compare prices' : 'Open the request')}</p>`,
    'quote-closed'
  );
}

export type WonContact = { tradingName: string; contactName: string; email: string; phone: string | null; deliveryPostcode: string; neededBy: string | null; deliveryNotes: string | null };

export async function emailSupplierWon(to: string, supplierName: string, reference: string, c: WonContact, link: string) {
  await send(
    to,
    `${c.tradingName} has accepted your prices: ${reference}`,
    `<p>Hello ${esc(supplierName)},</p>
<p>Good news. <strong>${esc(c.tradingName)}</strong> has accepted your prices for <strong>${esc(reference)}</strong>. Please get in touch with them to confirm the order, delivery and payment.</p>
<p>${esc(c.contactName)}<br>
<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>${c.phone ? `<br>${esc(c.phone)}` : ''}<br>
Delivery to: ${esc(c.deliveryPostcode)}${c.neededBy ? `<br>Needed by: ${esc(ukDate(c.neededBy))}` : ''}</p>
${c.deliveryNotes ? `<p>Delivery notes: ${para(c.deliveryNotes)}</p>` : ''}
<p>${button(link, 'See your estimate')}</p>
<p style="color:#777;font-size:13px">The order is between you and the buyer. The Little Green Book does not take payment or deliveries. After delivery the buyer can rate you, and ratings show on your supplier listing.</p>`,
    'quote-won'
  );
}

export async function emailSupplierLost(to: string, supplierName: string, reference: string, tradingName: string) {
  await send(
    to,
    `${tradingName} has placed ${reference} elsewhere`,
    `<p>Hello ${esc(supplierName)},</p>
<p>Thank you for pricing <strong>${esc(reference)}</strong>. ${esc(tradingName)} has gone with another supplier this time.</p>`,
    'quote-lost'
  );
}

export async function emailAdminNewPriceRequest(r: { reference: string; tradingName: string; lines: number; suppliers: string[] }) {
  await send(
    adminList(),
    `Estimate request sent: ${r.tradingName}, ${r.reference}`,
    `<p><strong>${esc(r.tradingName)}</strong> sent an estimate request (${r.lines} item${r.lines === 1 ? '' : 's'}) to ${r.suppliers.length} supplier${r.suppliers.length === 1 ? '' : 's'}:</p>
<p>${r.suppliers.map(esc).join('<br>')}</p>`,
    'admin-quote'
  );
}

export async function emailAdminPriceRequestShort(r: { reference: string; tradingName: string; categories: string[]; postcode: string; found: number }) {
  await send(
    adminList(),
    `Not enough suppliers for an estimate request: ${r.tradingName}`,
    `<p><strong>${esc(r.tradingName)}</strong> tried to get prices for ${esc(r.categories.join(', '))} delivered to ${esc(r.postcode)}, and only ${r.found} supplier${r.found === 1 ? '' : 's'} taking estimate requests cover that.</p>
<p>Worth signing up more suppliers for that area. <a href="${siteUrl()}/admin/resources">Supplier admin</a></p>`,
    'admin-quote'
  );
}

/** To a supplier when we approve their listing. */
export async function emailSupplierApproved(to: string, name: string, wantsRequests: boolean) {
  await send(
    to,
    `${name} is now listed on The Little Green Book`,
    `<p>Hello,</p>
<p>Thanks for listing <strong>${esc(name)}</strong>. We have checked the details and you are now live on our supplier page, where landscaping firms can find you free of charge.</p>
<p>${button(`${siteUrl()}/suppliers`, 'See the supplier page')}</p>
${wantsRequests
    ? '<p>You asked to receive estimate requests from our members. We will be in touch shortly to confirm the email address they should go to and switch them on.</p>'
    : '<p>Our members can also send plant and material lists to suppliers for pricing, and compare the estimates side by side. If you would like to receive these estimate requests, just reply to this email.</p>'}
<p>If anything on your listing needs changing, reply to this email and we will update it.</p>`,
    'supplier-approved'
  );
}

// ---------- Member websites ----------

export type SiteEnquiryMail = { name: string; company: string | null; email: string; phone: string | null; postcode: string | null; kind: string | null; message: string };

/** To the member: someone used the enquiry form on their TLGB website. Reply goes straight to the enquirer. */
export async function emailMemberSiteEnquiry(to: string, tradingName: string, siteAddress: string, e: SiteEnquiryMail, accountUrl: string) {
  await send(
    to,
    `New enquiry from your website: ${e.name}${e.company ? `, ${e.company}` : ''}`,
    `<p>You have a new enquiry from your website <strong>${esc(siteAddress)}</strong>.</p>
<p><strong>${esc(e.name)}</strong>${e.company ? `<br>${esc(e.company)}` : ''}<br>
<a href="mailto:${esc(e.email)}">${esc(e.email)}</a>${e.phone ? `<br>${esc(e.phone)}` : ''}
${e.postcode ? `<br>Site postcode: ${esc(e.postcode)}` : ''}${e.kind ? `<br>Type of job: ${esc(e.kind)}` : ''}</p>
<p>${para(e.message)}</p>
<p>Reply to this email to answer ${esc(e.name)} directly.</p>
<p style="color:#777;font-size:13px">${esc(tradingName)}: your website enquiries are also listed in your <a href="${accountUrl}">Little Green Book account</a>.</p>`,
    'site-enquiry',
    e.email
  );
}

export async function emailAdminSitePublished(tradingName: string, address: string) {
  await send(adminList(), `Member website published: ${tradingName}`, `<p><strong>${esc(tradingName)}</strong> has published their website at <a href="https://${esc(address)}">${esc(address)}</a>.</p>`, 'admin-site');
}

export async function emailAdminSiteEnquiry(tradingName: string, address: string) {
  await send(adminList(), `Website enquiry sent to ${tradingName}`, `<p>Someone sent an enquiry through <a href="https://${esc(address)}">${esc(address)}</a>.</p>`, 'admin-site');
}

/** To the person who used a member's website enquiry form: a thank-you with a copy of what they sent. Replies go to the member. */
export async function emailEnquirerThanks(to: string, name: string, businessName: string, businessEmail: string, businessPhone: string | null, e: SiteEnquiryMail) {
  await send(
    to,
    `Thank you for your enquiry to ${businessName}`,
    `<p>Hello ${esc(name)},</p>
<p>Thank you for your enquiry. <strong>${esc(businessName)}</strong> has received your details and will be in touch shortly.</p>
<p>If you need to add anything, just reply to this email and it will go straight to them${businessPhone ? `, or call ${esc(businessPhone)}` : ''}.</p>
<p style="color:#555;margin-top:20px"><strong>Your enquiry</strong><br>
${e.company ? `${esc(e.company)}<br>` : ''}${e.postcode ? `Site postcode: ${esc(e.postcode)}<br>` : ''}${e.kind ? `Type of job: ${esc(e.kind)}<br>` : ''}</p>
<p style="color:#555">${para(e.message)}</p>
<p style="color:#777;font-size:13px">${esc(businessName)} is a Verified member of The Little Green Book, whose insurance and accreditations we check. This email was sent because your address was entered on their website enquiry form. If that was not you, you can ignore it.</p>`,
    'site-enquiry-thanks',
    businessEmail,
    businessName
  );
}

/** Someone joined the coming soon waiting list. */
export async function emailWaitlistWelcome(to: string, name: string) {
  const m = (await getPricing()).membership;
  const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;
  const offer = `${m.trial_days ? `<li><strong>${m.trial_days} days free</strong> to try everything</li>` : ''}
<li>then <strong>${pounds(Math.max(0, m.monthly - WAITLIST_OFFER.off))} a month for your first ${WAITLIST_OFFER.months} months</strong></li>
<li>then the standard monthly price at the time you join (${pounds(m.monthly)} today)</li>`;
  await send(
    to,
    'You are on the waiting list',
    `<p>Hi ${esc(name.split(' ')[0] || name)},</p>
<p>Thanks for joining the waiting list for The Little Green Book.</p>
<p>As a thank you for being early, here is what you get when we open:</p>
<ul>${offer}</ul>
<p>Before we open we will email your one-time code to this address, and you will be offered membership ahead of anyone else. The code is for monthly membership and can be used once.</p>
<p>If you did not sign up, you can ignore this email, or reply and we will remove your details.</p>
<p>The Little Green Book</p>`,
    'waitlist'
  );
}

/** Launch day: the invite to join as a founding member, with the waiting list code. */
export async function emailWaitlistInvite(to: string, name: string, type: 'trade' | 'supplier' | null, code: string, offer: string) {
  const supplier = type === 'supplier';
  const link = `${siteUrl()}${supplier ? '/suppliers/join' : '/join'}?${supplier ? '' : 'as=trade&'}code=${encodeURIComponent(code)}`;
  const m = (await getPricing()).membership;
  await send(
    to,
    'We are open. Your founding member invite',
    `<p>Hi ${esc(name.split(' ')[0] || name)},</p>
<p>The Little Green Book is now open, and because you joined the waiting list you are invited first, as a <strong>founding member</strong>.</p>
<p>Your code is <strong style="font-size:18px;letter-spacing:.06em">${esc(code)}</strong>${offer ? `: ${esc(offer)}` : ''}.${!supplier && m.trial_days ? ` Membership starts with ${m.trial_days} days free, so there is nothing to pay today.` : ''}</p>
<p>${button(link, supplier ? 'See supplier plans' : 'Join as a founding member')}</p>
<p>The button adds your code for you. It can be used once, so please do not pass it on.</p>
<p>If you no longer want to hear from us, reply to this email and we will remove your details.</p>
<p>The Little Green Book</p>`,
    'waitlist-invite'
  );
}

export async function emailAdminWaitlist(w: { name: string; business: string; email: string; phone: string; type?: string; source?: string }, total: number) {
  await send(
    adminList(),
    `Waiting list${w.type ? ` (${w.type.toLowerCase()})` : ''}: ${w.business}`,
    `<p><strong>${esc(w.name)}</strong> from <strong>${esc(w.business)}</strong> joined the waiting list${w.type ? ` as a <strong>${esc(w.type.toLowerCase())}</strong>` : ''}.</p>
<p>Email: ${esc(w.email)}<br>Phone: ${esc(w.phone)}${w.source ? `<br>Came from: ${esc(w.source)}` : ''}</p>
<p>${total} on the list so far. <a href="${siteUrl()}/admin/waitlist">See the list</a></p>`,
    'waitlist-admin'
  );
}

/** A new admin was added. The link lets them choose a password. */
export async function emailAdminInvite(to: string, name: string, invitedBy: string, link: string, hours: number) {
  await send(
    to,
    'You have been added as a TLGB admin',
    `<p>Hi ${esc(name.split(' ')[0] || name)},</p>
<p>${esc(invitedBy)} has added you as an admin on The Little Green Book.</p>
<p><a href="${esc(link)}">Choose your password</a></p>
<p>This link works once and runs out in ${hours} hours. After that, log in at <a href="${siteUrl()}/admin/login">${esc(siteUrl().replace(/^https?:\/\//, ''))}/admin/login</a> with this email address and your password.</p>
<p>If you were not expecting this, ignore this email.</p>`,
    'admin-invite'
  );
}

export async function emailAdminReset(to: string, name: string, link: string, minutes: number) {
  await send(
    to,
    'Reset your TLGB admin password',
    `<p>Hi ${esc(name.split(' ')[0] || name)},</p>
<p>Someone asked to reset the password for your TLGB admin login. If that was you, use this link to choose a new one:</p>
<p><a href="${esc(link)}">Choose a new password</a></p>
<p>The link works once and runs out in ${minutes} minutes. If you did not ask for this, ignore this email and your password stays the same.</p>`,
    'admin-reset'
  );
}

/** A new vacancy suits this job seeker's profile. */
export async function emailSeekerVacancy(to: string, first: string, v: { title: string; business: string; area: string; pay: string | null; url: string }) {
  await send(
    to,
    `New vacancy: ${v.title}${v.area ? ` (${v.area})` : ''}`,
    `<p>Hi ${esc(first)},</p>
<p>A vacancy has just been posted that matches your profile:</p>
<p><strong>${esc(v.title)}</strong><br>${esc(v.business)}${v.area ? `, ${esc(v.area)}` : ''}${v.pay ? `<br>${esc(v.pay)}` : ''}</p>
<p><a href="${esc(v.url)}">See the vacancy and how to apply</a></p>
<p class="muted">You get these emails because your job seeker profile is live. To stop them, untick "Email me vacancies that match my profile" on <a href="${siteUrl()}/seeker">your profile</a>.</p>`,
    'vacancy-match'
  );
}

/** New job seekers match an employer's saved search. */
export async function emailEmployerNewPeople(to: string, search: string, people: { headline: string; area: string; role: string; url: string }[], offUrl: string) {
  const list = people.slice(0, 25).map((p) => `<li><a href="${esc(p.url)}">${esc(p.headline)}</a>${p.role ? `, ${esc(p.role)}` : ''}${p.area ? `, ${esc(p.area)}` : ''}</li>`).join('');
  await send(
    to,
    `${people.length} new ${people.length === 1 ? 'person' : 'people'} looking for work: ${search}`,
    `<p>${people.length === 1 ? 'Someone new matches' : `${people.length} new people match`} your saved search on The Little Green Book (${esc(search)}):</p>
<ul>${list}</ul>
${people.length > 25 ? `<p>And ${people.length - 25} more on the <a href="${siteUrl()}/recruitment?tab=people">Recruitment page</a>.</p>` : ''}
<p>Log in to see their names and contact details.</p>
<p class="muted">To stop these emails for this search, <a href="${esc(offUrl)}">turn this alert off</a>.</p>`,
    'people-match'
  );
}

export async function emailAdminVacancy(business: string, title: string, id: string) {
  await send(
    adminList(),
    `New vacancy: ${title}`,
    `<p><strong>${esc(business)}</strong> posted a vacancy: ${esc(title)}.</p>
<p><a href="${siteUrl()}/recruitment/vacancies/${id}">See it</a> or <a href="${siteUrl()}/admin/vacancies">manage vacancies in admin</a>.</p>`,
    'vacancy-admin'
  );
}

/** Someone started signing up yesterday and has not finished. Sent once. */
export async function emailSignupNudge(to: string, name: string, business: string, stage: 'plan' | 'details', link: string, stuckLink: string, n: number, stopLink: string | null = null) {
  const first = name.split(' ')[0];
  const subject = n === 1 ? `${business}: you are one step away` : n === 2 ? `${business}: still want to be in the book?` : n === 3 ? `${business}: a week in, still waiting for you` : `${business}: your listing is still waiting`;
  const opener = n === 1
    ? `You started listing <strong>${esc(business)}</strong> on The Little Green Book but did not quite finish.`
    : n === 2
      ? `A couple of days ago you started listing <strong>${esc(business)}</strong> on The Little Green Book. It is still waiting for you, and takes about ten minutes to finish.`
      : n === 3
        ? `It has been a week since you started listing <strong>${esc(business)}</strong>. Everything you entered is saved, and it is a few minutes to finish.`
        : `Your listing for <strong>${esc(business)}</strong> is still saved and waiting. Main contractors search the book every week, and you are not in it yet.`;
  await send(
    to,
    subject,
    `<p>Hi${first ? ` ${esc(first)}` : ''},</p>
<p>${opener}</p>
<p>${stage === 'plan'
      ? 'The next step is choosing your plan: a free listing, or verified membership with 30 days free.'
      : 'The next step is adding your details (insurance, accreditations and the work you do) and sending them to us to check. Your answers save as you go, so you can pick up where you left off.'}</p>
<p><a href="${esc(link)}" style="display:inline-block;background:#163f27;color:#fff;padding:12px 20px;text-decoration:none;border-radius:6px;font-weight:600">Carry on where you left off</a></p>
<p class="small">That button logs you in on its own for the next ${3} days, no password needed.</p>
<p><strong>Stuck, or not sure what we need?</strong> Press the button below and one of us will get in touch, or just reply to this email. We check every listing by hand, so a real person reads it.</p>
<p><a href="${esc(stuckLink)}" style="display:inline-block;border:2px solid #163f27;color:#163f27;padding:10px 18px;text-decoration:none;border-radius:6px;font-weight:600">I'm stuck, please help</a></p>
${stopLink ? `<p class="small">Changed your mind? <a href="${esc(stopLink)}">Stop these reminders</a> and we will leave you be. Your account stays open if you ever want it.</p>` : '<p>If you have changed your mind, you can ignore this and we will stop after a few reminders.</p>'}
<p>Not ready to list yet? You are welcome to join our free <a href="${FB_GROUP_URL}">Facebook group for trades</a> in the meantime.</p>
<p>Ed and Trudy<br>The Little Green Book<br>admin@tlgb.co.uk</p>`,
    'signup-nudge'
  );
}

/** Someone pressed "I'm stuck" in a sign-up reminder. */
export async function emailAdminStuck(b: { id: string; trading_name: string; email: string; contact_name: string | null }, note: string) {
  await send(
    adminList(),
    `Stuck at sign-up: ${b.trading_name}`,
    `<p><strong>${esc(b.trading_name)}</strong> (${esc(b.contact_name ?? '')}, ${esc(b.email)}) pressed "I'm stuck" in a sign-up reminder.</p>
${note ? `<p>They said:</p><blockquote>${esc(note)}</blockquote>` : '<p>They did not add a note.</p>'}
<p>Reminders to them have stopped until you mark it handled.</p>
<p><a href="${siteUrl()}/admin/${b.id}">Open in admin</a> · <a href="mailto:${esc(b.email)}">Email them</a></p>`,
    'admin-stuck',
    b.email
  );
}

/** One or more parts of the daily job failed. */
export async function emailAdminJobFailures(failures: { job: string; error: string }[]) {
  await send(
    adminList(),
    `Daily job: ${failures.length} part${failures.length === 1 ? '' : 's'} failed`,
    `<p>This morning's automatic job ran, but these parts failed:</p>
<ul>${failures.map((f) => `<li><strong>${esc(f.job)}</strong>: ${esc(f.error.slice(0, 300))}</li>`).join('')}</ul>
<p>Everything else ran as normal. Each part tries again tomorrow. If the same part fails two days running, it needs looking at.</p>`,
    'job-failure'
  );
}

// ---------------------------------------------------------------
// Recruitment agencies
// ---------------------------------------------------------------
export async function emailAdminNewAgency(a: { id: string; name: string; companyNumber: string | null; website: string | null; contact: string; email: string; domainNote: string }) {
  await send(
    adminList(),
    `Recruitment agency to approve: ${a.name}`,
    `<p>A recruitment agency has asked to join.</p>
<p><strong>${esc(a.name)}</strong>${a.companyNumber ? ` (company ${esc(a.companyNumber)})` : ''}<br>
${esc(a.contact)} (${esc(a.email)})<br>
${a.website ? `Website: ${esc(a.website)}<br>` : ''}${esc(a.domainNote)}</p>
<p>${button(`${siteUrl()}/admin/agencies`, 'Review in admin')}</p>`,
    'admin-agency'
  );
}

export async function emailAgencyReceived(to: string, name: string, company: string) {
  await send(
    to,
    'We have your recruitment agency request',
    `<p>Hi ${esc(name)},</p>
<p>Thanks for registering <strong>${esc(company)}</strong> on The Little Green Book.</p>
<p>Once your annual plan is paid, we check your agency within 48 hours and email you. If we cannot approve you, we refund your payment in full. You can log in now to see your dashboard and your own link for job seekers.</p>
<p>${button(`${siteUrl()}/login?next=/recruiter`, 'Log in')}</p>`,
    'agency-received'
  );
}

export async function emailAgencyDecision(to: string, name: string, company: string, approved: boolean, reason?: string | null) {
  await send(
    to,
    approved ? `${company} is approved on The Little Green Book` : `Your recruitment agency request for ${company}`,
    approved
      ? `<p>Hi ${esc(name)},</p>
<p>Good news: <strong>${esc(company)}</strong> is approved. You can now post vacancies, search people looking for work, and share your own link so job seekers you bring to the Book earn you free vacancy credits.</p>
<p>${button(`${siteUrl()}/login?next=/recruiter`, 'Go to my dashboard')}</p>`
      : `<p>Hi ${esc(name)},</p>
<p>We could not approve the recruitment agency account for <strong>${esc(company)}</strong>.</p>
${reason ? `<p>Reason: ${para(reason)}</p>` : ''}
<p>If you think this is a mistake, reply to this email.</p>`,
    approved ? 'agency-approved' : 'agency-rejected'
  );
}

export async function emailAdminAgencyVacancy(agency: string, title: string) {
  await send(
    adminList(),
    `Agency vacancy to approve: ${title}`,
    `<p><strong>${esc(agency)}</strong> has submitted a vacancy for approval: ${esc(title)}.</p>
<p>${button(`${siteUrl()}/admin/agencies#vacancies`, 'Review in admin')}</p>`,
    'admin-agency-vacancy'
  );
}

export async function emailAgencyVacancyDecision(to: string, name: string, title: string, approved: boolean, vacancyId: string, reason?: string | null) {
  await send(
    to,
    approved ? `Your vacancy is live: ${title}` : `Your vacancy was not approved: ${title}`,
    approved
      ? `<p>Hi ${esc(name)},</p>
<p>Your vacancy <strong>${esc(title)}</strong> is approved and live. Matching job seekers are being emailed now.</p>
<p>${button(`${siteUrl()}/recruitment/vacancies/${vacancyId}`, 'See the vacancy')}</p>`
      : `<p>Hi ${esc(name)},</p>
<p>We could not approve your vacancy <strong>${esc(title)}</strong>, and the credit has been returned to your account.</p>
${reason ? `<p>Reason: ${para(reason)}</p>` : ''}
<p>You can edit it and send it again.</p>
<p>${button(`${siteUrl()}/recruiter/vacancies`, 'Open my vacancies')}</p>`,
    approved ? 'agency-vacancy-approved' : 'agency-vacancy-rejected'
  );
}


// ---------- Document signing ----------

/** A signer is asked to sign. The link is private to them. */
export async function emailSigningRequest(m: { to: string; name: string; sender: string; title: string; message: string | null; link: string; expires: string }) {
  await send(
    m.to,
    `${m.sender} has asked you to sign: ${m.title}`,
    `<p>Hello ${esc(m.name.split(' ')[0])},</p>
<p><strong>${esc(m.sender)}</strong> has asked you to read and sign <strong>${esc(m.title)}</strong>.</p>
${m.message ? `<p style="border-left:3px solid #ccc;padding-left:10px;color:#444">${esc(m.message).replace(/\n/g, '<br>')}</p>` : ''}
<p><a href="${esc(m.link)}">Open the document and sign</a></p>
<p>This link is just for you, so please do not forward it. It stops working on ${esc(m.expires)}.</p>
<p>The Little Green Book only runs the signing. We did not write the document and we are not a party to it. If you are not expecting it, ignore this email.</p>`,
    'signing-request',
    m.sender.includes('@') ? m.sender : TLGB_EMAIL,
    'The Little Green Book signing'
  );
}

export async function emailSigningReminder(m: { to: string; name: string; sender: string; title: string; link: string }) {
  await send(
    m.to,
    `Reminder: please sign ${m.title}`,
    `<p>Hello ${esc(m.name.split(' ')[0])},</p>
<p>A reminder that <strong>${esc(m.sender)}</strong> is waiting for you to sign <strong>${esc(m.title)}</strong>.</p>
<p><a href="${esc(m.link)}">Open the document and sign</a></p>`,
    'signing-reminder',
    TLGB_EMAIL,
    'The Little Green Book signing'
  );
}

/** Everyone gets the finished PDF with its certificate. */
export async function emailSigningComplete(m: { to: string[]; title: string; pdf: Buffer; fileName: string }) {
  await send(
    m.to,
    `Signed by everyone: ${m.title}`,
    `<p><strong>${esc(m.title)}</strong> has now been signed by everyone.</p>
<p>The signed copy is attached. It includes a signature page and a certificate showing who signed and when. Please keep it safe: we keep a copy, but it is yours to store.</p>`,
    'signing-complete',
    TLGB_EMAIL,
    'The Little Green Book signing',
    [{ content: m.pdf.toString('base64'), filename: m.fileName, type: 'application/pdf', disposition: 'attachment' }]
  );
}

export async function emailSigningDeclined(m: { to: string; title: string; who: string; reason: string | null }) {
  await send(
    m.to,
    `${m.who} declined to sign: ${m.title}`,
    `<p><strong>${esc(m.who)}</strong> has declined to sign <strong>${esc(m.title)}</strong>.</p>
${m.reason ? `<p>Their reason: ${esc(m.reason).replace(/\n/g, '<br>')}</p>` : ''}
<p>The other signers can no longer sign this version. You can upload a corrected document and send it again.</p>`,
    'signing-declined',
    TLGB_EMAIL,
    'The Little Green Book signing'
  );
}

/** Tells us when someone ticks that they would like to write an article. */
export async function emailAdminContributor(m: { name: string; email: string; business?: string; website?: string }) {
  await send(
    CONTACT_RECIPIENTS,
    `Newsletter: ${m.name} would like to write an article`,
    `<p><strong>${esc(m.name)}</strong> ticked that they are interested in writing an article for the newsletter.</p>
<p>Email: <a href="mailto:${esc(m.email)}">${esc(m.email)}</a><br>
Business: ${esc(m.business || 'not given')}<br>
Website: ${esc(m.website || 'not given')}</p>
<p>Reply to this email to get in touch with them. The list is also in admin under Newsletter.</p>`,
    'newsletter-contributor',
    m.email
  );
}

/** Double opt-in: the person must press the button before they are added to the newsletter. */
export async function emailNewsletterConfirm(to: string, name: string, token: string) {
  const link = `https://tlgb.co.uk/newsletter/confirm?t=${encodeURIComponent(token)}`;
  await send(
    to,
    'Please confirm your email address',
    `<p>Hi ${esc(name.split(' ')[0] || name)},</p>
<p>Thanks for signing up to the Little Green Book newsletter. Please press the button to confirm your email address.</p>
<p><a href="${link}" style="display:inline-block;background:#163f27;color:#ffffff;padding:12px 22px;text-decoration:none;border-radius:4px;font-weight:bold">Confirm my subscription</a></p>
<p>You will not get the newsletter until you do. If you did not sign up, ignore this email and nothing will happen.</p>`,
    'newsletter-confirm'
  );
}

/** Weekly recheck found listed companies whose Companies House picture got worse. */
export async function emailAdminRiskChanges(rows: { id: string; name: string; from: string; to: string; flags: string[] }[]) {
  if (!rows.length) return;
  await send(
    adminList(),
    `Risk check: ${rows.length} member${rows.length === 1 ? '' : 's'} changed`,
    `<p>The weekly Companies House check found these changes.</p>
${rows.map((r) => `<p><strong>${esc(r.name)}</strong>: ${esc(r.from)} to <strong>${esc(r.to)}</strong><br>${r.flags.map(esc).join('<br>')}<br><a href="${siteUrl()}/admin/${r.id}">Open in admin</a></p>`).join('')}
<p>This is from public Companies House data only. It is not a credit check and does not include CCJs.</p>`,
    'admin-risk'
  );
}

export async function emailPartnerWelcome(to: string, name: string, code: string, link: string, dashboard: string, monthly: string, yearly: string) {
  await send(
    to,
    'Your Little Green Book partner link',
    `<p>Hi ${esc(name)},</p>
<p>You are set up as a partner of The Little Green Book.</p>
<p><strong>Your link to share with trades:</strong><br><a href="${link}">${link}</a><br>Trades can also type your code, <strong>${esc(code)}</strong>, when they sign up.</p>
<p><strong>What you earn:</strong> ${monthly} for each paid monthly payment and ${yearly} for each paid yearly payment from a trade you introduce. Nothing is earned during a free trial. Payments are made monthly by bank transfer once you are owed £25 or more.</p>
<p><strong>Your private dashboard</strong> shows visits, sign-ups and what you are owed. Anyone with this link can see it, so please keep it to yourself:<br><a href="${dashboard}">${dashboard}</a></p>
<p>Any questions, just reply to this email.</p>`,
    'partner-welcome'
  );
}
