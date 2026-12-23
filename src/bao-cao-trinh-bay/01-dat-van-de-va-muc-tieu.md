# Đặt vấn đề và mục tiêu nghiên cứu

- **Thực trạng chuỗi rau củ:** Rau củ tươi có thời gian bảo quản ngắn, dễ hư hỏng và đi qua nhiều khâu trung gian từ sản xuất, sơ chế đến phân phối. Các chuỗi vừa và nhỏ hiện chủ yếu ghi chép sổ giấy hoặc lưu trên cơ sở dữ liệu tập trung nên dữ liệu rời rạc, dễ bị chỉnh sửa và mất nhiều ngày truy tìm khi xảy ra sự cố. Đồng thời, khâu phân loại chất lượng rau củ tại cơ sở sơ chế vẫn thực hiện bằng cảm quan thủ công nên thiếu nhất quán và không để lại bằng chứng kiểm chứng cho người tiêu dùng.

![Luồng sản phẩm và luồng thông tin trong hệ thống truy xuất nguồn gốc nông sản (Nguồn: Demestichas et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-demestichas2020-fig1.png){#fig:chuoi-rau-cu width=13.5}

- **Khung pháp lý:** Luật An toàn thực phẩm số 55/2010/QH12 và Thông tư số 02/2024/TT-BKHCN quy định bắt buộc truy xuất theo nguyên tắc **"một bước trước – một bước sau"** (ghi rõ đơn vị liền kề giao hàng và đơn vị liền kề nhận hàng ở từng công đoạn).
- **Mục tiêu đề tài:** Thiết kế kiến trúc và xây dựng **ứng dụng web thử nghiệm** kết hợp **Blockchain liên minh (Hyperledger Fabric 2.5 LTS)**, lưu trữ ngoài chuỗi (**IPFS và PostgreSQL**), **mã QR** và **AI thị giác máy tính** phân loại chất lượng ngoại quan rau củ (Loại 1, Loại 2, Loại bỏ) kèm bản đồ nhiệt giải thích vùng lỗi **Grad-CAM**.
