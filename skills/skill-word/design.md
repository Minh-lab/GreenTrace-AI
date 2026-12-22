# design.md - Thiết kế và quy ước trình bày file Word

Nguồn quy định: tài liệu "Hướng dẫn trình bày ĐATN/KLTN" của Đại học Thủy lợi (cập nhật 01/2020, lưu trong `docs/thamkhao/`). Bài nghiên cứu chuyên đề áp dụng **toàn bộ** quy định hình thức của tài liệu này. Phong cách: **học thuật, đen trắng, không màu mè**.

Nguyên tắc cốt lõi: **nguồn chân lý là các file Markdown trong `src/`**. File `.docx` luôn được sinh lại bằng script Python, không chỉnh tay định dạng trong Word. Như vậy định dạng luôn đúng và đồng nhất, sửa nội dung xong chỉ cần build lại.

---

## 1. Bảng quy định hình thức (đã mã hóa trong `build_docx.py`)

### 1.1. Trang giấy

| Hạng mục | Giá trị |
|---|---|
| Khổ giấy | A4, 210 x 297 mm, dọc |
| Lề trên / dưới | 2,5 cm / 2,5 cm |
| Lề trái / phải | 3 cm / 2 cm |
| Bề rộng vùng chữ | 16 cm |
| Footer cách đáy | 0,5 cm |
| Header | Không dùng, không ghi gì |
| Font toàn văn | Times New Roman |
| Màu chữ | Đen toàn bộ. Không tô nền, không viền màu |

Ngoại lệ có chủ đích: mã nguồn dùng Courier New 10 pt (cỡ tối thiểu cho phép), không tô nền.

### 1.2. Style (tên style trong file Word)

| Đề mục | Style | Cỡ | Đậm | Nghiêng | Hoa | Căn lề | Before | After | Line |
|---|---|---|---|---|---|---|---|---|---|
| Chương | Heading 1 | 14 | có | | có | Trái | 24 | 24 | 1.0 |
| Tiểu mục 1.1 | Heading 2 | 13 | có | | | Trái | 6 | 12 | 1.0 |
| Tiểu mục 1.1.1 | Heading 3 | 13 | có | có | | Trái | 6 | 12 | 1.0 |
| Tiểu mục 1.1.1.1 | Heading 4 | 13 | | có | | Trái | 6 | 12 | 1.0 |
| Nội dung | Content | 13 | | | | Hai bên | 10 | 0 | 1.5 |
| Chú thích hình/bảng/công thức | Caption | 12 | | có | | Giữa | 6 | 6 | 1.0 |
| Mục lục, các danh mục | Normal (+ TOC 1..3, Table of Figures) | 13 | | | | Trái | 6 | 6 | 1.15 |
| Bullet | Bullet | 13 | | | | Trái | 0 | 0 | 1.5 |
| Chữ trong bảng | Table Text | 12 | | | | Trái | 2 | 2 | 1.0 |
| Tài liệu tham khảo | Reference | 13 | | | | Hai bên | 0 | 6 | 1.15 |

Style bổ sung do script tạo: `Heading 1N` (chương không đánh số, căn giữa, có vào mục lục: Danh mục, Tài liệu tham khảo, Phụ lục), `Front Title` (tiêu đề trang đầu: Lời cam đoan, Lời cảm ơn, Mục lục; không vào mục lục), `Numbered`, `Code Block`.

Quy tắc: không thụt đầu dòng. Cỡ chữ các thành phần khác nằm trong khoảng 10 đến 13 pt và phải thống nhất. Số cấp tối đa của đề mục: 4 chữ số.

### 1.3. Đánh số đề mục

Dùng **danh sách nhiều cấp (Multilevel list)** gắn với Heading 1 đến 4, không gõ số bằng tay:

- Cấp 1: `CHƯƠNG 1`, `CHƯƠNG 2`, ...
- Cấp 2: `1.1`, `1.2`, ...
- Cấp 3: `1.1.1`
- Cấp 4: `1.1.1.1`

Trong Markdown chỉ viết tên (`# Tổng quan`), script thêm số. Tên chương tự động viết hoa.

### 1.4. Đánh số trang

| Phần | Trang | Kiểu số |
|---|---|---|
| Bìa chính, bìa phụ (và tờ nhiệm vụ nếu có) | không đánh số | |
| Phần mở đầu: Lời cam đoan, Lời cảm ơn, Mục lục, Danh mục hình, Danh mục bảng, Danh mục từ viết tắt | bắt đầu từ **Lời cam đoan** | i, ii, iii ... |
| Phần nội dung, Tài liệu tham khảo, Phụ lục | bắt đầu từ trang đầu của nội dung, liên tục đến hết | 1, 2, 3 ... |

Số trang ở **cuối trang (Footer)**, canh giữa. Thực hiện bằng 3 section (Section Break kiểu Next Page) với `pgNumType` riêng.

### 1.5. Hình, bảng, công thức

- Mọi hình, bảng, công thức có caption tạo bằng trường `SEQ` (tương đương Insert Caption), để cập nhật được danh mục.
- **Hình**: caption ở **dưới** hình, dạng `Hình x.y Tên hình` (x là số chương, y là số thứ tự trong chương). Hình căn giữa, rộng tối đa 15,5 cm.
- **Bảng**: caption ở **trên** bảng, dạng `Bảng x.y Tên bảng`. Hàng tiêu đề in đậm, lặp lại ở đầu mỗi trang khi bảng dài, hàng không bị ngắt đôi giữa hai trang. Viền đơn đen, không tô nền.
- Hình, bảng ngắn phải nằm trọn trong một trang và đi liền với đoạn nhắc đến nó lần đầu (caption hình giữ cùng trang với hình). Hình hoặc bảng dài được để ở trang kế tiếp.
- Khi nhắc đến phải nêu số: "hình 2.1", "bảng 3.2".
- **Công thức**: soạn bằng Equation (OMML), không dán ảnh. Đánh số `(x-y)` ở lề phải. Ký hiệu mới phải giải thích ngay sau công thức.

### 1.6. Trích dẫn và Tài liệu tham khảo

- Kiểu **IEEE**, đánh số theo thứ tự xuất hiện, số trong ngoặc vuông: [1], [2].
- Tác giả: viết tắt tên trước, họ sau (`J. K. Author`). Hai tác giả nối bằng "and". Ba tác giả trở lên: tác giả đầu + `et al.`.
- Tiêu đề bài báo trong ngoặc kép; tên tạp chí, sách, kỷ yếu **in nghiêng**.
- Danh sách tham khảo đặt ở đầu **trang mới** sau trang cuối của phần nội dung, dưới tiêu đề `TÀI LIỆU THAM KHẢO` (Heading 1N). Script tự sinh từ các khóa được trích trong văn bản, nên **không có tài liệu thừa hoặc thiếu**.
- Phụ lục tối đa 30 trang, đặt sau Tài liệu tham khảo.

### 1.7. Trang bìa

Theo mẫu của trường (chi tiết cỡ chữ):

| Dòng | Nội dung | Cỡ | Ghi chú |
|---|---|---|---|
| 1-2 | Tên bộ chủ quản hai bên; tên trường | 14 | in đậm, canh giữa |
| 3 | Logo trường (`assets/logo_dhtl.png`) | rộng 5 cm | chỉ ở bìa chính |
| 4 | HỌ VÀ TÊN | 14 | in hoa |
| 5 | TÊN ĐỀ TÀI | 16 | in đậm, in hoa |
| 6 | Loại tài liệu và tên môn | 14 | "BÀI NGHIÊN CỨU CHUYÊN ĐỀ" |
| 7 | HÀ NỘI, NĂM 20xx | 14 | |

Bìa phụ: giống bìa chính, không logo, thêm `Ngành`, `Mã số` (cỡ 13, ghi theo danh mục cấp IV) và `NGƯỜI HƯỚNG DẪN`. Giá trị lấy từ `src/meta.json`.

### 1.8. Các điểm mâu thuẫn trong tài liệu hướng dẫn và cách xử lý

Tài liệu của trường có vài chỗ phần văn bản và bảng tóm tắt (Bảng 2.2) không khớp. Script chọn như sau, **báo người dùng khi bàn giao** để xác nhận với giảng viên:

| Điểm | Văn bản nói | Bảng 2.2 nói | Chọn |
|---|---|---|---|
| Căn lề Content | hai bên | Trái | **Hai bên** |
| Spacing của Normal (danh mục) | 6 pt / 6 pt | 0 / 0 | **6 / 6** |
| Mô tả Heading 3 | đậm và nghiêng | đậm và nghiêng | Khớp |
| Tên bộ chủ quản trên bìa | "Bộ Nông nghiệp và PTNT" (mẫu 2020) | | Giữ theo mẫu, **xác nhận lại với khoa vì tên bộ có thể đã thay đổi** |

Ngoài ra mẫu có "Tờ nhiệm vụ Đồ án". Đây là bài nghiên cứu chuyên đề nên mặc định **không có**; thêm nếu giảng viên yêu cầu.

---

## 2. Cấu trúc thư mục dự án

```
ChuyenDeKTPM/
├─ AGENTS.md
├─ docs/
│  ├─ Bối cảnh nghiên cứu Blockchain truy xuất nguồn gốc rau củ.md
│  └─ thamkhao/                      # PDF mẫu, tài liệu đã đọc, ghi chú nguồn
├─ skills/skill-word/
│  ├─ content.md
│  ├─ design.md                      # file này
│  ├─ scripts/build_docx.py          # md -> docx
│  ├─ scripts/verify_docx.py         # kiểm tra định dạng docx
│  └─ examples/src/...               # dữ liệu mẫu chạy thử
├─ src/
│  ├─ meta.json                      # thông tin bìa, viết tắt
│  ├─ references.json                # kho tài liệu tham khảo (IEEE)
│  ├─ front/loi-cam-doan.md          # tùy chọn, có mặc định
│  ├─ front/loi-cam-on.md            # tùy chọn
│  └─ chapters/01-tong-quan.md ... 05-ket-luan.md   # xếp theo tên file
├─ assets/                           # logo_dhtl.png, hình vẽ
└─ output/                           # kết quả .docx, .pdf (không sửa tay)
```

Tên file chương bắt đầu bằng số 2 chữ số để giữ thứ tự (`01-`, `02-`, ...). Phụ lục viết trong file cuối (`99-phu-luc.md`).

## 3. Cú pháp Markdown được hỗ trợ

| Cần | Viết |
|---|---|
| Chương (Heading 1) | `# Tổng quan` |
| Tiểu mục | `## ` / `### ` / `#### ` |
| Chương không đánh số (vào mục lục) | `#* PHỤ LỤC` |
| Đoạn văn | các dòng liên tiếp, cách nhau bằng dòng trống |
| In đậm, nghiêng, mã inline | `**đậm**`, `*nghiêng*`, `` `mã` `` |
| Gạch đầu dòng | `- nội dung` |
| Danh sách số | `1. nội dung` |
| Hình | `![Chú thích](../../assets/minh-hoa/ten.png){#fig:khoa width=12}` (đường dẫn tương đối từ `src/chapters/`; width tính bằng cm, tùy chọn) |
| Bảng | dòng `Table: Chú thích {#tbl:khoa}` rồi ngay dưới là bảng pipe `\| a \| b \|` |
| Công thức | `$$ latex $$ {#eq:khoa}` |
| Khối mã | ba dấu huyền ``` |
| Tham chiếu chéo | `@fig:khoa`, `@tbl:khoa`, `@eq:khoa` (thay bằng `1.2` hoặc `(2-1)`) |
| Trích dẫn | `[@khoa]` hoặc `[@khoa1; @khoa2]` |

Ví dụ ngắn:

```markdown
# Tổng quan

Chương này trình bày bối cảnh, mục tiêu và phạm vi của bài nghiên cứu.

## Giới thiệu vấn đề

Chuỗi cung ứng rau củ gồm nhiều khâu do các chủ thể khác nhau quản lý [@tian2017]. Sơ đồ chuỗi thể hiện ở hình @fig:chuoi.

![Sơ đồ chuỗi cung ứng rau củ](assets/chuoi.png){#fig:chuoi width=14}

Table: So sánh một số nền tảng blockchain {#tbl:sosanh}
| Nền tảng | Loại | Ghi chú |
|---|---|---|
| Ethereum | Public | Chi phí giao dịch cao |
```

Lưu ý: caption hình và bảng không có dấu chấm cuối. Hình cần có file thật trong `assets/` trước khi build. Không đặt hình hoặc bảng trong mục không đánh số (`#*`).

### `src/meta.json`

```json
{
  "ministry_left": "BỘ GIÁO DỤC VÀ ĐÀO TẠO",
  "ministry_right": "BỘ NÔNG NGHIỆP VÀ PTNT",
  "university": "Trường Đại học Thủy lợi",
  "authors": ["Nguyễn Văn A"],
  "title": "Blockchain truy xuất nguồn gốc rau củ",
  "doc_type": "Bài nghiên cứu chuyên đề",
  "course": "Môn học: Chuyên đề phần mềm",
  "major": "Công nghệ thông tin",
  "major_code": "7480201",
  "supervisor": "ThS. Họ Tên",
  "city": "Hà Nội",
  "year": "2026",
  "logo": "logo_dhtl.png",
  "abbreviations": {"IPFS": "InterPlanetary File System", "QR": "Quick Response"}
}
```

Các giá trị trên là **placeholder**: họ tên, ngành, mã số, giảng viên, năm phải lấy từ người dùng, không đoán.

### `src/references.json`

Khóa tự đặt (ví dụ `nakamoto2008`). Bốn kiểu: `article`, `conference`, `book`, `online`.

```json
{
  "nakamoto2008": {"type": "online", "authors": ["S. Nakamoto"], "title": "Bitcoin: A peer-to-peer electronic cash system", "url": "https://bitcoin.org/bitcoin.pdf", "year": 2008, "accessed": "Nov. 21, 2026"},
  "androulaki2018": {"type": "conference", "authors": ["E. Androulaki", "A. Barger", "V. Bortnikov", "C. Cachin"], "title": "Hyperledger Fabric: A distributed operating system for permissioned blockchains", "booktitle": "Proc. 13th EuroSys Conf.", "year": 2018, "pages": "1-15"},
  "tian2017": {"type": "article", "authors": ["F. Tian"], "title": "...", "journal": "...", "volume": "1", "number": "2", "pages": "3-10", "year": 2017},
  "lapan2018": {"type": "book", "authors": ["M. Lapan"], "title": "Tên sách", "edition": "1st ed.", "address": "Birmingham, U.K.", "publisher": "Packt", "year": 2018}
}
```

Các ví dụ trong `examples/` chỉ để chạy thử định dạng; **không đưa vào bài thật** nếu chưa kiểm chứng nội dung nguồn.

---

## 4. Build

Cài đặt một lần:

```bash
pip install python-docx lxml pillow --break-system-packages   # bỏ cờ nếu dùng venv
# pandoc cần cho phương trình: https://pandoc.org/installing.html
```

Dựng file:

```bash
python skills/skill-word/scripts/build_docx.py \
  --meta src/meta.json --src src/chapters --refs src/references.json \
  --front src/front --assets assets --out output/bai-nghien-cuu.docx

python skills/skill-word/scripts/verify_docx.py output/bai-nghien-cuu.docx
```

Script làm theo thứ tự: đọc md → đánh số hình, bảng, công thức → đánh số tài liệu tham khảo theo thứ tự xuất hiện → dựng 3 section (bìa, mở đầu, nội dung) → ghi file. Nếu thiếu khóa trích dẫn hoặc tham chiếu chéo sai, script **dừng và báo lỗi** thay vì tạo file sai.

### Cách script đạt từng yêu cầu (để sửa khi cần)

| Yêu cầu | Cách làm trong `build_docx.py` |
|---|---|
| Lề, khổ giấy, footer | `apply_page()` |
| Style và font | `setup_styles()`; `set_fonts()` ghi cả `eastAsia` và gỡ theme font để Word không đổi sang Calibri/Cambria |
| Đánh số CHƯƠNG 1 / 1.1 / 1.1.1 | `setup_numbering()` tạo danh sách nhiều cấp gắn với Heading 1 đến 4 (`suff=space`, không thụt) |
| Chương không số | style `Heading 1N` (`numId=0`), mục lục lấy bằng `\t "Heading 1N,1"` |
| Số trang La Mã rồi Ả Rập | 3 section; `set_page_numbering()` đặt `pgNumType`; footer chứa trường `PAGE` |
| Caption và danh mục hình, bảng | trường `SEQ Hình`/`SEQ Bảng` với `\r n` (đặt lại đúng số cả trong Word lẫn LibreOffice); danh mục bằng `TOC \c "Hình"` |
| Bảng | `Table Grid`, hàng tiêu đề lặp (`tblHeader`), không ngắt hàng (`cantSplit`) |
| Công thức | `pandoc` đổi LaTeX sang OMML rồi chèn vào đoạn có tab giữa và tab phải; có bước làm sạch OMML do pandoc sinh |
| Trích dẫn IEEE | `Numbering` + `reference_list()` |
| Mục lục tự cập nhật | trường `TOC` + `w:updateFields` trong settings |

Muốn đổi quy định (ví dụ giảng viên yêu cầu cỡ chữ 12): chỉnh hằng số ở đầu file (`HEADING_SPEC`, cỡ trong `setup_styles`) rồi build lại, **không** sửa tay trong Word.

## 5. Cập nhật mục lục và kiểm tra

Mục lục, danh mục hình và bảng là **trường (field)**, chưa có số trang cho đến khi Word tính. Khi mở file lần đầu Word hỏi có cập nhật trường không: chọn **Yes**. Nếu bỏ qua: nhấn `Ctrl+A` rồi `F9`.

Quy trình kiểm tra sau mỗi lần build, **bắt buộc**:

1. Chạy `verify_docx.py`, kết quả phải là `ĐẠT`.
2. Đổi sang PDF để xem trực quan:
   ```bash
   soffice --headless --convert-to pdf --outdir output output/bai-nghien-cuu.docx
   pdftoppm -jpeg -r 70 output/bai-nghien-cuu.pdf output/pg
   ```
3. Xem ảnh các trang và đối chiếu danh sách dưới đây.

Danh sách đối chiếu hình ảnh:

- [ ] Bìa chính có logo; bìa phụ có ngành, mã số, người hướng dẫn; hai bìa không có số trang.
- [ ] Lời cam đoan là trang `i`; trang đầu của Chương 1 là `1`.
- [ ] Tên chương dạng `CHƯƠNG n TÊN` viết hoa, đậm, căn trái, bắt đầu trang mới.
- [ ] Heading 2 đậm; Heading 3 đậm nghiêng; Heading 4 nghiêng; thân bài căn hai bên, dãn 1,5.
- [ ] Caption hình dưới hình, caption bảng trên bảng, đều nghiêng, canh giữa, số dạng `x.y` đúng chương.
- [ ] Không có hình hoặc bảng bị cắt giữa hai trang; hình không tràn lề.
- [ ] Tài liệu tham khảo bắt đầu trang mới, đánh số theo thứ tự xuất hiện.
- [ ] Toàn bộ chữ đen; không tô nền; không có số trang ở header.

Giới hạn của môi trường kiểm tra: sandbox dùng font Liberation Serif thay Times New Roman (cùng độ rộng chữ nên số trang gần đúng); LibreOffice trong sandbox **không hiển thị công thức OMML** và không tự cập nhật trường mục lục. Hai điểm này cần kiểm tra trong Word thật. Bộ kiểm tra XSD của skill docx báo hợp lệ cho file build ra.

## 6. Chỉnh sửa file `.docx` đã có

Thứ tự ưu tiên:

1. **Sửa nội dung**: sửa file md trong `src/` rồi build lại. Đây là cách mặc định.
2. **Người dùng đã sửa tay trong Word và muốn giữ**: đọc file bằng `pandoc -t markdown file.docx`, so với md hiện tại, nhập thay đổi vào md rồi build lại. Hỏi người dùng nếu hai bên mâu thuẫn.
3. **Sửa nhỏ trực tiếp trên docx** (một câu, một lỗi chính tả, khi không còn md): dùng `python-docx` mở file, tìm đoạn, sửa **chỉ nội dung** run giữ nguyên style; hoặc giải nén XML theo hướng dẫn của skill `docx`. Không đổi style, không thêm định dạng thủ công. Chạy lại `verify_docx.py`.
4. Không bao giờ thay thế file người dùng gửi; ghi ra `output/` với tên mới.

## 7. Việc agent không làm

- Không đổi cỡ chữ, font, lề, giãn dòng để chữa cháy số trang. Thừa trang thì cắt chữ.
- Không dùng màu chữ, màu nền, đổ bóng, WordArt, viền trang trí, ảnh clip-art.
- Không chèn số trang vào header; không gõ tay "CHƯƠNG 1" hay "1.1" trước tên mục.
- Không dán công thức dưới dạng ảnh.
- Không dùng hình chụp màn hình mờ hoặc hình lấy từ web mà không ghi nguồn và quyền sử dụng.
