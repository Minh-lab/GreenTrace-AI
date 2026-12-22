#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify_docx.py - kiểm tra file .docx có đúng quy định trình bày ĐH Thủy lợi không.
Dùng: python skills/skill-word/scripts/verify_docx.py output/bai-nghien-cuu.docx
Thoát mã 1 nếu có lỗi (để agent biết phải sửa)."""
import sys
from docx import Document
from docx.oxml.ns import qn
from docx.shared import Cm

EXPECT_MARGIN = dict(top=2.5, bottom=2.5, left=3.0, right=2.0)
SIZE_OK = {10, 11, 12, 13, 14, 16}           # 16: tên đề tài trên bìa; 14: chương/bìa
errors, warns = [], []


def eff_font(run, par, doc):
    """Font/size hiệu lực: run -> style -> base style."""
    name, size = run.font.name, run.font.size
    st = par.style
    while st is not None and (name is None or size is None):
        name = name or st.font.name
        size = size or st.font.size
        st = st.base_style
    return name, (size.pt if size else None)


doc = Document(sys.argv[1])

for i, s in enumerate(doc.sections, 1):
    m = dict(top=s.top_margin.cm, bottom=s.bottom_margin.cm, left=s.left_margin.cm, right=s.right_margin.cm)
    for k, v in EXPECT_MARGIN.items():
        if abs(m[k] - v) > 0.05:
            errors.append(f"Section {i}: lề {k} = {m[k]:.2f} cm (cần {v})")
    if abs(s.page_width.cm - 21.0) > 0.05 or abs(s.page_height.cm - 29.7) > 0.05:
        errors.append(f"Section {i}: khổ giấy không phải A4")
    if abs(s.footer_distance.cm - 0.5) > 0.05:
        errors.append(f"Section {i}: footer cách đáy {s.footer_distance.cm:.2f} cm (cần 0.5)")
    pg = s._sectPr.find(qn("w:pgNumType"))
    print(f"Section {i}: pgNumType = {None if pg is None else (pg.get(qn('w:fmt')), pg.get(qn('w:start')))}")

fmts = [(s._sectPr.find(qn("w:pgNumType")) is not None and
         s._sectPr.find(qn("w:pgNumType")).get(qn("w:fmt"))) for s in doc.sections]
if len(fmts) >= 3 and (fmts[1] != "lowerRoman" or fmts[2] != "decimal"):
    errors.append("Phần mở đầu phải đánh số La Mã thường (i, ii, ...), phần nội dung số Ả Rập")

bad_font, bad_size, colored = set(), set(), 0
for p in doc.paragraphs:
    for r in p.runs:
        if not r.text.strip():
            continue
        name, size = eff_font(r, p, doc)
        if name not in ("Times New Roman", "Courier New"):
            bad_font.add((name, p.style.name))
        if size and int(size) not in SIZE_OK and not (p.style.name == "Code Block"):
            bad_size.add((size, p.style.name))
        if r.font.color is not None and r.font.color.rgb not in (None,) and str(r.font.color.rgb) != "000000":
            colored += 1
for t in doc.tables:
    for row in t.rows:
        for c in row.cells:
            for p in c.paragraphs:
                for r in p.runs:
                    name, size = eff_font(r, p, doc)
                    if name != "Times New Roman":
                        bad_font.add((name, "table"))
                    if size and not (10 <= size <= 13):
                        bad_size.add((size, "table"))
if bad_font:
    errors.append(f"Font sai (cần Times New Roman): {sorted(bad_font, key=str)}")
if bad_size:
    errors.append(f"Cỡ chữ ngoài quy định: {sorted(bad_size, key=str)}")
if colored:
    errors.append(f"Có {colored} đoạn chữ có màu (phải đen)")

# style spec
SPEC = {"Heading 1": (14, True, None, 24, 24, 1.0), "Heading 2": (13, True, None, 6, 12, 1.0),
        "Heading 3": (13, True, True, 6, 12, 1.0), "Heading 4": (13, None, True, 6, 12, 1.0),
        "Content": (13, None, None, 10, 0, 1.5), "Caption": (12, None, True, 6, 6, 1.0),
        "Bullet": (13, None, None, 0, 0, 1.5)}
for name, (size, b, it, bf, af, ln) in SPEC.items():
    try:
        st = doc.styles[name]
    except KeyError:
        errors.append(f"Thiếu style {name}"); continue
    got = (st.font.size.pt if st.font.size else None, st.paragraph_format.space_before.pt,
           st.paragraph_format.space_after.pt, st.paragraph_format.line_spacing)
    if got != (size, bf, af, ln):
        errors.append(f"Style {name}: {got} ≠ {(size, bf, af, ln)}")
    if b and not st.font.bold:
        errors.append(f"Style {name} phải in đậm")
    if it and not st.font.italic:
        errors.append(f"Style {name} phải in nghiêng")

# dùng đúng style, không "chế" định dạng thủ công cho thân bài
body_manual = sum(1 for p in doc.paragraphs if p.style.name == "Normal" and len(p.text) > 200)
if body_manual:
    warns.append(f"{body_manual} đoạn dài dùng style Normal (thân bài nên dùng style Content)")

caps = [p.text for p in doc.paragraphs if p.style.name == "Caption"]
print(f"Caption: {len(caps)} | Heading: {sum(1 for p in doc.paragraphs if p.style.name.startswith('Heading'))} | "
      f"Bảng: {len(doc.tables)}")
for w in warns:
    print("CẢNH BÁO:", w)
for e in errors:
    print("LỖI:", e)
print("KẾT QUẢ:", "ĐẠT" if not errors else f"{len(errors)} lỗi")
sys.exit(1 if errors else 0)
