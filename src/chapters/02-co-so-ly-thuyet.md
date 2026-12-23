# Cơ sở lý thuyết

Để xây dựng mô hình truy xuất nguồn gốc và phân loại chất lượng phù hợp cho chuỗi rau củ quy mô nhỏ, tôi hệ thống hóa các khái niệm nền tảng về truy xuất thực phẩm, công nghệ Blockchain, lưu trữ ngoài chuỗi, mã QR và trí tuệ nhân tạo (Artificial Intelligence, AI) trong phân loại nông sản. Bên cạnh đó, việc khảo sát các nền tảng và công trình nghiên cứu đi trước giúp nhận diện rõ những khoảng trống kỹ thuật cần giải quyết.

## Truy xuất nguồn gốc thực phẩm và rau củ

Việc tìm hiểu khái niệm truy xuất nguồn gốc, đặc điểm lưu thông của rau củ tươi và các bất cập trong cách quản lý hiện nay tạo nền móng cho bước thiết kế hệ thống.

### Khái niệm và đặc thù chuỗi cung ứng rau củ

Theo Luật An toàn thực phẩm số 55/2010/QH12, truy xuất nguồn gốc thực phẩm là việc truy tìm quá trình hình thành và lưu thông của thực phẩm. Tương tự, tổ chức chuẩn hóa quốc tế GS1 định nghĩa hệ thống truy xuất cần theo dõi được hành trình xuôi từ nơi sản xuất đến điểm bán, đồng thời truy ngược được từ sản phẩm cuối về đúng lô nguyên liệu ban đầu.

Trong thực tế sản xuất hiện nay, rau củ tươi có thời gian bảo quản ngắn, dễ hư hỏng theo nhiệt độ và chủ yếu do các hộ nông dân, hợp tác xã (HTX) quy mô nhỏ canh tác. Quá trình thu gom, sơ chế, phân loại, đóng gói và vận chuyển diễn ra liên tục qua nhiều khâu trung gian, như minh họa ở hình @fig:chuoi-rau-cu.

![Luồng sản phẩm và luồng thông tin trong hệ thống truy xuất nguồn gốc nông sản (Nguồn: Demestichas et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-demestichas2020-fig1.png){#fig:chuoi-rau-cu width=15}

Hình @fig:chuoi-rau-cu cho thấy chuỗi cung ứng đi qua năm khâu cơ bản gồm sản xuất tại hộ nông dân hoặc HTX (Production), sơ chế đóng gói (Processing), vận chuyển (Transportation), bán lẻ (Retailing) và tiêu dùng (Consuming). Trong khi luồng sản phẩm di chuyển một chiều từ nơi trồng tới bàn ăn, luồng thông tin lại diễn ra hai chiều giữa các khâu để vừa ghi nhận dữ liệu xuôi, vừa hỗ trợ truy ngược nguồn gốc khi cần kiểm tra hoặc thu hồi.

### Hạn chế của hệ thống truy xuất truyền thống

Hiện nay, nhiều chuỗi rau củ quy mô nhỏ vẫn ghi chép bằng sổ giấy, bảng tính rời rạc hoặc lưu trên cơ sở dữ liệu (CSDL) tập trung của một đơn vị duy nhất, đồng thời phân loại chất lượng chủ yếu bằng mắt thường. Tổng hợp tài liệu cho thấy cách làm truyền thống tồn tại năm hạn chế chính:

- **Dữ liệu rời rạc:** Mỗi khâu lưu thông tin theo mẫu riêng, không kết nối với nhau nên rất khó đối chiếu khi rau đi qua nhiều trung gian.
- **Rủi ro lưu trữ tập trung:** Dữ liệu đặt trên máy chủ của một bên duy nhất khiến cả hệ thống dễ bị gián đoạn khi máy chủ gặp sự cố, đồng thời tính trung thực phụ thuộc vào người quản trị.
- **Dễ bị sửa đổi và làm giả:** Người quản trị CSDL tập trung có thể tự ý chỉnh sửa ngày thu hoạch hoặc nhật ký canh tác mà các bên khác khó phát hiện; tem mã phản hồi nhanh (Quick Response, QR) tĩnh cũng dễ bị sao chép và dán lên lô rau không rõ nguồn gốc.
- **Phân loại chất lượng thiếu nhất quán và truy tìm chậm:** Việc đánh giá độ tươi, vết dập bằng cảm quan dễ sai lệch giữa các nhân viên và không để lại bằng chứng hình ảnh rõ ràng. Khi xảy ra sự cố, theo thí điểm của Walmart trước khi dùng Blockchain, việc lần theo giấy tờ để tìm nguồn gốc một lô nông sản tươi có thể mất tới 7 ngày, quá chậm so với thời gian tươi ngon ngắn ngủi của rau củ.
- **Thiếu tin cậy giữa các bên:** Người mua và đối tác khó tin tưởng thông tin do một đơn vị tự công bố, trong khi các cơ sở nhỏ lại ngại đưa dữ liệu kinh doanh lên hệ thống riêng của đối tác lớn.

## Công nghệ Blockchain

Trước khi chọn giải pháp kỹ thuật cho bài toán trên, cần nắm rõ cách tổ chức dữ liệu, cơ chế thống nhất giữa các máy chủ, hợp đồng thông minh, phân loại mạng và giới hạn thực tế của Blockchain.

### Khái niệm và cấu trúc sổ cái phân tán

Blockchain là một sổ cái phân tán (distributed ledger) chạy trên nhiều máy tính (node) cùng kết nối trong mạng, trong đó dữ liệu được gom thành từng khối (block) nối tiếp nhau theo thời gian. Công nghệ này xuất hiện lần đầu trong bài viết của Satoshi Nakamoto (người công bố sách trắng Bitcoin, đặt nền móng cho công nghệ Blockchain) năm 2008 và sau đó được mở rộng sang nhiều lĩnh vực quản lý chuỗi cung ứng.

Độ an toàn của Blockchain dựa vào hàm băm mật mã (hash), cây Merkle và chữ ký số. Mỗi khối lưu thời gian tạo khối, mã tóm tắt các giao dịch (gốc cây Merkle) và giá trị băm của khối liền trước.

![Cấu trúc liên kết khối và cây Merkle trong sổ cái Blockchain (Nguồn: Matthäus Wander, Wikimedia Commons, CC BY-SA 3.0)](../../assets/minh-hoa/chuong-2/wikimedia-blockchain-block.png){#fig:cau-truc-blockchain width=14.5}

Như thể hiện ở hình @fig:cau-truc-blockchain, mỗi khối (Block 10, Block 11, Block 12) đều gắn với khối trước thông qua trường `Prev_Hash`, trong khi các giao dịch (`Tx0` đến `Tx3`) được băm gom lên gốc `Tx_Root`. Nếu một bên tự ý sửa thông tin ở khối cũ, giá trị băm của khối đó lập tức thay đổi và không còn khớp với các khối phía sau. Nhờ bản sao sổ cái được lưu đồng bộ trên nhiều máy của các bên độc lập, mọi hành vi chỉnh sửa trái phép dữ liệu quá khứ đều dễ dàng bị phát hiện. Với chuỗi cung ứng rau củ, cơ chế chỉ cho phép ghi mới mà không sửa dữ liệu cũ giúp giữ nguyên lịch sử canh tác, phân loại và kiểm định sau khi đã công bố.

### Cơ chế đồng thuận và hợp đồng thông minh

Vì không có máy chủ trung tâm quyết định dữ liệu nào đúng, các nút trong mạng Blockchain cần cơ chế đồng thuận (consensus mechanism) để thống nhất bản ghi chung. Các mạng mở như Bitcoin dùng cơ chế đào khối (Proof of Work, PoW) tốn nhiều điện năng và xử lý chậm. Ngược lại, các mạng dành cho doanh nghiệp ưu tiên những cơ chế gọn nhẹ như Raft hoặc PBFT để xác nhận giao dịch nhanh và tiết kiệm tài nguyên.

Hợp đồng thông minh (smart contract) là đoạn chương trình lưu trên sổ cái và tự động thực thi khi đủ điều kiện đặt trước, được phổ biến từ nền tảng Ethereum của Vitalik Buterin (lập trình viên và nhà đồng sáng lập Ethereum). Trong Hyperledger Fabric (nền tảng sổ cái phân tán mã nguồn mở, có cấp phép, được thiết kế cho doanh nghiệp thuộc hệ sinh thái Linux), phần này gọi là chaincode và viết được bằng các ngôn ngữ phổ biến như Go, Java hoặc TypeScript. Với truy xuất nguồn gốc rau củ, hợp đồng thông minh giúp kiểm tra đúng tổ chức mới được ghi dữ liệu, chặn sai sót trình tự (chẳng hạn không cho đóng gói nếu lô rau chưa qua phân loại đạt chuẩn) và tự động khóa hoặc gắn cờ thu hồi khi có kết quả kiểm định không đạt.

### Phân loại mạng Blockchain

Dựa vào quyền tham gia mạng và quyền xem dữ liệu, Blockchain chia thành ba loại: công khai (Public), riêng tư (Private) và liên minh có phân quyền (Consortium).

Table: So sánh ba loại hình mạng Blockchain {#tbl:phan-loai-blockchain}
| Tiêu chí | Public Blockchain | Private Blockchain | Consortium Blockchain |
|---|---|---|---|
| Ai được tham gia mạng | Mở cho bất kỳ ai trên Internet | Chỉ một tổ chức duy nhất quản lý | Nhóm các đơn vị đã xác thực cùng tham gia |
| Quyền xem dữ liệu | Mọi giao dịch đều công khai | Chỉ nội bộ tổ chức xem được | Phân quyền theo vai trò và kênh riêng |
| Cơ chế đồng thuận | PoW, PoS (tốn tài nguyên) | Gọn nhẹ trong nội bộ | Raft, PBFT (nhanh, ít tốn tài nguyên) |
| Tốc độ xử lý | Chậm, độ trễ cao | Nhanh, độ trễ thấp | Nhanh, độ trễ thấp |
| Chi phí giao dịch | Có phí giao dịch (gas) biến động | Không có phí tiền mã hóa | Không có phí tiền mã hóa, chia sẻ phí máy chủ |

Từ bảng @tbl:phan-loai-blockchain có thể thấy Public Blockchain khó áp dụng cho rau củ quy mô nhỏ vì phí giao dịch thay đổi liên tục và dễ lộ thông tin kinh doanh, còn Private Blockchain do một đơn vị nắm toàn quyền lại không tạo được sự tin tưởng chung. Trong khi đó, Consortium Blockchain cân bằng được cả hai yếu tố: nhiều đơn vị cùng giám sát dữ liệu nhưng vẫn kiểm soát được quyền truy cập và ổn định chi phí vận hành.

### Vai trò và giới hạn của Blockchain trong truy xuất rau củ

Khi đánh giá ứng dụng của Blockchain vào chuỗi cung ứng rau củ, cần xem xét khách quan cả lợi ích lẫn giới hạn thực tế. Công nghệ này phát huy hiệu quả rõ rệt trong việc ngăn chặn sửa đổi dữ liệu sau khi ghi, tạo sổ cái dùng chung giữa các bên có mức độ tin cậy hạn chế và rút ngắn đáng kể thời gian truy tìm khi xảy ra sự cố an toàn thực phẩm.

Tuy nhiên, Blockchain không giải quyết được mọi vấn đề. Công nghệ này chỉ bảo đảm dữ liệu **sau khi đã đưa lên chuỗi** không bị thay đổi, chứ không thể tự kiểm tra tính đúng đắn của thông tin nhập vào ban đầu, cũng không tự ngăn chặn được hành vi đánh tráo sản phẩm hay sao chép tem QR ngoài thực tế. Bên cạnh đó, hệ thống vẫn cần quy trình làm việc rõ ràng, cơ chế đối chiếu độc lập và động lực tham gia từ các bên mới có thể vận hành bền vững.

## Lưu trữ on-chain/off-chain, IoT và mã QR

Để vận hành gọn nhẹ trong điều kiện nguồn lực hạn chế của chuỗi cung ứng nhỏ, Blockchain cần đi kèm với kho lưu trữ ngoài chuỗi, nhãn mã QR và phương án thu thập dữ liệu phù hợp.

### Mô hình lưu trữ kết hợp on-chain và off-chain với IPFS

Trong các hệ thống ứng dụng Blockchain, lưu trữ dữ liệu được chia thành hai hình thức cơ bản là lưu trữ trên chuỗi (on-chain) và lưu trữ ngoài chuỗi (off-chain). **Lưu trữ on-chain** là việc ghi dữ liệu trực tiếp vào các khối của sổ cái Blockchain; dữ liệu này được sao chép trên tất cả các nút mạng và có tính bất biến cao, nhưng bị giới hạn về dung lượng cũng như tốc độ xử lý. Ngược lại, **lưu trữ off-chain** là việc giữ các tệp dữ liệu dung lượng lớn (như ảnh chụp vườn rau, ảnh mẫu kiểm tra chất lượng, bản quét chứng nhận VietGAP, nhật ký chi tiết) trên hệ thống lưu trữ bên ngoài sổ cái, còn trên Blockchain chỉ lưu đường dẫn và giá trị băm để kiểm chứng toàn vẹn.

Một giải pháp lưu trữ off-chain phổ biến là Hệ thống Tệp Liên hành tinh (InterPlanetary File System, IPFS) do Juan Benet (nhà khoa học máy tính, người sáng lập Protocol Labs và thiết kế IPFS) đề xuất năm 2014. Đây là hệ thống lưu trữ tệp phân tán ngang hàng, trong đó mỗi tệp được định danh bằng chính giá trị băm mật mã sinh ra từ nội dung của nó, gọi là mã định danh nội dung (Content Identifier, CID). Nếu nội dung tệp bị chỉnh sửa dù chỉ một ký tự, mã CID tương ứng sẽ thay đổi hoàn toàn.

![Cơ chế kết nối lưu trữ on-chain trên Blockchain và off-chain trên IPFS (Nguồn: Prashar et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-sust2020-fig2.png){#fig:onchain-offchain width=14.5}

Theo hình @fig:onchain-offchain, hợp đồng thông minh trên Blockchain chỉ lưu giá trị băm dữ liệu (`Data hash`) và địa chỉ băm IPFS (`IPFS hash`) của từng sự kiện thay vì lưu toàn bộ tệp gốc. Phía ngoài chuỗi trên IPFS, dữ liệu có thể tách rõ thành phần công khai không mã hóa dành cho người tiêu dùng (như ảnh vườn trồng, ảnh phân loại chất lượng, ngày thu hoạch) và phần dữ liệu nhạy cảm được mã hóa kèm khóa riêng dành cho các đối tác được cấp quyền. Cách tách này vừa giữ sổ cái gọn nhẹ, vừa bảo đảm khả năng kiểm tra tính nguyên vẹn của tài liệu gốc.

### Vai trò của mã QR và cảm biến IoT

Để gắn mỗi sản phẩm ngoài thực tế với hồ sơ số trên hệ thống, các chuỗi cung ứng thường sử dụng mã QR vì có chi phí in ấn thấp, đáp ứng Tiêu chuẩn Quốc gia (TCVN) 13275:2020 về nhãn chứa mã truy xuất và người tiêu dùng có thể dễ dàng quét bằng điện thoại thông minh phổ thông.

Đối với việc theo dõi điều kiện bảo quản, Internet vạn vật (Internet of Things, IoT) dùng cảm biến để tự động đo nhiệt độ và độ ẩm trên xe lạnh, giảm thao tác nhập tay. Tuy nhiên, do vốn đầu tư của hộ nông dân và HTX nhỏ còn hạn chế, mô hình ở Chương 3 chọn mã QR cùng ứng dụng web và thiết bị di động phổ thông làm phương thức thu thập chính, còn cảm biến IoT chỉ dừng ở hướng mở rộng cho khâu vận chuyển về sau.

### Bài toán dữ liệu đầu vào và vấn đề Oracle

Thách thức lớn nhất khi đưa Blockchain vào chuỗi cung ứng thực tế là chất lượng dữ liệu đầu vào, thường được biết đến qua bài toán Oracle (mâu thuẫn giữa nhu cầu kết nối hợp đồng thông minh với dữ liệu thế giới thực). Bản thân Blockchain không thể tự quan sát thế giới bên ngoài để biết lô rau có còn tươi hay có tuân thủ thời gian cách ly thuốc trừ sâu hay không, mọi thông tin đều phải đi qua nguồn trung gian gọi là oracle (người nhập liệu, cảm biến hoặc dịch vụ phần mềm). Nếu dữ liệu đưa vào ban đầu đã sai, Blockchain vẫn lưu giữ nguyên thông tin sai đó.

Dù vậy, nghiên cứu của Giulio Caldarelli (nhà nghiên cứu về quản trị kinh doanh và công nghệ Blockchain tại Đại học Verona, Ý) cho thấy rủi ro này giảm đi đáng kể trong mạng có phân quyền. Khi mọi đơn vị tham gia đều có danh tính rõ ràng, chịu sự xác nhận chéo từ đối tác kế tiếp và có thêm bằng chứng trực quan kèm theo, khả năng cố tình khai gian sẽ thấp hơn nhiều so với mạng công khai ẩn danh.

## Các nền tảng Blockchain liên quan

Trong lĩnh vực truy xuất nguồn gốc nông sản, Ethereum và hệ sinh thái Hyperledger là hai nhóm nền tảng được nghiên cứu và áp dụng rộng rãi nhất.

### Nền tảng Ethereum

Ethereum là nền tảng Blockchain công khai mã nguồn mở phổ biến nhất hỗ trợ hợp đồng thông minh bằng ngôn ngữ Solidity. Điểm mạnh của Ethereum là cộng đồng lập trình lớn và hệ thống công cụ phát triển sẵn có. Tuy nhiên, khi áp dụng mạng chính Ethereum cho chuỗi rau củ nhỏ, phí giao dịch (gas) tăng giảm thất thường theo thị trường tiền mã hóa và việc mọi dữ liệu đều hiển thị công khai gây khó khăn cho việc bảo vệ thông tin kinh doanh cũng như kiểm soát chi phí.

### Nền tảng Hyperledger Fabric và giải pháp IBM Food Trust

Hyperledger Fabric là nền tảng Blockchain có phân quyền mã nguồn mở do Linux Foundation phát triển, hướng tới các bài toán doanh nghiệp và chuỗi cung ứng. Nền tảng này áp dụng quy trình xử lý ba bước (chạy thử giao dịch, sắp xếp thứ tự rồi mới ghi vào sổ cái) giúp hệ thống đạt thông lượng ổn định và dễ mở rộng. Ba ưu điểm nổi bật của Hyperledger Fabric gồm: quản lý tài khoản xác thực theo từng tổ chức (Membership Service Provider, MSP), hỗ trợ kênh riêng (Channels) để phân tách phạm vi dữ liệu giữa các nhóm đối tác, và hoạt động không cần tiền mã hóa.

Ở phiên bản ổn định dài hạn **Hyperledger Fabric 2.5 LTS**, kiến trúc kết nối ứng dụng được tinh gọn đáng kể nhờ cơ chế **Fabric Gateway**. Thay vì buộc ứng dụng máy khách phải tự thu thập chữ ký xác thực từ từng nút mạng và gửi tới cụm sắp xếp giao dịch như trước đây, ứng dụng chỉ cần kết nối tới một nút peer đóng vai trò cổng Gateway; nút này sẽ tự điều phối quy trình thực thi, gom chữ ký và cam kết khối. Bên cạnh đó, Fabric 2.5 LTS hỗ trợ xây dựng hợp đồng thông minh (chaincode) linh hoạt bằng nhiều ngôn ngữ phổ biến, bao gồm **TypeScript**, giúp đồng bộ công nghệ với các máy chủ ứng dụng web hiện đại.

Ví dụ thực tế tiêu biểu xây dựng trên Hyperledger Fabric là hệ thống IBM Food Trust do Walmart và IBM thử nghiệm cho thịt lợn và xoài tươi. Kết quả cho thấy thời gian tìm nguồn gốc một lô xoài giảm từ khoảng 7 ngày xuống còn 2,2 giây. Dù IBM Food Trust thiết kế cho các tập đoàn lớn với chi phí thuê bao cao, kiến trúc lõi của Hyperledger Fabric vẫn phù hợp để tinh gọn cho nhóm HTX và đơn vị phân phối quy mô nhỏ.

### So sánh các nền tảng tiềm năng

Bên cạnh Ethereum và Hyperledger Fabric, Hyperledger Sawtooth cũng xuất hiện trong một số thử nghiệm kết hợp cảm biến IoT nông nghiệp.

Table: So sánh một số nền tảng Blockchain cho truy xuất nguồn gốc {#tbl:so-sanh-nen-tang}
| Tiêu chí | Ethereum (mạng chính) | Hyperledger Fabric 2.5 LTS | Hyperledger Sawtooth |
|---|---|---|---|
| Loại mạng | Công khai (Public) | Liên minh phân quyền (Consortium) | Liên minh / Tư nhân |
| Quản lý tài khoản | Địa chỉ ví ẩn danh | Tài khoản xác thực theo từng tổ chức (MSP) | Phân quyền theo khóa mạng |
| Bảo mật dữ liệu riêng | Công khai toàn mạng | Hỗ trợ phân quyền và kênh riêng (Channels) | Hỗ trợ ở mức hạn chế hơn |
| Phí giao dịch | Phí gas biến động | Không có phí tiền mã hóa | Không có phí tiền mã hóa |
| Ngôn ngữ lập trình | Solidity, Vyper | Go, Java, TypeScript / Node.js (Chaincode) | Python, Go, Rust, JavaScript |
| Mức độ ứng dụng thực tế | Cao trong nghiên cứu | Rất cao (IBM Food Trust và nhiều dự án) | Trung bình, chủ yếu thử nghiệm |

Bảng @tbl:so-sanh-nen-tang cho thấy Hyperledger Fabric đáp ứng tốt các yêu cầu về quản lý danh tính tổ chức, kiểm soát dữ liệu, không tốn phí tiền mã hóa và hỗ trợ kết nối gọn nhẹ qua Fabric Gateway cho hệ thống truy xuất nông sản.

## Trí tuệ nhân tạo trong phân loại chất lượng rau củ

Để khắc phục hạn chế của việc phân loại ngoại quan thủ công bằng mắt thường và bổ sung bằng chứng trực quan cho dữ liệu đầu vào, tôi tìm hiểu nhóm kỹ thuật thị giác máy tính gọn nhẹ kết hợp phương pháp giải thích mô hình.

### Thị giác máy tính và mạng nơ-ron tích chập

Trong phân loại nông sản tự động, thị giác máy tính dựa trên mạng nơ-ron tích chập (Convolutional Neural Network, CNN) cho phép trích xuất trực tiếp các đặc trưng bề mặt như màu sắc, độ tươi, vết thâm dập, héo úa hoặc dấu hiệu nấm mốc từ ảnh chụp mà không cần thiết kế thủ công các bộ lọc đặc trưng. Thay vì huấn luyện một mạng sâu từ đầu vốn đòi hỏi hàng chục nghìn ảnh và năng lực tính toán lớn, phương pháp **học chuyển giao (Transfer Learning)** tận dụng trọng số của mô hình đã được huấn luyện sẵn trên tập ảnh quy mô lớn, sau đó tinh chỉnh các lớp cuối trên tập ảnh rau củ mục tiêu. Cách làm này giúp rút ngắn thời gian huấn luyện và cải thiện khả năng tổng quát hóa khi số lượng ảnh thu thập tại địa phương còn hạn chế.

Đối với các cơ sở sơ chế quy mô nhỏ vốn chỉ có máy tính cấu hình phổ thông, việc lựa chọn kiến trúc mạng gọn nhẹ là yếu tố quan trọng. **MobileNetV3** do Andrew Howard và các cộng sự đề xuất năm 2019 là một đại diện tiêu biểu, kết hợp tích chập tách biệt theo chiều sâu, cơ chế chú ý nhẹ theo kênh và hàm kích hoạt tối ưu phần cứng. Nhờ số lượng tham số ít và chi phí tính toán thấp, MobileNetV3 có thể thực hiện suy luận nhanh trên CPU phổ thông trong khi vẫn duy trì độ chính xác phân loại phù hợp cho bài toán phân hạng rau củ.

Để đánh giá chất lượng mô hình phân loại một cách khách quan thay vì chỉ nhìn vào tỷ lệ đoán đúng chung, cần sử dụng bốn chỉ số tiêu chuẩn trên tập dữ liệu kiểm thử:

- **Độ chính xác tổng thể (Accuracy):** Tỷ lệ số ảnh được phân loại đúng trên tổng số ảnh kiểm thử; dễ theo dõi nhưng có thể gây hiểu nhầm nếu số lượng mẫu giữa các hạng mất cân bằng.
- **Độ chuẩn xác (Precision):** Trong số các mẫu được mô hình dự đoán thuộc một hạng nhất định, tỷ lệ mẫu thực sự thuộc hạng đó; chỉ số này giúp đánh giá mức độ tránh báo nhầm.
- **Độ phủ (Recall):** Trong số các mẫu thực sự thuộc một hạng, tỷ lệ mẫu được mô hình nhận diện đúng; với nhóm rau củ hư hỏng cần loại bỏ, độ phủ cao đặc biệt quan trọng để hạn chế để lọt sản phẩm kém chất lượng ra thị trường.
- **Điểm F1 (F1-score):** Trung bình điều hòa giữa Precision và Recall, phản ánh sự cân bằng giữa việc tránh báo nhầm và tránh bỏ sót cho từng nhóm chất lượng.

### Giải thích mô hình và giới hạn ứng dụng

Một rào cản phổ biến khi đưa mạng nơ-ron sâu vào kiểm soát chất lượng thực phẩm là tính chất "hộp đen": người vận hành chỉ thấy nhãn phân hạng trả về mà không biết mô hình đã căn cứ vào vùng ảnh nào. Kỹ thuật bản đồ kích hoạt lớp có trọng số gradient **Grad-CAM** do Ramprasaath R. Selvaraju và các cộng sự giới thiệu năm 2017 giải quyết vấn đề này bằng cách tính mức độ đóng góp của các bản đồ đặc trưng cuối cùng lên lớp dự đoán, từ đó phủ một bản đồ nhiệt trực quan lên ảnh gốc. Nhờ khoanh nổi rõ các vùng dập nát, úng nước hoặc héo úa, Grad-CAM giúp nhân viên sơ chế dễ dàng kiểm chứng lại đề xuất của AI, đồng thời cung cấp minh chứng trực quan cho cơ quan kiểm định và người tiêu dùng.

Tuy nhiên, cần nhận thức rõ giới hạn kỹ thuật của AI thị giác máy tính trong bài toán nông sản. Mô hình học sâu xử lý ảnh **chỉ đánh giá được chất lượng ngoại quan bề mặt** (như màu sắc, độ nguyên vẹn, vết hư hỏng nhìn thấy được), hoàn toàn **không thể phát hiện dư lượng thuốc bảo vệ thực vật, kim loại nặng hay nhiễm khuẩn vi sinh bên trong sản phẩm**. Ngoài ra, độ chính xác của mô hình vẫn chịu ảnh hưởng bởi điều kiện ánh sáng, góc chụp, phông nền và tính đại diện của mẫu chụp so với cả lô rau.

Khi kết hợp AI với Blockchain trong hệ thống tham khảo, hai công nghệ bổ trợ lẫn nhau theo hướng thực tế: mô hình AI tạo ra đánh giá khách quan kèm ảnh gốc và bản đồ nhiệt Grad-CAM, còn sổ cái Blockchain lưu cố định kết quả phân hạng cùng mã băm của các hình ảnh này. Cơ chế này không loại bỏ hoàn toàn rủi ro gian lận ngoài thực tế, nhưng tạo ra chuỗi bằng chứng trực quan khó bị thay thế để hỗ trợ giảm thiểu rủi ro bài toán dữ liệu đầu vào và phục vụ hậu kiểm, trong khi yếu tố an toàn hóa lý bên trong vẫn phải kết hợp với quy trình lấy mẫu và chứng nhận của cơ quan kiểm định.

## Tình hình nghiên cứu và các công trình liên quan

Các nghiên cứu trước đây liên quan đến đề tài có thể chia thành ba hướng chính: tích hợp Blockchain với thiết bị thu thập dữ liệu, phân tích thực nghiệm rào cản triển khai, và ứng dụng học sâu phân loại chất lượng nông sản tiến tới kết hợp Blockchain – AI.

### Hướng tiếp cận tích hợp Blockchain với IoT và RFID

Công trình đầu tiên của Feng Tian (nhà nghiên cứu về hệ thống thông tin và chuỗi cung ứng tại Đại học Kinh tế và Kinh doanh Vienna, Áo, 2016) đề xuất gắn thẻ RFID với Blockchain cho chuỗi nông sản nhằm tự động ghi nhận thông tin qua từng khâu và hạn chế sửa đổi dữ liệu tập trung. Tuy nhiên, nghiên cứu này chưa xử lý bài toán chi phí thẻ RFID đối với rau củ giá trị thấp và chưa tách riêng phần lưu trữ ngoài chuỗi.

Tiếp đó, Miguel Pincheira Caro và các cộng sự (nhóm nghiên cứu về IoT và Blockchain trong nông nghiệp tại trung tâm Fondazione Bruno Kessler, Ý, 2018) xây dựng hệ thống thử nghiệm AgriBlockIoT kết nối cảm biến IoT với Blockchain, đồng thời so sánh giữa Ethereum và Hyperledger Sawtooth. Kết quả chỉ ra nền tảng phân quyền Sawtooth cho tốc độ phản hồi nhanh và tiêu tốn tài nguyên ổn định hơn Ethereum. Ở mức tổng quan thiết kế, Huanhuan Feng và các cộng sự (nhóm nghiên cứu về chất lượng, an toàn thực phẩm và kỹ thuật nông nghiệp tại Đại học Nông nghiệp Trung Quốc, 2020) đề xuất khung kiến trúc nhiều lớp (nghiệp vụ, dữ liệu/IoT, Blockchain, ứng dụng) kèm lưu đồ giúp đánh giá khi nào chuỗi cung ứng thực sự cần dùng Blockchain.

### Hướng tiếp cận thực nghiệm và rào cản triển khai

Ở hướng nghiên cứu thực tế, Reshma Kamath (nhà nghiên cứu về ứng dụng Blockchain doanh nghiệp tại Đại học Northwestern, Mỹ, 2018) phân tích thí điểm Walmart – IBM Food Trust, ghi nhận lợi ích lớn về tốc độ truy tìm nhưng cũng chỉ ra khó khăn khi chuẩn hóa dữ liệu giữa nhiều nhà cung cấp có trình độ công nghệ khác nhau. Andreas Kamilaris và các cộng sự (nhóm nghiên cứu công nghệ thông minh trong nông nghiệp tại Viện IRTA, Tây Ban Nha và trung tâm RISE, Síp, 2019) nhận định rằng ngoài các giới hạn kỹ thuật, kỹ năng sử dụng công nghệ của nông dân và sự thiếu đồng bộ về quy định pháp lý là trở ngại lớn nhất.

Đáng chú ý, Kay Behnke và Marijn Janssen (hai nhà nghiên cứu về quản trị chuỗi cung ứng và hệ thống thông tin tại Hà Lan, trong đó Marijn Janssen công tác tại Đại học Công nghệ Delft, 2020) phỏng vấn bốn chuỗi cung ứng thực phẩm và chỉ ra 18 điều kiện cần đáp ứng trước về kinh doanh, pháp lý, chất lượng và quy trình truy xuất; theo đó các bên phải chuẩn hóa cách làm việc và cơ chế quản lý chung trước khi đưa Blockchain vào sử dụng. Gần đây, Igor Tasic và các cộng sự (nhóm nghiên cứu kỹ thuật công nghệ thông tin và nông nghiệp tại Đại học Kỹ thuật Cartagena, Tây Ban Nha, 2025) nghiên cứu trực tiếp mặt hàng rau củ tươi tại châu Âu và thẳng thắn chỉ ra nguyên nhân Blockchain hay gặp khó trong thực tế do chi phí đầu tư cao, biên lợi nhuận thấp và khó nối với phần mềm cũ. Tại Việt Nam, Phạm Hải Vũ (nhà nghiên cứu về kinh tế – chính sách công và nông nghiệp, từng công tác tại Học viện Quốc gia Nông học AgroSup Dijon, Pháp, 2020) cho rằng nên chọn tập dữ liệu tối giản và ưu tiên áp dụng trước cho phân khúc rau sạch, hữu cơ có chứng nhận VietGAP thay vì dàn trải cho rau thông thường.

### Hướng tiếp cận phân loại chất lượng bằng học sâu và kết hợp Blockchain – AI

Song song với hướng truy xuất nguồn gốc, nhiều công trình gần đây tập trung vào tự động hóa đánh giá chất lượng nông sản bằng thị giác máy tính và mở rộng sang xu hướng kết hợp Blockchain với AI. Yonis Gulzar (2023) xây dựng mô hình phân loại ảnh trái cây dựa trên kiến trúc gọn nhẹ MobileNetV2 kết hợp học chuyển giao sâu, chứng minh khả năng đạt độ chính xác cao với chi phí tính toán thấp; tuy nhiên nghiên cứu mới dừng ở bài toán phân loại ảnh độc lập và chưa liên kết kết quả với hệ thống truy xuất nguồn gốc.

Tương tự, Umer Amin và các cộng sự (2023) ứng dụng mạng nơ-ron tích chập cùng học chuyển giao để tự động phân loại độ tươi của nông sản từ hình ảnh, góp phần giảm sự phụ thuộc vào đánh giá cảm quan thủ công. Dù đạt kết quả khả quan trên tập dữ liệu thực nghiệm, hệ thống chưa tích hợp cơ chế giải thích trực quan vùng hư hỏng và chưa gắn với cơ chế lưu trữ chống sửa đổi giữa các bên trong chuỗi cung ứng.

Ở tầm nhìn tích hợp đa công nghệ, Abdo Hassoun và các cộng sự (2023) tổng quan việc áp dụng các công nghệ Công nghiệp 4.0 trong chuỗi cung ứng rau củ quả theo hướng Truy xuất nguồn gốc 4.0, nhấn mạnh vai trò bổ trợ giữa Blockchain, AI và thị giác máy tính trong việc vừa minh bạch hành trình vừa kiểm soát chất lượng sản phẩm. Tiếp đó, Rana Muhammad Ellahi và các cộng sự (2024) thực hiện đánh giá hệ thống đối với các chuỗi cung ứng thực phẩm ứng dụng Blockchain, chỉ ra rằng hướng kết hợp sổ cái phân tán với các kỹ thuật trí tuệ nhân tạo còn nhiều khoảng trống chưa được khai thác sâu và cần thêm các mô hình cài đặt thử nghiệm cụ thể để kiểm chứng tính khả thi.

### Tổng hợp so sánh và các hạn chế còn tồn tại

Bảng @tbl:tong-hop-cong-trinh tổng hợp các công trình tiêu biểu theo sản phẩm nghiên cứu, công nghệ áp dụng, điểm nổi bật và hạn chế khi đặt trong bối cảnh chuỗi rau củ quy mô nhỏ trong nước.

Table: Tổng hợp và so sánh các công trình nghiên cứu liên quan {#tbl:tong-hop-cong-trinh}
| Công trình | Phạm vi sản phẩm | Công nghệ chính | Đóng góp nổi bật | Hạn chế với chuỗi rau củ quy mô nhỏ |
|---|---|---|---|---|
| Tian (2016) | Nông sản | RFID + Blockchain | Đề xuất sớm việc gắn RFID với sổ cái phân tán | Chi phí thẻ RFID cao; chưa tách lưu trữ ngoài chuỗi |
| Caro et al. (2018) | Nông sản | IoT + Ethereum / Sawtooth | Thử nghiệm và so sánh độ trễ hai nền tảng | Phụ thuộc cảm biến IoT; chưa hợp nhập liệu hộ nông dân |
| Kamath (2018) | Thịt lợn, xoài tươi | Hyperledger Fabric | Giảm thời gian tìm nguồn gốc xoài từ 7 ngày còn 2,2 giây | Thiết kế cho tập đoàn lớn; chi phí vượt tầm HTX nhỏ |
| Kamilaris et al. (2019) | Nông sản, thực phẩm | Tổng quan đa nền tảng | Chỉ rõ rào cản về kỹ năng số nông dân và pháp lý | Chỉ khảo sát, không đề xuất mô hình kỹ thuật cụ thể |
| Feng et al. (2020) | Nông sản | Khung kiến trúc nhiều lớp | Đưa ra khung kiến trúc và lưu đồ đánh giá phù hợp | Mức khái quát, chưa cụ thể hóa dữ liệu cho rau củ |
| Behnke & Janssen (2020) | Chuỗi thực phẩm | Phỏng vấn thực địa | Chỉ ra 18 điều kiện cần chuẩn hóa trước khi áp dụng | Nghiêng về quản lý, không có thiết kế hệ thống |
| Phạm Hải Vũ (2020) | Nông thực phẩm | Phân tích lý thuyết | Xác định phân khúc rau sạch và bài toán chi phí | Chưa đề xuất kiến trúc kỹ thuật và chưa gắn TT 02/2024 |
| Gulzar (2023) | Trái cây, nông sản | MobileNetV2 + Học chuyển giao | Chứng minh mô hình nhẹ phân loại ảnh đạt hiệu quả cao | Chưa kết nối truy xuất nguồn gốc và chưa có giải thích vùng lỗi |
| Amin et al. (2023) | Nông sản tươi | CNN + Học chuyển giao | Tự động hóa phân loại độ tươi bề mặt thay cho mắt thường | Thiếu giải thích trực quan và cơ chế lưu trữ đa bên |
| Hassoun et al. (2023) | Rau củ quả | Công nghiệp 4.0 (Blockchain, AI) | Tổng quan xu hướng Truy xuất nguồn gốc 4.0 cho rau củ quả | Dừng ở khảo sát tổng quan, chưa thiết kế hệ thống cụ thể |
| Ellahi et al. (2024) | Chuỗi thực phẩm | Tổng quan hệ thống Blockchain | Chỉ ra khoảng trống kết hợp Blockchain với AI và ứng dụng thực tế | Chưa có kiến trúc tinh gọn hay nguyên mẫu kiểm chứng |
| Tasic et al. (2025) | Rau củ tươi (EU) | Blockchain + IoT | Phân tích thẳng thắn lý do khó triển khai với rau tươi | Gắn bối cảnh châu Âu, chưa đề xuất mô hình tinh gọn |

Từ tổng hợp trên, tôi nhận thấy ba hạn chế còn tồn tại trong các nghiên cứu trước đây. Thứ nhất, nhiều giải pháp kỹ thuật giả định chuỗi lớn có sẵn thiết bị RFID hoặc cảm biến IoT, chưa rút gọn thao tác nhập liệu và cấu trúc dữ liệu cho hộ nông dân và HTX quy mô nhỏ. Thứ hai, các nghiên cứu trong nước chưa kết hợp trực tiếp yêu cầu của Thông tư số 02/2024/TT-BKHCN vào một mô hình kiến trúc Consortium Blockchain dùng IPFS và mã QR. Thứ ba, các công trình về truy xuất nguồn gốc bằng Blockchain và các nghiên cứu phân loại chất lượng nông sản bằng học sâu vẫn chủ yếu tách rời nhau; chưa có thiết kế gọn nhẹ kết hợp mạng Blockchain ba tổ chức với mô hình AI phân loại chất lượng ngoại quan có giải thích vùng lỗi (Grad-CAM) phù hợp cho chuỗi rau củ quy mô nhỏ tại Việt Nam.
