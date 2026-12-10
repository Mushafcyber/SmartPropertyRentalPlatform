"""Render documentation/viva-guide.md to DOCX/PDF-ready format."""
from __future__ import annotations

import importlib.util
import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "documentation" / "viva-guide.md"
OUT = ROOT / "viva-preparation" / "Smart_Property_Rental_Viva_Guide.docx"

spec = importlib.util.spec_from_file_location(
    "report_renderer", Path(__file__).resolve().parent / "render_report_docx.py"
)
base = importlib.util.module_from_spec(spec)
sys.modules["report_renderer"] = base
spec.loader.exec_module(base)  # type: ignore[union-attr]

TEAL_RGB = base.TEAL_RGB
MUTED = base.MUTED
INK = base.INK
AMBER = base.AMBER
BORDER = base.BORDER
set_run_font = base.set_run_font
add_inline = base.add_inline
parse_table = base.parse_table
add_markdown_table = base.add_markdown_table
add_page_number = base.add_page_number
configure_section = base.configure_section
paragraph_border = base.paragraph_border


def quote(paragraph) -> None:
    paragraph.paragraph_format.left_indent = Cm(0.6)
    paragraph.paragraph_format.right_indent = Cm(0.3)
    paragraph.paragraph_format.space_before = Pt(3)
    paragraph.paragraph_format.space_after = Pt(7)
    paragraph_border(paragraph, "left", color=AMBER, size=12, space=8)


def render() -> None:
    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    doc = Document()
    base.style_document(doc)
    style = doc.styles["Normal"]
    style.paragraph_format.space_after = Pt(4)
    style.paragraph_format.line_spacing = 1.05
    style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    section = doc.sections[0]
    configure_section(section)
    section.top_margin = Cm(1.9)
    section.bottom_margin = Cm(1.7)
    section.header.is_linked_to_previous = False
    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = header.add_run("CS-301L Full Stack Web Development Lab  ·  Viva preparation")
    set_run_font(run, size=8, color=MUTED)
    paragraph_border(header, "bottom", color=BORDER, size=4, space=4)

    footer = section.footer.paragraphs[0]
    footer.paragraph_format.tab_stops.add_tab_stop(Inches(6.5), WD_TAB_ALIGNMENT.RIGHT)
    run = footer.add_run("Smart Property Rental and Community Platform")
    set_run_font(run, size=8, color=MUTED)
    footer.add_run("\t")
    add_page_number(footer)
    for r in footer.runs:
        set_run_font(r, size=8, color=MUTED)
    paragraph_border(footer, "top", color=BORDER, size=4, space=4)

    # ---- compact title block
    kicker = doc.add_paragraph()
    kicker.paragraph_format.space_after = Pt(2)
    run = kicker.add_run("CS-301L FULL STACK WEB DEVELOPMENT LAB  ·  AIR UNIVERSITY ISLAMABAD")
    set_run_font(run, size=9, bold=True, color=TEAL_RGB)

    title = doc.add_paragraph()
    title.paragraph_format.space_after = Pt(2)
    title.paragraph_format.line_spacing = 1.0
    run = title.add_run("Viva Preparation Guide")
    set_run_font(run, size=26, bold=True, color=TEAL_RGB)

    subtitle = doc.add_paragraph()
    subtitle.paragraph_format.space_after = Pt(4)
    run = subtitle.add_run("Smart Property Rental and Community Platform")
    set_run_font(run, size=13, italic=True, color=MUTED)

    meta = doc.add_paragraph()
    meta.paragraph_format.space_after = Pt(10)
    run = meta.add_run("Mushaf Abbas Ali  ·  Muhammad Abdullah  ·  Noman Akhtar  ·  Fall 2026")
    set_run_font(run, size=9.5, color=MUTED)
    paragraph_border(meta, "bottom", color=AMBER, size=12, space=6)

    i = 0
    first_section = True
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        if not stripped:
            i += 1
            continue
        if stripped == "---":
            i += 1
            continue
        if stripped.startswith("# "):
            i += 1
            continue
        if stripped.startswith("## "):
            text = stripped[3:].strip()
            if first_section:
                first_section = False
            else:
                pass
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.space_before = Pt(14)
            paragraph.paragraph_format.space_after = Pt(6)
            paragraph.paragraph_format.keep_with_next = True
            run = paragraph.add_run(text)
            set_run_font(run, size=15, bold=True, color=TEAL_RGB)
            paragraph_border(paragraph, "bottom", color=base.TEAL, size=6, space=3)
            i += 1
            continue
        if stripped.startswith("### "):
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.space_before = Pt(9)
            paragraph.paragraph_format.space_after = Pt(3)
            paragraph.paragraph_format.keep_with_next = True
            run = paragraph.add_run(stripped[4:].strip())
            set_run_font(run, size=11.5, bold=True, color=RGBColor(0x2F, 0x5D, 0x8A))
            i += 1
            continue
        question = re.match(r"^\*\*(Q\d+\..+?)\*\*$", stripped)
        if question:
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.space_before = Pt(8)
            paragraph.paragraph_format.space_after = Pt(1)
            paragraph.paragraph_format.keep_with_next = True
            paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
            run = paragraph.add_run(question.group(1))
            set_run_font(run, size=10.5, bold=True, color=TEAL_RGB)
            i += 1
            continue
        if stripped.startswith("|"):
            rows, i = parse_table(lines, i)
            add_markdown_table(doc, rows, "")
            continue
        if stripped.startswith("> "):
            paragraph = doc.add_paragraph()
            paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
            add_inline(paragraph, stripped[2:].strip(), size=10.2, color=MUTED, base_italic=True)
            quote(paragraph)
            i += 1
            continue
        bullet = re.match(r"^[-*] (.+)$", stripped)
        if bullet:
            paragraph = doc.add_paragraph(style="List Bullet")
            paragraph.paragraph_format.space_after = Pt(2)
            paragraph.paragraph_format.line_spacing = 1.03
            add_inline(paragraph, bullet.group(1), size=10.5)
            i += 1
            continue
        numbered = re.match(r"^(\d+)\. (.+)$", stripped)
        if numbered:
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.left_indent = Cm(0.75)
            paragraph.paragraph_format.first_line_indent = Cm(-0.6)
            paragraph.paragraph_format.space_after = Pt(3)
            paragraph.paragraph_format.line_spacing = 1.03
            run = paragraph.add_run(f"{numbered.group(1)}.  ")
            set_run_font(run, size=10.5, bold=True, color=TEAL_RGB)
            add_inline(paragraph, numbered.group(2), size=10.5)
            i += 1
            continue
        italic_note = re.match(r"^\*(.+)\*$", stripped)
        if italic_note:
            paragraph = doc.add_paragraph()
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            paragraph.paragraph_format.space_before = Pt(10)
            add_inline(paragraph, italic_note.group(1), size=9.5, color=MUTED, base_italic=True)
            i += 1
            continue
        paragraph = doc.add_paragraph()
        add_inline(paragraph, stripped, size=10.5)
        i += 1

    OUT.parent.mkdir(parents=True, exist_ok=True)
    props = doc.core_properties
    props.title = "Viva Preparation Guide — Smart Property Rental and Community Platform"
    props.author = "Mushaf Abbas Ali; Muhammad Abdullah; Noman Akhtar"
    props.subject = "CS-301L final viva preparation"
    doc.save(str(OUT))
    print(f"wrote {OUT}")


if __name__ == "__main__":
    render()
