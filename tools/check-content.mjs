#!/usr/bin/env node
/**
 * Contrôle qualité du contenu (sans build) :
 *   npm run check:content
 *
 * Vérifie, pour chaque article et chaque page :
 *  - titre ≤ 70 caractères, description 50-160 caractères (mêmes règles que le schéma Astro) ;
 *  - slug valide et unique par langue ;
 *  - translationKey présent, et versions fr/en appariées (avertissement sinon) ;
 *  - liens internes /<lang>/<slug> qui pointent vers un contenu existant ;
 *  - absence de marqueurs de placeholder (TODO, FIXME, lorem, à compléter…).
 * Sort avec le code 1 s'il y a au moins une erreur (les avertissements ne bloquent pas).
 */
import fs from 'node:fs';
import { PUBLIC_LOCALES } from '../site.config.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = PUBLIC_LOCALES;
// TODO/FIXME/TBD : sensibles à la casse (« todo » existe en espagnol) ; les autres marqueurs ne le sont pas.
const PLACEHOLDER = /\b(TODO|FIXME|TBD)\b|\b(lorem ipsum|à compléter|a completar|coming soon)\b|XXXX|\[\.\.\.\]/;
const PLACEHOLDER_CI = /\b(lorem ipsum|à compléter|coming soon)\b/i;

const entries = [];
for (const collection of ['articles', 'pages']) {
  for (const lang of LANGS) {
    const dir = path.join(ROOT, 'src/content', collection, lang);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f))) {
      const full = path.join(dir, file);
      const raw = fs.readFileSync(full, 'utf8');
      const { data, content } = matter(raw);
      entries.push({ collection, lang, file: path.relative(ROOT, full), data, content, raw });
    }
  }
}

const errors = [];
const warnings = [];
const err = (e, msg) => errors.push(`${e.file}: ${msg}`);
const warn = (e, msg) => warnings.push(`${e.file}: ${msg}`);

const slugsByLang = new Map();
const slugsGlobal = new Map();
for (const e of entries) {
  const { title = '', description = '', slug, translationKey, lang } = e.data;
  if (lang !== e.lang) err(e, `lang "${lang}" ≠ dossier "${e.lang}"`);
  if (title.length === 0 || title.length > 70) err(e, `titre de ${title.length} caractères (max 70)`);
  if (description.length < 50 || description.length > 160) err(e, `description de ${description.length} caractères (50-160)`);
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) err(e, `slug invalide "${slug}"`);
  if (!translationKey) err(e, 'translationKey manquant');
  const key = `${e.lang}/${slug}`;
  if (slugsByLang.has(key)) err(e, `slug en double avec ${slugsByLang.get(key)}`);
  slugsByLang.set(key, e.file);
  // Le chargeur de contenu Astro utilise le slug comme identifiant : il doit être unique TOUTES langues confondues
  // (sinon l'une des deux pages disparaît silencieusement du site).
  const anyKey = `${e.file.includes('/pages/') ? 'pages' : 'articles'}:${slug}`;
  if (slugsGlobal.has(anyKey)) err(e, `slug "${slug}" déjà utilisé dans une autre langue (${slugsGlobal.get(anyKey)}) : l'identifiant de contenu doit être unique`);
  slugsGlobal.set(anyKey, e.file);
  if (PLACEHOLDER.test(e.raw) || PLACEHOLDER_CI.test(e.raw)) err(e, 'marqueur de placeholder détecté');
}

// Appariement des traductions fr/en (les autres langues sont facultatives pour l'instant)
for (const collection of ['articles', 'pages']) {
  const byKey = new Map();
  for (const e of entries.filter((x) => x.collection === collection)) {
    const k = e.data.translationKey;
    if (!byKey.has(k)) byKey.set(k, new Set());
    byKey.get(k).add(e.lang);
  }
  for (const [k, langs] of byKey) {
    for (const required of ['fr', 'en']) {
      if (!langs.has(required)) warnings.push(`${collection}: translationKey "${k}" sans version ${required}`);
    }
  }
}

// Liens internes
const known = new Set(entries.map((e) => `/${e.lang}/${e.data.slug}`));
const staticRoutes = ['/', ...LANGS.flatMap((l) => [`/${l}`])];
for (const e of entries) {
  for (const m of e.content.matchAll(/\]\((\/[^)\s#]*)/g)) {
    const url = m[1].split('?')[0].replace(/\/$/, '') || '/';
    if (staticRoutes.includes(url)) continue;
    if (/^\/(en|fr|es|de|ar)\/(topics|themes|temas|themen|mawadi|cities|villes|ciudades|staedte|mudun)\//.test(url)) continue;
    if (!known.has(url)) err(e, `lien interne cassé ${m[1]}`);
  }
}

// Avertissements qualité : fraîcheur, verifiedDate manquant, doublons titre/description
const today = Date.now();
const noVerified = {};
for (const e of entries) {
  if (e.collection !== 'articles') continue;
  const v = e.data.verifiedDate;
  if (!v) { noVerified[e.lang] = (noVerified[e.lang] || 0) + 1; continue; }
  const age = Math.floor((today - new Date(v).getTime()) / 86400000);
  if (age > 180) warn(e, `verifiedDate vieille de ${age} jours (> 180)`);
}
for (const [l, n] of Object.entries(noVerified)) warnings.push(`articles/${l}: ${n} guide(s) sans verifiedDate`);
for (const field of ['title', 'description']) {
  const seen = new Map();
  for (const e of entries) {
    const k = `${e.lang}|${String(e.data[field] || '').trim().toLowerCase()}`;
    if (!e.data[field]) continue;
    if (seen.has(k)) warn(e, `${field} dupliqué avec ${seen.get(k)}`);
    else seen.set(k, e.file);
  }
}

// Registre des faits : 8 colonnes séparées par « ; » (guillemets autorisés).
fs.readFileSync(path.join(ROOT, 'docs', 'FACTS.csv'), 'utf8').split(/\r?\n/).filter(Boolean).forEach((line, i) => {
  let n = 0, q = false;
  for (const ch of line) { if (ch === '"') q = !q; else if (ch === ';' && !q) n++; }
  if (n !== 7) errors.push(`docs/FACTS.csv ligne ${i + 1}: ${n + 1} colonnes au lieu de 8 (protéger le texte entre guillemets)`);
});

for (const w of warnings) console.warn('⚠️ ', w);
const photoRoot = path.join(ROOT, 'src', 'assets', 'photos');
const editorialPhotos = JSON.parse(fs.readFileSync(path.join(photoRoot, 'guides', 'editorial-photos.json'), 'utf8'));
for (const [key, { file }] of Object.entries(editorialPhotos)) {
  // guidePhotos.ts only imports JPEG files directly inside src/assets/photos.
  if (typeof file !== 'string' || !/^[^/\\]+\.jpg$/.test(file) || !fs.statSync(path.join(photoRoot, file), { throwIfNoEntry: false })?.isFile()) {
    errors.push(`editorial-photos.json: missing guide photograph for ${key}: ${file}`);
  }
}

for (const x of errors) console.error('❌', x);
console.log(`\n${entries.length} fichiers contrôlés · ${errors.length} erreur(s) · ${warnings.length} avertissement(s)`);
process.exit(errors.length ? 1 : 0);
