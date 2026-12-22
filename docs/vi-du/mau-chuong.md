# Giới thiệu

Chương này trình bày bối cảnh, mục tiêu và phạm vi của bài nghiên cứu.

## Bối cảnh

Chuỗi cung ứng rau củ gồm nhiều khâu do các chủ thể khác nhau quản lý [@tian2017]. Công nghệ Blockchain, được đề xuất lần đầu trong [@nakamoto2008], cung cấp sổ cái phân tán bất biến.

### Vấn đề cần giải quyết

Các vấn đề chính gồm:

- Thiếu minh bạch về nguồn gốc.
- Dữ liệu phân mảnh giữa các bên.

#### Phạm vi

Xem sơ đồ chuỗi ở hình @fig:chuoi và bảng @tbl:sosanh.

![Sơ đồ chuỗi cung ứng rau củ](assets/hinh-mau.png){#fig:chuoi width=14}

Table: So sánh một số nền tảng blockchain {#tbl:sosanh}
| Nền tảng | Loại | Ghi chú |
|---|---|---|
| Ethereum | Public | Chi phí giao dịch cao |
| Hyperledger Fabric [@androulaki2018] | Consortium | Phân quyền theo tổ chức |

# Cơ sở lý thuyết

Chương này trình bày cơ sở lý thuyết.

## Hàm băm

Giá trị băm được tính theo công thức @eq:hash.

$$H = \text{SHA256}(m)$$ {#eq:hash}

1. Bước một.
2. Bước hai.

![Hình thứ hai](assets/hinh-mau.png){#fig:hai width=10}

#* PHỤ LỤC

Nội dung phụ lục.
