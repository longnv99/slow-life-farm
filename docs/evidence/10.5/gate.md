# Gate 10 · UI/UX Overhaul · PARTIAL

[Tài liệu nghiệm thu](../../../phases/10-ux.md) · [D145](../../DECISIONS.md#d145) · [Hồ sơ UI-05](README.md) · [Kết quả trên bản tích hợp](matrix.md)

**Development Acceptance · PARTIAL.** Từ `57d690f` trước 10.0 tới đầu vào D của 10.5. [Phép kiểm chung](../../ACCEPTANCE.md) trên một dist. Tài liệu cũ là đối chứng về thiết kế, luồng và lỗi. Không chuyển kết quả PASS giữa các bản. Các bước 10.0–10.5 vẫn PARTIAL. UI-00–05, UI-01A, UX-01–03 và UX-06 chưa đủ bằng chứng để đóng. SAVE-01–05 PASS trong nhóm tự động trên Chromium, 13/13 ca toàn vẹn. UI-05 được giao riêng theo D85 sau khi chủ dự án duyệt merge #29.

| AC | Đối chiếu trước và trên bản tích hợp | Phần còn thiếu hoặc không đạt |
|---|---|---|
| UI-00 | [44 bề mặt, 14 tuyến và 20 vấn đề](../10.0/README.md). Đo lại chữ, focus, bốn đường có cơ hội giảm lệnh và vòng I/Esc | Chưa có playtest, tỷ lệ lỗi người dùng, GPU thật hoặc duyệt lại đủ bề mặt trên bản cuối |
| UI-01 | [Cozy Soft Glass](../10.1/soft-glass/README.md) và [63 cặp](../10.1/refinement/review.html). UI-01 compact, focus và chuyển kho. [Ảnh 10.5](review.html) | Tương phản theo cảnh, font hệ điều hành và thiết bị thật |
| UI-01A | [Mouse Look](../10.1A/hotfix/README.md). P13 khóa, từ chối, cấp trễ, fullscreen, chuyển focus và điều khiển qua kiểm Chromium | Kiểm khóa chuột thật, fullscreen, từ chối và cấp trễ qua các panel. Giữ lỗi và queue riêng D137–138 |
| UI-02 | [Menu, HUD, settings](../10.2/final/qa.md). Loading, H17, S06, lựa chọn chuyển động. HUD rộng đọc thêm số ô từ tồn đã ghi | Chưa xác nhận toàn bộ P13, hai đường vào trên máy đích, mất ngữ cảnh và mất focus trên nhiều trình duyệt |
| UI-03 | [Thao tác](../10.3/final/README.md). C12, I01/04/05/08/11, A14, H09/12. Chờ ghi và giữ quyền hủy trước khi gửi | Gameplay thời gian thực, thiết bị và playtest. P08 và PB-02 dừng trước đích |
| UI-04 | [Mobile V3.3](../10.1/mobile-v33/final/README.md), [đổi tay và khoảng chạm D144](../10.4/cards/qa.md). Có kiểm UI-04, menu cảm ứng và xoay | Chrome Android, Safari iOS, thanh trình duyệt, notch, đa chạm vật lý, theo phao và độ mỏi |
| UI-05 | [Ba ca mới và tự review](README.md). Quay lại, focus, đổi phím, cue, rung, zoom, responsive và giảm bước | Chưa đạt đầy đủ UX, thiết bị thật, playtest và P2 |
| UX-01 | Thông báo lỗi lưu cài đặt và âm thanh, giữ cue cá và biên nhận. Kiểm khóa nút khi ghi | Chưa quan sát hết phản hồi khi tắt cả âm và rung trên thiết bị thật |
| UX-02 | Sáu cỡ Tạm dừng, nhân đôi font và kiểm vùng chạm. Ảnh ngang và dọc, kiểm phóng khung nhìn Chromium | Chưa xác nhận mọi panel ở 200%, font và zoom gốc trên các máy đích |
| UX-03 | Giữ P01/P03/P08, chạm, mất capture, xoay. Back quay về lớp an toàn | Ba ngón trên máy thật, hủy độc lập, chuyển chuột, PA02-01, PA-01 và P08 |
| UX-06 | Menu bàn phím, trùng phím, Esc, giảm toàn cục và camera độc lập. Giữ Assist, đổi giữ/bật | Phím và Assist trong toàn hành trình trên Iris Xe, TalkBack, VoiceOver và cảm giác phản hồi khi tắt hiệu ứng |
| SAVE-01 | Pending, cất, reload, giữ một lần và hủy ghi v5 | Kiểm tiếp các nhánh giao dịch gameplay còn trong hàng đợi |
| SAVE-02 | Bản hỏng, thiếu current, previous, beforeReplace, từ chối IndexedDB | Giữ yêu cầu trình duyệt và lưu thật |
| SAVE-03 | Hủy, chơi mới và xác nhận thay thế | Giữ kiểm khi gián đoạn trên máy thật |
| SAVE-04 | Xuất, nhập hợp lệ và không hợp lệ, di trú v5, meals và placements | Giữ kiểm bộ chọn tệp hệ điều hành |
| SAVE-05 | Khóa tab thứ hai và từ chối revision cũ khi không có Web Locks | Giữ kiểm nhiều tab và vòng đời thật |

**Release Acceptance · PARTIAL.** Gate 09 và các nghĩa vụ trước vẫn mở. Không đổi kết quả FAIL lịch sử hoặc gộp hàng đợi khác nguồn. [Danh mục cho 11](../../../phases/11-qa.md#access105) giữ các phép đo và thiết bị chưa kiểm. Chưa đủ cơ sở để nghiệm thu Phase 10 hoặc phát hành. Không mở phase tiếp theo.

## Đối chiếu 20 phát hiện UI-00

Mã dưới đây là mã vấn đề trong [audit 10.0](../10.0/issues.md), tách khỏi AC có dấu gạch nối. Không đóng issue từ bằng chứng mô phỏng.

| Vấn đề | Kết quả kiểm và giới hạn |
|---|---|
| UX01, UX12 | Mouse Look, P13, Hướng dẫn và gợi ý compact đã có kiểm Chromium. Khả năng tự khám phá và cảm giác xoay còn cần người chơi |
| UX02, UX03, UX13 | Giữ thứ tự panel. Tab ở dialog không bật Nhật ký, Esc giữ không vượt lớp, hủy reset trả focus đúng nút. Tách đường mở từ Tạm dừng và từ HUD |
| UX04 | Hủy vào kho cá và reload không mất pending. UI-03 C12 kiểm đường chuột và cảm ứng, giữ điều kiện ghi |
| UX05, UX06, UX19 | Tạm dừng có Tiếp tục riêng, nhóm cài đặt, menu chữ lớn xếp một cột và viền hai màu. Cần font thật và kiểm màu theo cảnh |
| UX07, UX08, UX18 | Mobile V3.3 và UI-04 giữ vùng cần, nút, hạt và inset. Có aria-pressed, chưa có đánh giá phân biệt lựa chọn khi giảm sắc trên thiết bị thật |
| UX09, UX14 | SAVE phân biệt trước thay thế với luân phiên, hỏng với chỉ xem và mất quyền. Chờ thử người dùng phục hồi trên browser thật |
| UX10, UX11 | Focus biên nhận sau ghi, chọn lô trở về đúng món và Tổng hợp là nút. Kiểm lại bằng Enter và chạm, còn tầm với thực |
| UX15, UX20 | Thử thiếu AudioContext, mute, tách rung thiết bị, camera và giảm toàn cục. Còn âm/rung vật lý và hiệu ứng từng cảnh |
| UX16, UX17 | HUD dùng Nhật ký ven hồ. Đặt lại góc nhìn có mô tả đưa về hiên. Cần kiểm đọc tên và mô tả thực tế |
