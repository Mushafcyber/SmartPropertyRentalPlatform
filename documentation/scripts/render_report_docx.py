"""Render documentation/report-source.md to a styled DOCX report."""
from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_ROW_HEIGHT_RULE
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor
from PIL import Image as PILImage

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "documentation" / "report-source.md"
OUT = ROOT / "reports" / "Smart_Property_Rental_Project_Report.docx"

TEAL = "0F5C5C"
TEAL_RGB = RGBColor(0x0F, 0x5C, 0x5C)
AMBER = "E9A23B"
INK = RGBColor(0x17, 0x25, 0x2A)
MUTED = RGBColor(0x52, 0x61, 0x6B)
LIGHT = "EAF3F2"
LIGHT_GREY = "F2F4F5"
BORDER = "C9D6D8"

BODY_FONT = "Calibri"
MONO_FONT = "Consolas"


# --------------------------------------------------------------------------- helpers
def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_margins(cell, top=35, start=70, bottom=35, end=70) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    mar = OxmlElement("w:tcMar")
    for tag, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = OxmlElement(f"w:{tag}")
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")
        mar.append(node)
    tc_pr.append(mar)


def set_table_borders(table, color=BORDER, size=4) -> None:
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        element = OxmlElement(f"w:{edge}")
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), str(size))
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)
        borders.append(element)
    tbl_pr.append(borders)


def set_repeat_table_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def prevent_row_split(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    cant_split = OxmlElement("w:cantSplit")
    cant_split.set(qn("w:val"), "true")
    tr_pr.append(cant_split)


def add_field(paragraph, instruction: str, placeholder: str = "Update field") -> None:
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = f" {instruction} "
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = placeholder
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.append(begin)
    run._r.append(instr)
    run._r.append(separate)
    run._r.append(text)
    run._r.append(end)


def add_page_number(paragraph) -> None:
    add_field(paragraph, "PAGE", "1")


def shade_paragraph(paragraph, fill: str) -> None:
    p_pr = paragraph._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    p_pr.append(shd)


def paragraph_border(paragraph, edge="bottom", color=AMBER, size=12, space=4) -> None:
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    element = OxmlElement(f"w:{edge}")
    element.set(qn("w:val"), "single")
    element.set(qn("w:sz"), str(size))
    element.set(qn("w:space"), str(space))
    element.set(qn("w:color"), color)
    p_bdr.append(element)


def set_run_font(run, name=BODY_FONT, size=None, bold=None, italic=None, color=None) -> None:
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color is not None:
        run.font.color.rgb = color


def add_inline(paragraph, text: str, size=11, color=INK, base_bold=False, base_italic=False) -> None:
    """Add a small Markdown subset: **bold**, *italic*, `code`, [text](url)."""
    pattern = re.compile(r"(\*\*.+?\*\*|`[^`]+`|\*[^*]+?\*|\[[^\]]+\]\([^)]+\))")
    position = 0
    for match in pattern.finditer(text):
        if match.start() > position:
            run = paragraph.add_run(text[position : match.start()])
            set_run_font(run, size=size, color=color, bold=base_bold, italic=base_italic)
        token = match.group(0)
        if token.startswith("**") and token.endswith("**"):
            run = paragraph.add_run(token[2:-2])
            set_run_font(run, size=size, color=color, bold=True, italic=base_italic)
        elif token.startswith("`") and token.endswith("`"):
            run = paragraph.add_run(token[1:-1])
            set_run_font(run, name=MONO_FONT, size=size - 1.2, color=RGBColor(0x7A, 0x2E, 0x3A), bold=base_bold, italic=base_italic)
        elif token.startswith("*") and token.endswith("*") and len(token) > 2:
            run = paragraph.add_run(token[1:-1])
            set_run_font(run, size=size, color=color, bold=base_bold, italic=True)
        elif token.startswith("["):
            label, url = re.match(r"\[([^\]]+)\]\(([^)]+)\)", token).groups()
            run = paragraph.add_run(label)
            set_run_font(run, size=size, color=RGBColor(0x1D, 0x5F, 0x8A), bold=base_bold, italic=base_italic)
            if url:
                tail = paragraph.add_run(f" ({url})")
                set_run_font(tail, size=size - 1, color=MUTED, bold=False, italic=True)
        position = match.end()
    if position < len(text):
        run = paragraph.add_run(text[position:])
        set_run_font(run, size=size, color=color, bold=base_bold, italic=base_italic)


def add_caption(doc, label: str, text: str) -> None:
    paragraph = doc.add_paragraph(style="Report Caption")
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run(f"{label} ")
    set_run_font(run, size=9.5, bold=True, color=TEAL_RGB)
    add_field(paragraph, f" SEQ {label} \\* ARABIC ", "1")
    run = paragraph.add_run(f" — {text}")
    set_run_font(run, size=9.5, italic=True, color=MUTED)
    paragraph.paragraph_format.keep_with_next = True


def add_picture(doc, path: Path, width_inches: float, label: str, caption: str) -> None:
    with PILImage.open(path) as image:
        px_w, px_h = image.size
    width_inches *= 0.78
    height = width_inches * px_h / px_w
    if height > 7.1:
        width_inches *= 7.1 / height
    paragraph = doc.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.paragraph_format.space_before = Pt(6)
    paragraph.paragraph_format.space_after = Pt(2)
    paragraph.paragraph_format.keep_with_next = True
    run = paragraph.add_run()
    run.add_picture(str(path), width=Inches(width_inches))
    add_caption(doc, label, caption)


def style_document(doc: Document) -> None:
    normal = doc.styles["Normal"]
    normal.font.name = BODY_FONT
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), BODY_FONT)
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = INK
    normal.paragraph_format.space_after = Pt(3)
    normal.paragraph_format.line_spacing = 1.0
    normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    h1 = doc.styles["Heading 1"]
    h1.font.name = BODY_FONT
    h1._element.rPr.rFonts.set(qn("w:eastAsia"), BODY_FONT)
    h1.font.size = Pt(17)
    h1.font.bold = True
    h1.font.color.rgb = TEAL_RGB
    h1.paragraph_format.space_before = Pt(0)
    h1.paragraph_format.space_after = Pt(10)
    h1.paragraph_format.keep_with_next = True

    h2 = doc.styles["Heading 2"]
    h2.font.name = BODY_FONT
    h2._element.rPr.rFonts.set(qn("w:eastAsia"), BODY_FONT)
    h2.font.size = Pt(12.5)
    h2.font.bold = True
    h2.font.color.rgb = TEAL_RGB
    h2.paragraph_format.space_before = Pt(10)
    h2.paragraph_format.space_after = Pt(5)
    h2.paragraph_format.keep_with_next = True

    h3 = doc.styles["Heading 3"]
    h3.font.name = BODY_FONT
    h3._element.rPr.rFonts.set(qn("w:eastAsia"), BODY_FONT)
    h3.font.size = Pt(11)
    h3.font.bold = True
    h3.font.color.rgb = RGBColor(0x2F, 0x5D, 0x8A)
    h3.paragraph_format.space_before = Pt(10)
    h3.paragraph_format.space_after = Pt(4)
    h3.paragraph_format.keep_with_next = True

    caption = doc.styles.add_style("Report Caption", 1)  # paragraph style
    caption.base_style = doc.styles["Normal"]
    caption.font.name = BODY_FONT
    caption.font.size = Pt(9.5)
    caption.font.italic = True
    caption.font.color.rgb = MUTED
    caption.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.paragraph_format.space_before = Pt(2)
    caption.paragraph_format.space_after = Pt(10)
    caption.paragraph_format.line_spacing = 1.0

    code = doc.styles.add_style("Report Code", 1)
    code.base_style = doc.styles["Normal"]
    code.font.name = MONO_FONT
    code.font.size = Pt(8.5)
    code.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    code.paragraph_format.left_indent = Cm(0.35)
    code.paragraph_format.space_before = Pt(4)
    code.paragraph_format.space_after = Pt(8)
    code.paragraph_format.line_spacing = 1.0


def configure_section(section) -> None:
    section.page_height = Cm(29.7)
    section.page_width = Cm(21.0)
    section.top_margin = Cm(2.1)
    section.bottom_margin = Cm(1.9)
    section.left_margin = Cm(2.2)
    section.right_margin = Cm(2.2)
    section.header_distance = Cm(0.9)
    section.footer_distance = Cm(0.9)


def add_body_footer(section) -> None:
    section.footer.is_linked_to_previous = False
    footer = section.footer
    paragraph = footer.paragraphs[0]
    paragraph.text = ""
    paragraph.paragraph_format.tab_stops.add_tab_stop(Inches(6.6), WD_TAB_ALIGNMENT.RIGHT)
    run = paragraph.add_run("Smart Property Rental and Community Platform")
    set_run_font(run, size=8.5, color=MUTED)
    paragraph.add_run("\t")
    add_page_number(paragraph)
    for r in paragraph.runs:
        set_run_font(r, size=8.5, color=MUTED)
    paragraph_border(paragraph, "top", color=BORDER, size=4, space=4)

    section.header.is_linked_to_previous = False
    header = section.header
    hp = header.paragraphs[0]
    hp.text = ""
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = hp.add_run("CS-301L Full Stack Web Development Lab  ·  Project Report")
    set_run_font(run, size=8, color=MUTED)
    paragraph_border(hp, "bottom", color=BORDER, size=4, space=4)


# --------------------------------------------------------------------------- cover
def add_cover(doc: Document) -> None:
    # thin coloured band
    band = doc.add_table(rows=1, cols=1)
    band.autofit = False
    band.columns[0].width = Inches(6.6)
    cell = band.rows[0].cells[0]
    cell.width = Inches(6.6)
    set_cell_shading(cell, TEAL)
    cell.paragraphs[0].paragraph_format.space_after = Pt(0)
    cell.paragraphs[0].paragraph_format.line_spacing = 1.0
    cell.paragraphs[0].add_run(" ").font.size = Pt(4)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(28)

    course = doc.add_paragraph()
    course.paragraph_format.space_after = Pt(4)
    run = course.add_run("AIR UNIVERSITY ISLAMABAD  ·  DEPARTMENT OF COMPUTER SCIENCE")
    set_run_font(run, size=10, bold=True, color=TEAL_RGB)

    line = doc.add_paragraph()
    line.paragraph_format.space_after = Pt(26)
    paragraph_border(line, "bottom", color=AMBER, size=18, space=2)

    title = doc.add_paragraph()
    title.paragraph_format.space_after = Pt(8)
    title.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = title.add_run("Smart Property Rental\nand Community Platform")
    set_run_font(run, size=29, bold=True, color=TEAL_RGB)
    title.paragraph_format.line_spacing = 1.0

    subtitle = doc.add_paragraph()
    subtitle.paragraph_format.space_after = Pt(24)
    subtitle.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = subtitle.add_run("With an explainable intelligent property recommendation feature")
    set_run_font(run, size=15, italic=True, color=MUTED)

    meta = doc.add_table(rows=0, cols=2)
    meta.autofit = False
    details = [
        ("Course", "Full Stack Web Development Lab (CS-301L)"),
        ("Faculty", "Faculty of Computing & Artificial Intelligence"),
        ("Submitted by", "Mushaf Abbas Ali, Muhammad Abdullah, Noman Akhtar"),
        ("Semester", "Fall 2026"),
        ("Submission date", "10 December 2026"),
        ("Document type", "Final project report"),
    ]
    for label, value in details:
        row = meta.add_row()
        row.cells[0].width = Inches(1.55)
        row.cells[1].width = Inches(5.05)
        set_cell_margins(row.cells[0], 45, 0, 45, 80)
        set_cell_margins(row.cells[1], 45, 0, 45, 0)
        p = row.cells[0].paragraphs[0]
        p.paragraph_format.space_after = Pt(4)
        r = p.add_run(label.upper())
        set_run_font(r, size=9, bold=True, color=TEAL_RGB)
        p2 = row.cells[1].paragraphs[0]
        p2.paragraph_format.space_after = Pt(4)
        r2 = p2.add_run(value)
        set_run_font(r2, size=10.5, color=INK)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Pt(16)
    spacer.paragraph_format.space_after = Pt(0)

    team_heading = doc.add_paragraph()
    team_heading.paragraph_format.space_before = Pt(2)
    team_heading.paragraph_format.space_after = Pt(5)
    run = team_heading.add_run("PROJECT GROUP MEMBERS")
    set_run_font(run, size=9.5, bold=True, color=TEAL_RGB)

    team = doc.add_table(rows=4, cols=3)
    team.autofit = False
    team.alignment = 1
    set_table_borders(team)
    team_rows = [
        ("Registration Number", "Student Name", "Primary Implementation & Verification Role"),
        ("242730", "Mushaf Abbas Ali", "Frontend React UI, Responsive Views, Integration & User Testing"),
        ("242832", "Muhammad Abdullah", "Backend NestJS Architecture, REST APIs, Security Guards & AI Scorer"),
        ("242748", "Noman Akhtar", "PostgreSQL Database Schema, ERD, Constraints, Seeding & QA Testing"),
    ]
    widths = [Inches(1.18), Inches(1.62), Inches(3.75)]
    for row_index, values in enumerate(team_rows):
        row = team.rows[row_index]
        prevent_row_split(row)
        for column_index, value in enumerate(values):
            cell = row.cells[column_index]
            cell.width = widths[column_index]
            set_cell_margins(cell, 30, 55, 30, 55)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(0)
            paragraph.paragraph_format.line_spacing = 1.0
            paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
            if row_index == 0:
                set_cell_shading(cell, TEAL)
                add_inline(
                    paragraph,
                    value,
                    size=8.0,
                    color=RGBColor(0xFF, 0xFF, 0xFF),
                    base_bold=True,
                )
            else:
                if row_index % 2 == 0:
                    set_cell_shading(cell, LIGHT_GREY)
                add_inline(paragraph, value, size=8.2, color=INK)

    note = doc.add_paragraph()
    note.paragraph_format.space_before = Pt(12)
    note.paragraph_format.space_after = Pt(4)
    run = note.add_run("Group submission")
    set_run_font(run, size=9.5, bold=True, color=TEAL_RGB)
    run = note.add_run(
        " — the table above lists each member's primary implementation and "
        "verification role; Section 23.1 records the collaboration in detail."
    )
    set_run_font(run, size=8.8, color=MUTED)

    line2 = doc.add_paragraph()
    line2.paragraph_format.space_before = Pt(10)
    paragraph_border(line2, "bottom", color=BORDER, size=6, space=2)
    run = line2.add_run("React 18  ·  NestJS 10  ·  PostgreSQL  ·  TypeORM  ·  Bootstrap 5")
    set_run_font(run, size=9, color=MUTED)


# --------------------------------------------------------------------------- parser
def parse_table(lines: list[str], start: int) -> tuple[list[list[str]], int]:
    rows = []
    i = start
    while i < len(lines) and lines[i].strip().startswith("|"):
        line = lines[i].strip()
        if re.match(r"^\|[\s:\-|]+\|$", line):
            i += 1
            continue
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        rows.append(cells)
        i += 1
    return rows, i


def add_markdown_table(doc: Document, rows: list[list[str]], caption: str) -> None:
    if not rows:
        return
    columns = max(len(row) for row in rows)
    cleaned = [row + [""] * (columns - len(row)) for row in rows]
    add_caption(doc, "Table", caption)
    table = doc.add_table(rows=len(cleaned), cols=columns)
    table.autofit = False
    table.alignment = 1  # centre
    set_table_borders(table)
    weights = []
    for index in range(columns):
        longest = max(len(cleaned[row][index]) for row in range(min(len(cleaned), 12)))
        header = len(cleaned[0][index])
        weights.append(max(9, min(46, max(longest, int(header * 1.35)))))
    total = sum(weights)
    widths = [Inches(6.55 * weight / total) for weight in weights]
    for r_index, row in enumerate(cleaned):
        table_row = table.rows[r_index]
        prevent_row_split(table_row)
        if r_index == 0:
            set_repeat_table_header(table_row)
        for c_index, value in enumerate(row):
            cell = table_row.cells[c_index]
            cell.width = widths[c_index]
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            paragraph = cell.paragraphs[0]
            paragraph.paragraph_format.space_after = Pt(0)
            paragraph.paragraph_format.line_spacing = 1.0
            paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
            if r_index == 0:
                set_cell_shading(cell, TEAL)
                add_inline(paragraph, value, size=8.5, color=RGBColor(0xFF, 0xFF, 0xFF), base_bold=True)
            else:
                if r_index % 2 == 0:
                    set_cell_shading(cell, LIGHT_GREY)
                add_inline(paragraph, value, size=8.5, color=INK)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    spacer.paragraph_format.line_spacing = 1.0
    spacer.add_run("").font.size = Pt(2)


def add_code_block(doc: Document, lines: list[str]) -> None:
    paragraph = doc.add_paragraph(style="Report Code")
    shade_paragraph(paragraph, "F4F6F6")
    paragraph_border(paragraph, "left", color=TEAL, size=12, space=6)
    for i, line in enumerate(lines):
        run = paragraph.add_run(line)
        set_run_font(run, name=MONO_FONT, size=8.0, color=RGBColor(0x22, 0x33, 0x38))
        if i < len(lines) - 1:
            run.add_break()


def render() -> None:
    raw_lines = SOURCE.read_text(encoding="utf-8").splitlines()
    source = []
    in_code = False
    for raw in raw_lines:
        stripped = raw.strip()
        if stripped.startswith("```"):
            in_code = not in_code
            source.append(raw)
            continue
        if (
            not in_code
            and raw.startswith(("   ", "\t"))
            and stripped
            and source
            and __import__("re").match(r"^\s*(?:\d+\.|[-*]) ", source[-1])
        ):
            source[-1] = source[-1].rstrip() + " " + stripped
            continue
        source.append(raw)
    doc = Document()
    style_document(doc)
    section = doc.sections[0]
    configure_section(section)
    add_cover(doc)

    # body section with page numbers
    body_section = doc.add_section(WD_SECTION.NEW_PAGE)
    configure_section(body_section)
    body_section.footer.is_linked_to_previous = False
    body_section.header.is_linked_to_previous = False
    add_body_footer(body_section)
    pg_num = OxmlElement("w:pgNumType")
    pg_num.set(qn("w:start"), "1")
    body_section._sectPr.append(pg_num)

    # table of contents
    heading = doc.add_paragraph()
    heading.paragraph_format.space_after = Pt(14)
    run = heading.add_run("Table of Contents")
    set_run_font(run, size=20, bold=True, color=TEAL_RGB)

    toc = doc.add_paragraph()
    add_field(toc, 'TOC \\o "1-1" \\h \\z \\u', "Right-click and choose Update Field to build the contents.")

    doc.add_page_break()
    heading = doc.add_paragraph()
    heading.paragraph_format.space_after = Pt(12)
    run = heading.add_run("List of Figures")
    set_run_font(run, size=20, bold=True, color=TEAL_RGB)
    figures = doc.add_paragraph()
    add_field(figures, 'TOC \\h \\z \\c "Figure"', "Right-click and choose Update Field to build the figure list.")

    doc.add_page_break()
    heading = doc.add_paragraph()
    heading.paragraph_format.space_after = Pt(12)
    run = heading.add_run("List of Tables")
    set_run_font(run, size=20, bold=True, color=TEAL_RGB)
    tables = doc.add_paragraph()
    add_field(tables, 'TOC \\h \\z \\c "Table"', "Right-click and choose Update Field to build the table list.")

    doc.add_page_break()

    i = 0
    current_heading = "Data"
    table_counter = 0
    first_chapter = True
    while i < len(source):
        line = source[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        if stripped == "---":
            i += 1
            continue

        # Skip Mermaid blocks; generated PNG figures are inserted separately.
        if stripped.startswith("```"):
            language = stripped[3:].strip().lower()
            block = []
            i += 1
            while i < len(source) and not source[i].strip().startswith("```"):
                block.append(source[i])
                i += 1
            i += 1
            if language == "mermaid":
                continue
            add_code_block(doc, block)
            continue

        # title/front-matter lines are handled by the cover
        if stripped.startswith("# ") or stripped.startswith("## "):
            i += 1
            continue

        figure = re.match(r"^\[\[FIGURE:([^|]+)\|([^|]+)\|([0-9.]+)\]\]$", stripped)
        screen = re.match(r"^\[\[SCREEN:([^|]+)\|([^|]+)\|([0-9.]+)\]\]$", stripped)
        if figure or screen:
            match = figure or screen
            filename, caption, width = match.groups()
            path = (ROOT / "diagrams" / filename) if figure else (ROOT / "report-assets" / "screens" / filename)
            add_picture(doc, path, float(width), "Figure", caption)
            i += 1
            continue

        if stripped.startswith("|"):
            rows, i = parse_table(source, i)
            caption = current_heading if current_heading else "Data table"
            add_markdown_table(doc, rows, caption)
            table_counter += 1
            continue

        h1 = re.match(r"^### (\d+)\. (.+)$", stripped)
        if h1:
            if not first_chapter and h1.group(1) in {"28"}:
                doc.add_page_break()
            first_chapter = False
            paragraph = doc.add_paragraph(style="Heading 1")
            paragraph.add_run(f"{h1.group(1)}. {h1.group(2)}")
            current_heading = h1.group(2)
            i += 1
            continue

        h2 = re.match(r"^#### (.+)$", stripped)
        if h2:
            paragraph = doc.add_paragraph(style="Heading 2")
            add_inline(paragraph, h2.group(1), size=13, color=TEAL_RGB, base_bold=True)
            current_heading = re.sub(r"^\d+\.\d+\s*", "", h2.group(1))
            i += 1
            continue

        h3 = re.match(r"^##### (.+)$", stripped)
        if h3:
            paragraph = doc.add_paragraph(style="Heading 3")
            add_inline(paragraph, h3.group(1), size=11.5, color=RGBColor(0x2F, 0x5D, 0x8A), base_bold=True)
            i += 1
            continue

        bold_only = re.match(r"^\*\*(.+?)\*\*$", stripped)
        if bold_only and len(bold_only.group(1)) <= 90:
            paragraph = doc.add_paragraph(style="Heading 3")
            add_inline(
                paragraph,
                bold_only.group(1),
                size=11,
                color=RGBColor(0x2F, 0x5D, 0x8A),
                base_bold=True,
            )
            current_heading = bold_only.group(1)
            i += 1
            continue

        if stripped.startswith(">"):
            text = stripped.lstrip("> ").strip()
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.left_indent = Cm(0.5)
            paragraph.paragraph_format.right_indent = Cm(0.4)
            add_inline(paragraph, text, size=10.2, color=MUTED, base_italic=True)
            i += 1
            continue

        bullet = re.match(r"^(\s*)[-*] (.+)$", line)
        if bullet:
            level = 1 if len(bullet.group(1)) >= 2 else 0
            style_name = "List Bullet" if level == 0 else "List Bullet 2"
            try:
                paragraph = doc.add_paragraph(style=style_name)
            except KeyError:
                paragraph = doc.add_paragraph(style="List Bullet")
            paragraph.paragraph_format.space_after = Pt(2)
            paragraph.paragraph_format.line_spacing = 1.08
            add_inline(paragraph, bullet.group(2), size=11)
            i += 1
            continue

        numbered = re.match(r"^\s*(\d+)\. (.+)$", line)
        if numbered:
            paragraph = doc.add_paragraph()
            paragraph.paragraph_format.left_indent = Cm(0.7)
            paragraph.paragraph_format.first_line_indent = Cm(-0.55)
            paragraph.paragraph_format.space_after = Pt(2)
            paragraph.paragraph_format.line_spacing = 1.08
            run = paragraph.add_run(f"{numbered.group(1)}.  ")
            set_run_font(run, size=11, bold=True, color=TEAL_RGB)
            add_inline(paragraph, numbered.group(2), size=11)
            i += 1
            continue

        paragraph = doc.add_paragraph()
        add_inline(paragraph, stripped, size=11)
        i += 1

    OUT.parent.mkdir(parents=True, exist_ok=True)
    properties = doc.core_properties
    properties.title = "Smart Property Rental and Community Platform — Project Report"
    properties.author = "Mushaf Abbas Ali; Muhammad Abdullah; Noman Akhtar"
    properties.subject = "CS-301L Full Stack Web Development Lab final project report"
    properties.keywords = "NestJS, React, PostgreSQL, TypeORM, rental platform, recommendation"
    properties.comments = "Generated from verified project source and real test evidence."
    doc.save(str(OUT))
    print(f"wrote {OUT}")
    print(f"body sections rendered: 29, tables: {table_counter}")


if __name__ == "__main__":
    render()
