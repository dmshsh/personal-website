# T7 — AI workflow, context engineering and agentic review

## 7.1 Tool and model

| Item | Value |
|------|-------|
| Vibe-coding platform | **Claude (Opus 5)** — Claude app with an agentic workspace (the Claude Code tool family: shell, file read/write, browser control) |
| Model name as shown | `claude-opus-5` |
| Dates of the sessions | 2026-12-01 (planning, implementation, testing, debugging, review, deployment) |
| Second platform considered | Bolt.new — used in this course's weekly practices for the "Smart Campus" application, not for this project |
| Mode of use | Agentic: the assistant was given the assignment and the repository, and executed its own intermediate steps (writing files, running `node build.mjs`, running the check suite, driving a browser). Those intermediate steps are recorded below alongside my own prompts, because in an agentic session they are where most of the engineering decisions are visible. |

The complete exchange log — exact prompts and the responses that were used — is the
separate submission file `03_AI_Evidence.pdf`. This document is the summary and the
evaluation.

## 7.2 Context engineering

What was deliberately put into the model's context instead of relying on a vague
prompt:

1. **The assignment itself**, as the source PDF, read end to end before anything was
   generated — not summarised from memory. Every one of the eight assessed tasks was
   turned into a checklist item.
2. **The facts the model must not invent.** Before any content was written, four
   questions were answered by me: the exact programme (Information Systems), the year
   of study (third), the previous school (Specialized Physics and Mathematics Lyceum
   No. 165, Almaty) and what may be published as a contact (GitHub only, no e-mail).
   This is the single most important piece of context engineering in the project: a
   model asked to write a biography will fill gaps with plausible fiction, and a
   fabricated biography fails T2 regardless of code quality.
3. **The constraints, as a file in the repository.** `AGENTS.md` states the
   non-negotiables — zero dependencies, no third-party requests, content only in
   locale files, progressive enhancement, relative URLs, accessibility rules — and
   the acceptance criteria an agent must honour. It is given to any agent before it
   touches the code, so the rules are enforced by the repository rather than
   repeated in every prompt.
4. **The requirements and the ADRs** (`docs/01-requirements.md`,
   `docs/04-design.md`), so that a review can be asked against stated criteria
   rather than against taste.
5. **The repository map and the actual files**, not descriptions of them. When a
   bug was investigated, the generated HTML was read and the test suite was run; the
   model was never asked to guess what the output looked like.
6. **A verification step in every loop.** No change was accepted on the model's word:
   the build was re-run, the 18 checks were re-run, and the rendered pages were
   opened in a browser at desktop and mobile widths.

## 7.3 Exchange log (summary)

| # | Phase | What was asked | What came back and was used | Problems found | Verification |
|---|-------|----------------|-----------------------------|----------------|--------------|
| E-01 | Planning | The assignment PDF plus: read the whole TSIS and do it, ask if anything is unclear | A reading of all 55 slides into 8 assessed tasks, 4 submission files, the content checklist and the deadline; then four questions about facts it refused to invent | It initially assumed "final-year student"; the student ID pointed to a different year, so it asked instead of writing it | My answers corrected the year to third; nothing about me was written before the answers arrived |
| E-02 | Architecture | How should three languages be implemented so `<html lang>` is right and the site survives without JavaScript? | Build-time generation per language, with the trade-offs against client-side switching and against three hand-written copies | The first sketch was client-side `data-i18n` switching, which would declare the wrong language while loading | Recorded as ADR-01; check T-A02 now verifies all 18 pages |
| E-03 | Implementation | Generate the build script, the layout, the six page templates and the stylesheet from the requirements | `build.mjs` (dependency-free), `layout.html`, six page bodies, ≈450 lines of CSS with light/dark tokens — the first usable output | Asset paths were host-root absolute; a `posix` import was missing after a refactor | `node build.mjs` run; 18 pages produced; preview opened in a browser |
| E-04 | Content | Write the Kazakh, Russian and English locales with one shared key set, no invented facts | Three locale files, 233 keys each (244 before the employer's products were removed in v1.1.0), built only from the facts I supplied | Kazakh and Russian were identical for one subject name — the check caught it | T-A07 (parity) and T-A08 (really translated); the Kazakh wording was then reviewed by me line by line |
| E-05 | Testing | Write automated checks that would catch the mistakes this project is likely to make | 18 checks: structure, `lang`, UTF-8, Kazakh letters, parity, translation, links, switcher, accessibility, contrast, third-party requests, hosting config, payload, portability | The first version of T-A08 flagged proper nouns and technology lists as "untranslated" | Rule corrected: prose must differ in all three languages, short labels may coincide between Kazakh and Russian but never with English; a whitelist of proper nouns is documented in the test |
| E-06 | Debugging | The styles do not load when the site is served from a subdirectory — find out why | Diagnosis: host-root paths; fix: emit every URL relative to the page, keep `404.html` absolute because the server returns it at any depth | The first fix broke two tests that assumed absolute paths | Tests updated to resolve relative links properly; new check T-A16 added so the defect cannot return |
| E-07 | Review | Review the repository against AC-01…AC-15, security, accessibility and maintainability; rank findings; include one the reviewer is unsure about | Seven ranked findings (see 7.4). The background reviewer run was interrupted, so the same prompt was executed as a review pass in-session, against the deployed site | Three real defects that local testing had missed: CSP-blocked inline styles, a reveal-animation flash, and month-long asset caching without versioning | Each finding reproduced in the browser (console errors, computed styles, response headers) before any change; two new automated checks added |
| E-08 | Deployment | Walk the InfinityFree flow, upload the release and verify the public URL | Account and free subdomain set up, SSL enabled, `dist/` uploaded, deployed-site checks run | The provider's "confirm you are human" step cannot and must not be automated — I completed it myself | Deployed-site manual run T-M01…T-M15 (`06-test-report.md`) |

## 7.4 Agentic code review

**How it was run, honestly.** The review was set up as a separate reviewer agent
with its own prompt: read `AGENTS.md`, `docs/01-requirements.md` and
`docs/04-design.md` as the contract, then review the implementation against the
acceptance criteria, security, accessibility and maintainability, rank the
findings, and include at least one finding it was *not* confident about. That
background run was interrupted before it reported, so the review was then carried
out in the same session as a dedicated review pass with the same prompt and the
same four axes, against the **deployed** site rather than only the sources. Every
finding below was reproduced in the browser before being acted on; none of them is
taken on trust. A second, fully independent reviewer run is listed as the next
improvement.

**Findings, ranked.**

| # | Severity | Finding | Verified how | Outcome |
|---|----------|---------|--------------|---------|
| F-1 | BLOCKER | `style-src 'self'` in the Content-Security-Policy blocks `style` attributes, so the ten inline declarations left in the templates were dropped and every page logged eight CSP errors | Console on `https://dimash-dev.fwh.is/ru/index.html`: eight `Applying inline style violates … 'style-src 'self''` errors; `getComputedStyle` showed `margin-top: 0px` on an element whose attribute said `margin-top:1rem` | **Accepted** — declarations moved into `styles.css` as classes, CSP left strict, regression check T-A18 added |
| F-2 | IMPORTANT | Because `site.js` is deferred, the browser paints first and the script then hides every `.reveal` section, so content above the fold flashes visible → hidden → visible | Reproduced on each cold load of a content page | **Accepted** — sections inside the first viewport are marked visible in the same synchronous task as the `.js` class; only sections below the fold are animated |
| F-3 | IMPORTANT | `.htaccess` caches CSS and JS for one month under stable file names, so a returning visitor keeps the old assets after a release — exactly what happened while testing the fix for D-06 | Response header `cache-control: max-age=…` for assets, plus a stale script observed in the browser after re-upload | **Accepted** — the build appends an 8-character content hash to every CSS and JS reference; check T-A17 fails the build if a version disappears |
| F-4 | MINOR | The browser's own error message proposes fixing F-1 by adding `'unsafe-inline'` (or a hash) to `style-src` — the one-line fix | — | **Corrected before acting** — allowing `'unsafe-inline'` would void the main point of having a CSP on a site that genuinely needs no inline styles. The inline styles were removed instead; the policy stayed strict |
| F-5 | MINOR | The first version of check T-A08 ("content is really translated") flagged proper nouns and technology lists — "Counter-Strike 2", "Django REST Framework, Angular 17, PostgreSQL" — as untranslated Kazakh | Test output during iteration 2 | **Corrected** — the rule now requires prose (≥25 characters) to differ in all three languages, allows short labels to coincide between Kazakh and Russian but never with English, and keeps an explicit, documented whitelist of proper nouns |
| F-6 | QUESTIONABLE | Internal links point at `index.html` while the canonical URL is the directory form (`/kk/`), which could split search-engine signals between two URLs for the same page | Compared `rel="canonical"` with the generated `href` values | **Rejected, with reasons** — the duplicate is exactly what `rel="canonical"` exists to resolve, and both URLs serve identical content. Switching internal links to the directory form would break ADR-04's portability guarantee: `dist/` would stop working when opened from disk or from a static host without a directory index, which is how the manual checks are run. Revisit only if a crawler is observed indexing both forms |
| F-7 | QUESTIONABLE | `aria-pressed` on the appearance toggle could be `role="switch"` with `aria-checked` | Manual reading of the markup | **Rejected** — `aria-pressed` on a `<button>` is a valid toggle pattern with wider assistive-technology support than `role="switch"`; changing it would add risk without a user-visible benefit |

**Summary against the brief's expectation:** three findings accepted and fixed
(F-1, F-2, F-3), two corrected rather than applied as proposed (F-4, F-5), and two
rejected with written reasons (F-6, F-7). Two of the accepted findings produced new
automated checks, so the same defects cannot return silently.

## 7.5 What I keep from this workflow

The assistant was fastest at the work that has a correct answer — generating the
build script, the test suite, the three locale files with identical key sets — and
least trustworthy exactly where the assignment puts the marks: facts about me,
claims about my own role in projects, and the quality of Kazakh prose. The
discipline that made the difference was mechanical: put the constraints in the
repository instead of in prompts, make every defect produce a check, and never let
a claim into the site that I could not defend in a demonstration.
