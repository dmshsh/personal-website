# T6 (part 2) — Test execution, defects and security review

## 6.1 Strategy

Three layers, deliberately in this order:

1. **Automated checks** (`npm test`, 16 cases) — everything a script can decide:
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
`evidence/automated-checks-run.txt`.

```
16 passed, 0 failed, 16 total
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
| T-A15 | Performance budget | PASS — first view ≈ 29.6 kB of a 120 kB budget |
| T-A16 | Portability | PASS — no host-root path outside `404.html` |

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
| D-05… | Agentic review | see `07-ai-workflow.md` | | | |

## 6.5 Manual run on the deployed site

*To be completed during the deployment run (T-M01 … T-M15). Until the public URL
exists, these cases are marked PENDING in `05-traceability.md`; each row below is
filled with the observed result and the evidence file.*

| ID | Case | Result | Evidence |
|----|------|--------|----------|
| T-M01 | Navigation on every page | | |
| T-M02 | Responsive layout 375 px / 1440 px | | |
| T-M03 | Mobile menu behaviour | | |
| T-M04 | Keyboard-only operation | | |
| T-M05 | Kazakh characters on the host | | |
| T-M06 | Appearance and reduced motion | | |
| T-M07 | 404 at two path depths | | |
| T-M08 | Language switching from every page | | |
| T-M09 | No third-party requests | | |
| T-M10 | HTTP → HTTPS redirect | | |
| T-M11 | Security headers | | |
| T-M12 | Performance on the host | | |
| T-M13 | Browser compatibility | | |
| T-M14 | Usability test with another person | | |
| T-M15 | Usable with JavaScript disabled | | |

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
