#!/usr/bin/env python3
"""Assemble submission/01_Report.pdf from the documents in docs/."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_pdf import build

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
OUT = ROOT / "submission"
OUT.mkdir(exist_ok=True)

SITE = "https://dimash-dev.fwh.is"
COMMIT = (ROOT / "submission" / ".commit").read_text().strip() if (ROOT / "submission" / ".commit").exists() else "see 04_Demo.txt"

cover = f"""<section class="cover">
<div class="rule"></div>
<h1>Trilingual personal website</h1>
<p class="sub">Requirements, design, testing and launch report<br>Kazakh · Russian · English</p>
<dl>
  <dt>Student</dt><dd>Amangeldy Dinmukhammed (Dimash)</dd>
  <dt>Programme</dt><dd>Information Systems, 3rd year — KBTU, Almaty</dd>
  <dt>Course</dt><dd>Software Engineering — TSIS #01</dd>
  <dt>Group</dt><dd>Tuesday 16:00</dd>
  <dt>Public URL</dt><dd><a href="{SITE}">{SITE}</a></dd>
  <dt>Repository</dt><dd>github.com/dmshsh/personal-website (tag v1.0.0)</dd>
  <dt>Final commit</dt><dd>{COMMIT}</dd>
  <dt>AI platform</dt><dd>Claude (Opus 5) — Claude Code / Claude app</dd>
  <dt>Submitted</dt><dd>2026-12-02</dd>
</dl>
<p style="margin-top:14mm"><small>Code: MIT licence. Texts and translations: © 2026 Amangeldy Dinmukhammed.<br>
No photographs, no third-party assets, no analytics, no cookies.</small></p>
</section>"""

toc = [
    "T1 — Requirements baseline and Agile plan",
    "T1 — Prioritized backlog, iterations and supervision checkpoints",
    "T2 — Content inventory, privacy classification and ethical review",
    "T3 — Software design, architecture and UML models",
    "T6 — Requirements traceability",
    "T6 — Test execution, defects and security review",
    "T7 — AI workflow, context engineering and agentic review",
    "T8 — Deployment, launch evidence and reflection",
]

sources = [DOCS / name for name in [
    "01-requirements.md", "02-backlog.md", "03-content-privacy.md", "04-design.md",
    "05-traceability.md", "06-test-report.md", "07-ai-workflow.md", "08-deployment.md",
]]

build(OUT / "01_Report.pdf", cover, toc, sources, DOCS, "TSIS #01 — Amangeldy Dinmukhammed — Report")
