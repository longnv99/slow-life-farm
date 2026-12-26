# 10.4 · Điều khiển cảm ứng và bố cục

[Ảnh và clip](review.html) · [QA, chi phí và queue](qa.md) · [D143](../../DECISIONS.md#d143) · [UI-04](../../../phases/10.4-mobile.md) · [Việc để kiểm tại 11](../../../phases/11-qa.md#mobile104)

**Development Acceptance · PARTIAL.** Chủ dự án duyệt riêng phần độc lập sau khi #28 vào main tại `565c463`. Chưa đóng UI-03, UI-04, gate 10 hay các gate trước. Dừng ở PR review, chưa có quyền làm 10.5.

## Thử trên bản production

- Từ menu chính hoặc Tạm dừng, vào **Cài đặt → Điều khiển → Bố cục cảm ứng**. Màn dọc có bộ chọn nhóm. Chuyển **Cần đi** sang bên phải để dùng tay trái cho các nút. Chọn riêng Gọn, Chuẩn, Lớn và Ở góc, Cao hơn, Vào trong cho hai cụm. Sơ đồ chỉ hướng và cỡ tương đối. Khoảng trống thực giới hạn dịch chuyển để còn chỗ cho sáu slot, thẻ luống và vùng an toàn. Các vị trí có thể gần nhau khi màn quá hẹp.
- Tải lại, thử từng tay và chọn **Đặt lại bố cục**. Nút này chỉ đặt lại hai cụm và bên đặt cần. Hành trình cần, chế độ chạy, hỗ trợ giữ, Mouse Look, phím và độ nhạy vẫn riêng. **Khôi phục điều khiển mặc định** trong Đổi phím vẫn áp dụng cho toàn bộ điều khiển. Lưu qua settings v1, kiểm kiểu và revision. Giữ world v6.
- Giữ cần, dùng ngón thứ hai vuốt vùng trống, ngón thứ ba nhấn bàn tay. Thử nhả từng ngón, chạy, nhảy, hủy, chuyển slot, mở menu khi đang giữ, xoay máy và dùng lại chuột. Nút giữ trên thẻ câu và nút hành động dùng chung một chủ sở hữu trong Input. Kiểm capture trước tick, không tạo vòng lặp riêng. Quyền chuột vẫn cần gesture mới sau khi nhả.
- Mở túi hạt, cuộn ngang đến vật tư cuối, kiểm không đổi lựa chọn khi kéo. Đổi hướng và kiểm vị trí được chọn còn thấy được. Mở túi đồ, sửa lượng, đóng bàn phím bằng Enter, kiểm không có giao dịch đến khi xác nhận. Guard, xác nhận sau ghi và giao dịch giữ nguyên.

## Đối chiếu và giới hạn

[Cozy Soft Glass](../../UI_DESIGN_SYSTEM.md), [V3.3 A](../10.1/mobile-v33/README.md) mẫu 02, 04, 07, 09 và [UX07, UX08](../10.0/issues.md). Giữ hàng vật tư ngang, hủy riêng, hành lang trung tâm cho phao, phản hồi chạy và kích thước đích tối thiểu 44 CSS px. Giữ thứ tự điều khiển cũ, mở bảng bố cục cạnh Đổi phím. Không có tài nguyên runtime mới. Tra cứu Astra offline “touch joystick multitouch controls” không có kết quả phù hợp.

**Release Acceptance · PARTIAL.** Thiết bị thật và duyệt trải nghiệm còn UNVERIFIED. Tại 11 hoặc trước phát hành, QA và chủ dự án cần thử trực tiếp Chrome Android, Safari iOS, Iris Xe và máy lai. Kiểm cảm giác mỏi, tầm với, thao tác dài, notch, thanh trình duyệt, bàn phím, xoay khi câu, quỹ đạo phao, rung và độ trễ vật lý. Giữ FAIL lịch sử cùng nguồn, không gộp queue khác hash.
