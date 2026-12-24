---
name: verify
description: Install, build, test and look at wildfireleadership.com on this computer (every page at phone and desktop width, the form handler tests), sending nothing.
---

# Verify the website

The site is static pages plus one form handler, `api/form.js`. It needs no keys and no database.

## Never touch while checking

- **Real people:** never submit a form on the live site. Submissions email the office.
- **Live data:** never set real `RESEND_API_KEY` or `EQUIP_HOMES_*` values here.
- **Payments:** never go through a payment or giving link. Checking that the address is right is enough.
- **Paid AI calls:** this site makes none. Don't add any to a check.
- Pushing to `main` changes the live site. Work on a branch.

## In the cloud (run 2026-12-24, Node 22)

### 1. Install, test, build

```bash
npm ci --no-audit --no-fund
node --test tests/*.mjs
npm run build
```

- 17 tests pass in about 15 seconds. They fake the email service and send nothing.
- `node --test tests/` (with the folder only) fails on Node 22 with `MODULE_NOT_FOUND`. Name the files, as above.
- The first build makes about 900 images and takes over 4 minutes: run it in the background. The next takes about 5 seconds. It ends with "23 page(s) built".

### 2. Open every page in Chrome

```bash
export T=$(mktemp -d)
nohup npm run preview -- --port 4321 > $T/site.log 2>&1 &
sleep 4
cat > $T/look.cjs <<'EOF'
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const T = process.env.T, b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const pages = ["/", "/ignite-test/", ...[...fs.readFileSync("dist/sitemap-0.xml", "utf8").matchAll(/<loc>https:\/\/[^/]+(\/[^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u !== "/"), "/pricing/", "/equip-homes/"];
  await Promise.all([375, 1440].map(async (width) => {
    const p = await b.newPage({ viewport: { width, height: 900 } });
    await p.route("**/api/form", (r) => r.abort());
    p.on("pageerror", (e) => console.log("SCRIPT ERROR", p.url(), e.message));
    for (const u of pages) {
      const r = await p.goto("http://localhost:4321" + u);
      const wide = await p.evaluate(() => document.documentElement.scrollWidth);
      console.log(r.status() === 200 && wide <= width ? "ok " : "BAD", width, u, r.status(), wide);
      if (["/", "/contact/"].includes(u)) { await p.waitForTimeout(1500); await p.screenshot({ path: `${T}/${width}${u.replaceAll("/", "_")}.png` }); }
    }
  }));
  await b.close();
})();
EOF
node $T/look.cjs
```

Every line should say `ok`. Then look at the pictures, and add your changed pages to the list that gets one.

### Gotchas

- `npm run preview` serves the last build. Build again after a change, or use `npm run dev` while working.
- `/api/form` doesn't exist in preview, so forms can't send here. Check the handler with the tests.
- Redirects and headers in `vercel.json` don't apply in preview. Read the file to check them.
- `/_vercel/insights/script.js` is a 404 here. That is expected: Vercel serves it.
- Words fade in as you scroll, so a full-page picture can show blank sections. Scroll first.
- When done: `fuser -k 4321/tcp`.

### What the cloud could not do

- Play the videos: `player.vimeo.com` is not on the allowed list.
- Send a form for real, or see the live redirects and headers. Those need Vercel.

## On Will's Mac (from the docs, not run)

- `npm run build`, then open every page you changed at 375 wide and desktop width (`CLAUDE.md`).
- `npm run dev` serves http://localhost:4321, Astro's usual address.
- `CLAUDE.md` gives the tests as `node --test tests/`. If that fails there too, use `node --test tests/*.mjs`.
