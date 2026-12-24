#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build_docx.py - Chuyển Markdown (quy ước ở design.md) sang .docx theo mẫu
"Hướng dẫn trình bày ĐATN/KLTN - Đại học Thủy lợi".

Dùng:
    python skills/skill-word/scripts/build_docx.py \
        --meta  src/meta.json \
        --src   src/chapters \
        --refs  src/references.json \
        --front src/front \
        --assets assets \
        --out   output/bai-nghien-cuu.docx

Yêu cầu: python-docx>=1.1, lxml, pandoc (chỉ khi có phương trình).
"""
import argparse
import copy
import json
import re
import subprocess
import tempfile
import zipfile
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Cm, Pt, RGBColor
from lxml import etree

# ----------------------------------------------------------------------------
# 1. THÔNG SỐ THEO MẪU (đổi ở đây là đổi toàn bộ tài liệu)
# ----------------------------------------------------------------------------
FONT = "Times New Roman"
PAGE_W, PAGE_H = 21.0, 29.7                       # A4 (cm)
MARGIN = dict(top=2.5, bottom=2.5, left=3.0, right=2.0)
FOOTER_DIST = 0.5                                 # cm, "Footer from bottom"
TEXT_W = PAGE_W - MARGIN["left"] - MARGIN["right"]  # 16 cm

# (tên style, cỡ, đậm, nghiêng, hoa, căn lề, before, after, line)
HEADING_SPEC = {
    "Heading 1": (14, True, False, True, "left", 24, 24, 1.0),
    "Heading 2": (13, True, False, False, "left", 6, 12, 1.0),
    "Heading 3": (13, True, True, False, "left", 6, 12, 1.0),
    "Heading 4": (13, False, True, False, "left", 6, 12, 1.0),
}
ALIGN = {
    "left": WD_ALIGN_PARAGRAPH.LEFT,
    "center": WD_ALIGN_PARAGRAPH.CENTER,
    "right": WD_ALIGN_PARAGRAPH.RIGHT,
    "justify": WD_ALIGN_PARAGRAPH.JUSTIFY,
}
NUM_HEADING, NUM_BULLET, NUM_ORDERED = 90, 91, 92   # abstractNumId / numId gốc


# ----------------------------------------------------------------------------
# 2. TIỆN ÍCH XML
# ----------------------------------------------------------------------------
def set_fonts(rpr_owner, name=FONT):
    """Ép font cho ascii/hAnsi/eastAsia/cs và bỏ theme font."""
    rpr = rpr_owner.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts")
        rpr.insert(0, rf)
    for a in ("ascii", "hAnsi", "eastAsia", "cs"):
        rf.set(qn("w:" + a), name)
    for a in ("asciiTheme", "hAnsiTheme", "eastAsiaTheme", "cstheme"):
        rf.attrib.pop(qn("w:" + a), None)


def black(style):
    style.font.color.rgb = RGBColor(0, 0, 0)
    c = style.element.rPr.find(qn("w:color"))
    if c is not None:
        for a in ("themeColor", "themeShade", "themeTint"):
            c.attrib.pop(qn("w:" + a), None)


def get_style(doc, name, base="Normal"):
    try:
        st = doc.styles[name]
    except KeyError:
        st = doc.styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
        if base:
            st.base_style = doc.styles[base]
    return st


def fmt_style(st, size, bold=False, italic=False, caps=False, align="left",
              before=0, after=0, line=1.0, keep_next=False, page_break=False):
    f = st.font
    f.name, f.size = FONT, Pt(size)
    f.bold, f.italic, f.all_caps = bold, italic, caps
    set_fonts(st.element)
    black(st)
    p = st.paragraph_format
    p.alignment = ALIGN[align]
    p.space_before, p.space_after = Pt(before), Pt(after)
    p.line_spacing = line
    p.first_line_indent = Cm(0)
    p.left_indent = Cm(0)
    p.keep_with_next = keep_next
    p.page_break_before = page_break
    p.widow_control = True


def add_field(par, instr, result="", italic=None):
    """Chèn field phức (begin/instr/separate/result/end) vào đoạn."""
    def run_with(child):
        r = par.add_run()
        if italic is not None:
            r.italic = italic
        r._r.append(child)
        return r

    fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), "begin")
    run_with(fc)
    it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve")
    it.text = f" {instr} "
    run_with(it)
    fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), "separate")
    run_with(fc)
    r = par.add_run(result)
    if italic is not None:
        r.italic = italic
    fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), "end")
    run_with(fc)


# ----------------------------------------------------------------------------
# 3. STYLE + ĐÁNH SỐ NHIỀU CẤP
# ----------------------------------------------------------------------------
def setup_numbering(doc):
    numbering = doc.part.numbering_part.element
    W = nsdecls("w")
    heading_lvls = [
        ("CHƯƠNG %1", "Heading1"), ("%1.%2", "Heading2"),
        ("%1.%2.%3", "Heading3"), ("%1.%2.%3.%4", "Heading4"),
    ]
    lvls = ""
    for i, (txt, sty) in enumerate(heading_lvls):
        lvls += (f'<w:lvl w:ilvl="{i}"><w:start w:val="1"/><w:numFmt w:val="decimal"/>'
                 f'<w:pStyle w:val="{sty}"/><w:suff w:val="space"/>'
                 f'<w:lvlText w:val="{txt}"/><w:lvlJc w:val="left"/>'
                 f'<w:pPr><w:ind w:left="0" w:firstLine="0"/></w:pPr></w:lvl>')
    absn = [
        f'<w:abstractNum {W} w:abstractNumId="{NUM_HEADING}"><w:multiLevelType w:val="multilevel"/>{lvls}</w:abstractNum>',
        (f'<w:abstractNum {W} w:abstractNumId="{NUM_BULLET}"><w:multiLevelType w:val="hybridMultilevel"/>'
         f'<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/>'
         f'<w:lvlJc w:val="left"/><w:pPr><w:ind w:left="567" w:hanging="283"/></w:pPr>'
         f'<w:rPr><w:rFonts w:ascii="{FONT}" w:hAnsi="{FONT}" w:cs="{FONT}"/></w:rPr></w:lvl></w:abstractNum>'),
        (f'<w:abstractNum {W} w:abstractNumId="{NUM_ORDERED}"><w:multiLevelType w:val="hybridMultilevel"/>'
         f'<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/>'
         f'<w:lvlJc w:val="left"/><w:pPr><w:ind w:left="567" w:hanging="340"/></w:pPr></w:lvl></w:abstractNum>'),
    ]
    first_num = numbering.find(qn("w:num"))
    for x in absn:
        el = parse_xml(x)
        if first_num is not None:
            first_num.addprevious(el)
        else:
            numbering.append(el)
    for nid in (NUM_HEADING, NUM_BULLET):
        numbering.append(parse_xml(
            f'<w:num {W} w:numId="{nid}"><w:abstractNumId w:val="{nid}"/></w:num>'))
    # numId 92 sẽ được tạo riêng cho từng danh sách số (restart)


def new_ordered_num(doc):
    numbering = doc.part.numbering_part.element
    ids = [int(n.get(qn("w:numId"))) for n in numbering.findall(qn("w:num"))]
    nid = max(ids + [100]) + 1
    numbering.append(parse_xml(
        f'<w:num {nsdecls("w")} w:numId="{nid}"><w:abstractNumId w:val="{NUM_ORDERED}"/>'
        f'<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>'))
    return nid


def style_numpr(st, num_id, ilvl=None):
    ppr = st.element.get_or_add_pPr()
    old = ppr.find(qn("w:numPr"))
    if old is not None:
        ppr.remove(old)
    numpr = OxmlElement("w:numPr")
    if ilvl is not None:
        il = OxmlElement("w:ilvl"); il.set(qn("w:val"), str(ilvl)); numpr.append(il)
    ni = OxmlElement("w:numId"); ni.set(qn("w:val"), str(num_id)); numpr.append(ni)
    # numPr phải đứng sau keepNext/keepLines/pageBreakBefore và trước spacing
    anchor = None
    for tag in ("w:spacing", "w:ind", "w:jc", "w:outlineLvl"):
        anchor = ppr.find(qn(tag))
        if anchor is not None:
            break
    if anchor is not None:
        anchor.addprevious(numpr)
    else:
        ppr.append(numpr)


def setup_styles(doc):
    st = doc.styles
    # Normal (danh mục, mục lục...): 13, 1.15, 6/6, trái
    normal = st["Normal"]
    fmt_style(normal, 13, align="left", before=6, after=6, line=1.15)

    for name, (size, b, i, caps, al, bf, af, ln) in HEADING_SPEC.items():
        fmt_style(st[name], size, b, i, caps, al, bf, af, ln,
                  keep_next=True, page_break=(name == "Heading 1"))
    for lvl, name in enumerate(HEADING_SPEC):
        style_numpr(st[name], NUM_HEADING, lvl)

    # Heading 1N: chương không đánh số (Danh mục, Tài liệu tham khảo, Phụ lục) - căn giữa, có vào mục lục
    h1n = get_style(doc, "Heading 1N", base="Heading 1")
    fmt_style(h1n, 14, True, False, True, "center", 24, 24, 1.0, keep_next=True, page_break=True)
    ppr = h1n.element.get_or_add_pPr()
    for n in ppr.findall(qn("w:numPr")):
        ppr.remove(n)
    numpr = OxmlElement("w:numPr")
    ni = OxmlElement("w:numId"); ni.set(qn("w:val"), "0"); numpr.append(ni)
    anchor = ppr.find(qn("w:spacing"))
    anchor.addprevious(numpr)

    # Front Title: tiêu đề trang đầu (Lời cam đoan, Lời cảm ơn, Mục lục) - không vào mục lục
    ft = get_style(doc, "Front Title", base="Normal")
    fmt_style(ft, 14, True, False, True, "center", 24, 24, 1.0, keep_next=True, page_break=True)

    # Content: 13, 1.5, 10/0, đều hai bên, không thụt đầu
    ct = get_style(doc, "Content", base="Normal")
    fmt_style(ct, 13, align="justify", before=10, after=0, line=1.5)

    # Caption: 12, nghiêng, giữa, 6/6, single
    cap = get_style(doc, "Caption", base="Normal")
    fmt_style(cap, 12, italic=True, align="center", before=6, after=6, line=1.0)

    # Bullet: 13, 0/0, 1.5, trái
    bl = get_style(doc, "Bullet", base="Normal")
    fmt_style(bl, 13, align="left", before=0, after=0, line=1.5)
    style_numpr(bl, NUM_BULLET, 0)
    bl.paragraph_format.left_indent = Cm(1.0)
    bl.paragraph_format.first_line_indent = Cm(-0.5)

    # Danh sách số
    nl = get_style(doc, "Numbered", base="Normal")
    fmt_style(nl, 13, align="left", before=0, after=0, line=1.5)
    nl.paragraph_format.left_indent = Cm(1.0)
    nl.paragraph_format.first_line_indent = Cm(-0.6)

    # Chữ trong bảng: 12 (trong khoảng 10-13 cho phép)
    tt = get_style(doc, "Table Text", base="Normal")
    fmt_style(tt, 12, align="left", before=2, after=2, line=1.0)

    # Mã nguồn: Courier New 10 (tối thiểu cho phép), đơn dòng, không tô nền
    code = get_style(doc, "Code Block", base="Normal")
    fmt_style(code, 10, align="left", before=0, after=0, line=1.0)
    code.font.name = "Courier New"
    set_fonts(code.element, "Courier New")

    # Tài liệu tham khảo (IEEE): [n] + thụt treo
    ref = get_style(doc, "Reference", base="Normal")
    fmt_style(ref, 13, align="justify", before=0, after=6, line=1.15)
    ref.paragraph_format.left_indent = Cm(1.0)
    ref.paragraph_format.first_line_indent = Cm(-1.0)

    # Mục lục + danh mục hình/bảng
    for name in ("toc 1", "toc 2", "toc 3", "table of figures"):
        s = get_style(doc, name, base="Normal")
        fmt_style(s, 13, align="left", before=6, after=6, line=1.15)
    doc.styles["toc 2"].paragraph_format.left_indent = Cm(0.5)
    doc.styles["toc 3"].paragraph_format.left_indent = Cm(1.0)

    # Chân trang
    foot = st["Footer"]
    fmt_style(foot, 12, align="center", before=0, after=0, line=1.0)


# ----------------------------------------------------------------------------
# 4. TRANG, SECTION, SỐ TRANG
# ----------------------------------------------------------------------------
def apply_page(sec):
    sec.page_width, sec.page_height = Cm(PAGE_W), Cm(PAGE_H)
    sec.top_margin, sec.bottom_margin = Cm(MARGIN["top"]), Cm(MARGIN["bottom"])
    sec.left_margin, sec.right_margin = Cm(MARGIN["left"]), Cm(MARGIN["right"])
    sec.footer_distance = Cm(FOOTER_DIST)
    sec.header_distance = Cm(1.25)


def set_page_numbering(sec, fmt, start=1):
    sp = sec._sectPr
    for old in sp.findall(qn("w:pgNumType")):
        sp.remove(old)
    pg = OxmlElement("w:pgNumType")
    pg.set(qn("w:fmt"), fmt)       # lowerRoman | decimal
    pg.set(qn("w:start"), str(start))
    cols = sp.find(qn("w:cols"))
    if cols is not None:
        cols.addprevious(pg)
    else:
        sp.append(pg)


def add_page_number_footer(sec):
    sec.footer.is_linked_to_previous = False
    p = sec.footer.paragraphs[0]
    p.style = "Footer"
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_field(p, "PAGE", "1")


def enable_update_fields(doc):
    """Bắt Word hỏi cập nhật field (mục lục, SEQ) khi mở file; đặt đúng thứ tự phần tử."""
    settings = doc.settings.element
    z = settings.find(qn("w:zoom"))
    if z is not None and z.get(qn("w:percent")) is None:
        z.set(qn("w:percent"), "100")
    uf = OxmlElement("w:updateFields")
    uf.set(qn("w:val"), "true")
    for tag in ("w:hdrShapeDefaults", "w:footnotePr", "w:endnotePr", "w:compat",
                "w:docVars", "w:rsids", "m:mathPr", "w:themeFontLang",
                "w:clrSchemeMapping", "w:decimalSymbol", "w:listSeparator"):
        pre, name = tag.split(":")
        ns = qn(tag) if pre == "w" else "{http://schemas.openxmlformats.org/officeDocument/2006/math}" + name
        anchor = settings.find(ns)
        if anchor is not None:
            anchor.addprevious(uf)
            return
    settings.append(uf)


# ----------------------------------------------------------------------------
# 5. PARSE MARKDOWN → BLOCK
# ----------------------------------------------------------------------------
RE_ATTR = re.compile(r"\s*\{([^}]*)\}\s*$")


def parse_attr(s):
    m = RE_ATTR.search(s)
    attrs = {}
    if m:
        for tok in m.group(1).split():
            if tok.startswith("#"):
                attrs["id"] = tok[1:].split(":", 1)[-1]   # {#fig:abc} -> abc
            elif "=" in tok:
                k, v = tok.split("=", 1)
                attrs[k] = v
        s = s[:m.start()]
    return s.strip(), attrs


def parse_md(text):
    blocks, lines, i = [], text.splitlines(), 0
    para = []

    def flush():
        if para:
            blocks.append({"t": "para", "text": " ".join(x.strip() for x in para)})
            para.clear()

    while i < len(lines):
        ln = lines[i]
        s = ln.strip()
        if not s:
            flush(); i += 1; continue
        if s.startswith("```"):
            flush(); i += 1; buf = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                buf.append(lines[i]); i += 1
            blocks.append({"t": "code", "text": "\n".join(buf)}); i += 1; continue
        m = re.match(r"^(#{1,4})(\*?)\s+(.*)$", s)
        if m:
            flush()
            blocks.append({"t": "h", "level": len(m.group(1)),
                           "numbered": m.group(2) != "*", "text": m.group(3).strip()})
            i += 1; continue
        if s.startswith("!["):
            flush()
            mm = re.match(r"^!\[(.*?)\]\((.*?)\)(.*)$", s)
            _, attrs = parse_attr(mm.group(3))
            blocks.append({"t": "fig", "caption": mm.group(1), "path": mm.group(2), **attrs})
            i += 1; continue
        if s.startswith("Table:"):
            flush()
            cap, attrs = parse_attr(s[6:])
            i += 1; rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                row = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{2,}:?", c) for c in row):
                    rows.append(row)
                i += 1
            blocks.append({"t": "tbl", "caption": cap, "rows": rows, **attrs}); continue
        if s.startswith("$$"):
            flush()
            inner = s[2:]
            if "$$" in inner:                      # một dòng: $$ ... $$ {#eq:id}
                latex, rest = inner.split("$$", 1)
                _, attrs = parse_attr(rest)
                i += 1
            else:                                  # nhiều dòng
                i += 1; buf = []
                while i < len(lines) and "$$" not in lines[i]:
                    buf.append(lines[i]); i += 1
                latex = "\n".join(buf)
                _, attrs = parse_attr(lines[i].replace("$$", "")); i += 1
            blocks.append({"t": "eq", "latex": latex.strip(), **attrs}); continue
        if re.match(r"^[-*]\s+", s):
            flush(); items = []
            while i < len(lines) and re.match(r"^\s*[-*]\s+", lines[i]):
                items.append(re.sub(r"^\s*[-*]\s+", "", lines[i]).strip()); i += 1
            blocks.append({"t": "ul", "items": items}); continue
        if re.match(r"^\d+[.)]\s+", s):
            flush(); items = []
            while i < len(lines) and re.match(r"^\s*\d+[.)]\s+", lines[i]):
                items.append(re.sub(r"^\s*\d+[.)]\s+", "", lines[i]).strip()); i += 1
            blocks.append({"t": "ol", "items": items}); continue
        para.append(ln); i += 1
    flush()
    return blocks


# ----------------------------------------------------------------------------
# 6. ĐÁNH SỐ HÌNH/BẢNG/PHƯƠNG TRÌNH + TRÍCH DẪN
# ----------------------------------------------------------------------------
RE_CITE = re.compile(r"\[(@[\w:.\-]+(?:\s*;\s*@[\w:.\-]+)*)\]")
RE_XREF = re.compile(r"@(fig|tbl|eq):([\w\-]+)")


def block_texts(b):
    t = b["t"]
    if t in ("para", "h"):
        yield b["text"]
    elif t in ("ul", "ol"):
        yield from b["items"]
    elif t in ("fig", "tbl"):
        yield b["caption"]
        if t == "tbl":
            for r in b["rows"]:
                yield from r


class Numbering:
    def __init__(self, blocks, refs):
        self.labels, self.cite_order, self.refs = {}, [], refs
        ch, counters = 0, {"fig": 0, "tbl": 0, "eq": 0}
        for b in blocks:
            if b["t"] == "h" and b["level"] == 1 and b["numbered"]:
                ch += 1
                counters = {k: 0 for k in counters}
            if b["t"] in ("fig", "tbl", "eq"):
                counters[b["t"]] += 1
                b["chapter"], b["n"] = ch, counters[b["t"]]
                if b.get("id"):
                    self.labels[f'{b["t"]}:{b["id"]}'] = (ch, counters[b["t"]])
        for b in blocks:
            for txt in block_texts(b):
                for m in RE_CITE.finditer(txt):
                    for key in re.findall(r"@([\w:.\-]+)", m.group(1)):
                        if key not in self.cite_order:
                            self.cite_order.append(key)
        missing = [k for k in self.cite_order if k not in refs]
        if missing:
            raise SystemExit(f"Thiếu nguồn trong references.json: {missing}")

    def resolve(self, text):
        def cite(m):
            keys = re.findall(r"@([\w:.\-]+)", m.group(1))
            return ", ".join(f"[{self.cite_order.index(k) + 1}]" for k in keys)

        def xref(m):
            kind, key = m.group(1), m.group(2)
            if f"{kind}:{key}" not in self.labels:
                raise SystemExit(f"Tham chiếu chéo không tồn tại: @{kind}:{key}")
            ch, n = self.labels[f"{kind}:{key}"]
            return f"({ch}-{n})" if kind == "eq" else f"{ch}.{n}"

        return RE_XREF.sub(xref, RE_CITE.sub(cite, text))


# ----------------------------------------------------------------------------
# 7. GHI NỘI DUNG VÀO DOCX
# ----------------------------------------------------------------------------
RE_INLINE = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)")


def add_inline(par, text, base_italic=None):
    for tok in RE_INLINE.split(text):
        if not tok:
            continue
        if tok.startswith("**"):
            r = par.add_run(tok[2:-2]); r.bold = True
        elif tok.startswith("`"):
            r = par.add_run(tok[1:-1])
            set_fonts(r._r, "Courier New")
            r.font.size = Pt(11)
        elif tok.startswith("*"):
            r = par.add_run(tok[1:-1]); r.italic = True
        else:
            r = par.add_run(tok)
        if base_italic and not tok.startswith("*"):
            r.italic = True


class Builder:
    def __init__(self, meta, refs, assets, front_dir):
        self.meta, self.refs, self.assets, self.front = meta, refs, Path(assets), Path(front_dir)
        self.doc = Document()
        setup_numbering(self.doc)
        setup_styles(self.doc)
        apply_page(self.doc.sections[0])
        enable_update_fields(self.doc)
        cp = self.doc.core_properties
        cp.title, cp.author = meta.get("title", ""), ", ".join(meta.get("authors", []))
        self.num = None

    # ---- đoạn văn -----------------------------------------------------------
    def para(self, text, style="Content", align=None, bold=False, size=None,
             before=None, after=None, italic=False, resolve=True):
        p = self.doc.add_paragraph(style=style)
        if align:
            p.alignment = ALIGN[align]
        if before is not None:
            p.paragraph_format.space_before = Pt(before)
        if after is not None:
            p.paragraph_format.space_after = Pt(after)
        if resolve and self.num:
            text = self.num.resolve(text)
        if bold or size or italic:
            r = p.add_run(text); r.bold = bold or None; r.italic = italic or None
            if size:
                r.font.size = Pt(size)
        else:
            add_inline(p, text)
        return p

    def page_break(self):
        self.doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    # ---- trang bìa (đúng mẫu Hướng dẫn trình bày ĐH Thủy lợi) ---------------
    def cover(self, sub=False):
        m = self.meta
        # Dòng 1: Tên hai Bộ chủ quản căn đều hai bên trên bề rộng 16 cm
        hdr = self.doc.add_paragraph()
        hdr.alignment = WD_ALIGN_PARAGRAPH.LEFT
        hdr.paragraph_format.space_before = Pt(0)
        hdr.paragraph_format.space_after = Pt(2)
        hdr.paragraph_format.line_spacing = 1.0
        hdr.paragraph_format.tab_stops.add_tab_stop(Cm(TEXT_W), WD_TAB_ALIGNMENT.RIGHT)
        r = hdr.add_run(f'{m["ministry_left"].upper()}\t{m["ministry_right"].upper()}')
        r.bold = True; r.font.size = Pt(14)

        # Dòng 2: Tên trường
        self.para(m["university"].upper(), "Normal", "center", True, 14, 2, 0, resolve=False)

        logo = self.assets / m.get("logo", "logo_dhtl.png")
        if not sub:
            # --- BÌA CHÍNH ---
            if logo.exists():
                p = self.doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.paragraph_format.space_before = Pt(30)
                p.paragraph_format.space_after = Pt(0)
                p.add_run().add_picture(str(logo), width=Cm(6.0))
            for a in m["authors"]:
                self.para(a.upper(), "Normal", "center", False, 14,
                          48 if a == m["authors"][0] else 4, 0, resolve=False)
            p_t = self.para(m["title"].upper(), "Normal", "center", True, 16, 66, 0, resolve=False)
            p_t.paragraph_format.line_spacing = 1.25
            self.para(m["doc_type"].upper(), "Normal", "center", False, 14, 114, 0, resolve=False)
            if m.get("course"):
                self.para(m["course"], "Normal", "center", False, 14, 6, 0, resolve=False)
            self.para(f'{m["city"].upper()}, NĂM {m["year"]}', "Normal", "center", False, 14, 126, 0, resolve=False)
        else:
            # --- BÌA PHỤ ---
            for a in m["authors"]:
                self.para(a.upper(), "Normal", "center", False, 14,
                          84 if a == m["authors"][0] else 4, 0, resolve=False)
            p_t = self.para(m["title"].upper(), "Normal", "center", True, 16, 78, 0, resolve=False)
            p_t.paragraph_format.line_spacing = 1.25
            self.para(f'Ngành: {m.get("major", "")}', "Normal", "center", False, 13, 84, 0, resolve=False)
            if m.get("major_code"):
                self.para(f'Mã số: {m["major_code"]}', "Normal", "center", False, 13, 4, 0, resolve=False)
            self.para(f'NGƯỜI HƯỚNG DẪN: {m.get("supervisor", "")}', "Normal", "center", False, 14, 108, 0, resolve=False)
            if m.get("course"):
                self.para(m["course"], "Normal", "center", False, 13, 12, 0, resolve=False)
            self.para(f'{m["city"].upper()}, NĂM {m["year"]}', "Normal", "center", False, 14, 150, 0, resolve=False)

    # ---- trang đầu: cam đoan / cảm ơn / mục lục -----------------------------
    def front_text_page(self, title, md_name, default=None):
        self.para(title, "Front Title", resolve=False)
        f = self.front / md_name
        body = f.read_text(encoding="utf-8") if f.exists() else (default or "")
        for b in parse_md(body):
            if b["t"] == "para":
                self.para(b["text"], "Content", resolve=False)

    def declaration(self):
        m = self.meta
        default = ("Tôi xin cam đoan đây là bài nghiên cứu do bản thân tôi tự thực hiện. Các nội dung "
                   "trình bày trong bài là trung thực, không sao chép từ bất kỳ nguồn nào dưới bất kỳ "
                   "hình thức nào. Mọi tài liệu, số liệu và hình ảnh tham khảo đều đã được trích dẫn "
                   "và ghi nguồn đầy đủ theo đúng quy định.")
        self.front_text_page("LỜI CAM ĐOAN", "loi-cam-doan.md", default)
        self.para("Người thực hiện", "Normal", "right", True, 13, 18, 0, resolve=False)
        self.para("Chữ ký", "Normal", "right", False, 13, 0, 0, italic=True, resolve=False)
        for a in m["authors"]:
            self.para(a, "Normal", "right", True, 13, 36, 0, resolve=False)

    def render_toc_field(self, entries, instr, page_map, fallback_msg):
        """Ghi bảng Mục lục / Danh mục chuẩn có dấu chấm dẫn & số trang thật,
        đồng thời bọc trong trường TOC chuẩn của Word để F9 vẫn cập nhật được."""
        if not entries:
            p = self.doc.add_paragraph(style="Normal")
            add_field(p, instr, fallback_msg)
            return
        indents = {1: 0.0, 2: 0.75, 3: 1.5}
        for idx, (lvl, label, key) in enumerate(entries):
            p = self.doc.add_paragraph(style="Normal")
            pf = p.paragraph_format
            pf.space_before = Pt(3)
            pf.space_after = Pt(3)
            pf.line_spacing = 1.15
            pf.left_indent = Cm(indents.get(lvl, 0.0))
            pf.tab_stops.add_tab_stop(Cm(TEXT_W), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)

            if idx == 0:
                r_b = p.add_run(); fc_b = OxmlElement("w:fldChar"); fc_b.set(qn("w:fldCharType"), "begin"); r_b._r.append(fc_b)
                r_i = p.add_run(); it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = f" {instr} "; r_i._r.append(it)
                r_s = p.add_run(); fc_s = OxmlElement("w:fldChar"); fc_s.set(qn("w:fldCharType"), "separate"); r_s._r.append(fc_s)

            pg = str(page_map.get(key, "0"))
            r_txt = p.add_run(f"{label}\t{pg}")
            r_txt.font.size = Pt(13)

            if idx == len(entries) - 1:
                r_e = p.add_run(); fc_e = OxmlElement("w:fldChar"); fc_e.set(qn("w:fldCharType"), "end"); r_e._r.append(fc_e)

    def toc_page(self, toc_entries=None, page_map=None):
        self.para("MỤC LỤC", "Front Title", resolve=False)
        self.render_toc_field(
            toc_entries or [],
            r'TOC \o "1-3" \h \z \t "Heading 1N,1"',
            page_map or {},
            "Nhấn chuột phải → Update Field (hoặc F9) để cập nhật mục lục."
        )

    def list_pages(self, fig_entries=None, tbl_entries=None, page_map=None):
        self.para("DANH MỤC CÁC HÌNH ẢNH", "Heading 1N", resolve=False)
        self.render_toc_field(
            fig_entries or [],
            r'TOC \h \z \c "Hình"',
            page_map or {},
            "Nhấn F9 để cập nhật danh mục hình ảnh."
        )
        self.para("DANH MỤC BẢNG BIỂU", "Heading 1N", resolve=False)
        self.render_toc_field(
            tbl_entries or [],
            r'TOC \h \z \c "Bảng"',
            page_map or {},
            "Nhấn F9 để cập nhật danh mục bảng biểu."
        )
        abbr = self.meta.get("abbreviations", {})
        if abbr:
            self.para("DANH MỤC CÁC TỪ VIẾT TẮT VÀ GIẢI THÍCH CÁC THUẬT NGỮ", "Heading 1N", resolve=False)
            self.para("(Xếp theo thứ tự A, B, C…)", "Normal", resolve=False)
            for k in sorted(abbr, key=lambda s: s.lower()):
                p = self.doc.add_paragraph(style="Normal")
                p.paragraph_format.tab_stops.add_tab_stop(Cm(3.0))
                p.paragraph_format.left_indent = Cm(3.0)
                p.paragraph_format.first_line_indent = Cm(-3.0)
                p.add_run(k).bold = True
                p.add_run("\t" + abbr[k])

    # ---- thân bài ------------------------------------------------------------
    def caption(self, label, b, above):
        p = self.doc.add_paragraph(style="Caption")
        p.paragraph_format.keep_with_next = above
        p.add_run(f"{label} {b['chapter']}.")
        add_field(p, f'SEQ {label} \\* ARABIC \\r {b["n"]}', str(b["n"]))
        add_inline(p, " " + self.num.resolve(b["caption"]))
        return p

    def figure(self, b):
        path = Path(b["path"])
        if not path.is_absolute():
            cand = (getattr(self, "src_dir", Path.cwd()) / path).resolve()
            path = cand if cand.exists() else (self.assets.parent / path).resolve()
        p = self.doc.add_paragraph(style="Normal")
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.keep_with_next = True
        p.paragraph_format.space_before = Pt(10)
        w = min(float(b.get("width", 14)), TEXT_W - 0.5)
        p.add_run().add_picture(str(path), width=Cm(w))
        self.caption("Hình", b, above=False)

    def table(self, b):
        self.caption("Bảng", b, above=True)
        rows = b["rows"]
        ncol = max(len(r) for r in rows)
        t = self.doc.add_table(rows=len(rows), cols=ncol)
        t.style = "Table Grid"
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        for ri, row in enumerate(rows):
            tr = t.rows[ri]._tr
            trpr = tr.get_or_add_trPr()
            cs = OxmlElement("w:cantSplit"); trpr.append(cs)
            if ri == 0:
                th = OxmlElement("w:tblHeader"); trpr.append(th)
            for ci in range(ncol):
                cell = t.cell(ri, ci)
                par = cell.paragraphs[0]
                par.style = "Table Text"
                txt = self.num.resolve(row[ci]) if ci < len(row) else ""
                if ri == 0:
                    par.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    r = par.add_run(re.sub(r"\*\*", "", txt)); r.bold = True
                else:
                    add_inline(par, txt)
        self.doc.add_paragraph(style="Normal").paragraph_format.space_after = Pt(0)

    def code(self, b):
        for ln in b["text"].splitlines() or [""]:
            p = self.doc.add_paragraph(style="Code Block")
            p.add_run(ln if ln else " ")
        self.doc.add_paragraph(style="Normal").paragraph_format.space_after = Pt(0)

    def equation(self, b):
        with tempfile.TemporaryDirectory() as d:
            md, out = Path(d, "e.md"), Path(d, "e.docx")
            md.write_text(f"$${b['latex']}$$\n", encoding="utf-8")
            subprocess.run(["pandoc", str(md), "-o", str(out)], check=True)
            xml = zipfile.ZipFile(out).read("word/document.xml")
        root = etree.fromstring(xml)
        ns = {"m": "http://schemas.openxmlformats.org/officeDocument/2006/math"}
        omath = root.find(".//m:oMath", ns)
        M = "{%s}" % ns["m"]
        for rpr in omath.iter(M + "rPr"):               # pandoc: nor + sty cùng lúc là sai schema
            if rpr.find(M + "nor") is not None:
                for sty in rpr.findall(M + "sty"):
                    rpr.remove(sty)
        order = ["begChr", "sepChr", "endChr", "grow", "shp", "ctrlPr"]
        for dpr in omath.iter(M + "dPr"):               # pandoc: sai thứ tự phần tử con
            kids = sorted(list(dpr), key=lambda e: order.index(etree.QName(e).localname)
                          if etree.QName(e).localname in order else 99)
            for k in kids:
                dpr.remove(k)
            for k in kids:
                if etree.QName(k).localname == "sepChr" and not k.get(M + "val"):
                    continue                            # bỏ sepChr rỗng
                dpr.append(k)
        p = self.doc.add_paragraph(style="Normal")
        pf = p.paragraph_format
        pf.tab_stops.add_tab_stop(Cm(TEXT_W / 2), WD_TAB_ALIGNMENT.CENTER)
        pf.tab_stops.add_tab_stop(Cm(TEXT_W), WD_TAB_ALIGNMENT.RIGHT)
        p.add_run("\t")
        p._p.append(copy.deepcopy(omath))
        r = p.add_run(f'\t({b["chapter"]}-{b["n"]})'); r.italic = True

    def heading(self, b):
        txt = b["text"]
        if b["level"] == 1:
            txt = txt.upper()
        style = f"Heading {b['level']}" if b["numbered"] else "Heading 1N"
        self.doc.add_paragraph(self.num.resolve(txt), style=style)

    def blocks(self, blocks):
        for b in blocks:
            t = b["t"]
            if t == "h":
                self.heading(b)
            elif t == "para":
                self.para(b["text"])
            elif t == "ul":
                for it in b["items"]:
                    self.para(it, "Bullet")
            elif t == "ol":
                nid = new_ordered_num(self.doc)
                for it in b["items"]:
                    p = self.para(it, "Numbered")
                    ppr = p._p.get_or_add_pPr()
                    numpr = OxmlElement("w:numPr")
                    il = OxmlElement("w:ilvl"); il.set(qn("w:val"), "0"); numpr.append(il)
                    ni = OxmlElement("w:numId"); ni.set(qn("w:val"), str(nid)); numpr.append(ni)
                    ppr.append(numpr)
            elif t == "fig":
                self.figure(b)
            elif t == "tbl":
                self.table(b)
            elif t == "code":
                self.code(b)
            elif t == "eq":
                self.equation(b)

    # ---- tài liệu tham khảo (IEEE) --------------------------------------------
    @staticmethod
    def authors(lst):
        if not lst:
            return ""
        if len(lst) == 1:
            return lst[0]
        if len(lst) == 2:
            return f"{lst[0]} and {lst[1]}"
        return f"{lst[0]} et al."

    def reference_list(self, keys=None):
        self.para("TÀI LIỆU THAM KHẢO", "Heading 1N", resolve=False)
        ref_keys = keys if keys is not None else self.num.cite_order
        for i, key in enumerate(ref_keys, 1):
            e = self.refs[key]
            p = self.doc.add_paragraph(style="Reference")
            p.paragraph_format.tab_stops.add_tab_stop(Cm(1.0))
            p.add_run(f"[{i}]\t")
            a = self.authors(e.get("authors", []))
            typ = e.get("type", "article")
            def run(txt, it=False):
                r = p.add_run(txt); r.italic = it or None
            if typ == "article":
                run(f'{a}, "{e["title"]}," ')
                run(e["journal"], True)
                tail = []
                if e.get("volume"): tail.append(f'vol. {e["volume"]}')
                if e.get("number"): tail.append(f'no. {e["number"]}')
                if e.get("pages"): tail.append(f'pp. {e["pages"]}')
                tail.append(str(e["year"]))
                run(", " + ", ".join(tail) + ".")
                if e.get("doi"): run(f' doi: {e["doi"]}.')
            elif typ == "conference":
                run(f'{a}, "{e["title"]}," in ')
                run(e["booktitle"], True)
                tail = [str(e["year"])]
                if e.get("pages"): tail.append(f'pp. {e["pages"]}')
                run(", " + ", ".join(tail) + ".")
                if e.get("doi"): run(f' doi: {e["doi"]}.')
            elif typ == "book":
                run(f'{a}, ')
                run(e["title"], True)
                pub = ", ".join(x for x in (e.get("edition"), e.get("address")) if x)
                run(f'{", " + pub if pub else ""}: {e.get("publisher", "")}, {e["year"]}.')
            else:  # online / report
                run(f'{a + ", " if a else ""}"{e["title"]}," ')
                if e.get("site"): run(e["site"], True); run(", ")
                run(f'{e["year"]}. [Online]. Available: {e["url"]}')
                if e.get("accessed"): run(f' (accessed {e["accessed"]}).')

    @staticmethod
    def collect_entries(all_blocks, num, has_abbr, has_refs, include_lists=False):
        toc, figs, tbls = [], [], []
        if include_lists:
            toc.append((1, "DANH MỤC CÁC HÌNH ẢNH", "H1N::DANH MỤC CÁC HÌNH ẢNH"))
            toc.append((1, "DANH MỤC BẢNG BIỂU", "H1N::DANH MỤC BẢNG BIỂU"))
            if has_abbr:
                toc.append((1, "DANH MỤC CÁC TỪ VIẾT TẮT VÀ GIẢI THÍCH CÁC THUẬT NGỮ",
                            "H1N::DANH MỤC CÁC TỪ VIẾT TẮT VÀ GIẢI THÍCH CÁC THUẬT NGỮ"))
        c1 = c2 = c3 = 0
        for b in all_blocks:
            if b["t"] == "h":
                lv = b["level"]
                if not b["numbered"] and lv == 1:
                    t_up = b["text"].upper()
                    toc.append((1, t_up, f"H1N::{t_up}"))
                elif b["numbered"] and lv <= 3:
                    if lv == 1:
                        c1 += 1; c2 = c3 = 0
                        lbl = f"CHƯƠNG {c1} {b['text'].upper()}"
                        toc.append((1, lbl, f"H::{lbl}"))
                    elif lv == 2:
                        c2 += 1; c3 = 0
                        lbl = f"{c1}.{c2} {b['text']}"
                        toc.append((2, lbl, f"H::{lbl}"))
                    elif lv == 3:
                        c3 += 1
                        lbl = f"{c1}.{c2}.{c3} {b['text']}"
                        toc.append((3, lbl, f"H::{lbl}"))
            elif b["t"] == "fig":
                cap = num.resolve(b["caption"])
                lbl = f"Hình {b['chapter']}.{b['n']} {cap}"
                figs.append((1, lbl, f"FIG::Hình {b['chapter']}.{b['n']}"))
            elif b["t"] == "tbl":
                cap = num.resolve(b["caption"])
                lbl = f"Bảng {b['chapter']}.{b['n']} {cap}"
                tbls.append((1, lbl, f"TBL::Bảng {b['chapter']}.{b['n']}"))
        if has_refs:
            # Chèn TÀI LIỆU THAM KHẢO trước PHỤ LỤC (nếu có) hoặc cuối danh sách
            idx_pl = next((i for i, x in enumerate(toc) if x[1].startswith("PHỤ LỤC")), len(toc))
            toc.insert(idx_pl, (1, "TÀI LIỆU THAM KHẢO", "H1N::TÀI LIỆU THAM KHẢO"))
        return toc, figs, tbls

    # ---- ráp toàn bộ -------------------------------------------------------------
    def build(self, chapter_files, out, page_map=None):
        self.src_dir = Path(chapter_files[0]).resolve().parent if chapter_files else Path.cwd()
        all_blocks = []
        for f in chapter_files:
            all_blocks += parse_md(Path(f).read_text(encoding="utf-8"))
        self.num = Numbering(all_blocks, self.refs)
        ref_keys = self.num.cite_order if self.num.cite_order else list(self.refs.keys())
        toc_entries, fig_entries, tbl_entries = self.collect_entries(
            all_blocks, self.num, bool(self.meta.get("abbreviations")), bool(ref_keys)
        )

        # Section 1: bìa chính (không đánh số trang; bỏ bìa phụ theo bản duyệt v02)
        self.cover(False)

        # Section 2: phần mở đầu, số La Mã i, ii, ... (Lời cảm ơn -> Mục lục; bỏ lời cam đoan và các danh mục theo bản duyệt v02)
        s2 = self.doc.add_section(WD_SECTION.NEW_PAGE)
        apply_page(s2); set_page_numbering(s2, "lowerRoman", 1); add_page_number_footer(s2)
        if (self.front / "loi-cam-on.md").exists():
            self.front_text_page("LỜI CẢM ƠN", "loi-cam-on.md")
        self.toc_page(toc_entries, page_map)

        # Section 3: phần nội dung, số Ả Rập 1, 2, 3, ...
        s3 = self.doc.add_section(WD_SECTION.NEW_PAGE)
        apply_page(s3); set_page_numbering(s3, "decimal", 1)
        s3.footer.is_linked_to_previous = True
        cut = next((k for k, b in enumerate(all_blocks)
                    if b["t"] == "h" and not b["numbered"]
                    and b["text"].upper().startswith("PHỤ LỤC")), len(all_blocks))
        self.blocks(all_blocks[:cut])
        if ref_keys:
            self.reference_list(ref_keys)
        self.blocks(all_blocks[cut:])

        # Lưu file
        Path(out).parent.mkdir(parents=True, exist_ok=True)
        self.doc.save(out)
        return out


def extract_page_map(docx_path, toc_entries, fig_entries, tbl_entries):
    """Dùng LibreOffice + pdftotext trích chính xác số trang hiển thị cho từng mục, hình, bảng."""
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(
            ["soffice", "--headless", "--convert-to", "pdf", "--outdir", td, str(docx_path)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        pdf_path = Path(td) / (Path(docx_path).stem + ".pdf")
        txt = subprocess.check_output(["pdftotext", str(pdf_path), "-"], text=True)
    raw_pages = [p for p in txt.split("\x0c") if p.strip()]

    # Tìm trang bắt đầu Mục lục và trang bắt đầu Chương 1
    page_info = []
    for p in raw_pages:
        lines = [ln.strip() for ln in p.splitlines() if ln.strip()]
        pnum = next((ln for ln in reversed(lines) if re.fullmatch(r"\d+|[ivxlcdm]+", ln)), "")
        page_info.append((pnum, lines, " ".join(lines)))

    # Xác định ranh giới Section 3 (trang đầu có "CHƯƠNG 1 " và có số trang "1")
    sec3_idx = next(
        (i for i, (pn, lns, _) in enumerate(page_info)
         if (pn == "1" or "1" in lns) and any(ln.startswith("CHƯƠNG 1 ") for ln in lns)),
        0
    )

    # Chuẩn hóa lại số trang cho Section 3 theo thứ tự trang vật lý (1, 2, 3, ...)
    # để tránh lỗi pdftotext xếp nội dung bảng sau footer trên các trang có bảng
    for i in range(sec3_idx, len(page_info)):
        _, lns, joined = page_info[i]
        page_info[i] = (str(i - sec3_idx + 1), lns, joined)

    pmap = {}
    # 1. Các mục Heading 1N ở phần mở đầu (trước sec3_idx, bỏ qua trang MỤC LỤC)
    for _, label, key in toc_entries:
        if key.startswith("H1N::") and label != "TÀI LIỆU THAM KHẢO" and not label.startswith("PHỤ LỤC"):
            for i in range(2, sec3_idx):
                pn, lns, _ = page_info[i]
                if lns and lns[0] == label:
                    pmap[key] = pn
                    break

    # 2. Các mục nội dung từ sec3_idx trở đi
    for _, label, key in toc_entries:
        if key in pmap:
            continue
        target = label
        for i in range(sec3_idx, len(page_info)):
            pn, lns, joined = page_info[i]
            if any(ln == target or ln.startswith(target) for ln in lns) or target in joined:
                pmap[key] = pn
                break

    # 3. Hình và Bảng (chỉ tìm từ sec3_idx trở đi)
    for _, _, key in fig_entries + tbl_entries:
        prefix = key.split("::", 1)[1]  # vd: "Hình 2.1" hoặc "Bảng 3.2"
        for i in range(sec3_idx, len(page_info)):
            pn, lns, _ = page_info[i]
            if any(ln.startswith(prefix + " ") or ln == prefix for ln in lns):
                pmap[key] = pn
                break

    return pmap


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--meta", required=True)
    ap.add_argument("--src", required=True, help="thư mục chứa các chương .md (xếp theo tên)")
    ap.add_argument("--refs", required=True)
    ap.add_argument("--front", default="src/front")
    ap.add_argument("--assets", default="assets")
    ap.add_argument("--out", required=True)
    ap.add_argument("--no-auto-toc", action="store_true", help="tắt tự động tính số trang mục lục 2 lượt")
    a = ap.parse_args()
    meta = json.loads(Path(a.meta).read_text(encoding="utf-8"))
    refs = json.loads(Path(a.refs).read_text(encoding="utf-8")) if Path(a.refs).exists() else {}
    files = sorted(Path(a.src).glob("*.md"))
    if not files:
        raise SystemExit(f"Không có file .md trong {a.src}")

    if a.no_auto_toc:
        out = Builder(meta, refs, a.assets, a.front).build(files, a.out)
    else:
        # Lượt 1: dựng tạm để đo chính xác số trang từng mục, hình, bảng
        with tempfile.TemporaryDirectory() as td:
            tmp_docx = Path(td) / "pass1.docx"
            b1 = Builder(meta, refs, a.assets, a.front)
            b1.build(files, str(tmp_docx))
            all_blocks = []
            for f in files:
                all_blocks += parse_md(Path(f).read_text(encoding="utf-8"))
            num = Numbering(all_blocks, refs)
            ref_keys = num.cite_order if num.cite_order else list(refs.keys())
            toc_e, fig_e, tbl_e = Builder.collect_entries(
                all_blocks, num, bool(meta.get("abbreviations")), bool(ref_keys)
            )
            pmap = extract_page_map(tmp_docx, toc_e, fig_e, tbl_e)
        # Lượt 2: ghi file chính thức với số trang thật trong Mục lục & Danh mục
        out = Builder(meta, refs, a.assets, a.front).build(files, a.out, page_map=pmap)
    print("Đã tạo:", out)


if __name__ == "__main__":
    main()
