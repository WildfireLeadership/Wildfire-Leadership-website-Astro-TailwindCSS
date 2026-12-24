# Short threat model

What is worth protecting, from whom, and what protects it. This repository is public, so this file holds only what the public code already shows. Report a security concern privately to Will, never here or in a public issue.

## Worth protecting

| What | Why |
|---|---|
| What people write in forms | Names, emails, phone numbers and personal notes |
| The office inbox | A real inquiry must not be lost or buried |
| Sending email as Wildfire | Trust in the name |
| Payment and giving links | People must reach the real ones |
| The site itself, and its old addresses | Printed codes and other sites point here |

## From whom, and what protects it

- **Bots filling in forms.** A hidden trap field, a signed stamp given after a real tap or key press, and words that mark likely junk (`api/form.js`, `src/components/FormGuard.astro`).
- **Someone using the form to email others or send visitors elsewhere.** The recipients are chosen on the server, never by the visitor. After sending, people only go to a page on this site (`api/form.js`).
- **Harmful text in a message.** Everything a person wrote is escaped before it goes into a page or email, and sizes are limited (`api/form.js`).
- **Someone reading the Equip Homes list.** The site's key can add a sign-up and can't read the list (`src/lib/equip-homes.js`).
- **Someone tampering with the planner.** `/ignite-test/` may not connect anywhere, send a form or be framed, and is kept out of search (`vercel.json`).
- **Leaked keys.** Keys live only in Vercel's settings. The names are in the code and the values never are (`api/form.js`, `.gitignore`).

## Habits to keep

- Log the status, never what someone wrote (`api/form.js`).
- Keep forms on `/api/form`, with the hidden fields and `<FormGuard />` (`CLAUDE.md`).
- Never put personal details in a link's tags (`src/components/Footer.astro`).
- Payment links live in `src/data/stripe.ts`. Check every changed link against the real account before it goes live.
- Never commit form entries, sign-ups, private notes or keys. Everything here is public.
- Tests use made-up people and a faked email service (`tests/equip-homes.test.mjs`).

## Accepted on purpose

- A message that looks like junk is still delivered, marked in the subject, so a real one is never lost (`api/form.js`).
- Someone with scripts turned off can still send, with one extra press (`api/form.js`).
- Search and AI crawlers may read the site (`public/robots.txt`).

## Not settled

- Nothing here. Raise security questions with Will privately.
