import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import { env, siteUrl } from './config';

// The unsubscribe link in an email about our services. It is signed, so only the person sent it can use it,
// and it does not expire.
const sign = (id: string) => createHmac('sha256', env('SUPABASE_SERVICE_ROLE_KEY')).update(`opt-out:${id}`).digest('hex').slice(0, 32);

export const optOutUrl = (businessId: string) => `${siteUrl()}/unsubscribe?b=${businessId}&k=${sign(businessId)}`;

export function validOptOut(id: string, key: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f]{32}$/.test(key)) return false;
  return timingSafeEqual(Buffer.from(sign(id)), Buffer.from(key));
}
