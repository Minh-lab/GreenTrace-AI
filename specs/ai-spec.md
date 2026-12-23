# Đặc tả phân hệ AI phân loại chất lượng rau củ — GreenTrace AI

Tài liệu này quy định cách huấn luyện, đánh giá và vận hành dịch vụ **`ai-service/`** chạy thực tế trên `localhost`. **Cấm tuyệt đối** trả kết quả ngẫu nhiên, hardcode hoặc phân loại theo tên tệp ảnh.

---

## 1. Mục tiêu và nguyên tắc thiết kế

* **Nhiệm vụ duy nhất:** Phân loại chất lượng ngoại quan rau củ từ ảnh chụp và tạo bản đồ nhiệt **Grad-CAM** chỉ rõ vùng ảnh hưởng đến kết quả dự đoán.
* **Chạy hoàn toàn trên `localhost`:** Suy luận chạy ổn định trên CPU máy tính phổ thông (thời gian mục tiêu `< 1 giây/ảnh`), không gọi API đám mây hay dịch vụ AI trả phí bên ngoài.
* **Trung thực khoa học:** Mô hình huấn luyện trên tập dữ liệu ảnh rau củ mở có nhãn thật (`Fresh` vs `Rotten`), sau đó ánh xạ minh bạch theo ngưỡng xác suất sang 3 hạng nghiệp vụ (`LOAI_1`, `LOAI_2`, `LOAI_BO`).

---

## 2. Tập dữ liệu và chuẩn bị dữ liệu huấn luyện

### 2.1. Nhóm rau củ hỗ trợ
Tập trung vào **4 loại rau củ phổ biến** có sẵn ảnh rõ nét trong các bộ dữ liệu mở công khai (Kaggle / Roboflow / Hugging Face — ví dụ bộ *Fresh and Stale Images of Fruits and Vegetables* hoặc tương đương có nguồn trích dẫn rõ ràng):
1. `tomato` (Cà chua)
2. `potato` (Khoai tây)
3. `cucumber` (Dưa chuột)
4. `capsicum` hoặc `cabbage` (Ớt chuông hoặc Bắp cải / Cải xanh)

*(Lưu ý cho Hermes: Ghi rõ tên bộ dữ liệu, nguồn tải, tổng số ảnh mỗi lớp và tỷ lệ chia tập train/val/test vào tệp `ai-service/DATASET.md` và `specs/artifacts/ai-metrics.json` để trích dẫn trung thực trong Chương 4 báo cáo.)*

### 2.2. Chia tập dữ liệu & Tiền xử lý
* Tỷ lệ chia chuẩn (phân tầng theo lớp): **70% Train / 15% Validation / 15% Test** (tập Test tách riêng hoàn toàn, không dùng trong huấn luyện).
* Kích thước ảnh đầu vào chuẩn hóa: `224 × 224` RGB, chuẩn hóa theo giá trị trung bình và độ lệch chuẩn ImageNet.
* Tăng cường dữ liệu (chỉ áp dụng trên tập Train): lật ngang, xoay nhẹ (`±15°`), điều chỉnh nhẹ độ sáng/độ tương phản để tăng khả năng chống chịu điều kiện chụp thực tế.

---

## 3. Kiến trúc mô hình & Quy trình huấn luyện

* **Kiến trúc gốc (Backbone):** **MobileNetV3-Small** (hoặc **MobileNetV3-Large**) khởi tạo trọng số tiền huấn luyện (Transfer Learning từ ImageNet trong `torchvision`).
* **Lý do lựa chọn:** Nhẹ (vài MB), tốc độ suy luận nhanh trên CPU, đã có nguồn trích dẫn chính thức trong báo cáo (`Howard và cộng sự, 2019`) và hỗ trợ tốt lớp tích chập cuối để trích xuất Grad-CAM.
* **Bài toán đầu ra của mạng:** Phân loại độ tươi (`fresh` vs `rotten`) — hoặc đa lớp `(loại rau × tươi/hỏng)` nếu bộ dữ liệu cân bằng tốt. Khuyến nghị tối giản và ổn định nhất: phân loại **2 lớp chất lượng (`fresh`, `rotten`)** dùng chung cho 4 loại rau củ (kèm trường `vegetableType` gửi từ người dùng để lưu ngữ cảnh).
* **Quy tắc ánh xạ minh bạch sang 3 hạng nghiệp vụ:**
  * Gọi $p_{\text{fresh}} \in [0, 1]$ là xác suất mô hình dự đoán mẫu ở trạng thái tươi:
    - $p_{\text{fresh}} \ge 0,80 \Rightarrow$ **`LOAI_1`** (Tươi đạt chuẩn)
    - $0,50 \le p_{\text{fresh}} < 0,80 \Rightarrow$ **`LOAI_2`** (Trung bình / có dấu hiệu suy giảm ngoại quan nhẹ)
    - $p_{\text{fresh}} < 0,50 \Rightarrow$ **`LOAI_BO`** (Hư hỏng / úa / sâu bệnh — không đạt lưu thông)
  * `qualityScore = round(p_fresh * 100)` (thang điểm `0–100`).
  * `confidence = max(p_fresh, 1 - p_fresh)` (độ tin cậy `0–1`).
  * Nếu `confidence < 0,80`: đặt cờ `requiresManualReview = true` để giao diện nhắc nhân viên kiểm tra kỹ trước khi chốt.

---

## 4. Kiểm tra chất lượng ảnh đầu vào & Sinh ảnh Grad-CAM

### 4.1. Bộ lọc ảnh đầu vào (Pre-check)
Trước khi đưa ảnh vào mạng CNN, `ai-service` kiểm tra 3 điều kiện:
1. Định dạng hợp lệ: chỉ nhận `image/jpeg`, `image/png`, `image/webp`; dung lượng tối đa `10 MB`.
2. Độ phân giải tối thiểu: chiều rộng và chiều cao `≥ 128 px`.
3. Kiểm tra độ mờ (Variance of Laplacian trên OpenCV): nếu ảnh quá mờ (ví dụ phương sai `< 35.0`) hoặc ảnh toàn đen/toàn trắng (độ lệch chuẩn độ sáng `< 10.0`), trả HTTP `422 Unprocessable Entity` kèm thông báo tiếng Việt yêu cầu chụp lại rõ nét hơn.

### 4.2. Sinh bản đồ nhiệt Grad-CAM
* Lấy gradient từ lớp tích chập cuối cùng của `MobileNetV3` (theo Selvaraju và cộng sự, 2017) theo lớp có xác suất cao nhất (hoặc lớp `rotten` nếu ảnh bị chấm `LOAI_2`/`LOAI_BO` để khoanh rõ vùng hư hỏng).
* Chồng lớp bản đồ nhiệt (`cv2.COLORMAP_JET`, độ mờ `alpha = 0,4`) lên ảnh gốc kích thước `224 × 224` (hoặc giữ tỷ lệ ảnh gốc) và mã hóa sang ảnh PNG (`base64`) trả về cùng JSON để Backend lưu lên IPFS.

---

## 5. Hợp đồng API của `ai-service` (`http://localhost:8000`)

### 5.1. `GET /health`
Trả về trạng thái sẵn sàng của dịch vụ, tên mô hình, `modelVersion` và `weightsSha256`.

### 5.2. `POST /api/v1/classify`
* **Content-Type:** `multipart/form-data`
* **Tham số:**
  - `image`: Tệp ảnh rau củ (`JPEG`/`PNG`/`WEBP`)
  - `vegetableType`: Chuỗi loại rau (`tomato`, `potato`, `cucumber`, `capsicum`/`cabbage`)
* **Phản hồi thành công (`200 OK`):**
```json
{
  "aiGrade": "LOAI_1",
  "qualityScore": 92,
  "confidence": 0.924,
  "probabilities": {
    "fresh": 0.924,
    "rotten": 0.076
  },
  "requiresManualReview": false,
  "modelName": "mobilenet_v3_small",
  "modelVersion": "v1.0.0",
  "weightsSha256": "e3b0c442...",
  "inferenceTimeMs": 42,
  "gradcamPngBase64": "iVBORw0KGgoAAAANSUhEUgAA..."
}
```
* **Phản hồi lỗi ảnh không đạt (`422 Unprocessable Entity`):**
```json
{
  "code": "INVALID_IMAGE_QUALITY",
  "message": "Ảnh bị mờ hoặc thiếu sáng, vui lòng chụp lại rõ nét hơn."
}
```

---

## 6. Kịch bản đánh giá & Xuất tệp số liệu cho Chương 4

Script `ai-service/scripts/evaluate.py` bắt buộc chạy trên tập **Test** đã tách riêng và xuất tự động 2 tệp vào `specs/artifacts/`:
1. `specs/artifacts/ai-metrics.json`: chứa tổng số ảnh train/val/test, cấu hình huấn luyện (epoch, batch size, learning rate, optimizer), **Accuracy, Precision, Recall, F1-score**, thời gian suy luận trung bình trên CPU (ms/ảnh) và `weightsSha256`.
2. `specs/artifacts/confusion-matrix.png`: biểu đồ ma trận nhầm lẫn rõ nét (nền trắng, chữ tối thiểu 11 pt) sẵn sàng chèn vào Chương 4 báo cáo.
