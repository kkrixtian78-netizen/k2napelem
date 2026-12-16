// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.k2napelem.hu',
  trailingSlash: 'never',
  adapter: vercel(),
  vite: {
    // Expose FORM_* and PUBLIC_* to the Astro build (Vercel env vars).
    envPrefix: ['PUBLIC_', 'FORM_'],
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/tervezo'),
    }),
  ],
});
