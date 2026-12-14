# Decision log
D01: ưu tiên chiều sâu và chill, không tối ưu quota bằng cách bỏ core gameplay (user direction). D02: 150×150m, 8 cây, 5 loài vật nuôi, 4 cá, kinh tế nhẹ, hai clock, no offline penalty, 13 phase là đề xuất thiết kế chưa playtest. D03: reuse source cũ có điều kiện audit, không giả định đã hoàn thành. D04: IndexedDB world là đề xuất, adapter theo audit. D05: tên Lakeside Farm Retreat là working title. Ghi quyết định mới: date, context, options, choice, consequence, approval.

## 14/12/2026 — Phase 00
- D06 (chỉ đạo greenfield của chủ dự án, thay D03–04). Xây mới toàn bộ, không audit, chuyển mã hoặc nhập save Fishing Retreat. IndexedDB world và LocalStorage settings, versioning nội bộ. Cập nhật AGENTS, README, GAME_DESIGN, TECHNICAL, FISHING, ROADMAP và đặc tả phase 00/01/04. Giữ tên file 00-audit.md để các liên kết cũ hoạt động.
- D07 (áp dụng thay đổi phạm vi theo yêu cầu). ACCEPTANCE thay AUD bằng INIT-01–05. WORLD-04 vẫn phải kiểm tra khi FSM xuất hiện ở Phase 04. PROGRESS, KNOWN_ISSUES và ASSET_MANIFEST theo dõi baseline, evidence và phần chưa thể kiểm tra. Giữ nguyên tiêu chí gameplay và tài liệu reference.
- D08 (lựa chọn kỹ thuật Phase 00). README và TECHNICAL mô tả lệnh chạy, ranh giới module và scene thử. R3F dùng một useFrame điều phối loop, nội suy bằng ref, input desktop và touch dùng chung. Chưa cần state store, thư viện vật lý hay helper 3D riêng. Cài package theo nhu cầu từng phase.
- D09 (persistence). Chọn hợp đồng SaveRepository và snapshot có revision, kiểm tra dữ liệu trước khi sử dụng. Thử thật với độ nhạy camera trong LocalStorage. Giữ world IndexedDB tối thiểu cho Phase 02, hoàn thiện backup, autosave, import/export và đa tab tại Phase 05. Không ghi đè dữ liệu không đọc được.
- D10 (kiểm thử). Dùng ảnh và ma trận camera thực từ bản build, ghi môi trường chạy vào PROGRESS. Không suy rộng kết quả giả lập sang thiết bị thật. ASSET_MANIFEST phân biệt tài nguyên tạo bằng mã cho scene thử với art được nghiệm thu. KNOWN_ISSUES theo dõi giới hạn bundle, thiết bị và regression chưa có module.
- D11 (kết quả kiểm tra). Dùng PCF thay cho tùy chọn shadow mặc định đã bị Three.js loại bỏ. Bổ sung favicon nội bộ sau lỗi HTTP 404 trên Chrome/Edge. Ghi kết quả chạy lại, số đo ngắn và danh sách tệp trong PROGRESS, cập nhật ASSET_MANIFEST và KNOWN_ISSUES.

## 14/12/2026 — Phase 01
Các quyết định dưới đây nằm trong phạm vi triển khai đã giao, chưa được duyệt mỹ thuật hay playtest trên điện thoại thật.

- D12. Chọn lưới tĩnh, đĩa va chạm và raycast hộp trong TypeScript cho mặt đất cùng cao độ thay vì thêm bộ vật lý. Dùng chung mô tả công trình, vật cản và hồ với renderer. Khi thêm địa hình đi bộ nhiều tầng cần mở rộng quy tắc độ cao.
- D13. Chọn tốc độ đi 2,65 m/s, chạy 4,8 m/s, mắt 1,65 m, FOV 70°, xoay ngang tự do và giới hạn dọc ±1,42 rad. Giữ kéo chuột của Phase 00. Nhấp khi không kéo và E cùng tương tác, nút cảm ứng dùng chung hàng lệnh. Không thêm rung đầu.
- D14. Sáu ô thao tác gồm tay, cuốc, túi hạt, bình tưới, giỏ và cần. Chỉ đổi lựa chọn, đọc gợi ý, xem vật thể và điều khiển đèn. Không giả lập kết quả gameplay của các phase sau. 24 ô ngoài trời tĩnh và bồn nhà kính không tạo save.
- D15. Dựng cảnh bằng mã, giữ shader trời/nước của dự án, không tải asset, không thêm dependency hay chi phí. Bật GPU cho Playwright, giữ fallback SwiftShader. Đo bằng Chrome riêng, đếm draw call WebGL và khoảng cách requestAnimationFrame. Để riêng ảnh mỗi phase.
