# Cơ sở lý thuyết

Để xây dựng mô hình truy xuất nguồn gốc phù hợp cho chuỗi rau củ quy mô nhỏ, cần nắm vững các khái niệm về truy xuất thực phẩm, nguyên lý của Blockchain cùng những công nghệ bổ trợ như lưu trữ ngoài chuỗi và mã QR. Bên cạnh đó, việc khảo sát các nền tảng và các nghiên cứu đi trước giúp nhận diện rõ những hạn chế cần giải quyết.

## Truy xuất nguồn gốc thực phẩm và rau củ

Việc tìm hiểu khái niệm truy xuất nguồn gốc, đặc điểm lưu thông của rau củ tươi và các bất cập trong cách quản lý hiện nay sẽ tạo nền móng cho bước thiết kế hệ thống.

### Khái niệm và đặc thù chuỗi cung ứng rau củ

Theo Luật An toàn thực phẩm số 55/2010/QH12, truy xuất nguồn gốc thực phẩm là việc truy tìm quá trình hình thành và lưu thông của thực phẩm. Tương tự, tổ chức chuẩn hóa quốc tế GS1 định nghĩa hệ thống truy xuất cần theo dõi được hành trình xuôi từ nơi sản xuất đến điểm bán, đồng thời truy ngược được từ sản phẩm cuối về đúng lô nguyên liệu ban đầu.

Trong thực tế sản xuất hiện nay, rau củ tươi có thời gian bảo quản ngắn, dễ hư hỏng theo nhiệt độ và chủ yếu do các hộ nông dân, hợp tác xã (HTX) quy mô nhỏ canh tác. Quá trình thu gom, sơ chế, chia lô và vận chuyển diễn ra liên tục qua nhiều khâu trung gian, như minh họa ở hình @fig:chuoi-rau-cu.

![Luồng sản phẩm và luồng thông tin trong hệ thống truy xuất nguồn gốc nông sản (Nguồn: Demestichas et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-demestichas2020-fig1.png){#fig:chuoi-rau-cu width=15}

Hình @fig:chuoi-rau-cu cho thấy chuỗi cung ứng đi qua năm khâu cơ bản gồm sản xuất tại hộ nông dân hoặc HTX (Production), sơ chế đóng gói (Processing), vận chuyển (Transportation), bán lẻ (Retailing) và tiêu dùng (Consuming). Trong khi luồng sản phẩm di chuyển một chiều từ nơi trồng tới bàn ăn, luồng thông tin lại diễn ra hai chiều giữa các khâu để vừa ghi nhận dữ liệu xuôi, vừa hỗ trợ truy ngược nguồn gốc khi cần kiểm tra hoặc thu hồi.

### Hạn chế của hệ thống truy xuất truyền thống

Hiện nay, nhiều chuỗi rau củ quy mô nhỏ vẫn ghi chép bằng sổ giấy, bảng tính rời rạc hoặc lưu trên cơ sở dữ liệu (CSDL) tập trung của một đơn vị duy nhất. Tổng hợp tài liệu cho thấy cách làm truyền thống có năm hạn chế chính:

- **Dữ liệu rời rạc:** Mỗi khâu lưu thông tin theo mẫu riêng, không kết nối với nhau nên rất khó đối chiếu khi rau đi qua nhiều trung gian.
- **Rủi ro lưu trữ tập trung:** Dữ liệu đặt trên máy chủ của một bên duy nhất khiến cả hệ thống dễ bị gián đoạn khi máy chủ gặp sự cố, đồng thời tính trung thực phụ thuộc vào người quản trị.
- **Dễ bị sửa đổi và làm giả:** Người quản trị CSDL tập trung có thể tự ý chỉnh sửa ngày thu hoạch hoặc nhật ký canh tác mà các bên khác khó phát hiện; tem mã phản hồi nhanh (Quick Response, QR) tĩnh cũng dễ bị sao chép và dán lên lô rau không rõ nguồn gốc.
- **Truy tìm chậm khi có sự cố:** Theo thí điểm của Walmart trước khi dùng Blockchain, việc lần theo giấy tờ để tìm nguồn gốc một lô nông sản tươi có thể mất tới 7 ngày, quá chậm so với thời gian tươi ngon ngắn ngủi của rau củ.
- **Thiếu tin cậy giữa các bên:** Người mua và đối tác khó tin tưởng thông tin do một đơn vị tự công bố, trong khi các cơ sở nhỏ lại ngại đưa dữ liệu kinh doanh lên hệ thống riêng của đối tác lớn.

## Công nghệ Blockchain

Trước khi chọn giải pháp kỹ thuật cho bài toán trên, cần nắm rõ cách tổ chức dữ liệu, cơ chế thống nhất giữa các máy chủ, hợp đồng thông minh, phân loại mạng và giới hạn thực tế của Blockchain.

### Khái niệm và cấu trúc sổ cái phân tán

Blockchain là một sổ cái phân tán (distributed ledger) chạy trên nhiều máy tính (node) cùng kết nối trong mạng, trong đó dữ liệu được gom thành từng khối (block) nối tiếp nhau theo thời gian. Công nghệ này xuất hiện lần đầu trong bài viết của Satoshi Nakamoto (bút danh của tác giả công bố sách trắng Bitcoin, đặt nền móng cho công nghệ Blockchain) năm 2008 và sau đó được mở rộng sang nhiều lĩnh vực quản lý chuỗi cung ứng.

Độ an toàn của Blockchain dựa vào hàm băm mật mã (hash), cây Merkle và chữ ký số. Mỗi khối lưu thời gian tạo khối, mã tóm tắt các giao dịch (gốc cây Merkle) và giá trị băm của khối liền trước.

![Cấu trúc liên kết khối và cây Merkle trong sổ cái Blockchain (Nguồn: Matthäus Wander, Wikimedia Commons, CC BY-SA 3.0)](../../assets/minh-hoa/chuong-2/wikimedia-blockchain-block.png){#fig:cau-truc-blockchain width=14.5}

Như thể hiện ở hình @fig:cau-truc-blockchain, mỗi khối (Block 10, Block 11, Block 12) đều gắn với khối trước thông qua trường `Prev_Hash`, trong khi các giao dịch (`Tx0` đến `Tx3`) được băm gom lên gốc `Tx_Root`. Nếu một bên tự ý sửa thông tin ở khối cũ, giá trị băm của khối đó lập tức thay đổi và không còn khớp với các khối phía sau. Nhờ bản sao sổ cái được lưu đồng bộ trên nhiều máy của các bên độc lập, mọi hành vi chỉnh sửa trái phép dữ liệu quá khứ đều dễ dàng bị phát hiện. Với chuỗi cung ứng rau củ, cơ chế chỉ cho phép ghi mới mà không sửa dữ liệu cũ giúp giữ nguyên lịch sử canh tác và kiểm định sau khi đã công bố.

### Cơ chế đồng thuận và hợp đồng thông minh

Vì không có máy chủ trung tâm quyết định dữ liệu nào đúng, các nút trong mạng Blockchain cần cơ chế đồng thuận (consensus mechanism) để thống nhất bản ghi chung. Các mạng mở như Bitcoin dùng cơ chế đào khối (Proof of Work, PoW) tốn nhiều điện năng và xử lý chậm. Ngược lại, các mạng dành cho doanh nghiệp ưu tiên những cơ chế gọn nhẹ như Raft hoặc PBFT để xác nhận giao dịch nhanh và tiết kiệm chi phí.

Hợp đồng thông minh (smart contract) là đoạn chương trình lưu trên sổ cái và tự động chạy khi đủ điều kiện đặt trước, được phổ biến từ nền tảng Ethereum của Vitalik Buterin (lập trình viên và nhà đồng sáng lập Ethereum). Trong Hyperledger Fabric (một nền tảng công nghệ sổ cái phân tán mã nguồn mở, có cấp phép (permissioned), được thiết kế cho doanh nghiệp và thuộc hệ sinh thái Linux), phần này gọi là chaincode và viết được bằng các ngôn ngữ quen thuộc như Go, Java hoặc Node.js. Với truy xuất nguồn gốc rau củ, hợp đồng thông minh giúp kiểm tra đúng người mới được ghi dữ liệu, chặn sai sót trình tự (chẳng hạn không cho đóng gói nếu chưa ghi nhận thu hoạch) và tự động gắn cờ thu hồi khi có kết quả kiểm định không đạt.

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

Từ bảng @tbl:phan-loai-blockchain có thể thấy Public Blockchain khó dùng cho rau củ quy mô nhỏ vì phí giao dịch thay đổi liên tục và dễ lộ thông tin kinh doanh, còn Private Blockchain do một đơn vị nắm toàn quyền lại không tạo được sự tin tưởng chung. Trong khi đó, Consortium Blockchain thỏa mãn được cả hai yếu tố: nhiều đơn vị cùng giám sát dữ liệu nhưng vẫn giữ kín thông tin thương mại và ổn định chi phí.

### Vai trò và giới hạn của Blockchain trong truy xuất rau củ

Khi đánh giá ứng dụng của Blockchain vào chuỗi cung ứng rau củ, cần xem xét khách quan cả lợi ích lẫn giới hạn thực tế. Công nghệ này phát huy hiệu quả rõ rệt trong việc ngăn chặn sửa đổi dữ liệu sau khi ghi, tạo sổ cái dùng chung giữa các bên ít tin cậy nhau và rút ngắn đáng kể thời gian truy tìm khi xảy ra sự cố an toàn thực phẩm.

Tuy nhiên, Blockchain không giải quyết được mọi vấn đề. Công nghệ này chỉ bảo đảm dữ liệu **sau khi đã đưa lên chuỗi** không bị thay đổi, chứ không thể tự kiểm tra tính đúng đắn của thông tin nhập vào ban đầu, cũng không tự ngăn chặn được hành vi đánh tráo sản phẩm hay sao chép tem QR ngoài thực tế. Bên cạnh đó, hệ thống vẫn cần quy trình làm việc rõ ràng, cách quản lý chung và động lực tham gia từ các bên mới có thể vận hành bền vững.

## Lưu trữ on-chain/off-chain, IoT và mã QR

Để vận hành gọn nhẹ trong điều kiện nguồn lực hạn chế của chuỗi cung ứng nhỏ, Blockchain cần đi kèm với kho lưu trữ ngoài chuỗi, nhãn mã QR và phương án thu thập dữ liệu phù hợp.

### Mô hình lưu trữ kết hợp on-chain và off-chain với IPFS

Trong các hệ thống ứng dụng Blockchain, lưu trữ dữ liệu được chia thành hai hình thức cơ bản là lưu trữ trên chuỗi (on-chain) và lưu trữ ngoài chuỗi (off-chain). **Lưu trữ on-chain** là việc ghi dữ liệu trực tiếp vào các khối của sổ cái Blockchain; dữ liệu này được sao chép trên tất cả các nút mạng và có tính bất biến cao, nhưng bị giới hạn về dung lượng cũng như tốc độ xử lý. Ngược lại, **lưu trữ off-chain** là việc giữ các tệp dữ liệu dung lượng lớn (như ảnh chụp vườn rau, bản quét chứng nhận VietGAP, nhật ký chi tiết) trên hệ thống lưu trữ bên ngoài sổ cái, còn trên Blockchain chỉ lưu đường dẫn và giá trị băm để kiểm chứng toàn vẹn.

Một giải pháp lưu trữ off-chain phổ biến là Hệ thống Tệp Liên hành tinh (InterPlanetary File System, IPFS) do Juan Benet (nhà khoa học máy tính, người sáng lập Protocol Labs và thiết kế IPFS) đề xuất năm 2014. Đây là hệ thống lưu trữ tệp phân tán ngang hàng, trong đó mỗi tệp được định danh bằng chính giá trị băm mật mã sinh ra từ nội dung của nó, gọi là mã định danh nội dung (Content Identifier, CID). Nếu nội dung tệp bị chỉnh sửa dù chỉ một ký tự, mã CID tương ứng sẽ thay đổi hoàn toàn.

![Cơ chế kết nối lưu trữ on-chain trên Blockchain và off-chain trên IPFS (Nguồn: Prashar et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-sust2020-fig2.png){#fig:onchain-offchain width=14.5}

Theo hình @fig:onchain-offchain, hợp đồng thông minh trên Blockchain chỉ lưu giá trị băm dữ liệu (`Data hash`) và địa chỉ băm IPFS (`IPFS hash`) của từng sự kiện thay vì lưu toàn bộ tệp gốc. Phía ngoài chuỗi trên IPFS, dữ liệu có thể tách rõ thành phần công khai không mã hóa dành cho người tiêu dùng (như ảnh vườn trồng, ngày thu hoạch) và phần dữ liệu nhạy cảm được mã hóa kèm khóa riêng dành cho các đối tác được cấp quyền. Cách tách này vừa giữ sổ cái gọn nhẹ, vừa bảo đảm khả năng kiểm tra tính nguyên vẹn của tài liệu gốc.

### Vai trò của mã QR và cảm biến IoT

Để gắn mỗi sản phẩm ngoài thực tế với hồ sơ số trên hệ thống, các chuỗi cung ứng thường sử dụng mã QR vì có chi phí in ấn thấp, đáp ứng Tiêu chuẩn Quốc gia (TCVN) 13275:2020 về nhãn chứa mã truy xuất và người tiêu dùng có thể dễ dàng quét bằng điện thoại thông minh phổ thông.

Đối với việc theo dõi điều kiện bảo quản, Internet vạn vật (Internet of Things, IoT) dùng cảm biến để tự động đo nhiệt độ và độ ẩm trên xe lạnh, giảm thao tác nhập tay. Tuy nhiên, do vốn đầu tư của hộ nông dân và HTX nhỏ còn hạn chế, mô hình ở Chương 3 chọn mã QR cùng ứng dụng nhập liệu đơn giản trên điện thoại làm cách làm chính, còn cảm biến IoT chỉ thiết kế giao diện chờ để mở rộng sau cho khâu vận chuyển.

### Bài toán dữ liệu đầu vào và vấn đề Oracle

Thách thức lớn nhất khi đưa Blockchain vào chuỗi cung ứng thực tế là chất lượng dữ liệu đầu vào, thường được biết đến qua bài toán Oracle (mâu thuẫn giữa nhu cầu kết nối hợp đồng thông minh với dữ liệu thế giới thực). Bản thân Blockchain không thể tự quan sát thế giới bên ngoài để biết nhiệt độ xe hàng có đúng 6 °C hay lô rau có tuân thủ thời gian cách ly thuốc trừ sâu hay không, mọi thông tin đều phải đi qua nguồn trung gian gọi là oracle (người nhập liệu hoặc cảm biến). Nếu dữ liệu đưa vào ban đầu đã sai, Blockchain vẫn lưu giữ nguyên thông tin sai đó.

Dù vậy, nghiên cứu của Giulio Caldarelli (nhà nghiên cứu về quản trị kinh doanh và công nghệ Blockchain tại Đại học Verona, Ý) cũng cho thấy rủi ro này giảm đi đáng kể trong mạng có phân quyền. Khi mọi đơn vị tham gia đều có danh tính rõ ràng và chịu sự kiểm tra, giám sát lẫn nhau, khả năng cố tình khai gian sẽ thấp hơn nhiều so với mạng công khai ẩn danh.

## Các nền tảng Blockchain liên quan

Trong lĩnh vực truy xuất nguồn gốc nông sản, Ethereum và hệ sinh thái Hyperledger là hai nhóm nền tảng được nghiên cứu và áp dụng rộng rãi nhất.

### Nền tảng Ethereum

Ethereum là nền tảng Blockchain công khai mã nguồn mở phổ biến nhất hỗ trợ hợp đồng thông minh bằng ngôn ngữ Solidity. Điểm mạnh của Ethereum là cộng đồng lập trình lớn và hệ thống công cụ phát triển sẵn có. Tuy nhiên, khi áp dụng mạng chính Ethereum cho chuỗi rau củ nhỏ, phí giao dịch (gas) tăng giảm thất thường theo thị trường tiền mã hóa và việc mọi dữ liệu đều hiển thị công khai gây khó khăn cho việc bảo vệ thông tin kinh doanh cũng như kiểm soát chi phí.

### Nền tảng Hyperledger Fabric và giải pháp IBM Food Trust

Hyperledger Fabric là nền tảng Blockchain có phân quyền mã nguồn mở do Linux Foundation phát triển, hướng tới các bài toán doanh nghiệp và chuỗi cung ứng. Nền tảng này áp dụng quy trình xử lý ba bước (chạy thử giao dịch, sắp xếp thứ tự rồi mới ghi vào sổ cái) giúp hệ thống chạy nhanh và dễ mở rộng hơn. Ba ưu điểm nổi bật của Hyperledger Fabric gồm: quản lý tài khoản xác thực theo từng tổ chức (Membership Service Provider, MSP), hỗ trợ kênh riêng (Channels) để giữ kín dữ liệu kinh doanh giữa các nhóm đối tác, và hoạt động không cần tiền mã hóa.

Ví dụ thực tế nổi tiếng nhất xây dựng trên Hyperledger Fabric là hệ thống IBM Food Trust do Walmart và IBM thử nghiệm cho thịt lợn và xoài tươi. Kết quả cho thấy thời gian tìm nguồn gốc một lô xoài giảm từ khoảng 7 ngày xuống còn 2,2 giây. Dù IBM Food Trust thiết kế cho các tập đoàn lớn với chi phí thuê bao cao, kiến trúc lõi của Hyperledger Fabric vẫn rất phù hợp để tinh gọn cho nhóm HTX và cửa hàng quy mô nhỏ.

### So sánh các nền tảng tiềm năng

Bên cạnh Ethereum và Hyperledger Fabric, Hyperledger Sawtooth cũng xuất hiện trong một số thử nghiệm kết hợp cảm biến IoT nông nghiệp.

Table: So sánh một số nền tảng Blockchain cho truy xuất nguồn gốc {#tbl:so-sanh-nen-tang}
| Tiêu chí | Ethereum (mạng chính) | Hyperledger Fabric | Hyperledger Sawtooth |
|---|---|---|---|
| Loại mạng | Công khai (Public) | Liên minh phân quyền (Consortium) | Liên minh / Tư nhân |
| Quản lý tài khoản | Địa chỉ ví ẩn danh | Tài khoản xác thực theo từng tổ chức (MSP) | Phân quyền theo khóa mạng |
| Bảo mật dữ liệu riêng | Công khai toàn mạng | Hỗ trợ kênh riêng (Channels) | Hỗ trợ ở mức hạn chế hơn |
| Phí giao dịch | Phí gas biến động | Không có phí tiền mã hóa | Không có phí tiền mã hóa |
| Ngôn ngữ lập trình | Solidity, Vyper | Go, Java, Node.js (Chaincode) | Python, Go, Rust, JavaScript |
| Mức độ ứng dụng thực tế | Cao trong nghiên cứu | Rất cao (IBM Food Trust và nhiều dự án) | Trung bình, chủ yếu thử nghiệm |

Bảng so sánh trên cho thấy Hyperledger Fabric vượt trội về quản lý danh tính tổ chức, bảo vệ thông tin thương mại theo kênh riêng, không tốn phí tiền mã hóa và có mức độ ổn định thực tế cao hơn trong chuỗi cung ứng nông sản.

## Tình hình nghiên cứu và các công trình liên quan

Các nghiên cứu trước đây về ứng dụng Blockchain trong truy xuất nguồn gốc nông sản chia thành hai hướng chính: xây dựng mô hình kỹ thuật kết hợp IoT/RFID và phân tích các yếu tố thực tiễn, rào cản khi đưa vào áp dụng.

### Hướng tiếp cận tích hợp Blockchain với IoT và RFID

Công trình đầu tiên của Feng Tian (nhà nghiên cứu về hệ thống thông tin và chuỗi cung ứng tại Đại học Kinh tế và Kinh doanh Vienna, Áo, 2016) đề xuất gắn thẻ RFID với Blockchain cho chuỗi nông sản nhằm tự động ghi nhận thông tin qua từng khâu và hạn chế sửa đổi dữ liệu tập trung. Tuy nhiên, nghiên cứu này chưa xử lý bài toán chi phí thẻ RFID đối với rau củ giá trị thấp và chưa tách riêng phần lưu trữ ngoài chuỗi.

Tiếp đó, Miguel Pincheira Caro và các cộng sự (nhóm nghiên cứu về IoT và Blockchain trong nông nghiệp tại trung tâm Fondazione Bruno Kessler, Ý, 2018) xây dựng hệ thống thử nghiệm AgriBlockIoT kết nối cảm biến IoT với Blockchain, đồng thời so sánh giữa Ethereum và Hyperledger Sawtooth. Kết quả chỉ ra nền tảng phân quyền Sawtooth cho tốc độ phản hồi nhanh và tiêu tốn tài nguyên ổn định hơn Ethereum. Ở mức tổng quan thiết kế, Huanhuan Feng và các cộng sự (nhóm nghiên cứu về chất lượng, an toàn thực phẩm và kỹ thuật nông nghiệp tại Đại học Nông nghiệp Trung Quốc, 2020) đề xuất khung kiến trúc nhiều lớp (nghiệp vụ, dữ liệu/IoT, Blockchain, ứng dụng) kèm lưu đồ giúp đánh giá khi nào chuỗi cung ứng thực sự cần dùng Blockchain.

### Hướng tiếp cận thực nghiệm và rào cản triển khai

Ở hướng nghiên cứu thực tế, Reshma Kamath (nhà nghiên cứu về ứng dụng Blockchain doanh nghiệp tại Đại học Northwestern, Mỹ, 2018) phân tích thí điểm Walmart – IBM Food Trust, ghi nhận lợi ích lớn về tốc độ truy tìm nhưng cũng chỉ ra khó khăn khi chuẩn hóa dữ liệu giữa nhiều nhà cung cấp có trình độ công nghệ khác nhau. Andreas Kamilaris và các cộng sự (nhóm nghiên cứu công nghệ thông minh trong nông nghiệp tại Viện IRTA, Tây Ban Nha và trung tâm RISE, Síp, 2019) nhận định rằng ngoài các giới hạn kỹ thuật, kỹ năng sử dụng công nghệ của nông dân và sự thiếu đồng bộ về quy định pháp lý là trở ngại lớn nhất.

Đáng chú ý, Kay Behnke và Marijn Janssen (hai nhà nghiên cứu về quản trị chuỗi cung ứng và hệ thống thông tin tại Hà Lan, trong đó Marijn Janssen công tác tại Đại học Công nghệ Delft, 2020) phỏng vấn bốn chuỗi cung ứng thực phẩm và chỉ ra 18 điều kiện cần đáp ứng trước về kinh doanh, pháp lý, chất lượng và quy trình truy xuất; theo đó các bên phải chuẩn hóa cách làm việc và cơ chế quản lý chung trước khi đưa Blockchain vào sử dụng. Gần đây, Igor Tasic và các cộng sự (nhóm nghiên cứu kỹ thuật công nghệ thông tin và nông nghiệp tại Đại học Kỹ thuật Cartagena, Tây Ban Nha, 2025) nghiên cứu trực tiếp mặt hàng rau củ tươi tại châu Âu và thẳng thắn chỉ ra nguyên nhân Blockchain hay gặp khó trong thực tế do chi phí đầu tư cao, biên lợi nhuận thấp và khó nối với phần mềm cũ. Tại Việt Nam, Phạm Hải Vũ (nhà nghiên cứu về kinh tế – chính sách công và nông nghiệp, từng công tác tại Học viện Quốc gia Nông học AgroSup Dijon, Pháp, 2020) cho rằng nên chọn tập dữ liệu tối giản và ưu tiên áp dụng trước cho phân khúc rau sạch, hữu cơ có chứng nhận VietGAP thay vì dàn trải cho rau thông thường.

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
| Tasic et al. (2025) | Rau củ tươi (EU) | Blockchain + IoT | Phân tích thẳng thắn lý do khó triển khai với rau tươi | Gắn bối cảnh châu Âu, chưa đề xuất mô hình tinh gọn |

Có thể thấy hai điểm còn hạn chế trong các nghiên cứu trước đây. Thứ nhất, nhiều giải pháp kỹ thuật giả định chuỗi lớn có sẵn thiết bị RFID hoặc cảm biến IoT, chưa rút gọn thao tác nhập liệu và cấu trúc dữ liệu cho hộ nông dân và HTX quy mô nhỏ. Thứ hai, các nghiên cứu trong nước chưa kết hợp trực tiếp yêu cầu của Thông tư số 02/2024/TT-BKHCN vào một mô hình kiến trúc Consortium Blockchain dùng IPFS và mã QR.
