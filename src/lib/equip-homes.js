// What an Equip Homes sign-up does beyond the office email: it goes on the private list, and the
// woman who signed up gets a short confirmation. Used by api/form.js. Both are off until these
// Vercel settings exist, and the form works without them exactly as it did before.
//
//   EQUIP_HOMES_DB_URL         The Equip Homes Supabase project's address.
//   EQUIP_HOMES_DB_PUBLIC_KEY  Its publishable key (made to be public).
//   EQUIP_HOMES_LIST_KEY       The key from website.new_site_key(). It can add a sign-up, and never read the list.
//   EQUIP_HOMES_CONFIRM        "on" sends the confirmation. Turn it on once Stephanie approves the words.
//   EQUIP_HOMES_REPLY_TO       Who gets a woman's reply to the confirmation. Default info@.
//
// The table and its rules are in the equip-homes-app repo: supabase/migrations/20261221210000_signups.sql.

export const isEquipHomes = (next) => /^\/equip-homes(?:[/?#]|$)/.test(next);

export const confirmationsOn = () => process.env.EQUIP_HOMES_CONFIRM === 'on';

const listSettings = () => {
  const { EQUIP_HOMES_DB_URL: url, EQUIP_HOMES_DB_PUBLIC_KEY: publicKey, EQUIP_HOMES_LIST_KEY: listKey } = process.env;
  return url && publicKey && listKey ? { url, publicKey, listKey } : null;
};

/**
 * Puts her on the list. Never throws, so a slow or broken list can't lose a sign-up: the office email
 * still goes and says to add her by hand.
 * Returns { state, isNew, confirm, renamed }.
 *   state    'off' (not set up), 'saved', 'failed' (or no answer, so it may have saved), or 'skipped' (needs a person to look)
 *   confirm  the list says a confirmation may go to this inbox now: at most one a day, and a limit per hour overall
 *   renamed  this email was on the list under a different name
 */
export async function saveSignup(get, { canSave, mayConfirm }) {
  const settings = listSettings();
  if (!settings) return { state: 'off', isNew: true, confirm: false };
  if (!canSave) return { state: 'skipped', isNew: true, confirm: false };
  try {
    const res = await fetch(new URL('/rest/v1/rpc/add_equip_homes_signup', settings.url), {
      method: 'POST',
      headers: { apikey: settings.publicKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_key: settings.listKey,
        p_name: get('name'),
        p_email: get('email'),
        p_phone: get('phone'),
        p_season: get('season_of_life'),
        p_first_group: get('wants_first_moms_group') !== '',
        p_help: get('what_would_help_most'),
        p_may_confirm: mayConfirm,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) {
      // The status only, never what she wrote.
      console.error('form: the sign-up list answered', res.status);
      return { state: 'failed', isNew: true, confirm: false };
    }
    const row = await res.json();
    return { state: 'saved', isNew: row.is_new === true, confirm: row.confirm === true, renamed: row.renamed === true };
  } catch (err) {
    console.error('form: the sign-up list is unreachable', err?.name);
    return { state: 'failed', isNew: true, confirm: false };
  }
}

/** Lines for the top of the office email, so whoever reads it knows what to do next. */
export function officeNotes(saved, { canReply }) {
  const notes = [canReply ? 'Press Reply to write her back.' : "This email address doesn't look right, so Reply won't reach her."];
  if (saved.state === 'failed') notes.push("She may NOT be on the saved list. Please check, and add her if she isn't there.");
  if (saved.state === 'skipped') notes.push('This was NOT added to the saved list. If she is real, please add her by hand.');
  if (saved.state === 'saved' && !saved.isNew) notes.push('This email is already on the list. You may not have had an email about it. This is the newest answer.');
  if (saved.renamed) notes.push('It was there under a different name. The table keeps the earlier one too.');
  return notes;
}

// Only a plain first name goes into an email we send: one word, or two joined like Mary-Kate. Anything
// else (a link, a sentence) is left out, so the form can't be used to mail someone's words to a stranger.
const firstName = (name) => {
  const first = name.trim().split(/\s+/)[0] || '';
  return /^(?=.{1,20}$)\p{L}[\p{L}\p{M}]*(?:['’-][\p{L}\p{M}]+)?$/u.test(first) ? first : '';
};

/**
 * DRAFT WORDS, waiting on Stephanie. Written as Wildfire, not as her, and only with details she has
 * confirmed. The start time is left out on purpose until she confirms the time zone. The price is left
 * out too: Will and Bill want nothing that feels transactional in this email.
 */
export function confirmationEmail(get) {
  const first = firstName(get('name'));
  const wantsSpot = get('wants_first_moms_group') !== '';
  const hello = first ? `Hi ${first},` : 'Hi,';
  const opening = "Thank you for adding your name to Equip Homes with Stephanie Lammers. We're so glad you're here.";
  const facts = ['12 Tuesday nights, starting February 2', 'Live on video, from your own home'];
  const closing = 'Have a question? Just reply to this email.';
  const why =
    "You're getting this because this address was added at wildfireleadership.com/equip-homes. If that wasn't you, or you'd like to come off the list, reply and tell us.";

  const middle = wantsSpot
    ? { lead: "You said you'd love to join our first group, for moms:", facts, after: "We'll email you the details before the group starts." }
    : { lead: "The first group is for moms. More groups for women in other seasons will follow, and we'll email you about them.", facts: [], after: '' };

  const text = [hello, opening, middle.lead, middle.facts.map((f) => `- ${f}`).join('\n'), middle.after, closing, 'Wildfire Leadership', why]
    .filter(Boolean)
    .join('\n\n');

  const p = (words, style = '') => `<p style="margin:0 0 20px;${style}">${words}</p>`;
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#f3eee7">
<div style="max-width:520px;margin:0 auto;padding:40px 24px;font:18px/1.55 Figtree,Helvetica,Arial,sans-serif;color:#24211d">
${p('<b>Equip Homes</b> with Stephanie Lammers', 'font-size:16px')}
<h1 style="margin:0 0 24px;font:400 40px/1.05 'Instrument Serif',Georgia,serif">You're on the list.</h1>
${p(hello)}
${p(opening)}
${p(middle.lead)}
${middle.facts.length ? `<ul style="margin:0 0 20px;padding:0 0 0 20px">${middle.facts.map((f) => `<li style="margin:0 0 6px">${f}</li>`).join('')}</ul>` : ''}
${middle.after ? p(middle.after) : ''}
${p(closing)}
${p('Wildfire Leadership')}
${p(why, 'margin-top:36px;font-size:14px;color:#5c5750')}
</div></body></html>`;

  return { subject: "You're on the Equip Homes list", text, html };
}
