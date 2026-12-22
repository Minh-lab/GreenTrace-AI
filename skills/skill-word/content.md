# content.md - Quy ước nội dung và hành văn

Áp dụng cho mọi nội dung agent viết trong bài nghiên cứu **Blockchain truy xuất nguồn gốc rau củ** (môn Chuyên đề phần mềm, Đại học Thủy lợi). Định dạng và cách dựng file Word nằm ở `design.md`; quy trình làm việc nằm ở `AGENTS.md`; bối cảnh đề tài nằm ở `docs/Bối cảnh nghiên cứu Blockchain truy xuất nguồn gốc rau củ.md`.

Văn phong và cách tổ chức chương được rút từ khóa luận mẫu "Tự động hóa kiểm thử xâm nhập" (`docs/thamkhao/`). Chỉ học **cấu trúc và giọng văn**, không sao chép nội dung. Mục 9 liệt kê các lỗi của bài mẫu cần tránh.

---

## 1. Bản chất bài viết

- Đây là **bài nghiên cứu định hướng**: khảo sát, phân tích, đề xuất mô hình ở mức thiết kế, đánh giá tính khả thi. **Không** có sản phẩm hoàn chỉnh và **không** bịa số liệu thực nghiệm.
- Nếu có prototype hay mô phỏng nhỏ, chỉ dùng để minh họa ý tưởng và phải ghi rõ "minh họa", không đưa ra như kết quả đo đạc.
- Phạm vi cố định: chuỗi cung ứng **rau củ**, quy mô **vừa và nhỏ**. Mọi lập luận phải bám phạm vi này. Không mở rộng sang thịt, thủy sản, thực phẩm chế biến sâu.
- Độ dài mục tiêu: 20 đến 30 trang phần nội dung (chưa tính phụ lục). Phụ lục tối đa 30 trang.

## 2. Cấu trúc chương

Bài mẫu có 5 chương. Bài này giữ khung đó, điều chỉnh cho nghiên cứu không có sản phẩm.

| Chương | Tên (Heading 1, viết hoa) | Nội dung chính | Số trang gợi ý |
|---|---|---|---|
| 1 | TỔNG QUAN | 1.1 Giới thiệu vấn đề; 1.2 Phương pháp nghiên cứu; 1.3 Mục tiêu, đối tượng và phạm vi; 1.4 Cấu trúc bài nghiên cứu | 3-4 |
| 2 | CƠ SỞ LÝ THUYẾT | 2.1 Truy xuất nguồn gốc thực phẩm và rau củ; 2.2 Blockchain (sổ cái, đồng thuận, hợp đồng thông minh, public/private/consortium); 2.3 Lưu trữ on-chain/off-chain, IoT và mã QR; 2.4 Các nền tảng liên quan; 2.5 Tình hình nghiên cứu và các công trình liên quan | 7-9 |
| 3 | PHƯƠNG PHÁP THỰC HIỆN | 3.1 Phân tích yêu cầu (tác nhân, dữ liệu, chức năng, phi chức năng); 3.2 Kiến trúc tổng quát đề xuất; 3.3 Mô hình dữ liệu và luồng nghiệp vụ; 3.4 Lý do lựa chọn công nghệ | 6-8 |
| 4 | ĐÁNH GIÁ VÀ THẢO LUẬN | 4.1 Kịch bản minh họa (một lô rau từ nông hộ đến người mua); 4.2 So sánh với hệ thống truy xuất truyền thống; 4.3 Đánh giá tính khả thi (chi phí, kỹ thuật, pháp lý, chấp nhận của người dùng); 4.4 Thảo luận | 4-6 |
| 5 | KẾT LUẬN | 5.1 Kết luận; 5.2 Ưu điểm; 5.3 Hạn chế; 5.4 Hướng phát triển | 2-3 |

Các phần ngoài chương: Tóm tắt (tùy chọn, 150 đến 250 từ, đặt đầu phần nội dung nếu giảng viên yêu cầu), Tài liệu tham khảo (script tự sinh), Phụ lục (nếu cần).

Quy tắc đặt tên mục:

- Tên mục là cụm danh từ, không có dấu chấm cuối, không dài quá một dòng.
- Tối đa 4 cấp số (1.1.1.1). Thực tế ưu tiên 3 cấp.
- Không để một mục chỉ có đúng một mục con (đã có 2.2.1 thì phải có 2.2.2).
- Không để heading liền heading mà không có câu dẫn nào ở giữa.

## 3. Mở đầu và kết chương

Học từ bài mẫu, đây là điểm hành văn quan trọng nhất:

1. **Mỗi chương mở bằng một đoạn dẫn 2 đến 4 câu** nói chương này trình bày gì và liên hệ với chương trước. Ví dụ mẫu: "Chương này trình bày cơ sở lý thuyết cần thiết cho bài nghiên cứu, gồm khái niệm truy xuất nguồn gốc, công nghệ Blockchain và các nền tảng liên quan. Cuối chương, chúng tôi điểm lại các công trình có cùng hướng tiếp cận và chỉ ra khoảng trống mà bài nghiên cứu này hướng tới."
2. Đoạn dẫn nằm **ngay dưới tiêu đề chương**, trước mục 1.1, không để chương bắt đầu bằng heading cấp 2 trần.
3. Mục 1.4 "Cấu trúc bài nghiên cứu" liệt kê từng chương bằng gạch đầu dòng, mỗi chương một câu in đậm tên chương và một câu mô tả. Phải khớp với nội dung thật sau khi viết xong.
4. Chương 5 bắt đầu bằng đoạn dẫn tóm tắt chương, sau đó theo đúng thứ tự: kết luận (đối chiếu từng mục tiêu ở mục 1.3), ưu điểm, hạn chế, hướng phát triển. Ưu điểm và hạn chế viết bằng gạch đầu dòng, mỗi ý một câu hoàn chỉnh.
5. Mục tiêu ở 1.3 và kết luận ở 5.1 **phải đối ứng một-một**. Mục tiêu nào đặt ra thì kết luận phải trả lời có đạt hay không và dựa trên phần nào của bài.

## 4. Giọng văn

### 4.1. Ngôi và thì

- Đây là **bài nghiên cứu cá nhân** (một sinh viên thực hiện). Dùng nhất quán ngôi **"tôi"** (kết hợp câu bị động khi phù hợp); **không dùng "chúng tôi" hay "tác giả"** và không trộn lẫn ngôi xưng.
- Mô tả khái niệm, công nghệ: thì hiện tại, câu khẳng định ("Blockchain là...", "Hợp đồng thông minh cho phép...").
- Mô tả việc đã làm trong nghiên cứu: "tôi đã khảo sát...", "tôi đề xuất...", "bài nghiên cứu trình bày...".
- Đề xuất, dự kiến: "có thể", "dự kiến", "nên". Không viết như thể hệ thống đã chạy thật.

### 4.2. Văn phong học thuật

- Câu đầy đủ chủ ngữ và vị ngữ, trung bình 20 đến 25 từ, tối đa khoảng 35 từ. Câu dài hơn thì tách.
- Mỗi đoạn một ý chính, 3 đến 6 câu. Câu đầu nêu ý, các câu sau giải thích hoặc dẫn chứng.
- Dùng từ nối có chức năng rõ: "Tuy nhiên", "Do đó", "Bên cạnh đó", "Cụ thể", "Ngược lại", "Như vậy". Không lạm dụng "Ngoài ra" mở đầu mọi đoạn.
- Không dùng khẩu ngữ, cảm thán, câu hỏi tu từ, dấu chấm than, emoji.
- Không tuyệt đối hóa: tránh "hoàn toàn", "luôn luôn", "chắc chắn", "tuyệt đối an toàn", "không thể giả mạo". Blockchain đảm bảo tính bất biến của dữ liệu đã ghi, **không** đảm bảo dữ liệu đầu vào đúng. Phải nói rõ điều này khi đánh giá.
- Đánh giá có căn cứ: mỗi nhận xét "tốt hơn", "hiệu quả hơn" phải kèm tiêu chí so sánh hoặc nguồn.

### 4.3. Thuật ngữ

- Lần đầu xuất hiện: **Tiếng Việt (English, VIẾT TẮT)**, ví dụ "hợp đồng thông minh (smart contract)", "hệ thống tệp liên hành tinh (InterPlanetary File System, IPFS)". Các lần sau dùng một dạng duy nhất.
- Giữ tiếng Anh cho thuật ngữ chưa có bản dịch ổn định: Blockchain, hash, token, node, on-chain, off-chain, oracle. Viết thường, không in nghiêng, trừ khi là tên riêng.
- Một khái niệm một tên. Chốt bảng thuật ngữ ở lần viết đầu và dùng lại, không đổi giữa các chương:

| Dùng | Không dùng lẫn |
|---|---|
| truy xuất nguồn gốc | truy vết, truy nguyên (trừ khi nói về truy vết khi thu hồi sản phẩm) |
| rau củ | rau củ quả, nông sản tươi (trừ khi định nghĩa phạm vi) |
| hợp đồng thông minh (smart contract) | hợp đồng khôn, hợp đồng tự động |
| cơ chế đồng thuận (consensus mechanism) | cơ chế thống nhất |
| sổ cái phân tán (distributed ledger) | sổ cái chia sẻ |
| giá trị băm (hash) | mã băm, hàm băm (hàm băm chỉ dùng khi nói về hàm) |
| bên tham gia / tác nhân | người chơi, đối tượng (trừ "đối tượng nghiên cứu") |

- Viết tắt: chỉ viết tắt khi dùng từ 3 lần trở lên. Đưa vào `abbreviations` trong `src/meta.json` để sinh danh mục từ viết tắt.

### 4.4. Số liệu, ký hiệu

- Số thập phân dùng dấu phẩy trong văn bản tiếng Việt (2,5 cm). Hàng nghìn dùng dấu chấm hoặc dấu cách nhất quán (10.000).
- Đơn vị có dấu cách sau số: 5 kg, 30 °C, 24 giờ.
- Mọi con số về thị trường, tỷ lệ, chi phí, hiệu năng phải có nguồn. Không có nguồn thì không viết con số đó; viết định tính và đánh dấu `[CẦN NGUỒN]` trong bản nháp.

## 5. Trích dẫn và liêm chính học thuật

Theo quy định của trường (xem `design.md` mục trích dẫn) và bài mẫu:

- Kiểu **IEEE**, đánh số theo **thứ tự xuất hiện**: [1], [2]. Viết `[@khoa]` trong file md, script tự đánh số và tự sinh danh sách.
- Trích dẫn ngay sau câu hoặc cụm có dùng ý, trước dấu chấm: "...quản lý [1]."
- Phải trích dẫn khi dùng kết quả, số liệu, hình, bảng, sơ đồ, ý tưởng của nguồn khác, kể cả khi diễn đạt lại. Kiến thức phổ thông không cần trích dẫn. Không chắc thì trích dẫn.
- Trích dẫn nguồn gốc, không trích qua nguồn thứ cấp nếu có thể lần ra bản gốc.
- Trích nguyên văn chỉ một đến hai câu, đặt trong ngoặc kép. Cấm dán nguyên đoạn.
- Diễn đạt lại phải đổi cả **cấu trúc câu và trật tự ý**, không chỉ đổi từ. Cấu trúc nguồn giữ nguyên vẫn bị coi là đạo văn.
- Hình, bảng lấy từ nguồn có bản quyền: ghi "Nguồn: [n]" dưới caption và ưu tiên tự vẽ lại; nếu giữ nguyên ảnh phải có giấy phép đính kèm phụ lục.
- **Không bịa tài liệu tham khảo.** Chỉ đưa vào `src/references.json` những nguồn agent đã mở và đọc được trong phiên làm việc, hoặc người dùng cung cấp. Thiếu thông tin (tập, số, trang) thì để trống trường đó và báo người dùng, không đoán.
- Văn bản pháp luật Việt Nam: ghi đúng số hiệu, ngày ban hành, cơ quan; kiểm tra hiệu lực hiện hành trên cổng thông tin chính thức trước khi viết. Nếu không kiểm chứng được, đánh dấu `[CẦN XÁC MINH]`.
- Số liệu thống kê Việt Nam ưu tiên nguồn cơ quan nhà nước; số liệu quốc tế ưu tiên tổ chức chuyên ngành (ví dụ FAO, WHO, GS1).

## 6. Hình, bảng, công thức, danh sách

- Mỗi hình, bảng **phải được nhắc trong văn bản trước khi xuất hiện**, nêu số: "như thể hiện ở hình 3.2". Dùng `@fig:id`, `@tbl:id` để script điền số.
- **Ảnh minh họa:** Ưu tiên tìm ảnh có sẵn bằng **tiếng Việt** từ các nguồn uy tín trong nước (rõ nét, không watermark), sau đó đến các nguồn mở quốc tế và tài liệu chính thức (Wikimedia Commons, bài báo open-access, tài liệu nền tảng), lưu tập trung trong `assets/minh-hoa/` kèm ghi rõ nguồn. Hạn chế tự sinh ảnh; chỉ tự vẽ bằng script (nền trắng, nét đen, chữ tối thiểu tương đương 10 pt khi in) khi không có ảnh phù hợp từ nguồn có sẵn.
- Sau mỗi hình hoặc bảng quan trọng có **1 đoạn nhận xét** nêu hình cho thấy điều gì. Không để hình đứng một mình.
- Caption ngắn, là cụm danh từ: "Kiến trúc tổng quát của hệ thống đề xuất". Không kết thúc bằng dấu chấm.
- Bảng so sánh: hàng là đối tượng, cột là tiêu chí, ô có nội dung ngắn. Cần nêu tiêu chí và cách chấm trong văn bản.
- Danh sách gạch đầu dòng dùng cho ý song song, **mỗi mục cùng loại ngữ pháp**. Danh sách có thứ tự (1., 2.) dùng cho các bước. Câu dẫn trước danh sách kết thúc bằng dấu hai chấm. Mỗi mục kết thúc bằng dấu chấm hoặc dấu chấm phẩy nhất quán trong cùng một danh sách.
- Luồng nghiệp vụ mô tả theo "Bước 1: ... Bước 2: ..." như bài mẫu, mỗi bước nói rõ **ai** làm **gì** và **ghi gì lên chuỗi**.
- Công thức hiếm dùng. Nếu có, viết `$$...$$ {#eq:id}`, đánh số (chương-thứ tự) và giải thích ký hiệu ngay sau công thức: "Trong đó: ...".

## 7. Hướng dẫn viết từng phần

### 7.1. Giới thiệu vấn đề (1.1)

Đi theo phễu: bối cảnh an toàn thực phẩm và truy xuất nguồn gốc rau củ → bất cập của cách làm hiện nay → vì sao Blockchain được xem xét → khoảng trống nghiên cứu → câu dẫn sang mục tiêu. Mỗi nhận định lớn có nguồn. Không đưa vào mục này chi tiết kỹ thuật dài.

### 7.2. Phương pháp nghiên cứu (1.2)

Một đoạn hoặc danh sách ngắn nêu từng phương pháp và mục đích: nghiên cứu tài liệu, phân tích so sánh nền tảng, phân tích và thiết kế hệ thống, minh họa bằng kịch bản, đánh giá bằng tiêu chí. Nêu tiêu chí đánh giá ở đây để chương 4 dùng lại.

### 7.3. Mục tiêu, đối tượng, phạm vi (1.3)

- Mục tiêu: gạch đầu dòng, mỗi mục tiêu bắt đầu bằng động từ đo được ("Khảo sát", "Phân tích", "Đề xuất", "Đánh giá"). Số lượng 4 đến 5.
- Đối tượng: chuỗi cung ứng rau củ quy mô vừa và nhỏ, các tác nhân tham gia.
- Phạm vi: nêu rõ **trong phạm vi** và **ngoài phạm vi** như `docs/` đã chốt.

### 7.4. Cơ sở lý thuyết (chương 2)

- Đi từ khái niệm chung đến cụ thể; mỗi khái niệm: định nghĩa, thành phần, cách hoạt động, **ý nghĩa với bài toán truy xuất rau củ**. Câu cuối mỗi mục lý thuyết nên nối về đề tài.
- Phần "Tình hình nghiên cứu" nhóm theo hướng tiếp cận, không liệt kê từng bài. Cuối phần có một bảng so sánh các công trình theo tiêu chí và một đoạn chỉ ra **khác biệt** của bài này.
- Phần "Lý do chọn công nghệ" nêu tiêu chí, so sánh, rồi kết luận chọn gì và vì sao (theo mẫu mục 2.6 của bài mẫu).

### 7.5. Phương pháp thực hiện (chương 3)

- Bắt đầu từ **yêu cầu**, sau đó mới tới kiến trúc, để mỗi thành phần kiến trúc truy ngược được tới một yêu cầu.
- Kiến trúc: một sơ đồ tổng quát, sau đó mô tả từng lớp trong đoạn riêng.
- Mô hình dữ liệu: nêu rõ thực thể, thuộc tính chính, cái nào on-chain, cái nào off-chain và lý do.
- Luồng nghiệp vụ: sơ đồ tuần tự hoặc lưu đồ cho 2 đến 3 luồng chính (ghi nhận sự kiện, kiểm tra tra cứu, xử lý sự cố thu hồi).

### 7.6. Đánh giá và thảo luận (chương 4)

- Vì không có sản phẩm, đánh giá bằng **kịch bản** và **tiêu chí**, không bằng số đo giả định. Nêu rõ đây là đánh giá định tính hoặc phân tích thiết kế.
- Thảo luận phải có phần **hạn chế của phạm vi đánh giá** (môi trường lý tưởng, chưa thử với người dùng thật), theo đúng tinh thần mục "Thảo luận" của bài mẫu.
- Luôn có đoạn về vấn đề dữ liệu đầu vào và niềm tin vào người nhập liệu.

### 7.7. Kết luận (chương 5)

Không đưa thông tin mới, không trích dẫn mới. Mỗi hạn chế đi kèm một hướng phát triển tương ứng ở 5.4.

## 8. Quy trình tự kiểm tra trước khi giao nội dung

Agent tự duyệt từng chương theo danh sách này và ghi kết quả trong báo cáo cuối lượt:

- [ ] Có đoạn dẫn đầu chương và tên chương khớp mục 1.4.
- [ ] Mục tiêu ở 1.3 đều có câu trả lời ở 5.1.
- [ ] Mỗi hình, bảng được nhắc trước khi xuất hiện, có caption, có đoạn nhận xét.
- [ ] Mọi số liệu, mốc thời gian, tên công trình đều có `[@khoa]` và khóa đó tồn tại trong `references.json`.
- [ ] Không còn `[CẦN NGUỒN]` hay `[CẦN XÁC MINH]` mà chưa báo người dùng.
- [ ] Thuật ngữ nhất quán với bảng ở mục 4.3; viết tắt đã định nghĩa ở lần đầu.
- [ ] Không trộn "tôi" và "chúng tôi"; không có câu quá 35 từ lặp lại nhiều lần.
- [ ] Không có kết luận tuyệt đối về an toàn hay chống giả mạo.
- [ ] Không có đoạn nào bám sát cấu trúc một nguồn (nếu nghi ngờ, viết lại từ ý chính).
- [ ] Phạm vi vẫn là rau củ và quy mô vừa và nhỏ.

## 9. Điểm không bắt chước từ bài mẫu

Bài mẫu có cấu trúc tốt nhưng văn bản còn nhiều lỗi. Tránh:

- Trộn "tôi" và "chúng tôi", nhắc nhầm "luận văn thạc sĩ" trong khóa luận đại học.
- Câu dịch máy, lủng củng, lặp ý (ví dụ các đoạn mở đầu chương 1 và 3).
- Lỗi chính tả và lỗi gõ ("cảm ơn" và "cám ơn" lẫn lộn, "đên", "thực thực hiện", "sủ dụng").
- Thuật ngữ tiếng Anh dùng tùy tiện: lúc "agent", lúc "tác tử".
- Đặt caption bảng **dưới** bảng. Quy định của trường: caption bảng ở **trên**, caption hình ở **dưới**.
- Đánh số tài liệu tham khảo theo thứ tự chữ cái. Quy định: theo thứ tự xuất hiện (IEEE).
- Trích nguyên câu tiếng Anh dài trong văn bản; bài mẫu dẫn một câu quảng cáo của công cụ làm bằng chứng. Hãy dùng nguồn học thuật.
- Mục tiêu nêu "hai mục tiêu chính" nhưng liệt kê bốn.

## 10. Mẫu câu dùng lại

- Mở chương: "Chương này trình bày ... Nội dung gồm ... Chương tiếp theo ..."
- Nêu vấn đề: "Mặc dù ..., các hệ thống hiện nay vẫn tồn tại hạn chế về ..."
- Nêu khoảng trống: "Các nghiên cứu trên chủ yếu tập trung vào ..., trong khi ... chưa được đề cập."
- Đề xuất: "Từ các phân tích trên, chúng tôi đề xuất mô hình gồm ... lớp, trong đó ..."
- So sánh: "Xét theo tiêu chí ..., giải pháp A ... còn giải pháp B ... Do đó, trong phạm vi bài nghiên cứu, chúng tôi lựa chọn ..."
- Giới hạn: "Cần lưu ý rằng kết quả trên được rút ra từ phân tích thiết kế, chưa được kiểm chứng trong triển khai thực tế."
- Chuyển mục: "Sau khi làm rõ ..., mục tiếp theo trình bày ..."
