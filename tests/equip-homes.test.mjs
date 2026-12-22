// Run with: node --test tests/
// The form handler with Resend and the sign-up list faked. Nothing leaves this computer.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

process.env.RESEND_API_KEY = 'made-up';
process.env.EQUIP_HOMES_CC = 'will@example.com, steph@example.com';
const { GET, POST } = await import('../api/form.js');

const LIST = { EQUIP_HOMES_DB_URL: 'https://list.example.com', EQUIP_HOMES_DB_PUBLIC_KEY: 'public', EQUIP_HOMES_LIST_KEY: 'list-key', EQUIP_HOMES_CONFIRM: 'on' };
let emails, listed, listAnswers, resendAnswers;
console.error = () => {};
console.warn = () => {};

globalThis.fetch = async (url, init) => {
  const body = JSON.parse(init.body);
  if (String(url) === 'https://api.resend.com/emails') {
    emails.push({ ...body, headers: init.headers });
    return resendAnswers(body);
  }
  if (String(url) === 'https://list.example.com/rest/v1/rpc/add_equip_homes_signup') {
    listed.push(body);
    return listAnswers();
  }
  throw new Error(`unexpected address: ${url}`);
};
const on = (settings = LIST) => Object.assign(process.env, settings);
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  for (const k of Object.keys(LIST)) delete process.env[k];
  emails = [];
  listed = [];
  listAnswers = () => json({ is_new: true, confirm: true });
  resendAnswers = () => json({ id: 'x' });
});

// A stamp made three seconds ago, the way a person's would be.
const stamp = async () => {
  const now = Date.now;
  Date.now = () => now() - 3000;
  try {
    return await GET().text();
  } finally {
    Date.now = now;
  }
};
const ANNA = {
  _subject: 'Equip Homes sign-up (first group): Anna Sample', _next: '/equip-homes?sent=true#thanks', _honey: '', name: 'Anna Sample', email: 'anna@example.com',
  phone: '555 0100', season_of_life: 'Kids at home', wants_first_moms_group: 'Yes, I would love to join', what_would_help_most: 'Calmer <b>evenings</b>',
};
const send = async (changes = {}) => {
  const fields = { _t: await stamp(), ...ANNA, ...changes };
  const res = await POST(new Request('https://www.wildfireleadership.com/api/form', { method: 'POST', body: new URLSearchParams(fields) }));
  return { status: res.status, to: res.headers.get('location'), page: await res.text() };
};

test('with nothing new set up, it is one office email and the thank-you, as before', async () => {
  const res = await send();
  assert.deepEqual([res.status, res.to], [303, '/equip-homes?sent=true#thanks']);
  assert.equal(emails.length, 1);
  assert.deepEqual([emails[0].to, emails[0].cc, emails[0].reply_to], [['info@wildfireleadership.com'], ['will@example.com', 'steph@example.com'], 'anna@example.com']);
  assert.doesNotMatch(emails[0].text, /list/i);
  assert.equal(listed.length, 0);
});

test('saved to the list, office told, and she is told to look for her email', async () => {
  on();
  const res = await send();
  assert.equal(res.to, '/equip-homes?sent=true&mail=1#thanks');
  assert.deepEqual(listed[0], {
    p_key: 'list-key', p_name: 'Anna Sample', p_email: 'anna@example.com', p_phone: '555 0100', p_season: 'Kids at home',
    p_first_group: true, p_help: 'Calmer <b>evenings</b>', p_may_confirm: true,
  });
  const [office, hers] = emails;
  assert.match(office.html, /Calmer &lt;b&gt;evenings/);
  assert.deepEqual([hers.to, hers.reply_to, hers.cc], [['anna@example.com'], 'info@wildfireleadership.com', undefined]);
  assert.match(hers.text, /Hi Anna,[\s\S]*- 7 Tuesday nights, starting February 2[\s\S]*from your own home/);
  assert.doesNotMatch(hers.text + hers.html, /\$|\bpay\b|price|cost/i);
});

test('the confirmation never states the start time or time zone', async () => {
  on();
  await send();
  await send({ wants_first_moms_group: '' });
  for (const hers of [emails[1], emails[3]]) assert.doesNotMatch(hers.text + hers.html + hers.subject, /7:30|8:30|eastern|\bpm\b/i);
  assert.doesNotMatch(emails[3].text, /February 2|\$49/);
});

test('no confirmation until it is switched on, or when the list says not now', async () => {
  on({ ...LIST, EQUIP_HOMES_CONFIRM: '' });
  listAnswers = () => json({ is_new: true, confirm: false });
  assert.equal((await send()).to, '/equip-homes?sent=true#thanks');
  assert.equal(listed[0].p_may_confirm, false);
  assert.equal(emails.length, 1);
});

test('the thank-you does not promise an email that did not go', async () => {
  on();
  resendAnswers = (m) => (m.to[0] === 'anna@example.com' ? json({}, 500) : json({ id: 'x' }));
  assert.equal((await send()).to, '/equip-homes?sent=true#thanks');
});

test('a broken list never loses her: the office is told to add her by hand', async () => {
  on();
  for (const broken of [() => json({}, 500), () => { throw new Error('down'); }]) {
    emails = [];
    listAnswers = broken;
    assert.equal((await send()).to, '/equip-homes?sent=true#thanks');
    assert.equal(emails.length, 1);
    assert.match(emails[0].text, /may NOT be on the saved list/);
  }
});

test('Resend is busy for a moment: it tries again, and only then writes to her', async () => {
  on();
  let tries = 0;
  resendAnswers = () => (++tries < 3 ? json({}, 429) : json({ id: 'x' }));
  assert.match((await send()).to, /mail=1/);
  assert.deepEqual(emails.map((m) => m.to[0]), ['info@wildfireleadership.com', 'info@wildfireleadership.com', 'info@wildfireleadership.com', 'anna@example.com']);
  assert.equal(new Set(emails.slice(0, 3).map((m) => m.headers['Idempotency-Key'])).size, 1);
});

test('the office never hears: no thank-you and no confirmation, even though she is on the list', async () => {
  on();
  resendAnswers = () => json({}, 500);
  assert.match((await send()).page, /Your answers are still here/);
  assert.ok(emails.every((m) => m.to[0] !== 'anna@example.com'));
});

test('a refusal that trying again cannot fix is not repeated', async () => {
  on();
  resendAnswers = () => json({}, 422);
  assert.equal((await send()).status, 502);
  assert.equal(emails.length, 1);
});

test('both fail: her answers are kept, and trying again works', async () => {
  on();
  listAnswers = () => json({}, 500);
  resendAnswers = () => json({}, 500);
  const res = await send();
  assert.equal(res.status, 502);
  assert.match(res.page, /Try again/);
  assert.match(res.page, /value="anna@example\.com"/);
  assert.match(res.page, /Calmer &lt;b&gt;evenings/);
  listAnswers = () => json({ is_new: true, confirm: false });
  resendAnswers = () => json({ id: 'x' });
  assert.equal((await send({ _t: /name="_t" value="([^"]+)"/.exec(res.page)[1] })).status, 303);
});

test('a double tap is one email', async () => {
  on();
  const _t = await stamp();
  await send({ _t });
  const first = emails.map((e) => e.headers['Idempotency-Key']);
  emails = [];
  listAnswers = () => json({ is_new: false, confirm: false });
  resendAnswers = () => json({ name: 'invalid_idempotent_request' }, 409);
  assert.equal((await send({ _t })).status, 303);
  assert.equal(emails.length, 1);
  assert.equal(emails[0].headers['Idempotency-Key'], first[0]);
  assert.notEqual(first[0], first[1]);
});

test('a double tap while the first is still sending waits for it', async () => {
  let tries = 0;
  resendAnswers = () => (++tries === 1 ? json({ name: 'concurrent_idempotent_requests' }, 409) : json({ id: 'x' }));
  assert.equal((await send()).status, 303);
  resendAnswers = () => json({ name: 'concurrent_idempotent_requests' }, 409);
  assert.equal((await send()).status, 502);
});

test('the office notes say what is true', async () => {
  on();
  await send({ email: 'anna@home' });
  assert.match(emails[0].text, /doesn't look right[\s\S]*NOT added/);
  assert.equal(emails[0].reply_to, undefined);
  emails = [];
  listAnswers = () => json({ is_new: false, confirm: false, renamed: true });
  await send({ name: 'Beth Other' });
  assert.match(emails[0].text, /already on the list[\s\S]*under a different name/);
});

test('junk is emailed for a person to judge, but never listed or written to', async () => {
  on();
  await send({ name: 'https://spam.example' });
  assert.equal(listed.length, 0);
  assert.equal(emails.length, 1);
  assert.match(emails[0].subject, /^\[Possible spam\]/);
});

test('only a plain first name reaches her email', async () => {
  on();
  for (const name of ['www.bad.example click', '<img src=x>', 'x'.repeat(60), 'Your-husband-is-cheating-Anna', 'call-me-now']) {
    emails = [];
    await send({ name });
    const hers = emails.find((m) => m.to[0] === 'anna@example.com');
    if (hers) assert.match(hers.text, /^Hi,/);
  }
  emails = [];
  await send({ name: "Zoë-Mae O'Neil" });
  assert.match(emails[1].text, /^Hi Zoë-Mae,/);
});

test('the bot trap and a missing stamp send and save nothing', async () => {
  on();
  assert.equal((await send({ _honey: 'x' })).status, 303);
  assert.match((await send({ _t: '' })).page, /One more step/);
  assert.deepEqual([emails.length, listed.length], [0, 0]);
});

test('other forms never touch the list or send a confirmation', async () => {
  on();
  for (const _next of ['/contact?sent=true', '/equip-homes-other', 'https://evil.example/equip-homes']) {
    emails = [];
    await send({ _next });
    assert.equal(emails.length, 1);
    assert.equal(emails[0].cc, undefined);
    assert.equal(emails[0].headers['Idempotency-Key'], undefined);
  }
  assert.equal(listed.length, 0);
});
