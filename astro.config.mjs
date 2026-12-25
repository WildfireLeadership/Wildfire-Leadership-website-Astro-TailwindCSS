// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// The live host is www.wildfireleadership.com (the bare domain 308-redirects
// there), so canonicals, the sitemap and JSON-LD all use the www host.
export default defineConfig({
  site: 'https://www.wildfireleadership.com',
  // /pricing and /equip-homes are for sending to people, not for search (noindex on the pages too).
  integrations: [sitemap({ filter: (page) => !/\/(pricing|equip-homes|equip-homes\/(privacy|help))\/$/.test(page) })],
  vite: {
    plugins: [tailwindcss()]
  }
});
