# Slow Life · Cozy Soft Glass

**Phase 10.1 · Vòng 2**　[Phòng duyệt](review.html)　[Kiểm chứng và giới hạn](verification.md)　[Token và tài nguyên](system.md)　[Lịch sử A/B/C](../concepts/README.md)

Chủ dự án đã duyệt **hướng mỹ thuật** theo sáu ảnh. [D131](../../../DECISIONS.md#d131) cho phép dựng bản tương tác riêng để duyệt độ giống. UI-00 và UI-01 còn PARTIAL. Mọi thao tác dưới đây dùng dữ liệu trong bộ nhớ, không đọc hoặc ghi thế giới thật.

**Điều chỉnh sau lần duyệt 2922e83** · Menu chính và mẫu Tạm dừng mặc định nhìn chéo từ ngoài hồ vào mặt tiền cabin. Đầu cầu gỗ ở tiền cảnh, căn nhà và hoa ven hiên ở phía sau. Trên điện thoại dọc, khung chụp riêng chừa nước phía dưới cho bảng kính. [Menu dọc](screenshots/390-01-main-menu.webp) · [Tạm dừng dọc](screenshots/390-04-pause-menu.webp).

Mở ✦ Duyệt → Phong cảnh để so **Từ hồ nhìn vào nhà** với **Từ bờ nhìn ra hồ**. Tạm dừng từ HUD vẫn giữ cảnh đang chơi. Ảnh 01 và 04 dưới đây phản ánh hướng nhìn mới do chủ dự án yêu cầu sau sáu ảnh tham chiếu.

## Mở và thử

Mở **Slow-Life-10.1-Cozy-Soft-Glass.html** được giao kèm hoặc [review.html](review.html) cùng thư mục tài nguyên. GitHub hiển thị mã nguồn HTML. Để xem qua localhost, từ gốc repo chạy `python -m http.server 4411 --directory docs/evidence --bind 127.0.0.1` rồi mở [phòng duyệt](http://127.0.0.1:4411/10.1/soft-glass/review.html).

- Bấm **✦ Duyệt** ở cạnh màn, biểu tượng ✦ trên điện thoại hoặc **F2**. Chọn màn, trạng thái, cảnh, giờ, cỡ, chữ và vật liệu. Mở mẫu sẽ đặt lại dữ liệu. Chế độ 1:1 giữ kích thước CSS để kiểm chạm. Chế độ vừa khung có thể thu nhỏ đích. Thêm `?clean` để ẩn nút duyệt, F2 vẫn dùng được.
- Thử Tiếp tục → Tạm dừng → Cài đặt → Chuyển động. Quay lại hai lần để về cảnh. Khi mở Cài đặt trực tiếp từ bảng duyệt sẽ thấy mẫu đã bật giảm rung. Chọn **Mặc định mới** để thử cấu hình 10.2. Đổi giờ và thời tiết trong Chung.
- Trong HUD, **1–6** đổi dụng cụ, **3** mở vật tư, **I** mở túi, **Tab** từ cảnh chưa có focus mở sổ, **H** ẩn HUD. Khi đã ở trong bảng, Tab và Shift+Tab di chuyển focus. **Esc** lùi một lớp. Chọn mũi tên nhỏ ở gợi ý để xem thêm. Dùng **E**, nhấn gợi ý hoặc nhấn luống dâu để thực hiện lệnh chính. **X**, chuột phải hoặc nút đóng để hủy danh sách. Vuốt cảnh vườn sang phải rồi mở lại danh sách để thử đổi bên.
- Thử cất hai quả rồi lấy ra một. Trong mẫu cá đầy túi, cất hết một chồng rồi quay lại Giữ cá. Mẫu lỗi cố tình từ chối lần ghi đầu. Thử hủy hoặc ghi lại. Khi chọn trạng thái đang tải, màn đứng tại tình huống này để xem. Dùng bảng duyệt để đổi tình huống.
- Bản tự chứa hoạt động độc lập cho vòng 2. Liên kết lịch sử trong bản đó tìm tệp vòng 1 `Slow-Life-10.1.html` cùng thư mục. Bản trong repo mở trực tiếp [phòng duyệt cũ](../concepts/review.html).

## Sáu ảnh kết quả

|[01 · Menu chính](screenshots/01-main-menu.png)|[02 · HUD](screenshots/02-hud.png)|
|---|---|
|[![Menu chính](screenshots/01-main-menu.png)](screenshots/01-main-menu.png)|[![HUD](screenshots/02-hud.png)](screenshots/02-hud.png)|
|[03 · Túi đồ](screenshots/03-inventory.png)|[04 · Tạm dừng](screenshots/04-pause-menu.png)|
|[![Túi đồ](screenshots/03-inventory.png)](screenshots/03-inventory.png)|[![Tạm dừng](screenshots/04-pause-menu.png)](screenshots/04-pause-menu.png)|
|[05 · Cài đặt](screenshots/05-settings.png)|[06 · Thao tác](screenshots/06-action-menu.png)|
|[![Cài đặt](screenshots/05-settings.png)](screenshots/05-settings.png)|[![Thao tác](screenshots/06-action-menu.png)](screenshots/06-action-menu.png)|

**Mobile giả lập**　[HUD ngang 667×375](screenshots/667-02-hud.webp)　[Túi dọc 390×844](screenshots/390-03-inventory.webp)　[Cài đặt dọc 390×844](screenshots/390-05-settings.webp)

## So từng ảnh mẫu

Đã xem sáu ảnh đính kèm theo nội dung trong cuộc trò chuyện và mở lại sáu ảnh Chromium sau chỉnh sửa. Dùng cùng khung 1672×940, chênh tối đa một hàng pixel về tỷ lệ. So bằng mắt, không gán điểm. Không có tệp PNG gốc riêng trong checkout để đo sai số pixel. Chữ và tương tác thuộc DOM. Cảnh là ảnh sạch từ chính build Slow Life. Các lớp sáng và bóng thuộc prototype.

|Màn|Phần đã bám mẫu và chỉnh sau khi xem|Phần cần chủ dự án xem|
|---|---|---|
|01|Bảng rộng 490 px, khoảng 29,3% màn. Logo trên trái, nhánh lá, mặt trời, hồ và thông. Cabin nhô lên khỏi nút chính. Góc mới từ trên mặt hồ, cầu chéo lên phía hiên, logo và kính ở bên trái.|Theo yêu cầu mới, mặt tiền và biển Bến câu hiện bên phải. Núi và phản chiếu đơn giản hơn tranh mẫu. Nét chữ logo dùng Lobster Two, chưa phải bản vẽ chữ riêng cuối cùng.|
|02|Luống 05, hai tay, bình tưới ô 4 và sáu vật thể nổi. Khôi phục hai vạch tạm dừng bị va tên CSS, tăng cỡ dụng cụ, giảm lớp sáng trên rau. Tâm không bị thanh che.|12:00 theo cảnh ngày. Thêm mũi tên mở lựa chọn. Mép tay sát thanh hơn, tay bị cắt khi crop dọc. Chất đất, lá và ánh nắng còn khác tranh mẫu.|
|03|Hai tab, 5×3, dâu đang chọn có hai quả minh họa lớn, chuyển hai chiều. Căn cột số, tăng cỡ vật thể và thêm nền đỡ sau số. Hiện tồn hai bên, số ô và giới hạn.|Dùng hướng dương, bí đỏ, khoai và phân theo danh mục thật thay các món minh họa. Lưới gom theo loại. Khung bên phải dành chỗ cho dữ liệu nên dâu nhỏ hơn. Mép cảnh vẫn rõ để giới hạn blur.|
|04|Bảng dọc lệch trái, biểu tượng hồ, năm hàng và nút tiếp tục. Căn lại nhà và rương, dùng chung ba lô và sổ. Thử từ HUD vẫn giữ vườn, mở trực tiếp mới đặt hồ.|Bảng dọc thu gọn bên dưới đầu cầu trên điện thoại. Góc mới nhìn vào bờ thay cho góc nhìn ra hồ trong tranh. Giờ và thời tiết nằm trong Cài đặt → Chung. Mẫu chỉ theo dõi lượt vào, chưa phát H17.|
|05|Hai cột, năm mục với vật thể riêng. Giảm rung bật, bốn nhóm còn bật, toàn cục Tắt như mẫu. Thêm giải thích khi bị giới hạn, cuộn nội bộ khi chữ lớn.|Mở riêng vẫn dùng ảnh bờ nhìn ra hồ. Mở từ menu hoặc Tạm dừng sẽ giữ nền màn cha. Tông nền phụ thuộc màu cảnh sau kính. Trên dọc các mục xếp phía trên. Chưa điều khiển máy ảnh, âm thanh hay shader thật.|
|06|Bảng 479 px bên phải, đường vàng mảnh tới luống, dâu và hoa nổi. Loại lệnh khi đã ẩm hoặc đã bón. Ở sát phải, chuyển bảng sang trái. Trên dọc đưa xuống dưới tâm.|Hai vị trí crop mô phỏng một đích. Chưa kiểm chiếu 3D, che khuất, giữ tưới theo dãy hoặc phao động. Lúc phóng chữ 200% trên màn hẹp, ẩn thanh nhanh trong danh sách để dành chỗ cuộn.|

## Điểm dừng

Chờ chủ dự án duyệt độ giống, nhất là góc hồ, nét logo, mức che của HUD và độ sâu vật thể. Giữ [20 vấn đề](../concepts/ux-issue-mapping.md) trong game mở. Chưa tích hợp, đổi keybind, chuyển dữ liệu cũ, triển khai 10.1A/10.2/10.3 hoặc nghiệm thu phát hành.
