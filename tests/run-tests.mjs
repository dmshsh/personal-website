/**
 * run-tests.mjs — automated checks for the generated site (no dependencies).
 *
 * Run `npm run build` first, then `npm test`. Every check maps to an
 * acceptance criterion in docs/requirements.md and to a row of the
 * traceability table in docs/traceability.md.
 *
 * Exit code 0 = all checks passed, 1 = at least one failure.
 */

import { readFile, readdir, stat } from 'node:fs/promises';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SRC = join(ROOT, 'src');

const config = JSON.parse(await readFile(join(ROOT, 'site.config.json'), 'utf8'));
const LANGS = config.languages;
const PAGES = config.pages;

const results = [];
const check = (id, name, fn) => results.push({ id, name, fn });

const readDist = (p) => readFile(join(DIST, p), 'utf8');
const exists = async (p) => { try { await stat(join(DIST, p)); return true; } catch { return false; } };

const htmlFiles = [];
for (const lang of LANGS) {
  for (const page of PAGES) htmlFiles.push(`${lang}/${page.id === 'home' ? 'index.html' : page.file}`);
}
const allHtml = ['index.html', '404.html', ...htmlFiles];

const flatten = (obj, prefix = '') =>
  Object.entries(obj).reduce((acc, [k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(acc, flatten(v, key));
    else acc[key] = v;
    return acc;
  }, {});

/* ------------------------------------------------------------- T-A01..A14 */

check('T-A01', 'Build output contains every expected file', async () => {
  const expected = [...allHtml, 'assets/css/styles.css', 'assets/js/site.js', 'assets/js/gateway.js',
    'assets/img/monogram.svg', 'assets/img/favicon.svg', '.htaccess', 'robots.txt'];
  const missing = [];
  for (const f of expected) if (!(await exists(f))) missing.push(f);
  if (missing.length) throw new Error(`missing: ${missing.join(', ')}`);
  return `${expected.length} files present (${htmlFiles.length} localized pages)`;
});

check('T-A02', 'Every page declares the language of its own content', async () => {
  for (const file of htmlFiles) {
    const lang = file.split('/')[0];
    const html = await readDist(file);
    const m = html.match(/<html lang="([a-z-]+)"/);
    if (!m) throw new Error(`${file}: no lang attribute`);
    if (m[1] !== lang) throw new Error(`${file}: lang="${m[1]}" but directory is "${lang}"`);
  }
  return `${htmlFiles.length} pages carry the correct <html lang>`;
});

check('T-A03', 'UTF-8 is declared in the first bytes of every document', async () => {
  for (const file of allHtml) {
    const html = await readDist(file);
    if (!/<meta charset="utf-8">/i.test(html)) throw new Error(`${file}: no <meta charset>`);
    if (html.indexOf('<meta charset="utf-8">') > 200) throw new Error(`${file}: charset declared too late`);
  }
  return `${allHtml.length} documents declare UTF-8 within the first 200 bytes`;
});

check('T-A04', 'Kazakh-specific characters survive the build', async () => {
  const html = await readDist('kk/index.html');
  const required = ['ә', 'ғ', 'қ', 'ң', 'ө', 'ұ', 'ү', 'і'];
  const missing = required.filter((ch) => !html.includes(ch));
  if (missing.length) throw new Error(`characters absent from kk/index.html: ${missing.join(' ')}`);
  if (!html.includes('Дінмұхаммед')) throw new Error('Kazakh spelling of the name is missing');
  return `all ${required.length} Kazakh letters render as UTF-8 text`;
});

check('T-A05', 'Titles and meta descriptions are present, unique and sane', async () => {
  const seen = new Map();
  for (const file of htmlFiles) {
    const html = await readDist(file);
    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
    const desc = (html.match(/<meta name="description" content="([^"]+)"/) || [])[1];
    if (!title || title.length < 10) throw new Error(`${file}: missing or too short <title>`);
    if (!desc || desc.length < 40) throw new Error(`${file}: missing or too short description`);
    if (desc.length > 300) throw new Error(`${file}: description too long (${desc.length})`);
    if (seen.has(title)) throw new Error(`${file}: duplicate title with ${seen.get(title)}`);
    seen.set(title, file);
  }
  return `${htmlFiles.length} unique titles, all descriptions between 40 and 300 characters`;
});

check('T-A06', 'No unresolved template placeholders in the output', async () => {
  for (const file of allHtml) {
    const html = await readDist(file);
    const left = html.match(/\{\{[^}]+\}\}/g);
    if (left) throw new Error(`${file}: ${left.slice(0, 3).join(', ')}`);
  }
  return 'no {{...}} tokens remain in any generated file';
});

check('T-A07', 'The three locales expose exactly the same keys, all non-empty', async () => {
  const flat = {};
  for (const lang of LANGS) flat[lang] = flatten(JSON.parse(await readFile(join(SRC, 'i18n', `${lang}.json`), 'utf8')));
  const base = Object.keys(flat[config.defaultLang]).sort();
  for (const lang of LANGS) {
    const keys = Object.keys(flat[lang]).sort();
    const missing = base.filter((k) => !keys.includes(k));
    const extra = keys.filter((k) => !base.includes(k));
    if (missing.length || extra.length) throw new Error(`${lang}: missing ${missing.join(',') || '-'} / extra ${extra.join(',') || '-'}`);
    const empty = keys.filter((k) => typeof flat[lang][k] !== 'string' || flat[lang][k].trim() === '');
    if (empty.length) throw new Error(`${lang}: empty values for ${empty.join(', ')}`);
  }
  return `${base.length} keys × ${LANGS.length} locales, no gaps and no empty strings`;
});

check('T-A08', 'Content is actually translated, not copied between locales', async () => {
  const flat = {};
  for (const lang of LANGS) flat[lang] = flatten(JSON.parse(await readFile(join(SRC, 'i18n', `${lang}.json`), 'utf8')));
  /* Proper nouns, brand names and technology lists are written the same way in
     all three languages, so they are listed here instead of being flagged. */
  const properNouns = new Set([
    'footer.github', 'contact.github_title', 'interests.h4_title',
    'gateway.kk', 'gateway.ru', 'gateway.en',
    'education.c6_subject', 'projects.qolay_stack', 'projects.inventory_stack',
    'projects.jetker_stack', 'projects.tiu_stack', 'projects.fds_stack',
  ]);
  const prose = [];
  const labels = [];
  for (const key of Object.keys(flat.en)) {
    if (key.startsWith('lang.') || properNouns.has(key)) continue;
    const values = LANGS.map((l) => flat[l][key]);
    const longest = Math.max(...values.map((v) => v.length));
    /* Prose must be distinct in all three languages. Short labels may coincide
       between Kazakh and Russian (both Cyrillic), but never with English. */
    if (longest >= 25) {
      if (new Set(values).size < LANGS.length) throw new Error(`prose identical across locales: ${key}`);
      prose.push(key);
    } else {
      if (flat.en[key] === flat.ru[key] || flat.en[key] === flat.kk[key]) {
        throw new Error(`English text left in a Cyrillic locale: ${key}`);
      }
      labels.push(key);
    }
  }
  const latin = Object.entries(flat.kk)
    .filter(([k, v]) => !properNouns.has(k) && !k.startsWith('lang.') && v.length > 25 && !/[\u0400-\u04FF]/.test(v));
  if (latin.length) throw new Error(`Kazakh values without Cyrillic text: ${latin.map(([k]) => k).join(', ')}`);
  return `${prose.length} prose strings distinct in all 3 languages, ${labels.length} short labels checked against English`;
});

check('T-A09', 'Every internal link and in-page anchor resolves', async () => {
  let links = 0;
  for (const file of allHtml) {
    const html = await readDist(file);
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of hrefs) {
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      links += 1;
      const [pathAndQuery, hash] = href.split('#');
      const path = pathAndQuery.split('?')[0];
      /* Relative links resolve against the page; absolute ones (404.html only)
         resolve against the site root. */
      let rel;
      if (!path) rel = file;
      else if (path.startsWith('/')) rel = path.replace(/^\//, '') + (path.endsWith('/') ? 'index.html' : '');
      else rel = posix.normalize(posix.join(posix.dirname(file), path));
      if (rel.endsWith('/')) rel += 'index.html';
      if (!(await exists(rel))) throw new Error(`${file}: broken link ${href} -> ${rel}`);
      if (hash) {
        const targetHtml = await readDist(rel);
        if (!new RegExp(`id="${hash}"`).test(targetHtml)) throw new Error(`${file}: missing anchor #${hash} in ${rel}`);
      }
    }
  }
  return `${links} internal links and anchors all resolve inside dist/`;
});

check('T-A10', 'Language switcher is complete on every page and keeps the visitor in place', async () => {
  for (const lang of LANGS) {
    for (const page of PAGES) {
      const file = `${lang}/${page.file}`;
      const html = await readDist(file);
      for (const other of LANGS) {
        const expectedHref = other === lang ? page.file : `../${other}/${page.file}`;
        if (!html.includes(`href="${expectedHref}" lang="${other}"`)) {
          throw new Error(`${file}: no switcher link to ${expectedHref}`);
        }
      }
      const current = [...html.matchAll(/data-lang-link="([a-z]{2})" aria-current="true"/g)];
      if (current.length !== 1 || current[0][1] !== lang) throw new Error(`${file}: aria-current on the switcher is wrong`);
    }
  }
  return `${LANGS.length * PAGES.length} pages link to the same page in all ${LANGS.length} languages`;
});

check('T-A16', 'The build is portable: no host-root paths except on the 404 page', async () => {
  for (const file of allHtml) {
    if (file === '404.html') continue;
    const html = await readDist(file);
    const absolute = [...html.matchAll(/(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]);
    if (absolute.length) throw new Error(`${file}: host-root path ${absolute[0]}`);
  }
  const notFound = await readDist('404.html');
  if (!/href="\/kk\/"/.test(notFound)) throw new Error('404.html must use host-root links');
  return 'pages use relative URLs only; 404.html intentionally uses root-absolute links';
});

check('T-A11', 'Accessibility basics: one h1, ordered headings, alt text, current page marked', async () => {
  for (const file of allHtml) {
    const html = await readDist(file);
    const h1 = html.match(/<h1[^>]*>/g) || [];
    if (h1.length !== 1) throw new Error(`${file}: ${h1.length} <h1> elements`);
    const levels = [...html.matchAll(/<h([1-4])[^>]*>/g)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i += 1) {
      if (levels[i] - levels[i - 1] > 1) throw new Error(`${file}: heading jump h${levels[i - 1]} → h${levels[i]}`);
    }
    for (const img of html.match(/<img[^>]*>/g) || []) {
      if (!/\salt="/.test(img)) throw new Error(`${file}: <img> without alt`);
      if (/\salt=""/.test(img) && !/aria-hidden/.test(img)) throw new Error(`${file}: empty alt without aria-hidden`);
    }
    for (const svg of html.match(/<svg[^>]*>/g) || []) {
      if (!/aria-hidden="true"|role="img"/.test(svg)) throw new Error(`${file}: <svg> is neither hidden nor labelled`);
    }
    if (!/class="skip-link"/.test(html) && !file.includes('404') && file !== 'index.html') {
      throw new Error(`${file}: no skip link`);
    }
  }
  for (const file of htmlFiles) {
    const html = await readDist(file);
    const current = (html.match(/aria-current="page"/g) || []).length;
    if (current !== 1) throw new Error(`${file}: ${current} navigation items marked as current`);
  }
  return 'single h1, no heading jumps, labelled images, skip links and one current nav item per page';
});

check('T-A12', 'Colour contrast of the palette meets WCAG 2.1 AA', async () => {
  const srgb = (hex) => {
    const v = hex.replace('#', '');
    return [0, 2, 4].map((i) => {
      const c = parseInt(v.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  };
  const lum = (hex) => { const [r, g, b] = srgb(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const pairs = [
    ['light body text', '#191817', '#fbf9f6', 4.5],
    ['light muted text', '#5a544e', '#fbf9f6', 4.5],
    ['light link', '#0a5c55', '#fbf9f6', 4.5],
    ['light button label', '#fbf9f6', '#0a5c55', 4.5],
    ['light active nav', '#0a5c55', '#e0efed', 4.5],
    ['light card surface text', '#191817', '#ffffff', 4.5],
    ['light soft surface text', '#5a544e', '#f2eee7', 4.5],
    ['dark body text', '#ece9e3', '#131312', 4.5],
    ['dark muted text', '#a9a39a', '#131312', 4.5],
    ['dark link', '#6fcfc2', '#131312', 4.5],
    ['dark button label', '#131312', '#6fcfc2', 4.5],
    ['dark active nav', '#6fcfc2', '#15302d', 4.5],
    ['dark card text', '#ece9e3', '#1b1a18', 4.5],
    ['light focus ring', '#b4530a', '#fbf9f6', 3],
    ['dark focus ring', '#f0a35e', '#131312', 3],
  ];
  const lines = [];
  for (const [name, fg, bg, min] of pairs) {
    const r = ratio(fg, bg);
    if (r < min) throw new Error(`${name}: ${r.toFixed(2)}:1 < ${min}:1`);
    lines.push(`${name} ${r.toFixed(2)}:1`);
  }
  return `${pairs.length} colour pairs pass (lowest ${Math.min(...pairs.map(([, f, b]) => ratio(f, b))).toFixed(2)}:1)`;
});

check('T-A13', 'No third-party requests, no inline handlers, external links are safe', async () => {
  /* The site's own public host appears in canonical and hreflang links. */
  const ownHost = config.siteUrl ? new URL(config.siteUrl).hostname : null;
  const allowedLinkHosts = ['github.com', 'kbtu.edu.kz', ...(ownHost ? [ownHost] : [])];
  for (const file of allHtml) {
    const html = await readDist(file);
    for (const m of html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)) {
      const url = new URL(m[1]);
      if (url.protocol !== 'https:') throw new Error(`${file}: non-HTTPS resource ${m[1]}`);
      if (!allowedLinkHosts.includes(url.hostname)) throw new Error(`${file}: unexpected external host ${url.hostname}`);
    }
    /* Resources must be loaded relatively; only canonical/alternate/me links may
       carry an absolute URL, and only to the site's own host or an allowed one. */
    for (const tag of html.match(/<(?:img|script|link)\b[^>]*>/g) || []) {
      const url = (tag.match(/(?:src|href)="(https?:\/\/[^"]+)"/) || [])[1];
      if (!url) continue;
      const isMetaLink = /<link\b/.test(tag) && /rel="(canonical|alternate)"/.test(tag);
      if (!isMetaLink) throw new Error(`${file}: resource loaded from an absolute URL ${url}`);
      if (ownHost && new URL(url).hostname !== ownHost) {
        throw new Error(`${file}: canonical/alternate points at ${new URL(url).hostname}`);
      }
    }
    if (/\son(?:click|load|error|mouseover)=/.test(html)) throw new Error(`${file}: inline event handler found`);
    for (const a of html.match(/<a [^>]*target="_blank"[^>]*>/g) || []) {
      if (!/rel="[^"]*noopener/.test(a)) throw new Error(`${file}: target=_blank without rel=noopener`);
    }
  }
  return `all assets are same-origin${ownHost ? ` (own host only in canonical/hreflang)` : ''}, no inline handlers, every new-tab link uses rel="noopener"`;
});

check('T-A14', 'Hosting configuration enforces HTTPS, UTF-8 and a custom error page', async () => {
  const htaccess = await readDist('.htaccess');
  const needles = [
    ['HTTPS redirect', /RewriteRule \^\(\.\*\)\$ https:/],
    ['default charset', /AddDefaultCharset UTF-8/],
    ['404 document', /ErrorDocument 404 \/404\.html/],
    ['directory listing disabled', /Options -Indexes/],
    ['nosniff header', /X-Content-Type-Options/],
    ['content security policy', /Content-Security-Policy/],
  ];
  for (const [name, re] of needles) if (!re.test(htaccess)) throw new Error(`.htaccess: ${name} missing`);
  const robots = await readDist('robots.txt');
  if (!/User-agent: \*/.test(robots)) throw new Error('robots.txt: no user-agent rule');
  return `${needles.length} hosting rules verified in .htaccess, robots.txt present`;
});

check('T-A15', 'Page weight stays within the performance budget', async () => {
  const budgetKb = 120;
  const css = (await stat(join(DIST, 'assets/css/styles.css'))).size;
  const js = (await stat(join(DIST, 'assets/js/site.js'))).size;
  const page = (await stat(join(DIST, 'kk/index.html'))).size;
  const img = (await stat(join(DIST, 'assets/img/monogram.svg'))).size;
  const total = (css + js + page + img) / 1024;
  if (total > budgetKb) throw new Error(`first view ${total.toFixed(1)} kB exceeds ${budgetKb} kB`);
  return `first view ≈ ${total.toFixed(1)} kB (budget ${budgetKb} kB), zero external requests`;
});

check('T-A17', 'Cached assets are referenced with a content version', async () => {
  let refs = 0;
  for (const file of allHtml) {
    const html = await readDist(file);
    for (const m of html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)) {
      const [path, query] = m[1].split('?');
      refs += 1;
      if (/\.(css|js)$/.test(path) && !/^v=[0-9a-f]{8}$/.test(query || '')) {
        throw new Error(`${file}: ${m[1]} has no content version`);
      }
      const resolved = posix.normalize(posix.join(posix.dirname(file), path)).replace(/^\//, '');
      if (!(await exists(resolved))) throw new Error(`${file}: missing asset ${path}`);
    }
  }
  return `${refs} asset references resolve; every CSS and JS URL carries an 8-character content hash`;
});

check('T-A18', 'No inline style attributes, so the strict CSP applies cleanly', async () => {
  /* .htaccess sends style-src 'self', which blocks style="..." attributes: the
     browser logs a CSP error and silently drops the declaration. Regression
     guard for defect D-08, found on the deployed site. */
  for (const file of allHtml) {
    const html = await readDist(file);
    const inline = html.match(/<[^>]+\sstyle="[^"]*"/g);
    if (inline) throw new Error(`${file}: inline style attribute — ${inline[0].slice(0, 70)}`);
  }
  const htaccess = await readDist('.htaccess');
  if (!/style-src 'self'/.test(htaccess)) throw new Error(".htaccess: style-src 'self' is no longer declared");
  return `${allHtml.length} documents carry no inline style attribute; CSP keeps style-src 'self'`;
});

/* ------------------------------------------------------------------ runner */

const stamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
console.log(`\nAutomated checks — ${stamp} UTC\n${'='.repeat(78)}`);
let failed = 0;
for (const { id, name, fn } of results) {
  try {
    const detail = await fn();
    console.log(`PASS  ${id}  ${name}\n            ${detail}`);
  } catch (error) {
    failed += 1;
    console.log(`FAIL  ${id}  ${name}\n            ${error.message}`);
  }
}
console.log('='.repeat(78));
console.log(`${results.length - failed} passed, ${failed} failed, ${results.length} total\n`);
process.exit(failed ? 1 : 0);
