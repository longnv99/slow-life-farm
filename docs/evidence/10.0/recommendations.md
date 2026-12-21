# 11 · Kiến trúc thông tin và thứ tự triển khai

Đây là hai hướng để so với [luồng hiện tại](navigation-flow.md). Chưa chốt thiết kế, chưa mở phase kế tiếp. Điểm 1–5 là nhận định thiết kế, 5 thuận lợi nhất kể cả cột chi phí (ít công hơn), chưa đo bằng người chơi.

## Hai hướng

**A · Pause gọn, thao tác tại vật**. Sau đọc dữ liệu, menu chính gồm Tiếp tục nếu có world, Chơi mới, Cài đặt và Credits. Khi có lỗi hoặc pending, ưu tiên phục hồi hoặc quyết định cá, không cho tạo mới đi vòng. Cả hai lối vào hợp lệ dùng chung H17. Trong cảnh, giữ sáu slot và một động từ chính đi cùng tâm. Action Menu chỉ mở theo yêu cầu khi có nhiều hành động hợp lệ, có Hủy rõ. Không ép qua menu khi tưới, ném hoặc hái. Túi và Nhật ký có phím/nút trực tiếp. Pause đặt Tiếp tục đầu, sau đó Cài đặt, Thời tiết & giờ, Túi, Nhật ký, Lưu & khôi phục. Ghi nhớ nơi mở.

**B · Sổ làm trung tâm**. Giữ menu chính và hàng rào dữ liệu như A. Trong cảnh, một nút mở sổ có tab Đồ, Nhật ký, Điều kiện, Cài đặt, Lưu. Pause mở bìa có Tiếp tục. I/Tab nhảy thẳng tới đúng trang, touch cần chọn trang sau mở. Action Menu là danh sách ngắn tại cạnh màn hình, ưu tiên động từ mặc định, không thêm lớp vào lệnh giữ. Giảm số nút thường trực, tăng rủi ro phải tìm trang và quản lý focus.

|Hướng|Dễ học|Ít thao tác|Nhất quán|Desktop|Mobile|Mở rộng|Chi phí|Trợ năng|
|---|---|---|---|---|---|---|---|---|
|A|5|5|4|5|4|4|4|5|
|B|3|3|5|4|4|5|2|3|

Ưu tiên thử A đầu tiên vì J06 vẫn vào túi bằng một lệnh trên touch, quay lại dễ suy ra từ nguồn. B hợp nếu đo thấy cần giảm thêm nút HUD và người thử tìm được trang ngay. Dùng cùng fixture và giá trị ban đầu, so lệnh, số lần lùi, lỗi chọn sai, thời gian đến nút và vùng che. Không dùng điểm giả định làm nghiệm thu.

**Chung** · Túi và Kho là hai tab với “từ → đến”, số dư hai bên và preview. Quầy chỉ tại stall, tách Mua, Bán, Mở rộng. Bếp báo nguyên liệu đang ở kho. Nhật ký giữ bốn trang và trạng thái chưa mở. Lưu tách thao tác thường (lưu, xuất) khỏi thay thế (nhập, backup, tạo mới). Hiển thị bản hiện tại và ứng viên, nguồn, thời điểm và hậu quả, focus Hủy. Chờ ack, không đóng trước khi ghi. Không bỏ guard nhổ, reset, cá chờ hay xác nhận thay thế.

**Settings** · Một nguồn từ menu và Pause, nhóm điều khiển, hình ảnh, âm thanh, chuyển động/trợ năng. Giữ preset có thật. Phân biệt giờ trời với tốc độ farm. Tách Giảm rung camera, Thức giấc, môi trường, lửa/khói, tay/dụng cụ và toàn cục theo [mốc mới](../../../phases/10.2-shell.md#motion). Thử chọn ngược OS và migration trước phát hành.

## Phân công theo dependency

|Thứ tự|Phạm vi và ID|Đầu ra cần kiểm|
|---|---|---|
|1 · 10.1|UX06, 11, 18, 19|Mẫu Pause/Túi/cảnh báo. Nhãn dài, focus ≥3:1, chữ ≥4,5:1, 44×44, 200%|
|2 · 10.1A|UX01|Mouse Look tự động sau gesture, fallback kéo, Esc và P13 theo [hợp đồng](desktop-controls.md)|
|3 · 10.2|UX20, 02, 05, 12, 13, 17|Menu, action, HUD, H17, nhóm cài đặt, Back đúng lớp. Lập ma trận steady trước chỉnh|
|4 · 10.3|UX03, 04, 09, 10, 14|Cá chờ và save trước. Đo r1→r3, focus, lặp gửi, rồi túi, quầy, đời sống|
|5 · 10.4|UX07, 08|Thumb zones, joystick, nhiều ngón, safe area, bàn phím ảo, xoay, reset bố trí|
|6 · 10.5|UX15, 16 và kiểm lại toàn bảng|Keyboard, Assist, mute, rung/cue, focus, đọc nhãn, so ma sát với J01–14|
|7 · 11|QA, P, PA-03a, UI-04 và các tồn đọng riêng|Iris Xe, Android/iOS, thiết bị yếu, trình đọc màn hình, playtest và queue đúng build|

**Ước lượng 10.1** · Roadmap 1 phiên, độ khó vừa. Ước tính riêng 5–8 giờ kỹ thuật cho prototype có kiểm chứng. Khoảng 1–2 giờ rà CSS, chữ và màu, 2–3 giờ trạng thái thành phần dùng chung và áp vào ba mẫu, 2–3 giờ kiểm sáu cỡ, phím, tương phản, 200%, bundle và báo cáo. Giả định dùng font hệ thống, SVG sẵn có và component hiện tại. Loại trừ P13, đổi IA, tách steady, triển khai toàn bộ panel và nghiệm thu máy thật. Phải được giao sau khi UI-00 đạt hoặc có ngoại lệ D85.
