# Kết quả tìm hiểu cơ sở lý thuyết

- **Blockchain và loại mạng phù hợp:** Là sổ cái phân tán liên kết khối bằng mã băm mật mã (`Prev_Hash`), cây Merkle và chữ ký số [@nakamoto2008]. Trong ba loại mạng, **Consortium Blockchain** (liên minh phân quyền) phù hợp nhất cho chuỗi rau củ nhỏ vì nhiều tổ chức cùng giám sát nhưng vẫn bảo mật thông tin kinh doanh và không phát sinh phí gas biến động như mạng công khai.
- **Lưu trữ kết hợp on-chain/off-chain và mã QR:** Sổ cái chỉ lưu siêu dữ liệu gọn và mã băm; ảnh vườn rau, bản quét VietGAP lưu ngoài chuỗi trên **IPFS** [@benet2014] định danh bằng mã `CID` để đối chiếu toàn vẹn. Tem **mã QR** được chọn làm phương án gắn nhãn chính nhờ chi phí thấp, đáp ứng TCVN 13275:2020; cảm biến IoT chỉ đặt giao diện chờ mở rộng.
- **Bài toán dữ liệu đầu vào (Oracle):** Blockchain chỉ bảo vệ dữ liệu *sau khi đã ghi*, không tự kiểm chứng được thông tin nhập ban đầu [@caldarelli2020]. Trong mạng phân quyền, rủi ro khai gian giảm đáng kể nhờ định danh tổ chức rõ ràng và cơ chế kiểm tra chéo.

Table: So sánh các nền tảng Blockchain cho truy xuất nguồn gốc {#tbl:so-sanh-nen-tang}
| Tiêu chí | Ethereum (mạng chính) | Hyperledger Fabric | Hyperledger Sawtooth |
|---|---|---|---|
| Loại mạng | Công khai (Public) | Liên minh phân quyền (Consortium) | Liên minh / Tư nhân |
| Tài khoản & bảo mật | Ẩn danh; công khai toàn mạng | Định danh MSP; hỗ trợ kênh riêng | Khóa mạng; hỗ trợ hạn chế hơn |
| Phí giao dịch | Phí gas biến động | Không có phí tiền mã hóa | Không có phí tiền mã hóa |
| Ứng dụng thực tế | Cao trong nghiên cứu | Rất cao (IBM Food Trust [@kamath2018]) | Trung bình, chủ yếu thử nghiệm |

- **Khoảng trống từ các công trình liên quan:** Các nghiên cứu đi trước (Tian 2016; Feng et al. 2020 [@feng2020]; Behnke & Janssen 2020 [@behnke2020]; Phạm Hải Vũ 2020 [@pham2020]; Tasic et al. 2025 [@tasic2025]) chủ yếu hướng tới chuỗi lớn dùng RFID/IoT đắt tiền, chưa tối giản thao tác nhập liệu cho hộ nông dân nhỏ và chưa gắn trực tiếp Thông tư số 02/2024/TT-BKHCN vào mô hình Consortium Blockchain dùng IPFS và mã QR.
