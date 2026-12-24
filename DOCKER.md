# Chạy GreenTrace AI bằng Docker Desktop

Mở PowerShell tại thư mục gốc `D:\CĐKTPM\GreenTrace-AI`, không phải `infra`. Bật Docker Desktop (Linux containers). Các lệnh dưới đây dành cho mạng Fabric đã khởi tạo trên máy này. Không cần mở Hermes, Node hay Python trên Windows để chạy dịch vụ.

```powershell
docker compose up -d --wait
docker compose ps
```

Mở http://localhost:3001/login hoặc http://localhost:3001/trace/RC-COOP01-20261115-01. Cổng 3000 thuộc Camel. API ở 4000, AI ở 8000. Chỉ các cổng trên loopback được công bố. Docker Desktop hiển thị các dịch vụ trong nhóm `greentrace`. Đăng nhập lại sau khi khởi động lại API vì khóa phiên thay đổi.

```powershell
# Tạm dừng và chạy lại, giữ container
docker compose stop
docker compose up -d --wait
# Hoặc gỡ container và mạng, giữ volume
docker compose down
```

Không dùng `down -v`, không xóa volume hoặc thư mục `infra/crypto`, `infra/identities`, `infra/runtime`. Chứng thư, mã gói chaincode và sổ cái phải thuộc cùng mạng. Để chạy trên máy mới, thực hiện cấp phát và triển khai lần đầu theo `infra/README.md` trước khi chạy Compose gốc. Clone Git không sao chép dữ liệu hay khóa riêng. Đừng chạy song song các máy chủ thủ công trong tài liệu từng dịch vụ.

## Kiểm tra và demo

```powershell
docker compose logs --tail 50 backend frontend ai-service
docker compose exec backend pnpm seed:demo
docker compose exec backend pnpm demo:tamper
docker compose exec backend pnpm demo:restore
```

Hai lệnh cuối chỉ dùng khi trình diễn sửa dữ liệu; luôn khôi phục lô 01 sau đó. Lệnh seed không tua ngược lịch sử. Chạy `docker compose up -d --build --wait` khi thay đổi mã nguồn. Trọng số đã huấn luyện nằm trong image AI, không huấn luyện lại khi khởi động. Backend chạy Prisma migrate deploy và dùng thư mục chứng thư chỉ đọc.

Kiểm thử sau khi seed (tạo lô thật mới, yêu cầu lô 02 vẫn chờ bàn giao):

```powershell
python infra/scripts/check-compose.py
docker compose exec backend pnpm test:e2e
docker compose exec backend pnpm test:demo
```

Để kiểm thử trình duyệt trên Windows dùng Edge, Node 22 và các thư viện Playwright trong `frontend` theo `frontend/README.md`. Từ gốc dự án chạy `pnpm.cmd --dir frontend test`. Không chạy đồng thời với `test:demo` vì cả hai đều kiểm tra sửa và khôi phục lô 01.
