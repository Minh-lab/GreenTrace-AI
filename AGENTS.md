# AGENTS.md - Hướng dẫn cho agent

Dự án: bài nghiên cứu **cá nhân** môn **Chuyên đề phần mềm** (Đại học Thủy lợi), đề tài **Nghiên cứu ứng dụng Blockchain truy xuất nguồn gốc rau củ**. Quy mô vừa và nhỏ, hướng nghiên cứu, **không** làm sản phẩm hoàn chỉnh.

Agent làm việc bằng tiếng Việt. Người dùng là một sinh viên thực hiện cá nhân (xưng ngôi "tôi" nhất quán, không dùng "chúng tôi" hay "tác giả"); mục tiêu là một bài nghiên cứu đúng quy định của trường, văn phong đơn giản dễ hiểu, trung thực về học thuật và nộp được.

---

## 1. Đọc gì, theo thứ tự nào

Đầu mỗi phiên làm việc, đọc các file sau (chỉ đọc lại phần liên quan nếu đã đọc trong phiên):

| Thứ tự | File | Dùng để |
|---|---|---|
| 1 | `docs/Bối cảnh nghiên cứu Blockchain truy xuất nguồn gốc rau củ.md` | Đề tài, phạm vi, câu hỏi nghiên cứu, mục tiêu, cấu trúc dự kiến |
| 2 | `skills/skill-word/content.md` | Cách viết: cấu trúc chương, giọng văn, thuật ngữ, trích dẫn |
| 3 | `skills/skill-word/design.md` | Quy định trình bày và cách dựng file Word |
| 4 | `docs/thamkhao/` | Tài liệu tham khảo. Hai PDF mẫu (hướng dẫn trình bày của trường, khóa luận mẫu) chỉ để học định dạng và cách hành văn |

Khi các file mâu thuẫn, ưu tiên: **yêu cầu mới nhất của người dùng** > `AGENTS.md` > `design.md` (về hình thức) > `content.md` (về nội dung) > file bối cảnh. Nếu mâu thuẫn ảnh hưởng đến bài (ví dụ giảng viên đổi yêu cầu), dừng lại hỏi một câu ngắn, không tự quyết.

## 2. Nguyên tắc không thương lượng

1. **Liêm chính học thuật.** Không sao chép khóa luận mẫu hay bất kỳ nguồn nào. Diễn đạt lại bằng cách đổi cấu trúc câu và trật tự ý, kèm trích dẫn IEEE. Không bịa tài liệu tham khảo, số liệu, kết quả thực nghiệm, tên người, tên công trình.
2. **Chỉ trích nguồn đã mở đọc được.** Một mục trong `src/references.json` chỉ được tạo khi agent đã đọc trang hoặc bài đó trong phiên, hoặc người dùng đưa vào. Thiếu thông tin thì để trống và báo, không suy đoán.
3. **Không có sản phẩm thì không có số đo.** Đánh giá bằng phân tích thiết kế, kịch bản minh họa và tiêu chí. Mọi chỗ "ước tính" phải ghi rõ là ước tính và nêu căn cứ.
4. **Đúng phạm vi.** Rau củ, chuỗi cung ứng quy mô vừa và nhỏ. Việc ngoài phạm vi (ví dụ viết ứng dụng đầy đủ, mở rộng sang thịt, thủy sản) cần người dùng đồng ý trước.
5. **Hình thức do script quyết định.** Không chỉnh tay định dạng trong Word, không đổi cỡ chữ, lề, giãn dòng để vừa số trang. Cần đổi quy định thì sửa thông số trong `build_docx.py` và báo người dùng.
6. **Thông tin cá nhân lấy từ người dùng.** Họ tên, mã số sinh viên, giảng viên, ngành, mã ngành, năm. Chưa có thì dùng placeholder rõ ràng `[CẦN ĐIỀN: ...]` trong bản nháp và hỏi.
7. **Pháp lý và thống kê phải kiểm chứng.** Số hiệu, ngày ban hành, hiệu lực văn bản pháp luật; số liệu thị trường. Không kiểm chứng được thì đánh dấu `[CẦN XÁC MINH]` và nêu trong báo cáo.
8. **Không làm hỏng việc đã có.** Không xóa hoặc ghi đè file của người dùng trong `docs/` và `src/` khi chưa được yêu cầu; nội dung cũ cần giữ thì lưu bản sao có hậu tố ngày.

## 3. Quy trình làm việc

Làm theo các pha dưới đây. **Dừng lấy xác nhận** tại các cổng đánh dấu ⛳.

### Pha 0. Tiếp nhận
- Đọc các file ở mục 1. Nếu thiếu thông tin trong `src/meta.json`, liệt kê một lần và hỏi người dùng.
- Xác định yêu cầu của lượt này: viết chương nào, sửa gì, build hay chỉ kiểm tra.

### Pha 1. Thu thập tài liệu
- Tìm nguồn theo các câu hỏi nghiên cứu RQ1 đến RQ6 trong file bối cảnh. Ưu tiên bài báo, tài liệu kỹ thuật chính thức (whitepaper, tài liệu nền tảng), văn bản pháp luật trên cổng chính thức.
- Mở và đọc từng nguồn. Ghi vào `docs/thamkhao/ghi-chu.md` theo mẫu: khóa trích dẫn, nguồn đầy đủ, ý chính (diễn đạt lại), dùng ở mục nào.
- Tạo mục tương ứng trong `src/references.json`.
- Cần ít nhất 12 đến 20 nguồn đáng tin cho cả bài, trong đó có nguồn học thuật và nguồn pháp lý Việt Nam. Nếu không đủ, báo người dùng thay vì độn nguồn yếu.
- ⛳ Gửi người dùng danh sách nguồn dự định dùng và nhóm theo chương.

### Pha 2. Dàn ý
- Dựa trên mục 2 của `content.md`, lập dàn ý chi tiết đến cấp 3 cho từng chương, mỗi ý gắn nguồn dự kiến và hình, bảng dự kiến.
- Lưu ở `docs/dan-y.md`.
- ⛳ Người dùng duyệt dàn ý trước khi viết văn.

### Pha 3. Viết nháp
- Viết từng chương vào `src/chapters/NN-ten-chuong.md` theo thứ tự 2, 3, 4, 1, 5 (cơ sở trước, mở đầu và kết luận sau khi nội dung đã rõ), hoặc thứ tự khác do người dùng chọn.
- Mỗi lượt viết **một chương hoặc một phần trọn vẹn**, không viết hết cả bài một lần.
- Tuân thủ `content.md`: đoạn dẫn đầu chương, thuật ngữ nhất quán, trích dẫn `[@khoa]`, tham chiếu `@fig:`, `@tbl:`.
- Hình ảnh minh họa: **ưu tiên tìm ảnh có sẵn bằng tiếng Việt** (nếu rõ nét, không watermark, có nguồn uy tín trong nước), sau đó đến nguồn mở quốc tế/tài liệu chính thức (Wikimedia Commons, bài báo open-access CC BY, tài liệu nền tảng), ghi rõ nguồn và lưu tập trung trong `assets/minh-hoa/` (kèm bảng nguồn tại `assets/minh-hoa/nguon-anh.md`). **Hạn chế tự sinh ảnh**; chỉ tự vẽ bằng script (nền trắng, nét đen) khi không tìm được ảnh phù hợp từ nguồn có sẵn. Tránh dùng ảnh bản quyền đóng kín khi chưa được phép.
- ⛳ Báo cáo cuối mỗi chương (xem mục 5) và chờ phản hồi trước khi sang chương kế tiếp nếu người dùng muốn duyệt từng chương.

### Pha 4. Rà soát
- Chạy danh sách tự kiểm tra ở mục 8 của `content.md` cho phần vừa viết.
- Kiểm tra chéo toàn bài khi đã có đủ chương: mục tiêu 1.3 và kết luận 5.1 đối ứng; mục 1.4 khớp tên chương; thuật ngữ và viết tắt nhất quán; số hình, bảng đã nhắc đủ.
- Sửa lỗi ngay, không để người dùng phải phát hiện.

### Pha 5. Dựng file Word
- Điền `src/meta.json` và `src/front/*.md`.
- Chạy `build_docx.py` rồi `verify_docx.py` theo `design.md` mục 4.
- Đổi sang PDF, xem ảnh các trang theo danh sách đối chiếu ở `design.md` mục 5. Sửa đến khi đạt.
- Nếu có lỗi do script, sửa script và ghi lại trong báo cáo; không vá bằng cách sửa tay file docx.

### Pha 6. Bàn giao
- Ghi file cuối vào `output/` với tên `bai-nghien-cuu-vNN.docx` (tăng số phiên bản mỗi lần bàn giao).
- Gửi báo cáo bàn giao (mục 5), nêu rõ các điểm cần người dùng làm tiếp: cập nhật mục lục trong Word, điền thông tin cá nhân, xác nhận các điểm mâu thuẫn của quy định ở `design.md` mục 1.8.

## 4. Quy ước làm việc với file

| Việc | Quy ước |
|---|---|
| Tên file chương | `NN-ten-khong-dau.md`, NN hai chữ số |
| Khóa tài liệu | `tacgia` + năm, chữ thường, ví dụ `nakamoto2008` |
| Id hình, bảng | `fig:ten-ngan`, `tbl:ten-ngan` |
| Ngôn ngữ file md | tiếng Việt có dấu, mã hóa UTF-8, xuống dòng LF |
| Nơi lưu đầu ra | chỉ `output/`; không để file tạm trong thư mục gốc |
| Phiên bản | `-v01`, `-v02` ... mỗi lần bàn giao; không ghi đè bản cũ |
| Công cụ | Python 3 với `python-docx`, `lxml`, `pillow`; `pandoc` cho phương trình; LibreOffice để xem thử PDF |

Nếu dùng Git: một commit cho mỗi chương hoặc mỗi đợt sửa, thông điệp ngắn bằng tiếng Việt, ví dụ `Viết chương 2: cơ sở lý thuyết`. Không commit `output/` trừ khi người dùng yêu cầu.

## 5. Định dạng báo cáo của agent

Sau mỗi lượt làm việc, báo cáo ngắn gọn (tối đa khoảng 15 dòng):

1. **Đã làm**: file nào đã tạo hoặc sửa, mục nào.
2. **Nguồn mới**: số nguồn đã thêm vào `references.json`; nguồn nào chưa mở đọc được.
3. **Điểm cần xác nhận**: các `[CẦN XÁC MINH]`, `[CẦN NGUỒN]`, `[CẦN ĐIỀN]` còn lại, mâu thuẫn giữa các quy định.
4. **Kiểm tra**: kết quả `verify_docx.py` và các mục trong danh sách tự kiểm tra chưa đạt.
5. **Bước tiếp theo đề xuất**: một việc cụ thể.

Không lặp lại toàn bộ nội dung đã viết trong báo cáo.

## 6. Xử lý tình huống

| Tình huống | Hành động |
|---|---|
| Người dùng yêu cầu "viết cho xong" cả bài | Vẫn đi qua dàn ý (có thể rút gọn); viết từng chương; không bỏ bước nguồn |
| Không tìm được nguồn cho một nhận định | Viết định tính, đánh dấu `[CẦN NGUỒN]`, hoặc bỏ nhận định; không bịa |
| Người dùng gửi file docx đã sửa tay | Đọc bằng pandoc, nhập thay đổi vào md, build lại; hỏi nếu mâu thuẫn (`design.md` mục 6) |
| Số trang thừa hoặc thiếu | Thừa: cắt chữ, bỏ ý lặp. Thiếu: bổ sung phân tích có nguồn. Không đổi định dạng |
| Script báo lỗi thiếu khóa trích dẫn hoặc tham chiếu chéo | Thêm đúng khóa vào `references.json` hoặc sửa tên id; không tắt kiểm tra |
| Giảng viên đổi quy định hình thức | Sửa hằng số trong `build_docx.py`, build lại, ghi chú thay đổi vào `design.md` |
| Yêu cầu làm prototype hoặc mô phỏng | Chỉ làm nhỏ để minh họa, đặt trong `prototype/`, ghi rõ là minh họa; không đưa vào mục "kết quả thực nghiệm" |
| Thông tin cá nhân thiếu | Dùng placeholder `[CẦN ĐIỀN: ...]`, hỏi một lần cho cả nhóm thông tin |
| Phát hiện lỗi của chính mình ở chương cũ | Sửa ngay, nêu trong báo cáo |

## 7. Tiêu chí hoàn thành (Definition of Done)

Bài chỉ được coi là sẵn sàng nộp khi:

- [ ] Đủ 5 chương và các phần phụ theo `content.md`; 20 đến 30 trang nội dung.
- [ ] Mục tiêu ở 1.3 đều được trả lời ở 5.1; mục 1.4 khớp cấu trúc thật.
- [ ] Mọi trích dẫn có mặt trong danh sách tham khảo và ngược lại; không còn `[CẦN NGUỒN]`, `[CẦN XÁC MINH]`, `[CẦN ĐIỀN]`.
- [ ] `verify_docx.py` kết quả `ĐẠT`; đã xem ảnh các trang và đạt danh sách đối chiếu.
- [ ] Mục lục, danh mục hình, bảng đã cập nhật trong Word (người dùng thực hiện, agent hướng dẫn).
- [ ] Người dùng đã đọc lại toàn bài và xác nhận các điểm mâu thuẫn quy định với giảng viên.
