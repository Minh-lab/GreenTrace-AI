# GreenTrace — dữ liệu phân loại ngoại quan

Nguồn: [Fruits and Vegetables Dataset — muhriddinmuxiddinov, Kaggle](https://www.kaggle.com/datasets/muhriddinmuxiddinov/fruits-and-vegetables-dataset), CC0. SHA-256 của `vegetables.zip`: `5a9ea58b5d1181a659c97a61812cb4463dd10e52a06f4a4362f59031e2a9792a`.

Chỉ đọc `Vegetables/{Fresh,Rotten}{Tomato,Potato,Cucumber,Bellpepper}`; Bellpepper được gọi là `capsicum` trong API. Không suy diễn nhãn mới. Các cột ghi **fresh / rotten**.

| Loại | Gốc | Train | Validation | Test |
|---|---:|---:|---:|---:|
| Cà chua | 604 / 596 | 408 / 331 | 88 / 71 | 87 / 71 |
| Khoai tây | 615 / 585 | 312 / 296 | 66 / 64 | 67 / 63 |
| Dưa chuột | 608 / 593 | 229 / 148 | 49 / 32 | 49 / 32 |
| Ớt chuông | 611 / 591 | 307 / 264 | 66 / 56 | 66 / 57 |
| Tổng số ảnh | 4.803 | 2.295 | 492 | 492 |

Trước khi chia, loại 139 bản trùng SHA-256, 800 ảnh có cạnh dưới 128 px và 585 ảnh gần trùng. Duyệt theo thứ tự xáo trộn có seed 42, so trên cả tám nhóm: loại nếu khoảng cách Hamming ≤ 6 so với pHash của một ảnh đã giữ hoặc bản xoay bội 90°/phản chiếu của nó. Hash dùng khối DCT 8×8 tần số thấp trên ảnh xám 32×32, ngưỡng trung vị. Đây là bộ lọc gần đúng, không bảo đảm loại hết các góc chụp cùng mẫu vật. Còn 3.279 ảnh (1.794 fresh, 1.485 rotten); chia 70/15/15 theo từng cặp loại rau và nhãn, làm tròn theo nhóm. `data/split.json` lưu tên nguồn và mã băm từng ảnh. Ảnh RGB 224×224 lưu cache PNG cục bộ, chuẩn hóa ImageNet trước khi qua mạng.

## Huấn luyện và đánh giá

MobileNetV3-Small khởi tạo từ torchvision ImageNet1K_V1, cố định backbone kể cả BatchNorm. Mỗi ảnh train cho một vector 576 chiều nguyên bản và hai vector tăng cường (lật ngang ngẫu nhiên, xoay ±15°, sáng/tương phản ±12%). Huấn luyện dropout 0,2 + tuyến tính hai đầu ra bằng AdamW và cross entropy. Chọn checkpoint có loss validation thấp nhất, không dựa vào test. Cấu hình và lịch sử: `models/training.json`.

Đánh giá toàn bộ test, kể cả ảnh không qua bộ lọc độ mờ của API. Precision, recall, F1 lấy trung bình không trọng số giữa hai lớp. Thời gian CPU đo từng ảnh sau warmup, không tính giải mã và Grad-CAM. Xem `../specs/artifacts/ai-metrics.json`. Ảnh trình diễn được chọn theo dự đoán sau khi khóa trọng số, không đại diện cho tỷ lệ đúng. `models/demo.json` ghi đường dẫn ảnh nguồn; ảnh mờ là bản Gaussian blur của ảnh cà chua tươi. Grad-CAM là vùng ảnh ảnh hưởng đến quyết định, không phải phân đoạn bệnh. Xác suất softmax chưa hiệu chuẩn; hạng theo ngưỡng chỉ phản ánh ngoại quan, không xác nhận an toàn thực phẩm.
