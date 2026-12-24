# What this site is for

The reasons behind the site, so a change is decided the way the team would. Each part names the file it came from. This repository is public: write nothing private here.

## What it is

The front door of Wildfire Leadership. It helps individuals, families and organizations "uncover purpose and unleash potential" through two visual tools, the Mission Portrait and the 7 Igniters, plus coaching, workshops, speaking and certification (`src/data/site.ts`, `public/llms.txt`).

It serves schools, colleges, businesses, churches, couples and families (`public/llms.txt`).

## How we decide

1. **A clear next step.** Pages lead to a tool, a purchase or a conversation. `/tools` gives each tool one row, one line, a real picture and a clear action (`src/pages/tools.astro`).
2. **Only true things.** No invented quotes, numbers, partners or dates. Leave a clear placeholder and say so (`CLAUDE.md`).
3. **One place for facts.** Shared facts live in `src/data/site.ts`. Add one only if a visitor can already see it on a page.
4. **Real pictures only.** Real portraits, real photos, real app screens. Never a mockup of something that doesn't exist (`src/pages/everything.astro`).
5. **Schools see a school page.** `/schools` and `/colleges` never show faith or marriage links. Never link `/tools` or `/everything` from pages for schools, colleges or students (`src/components/Footer.astro`, `CLAUDE.md`).
6. **A real inquiry is never lost.** The form guard asks for one more tap or marks a message. It doesn't throw a person's words away (`api/form.js`).
7. **Old addresses keep working.** Printed codes and old links point here. Never remove one without a redirect (`CLAUDE.md`, `vercel.json`).
8. **Easy to find and quote.** Search and AI search are welcome. `public/llms.txt` and the structured data must match what pages say (`public/robots.txt`, `src/data/site.ts`).
9. **A company, not a charity.** Keep Wildfire Leadership, Ignite Academy and Wildfire Foundation distinct (`public/llms.txt`, `src/pages/give.astro`).

## Special pages

- `/equip-homes` is made for a phone in a full room. Keep it calm and don't make it feel like a sale. Much of the wording is Stephanie's own: change it only when she asks (`src/pages/equip-homes.astro`).
- `/pricing` and `/equip-homes` are for sending to people and stay out of search (`astro.config.mjs`).
- `/ignite-test/` is a self-contained planner. `/ignite-your-year` leads to it (`CLAUDE.md`).

## Not settled

- What to say about whether gifts are tax deductible. Until the wording is confirmed, say nothing (`src/pages/give.astro`).
- Whether to say more about location than city and state. For now, don't (`src/data/site.ts`).
