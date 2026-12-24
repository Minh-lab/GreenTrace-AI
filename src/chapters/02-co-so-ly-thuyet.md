# Cơ sở lý thuyết

Để xây dựng mô hình truy xuất nguồn gốc và phân loại chất lượng phù hợp cho chuỗi rau củ quy mô nhỏ, tôi hệ thống hóa các kiến thức nền tảng gắn trực tiếp với ngăn xếp công nghệ mà hệ thống triển khai gồm Blockchain liên minh, lưu trữ ngoài chuỗi với IPFS và PostgreSQL, mã QR, nền tảng Hyperledger Fabric 2.5 LTS và trí tuệ nhân tạo (Artificial Intelligence, AI) trong phân loại ngoại quan nông sản. Cuối chương, tôi tổng quan các công trình nghiên cứu liên quan nhằm làm rõ những khoảng trống kỹ thuật cần giải quyết.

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

Để giải quyết các hạn chế về niềm tin và nguy cơ sửa đổi dữ liệu sau khi ghi, tôi trình bày các khái niệm cốt lõi của Blockchain gắn trực tiếp với mô hình mạng liên minh mà hệ thống áp dụng gồm cấu trúc sổ cái phân tán, đồng thuận Raft, hợp đồng thông minh, đặc trưng mạng có phân quyền và giới hạn thực tế.

### Khái niệm và cấu trúc sổ cái phân tán

Blockchain là một sổ cái phân tán (distributed ledger) vận hành trên nhiều nút mạng (node) thuộc các tổ chức độc lập, trong đó dữ liệu giao dịch được gom thành từng khối (block) nối tiếp nhau theo thời gian. Độ an toàn của sổ cái dựa trên ba nền tảng mật mã gồm hàm băm SHA-256, cây Merkle và chữ ký số. Mỗi khối lưu dấu thời gian, mã tóm tắt các giao dịch trong khối (gốc cây Merkle) và giá trị băm của khối liền trước.

![Cấu trúc liên kết khối và cây Merkle trong sổ cái Blockchain (Nguồn: Matthäus Wander, Wikimedia Commons, CC BY-SA 3.0)](../../assets/minh-hoa/chuong-2/wikimedia-blockchain-block.png){#fig:cau-truc-blockchain width=14.5}

Như thể hiện ở hình @fig:cau-truc-blockchain, mỗi khối (Block 10, Block 11, Block 12) đều liên kết chặt với khối trước thông qua trường `Prev_Hash`, còn các giao dịch (`Tx0` đến `Tx3`) được băm gom lên gốc `Tx_Root`. Nếu một bên tự ý sửa nội dung ở khối cũ, giá trị băm của khối đó lập tức thay đổi và không còn khớp với chuỗi khối phía sau. Do bản sao sổ cái được lưu đồng bộ tại nhiều tổ chức độc lập, mọi chỉnh sửa trái phép dữ liệu quá khứ đều bị phát hiện ngay. Trong bài toán rau củ, cơ chế chỉ ghi nối tiếp mà không sửa đè giúp bảo toàn lịch sử canh tác, bàn giao, phân loại chất lượng và kiểm định sau khi đã xác nhận.

### Cơ chế đồng thuận Raft và hợp đồng thông minh

Vì sổ cái không phụ thuộc vào một máy chủ trung tâm duy nhất, các nút mạng cần một cơ chế đồng thuận (consensus mechanism) để thống nhất thứ tự và tính hợp lệ của các khối mới. Đối với mạng doanh nghiệp có danh tính xác thực, **cơ chế đồng thuận Raft** được ưu tiên nhờ thiết kế gọn nhẹ theo mô hình bầu chọn nút lãnh đạo (leader) để sắp xếp giao dịch và sao chép nhật ký sang các nút theo sau (follower). Raft không yêu cầu đào khối tốn điện năng, đạt độ trễ xác nhận thấp và vẫn tiếp tục hoạt động bình thường khi một phần nút gặp sự cố ngừng máy.

Song song với đồng thuận, **hợp đồng thông minh (smart contract)** là chương trình được triển khai trực tiếp trên sổ cái và tự động thực thi khi các điều kiện nghiệp vụ được đáp ứng. Trên nền tảng Hyperledger Fabric, hợp đồng thông minh được gọi là **chaincode** và có thể phát triển bằng **TypeScript** để đồng bộ ngôn ngữ với tầng máy chủ ứng dụng web. Trong chuỗi cung ứng rau củ, hợp đồng thông minh đảm nhận vai trò kiểm tra quyền ghi theo từng tổ chức, chặn sai sót trình tự (không cho đóng gói khi lô hàng chưa qua phân loại đạt chuẩn), kiểm soát giới hạn khối lượng và khóa ngay lô hàng khi cơ quan kiểm định phát lệnh thu hồi.

### Mô hình mạng Blockchain liên minh có phân quyền

Hệ thống áp dụng mô hình **Blockchain liên minh có phân quyền (Consortium Blockchain)**, trong đó chỉ các tổ chức đã được xác thực danh tính mới có quyền tham gia mạng và ghi giao dịch lên sổ cái. So với mạng công khai ẩn danh dễ lộ thông tin và phát sinh phí giao dịch biến động, hoặc mạng nội bộ do một đơn vị duy nhất nắm quyền nên thiếu tính tin cậy chéo, mô hình liên minh cân bằng tốt cả yêu cầu minh bạch lẫn khả năng kiểm soát chi phí.

Trong bối cảnh chuỗi rau củ quy mô vừa và nhỏ, Blockchain liên minh mang lại ba lợi thế trực tiếp: không sử dụng tiền mã hóa nên chi phí vận hành ổn định; phân quyền rõ ràng theo vai trò của từng tổ chức (hợp tác xã, đơn vị sơ chế – phân phối và cơ quan kiểm định); và cho phép chia sẻ hạ tầng nút mạng ở cấp tổ chức thay vì buộc từng hộ nông dân tự đầu tư máy chủ.

### Vai trò và giới hạn của Blockchain trong truy xuất rau củ

Khi áp dụng Blockchain vào chuỗi cung ứng rau củ, cần nhìn nhận khách quan cả giá trị mang lại lẫn giới hạn thực tế. Công nghệ này phát huy hiệu quả rõ rệt trong việc ngăn chặn sửa đổi dữ liệu sau khi ghi, tạo sổ cái dùng chung đáng tin cậy giữa nhiều tổ chức và rút ngắn đáng kể thời gian truy ngược nguồn gốc khi xảy ra sự cố an toàn thực phẩm.

Tuy nhiên, Blockchain không giải quyết được mọi vấn đề. Công nghệ này chỉ bảo đảm dữ liệu **sau khi đã đưa lên chuỗi** không bị thay đổi, không tự kiểm tra được tính đúng đắn của thông tin nhập vào ban đầu và không tự ngăn được hành vi đánh tráo vật lý hay sao chép tem mã QR ngoài thực tế. Vì vậy, sổ cái cần kết hợp chặt với quy trình xác nhận chéo giữa các bên và cơ chế hậu kiểm độc lập.

## Lưu trữ ngoài chuỗi và mã QR

Do đặc thù sổ cái phân tán không phù hợp để lưu trực tiếp ảnh độ phân giải cao hay tài liệu PDF dung lượng lớn, hệ thống kết hợp lưu trữ ngoài chuỗi (IPFS và PostgreSQL) cùng tem mã QR để vừa bảo đảm tốc độ tra cứu, vừa kiểm chứng được tính nguyên vẹn của hồ sơ.

### Lưu trữ kết hợp on-chain và off-chain với IPFS và PostgreSQL

Trong kiến trúc hệ thống, dữ liệu được tách thành hai lớp lưu trữ là trên chuỗi (on-chain) và ngoài chuỗi (off-chain). **Lưu trữ on-chain** chỉ ghi các thông tin lõi gọn nhẹ (mã lô, trạng thái, dấu thời gian, chữ ký xác nhận, kết quả phân loại chất lượng) cùng giá trị băm kiểm chứng để bảo đảm tốc độ đóng khối và tính bất biến. **Lưu trữ off-chain** giữ toàn bộ dữ liệu dung lượng lớn và dữ liệu phục vụ truy vấn nhanh trên hai thành phần bổ trợ nhau:

- **Hệ thống Tệp Liên hành tinh (InterPlanetary File System, IPFS):** Do Juan Benet đề xuất năm 2014, IPFS là kho lưu trữ tệp phân tán định danh theo nội dung. Mỗi tệp ảnh chụp vườn rau, ảnh mẫu phân loại AI, bản đồ nhiệt Grad-CAM hay bản quét chứng nhận VietGAP khi đưa lên IPFS sẽ nhận một mã định danh nội dung (Content Identifier, CID) sinh ra trực tiếp từ giá trị băm của tệp; nếu nội dung tệp bị sửa dù chỉ một byte, mã CID sẽ thay đổi hoàn toàn.
- **Cơ sở dữ liệu quan hệ PostgreSQL:** Lưu trữ tài khoản người dùng, nhật ký canh tác chi tiết, ghi chú vận chuyển và thông tin chỉ mục phục vụ tìm kiếm, lọc và tổng hợp nhanh trên ứng dụng web. Để tránh rủi ro sửa lén dữ liệu trong cơ sở dữ liệu quan hệ, mỗi bản ghi chi tiết đều được chuẩn hóa định dạng và băm bằng hàm **SHA-256** để lưu giá trị băm gốc lên sổ cái Blockchain.

![Cơ chế kết nối lưu trữ on-chain trên Blockchain và off-chain trên IPFS (Nguồn: Prashar et al., 2020)](../../assets/minh-hoa/chuong-2/mdpi-sust2020-fig2.png){#fig:onchain-offchain width=14.5}

Như minh họa ở hình @fig:onchain-offchain, hợp đồng thông minh trên Blockchain chỉ lưu giá trị băm dữ liệu (`Data hash`) và mã định danh IPFS (`IPFS hash`) của từng sự kiện thay vì lưu toàn bộ tệp gốc. Khi người tiêu dùng hoặc cơ quan quản lý tra cứu, hệ thống tự động tải dữ liệu chi tiết từ PostgreSQL và tệp minh chứng từ IPFS, tính lại giá trị băm SHA-256 rồi so khớp với giá trị lưu trên sổ cái để xác nhận hồ sơ còn nguyên vẹn hay đã bị chỉnh sửa.

### Vai trò của mã QR trong truy xuất nguồn gốc

Để liên kết trực tiếp từng gói rau vật lý ngoài thị trường với hồ sơ số trên sổ cái, hệ thống sử dụng nhãn mã QR in trên bao bì. Mã QR đáp ứng Tiêu chuẩn Quốc gia (TCVN) 13275:2020 về vật mang dữ liệu truy xuất, có chi phí in ấn rất thấp phù hợp với rau củ giá trị nhỏ và cho phép người tiêu dùng quét trực tiếp bằng camera điện thoại thông minh để mở trang tra cứu trên trình duyệt mà không cần cài đặt ứng dụng riêng hay đăng nhập tài khoản.

### Bài toán dữ liệu đầu vào và vấn đề Oracle

Thách thức lớn nhất khi đưa Blockchain vào chuỗi cung ứng thực tế là chất lượng dữ liệu đầu vào, thường gọi là bài toán Oracle (mâu thuẫn giữa sổ cái số khép kín với dữ liệu thế giới thực). Bản thân Blockchain không thể tự quan sát để biết lô rau có đúng khối lượng hay tuân thủ đủ thời gian cách ly thuốc bảo vệ thực vật hay không; nếu dữ liệu nhập ban đầu đã sai, sổ cái vẫn lưu cố định thông tin sai đó.

Theo nghiên cứu của Caldarelli (2020), rủi ro này giảm đi đáng kể trong mạng có phân quyền. Khi mọi tổ chức tham gia đều có danh tính xác thực, chịu sự kiểm tra và ký xác nhận chéo từ đối tác nhận hàng kế tiếp, đồng thời bổ sung bằng chứng hình ảnh ngoại quan đã khóa toàn vẹn, khả năng cố tình khai báo gian dối sẽ bị thu hẹp hơn nhiều so với hệ thống ẩn danh hoặc đơn phương công bố.

## Nền tảng Hyperledger Fabric 2.5 LTS

Trong số các công nghệ sổ cái phân tán hiện nay, hệ thống lựa chọn triển khai trên **Hyperledger Fabric 2.5 LTS** — phiên bản hỗ trợ dài hạn của nền tảng Blockchain phân quyền mã nguồn mở do Linux Foundation phát triển dành cho bài toán doanh nghiệp và chuỗi cung ứng.

### Kiến trúc và quy trình xử lý giao dịch

Hyperledger Fabric được thiết kế theo kiến trúc mô-đun cho phép tách biệt rõ vai trò giữa các thành phần hạ tầng:

- **Dịch vụ quản lý định danh tổ chức (Membership Service Provider, MSP):** Cấp và xác thực chứng thư số X.509 cho từng tổ chức và từng đơn vị tham gia, giúp hợp đồng thông minh xác định chính xác ai là người gọi giao dịch.
- **Nút mạng (Peer) và cơ sở dữ liệu trạng thái CouchDB:** Mỗi tổ chức vận hành nút Peer giữ bản sao sổ cái đồng bộ và thực thi hợp đồng thông minh; trạng thái hiện tại của các lô rau được lưu dạng tài liệu JSON trên CouchDB để hỗ trợ truy vấn linh hoạt.
- **Cụm sắp xếp giao dịch (Orderer) dùng đồng thuận Raft:** Tiếp nhận các giao dịch đã được xác nhận chữ ký, sắp xếp theo thứ tự nhất quán và đóng thành khối mới để phân phối đồng bộ tới toàn bộ nút Peer trong kênh dùng chung (`Channel`).

Thay vì buộc mọi nút cùng chạy lại giao dịch theo trình tự cố định dễ gây nghẽn, Hyperledger Fabric áp dụng quy trình ba bước **Thực thi – Sắp xếp – Xác nhận (Execute – Order – Validate)**: ứng dụng gửi đề nghị giao dịch để nút Peer chạy thử hợp đồng thông minh và ký chứng thực, sau đó cụm Orderer sắp xếp giao dịch vào khối, cuối cùng mọi nút Peer kiểm tra tính hợp lệ của chữ ký và ghi nhận khối vào sổ cái. Hiệu quả thực tế của nền tảng này đã được chứng minh qua hệ thống IBM Food Trust do Walmart và IBM thử nghiệm cho nông sản tươi, giúp rút ngắn thời gian truy tìm nguồn gốc một lô xoài từ khoảng 7 ngày xuống còn 2,2 giây.

### Hợp đồng thông minh TypeScript và kết nối Fabric Gateway

Phiên bản **Hyperledger Fabric 2.5 LTS** mang lại hai cải tiến quan trọng giúp đơn giản hóa việc triển khai cho chuỗi cung ứng quy mô nhỏ:

- **Cơ chế kết nối Fabric Gateway:** Trước đây, ứng dụng máy khách phải tự kết nối tới nhiều nút Peer để thu thập chữ ký chứng thực rồi tự gửi sang cụm Orderer, làm mã nguồn kết nối rất phức tạp. Với Fabric Gateway tích hợp sẵn trong Fabric 2.5 LTS, máy chủ ứng dụng chỉ cần kết nối tới một nút Peer đại diện; nút này tự động điều phối quá trình mô phỏng, gom chữ ký chứng thực và cam kết khối vào sổ cái.
- **Hợp đồng thông minh TypeScript theo cơ chế dịch vụ (CCAAS):** Fabric 2.5 LTS hỗ trợ viết chaincode bằng TypeScript và vận hành độc lập dưới dạng dịch vụ container (Chaincode-as-a-Service, CCAAS). Cách triển khai này giúp đồng bộ ngôn ngữ lập trình với máy chủ ứng dụng và giao diện web, đồng thời giúp hệ thống chạy ổn định trong môi trường Docker cục bộ mà không phụ thuộc cơ chế dựng container lồng nhau dễ phát sinh lỗi.

## Trí tuệ nhân tạo trong phân loại chất lượng rau củ

Để khắc phục sự thiếu nhất quán của việc phân loại ngoại quan bằng mắt thường và bổ sung bằng chứng hình ảnh cho hồ sơ lô rau, tôi tìm hiểu nhóm kỹ thuật thị giác máy tính gọn nhẹ cùng phương pháp giải thích kết quả mô hình.

### Phân loại chất lượng rau củ bằng thị giác máy tính

Trong kiểm tra ngoại quan tự động, **mạng nơ-ron tích chập (Convolutional Neural Network, CNN)** cho phép máy tính học trực tiếp các dấu hiệu bề mặt từ ảnh chụp rau củ như độ đồng đều màu sắc, vết thâm dập, lá héo úa hoặc nấm mốc. Cách làm này thay thế việc thiết lập thủ công các ngưỡng màu cố định, vốn dễ sai lệch khi thay đổi chủng loại rau củ hoặc điều kiện ánh sáng tại kho sơ chế.

Việc huấn luyện một mạng học sâu từ đầu thường cần hàng chục nghìn ảnh và máy chủ đồ họa chuyên dụng, vượt quá điều kiện của các cơ sở nông sản quy mô nhỏ. Phương pháp **học chuyển giao (Transfer Learning)** khắc phục hạn chế này theo hai bước: tận dụng một mô hình đã được huấn luyện sẵn trên tập ảnh tổng quát quy mô lớn, sau đó chỉ tinh chỉnh lại các lớp cuối trên tập ảnh rau củ mục tiêu. Nhờ đó, quá trình huấn luyện diễn ra nhanh hơn và mô hình vẫn duy trì độ ổn định khi số lượng ảnh thu thập tại địa phương còn giới hạn.

Đối với cơ sở sơ chế chỉ trang bị máy tính phổ thông, kiến trúc mạng cần đủ gọn để chạy mượt mà không cần card đồ họa rời. **MobileNetV3** do Andrew Howard và các cộng sự đề xuất năm 2019 là lựa chọn phù hợp vì được tối ưu để cắt giảm số tham số và chi phí tính toán, giúp suy luận nhanh trực tiếp trên bộ xử lý trung tâm (CPU) phổ thông. Trong bài toán của đề tài, mô hình nhận đầu vào là ảnh chụp mẫu rau củ và tính ra xác suất sản phẩm ở trạng thái tươi hoặc hư hỏng; từ mức xác suất này, hệ thống quy đổi minh bạch theo ngưỡng định trước sang ba hạng chất lượng nghiệp vụ gồm Loại 1, Loại 2 và Loại bỏ.

Để đánh giá chất lượng mô hình một cách khách quan trên tập ảnh kiểm thử thay vì chỉ dựa vào tỷ lệ đoán đúng chung, cần theo dõi đồng thời bốn chỉ số tiêu chuẩn được tóm tắt ở bảng @tbl:chi-so-ai.

Table: Các chỉ số đánh giá mô hình phân loại chất lượng rau củ {#tbl:chi-so-ai}
| Chỉ số | Ý nghĩa cốt lõi | Tác động thực tế với bài toán rau củ |
|---|---|---|
| Độ chính xác tổng thể (Accuracy) | Tỷ lệ số ảnh dự đoán đúng trên tổng số ảnh kiểm thử | Cho cái nhìn tổng quan, nhưng dễ gây hiểu nhầm nếu số lượng ảnh tươi và ảnh hỏng chênh lệch lớn |
| Độ chuẩn xác (Precision) | Trong các ảnh được AI xếp vào một hạng, tỷ lệ ảnh thực sự thuộc hạng đó | Giúp đánh giá mức độ tránh báo nhầm rau tươi thành rau hỏng, hạn chế lãng phí hàng đạt chuẩn |
| Độ phủ (Recall) | Trong các ảnh thực tế thuộc một hạng, tỷ lệ ảnh được AI phát hiện đúng | Đặc biệt quan trọng với nhóm rau hỏng để giảm nguy cơ bỏ lọt sản phẩm kém chất lượng ra thị trường |
| Điểm F1 (F1-score) | Trung bình điều hòa kết hợp giữa Precision và Recall | Phản ánh sự cân bằng giữa tránh báo nhầm và tránh bỏ sót cho từng nhóm chất lượng |

Bảng @tbl:chi-so-ai cho thấy mỗi chỉ số phản ánh một khía cạnh rủi ro khác nhau tại khâu sơ chế. Do mục tiêu bảo vệ người tiêu dùng ưu tiên không để lọt lô rau hư hỏng, chỉ số Recall trên nhóm rau hỏng và F1-score cần được theo dõi chặt chẽ song song với Accuracy.

### Giải thích bằng Grad-CAM, giới hạn và kết hợp Blockchain

Một trở ngại lớn khi đưa học sâu vào kiểm soát thực phẩm là tính chất "hộp đen": người vận hành chỉ nhìn thấy nhãn phân hạng trả về mà không rõ mô hình căn cứ vào vùng ảnh nào. Kỹ thuật bản đồ nhiệt **Grad-CAM** do Ramprasaath R. Selvaraju và các cộng sự giới thiệu năm 2017 giải quyết vấn đề này bằng cách xác định những vùng ảnh tác động mạnh nhất tới dự đoán của mô hình, rồi phủ một lớp màu trực quan lên ảnh gốc. Trên ảnh đầu ra, các vùng màu nóng (đỏ, cam, vàng) khoanh nổi trực tiếp vị trí dập nát, úng nước hoặc héo úa, giúp nhân viên sơ chế dễ dàng kiểm chứng lại đề xuất của AI trước khi chốt hạng.

Tuy vậy, cần nhìn nhận thẳng thắn giới hạn kỹ thuật của AI thị giác máy tính trong bài toán nông sản. Mô hình xử lý ảnh chỉ quan sát được **chất lượng ngoại quan bề mặt**, không thể phát hiện dư lượng thuốc bảo vệ thực vật, kim loại nặng hay nhiễm khuẩn vi sinh bên trong sản phẩm. Ngoài ra, độ ổn định của dự đoán vẫn chịu ảnh hưởng bởi ánh sáng khu sơ chế, góc chụp, phông nền và việc mẫu rau được chọn chụp có thực sự đại diện cho toàn bộ lô hàng hay không.

Khi kết hợp hai công nghệ trong hệ thống tham khảo, AI và Blockchain bổ trợ lẫn nhau theo phạm vi rõ ràng. Mô hình AI tạo ra đánh giá ngoại quan thống nhất kèm ảnh mẫu gốc và bản đồ nhiệt Grad-CAM, còn sổ cái Blockchain lưu cố định kết quả phân hạng cùng giá trị băm của các hình ảnh này để chống chỉnh sửa về sau. Cách phối hợp này tạo chuỗi bằng chứng trực quan phục vụ đối chứng giữa các bên và hỗ trợ hậu kiểm, trong khi yếu tố an toàn hóa sinh vẫn do cơ quan kiểm định xác nhận qua quy trình lấy mẫu và cấp chứng nhận độc lập.

## Tình hình nghiên cứu và các công trình liên quan

Các công trình liên quan đến đề tài có thể phân thành ba hướng nghiên cứu chính gồm tích hợp Blockchain với phần cứng thu thập dữ liệu, khảo sát thực tiễn và rào cản triển khai, cùng ứng dụng học sâu phân loại nông sản tiến tới kết hợp Blockchain và AI.

### Nhóm nghiên cứu tích hợp Blockchain với phần cứng thu thập dữ liệu

Hướng tiếp cận đầu tiên tập trung kết nối sổ cái phân tán với thiết bị tự động như thẻ RFID và cảm biến IoT nhằm giảm thao tác nhập tay qua từng chặng. Công trình sớm của Tian (2016) đề xuất gắn thẻ RFID với Blockchain cho chuỗi nông sản để tự động cập nhật dữ liệu kho bãi và hạn chế chỉnh sửa tập trung. Tiếp đó, Caro và các cộng sự (2018) xây dựng nguyên mẫu AgriBlockIoT kết nối cảm biến IoT trên Ethereum và Hyperledger Sawtooth, chứng minh nền tảng phân quyền có độ trễ thấp và mức tiêu thụ tài nguyên ổn định hơn. Ở mức thiết kế tổng quát, Feng và các cộng sự (2020) đề xuất khung kiến trúc nhiều lớp kèm lưu đồ đánh giá điều kiện áp dụng Blockchain cho nông sản.

Hạn chế chung của nhóm nghiên cứu này là giả định chuỗi cung ứng có sẵn ngân sách đầu tư thẻ RFID hoặc mạng cảm biến IoT đồng bộ. Cách tiếp cận đó khó khả thi về chi phí đối với hộ nông dân và hợp tác xã rau củ quy mô nhỏ, đồng thời nhiều đề xuất sớm chưa tách rõ dữ liệu dung lượng lớn ra ngoài chuỗi.

### Nhóm nghiên cứu thực tiễn triển khai và rào cản áp dụng

Hướng tiếp cận thứ hai đi sâu phân tích các thí điểm thực tế để chỉ ra điều kiện kinh tế, quản trị và pháp lý khi vận hành Blockchain. Kamath (2018) khảo sát thí điểm Walmart và IBM Food Trust trên nền tảng Hyperledger Fabric, ghi nhận thời gian truy tìm nguồn gốc một lô xoài giảm từ 7 ngày xuống còn 2,2 giây, nhưng giải pháp này thiết kế cho tập đoàn lớn với chi phí thuê bao vượt tầm cơ sở nhỏ. Kamilaris và các cộng sự (2019) chỉ rõ kỹ năng số của nông dân và sự thiếu đồng bộ về pháp lý là rào cản lớn hơn cả yếu tố kỹ thuật, còn Behnke và Janssen (2020) rút ra 18 điều kiện biên về quy trình và quản trị cần chuẩn hóa trước khi áp dụng Blockchain. Gần đây, Tasic và các cộng sự (2025) nghiên cứu trực tiếp chuỗi rau củ tươi tại châu Âu và khẳng định biên lợi nhuận thấp là nguyên nhân chính khiến nhiều dự án khó duy trì. Tại Việt Nam, Phạm Hải Vũ (2020) khuyến nghị chọn tập dữ liệu tối giản và ưu tiên áp dụng trước cho phân khúc rau sạch, rau VietGAP.

Nhóm công trình này cung cấp cơ sở thực tiễn rất sát với bài toán rau củ, song chủ yếu dừng ở khảo sát, phân tích quản trị hoặc đánh giá lý thuyết. Các nghiên cứu trong nước trước đây chưa cụ thể hóa thành một kiến trúc kỹ thuật gắn trực tiếp với quy định mới tại Thông tư số 02/2024/TT-BKHCN.

### Nhóm nghiên cứu AI phân loại chất lượng và kết hợp Blockchain

Song song với truy xuất nguồn gốc, nhiều nghiên cứu gần đây tập trung tự động hóa đánh giá độ tươi nông sản bằng học sâu và mở ra xu hướng kết hợp Blockchain với AI. Gulzar (2023) xây dựng mô hình phân loại ảnh trái cây dựa trên kiến trúc nhẹ MobileNetV2 kết hợp học chuyển giao, đạt độ chính xác cao với chi phí tính toán thấp. Tương tự, Amin và các cộng sự (2023) ứng dụng CNN cùng học chuyển giao để phân loại độ tươi nông sản thay cho đánh giá cảm quan thủ công. Tuy nhiên, cả hai nghiên cứu mới dừng ở bài toán xử lý ảnh độc lập, chưa tích hợp giải thích vùng lỗi trực quan và chưa lưu vết kết quả vào hệ thống truy xuất đa bên.

Ở góc độ tổng quan đa công nghệ, Hassoun và các cộng sự (2023) hệ thống hóa xu hướng Truy xuất nguồn gốc 4.0 cho chuỗi rau củ quả, nhấn mạnh vai trò bổ trợ giữa Blockchain và thị giác máy tính. Tiếp đó, Ellahi và các cộng sự (2024) tổng quan các chuỗi cung ứng thực phẩm dùng Blockchain và chỉ ra hướng kết hợp với trí tuệ nhân tạo vẫn thiếu các mô hình thiết kế gọn nhẹ kèm cài đặt thử nghiệm cụ thể để kiểm chứng.

### So sánh tổng hợp và khoảng trống nghiên cứu

Để đối chiếu trực diện mức độ đáp ứng của các công trình đi trước với bài toán đặt ra, bảng @tbl:tong-hop-cong-trinh so sánh theo năm tiêu chí cốt lõi gồm: sử dụng Blockchain phân quyền, tách lưu trữ ngoài chuỗi, mức độ phù hợp chuỗi rau củ nhỏ, tích hợp AI phân loại có giải thích trực quan và gắn với khung pháp lý Việt Nam.

Table: So sánh các công trình liên quan theo năm tiêu chí cốt lõi {#tbl:tong-hop-cong-trinh}
| Công trình | Blockchain phân quyền | Lưu trữ ngoài chuỗi | Phù hợp chuỗi nhỏ | AI kèm giải thích | Gắn pháp lý VN |
|---|---|---|---|---|---|
| Tian (2016) | Không | Không | Không | Không | Không |
| Caro et al. (2018) | Có | Không | Không | Không | Không |
| Kamath (2018) | Có | Một phần | Không | Không | Không |
| Kamilaris et al. (2019) | Khảo sát | Khảo sát | Một phần | Không | Không |
| Feng et al. (2020) | Một phần | Một phần | Một phần | Không | Không |
| Behnke & Janssen (2020) | Khảo sát | Không | Một phần | Không | Không |
| Phạm Hải Vũ (2020) | Phân tích | Không | Có | Không | Một phần |
| Gulzar (2023) | Không | Không | Có | Một phần | Không |
| Amin et al. (2023) | Không | Không | Có | Một phần | Không |
| Hassoun et al. (2023) | Khảo sát | Khảo sát | Một phần | Khảo sát | Không |
| Ellahi et al. (2024) | Khảo sát | Khảo sát | Một phần | Khảo sát | Không |
| Tasic et al. (2025) | Khảo sát | Không | Có | Không | Không |
| **Hệ thống đề xuất** | **Có** | **Có** | **Có** | **Có** | **Có** |

Từ kết quả đối chiếu ở bảng @tbl:tong-hop-cong-trinh, tôi xác định ba khoảng trống nghiên cứu cụ thể làm cơ sở cho phần thiết kế ở Chương 3:

- **Thiếu mô hình kỹ thuật gọn nhẹ cho chuỗi rau củ nhỏ:** Nhiều giải pháp trước đòi hỏi thẻ RFID, cảm biến IoT hoặc hạ tầng quy mô tập đoàn, chưa tối giản chi phí và thao tác nhập liệu cho hộ nông dân và hợp tác xã.
- **Chưa gắn kết khung pháp lý mới của Việt Nam vào kiến trúc kỹ thuật:** Các nghiên cứu hiện có chưa ánh xạ trực tiếp nguyên tắc "một bước trước – một bước sau" của Thông tư số 02/2024/TT-BKHCN vào một hệ thống sổ cái liên minh kết hợp lưu trữ ngoài chuỗi và mã QR.
- **Chưa tích hợp khép kín Blockchain và AI có giải thích:** Truy xuất nguồn gốc bằng Blockchain và phân loại chất lượng bằng học sâu vẫn chủ yếu tách rời (như mức "Một phần" ở Gulzar và Amin khi chỉ có phân loại ảnh mà chưa có giải thích vùng lỗi); chưa có mô hình tinh gọn kết hợp mạng Hyperledger Fabric ba tổ chức với phân loại ngoại quan kèm Grad-CAM và ràng buộc kiểm soát trên hợp đồng thông minh.
