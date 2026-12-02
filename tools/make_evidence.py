#!/usr/bin/env python3
"""Assemble submission/03_AI_Evidence.pdf."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_pdf import build

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "submission"; OUT.mkdir(exist_ok=True)
COMMIT = (OUT / ".commit").read_text().strip() if (OUT / ".commit").exists() else ""

cover = f"""<section class="cover">
<div class="rule"></div>
<h1>AI evidence</h1>
<p class="sub">Exact prompts, the outputs that were used, and an evaluation of each exchange</p>
<dl>
  <dt>Student</dt><dd>Amangeldy Dinmukhammed (Dimash)</dd>
  <dt>Course</dt><dd>Software Engineering — TSIS #01 · Tuesday 16:00</dd>
  <dt>Platform</dt><dd>Claude (Opus 5) — Claude Code / Claude app</dd>
  <dt>Exchanges</dt><dd>10 (planning, architecture, implementation, content, testing, debugging, review, deployment, hardening)</dd>
  <dt>Public URL</dt><dd><a href="https://dimash-dev.fwh.is">https://dimash-dev.fwh.is</a></dd>
  <dt>Final commit</dt><dd>{COMMIT}</dd>
</dl>
</section>"""

build(OUT / "03_AI_Evidence.pdf", cover, [], [ROOT / "docs" / "ai-evidence.md"], ROOT / "docs",
      "TSIS #01 — Amangeldy Dinmukhammed — AI evidence")
