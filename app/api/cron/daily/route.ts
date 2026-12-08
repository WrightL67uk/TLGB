import { NextRequest, NextResponse } from 'next/server';
import { runExpiryJob } from '@/lib/expiryJob';
import { importLeads } from '@/lib/leads';
import { geocodeSuppliers } from '@/lib/suppliers';
import { syncOverdueMemberships } from '@/lib/billingSync';
import { runComplianceReminders, runPqqReminders, runDataCleanup } from '@/lib/complianceJob';
import { runPaymentReminders } from '@/lib/paymentJob';
import { runTeamReminders } from '@/lib/teamJob';
import { runShortlistAlerts } from '@/lib/shortlistJob';
import { runSeekerHousekeeping } from '@/lib/seekerJob';
import { runRecruitAlerts } from '@/lib/recruitJob';
import { runLeadAlerts } from '@/lib/leadAlertJob';
import { runQuoteJob } from '@/lib/quoteJob';
import { db } from '@/lib/supabase';
import { runSignupNudges } from '@/lib/nudgeJob';
import { runFreeFollowups } from '@/lib/freeFollowupJob';
import { demoAutoOff } from '@/lib/demoAccounts';
import { emailAdminJobFailures, emailAdminRiskChanges } from '@/lib/email';
import { runRiskRechecks } from '@/lib/riskCheck';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/** The one daily job (see vercel.json): fetch new leads, send reminders and alerts, tidy up. */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const out: Record<string, unknown> = {};
  const failures: { job: string; error: string }[] = [];
  // Each part runs on its own: one failing does not stop the rest, and failures are emailed to admin.
  const run = async (key: string, job: string, fn: () => Promise<unknown>) => {
    try { out[key] = await fn(); } catch (err) {
      console.error(`daily: ${job} failed`, err);
      out[key] = 'failed';
      failures.push({ job, error: err instanceof Error ? err.message : String(err) });
    }
  };
  // Mondays: recheck every listed limited company at Companies House and report any that got worse
  if (new Date().getUTCDay() === 1 || req.nextUrl.searchParams.get('risk') === '1') {
    await run('risk', 'Companies House risk recheck', async () => { const r = await runRiskRechecks(); await emailAdminRiskChanges(r.worsened); return r; });
  }

  // Look further back after a bad day, so a source that was down catches up
  const lastRun = (await db().from('site_settings').select('value').eq('key', 'leads_status').maybeSingle()).data?.value as { sources?: Record<string, { ok: boolean }> } | undefined;
  const hadFailure = Object.values(lastRun?.sources ?? {}).some((x) => !x.ok);
  const leadDays = Math.min(30, Math.max(1, Number(req.nextUrl.searchParams.get('days')) || (hadFailure ? 14 : 3)));
  await run('leads', 'Fetching tenders (leads)', async () => {
    const r = await importLeads({ days: leadDays });
    for (const [k, v] of Object.entries(r.bySource)) if (typeof v === 'string') failures.push({ job: `Leads source: ${k}`, error: v });
    return r;
  });
  await run('leadAlerts', 'Public tender emails to members', runLeadAlerts);
  await run('expiryFlags', 'Insurance and accreditation expiry reminders', runExpiryJob);
  await run('suppliersPlaced', 'Placing suppliers on the map', geocodeSuppliers);
  await run('membershipsSynced', 'Checking memberships with Stripe', syncOverdueMemberships);
  await run('packReminders', 'Compliance pack reminders', runComplianceReminders);
  await run('pqqReminders', 'PQQ reminders', runPqqReminders);
  await run('paymentAlerts', 'Payment tracker alerts', runPaymentReminders);
  await run('teamReminders', 'Team card reminders', runTeamReminders);
  await run('shortlistAlerts', 'Contractor shortlist alerts', runShortlistAlerts);
  await run('seekers', 'Job seeker housekeeping', runSeekerHousekeeping);
  await run('recruit', 'Recruitment match emails', runRecruitAlerts);
  await run('freeFollowups', 'Free listing follow-up email', runFreeFollowups);
  await run('demoAutoOff', 'Switch off demo accounts', demoAutoOff);
  await run('signupNudges', 'Unfinished sign-up reminders', runSignupNudges);
  await run('siteEnquiriesDeleted', 'Clearing old enquiries', async () => {
    const { count, error } = await db().from('site_enquiries').delete({ count: 'exact' }).lt('created_at', new Date(Date.now() - 730 * 86_400_000).toISOString());
    if (error) throw new Error(error.message);
    return count ?? 0;
  });
  await run('quotes', 'Estimates', runQuoteJob);
  await run('cleanup', 'Data clean-up', runDataCleanup);
  if (failures.length) await emailAdminJobFailures(failures).catch((e) => console.error('daily: failure email failed', e));
  return NextResponse.json({ ok: failures.length === 0, ...out });
}
