import 'server-only';
import { createHash, randomBytes } from 'crypto';
import { db } from './supabase';
import { siteUrl } from './config';

export const origin = () => siteUrl().replace(/\/$/, '');
export const MEMBER_MCP_URL = () => `${origin()}/mcp/member`;
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const token = () => randomBytes(32).toString('base64url');
const ACCESS_MIN = 60;
const REFRESH_DAYS = 30;

/** Redirect targets must be https, or a local address for desktop tools. */
export function okRedirect(u: string) {
  try {
    const x = new URL(u);
    if (x.hash) return false;
    if (x.protocol === 'https:') return true;
    return x.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(x.hostname);
  } catch { return false; }
}

export async function registerClient(name: string, uris: string[]) {
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count } = await db().from('oauth_clients').select('client_id', { count: 'exact', head: true }).gte('created_at', since);
  if ((count ?? 0) >= 60) throw new Error('too many registrations');
  const id = `tlgb_${randomBytes(16).toString('base64url')}`;
  const { error } = await db().from('oauth_clients').insert({ client_id: id, client_name: name.slice(0, 80) || 'AI assistant', redirect_uris: uris });
  if (error) throw error;
  return id;
}

export async function getClient(id: string) {
  if (!id || id.length > 80) return null;
  const { data } = await db().from('oauth_clients').select('client_id, client_name, redirect_uris').eq('client_id', id).maybeSingle();
  return data as { client_id: string; client_name: string; redirect_uris: string[] } | null;
}

export async function saveRequest(p: { client_id: string; redirect_uri: string; state: string | null; code_challenge: string }) {
  const id = randomBytes(16).toString('base64url');
  const { error } = await db().from('oauth_requests').insert({ id, ...p, expires_at: new Date(Date.now() + 20 * 60_000).toISOString() });
  if (error) throw error;
  return id;
}

export async function getRequest(id: string) {
  if (!id || id.length > 60) return null;
  const { data } = await db().from('oauth_requests').select('*').eq('id', id).gt('expires_at', new Date().toISOString()).maybeSingle();
  return data as { id: string; client_id: string; redirect_uri: string; state: string | null; code_challenge: string } | null;
}

export async function issueCode(req: { client_id: string; redirect_uri: string; code_challenge: string }, email: string) {
  const code = token();
  const { error } = await db().from('oauth_codes').insert({
    code_hash: hash(code), client_id: req.client_id, email, redirect_uri: req.redirect_uri,
    code_challenge: req.code_challenge, expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
  });
  if (error) throw error;
  return code;
}

async function mint(clientId: string, email: string, keepRefreshUntil?: string) {
  const access = token(), refresh = token();
  const { error } = await db().from('oauth_tokens').insert({
    access_hash: hash(access), refresh_hash: hash(refresh), client_id: clientId, email,
    access_expires_at: new Date(Date.now() + ACCESS_MIN * 60_000).toISOString(),
    refresh_expires_at: keepRefreshUntil ?? new Date(Date.now() + REFRESH_DAYS * 86_400_000).toISOString(),
  });
  if (error) throw error;
  return { access_token: access, token_type: 'Bearer', expires_in: ACCESS_MIN * 60, refresh_token: refresh };
}

const s256 = (verifier: string) => createHash('sha256').update(verifier).digest('base64url');

export async function exchangeCode(p: { code: string; client_id: string; redirect_uri: string; code_verifier: string }) {
  if (!p.code || p.code.length > 100 || !p.code_verifier || p.code_verifier.length < 43 || p.code_verifier.length > 128) return null;
  const { data } = await db().from('oauth_codes').update({ used_at: new Date().toISOString() })
    .eq('code_hash', hash(p.code)).is('used_at', null).gt('expires_at', new Date().toISOString()).select('*').maybeSingle();
  if (!data || data.client_id !== p.client_id || data.redirect_uri !== p.redirect_uri || data.code_challenge !== s256(p.code_verifier)) return null;
  return mint(data.client_id, data.email);
}

export async function refresh(p: { refresh_token: string; client_id: string }) {
  if (!p.refresh_token || p.refresh_token.length > 100) return null;
  const { data } = await db().from('oauth_tokens').update({ revoked_at: new Date().toISOString() })
    .eq('refresh_hash', hash(p.refresh_token)).is('revoked_at', null).gt('refresh_expires_at', new Date().toISOString()).select('client_id, email, refresh_expires_at').maybeSingle();
  if (!data || data.client_id !== p.client_id) return null;
  // The 30 days run from the member's approval and are not extended by use
  return mint(data.client_id, data.email, data.refresh_expires_at as string);
}

/** Email the bearer token belongs to, or null. */
export async function bearerEmail(header: string | null) {
  const raw = (header ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!raw || raw.length > 100) return null;
  const { data } = await db().from('oauth_tokens').select('email').eq('access_hash', hash(raw)).is('revoked_at', null).gt('access_expires_at', new Date().toISOString()).maybeSingle();
  return (data?.email as string | undefined) ?? null;
}
