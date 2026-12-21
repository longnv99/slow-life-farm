# 07 · Sáu viewport

DPR 1, Chromium Linux. Ba cỡ đầu chuột/phím. Ba cỡ sau isMobile + hasTouch, xoay bằng resize. Chọn từng kích thước trong [gallery](review.html#gallery). Mỗi cỡ có HUD, hạt, túi, Pause, phao. Số đo từ [desk](measurements/desk.json), [touch](measurements/touch.json), [lake](measurements/lake.json), [phone](measurements/phone.json) và [tổng hợp](measurements/derived.json).

|CSS px|HUD %|Hạt %|Chờ cá %|Phao x,y|Cao Pause nhìn thấy / tổng|Nhận xét|
|---|---:|---:|---:|---|---|---|
|1920×1080|2,86|6,53|2,83|960,484|1015 / 1699|Nhiều khoảng trống hai bên, Resume vẫn dưới nếp cuộn|
|1366×768|5,86|12,79|5,57|683,344|722 / 1699|Túi lọt 627 px, Pause cuộn 977 px|
|1024×768|7,88|17,59|7,46|512,344|722 / 1699|Bảng giống thành ba hàng. Chưa thử tablet thật|
|844×390|18,32|32,16|13,10|422,175|367 / 1613|Túi 374/522 px. Khi túi đầy hai nút quyết định cá cần cuộn|
|667×375|25,57|37,53|17,81|334,168|353 / 1613|Túi 360/522 px, 1260 px cuộn Pause, tay phải gần nút hủy|
|390×844|17,73|33,51|13,24|195,378|793 / 1634|Túi một cột 766 px, đổi hạt đẩy hai tay lên 90 px|

**Đo vùng che** · [survey](survey.mjs) lưu bounding rect, [measure](measure.mjs) lấy hợp các hộp chrome chính trên lưới 4 CSS px, bỏ nút Quăng cần ẩn lúc Waiting (pct thô trong phone còn tính nút). Gồm header, nav, vị trí, feedback, footer, nút action, stick, inspector và bảng nổi. Không đo alpha, góc bo, bóng, dòng thời tiết nằm ngoài header hay tay 3D. Đây là ước lượng diện tích bố cục, không phải tỷ lệ pixel vật thể biến mất. Tâm 6 px được loại khỏi mặt nạ để kiểm vật khác che tâm.

- **Tâm và phao** · Không có mẫu giao vùng 44×44 giữa màn ở 18 ảnh chơi chính. Chiếu điểm tiếp nước theo gốc ném, yaw và khoảng cách bằng camera Three.js khi Waiting, steady, không quẫy. Vùng 24×24 quanh điểm có 0 px mẫu giao HUD ở cả sáu. Ở [667](screenshots/667x375-float.webp), nút Hủy (516,279,44,44) nằm trên cổ tay, cách mép phải hotbar 35 px. Chưa đo cả quỹ đạo cá.
- **Cây, gà, vật tương tác** · 1366, HUD [bình tưới](screenshots/water.webp) 7,22%, thu 7,32%, [gà](screenshots/hen.webp) 6,92%, ổ 6,30%, cửa 6,14%, khay 6,50%. Vùng tâm 44×44 trên các đích này không giao. Không ngoại suy ra toàn bộ hình con vật. **Dụng cụ** · Footer 381×69 tại (493,668) khi tưới, 294×54 tại (187,309) lúc câu 667. Không giao nút khác trên mẫu chuẩn. Kiểm thêm silhouette của tay và dụng cụ ở Phase 11.
- **Đích chạm và ngón cái** · Ở 667, joystick 112×112 tại (40,233), A 66×66 tại (568,265), nút phụ 44×44. Khoảng vuốt giữa hai cụm ở y=285 rộng 364 px trước khi mở hạt. Bảng hạt x162–505 cắt gần hết khoảng này. Ở 390, A chuyển y624→534, stick y592→502. Đổi vị trí có thể gây hụt khi chơi lâu. Chưa đo tầm với người thật.
- **Chồng, cuộn, chữ** · Không có cặp rect điều khiển giao nhau trong 24 trạng thái HUD/hạt/túi/Pause chuẩn. Nút chính ≥44 theo hai chiều, ngoại lệ summary Đàn cao 22–26. Hạt ngang cách 2 px, nav cách 4, lượng cách 4. Không tràn ngang dialog theo client/scrollWidth. Đã cuộn đến Tiếp tục ở cả sáu bằng scrollIntoView. Danh sách trong túi cuộn riêng. Ở 844, [đầy túi](screenshots/full.webp) dialog 367/398, hàng quyết định y351–395 vượt đáy vùng thấy. Lệnh Cất vẫn nhìn rõ.
- **Safe area** · [CDP](measurements/layout.json) trái/phải 44, đáy 21 ở 667. [Ảnh](screenshots/insets.webp) nav chạm x623, cần x44. Bảng giống y209–307 và footer y300–354 giao nền 7 px. Nút hạt cuối y303, slot bắt đầu y305, chưa có bằng chứng đè hitbox. Portrait thử Creative và [chữ gấp đôi](accessibility.md).
- **Ba ngón** · CDP tại 667, stick dịch −37 px, ngón nhìn +55 px, giữ A. Sau 24 tick yaw −0,165 rad, Z −0,764 m, stick 0,925, hold true. Xoay sang 390, stick về 0, hold false, sau cancel không trượt thêm. Không chứng minh từng thứ tự nhả hoặc thao tác đồng thời trên cây thật.
- **Bàn phím** · Nhập 999 ở quầy desktop, Tab từ Pause và thử Escape. inputMode numeric có trong mã. Bàn phím ảo OS, mép notch thực, Safari, landscape khóa xoay và phím gắn ngoài chưa xác minh. Kiểm lại focus ô số và nút gửi khi visualViewport co, không tự gửi khi Done.

Ưu tiên 10.4 cho vùng vuốt, điểm tì cố định, tay thuận và safe area. UI-04 vẫn cần phần cứng. Không yêu cầu thử máy thật trong phiên này.
