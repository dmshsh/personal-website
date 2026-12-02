# T6 (part 2) — Test execution, defects and security review

## 6.1 Strategy

Three layers, deliberately in this order:

1. **Automated checks** (`npm test`, 18 cases) — everything a script can decide:
   structure, encoding, locale parity, links, headings, contrast ratios, hosting
   configuration, payload budget. They run before every upload and are the reason
   a regression cannot reach the host unnoticed.
2. **Manual checks on the deployed site** (15 cases) — everything a script cannot
   decide, and everything that depends on the shared host rather than on the
   development machine: real responsiveness, keyboard operation, the behaviour of
   `.htaccess` on Apache, the 404 status code, the certificate.
3. **Agentic review** — an independent AI agent reviewing the code against the
   requirements, security, accessibility and maintainability; every finding then
   verified by the author (`07-ai-workflow.md`).

No test counts as passed until its evidence exists: a run log, a screenshot or a
recorded observation.

## 6.2 Automated run

Command: `npm run release` (build, then the checks). Full log:
`evidence/automated-checks-run.txt`, captured on 2026-12-02 after the review fixes.

```
18 passed, 0 failed, 18 total
```

| ID | Check | Result and measured value |
|----|-------|---------------------------|
| T-A01 | Build output complete | PASS — 27 expected files present, 18 localized pages |
| T-A02 | `<html lang>` matches the directory | PASS — 18/18 pages |
| T-A03 | UTF-8 declared early | PASS — 20 documents, charset within the first 200 bytes |
| T-A04 | Kazakh letters survive the build | PASS — ә ғ қ ң ө ұ ү і all present in `/kk/` |
| T-A05 | Titles and descriptions | PASS — 18 unique titles, descriptions 40–300 characters |
| T-A06 | No unresolved `{{…}}` placeholders | PASS |
| T-A07 | Locale parity | PASS — 244 keys × 3 locales, no gaps, no empty strings |
| T-A08 | Content really translated | PASS — prose distinct in all three languages; Kazakh values contain Cyrillic |
| T-A09 | Internal links and anchors | PASS — 284 links resolve, including `#privacy` |
| T-A10 | Language switcher | PASS — 18 pages × 3 languages, exactly one `aria-current` |
| T-A11 | Accessibility basics | PASS — one `<h1>`, no heading jumps, `alt` everywhere, one current nav item |
| T-A12 | Contrast | PASS — 15 colour pairs, lowest ratio 4.78 : 1 (AA needs 4.5 : 1) |
| T-A13 | No third-party requests, safe links | PASS — all assets same-origin, no inline handlers, `rel="noopener"` on every new-tab link |
| T-A14 | Hosting configuration | PASS — 6 rules verified in `.htaccess`, `robots.txt` present |
| T-A15 | Performance budget | PASS — first view ≈ 32.3 kB of a 120 kB budget |
| T-A16 | Portability | PASS — no host-root path outside `404.html` |
| T-A17 | Cached assets carry a content version | PASS — 80 asset references resolve, every CSS and JS URL carries an 8-character content hash |
| T-A18 | No inline styles, strict CSP applies | PASS — 20 documents carry no `style` attribute; `style-src 'self'` kept |

### Fail-fast behaviour (evidence for AC-13)

Removing one key from `src/i18n/kk.json` and running the build:

```
$ node build.mjs   # with home.cta_projects removed from kk.json
Error: Missing translation "home.cta_projects" in locale "kk"
```

The build stops instead of shipping an empty button label. Log:
`evidence/fail-fast-check.txt`.

## 6.3 Required-content checklist (FR-04)

| Required by the brief | Where it is | KK | RU | EN |
|-----------------------|-------------|----|----|----|
| Home page with short introduction and clear language selector | `/index.html` gateway + home hero + note | ✓ | ✓ | ✓ |
| Education: KBTU and major | Education → study path | ✓ | ✓ | ✓ |
| Previous high school | Education → Lyceum No. 165, Almaty | ✓ | ✓ | ✓ |
| Completed subjects / learning portfolio | Education → table of eight subjects | ✓ | ✓ | ✓ |
| Hobbies, achievements, extracurricular activities | Interests page, three sections | ✓ | ✓ | ✓ |
| Projects or evidence of skills, links only when safe | Projects page, eight entries, private repositories marked | ✓ | ✓ | ✓ |
| Future study or career plans | Plans page, four horizons + study goals | ✓ | ✓ | ✓ |
| Contact or professional links + short privacy statement | Contact page + footer link | ✓ | ✓ | ✓ |
| Accessible navigation, meaningful titles, alt text, responsive layout | Every page (T-A05, T-A11, T-M02) | ✓ | ✓ | ✓ |

## 6.4 Defects found and corrections

| ID | Found by | Severity | Defect | Correction | Regression guard |
|----|----------|----------|--------|------------|------------------|
| D-01 | Author, reviewing the build in a subdirectory | High | All asset and link URLs were host-root absolute (`/assets/css/styles.css`), so the site rendered unstyled anywhere but a domain root | Build now emits URLs relative to the page being rendered; `404.html` deliberately keeps root-absolute links (ADR-04) | New check T-A16 |
| D-02 | Automated check T-A08 | Medium | The Kazakh and Russian strings for the Business Intelligence subject were identical, i.e. Kazakh was not really translated | Kazakh now uses "Бизнес-талдау"; the term was made consistent across the whole Kazakh locale | T-A08 |
| D-03 | Author, accessibility pass | Medium | Language-switcher targets were ≈21 px high, below the 24 px WCAG 2.2 minimum; mobile nav links were ≈40 px | Padding increased: switcher ≈26 px, mobile navigation links ≈44 px | T-M02/T-M03 (manual) |
| D-04 | Author, deliberate experiment | — (verification, not a defect) | Confirmed that a missing key stops the build instead of producing an empty string | — | Documented in 6.2 |
| D-06 | Author, deployed-site run T-M01 | High | A link to `contact.html#privacy` left the visitor at the top of the page: the browser's fragment scroll did not fire together with CSS smooth scrolling, and the target section was still transparent, waiting for its reveal animation | `site.js` now resolves the fragment itself on `load` and `hashchange`: it reveals the target, scrolls it into view and moves focus to it, which also makes the skip link move focus and not just the viewport | New manual case T-M16 |
| D-07 | Author, deployed-site run T-M12 | Medium | `.htaccess` caches CSS and JS for a month under stable URLs, so a returning visitor would keep the old files after a release | The build appends an 8-character content hash to every CSS and JS reference, so a changed file gets a new URL while unchanged files stay cached | New check T-A17 |
| D-08 | Review pass on the deployed site | High | `style-src 'self'` in the CSP blocks `style` attributes: every page logged eight CSP errors and the affected margins were silently dropped (for example the "Where to go next" block lost its top margin) | All inline declarations moved into the stylesheet as classes; the CSP stays strict rather than being weakened with `'unsafe-inline'` | New check T-A18 |
| D-09 | Review pass on the deployed site | Medium | Because the script is deferred, sections the browser had already painted were hidden and then revealed again, so content above the fold flashed on every load | Elements inside the first viewport are marked visible in the same synchronous task as the `.js` class, and only sections below the fold are animated | Manual re-check at desktop and mobile widths |
| D-10 | Review pass | Low | `robots.txt` carried both `Allow: /` and an empty `Disallow:` line — redundant | Removed the empty directive | T-A14 |

## 6.5 Manual run on the deployed site

Executed against **https://dimash-dev.fwh.is** on 2026-12-01 and re-verified on
2026-12-02, in the Claude desktop browser pane and in Chrome (both Chromium).
Measured values come from the browser's own network panel, response headers and
DOM measurements, recorded in `evidence/`.

| ID | Case | Result | Evidence |
|----|------|--------|----------|
| T-M01 | Navigation on every page | PASS — all 18 localized pages answer 200 with the correct `<html lang>` and a localized `<title>`; the footer privacy link reaches `contact.html#privacy`; exactly one navigation item carries `aria-current="page"` | HTTP probe of all 18 URLs |
| T-M02 | Responsive layout 375 px / 1440 px | PASS — at 375 × 812 `scrollWidth` equals `clientWidth` (375 px), so there is no horizontal scrolling; cards collapse to one column; at desktop width the four-column grid returns | DOM measurement, screenshots |
| T-M03 | Mobile menu behaviour | PASS — the Menu button expands the list (`aria-expanded="true"`, `data-open="true"`), navigation links measure 50.4 px high, Escape closes it and returns focus to the button, and the `aria-label` switches to the Kazakh "close" wording | DOM measurement after real clicks |
| T-M04 | Keyboard-only operation | PASS — the first Tab stop is the visible skip link ("Негізгі мазмұнға өту") with a 3 px focus outline and `href="#main"`; focus then follows the visual order through header, switcher, theme toggle, navigation, content and footer | focus probe after each Tab |
| T-M05 | Kazakh characters on the host | PASS — ә ғ қ ң ө ұ ү і all render on the deployed Kazakh pages; responses carry `content-type: text/html; charset=utf-8`; no replacement characters | screenshot of `/kk/education.html`, response headers |
| T-M06 | Appearance and reduced motion | PASS — the toggle switches to dark (`data-theme="dark"`, body background `rgb(19,19,18)`, `aria-pressed="true"`) and the choice survives a reload via `localStorage`; with `prefers-reduced-motion: reduce` the reveal animation does not run and all content is visible immediately | DOM probe before and after reload |
| T-M07 | 404 at two path depths | PASS — `/this-page-does-not-exist.html` and `/a/b/c/nope.html` both return **status 404** with the trilingual error page, and its stylesheet loads at both depths because the page uses root-absolute asset paths | `fetch` status and body checks |
| T-M08 | Language switching from every page | PASS — from `/kk/projects.html` the ҚАЗ→РУС switch lands on `/ru/projects.html` (same page, not the home page) with `lang="ru"`, `aria-current="true"` on РУС, the navigation item "Проекты" marked current, and `dimash.lang` updated | real click plus DOM probe |
| T-M09 | No third-party requests | PASS — a cold load issues exactly five requests, all to `dimash-dev.fwh.is`: the document, the stylesheet, two scripts and the monogram. One `translate.google.com` request appeared in Chrome and came from Chrome's own page-translation feature, not from the site | network panel listing |
| T-M10 | HTTP → HTTPS redirect | PASS — opening `http://dimash-dev.fwh.is/` ends on `https://dimash-dev.fwh.is/en/index.html` with a valid certificate (the host's wildcard certificate for `*.fwh.is`) and no mixed-content warning | navigation trace |
| T-M11 | Security headers | PASS — the deployed responses carry `content-security-policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'`, `x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`, `referrer-policy: strict-origin-when-cross-origin`, `permissions-policy: geolocation=(), camera=(), microphone=()`; `/assets/` returns **403** with no directory listing | response headers, directory probe |
| T-M12 | Performance on the host | PASS — cold first view 27.6 kB uncompressed (HTML 8.9 kB + CSS 14.1 kB + JS 4.5 kB + logo 0.7 kB), served with `content-encoding: br` so about 8 kB on the wire; `loadEventEnd` 272 ms; `cache-control: max-age=3600` for HTML and one month for versioned assets | resource timing, header check |
| T-M13 | Browser compatibility | PARTIAL — identical rendering and behaviour in the Claude desktop browser pane and in Chrome, with no console error after the CSP fix. Both are Chromium-based, so Firefox and Safari remain untested; recorded as a limitation, not as a pass | console + screenshots in both |
| T-M14 | Usability test with another person | NOT YET RUN — requires a second person; the task script is in `tests/manual-test-plan.md` ("find out where the author studied, then read the same page in Kazakh"). To be executed before submission and recorded here | — |
| T-M15 | Usable with JavaScript disabled | PASS — the HTML delivered by the server already contains the full content: `/kk/projects.html` arrives with `lang="kk"`, the Kazakh headings, every project description and the language switcher as plain links (`../ru/projects.html`), 10.6 kB of markup before any script runs | raw response inspection |
| T-M16 | In-page anchor links (added after D-06) | PASS — `/ru/contact.html#privacy` now scrolls the privacy section to the top of the viewport (`scrollY` 741, target offset 0) and the section is fully opaque | DOM probe on a cold load |

## 6.6 Security and dependability review

| Area | Position | Evidence |
|------|----------|----------|
| **Transport** | HTTPS only; plain HTTP is redirected with a 301 by `.htaccess`, which also matches `X-Forwarded-Proto` because the host terminates TLS in front of Apache. The certificate is InfinityFree's free SSL for the subdomain. | T-A14, T-M10 |
| **Attack surface** | No server-side code, no database, no forms, no uploads, no query parameters, no third-party script. The only executable code in the browser is two first-party files totalling ≈170 lines. There is no input to validate because the site accepts no input — which is a stronger control than validating it. | T-A13, ADR-03 |
| **Input validation** | The single place that consumes untrusted-looking input is the build's locale interpolation. Every translated value is HTML-escaped (`&`, `<`, `>`, `"`) before it reaches markup or an attribute, so a stray `<` in a locale file cannot produce broken markup. | `build.mjs`, `esc()` |
| **Response headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying geolocation, camera and microphone, and a Content-Security-Policy limited to `'self'` (plus `data:` images). Directory listing is disabled with `Options -Indexes`. | T-A14, T-M11 |
| **Secret handling** | No credentials exist in the repository: no API keys, no FTP details, no `.env`. `.gitignore` covers `.env*`. Hosting and repository accounts use separate strong passwords with two-factor authentication where offered; those credentials are never typed into any file, and no password is included in the submission, as the brief requires. | repository inspection |
| **Authentication** | Deliberately absent (EX-1). Nothing published needs protection, and a login that protects nothing is a liability, not a feature. | `01-requirements.md` |
| **Graceful failure** | Unknown paths return the trilingual 404 page with status 404 at any depth. Every `.htaccess` directive is wrapped in `<IfModule>`, so a module disabled by the shared host degrades the site instead of returning 500. `localStorage` access is wrapped in `try/catch`, so private-browsing mode cannot break the page. Without JavaScript the site loses only the menu toggle, the theme toggle and an animation. | T-M07, `site.js` |
| **Backup and recovery** | Full source and the exact deployed `dist/` are in Git with a tagged release (ADR-05); the site can be rebuilt with two commands and re-uploaded to any static host within minutes. The free host is treated as replaceable infrastructure, not as a source of truth. | repository, `08-deployment.md` |
| **Dependencies** | Zero. There is no supply chain to compromise and no package to patch. | `package.json` |
