# How the site looks and sounds

Each part names the file it came from. For new pages also use the `world-class-ui` skill (`.claude/rules/build-standards.md`).

## The feel

Light, warm and unhurried: big serif headlines, plenty of space, real photos of real people, and one ember accent. Dark sections are used sparingly (`src/styles/global.css`, seen in the site).

## The parts

- **Color.** Use the names in `src/styles/global.css`: white, warm white, cream and sand for grounds, charcoal for words, ember for the accent and actions.
- **Type.** Instrument Serif for headlines, often with one phrase in italics. Inter for everything else (`src/styles/global.css`).
- **Layout.** `src/layouts/BaseLayout.astro` gives every page its title, description, sharing tags, header and footer. Start there.
- **Schools and colleges** have their own look, scoped under `.ig` so it can't leak into the rest (`src/styles/ignite.css`).
- **Photos.** Always `src/components/Img.astro`. It serves small modern files at the right size. Mark only the main top image as `priority`.

## Rules that hold

1. **Two widths, every time.** Check 375 and desktop. Nothing scrolls sideways (`CLAUDE.md`).
2. **Movement is quiet and optional.** Gentle fades and slow zooms, off for people who ask for less motion (`src/styles/global.css`).
3. **It works without scripts.** Counters hold the real number in the page, and a form can still be sent (`src/layouts/BaseLayout.astro`, `api/form.js`).
4. **Keyboard focus is always visible** (`src/styles/global.css`, `src/styles/ignite.css`).
5. **Fast first.** Preload the top image, load fonts without blocking, let the rest wait (`src/layouts/BaseLayout.astro`).
6. **Nothing moves under a thumb.** Page changes shouldn't shift the button someone is about to tap (`src/pages/equip-homes.astro`).
7. **Keep page styles contained.** `/ignite-test/` is its own page. Don't let site styles reach it, or its styles reach the site (`src/styles/global.css`, `vercel.json`).

## Words

- Short, warm and plain. No em dashes, no emoji (`CLAUDE.md`).
- Button names start with the words people see, so voice control and screen readers match (`src/pages/pricing.astro`).
- Buttons say what happens: "Buy now", "Give one" (`src/pages/pricing.astro`).
- Error pages say what to do and keep what the person wrote where they can (`api/form.js`).

## Not settled

- Some older text still has em dashes, which the word rules now rule out. Change them all at once, or as pages are edited?
- No accessibility target is written down in the repo.
