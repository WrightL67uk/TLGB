import 'server-only';
import { siteUrl } from './config';
import { emailPartnerWelcome } from './email';
import { pounds, type Partner } from './partners';

/** The partner's link, private dashboard and rates, from admin@tlgb.co.uk. */
export const sendPartnerWelcome = (p: Partner) =>
  emailPartnerWelcome(p.email, p.name, p.code, `${siteUrl()}/p/${p.code}`, `${siteUrl()}/partner/${p.dashboard_token}`, pounds(p.monthly_pence), pounds(p.yearly_pence));
