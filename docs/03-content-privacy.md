# T2 — Content inventory, privacy classification and ethical review

## 3.1 Content inventory (all three languages)

Every string on the site comes from one of three locale files with an identical
key set: `src/i18n/kk.json`, `src/i18n/ru.json`, `src/i18n/en.json` — 233 keys
each, 699 strings in total. The table lists content blocks rather than individual
keys; "KK/RU/EN" states whether the block is complete in each language.

| Block | Keys | KK | RU | EN | Origin | Owner | Licence / rights |
|-------|------|----|----|----|--------|-------|------------------|
| Navigation, buttons, interface labels, accessibility labels | `nav.*`, `a11y.*`, `footer.*` | ✓ | ✓ | ✓ | Written by the author; Kazakh and Russian written directly, not machine-translated | Author | © 2026 author |
| Language gateway and 404 text | `gateway.*`, `notfound.*` | ✓ | ✓ | ✓ | Written by the author | Author | © 2026 author |
| Home: hero, "what I am doing now", "at a glance", page map | `home.*` | ✓ | ✓ | ✓ | Author's own biography | Author | © 2026 author |
| Education: KBTU, Lyceum 165, eight completed subjects | `education.*` | ✓ | ✓ | ✓ | Author's own study record (from memory, no documents reproduced) | Author | © 2026 author |
| Projects: Qlinque, Tiu, Inventory Shop, Food Delivery System, Smart Campus, this website | `projects.*` | ✓ | ✓ | ✓ | Author's own work experience | Author; product names belong to their owners | Descriptions © 2026 author; product names used nominatively |
| Interests, achievements, extracurricular activities | `interests.*` | ✓ | ✓ | ✓ | Author's own | Author | © 2026 author |
| Future plans | `future.*` | ✓ | ✓ | ✓ | Author's own | Author | © 2026 author |
| Contact, privacy statement, accessibility statement | `contact.*` | ✓ | ✓ | ✓ | Written by the author | Author | © 2026 author |
| Page titles and meta descriptions (18 pages) | `*.title`, `*.desc` | ✓ | ✓ | ✓ | Written by the author | Author | © 2026 author |

### Non-text assets

| Asset | File | Origin | Owner | Licence |
|-------|------|--------|-------|---------|
| "DA" monogram (header, gateway) | `src/static/img/monogram.svg` | Drawn for this project as hand-written SVG paths | Author | MIT with the source code |
| Favicon | `src/static/img/favicon.svg` | Same, simplified | Author | MIT with the source code |
| GitHub mark used as a link icon | inline SVG in `src/pages/contact.html` | Redrawn as a simple path for a 16 px link icon | GitHub, Inc. owns the trademark | Used nominatively to label a link to GitHub, not as branding of this site |
| Sun / moon / home / menu icons | inline SVG in `src/layout.html`, `src/pages/contact.html` | Drawn for this project from basic shapes | Author | MIT with the source code |
| Typefaces | — | None embedded. The site uses the reader's own system fonts (`system-ui`, Georgia fallback) | — | No font is downloaded or redistributed |
| Photographs | — | **None.** No photograph of the author or of any other person is published | — | — |

**Reused third-party code:** none. There is no framework, no CSS library, no
analytics snippet and no npm dependency — `package.json` has empty `dependencies`
and `devDependencies`. Everything that runs in the browser (≈190 lines of CSS
custom properties and ≈120 lines of JavaScript) was written for this project, so
there is no third-party licence to carry beyond the project's own MIT licence for
the code (the texts stay under the author's copyright — see `LICENSE`).

## 3.2 Classification of every personal detail

| Detail | Decision | Reasoning |
|--------|----------|-----------|
| Full name (Dinmukhammed Amangeldy, in three scripts) | **Public** | The site's purpose is professional identification. |
| University, faculty, programme, year of study | **Public** | Required by the brief; verifiable, not sensitive. |
| Previous school (Specialized Physics and Mathematics Lyceum No. 165, Almaty) | **Public** | Required by the brief; the institution, without dates of attendance. |
| City and country (Almaty, Kazakhstan) | **Public** | City-level only — useful for employers, not locating. |
| Completed subjects and what was produced in them | **Public** | Required by the brief; described in the author's own words. |
| Employer's commercial products and the author's named role in them | **Omitted** | Decided after the first release and applied in v1.1.0: the products the author works on for an employer are not named on the site. They are the employer's to announce, a portfolio is not the place to tie them to one developer, and naming them adds nothing a reader needs. What remains is the honest substance — about a year of production development and the stack — with the detail offered in an interview instead. |
| Own side project in development (Qlinque) and the author's role | **Public** | The author's own project, built with a team of four; only his own contribution is described, with no client data, no internal architecture and no repository link. |
| Approximate professional experience ("about one year") | **Public** | Honest and non-specific; no employer contract details. |
| Interests and hobbies | **Public** | Harmless and humanising. |
| IELTS 7.0 result | **Public** | A self-reported language level, not a document; the certificate itself is not published. |
| GitHub profile (`@dmshsh`) | **Public** | The chosen contact channel; already public. |
| Student identifier 24B031640 | **Private — not published** | A university-internal identifier. It appears only in the submission e-mail and, if the subdomain is derived from it, in the host name chosen with the teacher; no page of the site displays it. |
| Grades, GPA, transcript, diploma, certificate scans | **Omitted** | Forbidden by the brief; also unnecessary — a reader who needs proof can ask. |
| Telephone number, messenger numbers | **Omitted** | Direct abuse vector (spam, SIM-based fraud); GitHub is enough. |
| Home address, district, exact workplace address | **Omitted** | Physical safety. |
| Personal e-mail | **Omitted in this release** | Publishing an address on a static page invites scraping, and the site has no form. GitHub is the single contact channel. Reconsidered per release — see limitations. |
| Date of birth, identity documents, IIN | **Omitted** | Identity-theft material; never needed by a portfolio. |
| Photographs of the author | **Omitted** | Adds no engineering value and creates a reusable biometric asset. A monogram is used instead. |
| Any information about family, friends, teammates or clients | **Omitted** | Not the author's to publish. Teammates appear only as a count ("a team of four"), which identifies nobody. |
| Employer's internal information, client lists, revenue | **Omitted** | Confidential to the employer; would also breach C-4 honesty. |

**Permission from other people:** no photographs, names, quotes or personal data
of any other person are published, so no permission was required. Had the site
shown a team photo or a named reference, written permission would have been
obtained first and recorded here.

## 3.3 Privacy and ethical risk assessment

| Risk | What could go wrong | Likelihood | Impact | Control applied | Residual risk |
|------|--------------------|-----------|--------|-----------------|---------------|
| **Oversharing** | Publishing details that enable social engineering, doxxing or identity theft | Medium | High | Every item classified above before a single line was written; identifiers, documents, address and phone excluded by design; city-level location only | Low |
| **Copyright infringement** | Using someone's photo, icon set, font or CSS framework without a licence | Medium | Medium | Zero third-party assets: all graphics drawn for the project, no web fonts, no CSS framework, no npm packages. The GitHub mark is a redrawn link icon used nominatively | Low |
| **False or inflated claims** | Describing projects or skills better than reality, which collapses in an interview | High (common in portfolios) | High | Each project states the author's own role, not the team's achievement; closed-source work is marked "no public link" instead of being linked to someone else's repository; Tiu is explicitly labelled a study concept, not an operating business; experience is stated as "about one year" | Low |
| **Bias and unnatural phrasing in generated text** | An AI assistant writing flattering, generic or culturally off text, especially in Kazakh | High | Medium | Every generated string was read and rewritten by the author before it entered a locale file; marketing adjectives removed; automated check T-A08 refuses identical strings across locales and Latin-only Kazakh values; Kazakh terminology kept consistent (e.g. "бизнес-талдау") | Medium — Kazakh remains the author's A2 language; a native reviewer is the next improvement |
| **Third-party data leakage** | Fonts, analytics or embeds reporting visitors to another company | Medium | Medium | No external request of any kind; verified automatically (T-A13) and in the browser's network panel (T-M09); CSP restricts everything to `'self'` | Very low |
| **Visitor data collection** | A form or comment box storing personal data without a legal basis | Low | Medium | No forms anywhere; only language and theme preference, stored in the visitor's own browser and never transmitted | Very low |
| **Account and hosting security** | Hosting or repository account taken over and the site defaced | Low | High | Separate strong passwords, two-factor authentication where offered, no credentials in the repository (`.gitignore` covers `.env*`), full source in Git so the site can be rebuilt and redeployed in minutes, no FTP credentials in any committed file | Low |
| **Misleading authorship of the work itself** | Passing off AI output as entirely hand-written, or copying another student's site | Medium | High | The AI workflow is documented prompt by prompt in `03_AI_Evidence.pdf`; every generated file was reviewed and partly rewritten; the site's content, structure and texts are specific to the author and shared with nobody | Low |

## 3.4 Contact method

The single contact channel is the author's GitHub profile, linked from the contact
page and the footer of every page. The rationale: it is already public, it needs
no form and therefore no data processing, it cannot be auto-dialled or SIM-swapped
like a phone number, it is harder to scrape usefully than a `mailto:` address, and
a visitor who needs a document or a reference can ask there and receive it
privately instead of it being published.
