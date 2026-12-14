# Acceptance Criteria & Verification Matrix

Trạng thái ban đầu: NOT RUN cho mọi AC. Các gate dưới đây là điều kiện nghiệm thu, không phải kết quả test. Ghi evidence trong PROGRESS.

## Phase 00 — Foundation
- [ ] F01: build và test chạy
- [ ] F02: input press/release/cancel và fixed step có unit test
- [ ] F03: scene render hoặc thông báo WebGL rõ ràng.

## Phase 01 — Playable World
- [ ] W01: đi từ cabin tới bến không xuyên tường hoặc rơi khỏi map
- [ ] W02: touch di chuyển và nhìn đồng thời
- [ ] W03: resize/portrait/pause không kẹt input.

## Phase 02 — Core Fishing
- [ ] G01: cast hợp lệ/không hợp lệ đúng state
- [ ] G02: bite timeout, cancel, tension cao/thấp thất bại đúng ngưỡng
- [ ] G03: kỹ năng thu/thả dẫn đến thắng
- [ ] G04: catch ID không trùng
- [ ] G05: hoàn thành lượt trên mouse và touch
- [ ] G06: pause/resume không tự cast.

## Phase 03 — Visual Quality
- [ ] V01: screenshot từ cabin, bến và hồ thể hiện đúng phong cách
- [ ] V02: phao, dây, splash và ripple khớp vị trí
- [ ] V03: asset có license
- [ ] V04: không còn geometry tạm dễ thấy
- [ ] V05: gameplay regression pass. Người dùng duyệt hình ảnh trước khi tiếp tục.

## Phase 04 — Environment & Audio
- [ ] E01: chuyển thời tiết/giờ mượt không reload
- [ ] E02: mưa/gió ảnh hưởng nước, cây, audio
- [ ] E03: cá có trọng số và thời gian chờ theo môi trường
- [ ] E04: audio unlock/mute/background đúng
- [ ] E05: đèn manual không bị ghi đè.

## Phase 05 — UI, Journal & Persistence
- [ ] U01: tất cả nút có chức năng
- [ ] U02: reload giữ journal và settings
- [ ] U03: New Game cancel giữ dữ liệu, confirm reset
- [ ] U04: save lỗi xử lý an toàn
- [ ] U05: keep/release tính record đúng
- [ ] U06: 5 viewport không tràn/che phao.

## Phase 06 — Real-world Synchronization
- [ ] L01: từ chối vị trí vẫn chơi
- [ ] L02: timezone đúng mode
- [ ] L03: timeout/offline/cache cũ có trạng thái rõ
- [ ] L04: đổi mode nhanh không nhận response cũ
- [ ] L05: Creative không fetch
- [ ] L06: live API smoke test hoặc ghi chưa kiểm thử.

## Phase 07 — Optimization & Cross-platform QA
- [ ] Q01: báo cáo FPS/frame time/draw calls/transfer theo preset và thiết bị
- [ ] Q02: desktop/mobile hoàn thành lượt câu
- [ ] Q03: resize/background/context loss xử lý
- [ ] Q04: không lỗi runtime nghiêm trọng
- [ ] Q05: đạt budget hoặc ghi rõ sai lệch và phương án
- [ ] thiết bị thực chưa đo phải ghi unverified.

## Phase 08 — Release & Vercel
- [ ] R01: build dist thành công và preview smoke test
- [ ] R02: không nút giả/placeholder cuối
- [ ] R03: AC bắt buộc pass, không blocker nghiêm trọng
- [ ] R04: ghi URL thật nếu deploy thành công, không bịa
- [ ] R05: báo cáo giới hạn và test chưa thực hiện.

## Ma trận kiểm thử chung
1920×1080, 1366×768, 1024×768, 844×390, 667×375; thêm portrait. Chrome/Edge desktop, Chrome Android, Safari iOS. Test cold load, reload, denied geolocation, offline trong phiên, save corrupt, focus loss, touch cancel, WebGL unsupported. Ghi browser/version, thiết bị, viewport, expected/actual, evidence. Release chỉ khi AC bắt buộc đã pass; thiếu thiết bị thực là giới hạn cần người dùng chấp nhận trước khi phát hành.
