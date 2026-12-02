#!/usr/bin/env python3
"""Render the project's diagrams and wireframes as plain SVG.

The UML models are kept as editable Mermaid/PlantUML sources in
docs/diagrams/*.mmd and *.puml; this script produces the pictures that are
embedded in the report, so the report can be rebuilt offline without a
Mermaid or PlantUML toolchain.
"""
from pathlib import Path
from html import escape

OUT = Path(__file__).resolve().parents[1] / "docs" / "diagrams"
INK, MUTED, ACCENT, SOFT, LINE, PAPER = "#1b1a18", "#5a544e", "#0a5c55", "#e3efed", "#c9c2b7", "#ffffff"
FONT = "DejaVu Sans, Segoe UI, Arial, sans-serif"


def header(w, h, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-label="{escape(title)}" font-family="{FONT}">'
            f'<title>{escape(title)}</title>'
            f'<rect width="{w}" height="{h}" fill="{PAPER}"/>'
            f'<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="{MUTED}"/></marker>'
            f'<marker id="aa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="{ACCENT}"/></marker></defs>')


def txt(x, y, s, size=12, fill=INK, anchor="start", weight="normal", style="normal"):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" '
            f'font-weight="{weight}" font-style="{style}">{escape(s)}</text>')


def box(x, y, w, h, fill=PAPER, stroke=LINE, r=8, dash=None, sw=1.4):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>'


def line(x1, y1, x2, y2, stroke=MUTED, arrow=True, dash=None, marker="a"):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    m = f' marker-end="url(#{marker})"' if arrow else ""
    return f'<path d="M{x1} {y1} L{x2} {y2}" fill="none" stroke="{stroke}" stroke-width="1.4"{d}{m}/>'


def node(x, y, w, h, title, lines=(), fill=PAPER, stroke=LINE, title_size=13):
    out = [box(x, y, w, h, fill, stroke)]
    out.append(txt(x + w / 2, y + 20, title, title_size, INK, "middle", "bold"))
    for i, l in enumerate(lines):
        out.append(txt(x + w / 2, y + 38 + i * 15, l, 11, MUTED, "middle"))
    return "".join(out)


# ---------------------------------------------------------------- sitemap ---
def sitemap():
    W, H = 980, 560
    s = [header(W, H, "Sitemap of the trilingual personal website")]
    s.append(txt(W / 2, 32, "Sitemap — one directory per language, two levels deep", 15, INK, "middle", "bold"))
    s.append(node(380, 52, 220, 54, "/  language gateway", ["trilingual, redirects on preference"], SOFT, ACCENT))
    langs = [("/kk/  Қазақша", 40, ["Басты бет", "Білім", "Жобалар", "Қызығушылықтар", "Жоспарлар", "Байланыс"]),
             ("/ru/  Русский", 370, ["Главная", "Образование", "Проекты", "Интересы", "Планы", "Контакты"]),
             ("/en/  English", 700, ["Home", "Education", "Projects", "Interests", "Plans", "Contact"])]
    files = ["index.html", "education.html", "projects.html", "interests.html", "future.html", "contact.html"]
    for title, x, items in langs:
        s.append(line(490, 106, x + 120, 150, ACCENT, marker="aa"))
        s.append(node(x, 150, 240, 44, title, [], SOFT, ACCENT))
        for i, (label, f) in enumerate(zip(items, files)):
            y = 212 + i * 42
            s.append(box(x, y, 240, 34))
            s.append(txt(x + 12, y + 15, label, 11.5, INK))
            s.append(txt(x + 12, y + 28, f, 10, MUTED))
            s.append(line(x + 120, y - 8, x + 120, y, MUTED, arrow=False))
    s.append(line(280, 229, 370, 229, ACCENT, dash="4 3", marker="aa"))
    s.append(line(610, 229, 700, 229, ACCENT, dash="4 3", marker="aa"))
    s.append(box(380, 476, 220, 50, "#fdf3e8", "#d9a05b"))
    s.append(txt(490, 497, "/404.html", 12, INK, "middle", "bold"))
    s.append(txt(490, 514, "trilingual, any path depth", 10, MUTED, "middle"))
    s.append(line(40, 494, 90, 494, ACCENT, dash="4 3", marker="aa"))
    s.append(txt(98, 498, "dashed: language switcher — opens the same page in another language", 10.5, ACCENT))
    s.append("</svg>")
    (OUT / "sitemap.svg").write_text("".join(s), encoding="utf-8")


# --------------------------------------------------------------- sequence ---
def sequence():
    W, H = 980, 620
    cols = [("Visitor", 90), ("Browser", 270), ("Apache\n(InfinityFree)", 470), ("site.js", 670), ("localStorage", 860)]
    s = [header(W, H, "Sequence diagram: switching language on a content page")]
    s.append(txt(W / 2, 28, "Sequence — switching language on a content page (US-02)", 15, INK, "middle", "bold"))
    for name, x in cols:
        first = name.split("\n")[0]
        s.append(box(x - 75, 46, 150, 40, SOFT, ACCENT))
        s.append(txt(x, 64, first, 12, INK, "middle", "bold"))
        if "\n" in name:
            s.append(txt(x, 78, name.split("\n")[1], 10, MUTED, "middle"))
        s.append(line(x, 86, x, 560, LINE, arrow=False, dash="5 4"))
    msgs = [
        (0, 1, "opens /ru/projects.html", False),
        (1, 2, "GET /ru/projects.html", False),
        (2, 1, "200 · text/html; charset=utf-8 · lang=\"ru\"", True),
        (1, 3, "DOMContentLoaded", False),
        (3, 4, "setItem(dimash.lang, \"ru\")", False),
        (0, 1, "clicks ҚАЗ  (href=\"../kk/projects.html\")", False),
        (3, 4, "setItem(dimash.lang, \"kk\")", False),
        (1, 2, "GET /kk/projects.html", False),
        (2, 1, "200 · lang=\"kk\" · same page, Kazakh text", True),
        (1, 0, "same section, ҚАЗ marked aria-current", True),
    ]
    y = 118
    for i, (a, b, label, dashed) in enumerate(msgs):
        xa, xb = cols[a][1], cols[b][1]
        s.append(line(xa, y, xb, y, ACCENT if not dashed else MUTED, dash="5 3" if dashed else None,
                      marker="aa" if not dashed else "a"))
        mid = (xa + xb) / 2
        s.append(txt(mid, y - 7, f"{i+1}. {label}", 10.5, INK if not dashed else MUTED, "middle"))
        y += 42
    s.append(box(140, 560, 700, 44, "#fdf3e8", "#d9a05b"))
    s.append(txt(490, 578, "Without JavaScript steps 4, 5 and 7 are skipped;", 11, INK, "middle"))
    s.append(txt(490, 594, "the switcher is a plain link, so the language still changes.", 11, INK, "middle"))
    s.append("</svg>")
    (OUT / "sequence-language-switch.svg").write_text("".join(s), encoding="utf-8")


# -------------------------------------------------------------- components --
def components():
    W, H = 980, 600
    s = [header(W, H, "Component diagram: build time and run time")]
    s.append(txt(W / 2, 28, "Component diagram — build time, release artefact, run time", 15, INK, "middle", "bold"))
    s.append(box(30, 46, 290, 420, "#f7f5f1", LINE, dash="6 4"))
    s.append(txt(175, 68, "Build time — Node.js, no deps", 12, ACCENT, "middle", "bold"))
    inputs = [("site.config.json", "URL, languages, page list"), ("layout.html", "page shell"),
              ("pages/*.html", "6 page bodies"), ("i18n/kk · ru · en.json", "244 keys each"),
              ("static/", "css · js · img · .htaccess")]
    for i, (t, sub) in enumerate(inputs):
        y = 84 + i * 56
        s.append(node(48, y, 160, 44, t, [sub], PAPER, LINE, 11.5))
        s.append(line(208, y + 22, 240, y + 22))
    s.append(node(238, 150, 70, 150, "", [], SOFT, ACCENT))
    s.append(f'<text x="273" y="225" font-size="12.5" fill="{INK}" text-anchor="middle" font-weight="bold" transform="rotate(-90 273 225)">build.mjs</text>')
    s.append(node(48, 372, 260, 76, "tests/run-tests.mjs", ["18 automated checks", "verifies dist/ before deployment"], "#fdf3e8", "#d9a05b", 12))
    s.append(box(350, 46, 280, 420, "#f7f5f1", LINE, dash="6 4"))
    s.append(txt(490, 68, "Release artefact — dist/", 12, ACCENT, "middle", "bold"))
    arts = [("index.html", "language gateway"), ("kk/ · ru/ · en/", "6 pages each, pre-rendered"),
            ("404.html", "trilingual, root-absolute links"), ("assets/css · js · img", "one CSS, two JS, two SVG"),
            (".htaccess · robots.txt", "HTTPS · UTF-8 · CSP · caching")]
    for i, (t, sub) in enumerate(arts):
        s.append(node(370, 90 + i * 70, 240, 54, t, [sub], PAPER, LINE, 12))
    s.append(line(308, 225, 350, 225, ACCENT, marker="aa"))
    s.append(txt(329, 216, "generates", 9.5, ACCENT, "middle"))
    s.append(line(308, 410, 350, 330, "#d9a05b", dash="4 3"))
    s.append(box(660, 46, 290, 420, "#f7f5f1", LINE, dash="6 4"))
    s.append(txt(805, 68, "Run time — InfinityFree", 12, ACCENT, "middle", "bold"))
    s.append(node(680, 96, 250, 76, "Apache + .htaccess", ["HTTPS redirect · UTF-8", "CSP · 404 · caching"], SOFT, ACCENT))
    s.append(node(680, 210, 250, 66, "Visitor browser", ["HTML · CSS · progressive JS"], PAPER, LINE))
    s.append(node(680, 316, 250, 76, "localStorage", ["dimash.lang · dimash.theme", "never transmitted"], PAPER, LINE))
    s.append(line(630, 134, 680, 134, ACCENT, marker="aa"))
    s.append(txt(655, 124, "FTP", 9.5, ACCENT, "middle"))
    s.append(line(805, 172, 805, 210, ACCENT, marker="aa"))
    s.append(txt(860, 196, "HTTPS", 9.5, ACCENT, "middle"))
    s.append(line(805, 276, 805, 316, MUTED, marker="a"))
    s.append(txt(805, 490, "No server-side code · no database · no third-party request", 11.5, MUTED, "middle"))
    s.append(txt(490, 520, "Build output is committed, so the deployed bytes trace back to one commit (ADR-05).", 11, MUTED, "middle"))
    s.append("</svg>")
    (OUT / "components.svg").write_text("".join(s), encoding="utf-8")


# ---------------------------------------------------------------- use case --
def usecase():
    W, H = 980, 610
    s = [header(W, H, "Use-case diagram")]
    s.append(txt(W / 2, 28, "Use-case diagram — visitors, crawler and author", 15, INK, "middle", "bold"))

    def actor(x, y, label, sub=""):
        o = [f'<circle cx="{x}" cy="{y}" r="11" fill="{PAPER}" stroke="{ACCENT}" stroke-width="1.6"/>',
             f'<path d="M{x} {y+11} L{x} {y+34} M{x-13} {y+20} L{x+13} {y+20} M{x} {y+34} L{x-11} {y+52} M{x} {y+34} L{x+11} {y+52}" stroke="{ACCENT}" stroke-width="1.6" fill="none"/>',
             txt(x, y + 70, label, 11.5, INK, "middle", "bold")]
        if sub:
            o.append(txt(x, y + 84, sub, 10, MUTED, "middle"))
        return "".join(o)

    def uc(x, y, label, w=210, h=40):
        return (f'<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="{h/2}" fill="{SOFT}" stroke="{ACCENT}" stroke-width="1.4"/>'
                + txt(x, y + 4, label, 11, INK, "middle"))

    s.append(actor(70, 90, "Visitor", "recruiter · teacher"))
    s.append(actor(70, 250, "Keyboard /", "screen-reader user"))
    s.append(actor(70, 400, "Crawler", "search engine"))
    s.append(actor(910, 190, "Author", "Dinmukhammed"))
    s.append(box(190, 60, 520, 490, "#fbfaf8", LINE, dash="6 4"))
    s.append(txt(450, 82, "Personal website", 12.5, ACCENT, "middle", "bold"))
    cases = [(450, 115, "Read profile and background"), (450, 165, "Choose or switch language (KK/RU/EN)"),
             (450, 215, "Browse projects with role and stack"), (450, 265, "Check education and coursework"),
             (450, 315, "Find a contact channel"), (450, 365, "Read the privacy statement"),
             (450, 415, "Navigate by keyboard only"), (450, 465, "Land on a helpful 404 page"),
             (450, 515, "Index localized versions (canonical + hreflang)")]
    for x, y, label in cases:
        s.append(uc(x, y, label, 300))
    s.append(uc(790, 115, "Edit one locale file", 180, 38))
    s.append(uc(790, 175, "npm run build", 180, 38))
    s.append(uc(790, 235, "npm test (18 checks)", 180, 38))
    s.append(uc(790, 295, "Deploy over FTP", 180, 38))
    for y in (115, 165, 215, 265, 315, 365, 465):
        s.append(line(100, 125, 300, y, MUTED, arrow=False))
    for y in (115, 415):
        s.append(line(100, 285, 300, y, MUTED, arrow=False))
    s.append(line(100, 435, 300, 515, MUTED, arrow=False))
    for y in (115, 295):
        s.append(line(898, 262, 882, y, MUTED, arrow=False))
    s.append(line(790, 134, 790, 156, ACCENT, marker="aa", dash="4 3"))
    s.append(txt(706, 150, "«include»", 9.5, ACCENT, "middle"))
    s.append(line(790, 194, 790, 216, ACCENT, marker="aa", dash="4 3"))
    s.append(txt(706, 210, "«include»", 9.5, ACCENT, "middle"))
    s.append(line(790, 254, 790, 276, ACCENT, marker="aa", dash="4 3"))
    s.append(txt(706, 270, "«include»", 9.5, ACCENT, "middle"))
    s.append(line(600, 335, 600, 355, ACCENT, marker="aa", dash="4 3"))
    s.append(txt(655, 348, "«include»", 9.5, ACCENT, "middle"))
    s.append("</svg>")
    (OUT / "usecase.svg").write_text("".join(s), encoding="utf-8")


# -------------------------------------------------------------- wireframes --
def ph(x, y, w, h, label="", fill="#efece6"):
    o = [box(x, y, w, h, fill, LINE, r=4, sw=1)]
    if label:
        o.append(txt(x + w / 2, y + h / 2 + 4, label, 10.5, MUTED, "middle"))
    return "".join(o)


def bars(x, y, w, n=3, gap=11, color="#ddd8cf"):
    o = []
    for i in range(n):
        ww = w if i < n - 1 else w * 0.62
        o.append(f'<rect x="{x}" y="{y + i*gap}" width="{ww}" height="6" rx="3" fill="{color}"/>')
    return "".join(o)


def wireframe_desktop_home():
    W, H = 900, 760
    s = [header(W, H, "Wireframe: desktop home page")]
    s.append(txt(20, 26, "Wireframe — desktop (≥768 px), home page", 14, INK, "start", "bold"))
    s.append(box(20, 40, 860, 700, PAPER, LINE, r=10))
    s.append(box(20, 40, 860, 64, "#f7f5f1", LINE, r=10))
    s.append(ph(40, 56, 32, 32, "logo"))
    s.append(txt(82, 70, "Name", 11.5, INK, "start", "bold"))
    s.append(txt(82, 84, "Information Systems · KBTU", 9.5, MUTED))
    for i, n in enumerate(["Home", "Education", "Projects", "Interests", "Plans", "Contact"]):
        s.append(ph(300 + i * 78, 60, 72, 24, n, SOFT if i == 0 else "#efece6"))
    s.append(ph(770, 60, 70, 24, "KK RU EN", SOFT))
    s.append(ph(846, 60, 24, 24, "☾"))
    s.append(txt(44, 140, "PERSONAL WEBSITE", 10, MUTED, "start", "bold"))
    s.append(f'<rect x="40" y="152" width="430" height="26" rx="5" fill="#d8d2c7"/>')
    s.append(bars(40, 196, 560, 4))
    s.append(txt(40, 262, "📍 city · university · experience", 10.5, MUTED))
    s.append(ph(40, 276, 150, 36, "primary CTA", SOFT))
    s.append(ph(200, 276, 130, 36, "secondary"))
    s.append(ph(40, 330, 700, 46, "note: available in KK / RU / EN", "#f4f1ea"))
    s.append(txt(40, 410, "What I am doing now", 13, INK, "start", "bold"))
    for i in range(3):
        x = 40 + i * 240
        s.append(box(x, 424, 220, 130, PAPER, LINE, r=8))
        s.append(txt(x + 14, 446, "LABEL", 9, MUTED, "start", "bold"))
        s.append(txt(x + 14, 464, "Card heading", 11.5, INK, "start", "bold"))
        s.append(bars(x + 14, 480, 190, 5))
    s.append(txt(40, 596, "At a glance", 13, INK, "start", "bold"))
    for i in range(4):
        x = 40 + i * 212
        s.append(box(x, 610, 196, 96, PAPER, LINE, r=8))
        s.append(txt(x + 12, 630, "LABEL", 9, MUTED, "start", "bold"))
        s.append(bars(x + 12, 642, 170, 4))
    s.append(box(20, 716, 860, 24, "#f7f5f1", LINE, r=6))
    s.append(txt(34, 732, "© 2026 · course · updated", 9.5, MUTED))
    s.append(txt(860, 732, "privacy · GitHub · MIT", 9.5, MUTED, "end"))
    s.append("</svg>")
    (OUT / "wireframe-desktop-home.svg").write_text("".join(s), encoding="utf-8")


def wireframe_desktop_content():
    W, H = 900, 700
    s = [header(W, H, "Wireframe: desktop content page")]
    s.append(txt(20, 26, "Wireframe — desktop content page (Education / Projects)", 14, INK, "start", "bold"))
    s.append(box(20, 40, 860, 640, PAPER, LINE, r=10))
    s.append(box(20, 40, 860, 56, "#f7f5f1", LINE, r=10))
    s.append(ph(40, 52, 28, 28, "logo"))
    for i, n in enumerate(["Home", "Education", "Projects", "Interests", "Plans", "Contact"]):
        s.append(ph(300 + i * 78, 54, 72, 24, n, SOFT if i == 1 else "#efece6"))
    s.append(ph(770, 54, 70, 24, "KK RU EN", SOFT))
    s.append(f'<rect x="40" y="124" width="300" height="24" rx="5" fill="#d8d2c7"/>')
    s.append(bars(40, 164, 620, 3))
    s.append(txt(40, 230, "Section heading (h2)", 12.5, INK, "start", "bold"))
    s.append(f'<path d="M48 250 L48 400" stroke="{LINE}" stroke-width="2"/>')
    for i in range(2):
        y = 256 + i * 78
        s.append(f'<circle cx="48" cy="{y+6}" r="6" fill="{ACCENT}"/>')
        s.append(txt(70, y + 10, "Institution / milestone", 11.5, INK, "start", "bold"))
        s.append(txt(70, y + 26, "meta line · place · period", 9.5, MUTED))
        s.append(bars(70, y + 36, 520, 2))
    s.append(txt(40, 436, "Table: subject → what was delivered", 12.5, INK, "start", "bold"))
    s.append(box(40, 450, 800, 180, PAPER, LINE, r=8))
    s.append(box(40, 450, 800, 28, "#f2eee7", LINE, r=8))
    s.append(txt(56, 468, "Subject", 10, MUTED, "start", "bold"))
    s.append(txt(300, 468, "What I did", 10, MUTED, "start", "bold"))
    for i in range(4):
        y = 486 + i * 36
        s.append(f'<rect x="56" y="{y}" width="200" height="7" rx="3" fill="#ddd8cf"/>')
        s.append(f'<rect x="300" y="{y}" width="500" height="7" rx="3" fill="#ddd8cf"/>')
        s.append(f'<rect x="300" y="{y+12}" width="380" height="7" rx="3" fill="#e7e3da"/>')
        s.append(f'<path d="M40 {y+26} L840 {y+26}" stroke="{LINE}" stroke-width="0.8"/>')
    s.append(ph(40, 646, 800, 24, "note / privacy reminder", "#f4f1ea"))
    s.append("</svg>")
    (OUT / "wireframe-desktop-content.svg").write_text("".join(s), encoding="utf-8")


def wireframe_mobile(expanded=False):
    W, H = 420, 740
    name = "wireframe-mobile-menu" if expanded else "wireframe-mobile-home"
    s = [header(W, H, "Wireframe: mobile" + (" with menu open" if expanded else " home page"))]
    s.append(txt(16, 24, "Wireframe — mobile 375 px" + (" · menu open" if expanded else " · home"), 13, INK, "start", "bold"))
    s.append(box(20, 36, 380, 684, PAPER, LINE, r=18))
    s.append(box(20, 36, 380, 92, "#f7f5f1", LINE, r=18))
    s.append(ph(36, 50, 30, 30, "logo"))
    s.append(txt(74, 64, "Name", 11, INK, "start", "bold"))
    s.append(txt(74, 77, "Information Systems · KBTU", 8.5, MUTED))
    s.append(ph(36, 92, 92, 28, "☰ Menu", SOFT if expanded else "#efece6"))
    s.append(ph(240, 92, 88, 28, "KK RU EN", SOFT))
    s.append(ph(336, 92, 28, 28, "☾"))
    y = 140
    if expanded:
        s.append(box(20, 128, 380, 250, "#fbfaf8", LINE, r=8))
        for i, n in enumerate(["Home", "Education", "Projects", "Interests", "Plans", "Contact"]):
            s.append(ph(36, 140 + i * 38, 348, 32, n, SOFT if i == 0 else PAPER))
        s.append(txt(210, 396, "aria-expanded=\"true\" · Escape closes", 9.5, MUTED, "middle"))
        y = 420
    s.append(txt(36, y + 14, "PERSONAL WEBSITE", 9, MUTED, "start", "bold"))
    s.append(f'<rect x="36" y="{y+24}" width="300" height="22" rx="5" fill="#d8d2c7"/>')
    s.append(f'<rect x="36" y="{y+52}" width="220" height="22" rx="5" fill="#d8d2c7"/>')
    s.append(bars(36, y + 92, 330, 4))
    if not expanded:
        s.append(txt(36, y + 160, "city · university · experience", 9.5, MUTED))
        s.append(ph(36, y + 174, 150, 34, "primary CTA", SOFT))
        s.append(ph(196, y + 174, 130, 34, "secondary"))
        s.append(ph(36, y + 222, 348, 48, "note: KK / RU / EN", "#f4f1ea"))
        for i in range(2):
            yy = y + 286 + i * 96
            s.append(box(36, yy, 348, 84, PAPER, LINE, r=8))
            s.append(txt(50, yy + 20, "LABEL", 8.5, MUTED, "start", "bold"))
            s.append(txt(50, yy + 36, "Card heading", 11, INK, "start", "bold"))
            s.append(bars(50, yy + 48, 300, 3))
        s.append(txt(210, y + 492, "single column · no horizontal scrolling", 9.5, MUTED, "middle"))
    s.append("</svg>")
    (OUT / f"{name}.svg").write_text("".join(s), encoding="utf-8")


if __name__ == "__main__":
    sitemap(); sequence(); components(); usecase()
    wireframe_desktop_home(); wireframe_desktop_content()
    wireframe_mobile(False); wireframe_mobile(True)
    for f in sorted(OUT.glob("*.svg")):
        print(f"{f.name:40s} {f.stat().st_size/1024:6.1f} kB")
