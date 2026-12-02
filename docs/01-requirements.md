# T1 — Requirements baseline and Agile plan

**Project:** trilingual personal website (Kazakh / Russian / English)
**Author:** Dinmukhammed Amangeldy — KBTU, Information Systems, 3rd year
**Course:** Software Engineering — TSIS #01 · group: Tuesday 16:00
**Document status:** baseline written before implementation; updated after the
quality review (see the self-review against the brief's checkpoints in
`02-backlog.md`, section 2.5 — no supervision meeting has taken place yet)

---

## 1.1 Target audience and user goals

| # | Audience | What they want from the site | Primary pages |
|---|----------|------------------------------|---------------|
| A1 | Recruiters and team leads of Kazakhstani IT companies | Verify quickly who I am, what I have shipped, which stack I use | Home, Projects |
| A2 | University teachers and admissions reviewers | Verify study path, completed coursework and that the work is my own | Education, Projects |
| A3 | Fellow students and future collaborators | See what I work on and how to reach me | Projects, Contact |
| A4 | Kazakh- or Russian-speaking visitors with weak English | Read every page in their own language | All, via the language switcher |
| A5 | Visitors using a phone or a keyboard/screen reader | Read and navigate without a desktop and without a mouse | All |

**User goals, in one line each**

* G1 — understand within 15 seconds who the author is and what he does (Home hero).
* G2 — read the same information in Kazakh, Russian or English, switching at any moment.
* G3 — check education and completed subjects without asking for documents.
* G4 — see real projects with an honest description of the author's own role.
* G5 — find a safe contact channel and know what the site does with visitor data.

## 1.2 Scope

**In scope**

* A static, public, trilingual website of six content pages plus a language gateway and an error page.
* Content: introduction, education (KBTU + previous lyceum), completed coursework, projects, interests, achievements, extracurricular activities, future plans, contact and privacy statement.
* A reproducible build (templates + locale files → `dist/`), an automated check suite, and deployment to InfinityFree free hosting over HTTPS.
* Engineering evidence: requirements, backlog, design and UML, traceability, test results, AI-workflow records, launch evidence and reflection.

**Out of scope (explicit exclusions)**

| ID | Excluded | Why |
|----|----------|-----|
| EX-1 | Authentication and a private area | The brief gives no credit for a cosmetic login, and nothing on this site needs protection. Publishing nothing private is a stronger privacy control than guarding it. |
| EX-2 | Contact form, comments, newsletter | Any of them would collect personal data of visitors and need server-side handling; InfinityFree free hosting also blocks outgoing mail. GitHub is used as the contact channel instead. |
| EX-3 | Analytics, cookies, third-party embeds, web fonts | Conflicts with NFR-04 (privacy) and NFR-06 (performance). |
| EX-4 | CMS, database, server-side rendering | A static site satisfies every functional requirement; a database would add attack surface with no user benefit. |
| EX-5 | Custom paid domain | The brief forbids buying hosting or domains; the free InfinityFree subdomain is used. |
| EX-6 | Photographs of the author or of other people, scans of certificates | Privacy decision, see `03-content-privacy.md`. Vector graphics made for the site are used instead. |

## 1.3 Constraints

| ID | Constraint | Source |
|----|-----------|--------|
| C-1 | Hosting must be InfinityFree with a free subdomain; nothing may be purchased | Assignment brief |
| C-2 | The public site must be reachable over HTTPS | Assignment brief, NFR-05 |
| C-3 | Kazakh, Russian and English must all be complete; machine translation may assist but must be reviewed | Assignment brief, T5 |
| C-4 | Work is strictly individual; every requirement, design choice and line of code must be defensible by the author | Assignment brief |
| C-5 | No private identifiers, home address, phone number, grades or documents may be published | Assignment brief |
| C-6 | Free hosting: no Node.js runtime, no outgoing SMTP, shared Apache with `.htaccess` only | InfinityFree platform |
| C-7 | Deadline 2026-12-06 23:59; five working evenings available | Course schedule |
| C-8 | The first implementation must be produced with an AI coding assistant and the exchange preserved | Assignment brief, T4/T7 |

## 1.4 Risks

| ID | Risk | Probability | Impact | Mitigation | Status |
|----|------|------------|--------|------------|--------|
| R-1 | Kazakh text is machine-translated and reads unnaturally or stays in English | High | High — T5 counts untranslated text as incomplete | Every Kazakh string reviewed by the author; automated check T-A08 fails the build if a locale repeats another language's string or contains no Cyrillic | Closed — check in place, strings reviewed |
| R-2 | Kazakh letters (ә ғ қ ң ө ұ ү і) break on the host (wrong encoding) | Medium | High | UTF-8 declared in the first bytes of every file, `AddDefaultCharset UTF-8` in `.htaccess`, automated check T-A04 plus a manual check on the deployed URL (T-M05) | Closed |
| R-3 | Translations drift apart as content changes | Medium | Medium | One key set shared by three locale files; check T-A07 fails on any missing or empty key | Closed |
| R-4 | Free hosting is slow, suspended for inactivity, or injects ads | Medium | Medium | Keep the payload tiny, no server-side code, keep `dist/` in the repository so the site can be redeployed anywhere in minutes | Accepted, documented as a limitation |
| R-5 | AI-generated code contains fabricated claims, unused packages or insecure patterns | High | High | Every generated file reviewed line by line; zero runtime dependencies; agentic review recorded in `07-ai-workflow.md` | Closed |
| R-6 | Publishing too much personal information | Medium | High | Content inventory with a public/private/omitted decision for every item (`03-content-privacy.md`) | Closed |
| R-7 | Broken links or missing assets after upload | Medium | High | Relative URLs make `dist/` position-independent; automated link check T-A09 plus deployed-site checks T-M01…T-M12 | Closed |
| R-8 | Deadline slip because documentation is left to the end | Medium | Medium | Documentation written in the same iteration as the code it describes | Closed |

## 1.5 Functional requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | Every content page exists in Kazakh, Russian and English; all essential content, navigation labels, buttons, interface messages and page metadata are translated. | Must |
| FR-02 | A language switcher is present in the header of every page and opens the **same** page in the chosen language. | Must |
| FR-03 | The root URL offers a language choice; with JavaScript it honours the previously chosen language, then the browser's `Accept-Language`, then English. | Must |
| FR-04 | The site presents: introduction, KBTU and major, previous high school, completed subjects, projects, interests, achievements, extracurricular activities, future plans, contact links and a privacy statement. | Must |
| FR-05 | Global navigation is available on every page, marks the current page, and collapses into a toggle menu below 768 px. | Must |
| FR-06 | A custom, trilingual 404 page is returned for unknown paths with HTTP status 404. | Should |
| FR-07 | The visitor can switch between light and dark appearance; the choice is remembered in the visitor's own browser. | Should |
| FR-08 | The contact page offers at least one working contact channel and a privacy statement, and collects no visitor data. | Must |
| FR-09 | The public site is served from an InfinityFree subdomain over HTTPS, and plain HTTP requests are redirected to HTTPS. | Must |
| FR-10 | The site is produced by a reproducible build (`npm run build`) from templates and locale files, and validated by an automated check suite (`npm test`). | Must |
| FR-11 | Every page declares its own language in `<html lang>` and uses UTF-8. | Must |
| FR-12 | The site is fully readable and navigable with JavaScript disabled. | Should |

## 1.6 Non-functional requirements

| ID | Category | Requirement | How it is verified |
|----|----------|-------------|--------------------|
| NFR-01 | Responsiveness | Usable from 320 px to 1920 px with no horizontal scrolling; primary navigation targets at least 44 px high on touch, every interactive target at least 24 × 24 px. | T-M02, T-M03 |
| NFR-02 | Usability | Any content page is reachable in at most two clicks from any other page; header, footer and page structure identical across languages; body text limited to ≈70 characters per line. | T-M01, T-A10 |
| NFR-03 | Accessibility | WCAG 2.1 AA contrast for text, single `<h1>` per page, no skipped heading levels, semantic landmarks, skip link, visible focus, full keyboard operation, correct `lang` attributes, `prefers-reduced-motion` respected. | T-A11, T-A12, T-M04, T-M06 |
| NFR-04 | Privacy | No cookies, no analytics, no advertising, no third-party requests; only the visitor's language and theme preference stored, in their own browser; no private identifiers of the author or of other people published. | T-A13, T-M09 |
| NFR-05 | Security | HTTPS enforced; `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and a self-only Content-Security-Policy sent; directory listing disabled; no secrets or credentials in the repository; no server-side code. | T-A14, T-M10, T-M11 |
| NFR-06 | Performance | First view (HTML + CSS + JS + logo) under 120 kB with zero external requests; static assets cached for a month, HTML for an hour. | T-A15, T-M12 |
| NFR-07 | Maintainability | All text lives in three locale files with one shared key set; one template per page; zero runtime and build dependencies; `README.md` and `AGENTS.md` describe commands, conventions and acceptance criteria; design decisions recorded as ADRs. | T-A07, review |
| NFR-08 | Dependability / portability | `dist/` works at a domain root, in a subdirectory and from disk; a missing page returns the custom 404; the build fails loudly on a missing translation key instead of shipping an empty string. | T-A06, T-A16, T-M07 |

## 1.7 User stories with acceptance criteria

> Format: Given / When / Then. Each criterion has a stable ID used by the traceability table.

**US-01 — Read the site in Kazakh.**
*As a Kazakh-speaking visitor, I want the site in Kazakh, so that I can read it without translating in my head.*
* **AC-01** — *Given* a browser whose preferred language is Kazakh, *When* I open the root URL, *Then* I am taken to the Kazakh version and the document declares `lang="kk"`.
* **AC-02** — *Given* the Kazakh version on the deployed host, *When* I read any page, *Then* the Kazakh-specific letters (ә ғ қ ң ө ұ ү і) display correctly, with no replacement characters.

**US-02 — Switch language without losing my place.**
*As a visitor reading a specific page, I want to change language from that page, so that I do not have to find my way back.*
* **AC-03** — *Given* I am on `/ru/projects.html`, *When* I use the language switcher and choose Қазақша, *Then* `/kk/projects.html` opens — the same page, not the home page.
* **AC-04** — *Given* any page in any language, *When* the page is rendered, *Then* the switcher offers all three languages and marks the current one with `aria-current="true"`.

**US-03 — Use the site on a phone.**
*As a recruiter looking at the site on a phone, I want it to be readable at 375 px, so that I do not have to pinch and scroll sideways.*
* **AC-05** — *Given* a 375 × 812 viewport, *When* I open any page, *Then* there is no horizontal scrolling and all text fits the screen width.
* **AC-06** — *Given* a viewport narrower than 768 px, *When* I press the Menu button, *Then* the navigation list expands, `aria-expanded` becomes `true`, and choosing a link closes it again.

**US-04 — Navigate with the keyboard only.**
*As a visitor who does not use a mouse, I want to reach every link with the keyboard, so that I can use the site at all.*
* **AC-07** — *Given* a freshly loaded page, *When* I press Tab once, *Then* a visible "skip to main content" link receives focus and activating it moves focus to `<main>`.
* **AC-08** — *Given* I continue pressing Tab, *When* focus moves through the header, navigation, content and footer, *Then* every focused element shows a visible focus ring and the order matches the visual order.

**US-05 — Know what the site does with my data.**
*As a privacy-conscious visitor, I want to know what is collected, so that I can decide whether to stay.*
* **AC-09** — *Given* the contact page in any language, *When* I read the privacy section, *Then* it states that there are no cookies, analytics or forms, and lists what the author does not publish about himself.
* **AC-10** — *Given* any page, *When* the browser loads it, *Then* no request leaves the site's own origin.

**US-06 — Land softly on a wrong address.**
*As a visitor who followed a stale link, I want a helpful error page, so that I can still reach the site.*
* **AC-11** — *Given* a URL that does not exist, *When* the server responds, *Then* the status is 404 and the trilingual error page offers links to the Kazakh, Russian and English home pages.

**US-07 — Change content in one place.**
*As the owner of the site, I want one source of truth per language, so that the three versions cannot drift apart.*
* **AC-12** — *Given* I change one string in `src/i18n/kk.json`, *When* I run `npm run build`, *Then* only the Kazakh pages change and `npm test` still reports zero failures.
* **AC-13** — *Given* a key missing from one locale, *When* I run the build, *Then* it stops with an error naming the key, instead of producing a page with an empty string.

**US-08 — Open the site over a slow mobile connection.**
*As a visitor on mobile data, I want the page to arrive quickly, so that I do not give up waiting.*
* **AC-14** — *Given* a cold load of the home page, *When* the transfer is measured, *Then* HTML, CSS, JS and logo together stay under 120 kB and no third-party host is contacted.

**US-09 — Reach the site securely.**
*As any visitor, I want the connection to be encrypted, so that nobody can tamper with the page.*
* **AC-15** — *Given* I type the `http://` address, *When* the server answers, *Then* I am redirected to the `https://` address and the browser shows a valid certificate.

## 1.8 Definition of done (project level)

1. The public HTTPS URL opens, with no broken essential link and no missing asset.
2. Kazakh, Russian and English content is complete, consistent and usable on desktop and mobile.
3. Every acceptance criterion above maps to at least one executed test with a recorded result (`05-traceability.md`).
4. The author can explain the code, the architecture, the AI-assisted decisions, the security choices and the remaining limitations.
