// Ends the "Sign in with Apple" link of the signed-in learner before the account is deleted (App Store guideline 5.1.1(v)).
// The app sends the Apple refresh token it received at sign-in. Secrets (Supabase > Edge Functions > Secrets):
//   APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_SERVICE_ID (the client id used in Supabase's Apple provider), APPLE_PRIVATE_KEY (the .p8 text)
// Without them it answers { revoked: false, reason: "not_configured" } and the account is still deleted by the app.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const b64 = (d: Uint8Array | string) => btoa(typeof d === 'string' ? d : String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// Pasted values often carry a space, a line end or quotes around them.
const clean = (v?: string) => (v || '').trim().replace(/^["']|["']$/g, '').trim();

async function clientSecret(team: string, kid: string, sub: string, pem: string) {
  const der = Uint8Array.from(atob(pem.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: 'ES256', kid })) + '.' + b64(JSON.stringify({ iss: team, iat: now, exp: now + 300, aud: 'https://appleid.apple.com', sub }));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head)));
  return head + '.' + b64(sig);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  try {
    const auth = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false } });
    const { data, error } = await auth.auth.getUser((req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''));
    if (error || !data?.user) return json({ error: 'not_signed_in' }, 401);
    const token = (await req.json().catch(() => ({})))?.token;
    if (typeof token !== 'string' || !token || token.length > 2000) return json({ revoked: false, reason: 'no_token' });
    const [team, kid, sub, pem] = ['APPLE_TEAM_ID', 'APPLE_KEY_ID', 'APPLE_SERVICE_ID', 'APPLE_PRIVATE_KEY'].map((k) => clean(Deno.env.get(k)));
    if (!team || !kid || !sub || !pem) {
      console.log('revoke-apple not configured', JSON.stringify({ team: !!team, key: !!kid, service: !!sub, p8: !!pem }));
      return json({ revoked: false, reason: 'not_configured' });
    }
    const res = await fetch('https://appleid.apple.com/auth/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: sub, client_secret: await clientSecret(team, kid, sub, pem), token, token_type_hint: 'refresh_token' }),
    });
    if (res.ok) return json({ revoked: true });
    // For the function log only: Apple's error code and whether each setting has the right shape, never a value.
    const why = (await res.json().catch(() => ({})))?.error;
    console.log('revoke-apple refused', res.status, String(why || '').slice(0, 40), JSON.stringify({ team: /^[A-Z0-9]{10}$/.test(team), key: /^[A-Z0-9]{10}$/.test(kid), service: /^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(sub) }));
    return json({ revoked: false, reason: 'apple_' + res.status });
  } catch (e) {
    console.log('revoke-apple failed', (e as Error)?.name || 'error'); // DataError / InvalidCharacterError: the .p8 text is incomplete
    return json({ revoked: false, reason: 'error' });
  }
});
