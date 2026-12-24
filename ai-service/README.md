# GreenTrace AI — CPU, Python 3.12

Các lệnh dưới đây chạy trong Git Bash, tại `ai-service/`. Chạy API và pytest với checkpoint có sẵn không cần tải lại ảnh hay truy cập mạng ngoài.

```bash
C:/Users/minhl/AppData/Local/Programs/Python/Python312/python.exe -m venv .venv
P=.venv/Scripts/python
$P -m pip install --no-compile -r requirements.txt
$P -m pip check
$P -m pytest -q
$P -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Từ một cửa sổ thứ hai trong `ai-service/`:

```bash
curl -fsS http://127.0.0.1:8000/health
.venv/Scripts/python scripts/smoke.py
```

`smoke.py` ghi thời gian HTTP thực, xác minh mã băm trọng số, lưu ảnh Grad-CAM từ API và thử cả tệp hỏng lẫn ảnh mờ. `POST /api/v1/classify` nhận multipart `image` (JPEG, PNG hoặc WebP, tối đa 10 MiB, mỗi cạnh ≥128 px, tối đa 32 triệu pixel) và `vegetableType` (`tomato`, `potato`, `capsicum`, `cucumber`). Loại rau chỉ là ngữ cảnh, không dùng để tính điểm. Ảnh có độ lệch chuẩn sáng <10 hoặc phương sai Laplacian <35 bị từ chối (422).

`p = P(fresh)`: từ 0,8 là LOAI_1, từ 0,5 đến dưới 0,8 là LOAI_2, còn lại LOAI_BO. `qualityScore=round(100*p)`; độ tin cậy `max(p,1-p)` dưới 0,8 cần kiểm tra thủ công. Grad-CAM lấy gradient logit lớp dự đoán theo đầu ra khối tích chập cuối, trung bình theo không gian, tổng có trọng số, ReLU và chồng JET 40% lên ảnh gốc 224×224.

## Tái lập từ dữ liệu gốc

Xem [DATASET.md](DATASET.md) về nguồn, loại trùng và giới hạn. Lệnh train cần tải trọng số ImageNet từ torchvision khi cache trống. Huấn luyện lại sẽ thay checkpoint; dừng dịch vụ trước, sau đó chạy lại đánh giá, xác minh mẫu và khởi động lại API. Không dùng các ảnh demo để chọn checkpoint.

```bash
P=.venv/Scripts/python
Z=C:/Users/minhl/AppData/Local/GreenTrace/vegetables.zip
$P scripts/prepare.py "$Z"
$P -u scripts/train.py | tee ../specs/artifacts/ai-training.log
$P scripts/evaluate.py
$P scripts/demo.py "$Z"
$P scripts/demo.py "$Z" --select 21 15 8 6
```

Xem các bảng đối chiếu ảnh và Grad-CAM tạo dưới `data/*.jpg`. Chọn lần lượt cà chua tươi, dưa chuột tươi, cà chua hỏng, khoai tây hỏng. Mỗi chỉ số là vị trí trên bảng của chính loại đó. `models/demo.json` lưu nguồn các mẫu đã chọn. Khi thay đổi môi trường hoặc dữ liệu, kiểm tra lại các chỉ số trước khi xuất.
