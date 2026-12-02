# T8 — Deployment, launch evidence and reflection

## 8.1 Deployment procedure (InfinityFree)

1. **Account and subdomain.** A free InfinityFree account was created and the free
   subdomain `dimash-dev` registered on one of the provider's own domains. No
   domain and no hosting plan was purchased, as the brief requires.
2. **SSL.** No certificate had to be ordered: InfinityFree now answers that free
   subdomains "no longer support custom SSL certificates and are automatically
   protected by a system-wide wildcard SSL", so `https://dimash-dev.fwh.is`
   worked as soon as the account existed. This was verified rather than assumed —
   see T-M10.
3. **Build.** `npm run release` on the development machine: the build regenerates
   `dist/` from `src/`, and the 18 automated checks must report `16 passed,
   0 failed` before anything is uploaded.
4. **Upload.** `dist/` was packed into a single archive and uploaded into
   `htdocs/` with the control panel's "Upload & Unzip" action, which extracts it in
   place — 20 HTML files, `assets/`, `robots.txt`, `sitemap.xml` and the hidden
   `.htaccess`. Two details matter here. The archive must contain the *contents* of
   `dist/`, not the folder itself, or the site ends up one directory too deep. And
   `.htaccess` must really be in the archive: FTP clients and file managers hide
   dotfiles by default, and without it there is no HTTPS redirect, no custom 404 and
   no security headers. The file manager session is opened from the dashboard and
   expires quickly, so it has to be reopened from there rather than from a saved URL.
5. **Verification.** The manual test plan (`tests/manual-test-plan.md`,
   T-M01…T-M15) was then executed **against the public URL**, and the results
   recorded in `06-test-report.md`.

Rollback plan: the deployed bytes are committed to the repository (ADR-05), so any
earlier release can be restored by uploading that commit's `dist/` again.

## 8.2 Launch evidence

| Item | Value |
|------|-------|
| Public URL | **https://dimash-dev.fwh.is** |
| Hosting | InfinityFree free hosting, account `if0_43585577`, free subdomain on `fwh.is`, wildcard SSL |
| Protocol | HTTPS, with HTTP → HTTPS redirect (301) in `.htaccess` |
| Final commit | recorded in `04_Demo.txt` (tag `v1.0.0`) |
| Release tag | `v1.1.0` (v1.0.0 was the first launch) |
| Launch date | 2026-12-01; v1.1.0 released and re-verified 2026-12-02 |
| Pages published | 18 localized pages + language gateway + 404 page |
| Total size | ≈206 kB for the whole site; ≈32 kB for a first view |
| Verification log | `evidence/automated-checks-run.txt` (18 automated checks), `evidence/fail-fast-check.txt`, and the measured results of T-M01…T-M16 in `06-test-report.md` |

### Proof that the deployed site is the committed release

After the final upload (release v1.1.0), nine files were fetched from the public
host with caching disabled and their SHA-256 digests compared with the same files
in `dist/` at the release commit. All nine match byte for byte, so the deployed site is provably the
artefact in the repository and not a hand-edited copy:

| File on the host | SHA-256 (first 8 hex) | Bytes |
|------------------|----------------------|-------|
| `/index.html` | `2c511251` | 2 446 |
| `/404.html` | `1e57e918` | 1 989 |
| `/kk/index.html` | `3e8ee137` | 11 562 |
| `/ru/projects.html` | `bee31229` | 11 951 |
| `/en/contact.html` | `7db5a2a0` | 9 105 |
| `/assets/css/styles.css` | `9428b88c` | 14 542 |
| `/assets/js/site.js` | `8981c582` | 6 541 |
| `/robots.txt` | `812bb451` | 71 |
| `/sitemap.xml` | `73febf3a` | 7 883 |

## 8.3 Known hosting limitations

* **DNS propagation.** The control panel warns that a new subdomain can take up
  to 72 hours to be reachable everywhere. It answered within minutes from Almaty,
  but a reviewer on a different network may hit a stale resolver.
* **Aggressive HTML caching plus a first-visit redirect.** The host appends `?i=1`
  on a first visit and caches HTML for an hour, so a change can appear to be
  missing right after an upload. During testing this produced one false alarm: a
  page already updated on the server was still being served from the browser cache.
  Asset URLs now carry a content hash (D-07), but HTML still needs a hard reload.
* **Free shared hosting.** Response times vary with the shared server's load, and
  InfinityFree suspends accounts that exceed daily limits or stay inactive for a
  long time. The site is static and tiny, so limits are unlikely to be reached,
  but availability is not guaranteed by any service agreement.
* **No outgoing mail.** The free plan blocks SMTP, which is one of the reasons the
  site has no contact form (ADR-03).
* **Apache only, no pipeline.** Deployment is a manual FTP upload; there is no
  CI/CD on the host. The mitigation is that `dist/` is committed, so what was
  uploaded is reproducible from a commit; a GitHub Actions workflow is in the
  backlog (B-22).
* **`.htaccess` is advisory.** `mod_headers`, `mod_expires` and `mod_deflate` are
  enabled on this host, but a shared host can disable a module at any time; every
  directive is therefore wrapped in `<IfModule>` so the site keeps working rather
  than returning a 500.
* **No access to server logs or to the TLS configuration.** The certificate, its
  renewal and the TLS version are managed by the provider.

## 8.4 Reflection

*(400–600 words — written after launch.)*

The first prompt I gave the assistant was not a specification. It was a scanned
assignment and one sentence asking for the whole thing to be built. What came back
first was not code but a list of what the brief actually demanded — eight assessed
tasks, four submission files, a hard deadline — and four questions I had to answer
myself: which programme I am in, which year I am in, which school I finished and
what may be published as a contact. That turned out to be the most useful moment
of the project, because those four facts are exactly the ones a model will invent
if nobody supplies them, and an invented biography would have failed the content
and ethics task no matter how good the code was.

What changed most between the first prompt and launch was the architecture. The
obvious way to build a trilingual site is to ship one copy of each page and swap
the text in the browser with JavaScript. The first design did exactly that. It was replaced
once I asked what `<html lang>` contains while the script is still loading, and
what a visitor with JavaScript off sees: in both cases, the wrong language. The site is now pre-rendered once
per language at build time (ADR-01). It costs a build step and three times as many
files; it buys a correct language declaration on every page, a language switcher
that is nothing more cunning than three links, and a site that still works when the
script does not load.

The second change came from a defect I created myself. Asset and link URLs were
host-root absolute, which worked perfectly on my machine and broke the moment the
build was served from a subdirectory. Making every URL relative (ADR-04) fixed it,
and I added check T-A16 so the same mistake cannot come back silently. That is the pattern I
ended up trusting most: every defect became an automated check. Five of the
eighteen exist only because something had already gone wrong.

What I verified rather than assumed: that every key exists in all three locales
and none is empty; that every one of the 284 internal links resolves; that each of
the eighteen pages declares its own language; that the Kazakh letters survive the
upload to the host; that fifteen colour pairs meet WCAG AA contrast; that no
request leaves the site's own origin; that HTTP is redirected to HTTPS on the real
host and that an unknown path returns a real 404. The things I could not verify by
script I ran by hand against the public URL, not against localhost — the
difference matters, because the host, not my laptop, is what the examiner opens.

The limitations I am not hiding. My Kazakh is at A2; I wrote and reviewed every
Kazakh string, but a native reviewer would still improve the phrasing. Browser
testing covered two Chromium-based browsers properly and other engines only
superficially. Free hosting gives me no service guarantee and no access to logs.
And the accessibility work is tested by rules and by my own keyboard pass, not by
someone who actually uses a screen reader daily.

The next improvement is already chosen and already in the backlog: a GitHub Actions
workflow that runs `npm run build && npm test` on every push and refuses to publish
a release that fails. Right now the discipline depends on me remembering to run two
commands before an upload, which is exactly the kind of guarantee that quietly stops
being true in a busy week.
