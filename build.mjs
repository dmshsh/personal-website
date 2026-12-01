/**
 * build.mjs — static site generator for this personal website.
 *
 * Why a build step instead of switching languages in the browser?
 * Every language gets its own pre-rendered HTML file, so:
 *   - <html lang> is always declared correctly for the content shown (ADR-01);
 *   - the pages are readable and navigable with JavaScript disabled;
 *   - the three translations cannot drift apart structurally, because all of
 *     them are produced from the same template and the same key set.
 *
 * No dependencies on purpose: `node build.mjs` works on a clean machine.
 */

import { readFile, writeFile, mkdir, rm, readdir, copyFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');

const log = (...a) => console.log('[build]', ...a);

/* ------------------------------------------------------------------ utils */

const readJSON = async (p) => JSON.parse(await readFile(p, 'utf8'));

/** Escape a translated string so it is safe in both text and attributes. */
const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Resolve "a.b.c" inside a locale object; throws when a key is missing. */
const lookup = (dict, path, locale) => {
  const value = path.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), dict);
  if (value === undefined || value === null || value === '') {
    throw new Error(`Missing translation "${path}" in locale "${locale}"`);
  }
  if (typeof value !== 'string') {
    throw new Error(`Translation "${path}" in "${locale}" is not a string`);
  }
  return value;
};

async function copyDir(from, to) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dest = join(to, entry.name);
    if (entry.isDirectory()) await copyDir(src, dest);
    else await copyFile(src, dest);
  }
}

/* ------------------------------------------------------------------- main */

const config = await readJSON(join(ROOT, 'site.config.json'));
const { languages, defaultLang, pages, siteUrl, githubProfile, githubRepo } = config;

const locales = {};
for (const lang of languages) locales[lang] = await readJSON(join(SRC, 'i18n', `${lang}.json`));

const layout = await readFile(join(SRC, 'layout.html'), 'utf8');
const gateway = await readFile(join(SRC, 'gateway.html'), 'utf8');
const notFound = await readFile(join(SRC, '404.html'), 'utf8');

const buildDate = (process.env.BUILD_DATE || new Date().toISOString().slice(0, 10));
/* Static assets are cached for a month by .htaccess, so every reference carries
   a short content hash: a changed file gets a new URL and reaches returning
   visitors immediately, while unchanged files keep being served from cache. */
const assetHashes = new Map();
async function assetVersion(file) {
  if (!assetHashes.has(file)) {
    const bytes = await readFile(join(SRC, 'static', file));
    assetHashes.set(file, createHash('sha256').update(bytes).digest('hex').slice(0, 8));
  }
  return assetHashes.get(file);
}
for (const file of ['css/styles.css', 'js/site.js', 'js/gateway.js', 'img/monogram.svg', 'img/favicon.svg']) {
  await assetVersion(file);
}

const pageById = Object.fromEntries(pages.map((p) => [p.id, p]));
/** Absolute, host-root path of a page (used for canonical URLs and sitemap). */
const urlFor = (lang, pageId) => {
  const page = pageById[pageId];
  if (!page) throw new Error(`Unknown page id "${pageId}"`);
  return `/${lang}/${page.file}`;
};
/** Pretty directory form, preferred as the canonical address of a home page. */
const canonicalFor = (lang, pageId) => (pageId === 'home' ? `/${lang}/` : urlFor(lang, pageId));

/**
 * Links and asset references are emitted RELATIVE to the page being rendered.
 * That keeps the build portable: the same dist/ works at a domain root, in a
 * subdirectory or opened straight from disk. The only exception is 404.html,
 * which the web server returns for any path depth and therefore must use
 * host-root paths.
 */
const relFrom = (fromPath, toPath) => {
  const rel = posix.relative(posix.dirname(fromPath), toPath);
  return rel === '' ? '.' : rel;
};

const OG_LOCALE = { kk: 'kk_KZ', ru: 'ru_RU', en: 'en_US' };

/** Replace {{t:key}}, {{url:page}} and the {{lang:key}} cross-locale form. */
function interpolate(template, lang, fromPath) {
  return template
    .replace(/\{\{t:([a-zA-Z0-9_.]+)\}\}/g, (_, key) => esc(lookup(locales[lang], key, lang)))
    .replace(/\{\{url:([a-zA-Z0-9_]+)\}\}/g, (_, id) => relFrom(fromPath, urlFor(lang, id)))
    .replace(/\{\{ROOTASSET:([a-zA-Z0-9_./-]+)\}\}/g, (_, file) => {
      /* 404.html is served at any path depth, so its assets stay root-absolute. */
      const version = assetHashes.get(file);
      return `/assets/${file}` + (version ? `?v=${version}` : '');
    })
    .replace(/\{\{ASSET:([a-zA-Z0-9_./-]+)\}\}/g, (_, file) => {
      const version = assetHashes.get(file);
      return relFrom(fromPath, `/assets/${file}`) + (version ? `?v=${version}` : '');
    })
    .replace(/\{\{(kk|ru|en):([a-zA-Z0-9_.]+)\}\}/g, (_, l, key) => esc(lookup(locales[l], key, l)));
}

function headLinks(pageFile) {
  if (!siteUrl) return '  <!-- canonical/alternate links are added once the public URL is configured -->';
  const lines = [];
  if (pageFile !== null) {
    lines.push(`  <link rel="canonical" href="${siteUrl}${pageFile.canonical}">`);
    for (const lang of languages) {
      lines.push(`  <link rel="alternate" hreflang="${lang}" href="${siteUrl}${canonicalFor(lang, pageFile.id)}">`);
    }
    lines.push(`  <link rel="alternate" hreflang="x-default" href="${siteUrl}/">`);
  } else {
    lines.push(`  <link rel="canonical" href="${siteUrl}/">`);
    for (const lang of languages) lines.push(`  <link rel="alternate" hreflang="${lang}" href="${siteUrl}/${lang}/">`);
    lines.push(`  <link rel="alternate" hreflang="x-default" href="${siteUrl}/">`);
  }
  return lines.join('\n');
}

function buildNav(lang, currentId, fromPath) {
  return pages
    .map((page) => {
      const current = page.id === currentId ? ' aria-current="page"' : '';
      const label = esc(lookup(locales[lang], `nav.${page.id}`, lang));
      return `          <li><a href="${relFrom(fromPath, urlFor(lang, page.id))}"${current}>${label}</a></li>`;
    })
    .join('\n');
}

function buildLangSwitch(lang, pageId, fromPath) {
  return languages
    .map((l) => {
      const meta = locales[l].lang;
      const current = l === lang ? ' aria-current="true"' : '';
      const title = esc(meta.native);
      return `          <a href="${relFrom(fromPath, urlFor(l, pageId))}" lang="${l}" hreflang="${l}" data-lang-link="${l}"${current} title="${title}" aria-label="${title}">${esc(meta.short)}</a>`;
    })
    .join('\n');
}

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });

/* ---- 1. localized pages -------------------------------------------------- */
let written = 0;
for (const lang of languages) {
  for (const page of pages) {
    const pathname = `/${lang}/${page.file}`;
    const body = interpolate(await readFile(join(SRC, 'pages', page.template), 'utf8'), lang, pathname);
    const html = interpolate(layout, lang, pathname)
      .replace(/\{\{LANG\}\}/g, lang)
      .replace(/\{\{DIR\}\}/g, locales[lang].lang.dir)
      .replace(/\{\{TITLE\}\}/g, esc(lookup(locales[lang], `${page.id}.title`, lang)))
      .replace(/\{\{DESC\}\}/g, esc(lookup(locales[lang], `${page.id}.desc`, lang)))
      .replace('{{HEAD_LINKS}}', headLinks({ canonical: canonicalFor(lang, page.id), id: page.id }))
      .replace(/\{\{OG_LOCALE\}\}/g, OG_LOCALE[lang])
      .replace('{{NAV}}', buildNav(lang, page.id, pathname))
      .replace('{{LANG_SWITCH}}', buildLangSwitch(lang, page.id, pathname))
      .replace('{{BODY}}', body)
      .replace(/\{\{BUILD_DATE\}\}/g, buildDate)
      .replace(/\{\{GITHUB_PROFILE\}\}/g, githubProfile)
      .replace(/\{\{GITHUB_REPO\}\}/g, githubRepo);

    const out = join(DIST, lang, page.file);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, html, 'utf8');
    written += 1;
  }
}
log(`rendered ${written} localized pages (${languages.join(', ')})`);

/* ---- 2. root language gateway and 404 ------------------------------------ */
await writeFile(
  join(DIST, 'index.html'),
  interpolate(gateway, defaultLang, '/index.html').replace('{{HEAD_LINKS}}', headLinks(null)),
  'utf8'
);
/* 404.html keeps host-root paths: the server returns it for any URL depth. */
await writeFile(join(DIST, '404.html'), interpolate(notFound, defaultLang, '/__root__.html'), 'utf8');
log('rendered language gateway and 404 page');

/* ---- 3. static assets ---------------------------------------------------- */
await copyDir(join(SRC, 'static', 'css'), join(DIST, 'assets', 'css'));
await copyDir(join(SRC, 'static', 'js'), join(DIST, 'assets', 'js'));
await copyDir(join(SRC, 'static', 'img'), join(DIST, 'assets', 'img'));
await copyFile(join(SRC, 'static', '.htaccess'), join(DIST, '.htaccess'));
const robots = (await readFile(join(SRC, 'static', 'robots.txt'), 'utf8')).replace(/\{\{SITE_URL\}\}/g, siteUrl || '');
await writeFile(join(DIST, 'robots.txt'), siteUrl ? robots : robots.replace(/^Sitemap:.*$/m, '').trimEnd() + '\n', 'utf8');
log('copied static assets');

/* ---- 4. sitemap ---------------------------------------------------------- */
if (siteUrl) {
  const entries = [{ loc: `${siteUrl}/`, priority: '1.0' }];
  for (const lang of languages) {
    for (const page of pages) {
      entries.push({
        loc: `${siteUrl}${canonicalFor(lang, page.id)}`,
        priority: page.priority,
        alternates: languages.map((l) => ({ lang: l, href: `${siteUrl}${canonicalFor(l, page.id)}` })),
      });
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map((e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${buildDate}</lastmod>
    <priority>${e.priority}</priority>${(e.alternates || [])
      .map((a) => `\n    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${a.href}"/>`)
      .join('')}
  </url>`)
  .join('\n')}
</urlset>
`;
  await writeFile(join(DIST, 'sitemap.xml'), xml, 'utf8');
  log('generated sitemap.xml');
} else {
  log('siteUrl is empty — skipped sitemap.xml (set it in site.config.json after deployment)');
}

/* ---- 5. summary ---------------------------------------------------------- */
let bytes = 0;
const walk = async (dir) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) await walk(p);
    else bytes += (await stat(p)).size;
  }
};
await walk(DIST);
log(`dist/ is ready — ${(bytes / 1024).toFixed(1)} kB total, build date ${buildDate}`);
