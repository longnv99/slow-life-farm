# 08 · Khả năng tiếp cận

|Kiểm|Ghi nhận|Hành động cần kiểm lại|
|---|---|---|
|Chỉ bàn phím|Esc, Enter, Tab và Quay lại ở Thời tiết giữ được vị trí. Tab mở Nhật ký từ cảnh. focus body ở Lưu và lúc back, mất mốc ở kho cá. [Chuỗi](navigation-flow.md)|10.2–03 đặt focus khi thay con trong dialog đã mở. 10.5 kiểm Shift+Tab, phần tử vừa bị xóa và đóng panel bằng I|
|Xung đột|[Đổi phím](screenshots/remap.webp) báo “I đã dùng cho Túi đồ”. Esc hủy, còn Pause. I ở Weather không giữ lớp|10.5 tránh bắt phím khi soạn, khi có dialog con hoặc đã xử lý sự kiện|
|Tên và tín hiệu|Có nhãn icon, aria-pressed, progress, meter lực/căng và live. Sổ câu cá thực tế bốn trang, Reset đổi cả vị trí. Tên nút Giữ/Thả có chữ|Dùng cùng tên nhìn/đọc, lý do disabled qua mô tả, một thông báo sau ghi, không đọc mỗi tick|
|Tương phản|[Tính sRGB](measurements/derived.json) màu đặc. Chữ dialog 9,63:1, trắng trên nút 9,36:1. Viền focus #edb263 chỉ 1,67:1 trên kem. Dưới 3:1|10.1 kiểm nền kề, hai lớp focus. Màu chữ thường ≥4,5:1, chữ lớn và control ≥3:1|
|Phóng chữ|[390×844](screenshots/text2x.webp), gấp đôi font tính được trong Pause qua script ngoài. Cao 3201 px, ngang 354/354. Có 8 nút nội dung 63–84 px trong 44 px, gồm Thời tiết, Túi, Lưu và ba tùy chọn|Cho wrap và cao tự động, kiểm lại ở zoom trình duyệt và font OS. Đây là probe chữ, không thay zoom thật|
|Vận động|Summary đàn dưới 44. Có đổi tay, hành trình, toggle chạy/dùng, nhạy chuột và vuốt riêng. [Ba ngón](mobile-audit.md) nhả khi xoay|10.4 giữ điểm tì, có cách hủy khi không thể giữ, thử ngón rời trước và mất capture|
|Âm, rung, chú ý|Giảm rung lưu được, FOV động tạm ngưng. Có Assist và chữ khi cá cắn. Tắt âm nằm cả ở Pause và túi. Không có chỉ báo riêng khi AudioContext bị chặn|10.5 kiểm mute trước gesture, cue không phụ thuộc âm/màu, mức giảm chuyển động và nhịp đọc tin|

Đọc mã [Controls](../../../src/ui/Controls.tsx), [Gardening](../../../src/ui/Garden.tsx), [HUD](../../../src/ui/Fishing.tsx) và [style](../../../src/ui/style.css). Chưa đánh giá bằng trình đọc màn hình, độ mỏi hay phản ứng tiền đình. Phase 11 giữ TalkBack, VoiceOver, phím thật, động tác dài và QA-05. Không chứng nhận WCAG từ các mẫu này.
