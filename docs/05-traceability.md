# T6 (part 1) — Requirements traceability

Every acceptance criterion from `01-requirements.md` maps to at least one executed
test. Automated checks (T-A*) run with `npm test`; manual checks (T-M*) follow
`tests/manual-test-plan.md` and are executed against the **public HTTPS URL**.
Full run logs and evidence are in `06-test-report.md`.

> **Status convention.** A row shows PASS only after the test has actually been
> executed and its evidence recorded. Rows marked PENDING are waiting for the
> deployment run against the public URL; they are updated — together with
> `06-test-report.md` — as soon as that run happens.

## 5.1 Acceptance criteria → tests

| Criterion | Requirement | Test(s) | Kind | Result |
|-----------|-------------|---------|------|--------|
| AC-01 | FR-03, FR-11 | T-A02, T-M08 | automated + manual | PASS (automated); T-M08 pending |
| AC-02 | FR-11, NFR-08 | T-A04, T-A03, T-M05 | automated + manual | PASS (automated); T-M05 pending |
| AC-03 | FR-02 | T-A10, T-M08 | automated + manual | PASS (automated); T-M08 pending |
| AC-04 | FR-02, NFR-03 | T-A10 | automated | PASS |
| AC-05 | NFR-01 | T-M02 | manual | PENDING |
| AC-06 | FR-05, NFR-01 | T-M03 | manual | PENDING |
| AC-07 | NFR-03 | T-A11, T-M04 | automated + manual | PASS (automated); T-M04 pending |
| AC-08 | NFR-03 | T-M04 | manual | PENDING |
| AC-09 | FR-08, NFR-04 | T-A09 (anchor `#privacy`), T-M01 | automated + manual | PASS (automated); T-M01 pending |
| AC-10 | NFR-04 | T-A13, T-M09 | automated + manual | PASS (automated); T-M09 pending |
| AC-11 | FR-06, NFR-08 | T-A14, T-M07 | automated + manual | PASS (automated); T-M07 pending |
| AC-12 | FR-10, NFR-07 | T-A07, T-A08, T-A06 | automated | PASS |
| AC-13 | NFR-08 | T-A07 + build-failure check (see 6.4, D-04) | automated | PASS |
| AC-14 | NFR-06 | T-A15, T-M12 | automated + manual | PASS (automated); T-M12 pending |
| AC-15 | FR-09, NFR-05 | T-A14, T-M10 | automated + manual | PASS (automated); T-M10 pending |

## 5.2 Functional requirements → evidence

| Requirement | Tests | Result |
|-------------|-------|--------|
| FR-01 trilingual content | T-A07, T-A08, T-A05 | PASS |
| FR-02 switcher on every page | T-A10, T-M08 | PASS (automated); manual pending |
| FR-03 root language gateway | T-A01, T-M08 | PASS (automated); manual pending |
| FR-04 required content present | T-A09, T-M01 (content checklist in 6.3) | PASS (automated); manual pending |
| FR-05 global navigation + mobile menu | T-A11, T-M01, T-M03 | PASS (automated); manual pending |
| FR-06 custom trilingual 404 | T-A14, T-M07 | PASS (automated); manual pending |
| FR-07 light/dark with persistence | T-M06 | PENDING |
| FR-08 contact + privacy, no data collection | T-A13, T-M01, T-M09 | PASS (automated); manual pending |
| FR-09 HTTPS on InfinityFree | T-A14, T-M10 | PASS (automated); manual pending |
| FR-10 reproducible build + checks | T-A01…T-A16 | PASS |
| FR-11 lang + UTF-8 per page | T-A02, T-A03, T-A04 | PASS |
| FR-12 usable without JavaScript | T-M15 | PENDING |

## 5.3 Non-functional requirements → evidence

| Requirement | Tests | Result |
|-------------|-------|--------|
| NFR-01 responsiveness | T-M02, T-M03 | PENDING |
| NFR-02 usability | T-M01, T-M14 | PENDING (T-M14 see note) |
| NFR-03 accessibility | T-A11, T-A12, T-M04, T-M06 | PASS (automated); manual pending |
| NFR-04 privacy | T-A13, T-M09 | PASS (automated); manual pending |
| NFR-05 security | T-A14, T-M10, T-M11 | PASS (automated); manual pending |
| NFR-06 performance | T-A15, T-M12 | PASS (automated); manual pending |
| NFR-07 maintainability | T-A06, T-A07, T-A08 + agentic review (`07-ai-workflow.md`) | PASS |
| NFR-08 dependability / portability | T-A16, T-A06, T-M07, T-M13 | PASS (automated); manual pending |

## 5.4 Test inventory

| ID | Name | Kind |
|----|------|------|
| T-A01 | Build output contains every expected file | automated |
| T-A02 | Every page declares the language of its own content | automated |
| T-A03 | UTF-8 declared in the first bytes of every document | automated |
| T-A04 | Kazakh-specific characters survive the build | automated |
| T-A05 | Titles and meta descriptions present, unique and sane | automated |
| T-A06 | No unresolved template placeholders in the output | automated |
| T-A07 | Three locales expose the same keys, all non-empty | automated |
| T-A08 | Content is translated, not copied between locales | automated |
| T-A09 | Every internal link and in-page anchor resolves | automated |
| T-A10 | Language switcher complete and position-preserving | automated |
| T-A11 | Accessibility basics: h1, heading order, alt, aria-current | automated |
| T-A12 | Colour contrast of the palette meets WCAG 2.1 AA | automated |
| T-A13 | No third-party requests, no inline handlers, safe external links | automated |
| T-A14 | Hosting configuration: HTTPS, UTF-8, custom 404, headers | automated |
| T-A15 | Page weight within the performance budget | automated |
| T-A16 | Build is portable: no host-root paths except on 404 | automated |
| T-M01 | Navigation on every page | manual |
| T-M02 | Responsive layout at 375 px and 1440 px | manual |
| T-M03 | Mobile menu behaviour | manual |
| T-M04 | Keyboard-only operation | manual |
| T-M05 | Kazakh characters on the deployed host | manual |
| T-M06 | Appearance and reduced-motion preferences | manual |
| T-M07 | Error handling (404 at two depths) | manual |
| T-M08 | Language switching from every page | manual |
| T-M09 | No third-party requests (network panel) | manual |
| T-M10 | HTTPS enforcement from `http://` | manual |
| T-M11 | Security headers on the deployed host | manual |
| T-M12 | Performance on the deployed host | manual |
| T-M13 | Browser compatibility | manual |
| T-M14 | Usability test with another person | manual |
| T-M15 | Site usable with JavaScript disabled | manual |

**Note on T-M14.** The brief requires manual user testing with at least one other
person. The session script, the task given to the tester and the observations are
in `06-test-report.md`; the tester is identified only as "a fellow student", since
publishing a third party's name in a submitted document would contradict the
privacy rules applied to the site itself.
