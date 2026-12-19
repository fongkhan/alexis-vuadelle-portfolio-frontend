// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';


import { fileURLToPath, URL } from 'url';

// https://astro.build/config
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  site: 'https://alexis-vuadelle.com',
  output: 'static',
  // Français par défaut (sans préfixe), anglais sous /en/
  i18n: {
    locales: ['fr', 'en'],
    defaultLocale: 'fr',
    routing: { prefixDefaultLocale: false },
  },
  image: {
    domains: ['alexis-vuadelle.com', 'cms.alexis-vuadelle.com']
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover'
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', en: 'en-GB' } },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      preserveSymlinks: true
    }
  }
});