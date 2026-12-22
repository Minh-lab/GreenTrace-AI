# Dàn ý chi tiết bài nghiên cứu

**Đề tài:** Nghiên cứu ứng dụng Blockchain truy xuất nguồn gốc rau củ  
**Bối cảnh & Phạm vi:** Chuỗi cung ứng rau củ quy mô vừa và nhỏ tại Việt Nam (hộ nông dân, hợp tác xã, cơ sở sơ chế nhỏ, cửa hàng phân phối)  
**Sản phẩm minh họa dự kiến:** Lô rau cải ngọt sản xuất theo quy trình VietGAP tại một hợp tác xã quy mô nhỏ ở Việt Nam  
**Tổng độ dài mục tiêu:** 22–28 trang nội dung (nằm trong khung 20–30 trang theo `content.md`)

---

## Bảng ánh xạ Câu hỏi nghiên cứu (RQ) & Mục tiêu (M)

| Mã | Nội dung tóm tắt | Chương / Mục giải quyết |
|---|---|---|
| **RQ1** | Hạn chế của hệ thống truy xuất nguồn gốc rau củ truyền thống | 1.1, 2.1.2, 4.2 |
| **RQ2** | Blockchain giải quyết được gì và không giải quyết được gì | 2.2.4, 2.5.3, 4.2, 4.4.1 |
| **RQ3** | Loại Blockchain và nền tảng phù hợp chuỗi cung ứng vừa và nhỏ | 2.2.3, 2.4, 3.4 |
| **RQ4** | Phân chia dữ liệu on-chain và off-chain | 2.3.1, 3.2.2, 3.3.1 |
| **RQ5** | Bảo đảm độ tin cậy dữ liệu đầu vào (bài toán oracle / GIGO) | 2.3.3, 3.3.3, 4.4.2 |
| **RQ6** | Rào cản chi phí, kỹ thuật, pháp lý và chấp nhận của người dùng | 2.5, 4.3, 4.4.3 |

**Đối ứng Mục tiêu (1.3) ↔ Kết luận (5.1):**
- **M1:** Hệ thống hóa cơ sở lý thuyết về truy xuất nguồn gốc rau củ, công nghệ Blockchain và các công nghệ bổ trợ → trả lời từ Chương 2.
- **M2:** Khảo sát, phân tích các nền tảng và công trình nghiên cứu liên quan nhằm xác định khoảng trống cho chuỗi cung ứng nhỏ → trả lời từ 2.4 và 2.5.
- **M3:** Phân tích yêu cầu và đề xuất mô hình kiến trúc, mô hình dữ liệu, luồng nghiệp vụ ở mức khái niệm cho chuỗi cung ứng rau củ quy mô vừa và nhỏ → trả lời từ Chương 3.
- **M4:** Minh họa khả năng vận hành qua kịch bản lô rau cụ thể, so sánh với hệ thống truyền thống và đánh giá tính khả thi, hạn chế → trả lời từ Chương 4.

---

## CHƯƠNG 1. TỔNG QUAN (dự kiến 3–4 trang)

*Đoạn dẫn đầu chương (2–4 câu): Giới thiệu bối cảnh nghiên cứu, lý do thực hiện đề tài, các phương pháp, mục tiêu, phạm vi và cấu trúc toàn bài.*

### 1.1. Giới thiệu vấn đề
- Thực trạng an toàn thực phẩm và yêu cầu minh bạch nguồn gốc đối với rau củ tươi (thời hạn bảo quản ngắn, nhiều khâu trung gian) `[@luat_attp2010; @qd100_2019; @pham2020]`.
- Bất cập của hệ thống truy xuất truyền thống: dữ liệu phân mảnh giữa sổ sách/hệ thống riêng, tập trung dễ bị sửa đổi, truy vết chậm khi có sự cố thu hồi `[@tian2016; @feng2020; @kamath2018]` (RQ1).
- Vì sao công nghệ Blockchain được xem xét (sổ cái phân tán, bất biến, kiểm chứng đa bên) nhưng cần tiếp cận khách quan vì khoảng cách giữa lý thuyết và thực tiễn triển khai ở chuỗi rau củ quy mô nhỏ `[@tasic2025; @pham2020]`.
- Câu hỏi nghiên cứu (RQ1–RQ6) và câu dẫn sang mục tiêu nghiên cứu.

### 1.2. Phương pháp nghiên cứu
- Nghiên cứu tài liệu (bài báo học thuật, tài liệu kỹ thuật nền tảng, văn bản pháp luật Việt Nam).
- Phân tích so sánh nền tảng công nghệ theo bộ tiêu chí tường minh (quyền truy cập, chi phí vận hành, hiệu năng, bảo mật dữ liệu thương mại, khả năng tích hợp).
- Phân tích và thiết kế hệ thống mức khái niệm (xác định tác nhân, yêu cầu, kiến trúc phân lớp, mô hình dữ liệu, luồng nghiệp vụ).
- Đánh giá định tính bằng kịch bản minh họa và bộ tiêu chí (tính minh bạch, toàn vẹn dữ liệu, tốc độ truy vết, tính khả thi triển khai) — nhấn mạnh không đo đạc thực nghiệm sản phẩm.

### 1.3. Mục tiêu, đối tượng và phạm vi nghiên cứu
- **1.3.1. Mục tiêu nghiên cứu:** 4 mục tiêu cụ thể (M1–M4) viết dạng gạch đầu dòng, mở đầu bằng động từ đo được (*Hệ thống hóa*, *Khảo sát và phân tích*, *Phân tích và đề xuất*, *Đánh giá*).
- **1.3.2. Đối tượng và phạm vi nghiên cứu:**
  - Đối tượng: Chuỗi cung ứng rau củ quy mô vừa và nhỏ cùng các tác nhân tham gia.
  - Trong phạm vi: Rau củ tươi; phân tích yêu cầu, kiến trúc mức khái niệm, mô hình dữ liệu, luồng nghiệp vụ và đánh giá định tính; lấy 1 lô rau cải ngọt VietGAP làm ví dụ minh họa.
  - Ngoài phạm vi: Không phát triển sản phẩm thương mại, không kiểm thử tải thực tế, không thiết kế phần cứng IoT, không phân tích thị trường tiền mã hóa, không mở rộng sang thịt/thủy sản.

### 1.4. Cấu trúc bài nghiên cứu
- Liệt kê 5 chương theo định dạng chuẩn (in đậm tên chương + một câu mô tả khớp nội dung thực tế sau khi viết).

---

## CHƯƠNG 2. CƠ SỞ LÝ THUYẾT (dự kiến 8–9 trang)

*Đoạn dẫn đầu chương (2–4 câu): Giới thiệu các nền tảng lý thuyết về truy xuất nguồn gốc rau củ, công nghệ Blockchain, công nghệ bổ trợ, các nền tảng hiện hành và tổng quan các công trình liên quan.*

### 2.1. Truy xuất nguồn gốc thực phẩm và rau củ
- **2.1.1. Khái niệm và đặc thù chuỗi cung ứng rau củ:** Định nghĩa ngắn gọn theo Luật An toàn thực phẩm Việt Nam `[@luat_attp2010]` và chuẩn GS1 `[@gs1_epcis2022]`; đặc thù rau củ tươi tại Việt Nam (thời hạn ngắn, canh tác phân tán ở hộ nông dân và hợp tác xã nhỏ) `[@pham2020; @tasic2025]`.
  - *Hình dự kiến:* `fig:chuoi-rau-cu` — Sơ đồ chuỗi cung ứng rau củ quy mô vừa và nhỏ.
- **2.1.2. Hạn chế của hệ thống truy xuất truyền thống:** Tổng hợp 5 bất cập (phân mảnh dữ liệu, lưu trữ tập trung, nguy cơ sửa đổi và sao chép mã QR, thời gian truy vết chậm, thiếu tin cậy giữa các bên) `[@tian2016; @feng2020; @kamath2018]` (RQ1).

### 2.2. Công nghệ Blockchain
- **2.2.1. Khái niệm và cấu trúc sổ cái phân tán:** Chuỗi khối, hàm băm mật mã, liên kết khối bằng giá trị băm, cây Merkle, cơ chế bất biến chỉ ghi thêm `[@nakamoto2008; @tapscott2018; @marr2024]`.
  - *Hình dự kiến:* `fig:cau-truc-blockchain` — Cấu trúc liên kết các khối trong sổ cái Blockchain.
- **2.2.2. Cơ chế đồng thuận và hợp đồng thông minh:** Các cơ chế đồng thuận phổ biến (PoW, PoS, PBFT/Raft trong mạng cấp phép) và vai trò hợp đồng thông minh (smart contract) trong tự động kiểm tra điều kiện nghiệp vụ và phân quyền `[@nakamoto2008; @buterin2014; @androulaki2018]`.
- **2.2.3. Phân loại mạng Blockchain:** So sánh Public, Private và Consortium/Permissioned theo quyền tham gia, hiệu năng, chi phí và mức độ riêng tư `[@androulaki2018; @demestichas2020]` (RQ3).
  - *Bảng dự kiến:* `tbl:phan-loai-blockchain` — So sánh ba loại hình mạng Blockchain (Public, Private, Consortium).
- **2.2.4. Vai trò và giới hạn của Blockchain trong truy xuất rau củ:** Những gì Blockchain giải quyết được (bất biến sau khi ghi, chia sẻ đa bên, kiểm toán nhanh) và không giải quyết được (độ đúng dữ liệu đầu vào, gian lận đánh tráo sản phẩm vật lý, chi phí vận hành) `[@feng2020; @behnke2020; @tasic2025]` (RQ2).

### 2.3. Lưu trữ on-chain/off-chain, IoT và mã QR
- **2.3.1. Mô hình lưu trữ kết hợp on-chain và off-chain với IPFS:** Hạn chế dung lượng/chi phí khi lưu trực tiếp dữ liệu lớn lên chuỗi; nguyên lý định địa chỉ theo nội dung (content-addressed) và Merkle DAG của IPFS `[@benet2014]`; kỹ thuật lưu tệp ngoài chuỗi và ghi giá trị băm lên chuỗi (RQ4).
  - *Hình dự kiến:* `fig:onchain-offchain` — Cơ chế liên kết dữ liệu giữa lưu trữ off-chain (IPFS) và on-chain.
- **2.3.2. Vai trò của mã QR và cảm biến IoT:** Liên kết sản phẩm vật lý với dữ liệu số bằng mã QR/RFID và thu thập tự động thông số môi trường (nhiệt độ, độ ẩm) ở mức khái niệm `[@tian2016; @caro2018; @marr2024]`.
- **2.3.3. Bài toán dữ liệu đầu vào và vấn đề Oracle:** Khái niệm bài toán Oracle và "rác vào, rác ra" (garbage in, garbage out); sự khác biệt mức độ rủi ro giữa mạng công khai và mạng phân quyền `[@caldarelli2020]` (RQ5).

### 2.4. Các nền tảng Blockchain liên quan
- **2.4.1. Ethereum:** Kiến trúc mạng công khai, hợp đồng thông minh EVM, phí giao dịch (gas) và hạn chế về quyền riêng tư dữ liệu kinh doanh `[@buterin2014; @demestichas2020]`.
- **2.4.2. Hyperledger Fabric và giải pháp IBM Food Trust:** Kiến trúc phân quyền (execute-order-validate), quản lý định danh MSP, kênh riêng tư (channels), chaincode, không cần tiền mã hóa `[@androulaki2018]`; bài học từ thí điểm IBM Food Trust với Walmart `[@kamath2018]`.
- **2.4.3. So sánh các nền tảng tiềm năng:** Bảng so sánh Ethereum (public), Hyperledger Fabric (consortium) và Hyperledger Sawtooth / mạng EVM tư nhân theo các tiêu chí phù hợp chuỗi cung ứng nhỏ `[@caro2018; @androulaki2018; @demestichas2020]`.
  - *Bảng dự kiến:* `tbl:so-sanh-nen-tang` — So sánh một số nền tảng Blockchain cho bài toán truy xuất nguồn gốc.

### 2.5. Tình hình nghiên cứu và các công trình liên quan
- **2.5.1. Hướng tiếp cận kiến trúc tích hợp Blockchain và IoT/RFID:** Tổng hợp các nghiên cứu điển hình `[@tian2016; @caro2018; @feng2020]`.
- **2.5.2. Hướng tiếp cận thực nghiệm, điều kiện biên và rào cản triển khai:** Tổng hợp các nghiên cứu về thí điểm thực tế, điều kiện tiên quyết và góc nhìn phê phán (trong và ngoài nước) `[@kamath2018; @kamilaris2019; @behnke2020; @pham2020; @tasic2025]`.
- **2.5.3. Tổng hợp so sánh và khoảng trống nghiên cứu:**
  - *Bảng dự kiến:* `tbl:tong-hop-cong-trinh` — So sánh các công trình nghiên cứu liên quan (tác giả/năm, phạm vi sản phẩm, nền tảng/công nghệ, điểm nổi bật, hạn chế với chuỗi nhỏ).
  - Đoạn phân tích khoảng trống: nhiều nghiên cứu hướng tới chuỗi lớn hoặc đầu tư IoT đắt đỏ, chưa tối giản mô hình dữ liệu và quy trình nhập liệu phù hợp với hợp tác xã/hộ nông dân rau củ quy mô vừa và nhỏ tại Việt Nam (gắn với Thông tư 02/2024/TT-BKHCN).

---

## CHƯƠNG 3. PHƯƠNG PHÁP THỰC HIỆN (dự kiến 6–8 trang)

*Đoạn dẫn đầu chương (2–4 câu): Giới thiệu quy trình phân tích yêu cầu, đề xuất kiến trúc tổng quát, thiết kế mô hình dữ liệu, luồng nghiệp vụ và biện luận lựa chọn công nghệ cho chuỗi cung ứng rau củ quy mô vừa và nhỏ.*

### 3.1. Phân tích yêu cầu hệ thống
- **3.1.1. Các tác nhân trong chuỗi cung ứng:** Mô tả vai trò và quyền hạn của 6 tác nhân (Nông dân/Hợp tác xã, Cơ sở sơ chế – đóng gói, Đơn vị vận chuyển, Cửa hàng phân phối – bán lẻ, Cơ quan kiểm định/quản lý, Người tiêu dùng) `[@behnke2020; @tt02_2024]`.
  - *Hình dự kiến:* `fig:usecase` — Biểu đồ ca sử dụng (Use Case) tổng quát của hệ thống đề xuất.
- **3.1.2. Yêu cầu chức năng:** Nhóm theo các ca sử dụng cốt lõi (tạo lô và ghi nhật ký canh tác; ghi nhận sơ chế/đóng gói và sinh mã QR; cập nhật vận chuyển – bảo quản; xác nhận kiểm định; tra cứu công khai; truy vết và kích hoạt thu hồi sự cố).
- **3.1.3. Yêu cầu phi chức năng và tuân thủ pháp lý:** Toàn vẹn dữ liệu, phân quyền ghi theo tổ chức, bảo mật dữ liệu thương mại nhạy cảm (giá bán, danh sách khách hàng), chi phí vận hành thấp, giao diện đơn giản cho hộ nông dân, đáp ứng nguyên tắc "một bước trước – một bước sau" và định dạng mã truy vết theo Thông tư 02/2024/TT-BKHCN và chuẩn GS1 `[@gs1_epcis2022; @tt02_2024]`.

### 3.2. Kiến trúc tổng quát đề xuất
- **3.2.1. Tổng quan mô hình kiến trúc năm lớp:** Trình bày sơ đồ kiến trúc kế thừa từ khung kiến trúc của Feng et al. `[@feng2020]`, điều chỉnh gọn nhẹ cho chuỗi quy mô vừa và nhỏ.
  - *Hình dự kiến:* `fig:kien-truc-5-lop` — Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ.
- **3.2.2. Chức năng từng lớp và ánh xạ yêu cầu:** Mô tả chi tiết 5 lớp: (1) Lớp thu thập dữ liệu (nhập liệu di động tối giản, quét mã, hỗ trợ mở rộng cảm biến IoT ở mức khái niệm); (2) Lớp lưu trữ off-chain (CSDL quan hệ + IPFS lưu ảnh, phiếu kiểm định); (3) Lớp Blockchain (mạng Consortium Hyperledger Fabric, MSP, channel, chaincode); (4) Lớp ứng dụng (cổng web/di động phân vai); (5) Lớp truy xuất (mã QR trên bao bì dẫn tới lịch sử lô hàng) `[@androulaki2018; @benet2014]`.

### 3.3. Mô hình dữ liệu và luồng nghiệp vụ
- **3.3.1. Mô hình thực thể và phân tách dữ liệu on-chain/off-chain:** Thiết kế các thực thể chính (`LoRau`, `SuKienChuoi`, `ToChuc`, `ChungNhanKiemDinh`, `ThongSoVanChuyen`) theo tinh thần sự kiện EPCIS `[@gs1_epcis2022]`; phân định rõ trường nào lưu on-chain (mã lô, mã sự kiện, dấu thời gian, mã định danh tổ chức ký, giá trị băm SHA-256 của tệp/bản ghi off-chain, trạng thái lô) và trường nào lưu off-chain (ảnh chụp vườn/chứng nhận, nhật ký chi tiết, dữ liệu nhạy cảm) `[@benet2014]` (RQ4).
  - *Hình dự kiến:* `fig:mo-hinh-du-lieu` — Sơ đồ mô hình dữ liệu thực thể liên kết (ER) của hệ thống.
  - *Bảng dự kiến:* `tbl:phan-tach-du-lieu` — Bảng phân tách dữ liệu lưu trữ on-chain và off-chain kèm lý do.
- **3.3.2. Thiết kế hợp đồng thông minh (Chaincode) ở mức khái niệm:** Các hàm nghiệp vụ chính (`TaoLoRau`, `CapNhatSuKien`, `GanChungNhan`, `KichHoatThuHoi`, `TruyXuatLichSu`), cơ chế kiểm tra chuyển trạng thái hợp lệ và kiểm tra quyền MSP.
- **3.3.3. Luồng nghiệp vụ chính và cơ chế giảm thiểu rủi ro dữ liệu đầu vào:**
  - Mô tả từng bước ("Bước 1: ... Bước 2: ...") cho 3 luồng: (a) Ghi nhận sự kiện và bàn giao lô rau (áp dụng cơ chế **xác nhận hai bên — dual sign-off** khi chuyển giao để giảm rủi ro nhập sai); (b) Tra cứu nguồn gốc qua mã QR; (c) Truy vết và thu hồi khi phát hiện sự cố an toàn thực phẩm `[@caldarelli2020; @tt02_2024]` (RQ5).
  - *Hình dự kiến:* `fig:luong-ghi-nhan` — Sơ đồ tuần tự luồng ghi nhận sự kiện và xác nhận bàn giao lô rau.
  - *Hình dự kiến:* `fig:luong-thu-hoi` — Sơ đồ luồng tra cứu mã QR và truy vết thu hồi khi có sự cố.

### 3.4. Lý do lựa chọn công nghệ
- Thiết lập bảng chấm điểm/so sánh định tính dựa trên bộ tiêu chí từ mục 1.2 (quyền kiểm soát, chi phí giao dịch, hiệu năng/độ trễ, quyền riêng tư dữ liệu kinh doanh, mức độ phù hợp quy mô nhỏ) giữa: Public Blockchain (Ethereum), Consortium Blockchain (Hyperledger Fabric) và CSDL tập trung truyền thống `[@buterin2014; @androulaki2018; @caro2018; @demestichas2020]` (RQ3).
- Kết luận lựa chọn **Consortium Blockchain trên Hyperledger Fabric** kết hợp **IPFS + mã QR** (nhấn mạnh mô hình đồng vận hành nút mạng giữa hợp tác xã, đơn vị phân phối và cơ quan quản lý địa phương để chia sẻ chi phí).

---

## CHƯƠNG 4. ĐÁNH GIÁ VÀ THẢO LUẬN (dự kiến 4–6 trang)

*Đoạn dẫn đầu chương (2–4 câu): Nêu rõ phương pháp đánh giá định tính dựa trên kịch bản minh họa và bộ tiêu chí (không đo đạc sản phẩm thật), so sánh với hệ thống truyền thống, phân tích tính khả thi và thảo luận các vấn đề mở.*

### 4.1. Kịch bản minh họa
- **4.1.1. Bối cảnh lô rau minh họa:** Một lô **rau cải ngọt VietGAP** (mã lô `RC-HTX01-20261115-01`, khối lượng 200 kg) đi qua 5 chặng: Hợp tác xã nông nghiệp → Cơ sở sơ chế đóng gói → Đơn vị vận chuyển lạnh ngắn tuyến → Cửa hàng thực phẩm sạch → Người tiêu dùng.
- **4.1.2. Diễn biến ghi nhận dữ liệu và kịch bản sự cố thu hồi:**
  - Bảng mô phỏng các bản ghi sự kiện theo từng bước (ai thao tác, dữ liệu off-chain, giá trị băm và trạng thái ghi on-chain).
  - *Bảng dự kiến:* `tbl:kich-ban-lo-rau` — Minh họa chuỗi bản ghi sự kiện của lô rau cải ngọt trên hệ thống đề xuất.
  - Kịch bản giả định phát hiện dư lượng vượt ngưỡng tại một cửa hàng: cách truy vết ngược mã lô và khoanh vùng đúng các túi rau cùng lô thay vì thu hồi toàn bộ quầy hàng.

### 4.2. So sánh với hệ thống truy xuất truyền thống
- Đối chiếu mô hình đề xuất với hệ thống sổ sách giấy/Excel và hệ thống CSDL tập trung theo 6 tiêu chí: tính minh bạch, khả năng chống sửa đổi dữ liệu sau ghi, tốc độ truy vết khi có sự cố (liên hệ đối chiếu từ tài liệu thí điểm Walmart/IBM `[@kamath2018]`), quyền riêng tư thương mại, chi phí đầu tư ban đầu và độ phức tạp vận hành `[@feng2020; @tasic2025]` (RQ1, RQ2).
  - *Bảng dự kiến:* `tbl:so-sanh-truyen-thong` — So sánh mô hình đề xuất với hệ thống truy xuất nguồn gốc truyền thống.

### 4.3. Đánh giá tính khả thi
- **4.3.1. Khả thi về kỹ thuật và chi phí:** Phân tích bài toán chi phí hạ tầng nút mạng, bảo trì phần mềm, in ấn tem QR đối với mặt hàng biên lợi nhuận thấp như rau củ tươi; đề xuất mô hình chia sẻ hạ tầng qua Hợp tác xã hoặc nền tảng dịch vụ dùng chung `[@pham2020; @tasic2025; @feng2020]` (RQ6).
- **4.3.2. Khả thi về pháp lý và tiêu chuẩn:** Đối chiếu sự tương thích với Luật An toàn thực phẩm 55/2010/QH12 `[@luat_attp2010]`, Đề án 100 `[@qd100_2019]` và Thông tư 02/2024/TT-BKHCN `[@tt02_2024]`; lưu ý điểm cần chuẩn hóa về định danh điện tử và kết nối Cổng thông tin quốc gia.
- **4.3.3. Khả thi về tổ chức và chấp nhận của người dùng:** Trình độ sử dụng công nghệ của nông dân, thói quen ghi chép thủ công, động lực kinh tế khi tham gia hệ thống và nhu cầu kiểm chứng thật sự của người tiêu dùng `[@kamilaris2019; @behnke2020; @pham2020]` (RQ6).

### 4.4. Thảo luận
- **4.4.1. Giới hạn thực sự của Blockchain trong bài toán rau củ:** Khẳng định lại Blockchain chỉ bảo đảm tính bất biến *sau khi dữ liệu được ghi*, không tự ngăn chặn được việc tráo hàng hay sao chép mã QR ở thế giới vật lý `[@tasic2025; @behnke2020]` (RQ2).
- **4.4.2. Bài toán độ tin cậy dữ liệu đầu vào và niềm tin vào người nhập liệu:** Phân tích sâu cơ chế kết hợp kỹ thuật (xác nhận hai bên, nhật ký ảnh kèm dấu thời gian, cảm biến chi phí thấp) với kiểm tra chéo từ hợp tác xã và cơ quan kiểm định nhằm giảm thiểu bài toán Oracle `[@caldarelli2020]` (RQ5).
- **4.4.3. Hạn chế của phạm vi đánh giá:** Ghi nhận thẳng thắn rằng các đánh giá được rút ra từ phân tích thiết kế và kịch bản lý tưởng, chưa được kiểm chứng bằng thử nghiệm thực tế với hộ nông dân và người tiêu dùng, cũng như chưa có số liệu đo hiệu năng hệ thống thực.

---

## CHƯƠNG 5. KẾT LUẬN (dự kiến 2–3 trang)

*Đoạn dẫn đầu chương (2–4 câu): Tóm tắt toàn bộ quá trình nghiên cứu, đánh giá mức độ đạt được của các mục tiêu, tổng kết ưu điểm, hạn chế và hướng phát triển tiếp theo.*

### 5.1. Kết luận
- Đối chiếu trực tiếp một-một với 4 mục tiêu ở mục 1.3 (M1 → Chương 2; M2 → mục 2.4–2.5; M3 → Chương 3; M4 → Chương 4), trả lời ngắn gọn từng câu hỏi nghiên cứu RQ1–RQ6.

### 5.2. Ưu điểm
- Gạch đầu dòng (mỗi ý một câu hoàn chỉnh): kiến trúc gọn nhẹ phù hợp chuỗi nhỏ; phân tách rõ on-chain/off-chain; tuân thủ chuẩn GS1 và Thông tư 02/2024/TT-BKHCN; đánh giá khách quan cả kỹ thuật lẫn rào cản thực tế.

### 5.3. Hạn chế
- Gạch đầu dòng (mỗi ý một câu hoàn chỉnh): mới dừng ở thiết kế mức khái niệm, chưa triển khai nguyên mẫu chạy thật; chưa giải quyết triệt để liên kết vật lý – số (nguy cơ đánh tráo tem QR); phụ thuộc vào mức độ trung thực của khâu nhập liệu thủ công; chưa đo lường chi phí vận hành thực tế tại hợp tác xã Việt Nam.

### 5.4. Hướng phát triển
- Đối ứng từng hạn chế ở mục 5.3: xây dựng bản mẫu (prototype) thử nghiệm trên Hyperledger Fabric và IPFS tại một hợp tác xã; tích hợp mã QR động/chống sao chép và cảm biến IoT giá rẻ; hoàn thiện API đồng bộ với Cổng thông tin truy xuất nguồn gốc quốc gia; khảo sát thực địa chi phí – lợi ích với hộ nông dân và người tiêu dùng.

---

## Tổng hợp Hình vẽ, Bảng biểu và Từ viết tắt dự kiến

### Danh mục hình vẽ dự kiến (8 hình — tự vẽ bằng script Python, nền trắng, nét đen)
1. `fig:chuoi-rau-cu` (Chương 2) — Sơ đồ chuỗi cung ứng rau củ quy mô vừa và nhỏ
2. `fig:cau-truc-blockchain` (Chương 2) — Cấu trúc liên kết khối trong sổ cái Blockchain
3. `fig:onchain-offchain` (Chương 2) — Mô hình liên kết lưu trữ off-chain (IPFS) và on-chain
4. `fig:usecase` (Chương 3) — Biểu đồ ca sử dụng tổng quát của hệ thống đề xuất
5. `fig:kien-truc-5-lop` (Chương 3) — Kiến trúc tổng quát năm lớp của hệ thống truy xuất nguồn gốc rau củ
6. `fig:mo-hinh-du-lieu` (Chương 3) — Sơ đồ mô hình dữ liệu thực thể liên kết của hệ thống
7. `fig:luong-ghi-nhan` (Chương 3) — Sơ đồ tuần tự luồng ghi nhận sự kiện và xác nhận bàn giao lô rau
8. `fig:luong-thu-hoi` (Chương 3) — Sơ đồ luồng tra cứu mã QR và truy vết thu hồi khi có sự cố

*(Tổng cộng 8 hình vẽ tự tạo, phân bổ đều ở Chương 2 và Chương 3).*

### Danh mục bảng biểu dự kiến (6 bảng)
1. `tbl:phan-loai-blockchain` (Chương 2) — So sánh ba loại hình mạng Blockchain
2. `tbl:so-sanh-nen-tang` (Chương 2) — So sánh một số nền tảng Blockchain cho truy xuất nguồn gốc
3. `tbl:tong-hop-cong-trinh` (Chương 2) — Tổng hợp và so sánh các công trình nghiên cứu liên quan
4. `tbl:phan-tach-du-lieu` (Chương 3) — Phân tách dữ liệu lưu trữ on-chain và off-chain
5. `tbl:kich-ban-lo-rau` (Chương 4) — Minh họa chuỗi bản ghi sự kiện của lô rau cải ngọt
6. `tbl:so-sanh-truyen-thong` (Chương 4) — So sánh mô hình đề xuất với hệ thống truy xuất truyền thống

### Từ viết tắt dự kiến (cập nhật vào `src/meta.json` khi hoàn tất viết)
- `API`, `CSDL`, `EPCIS`, `ER`, `GLN`, `GS1`, `GTIN`, `HTX`, `IoT`, `IPFS`, `MSP`, `QR`, `RFID`, `TCVN`, `VietGAP` (chỉ giữ lại các từ xuất hiện từ 3 lần trở lên trong bài thật).
