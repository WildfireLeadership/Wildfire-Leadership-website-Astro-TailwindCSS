# wildfireleadership.com

Wildfire Leadership's main site: Astro and Tailwind 4 on Vercel. This file holds only what the code
can't tell you. Keep it short.

## Check your work

- Build: `npm run build`. The form handler has tests: `node --test tests/`. They send nothing.
- Then open every page you changed at phone width (375px) and desktop width, and submit nothing real.

## How it goes live

- Pushing to `main` puts the change on the live site in about a minute. Work on a branch.
- More than one person commits here. Fetch first and start from the newest `origin/main`. If a newer
  commit disagrees with your notes, the newer commit is right.

## Gotchas

- Forms post to `/api/form` (`api/form.js`), which emails the office. Every form needs the hidden
  `_subject`, `_next` and `_honey` fields and `<FormGuard />` on the page. Don't move forms to an
  outside form service.
- A form filled in by a script shows a "One more step" page. That is the spam guard working: it only
  gives its stamp after a real tap or key press.
- Use `src/components/Img.astro` for photos, not a bare `<img>`. Files need to be real JPEG, PNG or WebP
  that match their extension.
- `/ignite-test/` is a self-contained page with its own locked-down headers in `vercel.json`.
  `/ignite-your-year` redirects to it. Keep both addresses working.
- Printed QR codes and old links point at this site. Never remove an address without a redirect in
  `vercel.json`.

## Links

- Don't link `/tools` or `/everything` from pages for schools, colleges or students.

## Words

- Short, warm and plain. No em dashes, no emoji.
- Don't invent quotes, numbers, partner names or dates. Leave a clear placeholder and say so.

Before deciding: `docs/PRODUCT.md` (why), `docs/DESIGN.md` (look and words), `docs/SECURITY.md` (what to protect).
To check a change end to end, use the `verify` skill.
