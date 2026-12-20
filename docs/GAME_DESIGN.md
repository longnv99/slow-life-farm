# Game Design Document · Development Kit 1.1

**Simple controls, believable interactions, immersive feedback.** Mỗi hành động có chủ ý rõ, phản hồi ngay và kết quả đáng tin. Dùng một thao tác để mở cửa, nghiêng bình thấy nước chạm đất, nghe tiếng bước thay đổi khi đi lên hiên. Có thể bỏ qua hoạt động hoặc tắt chuyển động phụ mà vẫn hoàn thành vòng chơi.

Đây là tầm nhìn sản phẩm. Mức thực hiện theo [PROGRESS](PROGRESS.md), phân biệt Có/Nâng/Mới trong [ma trận](INTERACTION_MATRIX.md). Web local-first, một người chơi, không tài khoản, backend riêng hay đồng bộ đám mây. Không đổi thời gian thật lấy tiến trình.
## Vision
First-person 3D Cozy Farming & Life Simulator, single-player web desktop/mobile. Phong cách [Semi-realistic Cozy Đà Lạt](ART_DIRECTION.md) với trang trại cao nguyên, hồ câu, rừng thông, sương sớm, nhà gỗ ấm áp. Tagline: A little farm. A quiet lake. A slower life.
Giữ chiều sâu cảnh, sự thư giãn và tín hiệu gần ở mọi mức đồ họa. [Ngân sách](PERFORMANCE_BUDGET.md) điều chỉnh chi phí trình bày. Giữ nguyên luật, mô phỏng, điều khiển, tương tác và số lượng vật nuôi trên desktop lẫn mobile.
Pillars: tự do, tương tác có trọng lượng, thế giới sống, tiến triển không áp lực, thiên nhiên và âm thanh. Không combat, stamina bắt buộc, chết đói, bệnh chết vật nuôi, deadline, streak, nợ, quảng cáo hay multiplayer. Không mô phỏng nông nghiệp công nghiệp.
## Core loops
Trồng: chuẩn bị đất → gieo → chăm → quan sát → thu hoạch → dùng/bán/trồng tiếp. Nuôi: quan sát → cho ăn/nước → vuốt ve → thu sản phẩm → chăm chuồng. Câu: chọn vị trí → quăng → chờ → kéo → giữ/thả. Sống: đi dạo, ngồi hiên, pha trà, nấu ăn, trang trí. Mọi loop độc lập, không bắt buộc hoàn thành loop khác. Phiên 5 phút có thể thu hoạch/cho ăn/câu; phiên 30 phút có thể phát triển vườn; chơi lâu dài qua bộ sưu tập và mở rộng.
## World
Mục tiêu 150×150m, có thể tăng tới 200×200m sau đo hiệu năng; thiết kế hồ và bến mới phù hợp cơ chế câu cá. Một scene liên tục, không open world. Nhà gỗ có nội thất, hiên nhìn hồ; vườn 24 ô ban đầu, mở tới 48; nhà kính 12 ô; chuồng gà/vịt gần vườn nhưng tách hồ câu; đồng cỏ dê/cừu/bò; kho và bàn dụng cụ; quầy bán hàng tự phục vụ; đường mòn vòng hồ, ghế nghỉ, rừng thông viền map. Ranh giới tự nhiên, không rơi khỏi map. Lối đi rõ, khoảng cách từ nhà tới từng hoạt động chính mục tiêu dưới 60 giây đi bộ. Không bắt buộc chạy.
## Đầu phiên · Đích theo [D118](DECISIONS.md#d118)

Chơi mới và Tiếp tục đều dẫn vào [căn nhà nhìn ra hồ](art-references/lakeside-cozy-cabin/README.md). Sau phục hồi và quyết định cá nếu có, mở mắt ở góc ngủ, nhìn về cửa sổ rồi đứng cạnh giường. Cho bỏ qua hoặc tắt. Không bắt buộc ngủ, không tua giờ hay thay thưởng. Nghỉ tự chọn, trở lại tab và lệnh về hiên là ba luồng riêng. [09.8C](../phases/09.8C-wake.md) cung cấp trải nghiệm, [10.2](../phases/10.2-shell.md) nối menu.

## Nội dung theo milestone
Vertical slice: 3 cây, 3 gà, 4 cá, nhà, hồ, save, 1 chu kỳ thu hoạch. Alpha: 6 cây, gà/vịt/dê, kho, mua bán, nhà kính. Beta: 8 cây, thêm cừu/bò, nấu ăn, trang trí, weather live, journal. Sau alpha thêm 06A/06B cho điều khiển, tương tác và phản hồi. Beta sau 10 gồm nâng cấp hình và UI. Release sau QA và gate 12, không cắt chiều sâu để chạy đủ số lượng. Nếu asset/hiệu năng chưa đạt, gate dừng và xin duyệt điều chỉnh. Không thêm NPC phức tạp, sinh sản, máy kéo, xây tự do, bản đồ mới trong v1.
## Chất lượng trải nghiệm

Chơi ngắn vẫn hoàn thành một hành động có ích. Chơi lâu không cần spam click, giữ liên tục khi phù hợp và hủy được. Thế giới phản hồi theo chất liệu, mức ẩm, ánh sáng, loài và khoảng cách. Giữ tỷ lệ, màu, âm thanh và nhịp chuyển động thống nhất. Đo trên thiết bị đích từ mỗi lần thay đổi. [Điều khiển](PLAYER_EXPERIENCE.md), [thế giới](WORLD_INTERACTION.md), [hình](ART_DIRECTION.md) và [UI](UI_DESIGN_SYSTEM.md) cụ thể hóa các tiêu chuẩn.

## Trải nghiệm
Tutorial tùy chọn 3–5 phút, hướng dẫn theo ngữ cảnh, có thể xem lại. Không ép lịch: sáng chăm vườn, trưa nấu ăn, chiều câu, tối ngồi hiên chỉ là gợi ý. Chế độ Relaxed mặc định; Assist hỗ trợ câu, thao tác giữ và camera; không mất thành tích. Creative chỉnh môi trường và thử trang trí, không phá save chính. Tiến trình mở khóa bằng trải nghiệm và tiền ảo, không cần online.
