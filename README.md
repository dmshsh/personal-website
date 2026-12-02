# Trilingual personal website — Kazakh · Russian · English

Personal website of **Dinmukhammed Amangeldy**, third-year Information Systems
student at KBTU (Almaty). Built as the individual study project (TSIS #01) for the
Software Engineering course: an original personal site produced through a
documented vibe-coding workflow, with requirements, design, tests, review and a
public launch treated as one traceable engineering process.

**Live site:** see `04_Demo.txt` (public HTTPS URL on InfinityFree)
**Vibe-coding platform used:** Claude (Opus 5) — Claude Code / Claude app
**Licence:** MIT for the code, author's copyright for the texts (see `LICENSE`)

---

## What it is, in one paragraph

Six content pages — home, education, projects, interests, plans, contact — are
written once as HTML templates and once per language as a JSON locale file. A
180-line Node.js script with **zero dependencies** renders them into 18 static
pages (`/kk/`, `/ru/`, `/en/`), a root language gateway and a trilingual 404 page,
copies the assets and the Apache configuration, and writes a sitemap. A 16-check
test suite then validates the output before it is uploaded by FTP to InfinityFree
free hosting and served over HTTPS. There is no framework, no CSS library, no web
font, no analytics and no third-party request of any kind.

## Quick start

```bash
node --version        # v18 or newer is enough; nothing else is required
npm run build         # src/ + site.config.json  ->  dist/
npm test              # 18 automated checks over dist/ and the locale files
npm run serve         # build, then serve dist/ on http://localhost:8080
npm run release       # build + test, the command to run before every upload
```

There is nothing to install: `dependencies` and `devDependencies` are empty on
purpose (ADR-02 in `docs/04-design.md`).

## Repository map

```
build.mjs              static site generator (templates + locales -> dist/)
site.config.json       public URL, GitHub links, language list, page list
src/
  layout.html          page shell: head, header, nav, language switcher, footer
  pages/*.html         body of each of the six pages, rendered once per language
  gateway.html         root language gateway (trilingual)
  404.html             trilingual error page
  i18n/{kk,ru,en}.json all text, one shared key set of 244 keys per language
  static/
    css/styles.css     design tokens, layout, components, light/dark, print
    js/site.js         progressive enhancement: menu, theme, language memory
    js/gateway.js      language routing on the root page only
    img/*.svg          monogram and favicon, drawn for this project
    .htaccess          HTTPS redirect, UTF-8, security headers, caching, 404
    robots.txt
tests/
  run-tests.mjs        18 automated checks (T-A01 … T-A16)
  serve.mjs            local static server that mimics the host
docs/
  01-requirements.md   audience, scope, constraints, risks, FR/NFR, user stories
  02-backlog.md        prioritized backlog, two iterations, supervision checkpoints
  03-content-privacy.md content inventory, public/private/omitted, ethics review
  04-design.md         sitemap, wireframes, architecture, UML index, ADR-01…ADR-05
  05-traceability.md   every acceptance criterion -> test -> result
  06-test-report.md    automated and manual test runs, defects, security review
  07-ai-workflow.md    AI exchanges, context engineering, agentic review outcome
  08-deployment.md     InfinityFree launch evidence, limitations, reflection
  diagrams/            Mermaid and PlantUML sources + rendered SVG/PNG
dist/                  build output, committed on purpose (ADR-05)
```

## How the three languages work

* Every page is **pre-rendered per language**, so `<html lang>` is always correct
  and the site is complete without JavaScript (ADR-01).
* The header switcher is three plain links to the **same page** in the other
  languages, with `hreflang` and `aria-current`.
* `/` is a readable language gateway; with JavaScript it honours the last chosen
  language, then `navigator.languages`, then English.
* Adding a language means adding `src/i18n/<code>.json` and one entry in
  `site.config.json` — nothing else changes. The build fails loudly if a key is
  missing, instead of shipping an empty string.

## Conventions

* **Content never lives in HTML.** Templates contain only `{{t:key}}` references.
  To fix a typo, edit the locale file and rebuild.
* **Keys are shared.** All three locales expose exactly the same key set; check
  T-A07 fails the build otherwise.
* **URLs are relative** (ADR-04) so `dist/` runs at a domain root, in a
  subdirectory or straight from disk. Only `404.html` uses root-absolute links.
* **JavaScript is enhancement only.** No feature may exist that is unreachable
  with JavaScript disabled.
* **No dependency may be added** without an ADR explaining why the site cannot
  meet NFR-04 and NFR-06 otherwise.
* Commits are small and imperative: `build: emit relative URLs`, `content: fix
  Kazakh BI term`, `test: add target-size check`.

## Deployment (InfinityFree)

1. `npm run release` — build and verify.
2. Upload everything inside `dist/` into `htdocs/` on the host (FTP or the online
   file manager). `.htaccess` must be uploaded too; it is a hidden file.
3. Enable the free SSL certificate for the subdomain in the control panel and open
   the `https://` address.
4. Re-run the manual checks from `docs/06-test-report.md` **against the public
   URL**, not against localhost.

## Accessibility and privacy in one line each

WCAG 2.1 AA contrast, single `<h1>` per page, skip link, visible focus, full
keyboard operation, `prefers-reduced-motion` honoured — and no cookies, no
analytics, no forms, no third-party request, with only the visitor's language and
theme preference stored in their own browser.
