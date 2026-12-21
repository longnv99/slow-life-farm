# Khả năng đọc, vùng chạm và nhập liệu

[Kiểm bố cục](measurements/responsive.json) · [Luồng](measurements/flows.json) · [Trạng thái](measurements/states.json) · [Bảng màu đo](measurements/contrast.json) · [Gallery](measurements/gallery.json)

## Vùng che theo cách đo UI-00

Hợp bounding rect chrome chính của HUD tại x,y bắt đầu 2, bước 4 CSS px, mỗi điểm 16 px². Loại tâm, vùng vuốt trong suốt, bóng, nền 3D. Có thanh nhanh, clock, nav, gợi ý, điểm tì và bảng hạt khi mở. Mỗi ô là % thường / % chọn hạt tại 100%. [Baseline](../../10.0/mobile-audit.md) dùng HUD thật, có khác biệt về số lệnh và bối cảnh. Đây là mốc tham khảo bố cục, không phải cùng bản chạy trước và sau.

|Cỡ|10.0|A|B|C|
|---|---:|---:|---:|---:|
|1920×1080|2,86 / 6,53|2,41 / 4,44|2,51 / 4,54|2,39 / 4,39|
|1366×768|5,86 / 12,79|4,85 / 8,78|4,92 / 8,93|4,81 / 8,75|
|1024×768|7,88 / 17,59|6,47 / 11,70|6,63 / 11,97|6,41 / 11,57|
|844×390|18,32 / 32,16|13,83 / 17,88|13,83 / 17,88|13,62 / 17,77|
|667×375|25,57 / 37,53|18,54 / 23,61|18,54 / 23,61|17,78 / 22,93|
|390×844|17,73 / 33,51|13,86 / 26,05|13,86 / 26,05|13,40 / 25,21|

Ba hướng trong mục tiêu đề xuất 8%, 20%, 30%. Không thay AC. Tâm 44×44 không có mẫu giao ở HUD thường và hạt. Cùng rect cần và nút hành động trước và sau. Đo cả inset trái phải 44, đáy 21 tại 667 bằng CDP. Ngang hẹp cuộn riêng dải hạt theo chiều ngang. Dọc dùng ba cột. Vật tư hết dùng gạch ngang, khóa lệnh. Chưa đo giao với cả thân cây, tay, phao di chuyển hoặc ngón thật. HUD này chưa gồm mọi nút điều khiển của game.

## Chữ, tương phản và thao tác

- Chromium 156, DPR 1. 3 mẫu × 6 cỡ × 13 trạng thái × 2 mức chữ = **468**. [Phép kiểm](measurements/check.mjs) đo scrollWidth, tràn chữ, giao vùng bấm, kích thước đích, hàng quyết định và tâm. Cỡ nhỏ nhất 44×44 CSS px. Bảng dài cuộn trong khung. So 100% và 200% font gốc, có reflow. Không thay thế zoom của browser và cài đặt chữ thiết bị. Kích thước đo trong prototype. Khung so sánh thu nhỏ làm đích nhỏ theo tỷ lệ, dùng 1:1 hoặc mở riêng để kiểm chạm.
- [Fontconfig](measurements/fonts.py) đọc cmap Latin + Vietnamese, 330/325/326 mã với Nunito/Fraunces/Lora. Không thiếu mã trong bảy câu thử hoặc U+1EA0–1EF9. Câu có dấu xuất hiện trong thư viện và mẫu. Kiểm ảnh không thấy cắt dấu. Kết quả không bao phủ mọi tổ hợp ký tự.
- [Độ chói sRGB](measurements/contrast.mjs), cặp chữ và nền nhỏ nhất A 5,65, B 4,85, C 6,21. Cặp điều khiển A 3,65, B 3,62, C 4,76. Focus hai lớp trắng và #102921. Dấu chọn hình học, chữ trạng thái và núm chuyển bên. Đối chiếu ảnh menu, vườn, kết quả trên cả ba trời tại 667. Vùng chữ chính có nền đỡ. Cần kiểm lại khi ánh sáng thay đổi liên tục, nhất là nền bán trong suốt C. Phép tính dùng màu token đặc, chưa xác nhận từng pixel alpha, mọi hover hoặc WCAG toàn bộ.
- Thử Tab, Shift+Tab, Enter, Escape, chuyển lớp và trả focus. Shift+Esc về chọn mẫu trong gallery. I mở túi, J mở Nhật ký, giữ Tab cho điều hướng focus trong bản mẫu, Q mở lựa chọn, E thử lệnh trực tiếp, 1–6 đổi dụng cụ. J chỉ là phím thử, chưa đổi phím Tab của game. Các nút Quay lại và Hủy cùng đường với Escape. Không can thiệp lịch sử trang của trình duyệt.
- Cá chờ chặn Escape. Khi đầy, chỉ mở cất, gợi ý vừa đủ một chồng, quay lại focus Giữ cá, nhấn đúp nhận một cá mẫu. Xác nhận thay dữ liệu đặt Hủy đầu. Đã thử bật Giảm rung camera khi bốn nhóm hoạt ảnh vẫn bật, mô phỏng OS reduce và chọn Tắt. Giá trị có hiệu lực của UI không đổi lựa chọn nhóm.
- **UNVERIFIED** trên Iris Xe, Chrome Android, Safari iOS, TalkBack, VoiceOver, bàn phím ảo, zoom hệ điều hành, notch, tầm ngón và vuốt đồng thời. Joystick và vùng nhìn chỉ giữ chỗ cho kiểm bố cục. Chưa nghiệm thu H17, FOV, motor, phát âm, camera, phao động, thời gian tới lệnh thật hay độ dễ hiểu với người chơi.
