# 05 · Danh sách vấn đề trước sửa

Ưu tiên theo mức cản trở và bằng chứng, không dựa vào tần suất giả định. P0 mất dữ liệu/kẹt phiên, P1 khó điều khiển hoặc chặn tác vụ quan trọng, P2 ma sát hoặc thiếu phản hồi, P3 tinh chỉnh. **0 P0 · 1 P1 · 16 P2 · 3 P3**. Mười dòng đầu là thứ tự ưu tiên khi duyệt. Không có kết luận phổ biến trên người thật.

Mã màn theo [kiểm kê](screen-inventory.md). D = đã thấy trong chẩn đoán, G = giả thuyết từ mã, cần kiểm. K/M/T = phím/chuột/touch giả lập. 1366, 667, 844, 390 viết tắt theo chiều rộng [sáu cỡ](mobile-audit.md). Ước tính công kỹ thuật độc lập S ≤2 giờ, M 2–4 giờ, L 4–8 giờ, có phần dùng chung. Không cộng để cam kết lịch. Đề xuất chỉ áp dụng sau duyệt.

|ID|Mức|Màn|Tuyến|Cỡ · nhập|Cách tái hiện|Hiện tại|Kỳ vọng|Bằng chứng|Đề xuất|Phase|Công|Xác minh|
|---|---|---|---|---|---|---|---|---|---|---|---|---|
|UX01|P1|S09|J01 J02|1366 M+K|Rê tự do, giữ trái từ x810 tới 1365 khi đi|Không giữ thì yaw đứng yên, kéo hết biên mới quay 95,4°, phải đặt lại chuột|Xoay liên tục theo ý người chơi|desk hover/edge, browser.ts|Mouse Look theo gesture, Esc nhả, giữ Kéo|10.1A|L|D, yêu cầu chủ dự án|
|UX02|P2|S39 S42|J12 J14|1366 K|Esc → Lưu → Esc, so Quay lại. Thử I ở Thời tiết|Esc và I thoát cả Pause|Thoát một lớp có thể dự đoán|live saveEsc, input iFromWeather|Ngăn xếp lớp, chặn phím nền|10.2|M|D|
|UX20|P2|S44 S06 S31|J11 J01 J10|1366 M/K, 844 T|Giữ Thức giấc bật, chỉ đổi Giảm rung, reload, nhóm lửa|H17 5→0,85 s, lửa đứng, mất khói, nhãn chỉ nói camera|Ổn định camera độc lập, biết khi toàn cục giới hạn|steady-desk/touch, pair|Tách cài đặt theo 10.2, giữ lựa chọn cũ|10.2|L|D|
|UX03|P2|S39 S41|J12|1366 K|Tab đến Lưu → Enter → Quay lại → Tab|Focus body cả vào và ra, Tab tới Thời tiết|Vào tiêu đề hoặc nút an toàn, về đúng nơi|live saveBack, recovery import-preview|Giữ ref nút mở, trả focus sau commit|10.3|S|D|
|UX04|P2|S27 S28|J13|844 T/K|Túi đầy → Cất đồ → Quay lại|Focus body, hai quyết định y351–395 vượt đáy dialog ở lần đầu|Nhìn thấy lựa chọn, giữ đường phím|pending full/return|Chân dialog cố định, focus vào hướng dẫn hoặc Giữ nếu hợp lệ|10.3|M|D|
|UX05|P2|S37 S43|J11|6 cỡ KMT|Mở Pause, tìm Tiếp tục và Đổi phím|23 điều khiển trong luồng, cuộn thêm 1260 px ở 667|Resume và nhóm cài đặt dễ tìm|touch 667x375-end|Đưa Resume lên đầu, nhóm Âm, Điều khiển, Hình, Trợ năng|10.2|L|D|
|UX06|P2|S37|J11|390 T|Tăng gấp đôi font từng phần tử Pause|8 nút có nội dung cao hơn vùng bấm, chữ trắng tràn lên nền kem|Đọc được nhãn ở 200%|layout text2x|Chiều cao tối thiểu, cho xuống dòng, một cột khi cần|10.1|M|D mô phỏng|
|UX07|P2|S14 S13|J03|667 T|Chọn slot 3, lặp với inset đáy 21|HUD mẫu 37,53%, hạt cách 2 px, nền bảng và footer giao 7 px khi có inset|Còn vùng vuốt, tách nhóm|touch seed, layout insets|Neo bảng trên chiều cao thật của footer, thử thu sau chọn|10.4|M|D, chưa thấy bấm nhầm|
|UX08|P2|S13 S14|J03|390 T|Quan sát tay khi đổi sang hạt|Nút A và cần đi cùng dịch lên 90 px|Điểm tì ổn định|touch 390x844-hud/seed|Chừa làn cố định cho hai tay|10.4|M|D, rủi ro hụt|
|UX09|P2|S41|J12|1366 K/M|Nhập và chọn bản trước thay thế|Cùng lời “trở về hiên nhà”, không nêu loại backup. Thực tế mở ở Nhà gỗ|Biết nguồn, bản bị thay và nơi quay lại|recovery restore-preview/restored, Saves|Ghi rõ nguồn, so hai mốc, mô tả H17, giữ Hủy đầu|10.3|M|D|
|UX10|P2|S18 S20|J06 J07|667 T, 1366 M|Cất hoặc mua rồi xem chi tiết|Mất chọn và focus body, phải tìm lại để xem tồn|Biết số dư sau commit|touch receipt, garden receipt|Biên nhận kèm tồn, giữ hàng nếu còn, khóa gửi trùng|10.3|M|D|
|UX11|P2|S21|J04 J06|6 cỡ KMT|Mở túi, cuộn tới Đàn|summary cao 22 hoặc 26 px|Mục chạm ≥44×44|desk/touch bag|Padding dọc và focus bao vùng|10.1|S|D|
|UX12|P2|S08 S09 S10|J01|1366 M|Đợi hết H17, chưa mở Pause|Cách kéo nằm trong Pause, gợi ý ở lần đầu trống khi chưa có đích|Học nhìn và tương tác ngay|first handoff, App|Gợi ý đầu phiên bỏ qua được, đổi theo nguồn nhập|10.2|M|D, mức lạc hướng chưa đo|
|UX13|P2|S18 S37|J06|1366 K/M|Pause → Túi → Tiếp tục|Thoát ra cảnh, không còn đường về Pause trong bảng|Có thể về đúng cha|input afterBag|Ghi nguồn mở, thêm Back khi có cha|10.2|M|D|
|UX14|P2|S04 S39|J12|1366 K/M|Nạp snapshot hỏng hoặc abort khi lưu|Cảnh báo gộp xung đột, lỗi ghi và hỏng. Chỉ dẫn xuất chưa phân loại nguyên nhân|Biết việc an toàn kế tiếp|faults damaged/abort|Tách lỗi theo tín hiệu thật, ưu tiên xuất, tuyệt đối không tự reset|10.3|M|D|
|UX15|P2|S38|J11|1366 K/M|Giả lập AudioContext bị chặn, mở Pause|Âm bật theo setting dù không tạo context|Phân biệt bật và phát được|faults settings-invalid, audio/farm.ts|Báo không phát được sau gesture, có thử lại và cue chữ|10.5|M|D giả lập|
|UX16|P3|S11 S36|J02 J08|6 cỡ KMT|Đọc tên truy cập của sách rồi mở|“Sổ câu cá” dẫn tới bốn trang|Tên thống nhất với tiêu đề|App aria-label, kitchen journal|Dùng Nhật ký ven hồ, thêm báo trang mới|10.5|S|D DOM|
|UX17|P3|S11 S31|J10|1366 M|Tìm đường về hiên bằng tooltip và tên nút|“Đặt lại góc nhìn” thực sự đổi vị trí|Biết trước nơi đến|App title, desk P07|Đặt tên Về hiên nhà ở cả hai nơi|10.2|S|D|
|UX18|P3|S12 S14|J03|667 T|So ô chọn với ô thường ở nền sáng|Màu nền/viền là dấu thị giác chính, khó phân biệt có thể xảy ra|Nhận chọn khi giảm sắc độ|style.css, ảnh seed|Dấu chọn/hình cạnh kết hợp pressed|10.1|S|G, cần người thử|
|UX19|P2|S37 S39|J11 J12|1366 K|Tab tới nút xanh trên dialog kem|Viền focus vàng cách nút 3 px, chỉ 1,67:1 trên kem|Đạt 3:1 trên nền kề|style.css, derived contrast|Viền hai lớp hoặc màu focus theo bề mặt|10.1|S|D tính CSS|

Nguồn [desk](measurements/desk.json) · [touch](measurements/touch.json) · [layout](measurements/layout.json) · [live](measurements/live.json) · [input](measurements/input.json) · [pending](measurements/pending.json) · [recovery](measurements/recovery.json) · [faults](measurements/faults.json) · [first](measurements/first.json) · [garden](measurements/garden.json) · [kitchen](measurements/kitchen.json). Đối chiếu [App](../../../src/ui/App.tsx), [browser](../../../src/input/browser.ts), [CSS](../../../src/ui/style.css).

**Theo dõi ngoài bảng** · Chậm WASD khi xoay và mỏi tay chưa đủ bằng chứng để nâng hạng. Thời gian chờ trên Cloud cần tách tải 3D và chờ khung, xem [chi phí](performance.md). UX01 là ưu tiên điều khiển, không phải báo lỗi hồi quy do P13 chưa triển khai. Các lỗi QA cũ giữ nguyên tại [D128](../09.9/tests.md).
