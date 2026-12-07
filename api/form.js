// The site's forms (Contact, Schools, Colleges) post here, and this emails them to
// info@wildfireleadership.com through Resend. It replaced formsubmit.co on 2026-12-07,
// after formsubmit went down and every form showed its error page. Keep the forms
// pointed at /api/form; do not switch them back to an outside form service.
//
// Vercel settings (Project, Settings, Environment Variables):
//   RESEND_API_KEY  required. A Resend key that can send from invest.wildfireleadership.com.
//   FORM_TO         optional. Where submissions go. Default info@wildfireleadership.com.
//
// Hidden fields the forms use (the same names formsubmit used):
//   _subject  the email's subject line
//   _next     where to send the visitor afterwards (a page on this site)
//   _honey    a hidden trap field; people never fill it, bots usually do

const FROM = 'Wildfire Leadership website <no-reply@invest.wildfireleadership.com>';
const TO = process.env.FORM_TO || 'info@wildfireleadership.com';
const SITE_HOSTS = new Set(['wildfireleadership.com', 'www.wildfireleadership.com']);
const MAX_BYTES = 40_000;
const MAX_FIELD = 5_000;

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

const redirect = (to) => new Response(null, { status: 303, headers: { Location: to } });

const failPage = () =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Message not sent</title><style>body{font:17px/1.6 system-ui,sans-serif;max-width:34rem;margin:15vh auto;padding:0 1.5rem;color:#2b2622}a{color:#c2410c}</style></head>
<body><h1 style="font-size:1.6rem">Sorry, your message didn't go through.</h1>
<p>Please email us at <a href="mailto:info@wildfireleadership.com">info@wildfireleadership.com</a> and we'll get back to you within 48 hours.</p>
<p><a href="javascript:history.back()">Go back to the form</a></p></body></html>`,
    { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );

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

  const email = get('email');
  const replyTo = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) ? email : undefined;
  const subject = (get('_subject') || 'New inquiry from the Wildfire Leadership website').slice(0, 200);

  const text = fields.map(([k, v]) => `${k}: ${v}`).join('\n\n');
  const html = `<table cellpadding="8" style="border-collapse:collapse;font:15px/1.5 system-ui,sans-serif">${fields
    .map(
      ([k, v]) =>
        `<tr><td style="vertical-align:top;color:#6b6259;white-space:nowrap"><b>${escape(k)}</b></td><td>${escape(v).replace(/\n/g, '<br>')}</td></tr>`
    )
    .join('')}</table>`;

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('form: RESEND_API_KEY is not set');
    return failPage();
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: replyTo, subject, text, html }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // Log the status only, never what the person wrote.
      console.error('form: Resend answered', res.status);
      return failPage();
    }
  } catch (err) {
    console.error('form: Resend unreachable', err?.name);
    return failPage();
  }

  return redirect(next);
}
