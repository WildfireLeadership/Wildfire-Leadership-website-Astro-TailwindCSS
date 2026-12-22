// The site's forms (Contact, Schools, Colleges) post here, and this emails them to
// info@wildfireleadership.com through Resend. It replaced formsubmit.co on 2026-12-07,
// after formsubmit went down and every form showed its error page. Keep the forms
// pointed at /api/form; do not switch them back to an outside form service.
//
// Vercel settings (Project, Settings, Environment Variables):
//   RESEND_API_KEY  required. A Resend key that can send from invest.wildfireleadership.com.
//   FORM_TO         optional. Where submissions go. Default info@wildfireleadership.com.
//   EQUIP_HOMES_CC  optional. Who else gets a copy of Equip Homes sign-ups (addresses, commas between).
//   Equip Homes sign-ups can also go on a private list and get a confirmation: src/lib/equip-homes.js.
//
// Hidden fields the forms use (the same names formsubmit used):
//   _subject  the email's subject line
//   _next     where to send the visitor afterwards (a page on this site)
//   _honey    a hidden trap field; people never fill it, bots usually do
//   _t        a short-lived signed stamp (below)
//
// Spam (Tiffany, 2026-12-17: 13 junk inquiries in a week, all past the trap field):
//  1. The stamp. src/components/FormGuard.astro asks GET /api/form for one when a person first
//     touches or types in the form. A post with no stamp, or one made in under two seconds, is
//     almost always a bot posting straight here. It is not thrown away: the visitor gets a page
//     with their answers kept and one Send button, so someone with scripts off still gets through.
//  2. The words. A message that reads like junk (links, sales pitches, random letters) is still
//     delivered, with "[Possible spam]" at the front of the subject, so the inbox can file it and
//     a real inquiry is never lost.

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { confirmationEmail, confirmationsOn, isEquipHomes, officeNotes, saveSignup } from '../src/lib/equip-homes.js';

const FROM = 'Wildfire Leadership website <no-reply@invest.wildfireleadership.com>';
const EQUIP_HOMES_FROM = 'Equip Homes <no-reply@invest.wildfireleadership.com>';
const TO = process.env.FORM_TO || 'info@wildfireleadership.com';
const isEmail = (s) => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(s);
// Copies are chosen here by which page was filled in, never by anything the visitor can send.
const copiesFor = (next) =>
  isEquipHomes(next)
    ? (process.env.EQUIP_HOMES_CC || '').split(',').map((s) => s.trim()).filter(isEmail)
    : [];
const SITE_HOSTS = new Set(['wildfireleadership.com', 'www.wildfireleadership.com']);
const MAX_BYTES = 40_000;
const MAX_FIELD = 5_000;
const STAMP_MIN_MS = 2_000;
const STAMP_MAX_MS = 24 * 60 * 60 * 1000;

const escape = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Field names that read badly as labels.
const LABELS = { start: 'Considering', contact_method: 'Best way to reach them' };

// "school_or_district" -> "School or district"
const label = (key) => {
  if (LABELS[key]) return LABELS[key];
  const words = key.replace(/[_-]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

// Only ever send people back to a page on this site.
const safeNext = (value, fallback) => {
  if (!value) return fallback;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && SITE_HOSTS.has(url.hostname)) return url.pathname + url.search + url.hash;
  } catch {
    // Not a URL: fall through.
  }
  return fallback;
};

// The stamp: when it was made, signed with a key only the server has (made from the Resend key, so
// there is no extra setting to keep).
const sign = (at) => createHmac('sha256', `${process.env.RESEND_API_KEY}:form-stamp`).update(at).digest('hex').slice(0, 32);

const makeStamp = (now = Date.now()) => `${now}.${sign(String(now))}`;

const stampOk = (value, now = Date.now()) => {
  const m = /^(\d{13})\.([0-9a-f]{32})$/.exec(value);
  if (!m || !timingSafeEqual(Buffer.from(m[2]), Buffer.from(sign(m[1])))) return false;
  const age = now - Number(m[1]);
  return age >= STAMP_MIN_MS && age <= STAMP_MAX_MS;
};

// Reads like junk? Only ever used to mark the subject line, never to refuse.
const PITCH = new RegExp(
  [
    'backlinks?', 'guest post(s|ing)?', 'link building', 'domain authority', 'google rankings?',
    '(first|1st|top) page of google', 'rank(ing)?s? (higher |better )?(on|in) google',
    '(website|web|increase|boost) traffic', 'traffic to your (web ?)?site',
    '(affordable|professional|offer|provide) (seo|web ?site design|web design|web development|digital marketing)',
    'seo (services?|packages?|experts?|audit)', 'redesign your (web ?)?site', 'explainer videos?',
    'crypto(currency)?', 'bitcoin', 'forex', 'online casino', 'casino (bonus|games?)', 'sports betting',
    'viagra', 'cialis', 'merchant cash advance', 'business (loans?|funding) (up to|of|from|approved)',
  ].map((p) => `\\b${p}\\b`).join('|'),
  'i'
);
const scrambled = (word) =>
  /^[A-Za-z]{10,}$/.test(word) &&
  /[a-z]/.test(word) &&
  ((word.slice(1).match(/[A-Z]/g) || []).length >= 5 || /[a-z][A-Z]{2,}[a-z]/.test(word));

export const looksLikeSpam = (get) => {
  const name = get('name');
  // Contact's message, and the Schools and Colleges forms' "What are you considering?"
  const message = [get('message'), get('start')].filter(Boolean).join(' ');
  const links = (message.match(/https?:\/\/\S+|\bwww\.\S+/gi) || []).length;
  return (
    links >= 2 ||
    /<a\s|\[url/i.test(message) ||
    /https?:|www\./i.test(name) ||
    PITCH.test(message) ||
    scrambled(name) ||
    (message !== '' && !/\s/.test(message) && scrambled(message))
  );
};

const page = (title, body, status) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title><style>body{font:17px/1.6 system-ui,sans-serif;max-width:34rem;margin:15vh auto;padding:0 1.5rem;color:#2b2622}a{color:#c2410c}h1{font-size:1.6rem}button{font:600 17px system-ui,sans-serif;color:#fff;background:#2b2622;border:0;border-radius:999px;padding:.9rem 2rem;cursor:pointer}</style></head>
<body>${body}</body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  );

// The visitor's answers in a form with one button, so nothing they wrote is lost. Its stamp is
// already old enough, so pressing the button straight away works.
const keptForm = (data, button) => {
  const kept = [...data.entries()]
    .filter(([k, v]) => k !== '_t' && typeof v === 'string' && v)
    .map(([k, v]) => `<input type="hidden" name="${escape(k)}" value="${escape(v.slice(0, MAX_FIELD))}">`)
    .join('');
  return `<form action="/api/form" method="POST">${kept}<input type="hidden" name="_t" value="${makeStamp(Date.now() - STAMP_MIN_MS)}"><button type="submit">${button}</button></form>`;
};

// No good stamp: ask for one press.
const confirmPage = (data) =>
  page(
    'One more step',
    `<h1>One more step</h1><p>Press Send and your message is on its way to us.</p>
${keptForm(data, 'Send my message')}`,
    200
  );

// An Equip Homes sign-up the office never got. She may be on the list; trying again only updates her row.
const tryAgainPage = (data) =>
  page(
    'Not sent yet',
    `<h1>That didn't go through yet.</h1><p>Your answers are still here. Please try once more.</p>
${keptForm(data, 'Try again')}
<p>Still stuck? Email <a href="mailto:info@wildfireleadership.com">info@wildfireleadership.com</a> and we'll add you.</p>`,
    502
  );

// A stamp for FormGuard.astro.
export function GET() {
  if (!process.env.RESEND_API_KEY) return new Response(null, { status: 503 });
  return new Response(makeStamp(), { headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });
}

const redirect = (to) => new Response(null, { status: 303, headers: { Location: to } });

const failPage = () =>
  page(
    'Message not sent',
    `<h1>Sorry, your message didn't go through.</h1>
<p>Please email us at <a href="mailto:info@wildfireleadership.com">info@wildfireleadership.com</a> and we'll get back to you within 48 hours.</p>
<p><a href="javascript:history.back()">Go back to the form</a></p>`,
    502
  );

// Sends one email through Resend. True if Resend took it.
// With `once` (a key for this exact sign-up) Resend never sends it twice, so it is safe to try again when
// Resend is busy, down or slow: a full room may be signing up in the same minute.
const sendEmail = async (key, message, once) => {
  for (const wait of once ? [700, 1_800, 0] : [0]) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(once && { 'Idempotency-Key': once }) },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(once ? 6_000 : 10_000),
      });
      if (res.ok) return true;
      const repeat = once && res.status === 409;
      // Already sent, from a double tap. The other 409 means the first copy is still on its way: ask again.
      if (repeat && (await res.json().catch(() => ({}))).name === 'invalid_idempotent_request') return true;
      // Log the status only, never what the person wrote.
      console.error('form: Resend answered', res.status);
      if (!repeat && res.status !== 429 && res.status < 500) return false;
    } catch (err) {
      console.error('form: Resend unreachable', err?.name);
    }
    if (wait) await new Promise((r) => setTimeout(r, wait));
  }
  return false;
};

// Equip Homes: on the list, then the office email, then her confirmation. In that order, because the
// office email is how Stephanie finds out: without it nothing else is worth saying.
const equipHomesSignup = async ({ key, data, get, next, office, spam }) => {
  // A sign-up that reads like junk is still emailed, but nobody is added or written to until a person looks.
  const canReply = isEmail(get('email'));
  const canSave = !spam && canReply && get('name') !== '';
  const saved = await saveSignup(get, { canSave, mayConfirm: confirmationsOn() });

  const notes = officeNotes(saved, { canReply });
  const once = createHash('sha256').update(`${get('_t')}\n${office.text}`).digest('hex');
  const told = await sendEmail(
    key,
    {
      ...office,
      text: `${notes.join('\n')}\n\n${office.text}`,
      html: `<p style="font:15px/1.5 system-ui,sans-serif">${notes.map(escape).join('<br>')}</p>${office.html}`,
    },
    `equip-homes-office/${once}`
  );
  if (!told) return tryAgainPage(data);

  const confirmed =
    saved.confirm &&
    (await sendEmail(
      key,
      { from: EQUIP_HOMES_FROM, to: [get('email')], reply_to: process.env.EQUIP_HOMES_REPLY_TO || TO, ...confirmationEmail(get) },
      `equip-homes-confirmation/${once}`
    ));

  // The thank-you only says to look for an email when one really went.
  const [address, spot = ''] = next.split(/(?=#)/);
  return redirect(confirmed ? `${address}${address.includes('?') ? '&' : '?'}mail=1${spot}` : next);
};

export async function POST(request) {
  if (Number(request.headers.get('content-length') || 0) > MAX_BYTES) return failPage();

  let data;
  try {
    data = await request.formData();
  } catch {
    return failPage();
  }

  const get = (k) => String(data.get(k) ?? '').trim();
  const next = safeNext(get('_next'), '/contact?sent=true');

  // A bot filled the trap: act as if it worked, send nothing.
  if (get('_honey')) return redirect(next);

  const fields = [];
  for (const [key, value] of data.entries()) {
    if (key.startsWith('_') || typeof value !== 'string') continue;
    const v = value.trim().slice(0, MAX_FIELD);
    if (v) fields.push([label(key), v]);
  }
  if (fields.length === 0) return redirect(next);

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('form: RESEND_API_KEY is not set');
    return failPage();
  }
  if (!stampOk(get('_t'))) {
    // Counted in the logs (never what was written), so we can see how much this stops.
    console.warn('form: no stamp, asked to press Send');
    return confirmPage(data);
  }

  const email = get('email');
  const replyTo = isEmail(email) ? email : undefined;
  const cc = copiesFor(next);
  const about = (get('_subject') || 'New inquiry from the Wildfire Leadership website').slice(0, 200);
  const spam = looksLikeSpam(get);
  const subject = spam ? `[Possible spam] ${about}` : about;

  const text = fields.map(([k, v]) => `${k}: ${v}`).join('\n\n');
  const html = `<table cellpadding="8" style="border-collapse:collapse;font:15px/1.5 system-ui,sans-serif">${fields
    .map(
      ([k, v]) =>
        `<tr><td style="vertical-align:top;color:#6b6259;white-space:nowrap"><b>${escape(k)}</b></td><td>${escape(v).replace(/\n/g, '<br>')}</td></tr>`
    )
    .join('')}</table>`;

  const office = { from: FROM, to: [TO], cc: cc.length ? cc : undefined, reply_to: replyTo, subject, text, html };

  if (isEquipHomes(next)) return equipHomesSignup({ key, data, get, next, office, spam });
  return (await sendEmail(key, office)) ? redirect(next) : failPage();
}
