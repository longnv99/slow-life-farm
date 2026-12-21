# 06 · Chuột và bàn phím

**Bằng chứng** · [desk](measurements/desk.json), [input](measurements/input.json), [motion](measurements/motion.json), [live](measurements/live.json), [adapter](../../../src/input/browser.ts), [Input](../../../src/input/input.ts). Giữ riêng PA-03a, không gán mọi độ trễ cho engine.

|Ca|Đã thấy|Diễn giải|
|---|---|---|
|H17 → điều khiển|Space, HUD tại tick farm 0, I mở túi. Lần không bỏ qua, W đổi vị trí, không có nhảy ngoài ý muốn|Kiểm lại phím remap Space ở 10.1A|
|Rê / kéo|Rê 600→810 yaw 0,2669. Kéo từ 810→1365 ở y380, yaw −1,3981. Nhả giữ nguyên|Chỉ dùng clientX/Y khi drag. Delta −1,665 rad, 95,4°. Cần khoảng 2.094 px cho 360° ở 0,003 rad/px. Không mô phỏng biên OS vật lý|
|W trên hiên|Từ P07, 24 tick không kéo đi 0,77292 m, kéo 8 px mỗi tick đi 0,77049 m (tổng từng đoạn XZ)|Chênh khoảng −0,31%, có đổi hướng. Không có bằng chứng giảm mạnh vận tốc trong mẫu. Không loại trừ trễ event, rớt tick hay shader|
|Giữ qua modal|Ba lần giữ W rồi I, nhả W khi trong túi, Esc. Mở/đóng không đổi Z và walking=false sau đóng|Chưa tái hiện kẹt. blur tổng hợp khi giữ W về Pause, resume sạch. Chưa thử Alt+Tab hệ điều hành|
|Phím tắt|Tab gameplay mở Nhật ký. Trong dialog Tab chuyển focus. Gán I cho Tiến báo trùng, Esc hủy gán. I ngoài input ở Weather đóng cả lớp|Phân tuyến Esc theo lớp trên cùng. Thử fullscreen khi browser nuốt Esc. Không suy kết quả từ onCancel|
|Click và giữ, đọc mã|Click khi dịch <5 px và cùng aimId. Giữ hàng sau 160 ms. Chuột trái có thể bắt đầu tưới hoặc ném khi kéo, phải/X hủy|Kiểm khi thay aim giữa nhấn và nhả, tránh lệnh trễ sau mất capture. Chưa xác nhận lỗi gửi kép|

## Hợp đồng đề nghị cho 10.1A, chưa triển khai

1. Cho chọn Kéo hoặc Mouse Look trong cài đặt máy. Sau gesture chuột hợp lệ vào vùng chơi, tự nhìn theo chuyển động không cần giữ. Hiện “Esc để hiện chuột”. Không xin quyền tự động lúc tải, H17 hay khi đóng menu. Click kích hoạt không phát A.
2. Dùng pointerLockElement và pointerlockchange làm nguồn thật. Chỉ một luồng movementX/Y tới Input.look. Không cộng delta kéo. Giữ pitch, độ nhạy, ray, khóa câu, Shift, Space, E và chuyển động theo yaw. Kiểm 360° nhiều vòng trên chuột thật.
3. Lần Esc đầu nhả khóa kể cả khi browser bắt phím. Sau đó ưu tiên lớp trên và fullscreen, không mở/đóng pause kép. Mở mọi menu, pending, lỗi, blur, hidden, mất WebGL hoặc chuyển sang touch đều nhả khóa và xóa phím, hold, delta, timer. Không biến release thành ném hoặc xác nhận.
4. Đóng UI trả focus. Chỉ xin lại sau gesture mới. Không hỗ trợ API, throw, reject, pointerlockerror hay phản hồi muộn đều phải cho kéo ngay, nêu lý do ngắn và có thử lại. Touch không xin khóa, giữ ba pointer và chống chuột tổng hợp.
5. So trước/sau trên cùng máy, ≥30 mẫu 60 Hz ổn định, p95 ≤2 khung và ≤33,33 ms theo [PA-03a](../../../phases/06a-player.md). Thử W/A/S/D trước và sau kéo, frame 250 ms, nhả trong tick, khóa câu, tưới, trang trí, fullscreen, máy lai, clip vào/ra. Không đóng [UI-01A](../../../phases/10.1A-mouse-look.md) từ audit này.
