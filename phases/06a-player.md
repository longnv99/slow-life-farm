# Phase 06A · Player Movement & Game Feel

**Mục tiêu** — Chuyển hướng, chạy, dừng, nhìn và cầm dụng cụ tự nhiên, phản hồi sớm và chơi lâu không gây khó chịu.
**Phụ thuộc** — [06](06-farm-depth.md) DONE theo hồ sơ. Kiểm lại baseline hiện hành và các phát hiện [audit](../docs/PROJECT_AUDIT.md) trước thay đổi. Ghi riêng [K11-01](../docs/KNOWN_ISSUES.md) khi so sánh. Không đóng gate khi hồi quy còn trượt.
**Hiện trạng** — [move](../src/core/preview.ts) áp tốc độ trực tiếp, [travel](../src/world/navigation.ts) kiểm XZ cùng một nền, [Lake](../src/render/Lake.tsx) điều khiển cả camera câu. Input phần cứng dùng chung, mới có một độ nhạy và tay riêng khi câu.

## Phạm vi và tiêu chí theo phiên

Mỗi dòng là một lát được giao riêng nếu cần. Thực hiện từ trên xuống, có thể tách nhỏ tiếp. Chỉ đóng 06A khi đủ bốn dòng. [PLAYER_EXPERIENCE](../docs/PLAYER_EXPERIENCE.md) định nghĩa trị số, [ANIMATION](../docs/ANIMATION.md) định nghĩa tư thế.

| AC | Chức năng và hướng triển khai | Kiểm thử và điều kiện đạt |
|---|---|---|
| PA-01 | Chụp baseline đi, đổi hướng và dừng trước sửa. Mở rộng pose bằng vận tốc, grounded và bề mặt. Xử lý dốc, bậc, nhảy, đáp, trượt và tích quãng đường thật. | Replay 30/60/90/144 đạt dung sai, bước và tiếp đất không lặp, 10 lần đi–dừng không trôi. Đi đủ tuyến WORLD-01, thử dốc/bậc hai phía giới hạn và mép bến. |
| PA-02 | Tách pose ngắm khỏi hiệu ứng mắt. Xử lý trần/tường, bob, sway, thở, đáp và tùy chọn FOV. Giữ luật khóa và góc phao. | Đứng yên mặc định và sau reset khớp ma trận cũ. Đạt kiểm tra latency 30 mẫu, giảm chuyển động tắt hết offset quy định, không đổi target/cast. |
| PA-03 | Cấu hình riêng chuột/touch, remap, giữ/bật tắt, đệm có giới hạn, chạy touch, joystick và nhiều ngón. Kế thừa settings cũ, rollback khi không lưu được. | P01–P08, WORLD-02/03, đổi thiết bị giữa chừng, ba ngón, lost capture, blur, rotate, xung đột phím và reload. Không còn lệnh giữ, không tự nhảy/cast. |
| PA-04 | Hai tay và cẳng tay, rig điểm cầm 6 slot, idle, bước và chuyển dụng cụ. Hợp đồng chạm cho 06B. Dùng lại tackle thay vì dựng cần thứ hai. | Kiểm 6 slot tại FOV 65/70/90, nhảy, tường, đổi nhanh, tua chậm. Không xuyên tay, ngắt tư thế hay che phao. Playtest thường/giảm ghi độ mỏi và trễ. |

### PA-03a · WASD trong khi kéo chuột (P01–04, P07–08, WORLD-02/03)

- Khi đang chơi, trên nền trống, giữ chuột và xoay liên tục. Thử cả nhấn phím trước và sau khi bắt đầu kéo. Tick hợp lệ đầu tiên phải nhận đúng trục W/A/S/D theo yaw mới cùng Shift, Space và E. Không cần nhả chuột hoặc chờ lặp phím. Nhả phím hãm theo PA-01 ngay cả khi vẫn kéo.
- Nhấn rồi nhả trong khoảng giữa hai tick vẫn tạo đúng một mẫu trục. Thử frame 250 ms, giới hạn năm bước như cũ. Không nhân delta, bước nhảy hay thao tác. Hủy riêng một pointer không làm mất phím hoặc ngón khác. Blur, modal, reset, đổi hướng màn hình và khóa câu phải xóa ý định di chuyển hoặc nhảy cũ.
- Đo từ timestamp keydown đến khi view chính có dịch chuyển XZ trên bản production, ≥30 mẫu khi kéo ở 60 Hz ổn định. Mục tiêu không mất mẫu, p95 ≤2 khung và ≤33,33 ms. Ghi cả lúc nhận event, khoảng dài khi xoay lần đầu và shader phát sinh. Tách độ trễ vật lý và thời gian đạt tốc độ đích. [Kiểm tra trình duyệt](../tests/browser/controls.spec.ts) · [Phép đo](../tests/controls.mjs).

## Ràng buộc tích hợp

- **Luật** — Không thay tốc độ canh tác, cooldown hoặc FSM. Dừng vận tốc dư khi câu. Grounded mới phải tương thích fishingSpot, điểm xuất phát arc, phép pick từ mắt và bờ. Không tự bấm giật cá.
- **Kỹ thuật** — Giữ FixedLoop và lưới. Tách hàm TS trước khi nối View. Giữ chữ ký homePose/move/travel khi có thể. Thêm fixture dốc và bậc có số đo. Kiểm các test dùng 0,003 rad/px, chờ 120 ms và ma trận của shader hiện hành. Nếu cần cập nhật đường đi của test phải đo vị trí thật, giữ kỳ vọng cuối.
- **Hình và trải nghiệm** — Đo bằng input thực, không dịch chuyển nội bộ để chứng minh điều khiển. Tay, chân, hướng nhìn và dấu hiệu chạm ăn khớp. Bật giảm chuyển động vẫn hiểu hành động. Đánh giá desktop và touch, không suy diễn từ FPS.
- **Hiệu năng** — Theo [ngân sách](../docs/PERFORMANCE_BUDGET.md), so vị trí đứng, đi, dừng, xoay, cầm cần. Đếm mirror do đổi Y/FOV, allocations và dropped steps. Không set React state mỗi frame.
- **Kiểm thử** — [QA chung](../docs/QUALITY_ASSURANCE.md), scene, world, input, loop, farm, depth, animals, fishing và inventory. Lưu clip hoặc chuỗi frame, log camera/latency và ma trận thiết bị. Báo riêng playtest thật.
- **Bàn giao** — Controller, camera, cài đặt, rig, fixture, regression và bằng chứng từng PA. **Ngoài phạm vi** — Cơ chế nhắm mới, tương tác nội thất hoàn chỉnh, terrain art và đổi physics engine.
- **Hoàn tất** khi PA-01–04, WORLD-01–04 và hồi quy SAVE/FISH qua, không có blocker, cập nhật hồ sơ và handover. Chưa đủ ghi PARTIAL/BLOCKED.

## Prompt Codex

Đọc AGENTS.md, docs/PROGRESS.md, phases/06a-player.md và tài liệu được dẫn. Chỉ triển khai lát PA được giao trong 06A. Nếu bắt đầu từ đầu, lấy mốc và làm PA-01 trước. Báo AC, clip, số đo và regression. Dừng, không chạy 06B.
