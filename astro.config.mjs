// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.k2napelem.hu',
  trailingSlash: 'never',
  redirects: {
    '/karbantartas': '/uzembiztonsag',
  },
  vite: {
    // Expose FORM_* and PUBLIC_* to the Astro build (Vercel env vars).
    envPrefix: ['PUBLIC_', 'FORM_'],
    plugins: [tailwindcss()],
  },
  integrations: [sitemap()],
});
