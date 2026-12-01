#!/usr/bin/env python3
"""Assemble a submission PDF from Markdown sources.

Pipeline: Markdown -> (pandoc) -> HTML fragment -> styled HTML -> (wkhtmltopdf) -> PDF.
Everything is local: no network, no LaTeX, DejaVu fonts cover Kazakh Cyrillic.
"""
import subprocess, tempfile
from io import BytesIO
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas

pdfmetrics.registerFont(TTFont("DejaVu", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))

ROOT = Path(__file__).resolve().parents[1]
CSS = (ROOT / "tools" / "report.css").read_text(encoding="utf-8")


def md_to_html(path: Path) -> str:
    return subprocess.run(
        ["pandoc", "--from", "markdown+pipe_tables+raw_html-smart", "--to", "html5", str(path)],
        capture_output=True, text=True, check=True).stdout


def build(out_pdf: Path, cover: str, toc: list[str], sources: list[Path], base_dir: Path, title: str):
    body = [cover]
    if toc:
        items = "\n".join(f"<li>{t}</li>" for t in toc)
        body.append(f'<section class="toc"><h2>Contents</h2><ol>{items}</ol></section>')
    for src in sources:
        body.append(md_to_html(src))
    html = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>{title}</title><style>{CSS}</style></head><body>{''.join(body)}</body></html>"""
    with tempfile.NamedTemporaryFile("w", suffix=".html", dir=base_dir, delete=False, encoding="utf-8") as fh:
        fh.write(html)
        tmp = Path(fh.name)
    try:
        subprocess.run([
            "wkhtmltopdf", "--quiet", "--enable-local-file-access",
            "--encoding", "utf-8", "--page-size", "A4",
            "--margin-top", "18mm", "--margin-bottom", "20mm",
            "--margin-left", "16mm", "--margin-right", "16mm",
            str(tmp), str(out_pdf)], check=True)
    finally:
        tmp.unlink(missing_ok=True)
    stamp_footers(out_pdf, title)
    print(f"{out_pdf.name:28s} {out_pdf.stat().st_size/1024:7.1f} kB")


def stamp_footers(pdf_path: Path, title: str) -> None:
    """wkhtmltopdf here is built against unpatched Qt and cannot draw footers,
    so the page numbers are stamped afterwards."""
    reader = PdfReader(str(pdf_path))
    total = len(reader.pages)
    writer = PdfWriter()
    width, height = A4
    for index, page in enumerate(reader.pages, start=1):
        buffer = BytesIO()
        c = rl_canvas.Canvas(buffer, pagesize=A4)
        c.setFont("DejaVu", 7.5)
        c.setFillColorRGB(0.42, 0.40, 0.37)
        c.setStrokeColorRGB(0.82, 0.79, 0.75)
        c.setLineWidth(0.4)
        c.line(45, 36, width - 45, 36)
        c.drawString(45, 25, title)
        c.drawRightString(width - 45, 25, f"{index} / {total}")
        c.showPage()
        c.save()
        buffer.seek(0)
        overlay = PdfReader(buffer).pages[0]
        page.merge_page(overlay)
        writer.add_page(page)
    with open(pdf_path, "wb") as fh:
        writer.write(fh)


if __name__ == "__main__":
    print("use make_report.py / make_evidence.py")
