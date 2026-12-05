/**
 * i18n runtime : chargement des traductions UI + fonction t() typée.
 * Tout est résolu au build (SSG) => 0 octet de JS envoyé au navigateur.
 */
import en from './ui/en.json';
import fr from './ui/fr.json';
import ar from './ui/ar.json';
import type { Locale } from './config';
import { pluralize } from '../utils/plural';
import { brandName } from '../utils/seo';

export * from './config';

export type UIKey = keyof typeof en;

const DICTIONARIES: Partial<Record<Locale, Record<string, string>>> = { en, fr, ar };

/**
 * Retourne une fonction t(key, vars?) pour une langue.
 * - Repli sur le français, puis sur le dictionnaire de référence anglais.
 * - Interpolation simple : t('article.readingTime', { n: 5 }) => "5 min read".
 */
export function useTranslations(lang: Locale) {
  const dict = DICTIONARIES[lang] ?? fr;
  const fallback: Record<string, string> = fr;
  return function t(key: UIKey, vars?: Record<string, string | number>): string {
    let str = dict[key] ?? fallback[key] ?? en[key];
    // Formes plurielles « a|b|c » résolues d'après vars.n (voir utils/plural.ts).
    if (typeof vars?.n === 'number' && str.includes('|')) str = pluralize(lang, vars.n, str);
    str = str.replaceAll('{brand}', brandName(lang));
    if (vars) {
      for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  };
}
