# Manual test plan

Run every case **against the public HTTPS URL**, not against `localhost` — the
point of these cases is to catch what the shared host does differently. Record the
result and the evidence in `docs/06-test-report.md`.

| ID | Case | Steps | Expected result | Criteria |
|----|------|-------|-----------------|----------|
| T-M01 | Navigation on every page | In each language, open every nav item and the footer links | Every link opens the intended page; the current item is highlighted and carries `aria-current="page"`; no 404 | AC-03, NFR-02 |
| T-M02 | Responsive layout | Open every page at 375 × 812 and at 1440 × 900 | No horizontal scrollbar, no clipped text, cards reflow from four to one column | AC-05, NFR-01 |
| T-M03 | Mobile menu | At 375 px press Menu, then a link, then Menu and Escape | Menu expands, `aria-expanded` becomes `true`, choosing a link closes it, Escape closes it and returns focus to the button | AC-06 |
| T-M04 | Keyboard only | From page load press Tab repeatedly through header, nav, content, footer; activate the skip link | First stop is a visible skip link that jumps to `<main>`; every stop shows a focus ring; order matches the visual order; no keyboard trap | AC-07, AC-08 |
| T-M05 | Kazakh characters on the host | Open `/kk/` pages on the deployed URL and compare ә ғ қ ң ө ұ ү і against the source | Every letter renders, no tofu or question marks, page source says `charset=utf-8` | AC-02 |
| T-M06 | Appearance and motion preferences | Toggle light/dark, reload, then set the OS "reduce motion" preference and reload | Choice survives the reload; with reduced motion the reveal animation does not run and content is visible immediately | NFR-03 |
| T-M07 | Error handling | Open `<site>/kk/does-not-exist.html` and `<site>/nonsense/deep/path` | Trilingual 404 page with working links to all three home pages; HTTP status is 404; the page's own CSS loads at both depths | AC-11, NFR-08 |
| T-M08 | Language switching from every page | On each of the six pages, switch KK → RU → EN | The *same* page opens each time; the active language is marked; the browser back button returns to the previous language | AC-03, AC-04 |
| T-M09 | Third-party requests | Open the network panel, hard-reload the home page | Every request is to the site's own host; no font, analytics or CDN request | AC-10, NFR-04 |
| T-M10 | HTTPS enforcement | Open the `http://` address | 301 redirect to `https://`, valid certificate, no mixed-content warning | AC-15, NFR-05 |
| T-M11 | Security headers | Inspect the response headers of a page on the deployed host | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Content-Security-Policy` present; directory listing of `/assets/` refused | NFR-05 |
| T-M12 | Performance on the host | Hard-reload the home page with the network panel open | Total transfer under 120 kB, under 2 s on a normal connection, no render-blocking third-party resource | AC-14, NFR-06 |
| T-M13 | Browser compatibility | Open the site in two different browser engines (e.g. Chrome/Edge and Firefox) | Layout, language switcher, menu and theme toggle behave identically; no console error | NFR-08 |
| T-M14 | Test with another person | Give a second person the URL and one task ("find out where the author studied, then read the same page in Kazakh"), watch without helping | The task is completed without assistance; record anything that confused them | NFR-02 |
| T-M15 | Without JavaScript | Disable JavaScript and reload the home page, a content page and `/` | All content is visible; navigation and the language switcher still work; the gateway shows three links | FR-12 |
