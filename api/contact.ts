declare const process: { env: Record<string, string | undefined> };

type Request = { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined> };
type Response = { setHeader: (name: string, value: string) => void; status: (code: number) => Response; json: (body: unknown) => void };
type GoogleKey = JsonWebKey & { kid?: string; alg?: string; use?: string };
type GoogleClaims = { iss?: string; aud?: string | string[]; exp?: number; iat?: number; email?: string; email_verified?: boolean | string; name?: string };
type ContactBody = { action?: string; credential?: string; submission?: Record<string, unknown> };

let cachedGoogleKeys: GoogleKey[] = [];
let googleKeysExpireAt = 0;

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

function reply(res: Response, status: number, body: unknown) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}

async function getGoogleKeys(): Promise<GoogleKey[]> {
  if (cachedGoogleKeys.length && Date.now() < googleKeysExpireAt) return cachedGoogleKeys;
  const response = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!response.ok) throw new Error('Unable to retrieve Google signing keys');
  const data = await response.json() as { keys?: GoogleKey[] };
  if (!Array.isArray(data.keys)) throw new Error('Google signing keys were not returned');
  const maxAge = Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/i)?.[1] || 300);
  cachedGoogleKeys = data.keys;
  googleKeysExpireAt = Date.now() + Math.max(60, maxAge) * 1000;
  return cachedGoogleKeys;
}

async function verifyGoogleCredential(credential: string): Promise<GoogleClaims | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId || credential.length > 12_000) return null;
  const pieces = credential.split('.');
  if (pieces.length !== 3) return null;

  let header: { alg?: string; kid?: string };
  let claims: GoogleClaims;
  try {
    const decoder = new TextDecoder();
    header = JSON.parse(decoder.decode(decodeBase64Url(pieces[0])));
    claims = JSON.parse(decoder.decode(decodeBase64Url(pieces[1])));
  } catch {
    return null;
  }
  if (header.alg !== 'RS256' || !header.kid) return null;
  const key = (await getGoogleKeys()).find((item) => item.kid === header.kid && item.kty === 'RSA' && (!item.alg || item.alg === 'RS256'));
  if (!key) return null;

  let signatureValid = false;
  try {
    const publicKey = await globalThis.crypto.subtle.importKey('jwk', key, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    signatureValid = await globalThis.crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, publicKey, decodeBase64Url(pieces[2]), new TextEncoder().encode(`${pieces[0]}.${pieces[1]}`));
  } catch {
    return null;
  }
  const now = Math.floor(Date.now() / 1000);
  const audienceValid = Array.isArray(claims.aud) ? claims.aud.includes(clientId) : claims.aud === clientId;
  const issuerValid = claims.iss === 'accounts.google.com' || claims.iss === 'https://accounts.google.com';
  if (!signatureValid || !audienceValid || !issuerValid || !claims.exp || claims.exp <= now || (claims.iat && claims.iat > now + 60)) return null;
  if (claims.email_verified !== true && claims.email_verified !== 'true') return null;
  const email = claims.email?.trim().toLowerCase() || '';
  if (!email.endsWith('@gmail.com') && !email.endsWith('@googlemail.com')) return null;
  return { ...claims, email };
}

function cleanField(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(res, 405, { error: 'Use POST to submit this request.' });
  }

  const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!googleClientId) return reply(res, 503, { error: 'Google sign-in is not configured yet. Please try again later.' });

  const originHeader = req.headers.origin;
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  const hostHeader = req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  const forwardedProtocol = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const allowedOrigins = new Set([`${forwardedProtocol}://${host}`, ...(process.env.ALLOWED_SITE_ORIGINS || '').split(',').map((item) => item.trim()).filter(Boolean)]);
  if (!origin || !allowedOrigins.has(origin)) return reply(res, 403, { error: 'This form request did not come from the CultStudio website.' });

  const body = req.body as ContactBody | undefined;
  const credential = typeof body?.credential === 'string' ? body.credential : '';
  if (!credential || JSON.stringify(body || {}).length > 24_000) return reply(res, 400, { error: 'Please sign in with Google and try again.' });

  try {
    const identity = await verifyGoogleCredential(credential);
    if (!identity?.email) return reply(res, 401, { error: 'Google could not verify this Gmail account. Please sign in again.' });
    if (body?.action === 'verify') return reply(res, 200, { email: identity.email, name: cleanField(identity.name, 120) });
    if (body?.action !== 'submit') return reply(res, 400, { error: 'This enquiry request is not valid.' });

    const submission = body.submission || {};
    const name = cleanField(submission.name, 120);
    const details = cleanField(submission.details, 5000);
    if (!name || !details || submission.consent !== 'on' || cleanField(submission._gotcha, 200)) {
      return reply(res, 400, { error: 'Complete the required fields and consent checkbox before sending.' });
    }

    const formId = process.env.FORMSPREE_FORM_ID?.trim() || 'xzeeeklz';
    const formData = new FormData();
    formData.set('name', name);
    formData.set('email', identity.email);
    formData.set('company', cleanField(submission.company, 160));
    formData.set('service', cleanField(submission.service, 120));
    formData.set('budget', cleanField(submission.budget, 80));
    formData.set('details', details);
    formData.set('consent', 'Google-verified enquiry consent received');
    formData.set('_subject', `CultStudio project enquiry — ${name}`);

    const formspreeResponse = await fetch(`https://formspree.io/f/${encodeURIComponent(formId)}`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    });
    if (!formspreeResponse.ok) return reply(res, 502, { error: 'We could not deliver this enquiry. Please try again shortly.' });
    return reply(res, 200, { ok: true });
  } catch {
    return reply(res, 503, { error: 'Email verification is temporarily unavailable. Please try again shortly.' });
  }
}
