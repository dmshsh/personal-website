# T3 — Software design, architecture and UML models

## 4.1 Sitemap

```
/                                  language gateway (trilingual, no content of its own)
├── /kk/   index · education · projects · interests · future · contact
├── /ru/   index · education · projects · interests · future · contact
└── /en/   index · education · projects · interests · future · contact
/404.html                          trilingual error page, returned at any depth
/robots.txt   /sitemap.xml   /assets/{css,js,img}
```

![Sitemap of the website](diagrams/png/sitemap.png)

Depth is never more than two levels, and from any page every other page of the same
language is one click away (header navigation), as is the same page in the two other
languages (language switcher). Editable source: `docs/diagrams/sitemap.mmd`.

## 4.2 Wireframes

Low-fidelity wireframes are in `docs/diagrams/`:

| File | Layout |
|------|--------|
| `wireframe-desktop-home.svg` | Desktop ≥768 px, home page: sticky header (brand · nav · language switcher · theme), hero, three "now" cards, four "at a glance" cards, footer |
| `wireframe-desktop-content.svg` | Desktop, content page: heading, lead paragraph, timeline or card grid, table, note block |
| `wireframe-mobile-home.svg` | 375 px, home page: brand, Menu button, language switcher, stacked hero and single-column cards |
| `wireframe-mobile-menu.svg` | 375 px with the navigation menu expanded under the header |

![Wireframe: desktop home page](diagrams/png/wireframe-desktop-home.png)

![Wireframe: desktop content page](diagrams/png/wireframe-desktop-content.png)

![Wireframe: mobile home page at 375 px](diagrams/png/wireframe-mobile-home.png)

![Wireframe: mobile navigation menu expanded](diagrams/png/wireframe-mobile-menu.png)

Layout rules taken from the wireframes: one content column of at most 44 rem for
reading, a wider 64 rem band for the header, footer and card grids, and card grids
built with `repeat(auto-fit, minmax(14rem, 1fr))` so they collapse from four to two
to one column without a single extra media query.

## 4.3 Architecture

Two separate stages, which is the whole point of the design:

**Build time (developer machine, Node.js ≥18, zero dependencies)**

```
src/i18n/{kk,ru,en}.json ─┐
src/layout.html           ├─► build.mjs ─► dist/{kk,ru,en}/*.html + dist/index.html
src/pages/*.html          │              + dist/404.html + dist/assets/** + .htaccess
src/static/**             ─┘              (+ sitemap.xml when the public URL is known)
```

**Run time (InfinityFree shared Apache + visitor's browser)**

```
Browser ──HTTPS──► Apache (.htaccess: HTTPS redirect, UTF-8, CSP, caching, 404)
                     └─► static HTML + one CSS file + one JS file + two SVGs
```

There is no server-side code, no database and no API. The only runtime JavaScript
(`site.js`, ≈120 lines) is progressive enhancement: the mobile menu, the theme
toggle, remembering the chosen language and a motion-safe reveal animation. With
JavaScript disabled every page still renders, every link works and the language
switcher still switches languages, because it is made of ordinary links.

### Component structure

| Component | Responsibility | Lives in |
|-----------|----------------|----------|
| `build.mjs` | Reads config, locales and templates; resolves `{{t:…}}`, `{{url:…}}`, `{{ASSET:…}}`; generates nav, language switcher, canonical and `hreflang` links; writes `dist/` | build time |
| `site.config.json` | Single place for the public URL, GitHub links, language list and page list | build time |
| `layout.html` | Page shell: head, skip link, header (brand, nav, language switcher, theme toggle), `<main>`, footer | build time |
| `pages/*.html` | Body of one page, written once and rendered three times | build time |
| `i18n/*.json` | All text of one language, one shared key set | build time |
| `styles.css` | Design tokens (colour, type, spacing), layout, components, light/dark, print | run time |
| `site.js` | Mobile menu, theme toggle, language memory, reveal animation | run time |
| `gateway.js` | Language routing on the root page only | run time |
| `.htaccess` | HTTPS redirect, charset, error document, security headers, caching | run time |
| `tests/run-tests.mjs` | 16 automated checks over `dist/` and the locale files | verification |
| `tests/serve.mjs` | Local static server that mimics the host's index and 404 behaviour | verification |

### Navigation

One header navigation, generated per language from `site.config.json`, so the three
languages can never show different menus. The current page carries
`aria-current="page"` and a filled background. Below 768 px the list collapses
behind a Menu button (`aria-expanded`, Escape closes it, choosing a link closes it).
The footer repeats the two links a visitor may want at the end of a page: the
privacy statement and GitHub.

### Language-switching mechanism

1. **Build time.** Each page is rendered once per language into `/kk/`, `/ru/` and
   `/en/`, with the correct `<html lang>` and localized `<title>`/`description`.
2. **In the header.** The switcher is three ordinary `<a>` elements pointing to the
   *same* page in the other two languages (`../kk/projects.html` and so on), with
   `lang`, `hreflang` and `aria-current="true"` on the active one. No JavaScript is
   involved, so it works for every visitor and every crawler.
3. **At the root.** `/` is a real, readable language gateway. With JavaScript it
   redirects to the language the visitor used last (`localStorage`), otherwise to
   the first match in `navigator.languages`, otherwise English. Without JavaScript
   the visitor simply sees and clicks one of three links.
4. **Memory.** Clicking a switcher link, or simply opening a localized page, stores
   the language in `localStorage` for the next visit to `/`.
5. **For search engines.** Every page carries `rel="canonical"` plus `hreflang`
   alternates for all three languages and `x-default` for the gateway.

### Storage approach

No server-side storage of any kind. In the browser, exactly two keys in
`localStorage`: `dimash.lang` and `dimash.theme`. Both are visitor preferences,
never personal data, never transmitted anywhere, and both reads and writes are
wrapped in `try/catch` so the site keeps working in private mode or with storage
disabled. There are no cookies, so no cookie banner is needed — the honest version
of a privacy control is not collecting the data.

## 4.4 UML models

| Model | Kind | Editable source | Rendered |
|-------|------|-----------------|----------|
| Language switching on a content page | **Sequence diagram** | `docs/diagrams/sequence-language-switch.mmd` (Mermaid) | `docs/diagrams/sequence-language-switch.svg` |
| Visitor and author goals | Use-case diagram | `docs/diagrams/usecase.puml` (PlantUML) | `docs/diagrams/usecase.svg` |
| Build and runtime components | **Component diagram** | `docs/diagrams/components.puml` (PlantUML) + `components.mmd` (Mermaid) | `docs/diagrams/components.svg` |
| Site structure | Sitemap graph | `docs/diagrams/sitemap.mmd` (Mermaid) | `docs/diagrams/sitemap.svg` |

![Sequence diagram: switching language on a content page](diagrams/png/sequence-language-switch.png)

![Component diagram: build time and run time](diagrams/png/components.png)

![Use-case diagram](diagrams/png/usecase.png)

The submission requires one use-case *or* sequence diagram and one component *or*
class diagram; both required kinds are present, in editable text source, plus two
extra models.

## 4.5 Architecture decision records

### ADR-01 — Pre-render one file per language instead of switching text in the browser

**Context.** The site must exist in three languages, declare the page language
correctly, and stay maintainable by one person.
**Options.**
(a) One HTML file per page, with `data-i18n` attributes replaced by JavaScript from
a JSON dictionary at run time.
(b) One directory per language, generated at build time from shared templates.
(c) Three hand-written copies of every page.
**Decision.** (b).
**Trade-offs.** (a) is the smallest amount of code and needs no build step, but the
document would arrive in one language and be rewritten after load: `<html lang>`
would be wrong until the script ran, a visitor without JavaScript would see one
language only, and crawlers would index a single version. (c) has no tooling at all
but guarantees drift between copies — the exact failure the brief warns about. (b)
costs a 180-line build script and a mandatory rebuild after every text change, and
produces three times as many files in `dist/`; in exchange every page is correct,
static, indexable and readable without JavaScript, and the three languages cannot
diverge structurally because they come from one template.
**Consequences.** `npm run build` is required before deploying; the automated check
T-A02 verifies the `lang` attribute of all 18 pages, and T-A07/T-A08 verify that the
locales stay in step.

### ADR-02 — No framework, no dependencies, no web fonts

**Context.** Any CSS framework was allowed by the brief, and Tailwind or Bootstrap
would have produced a layout faster.
**Decision.** Hand-written CSS with custom properties; `package.json` with empty
`dependencies` and `devDependencies`; system fonts only.
**Trade-offs.** Writing ~450 lines of CSS by hand took longer than composing utility
classes, and there is no component library to borrow from, so a future redesign is
more work. In exchange: the first view is ≈30 kB instead of several hundred, there
is no third-party request (so no visitor data leaves the origin, which NFR-04
demands), there is no supply-chain or licence-compliance surface, nothing can break
when a CDN changes, and the whole stylesheet is small enough for the author to
explain line by line at the demonstration — which the brief explicitly requires.
**Consequences.** Dark mode, the grid system and the focus styles are all hand-rolled
and therefore covered by the automated contrast check T-A12 rather than by a
vendor's guarantees.

### ADR-03 — GitHub as the only contact channel, and no contact form

**Context.** The brief asks for a clear contact method that does not expose
unnecessary personal data. A contact form is the conventional answer.
**Decision.** Link the GitHub profile; publish no e-mail address and no form.
**Trade-offs.** A visitor without a GitHub account has one extra step, and the site
loses the "message sent" interaction that looks good in a demo. But a form on free
hosting would either be cosmetic — which the brief says earns no credit — or would
need a server-side handler storing visitors' names and messages, creating a data
processing obligation and a spam target, while InfinityFree blocks outgoing mail
anyway. Publishing a bare address invites scraping. GitHub is public, reversible
(the link can be changed in one locale key), and lets the author send documents
privately instead of publishing them.
**Consequences.** FR-08 is satisfied by links plus the privacy statement; the
absence of forms is itself an argued security control in `06-test-report.md`.

### ADR-04 — Relative URLs everywhere except the 404 page

**Context.** The first build emitted host-root paths (`/assets/css/styles.css`).
That broke as soon as the site was served from a subdirectory during review
(defect D-01).
**Decision.** The build computes every link and asset reference relative to the page
being rendered. `404.html` is the single exception and keeps root-absolute paths.
**Trade-offs.** Relative URLs make the build slightly more complex (the renderer has
to know the path of the page it is writing) and produce `../assets/...` strings that
are less obvious to read. In exchange the same `dist/` works at a domain root, in a
subdirectory, behind a preview URL and opened straight from disk — which also makes
local manual testing honest. The 404 page cannot be relative, because the server
returns it for `/a/b/c/wrong.html` as well as for `/wrong.html`; relative links
would then point at directories that do not exist.
**Consequences.** Check T-A16 fails the build if a host-root path reappears on any
page other than `404.html`.

### ADR-05 — Commit `dist/` to the repository

**Context.** Build output is usually git-ignored.
**Decision.** `dist/` is committed.
**Trade-offs.** It makes diffs noisier and the two states can disagree if someone
edits `dist/` by hand. But the submission must tie a public URL to a commit
identifier, and the free host is uploaded by FTP rather than by a pipeline, so
committing the exact bytes that were uploaded is what makes the deployment
reproducible and auditable. A future GitHub Actions workflow (backlog item B-22)
would rebuild and compare, making the commit redundant — at that point the decision
should be revisited.
