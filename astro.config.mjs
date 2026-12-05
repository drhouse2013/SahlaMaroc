// @ts-check
/**
 * Morocco Kit — Astro configuration
 * ------------------------------------------------------------
 * - Static output (SSG) : déployable gratuitement sur Vercel / Netlify sans adapter.
 * - i18n : /fr, /en et /ar ; la racine affiche l’accueil français.
 * - Tailwind CSS 4 : branché via le plugin Vite officiel (plus de tailwind.config.js en v4,
 *   la palette est définie en CSS dans src/styles/global.css via @theme).
 * - Sitemap des URL indexables ; les liens hreflang sont déclarés dans les pages.
 */
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL, PUBLIC_LOCALES, DEFAULT_LOCALE } from './site.config.mjs';

export default defineConfig({
  // Vercel preserves .vercel/cache between builds. GitHub Actions restores .astro-cache.
  cacheDir: process.env.VERCEL === '1' ? './.vercel/cache/astro' : './.astro-cache',
  // Domaine canonique : voir site.config.mjs (variable d'environnement SITE_URL).
  site: SITE_URL,

  output: 'static',
  trailingSlash: 'never',

  build: {
    // Inline les petites feuilles CSS => moins de requêtes bloquantes (gain LCP).
    inlineStylesheets: 'auto',
    format: 'directory',
  },

  // Préchargement des liens au survol : navigation quasi instantanée, ~1 Ko de JS.
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },

  i18n: {
    locales: [...PUBLIC_LOCALES],
    defaultLocale: DEFAULT_LOCALE,
    routing: {
      // Toutes les langues ont un préfixe => URLs symétriques et propres pour le SEO.
      prefixDefaultLocale: true,
      // La racine "/" est gérée par src/pages/index.astro (accueil français).
      redirectToDefaultLocale: false,
    },
    // Pas de `fallback` Astro : les routes sont dynamiques ([lang]/[slug]) et le
    // repli vers l'anglais est géré dans getStaticPaths (src/utils/i18n.ts, étape suivante).
  },

  integrations: [
    mdx(),
    sitemap({
      // Exclut les pages techniques du sitemap.
      filter: (page) => {
        const path = new URL(page).pathname;
        const lang = /** @type {(typeof PUBLIC_LOCALES)[number]} */ (path.split('/')[1]);
        return (
          path !== '/' && // accueil français canonique à /fr
          PUBLIC_LOCALES.includes(lang) &&
          !path.includes('/404') &&
          // Pages de recherche : contenu dupliqué / sans valeur pour l'index
          !/^\/[a-z]{2}\/(search|recherche|buscar|suche|bahth)$/.test(path) &&
          // Mentions légales : noindex tant que l'identité de l'éditeur n'est pas renseignée
          !/^\/[a-z]{2}\/(mentions-legales|legal-notice)$/.test(path)
        );
      },
      // Les traductions équivalentes sont déclarées dans le HTML, par identifiant.
      // Le sitemap ne doit inclure aucune page marquée noindex (brouillons relus séparément).
      serialize: (item) => {
        const path = new URL(item.url).pathname.replace(/\/+$/, '');
        const document = readFileSync(new URL(`./dist${path}/index.html`, import.meta.url), 'utf8');
        return /<meta name="robots" content="noindex\b/.test(document) ? undefined : item;
      },
      // Pas de lastmod global : une date de build identique partout est ignorée par Google.
      changefreq: 'weekly',
      priority: 0.7,
    }),
  ],

  // <Image /> applique loading="lazy" + decoding="async" par défaut ; le cadrage est géré en CSS (object-cover).

  markdown: {
    processor: unified(),
    shikiConfig: { theme: 'github-dark' },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
