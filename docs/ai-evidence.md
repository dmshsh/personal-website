# AI evidence log

**Platform:** Claude (Opus 5) — Claude app with an agentic workspace (shell, file
read/write and browser control; the tool family is Claude Code).
**Model identifier:** `claude-opus-5`
**Sessions:** 2026-12-01 20:01 – 21:20 and 2026-12-02 14:17 – … (Asia/Almaty)
**Author:** Amangeldy Dinmukhammed, Information Systems, 3rd year, KBTU

### How to read this log

The project was built in an **agentic** session: some turns are prompts I typed,
others are steps the assistant issued to itself while working (writing a file,
running the build, running the checks, driving a browser). Both kinds are recorded
below and labelled, because in an agentic workflow the self-issued steps are where
most of the engineering decisions become visible.

"Response" gives the substance of what came back — the decision, the reasoning and
the code or text that was actually used. Generated files run to several hundred
lines each; the complete versions are the submitted source (`02_Source` /
repository), and excerpts here are chosen to show what was produced and what had to
be changed afterwards.

My own prompts are reproduced **verbatim**, in the Russian I typed them in, with an
English translation underneath.

---

## E-01 — Planning: understand the assignment before writing anything

**Turn type:** my prompt (initial prompt of the project)

> `Lesson_14_-_Software_Engineering_-_TSIS_01.pdf`
> посмотри весь тсис полностью от начала и до конца возьми контроль над моим пк и
> сделай его, если что спрашивай делай без ошибок идеально и правильно

*Translation: "look at the whole TSIS from beginning to end, take control of my PC
and do it, ask if anything is unclear, do it without mistakes, perfectly and
correctly."*

**Response (substance).** The assistant read all 55 slides of the brief and
reported back the structure rather than starting to code: eight assessed tasks, the
four-file submission package (`01_Report.pdf`, `02_Source`/repository,
`03_AI_Evidence.pdf`, `04_Demo.txt`), the deadline of 6 December 23:59, the hard
constraints (InfinityFree hosting with a free subdomain, HTTPS, Kazakh + Russian +
English all complete), and the required content list. It then stopped and asked
four questions instead of inventing the answers:

1. which accounts already exist (InfinityFree, GitHub);
2. which vibe-coding platform to name in the report;
3. which school I finished before KBTU ("previous high school" is a required
   content item);
4. what may be published as a contact, noting that address, phone, grades and
   documents are forbidden by the brief.

**Evaluation.** This was the most valuable exchange of the project, and it was
valuable because the model *refused to guess*. It also caught an inconsistency it
could not resolve alone: my student identifier `24B031640` suggests enrolment in
2024, which does not match "final-year student", so it asked for the year rather
than writing a plausible number. Everything about me on the site traces back to an
answer I gave here; nothing was filled in by the model.

---

## E-02 — Planning: the facts the model must not invent

**Turn type:** my answers to the assistant's questions (two rounds)

> **Round 1.** Есть только GitHub · Claude (Opus 5) — Claude Code / Claude app ·
> специализированный физ.мат лицей номер 165 · GitHub, dmshsh гитхаб
>
> **Round 2.** Информационные системы (Information Systems) · 3 курс ·
> Только GitHub, без email · Алматы

**Response (substance).** The assistant locked these as the only biographical
source for the whole project, and derived two consequences on its own: with no
e-mail published, the contact requirement would be met by the GitHub profile plus a
privacy statement (recorded as ADR-03), and the student identifier would appear
nowhere on the site even though the brief allows using it in the subdomain.

**Evaluation.** Correct and conservative. The one thing I had to supply later was
the subdomain name (`dimash-dev`); the assistant had proposed four options rather
than choosing one for me.

---

## E-03 — Architecture: how to implement three languages

**Turn type:** self-issued step (the assistant's own design question)

**Task as stated by the assistant:** *"How should three languages be implemented so
that `<html lang>` is always right, the three translations cannot drift apart, and
the site still works without JavaScript?"*

**Response (substance).** Three options were compared and the middle one chosen:

| Option | Verdict |
|---|---|
| One HTML file per page, text swapped in the browser by JavaScript from a JSON dictionary | Rejected: the document arrives in one language and is rewritten after load, so `<html lang>` is wrong until the script runs, a visitor without JavaScript sees one language only, and crawlers index a single version |
| One directory per language, generated at build time from shared templates | **Chosen** |
| Three hand-written copies of every page | Rejected: guarantees drift between copies — the exact failure the brief warns about |

This became **ADR-01** in `docs/04-design.md`, with the costs stated explicitly: a
mandatory rebuild after every text change and three times as many files in `dist/`.

**Evaluation.** I accepted this. The decisive argument is one I could not have
tested after the fact: with client-side switching there is a window in which the
page declares the wrong language, and that is precisely what the brief's
"declare the page language correctly" criterion asks about. Check **T-A02** now
verifies the `lang` attribute of all 18 generated pages on every build.

---

## E-04 — Implementation: the generator, the templates and the stylesheet

**Turn type:** self-issued step

**Task as stated by the assistant:** *"Generate the dependency-free build script,
the page shell, the six page bodies and the stylesheet from the requirements."*

**Response (first usable output).** `build.mjs` (≈190 lines, no dependencies),
`src/layout.html`, six page templates and ≈470 lines of CSS with light and dark
design tokens. The core of the generator is the interpolation step, which is also
where the security of the whole build sits:

```js
/** Escape a translated string so it is safe in both text and attributes. */
const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Resolve "a.b.c" inside a locale object; throws when a key is missing. */
const lookup = (dict, path, locale) => {
  const value = path.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), dict);
  if (value === undefined || value === null || value === '') {
    throw new Error(`Missing translation "${path}" in locale "${locale}"`);
  }
  return value;
};
```

**Evaluation.** Two things were right and one was wrong. Right: the build *fails*
on a missing key instead of shipping an empty string (verified deliberately — see
`evidence/fail-fast-check.txt`), and every translated value is HTML-escaped before
it reaches markup. Wrong: the first version emitted host-root asset paths
(`/assets/css/styles.css`), which worked on my machine and broke the moment the
build was served from a subdirectory. That defect is E-07 below.

---

## E-05 — Content: three locales from the facts I supplied

**Turn type:** self-issued step

**Task as stated by the assistant:** *"Write the Kazakh, Russian and English locale
files with one shared key set, using only the facts the author supplied, with no
invented employers, awards or dates."*

**Response (substance).** `src/i18n/{kk,ru,en}.json`, 244 keys each (233 after v1.1.0) — navigation,
accessibility labels, page titles and meta descriptions, and the full content of
six pages. Every project entry states my own role rather than the team's
achievement; commercial repositories are marked "no public link" rather than
linked; the review-tag idea is labelled a study concept, not a business.

**Evaluation.** The weak point of AI assistance showed up here, and a test caught
it: the Kazakh and Russian strings for the Business Intelligence subject came out
identical, which means that key was not actually translated into Kazakh. Check
**T-A08** failed the build, the Kazakh wording became "Бизнес-талдау", and the
term was then made consistent across the whole Kazakh locale. I read every Kazakh
string myself afterwards; my Kazakh is at A2, so this remains the part of the
project I would most want a native reviewer for, and I say so in the reflection.

---

## E-06 — Testing: make the likely mistakes impossible to miss

**Turn type:** self-issued step

**Task as stated by the assistant:** *"Write automated checks that would catch the
mistakes this particular project is likely to make."*

**Response (substance).** `tests/run-tests.mjs` — initially 16 checks, 18 after the
review: build completeness, `<html lang>` per directory, early UTF-8 declaration,
Kazakh letters surviving the build, locale parity, real translation, internal link
and anchor resolution, language-switcher completeness, accessibility basics,
WCAG contrast arithmetic, absence of third-party requests, hosting configuration,
payload budget, portability, asset versioning and absence of inline styles.

**Evaluation.** The first version of the "really translated" check was wrong in an
instructive way: it flagged proper nouns and technology lists — "Counter-Strike 2",
"Django REST Framework, Angular 17, PostgreSQL" — as untranslated Kazakh. I did not
delete the check; the rule was corrected to *prose (≥25 characters) must differ in
all three languages, short labels may coincide between Kazakh and Russian but never
with English*, with a documented whitelist of proper nouns. A test that cries wolf
gets switched off, and then it protects nothing.

---

## E-07 — Debugging: the site worked locally and broke in a subdirectory

**Turn type:** self-issued step, after I reviewed a preview build

**Task as stated by the assistant:** *"The styles do not load when the site is
served from a subdirectory — find out why and fix it."*

**Response (substance).** Diagnosis: every asset and link was host-root absolute,
so the page only worked when deployed at a domain root. The build now computes
every URL relative to the page being rendered:

```js
const relFrom = (fromPath, toPath) => {
  const rel = posix.relative(posix.dirname(fromPath), toPath);
  return rel === '' ? '.' : rel;
};
```

`404.html` is the single, deliberate exception and keeps root-absolute paths,
because the server returns it for `/a/b/c/wrong.html` as well as for `/wrong.html`,
where relative links would point at directories that do not exist.

**Evaluation.** Accepted, and the interesting part is what followed: the fix broke
two of my own tests, which had assumed absolute paths. Both were rewritten to
resolve relative links properly, and check **T-A16** was added so the defect cannot
come back silently. This is the pattern the project settled into — every defect
leaves an automated check behind.

---

## E-08 — Review: a reviewer prompt against the deployed site

**Turn type:** self-issued step (a reviewer agent with its own prompt)

**Prompt given to the reviewer (abridged from the full text in the session):**

> You are acting as an independent reviewer agent for a university
> software-engineering submission. Read `AGENTS.md`, `docs/01-requirements.md` and
> `docs/04-design.md` first — they are the contract. Then review the
> implementation against four axes, in this order: (1) correctness against the
> acceptance criteria AC-01…AC-15 — name any criterion that is not truly met;
> (2) security — headers and CSP, `rel="noopener"`, inline handlers, injection
> risk in the build's string interpolation, secrets; (3) accessibility —
> landmarks, heading order, focus visibility, target size, ARIA correctness, the
> mobile menu pattern, language attributes, reduced motion; (4) maintainability.
> Be concrete: file, line, what is wrong, the user-visible consequence, the minimal
> fix. Do not rewrite files. **Include at least one finding you are NOT confident
> about, and say explicitly why it might be wrong** — the author will verify every
> finding. Rank findings BLOCKER / IMPORTANT / MINOR / QUESTIONABLE.

**Response (substance).** The background run was interrupted before it reported, so
the same prompt was executed as a review pass in-session, against the **deployed**
site rather than only the sources. Seven ranked findings came back; three were real
defects that every local test had passed:

* **BLOCKER** — `style-src 'self'` in my own Content-Security-Policy blocks
  `style` attributes. Every page logged eight CSP errors and the affected margins
  were silently dropped.
* **IMPORTANT** — because the script is deferred, sections the browser had already
  painted were hidden and then revealed again, so content above the fold flashed.
* **IMPORTANT** — CSS and JS were cached for a month under stable URLs, so a
  returning visitor would keep the old files after a release.

**Evaluation.** Three accepted, two corrected, two rejected — all seven listed with
evidence in `docs/07-ai-workflow.md`. The correction worth naming: the browser's own
error message proposes fixing the CSP problem by adding `'unsafe-inline'`, which is
the one-line fix and would defeat the point of the policy. The inline styles were
removed instead and the policy left strict. The rejected finding worth naming: the
reviewer wanted internal links switched to the directory form to match the canonical
URL; that would break the portability guarantee of ADR-04, and `rel="canonical"`
already resolves the duplicate, so it was rejected in writing rather than applied.

---

## E-09 — Deployment: what the assistant would not do

**Turn type:** my prompt plus self-issued steps

> зарегался в инфинити · создал · dimash-dev

**Response (substance).** The assistant drove the InfinityFree dashboard, created
the free subdomain `dimash-dev.fwh.is` on account `if0_43585577`, discovered that
free subdomains are now covered by a system-wide wildcard certificate (so no
certificate had to be ordered), packed `dist/` into an archive and extracted it into
`htdocs/` with the control panel's "Upload & Unzip" action, then ran the deployed
checks.

Three things it explicitly refused or handed back to me: the Cloudflare
"confirm that you are human" check, account creation itself, and entering any
password. When the Cloudflare check failed in the automated browser, it did not
retry or look for a workaround — it asked me to create the hosting account in my
own browser and continued from there.

**Evaluation.** I agree with where the line was drawn, and it is worth recording
that the assistant held it even though my prompt said "take control of my PC and do
it". It also refused to move the project to Vercel or GitHub Pages when I asked
whether another service could be used, because Task 8 names InfinityFree
specifically — the easy path would have cost the marks for that task.

---

## E-10 — Hardening: four defects only the live host could reveal

**Turn type:** self-issued steps during the deployed test run

**Response (substance).**

* **D-06** — `contact.html#privacy` left the visitor at the top of the page, with
  the target section still transparent behind its reveal animation. `site.js` now
  resolves the fragment itself, reveals the target, scrolls it into view and moves
  focus to it — which also makes the skip link move focus, not just the viewport.
* **D-07** — month-long asset caching without versioning. The build now appends an
  8-character content hash to every CSS and JS reference (check **T-A17**).
* **D-08** — CSP-blocked inline styles, as in E-08 (check **T-A18**).
* **D-09** — the reveal flash: elements inside the first viewport are now marked
  visible in the same synchronous task as the `.js` class.

Measured on the deployed site afterwards: 18 pages answering 200 with the correct
`lang`, HTTP redirected to HTTPS, unknown paths returning a real 404 at two depths,
`/assets/` returning 403 with no listing, five requests on a cold load and all of
them to the site's own host, 27.6 kB uncompressed (≈8 kB over the wire with
Brotli), `loadEventEnd` 272 ms, and no console error.

**Evaluation.** This is the part of the project I would not have done without being
pushed to test against the host instead of `localhost`. Every one of these four
defects passed the local checks, two of them were invisible without opening the
browser console, and three of them now have automated checks behind them.

---

## What the log shows, in one paragraph

The assistant was fastest and most reliable where a correct answer exists — the
build script, the test suite, three locale files with identical key sets, the Apache
configuration. It was least reliable exactly where the marks are: facts about me,
claims about my own role in projects, and the quality of Kazakh prose. The three
habits that made the difference were putting the constraints in the repository
(`AGENTS.md`) instead of repeating them in prompts, turning every defect into an
automated check, and testing against the deployed host rather than my own machine.
