# Roadmap · Development Kit 1.1

Đọc [handover](../PROJECT_HANDOVER.md), [tiến độ và bằng chứng](PROGRESS.md), [audit](PROJECT_AUDIT.md) và [gate](ACCEPTANCE.md). Thứ tự dưới đây là dependency triển khai. Mỗi lần chỉ thực hiện phần được giao và dừng. DONE của cha đòi mọi bước con và gate tích hợp. Một lượt kiểm toán tài liệu không mở phase gameplay.

## Kiểm thử xuyên suốt

Áp dụng [D71](DECISIONS.md) và [chiến lược kiểm thử](TEST_STRATEGY.md) cho mọi phiên, kể cả các bước thêm về sau. Ghi commit trước bước đầu khi mở phase. Đóng phase, gate tích hợp 09–11 hoặc milestone dùng base đó để kiểm toàn bộ thay đổi tích lũy, phụ thuộc và [AC](ACCEPTANCE.md). Đối chiếu PASS từng bước với bản hiện tại và bổ sung phần thiếu. Chỉ chạy T3 theo bốn điều kiện trong chiến lược, báo trước lý do. Hạ tầng QA độc lập với chuỗi gameplay, giữ nguyên các dependency và ngoại lệ PB-01–04, PB-05A, PB-05B và PB-06.

## Kết quả đã ghi nhận

Giữ mốc vertical slice sau 04 và alpha sau 06. Đây là phạm vi đã triển khai theo từng gate, không suy ra phê duyệt hình ảnh hoặc performance cuối.

- [00](../phases/00-audit.md) — **Project Initialization & Foundation** — Kiểm kê baseline greenfield, khởi tạo React/TS/Vite, Three.js/R3F, loop, input chung, config, interface persistence, scene kiểm tra WebGL2, unit và browser test. Không làm bản đồ hoặc gameplay các phase sau.
- [01](../phases/01-world.md) — **Farm world & interaction** — Bố trí nhà, hồ, vườn, chuồng, kho, lối đi; collision, interaction raycast, hotbar, desktop/touch. Thiết kế hồ và bến mới theo yêu cầu câu cá.
- [02](../phases/02-farming.md) — **Farming vertical slice** — 3 cây đầu, 12 ô thử nghiệm, stage mesh, tưới, thu hoạch, transaction kho tối thiểu, farm clock và save tối thiểu.
- [03](../phases/03-animals.md) — **Chicken & animal foundation** — 3 gà, waypoint, needs, feed/water/pet, trứng, animation, save.
- [04](../phases/04-fishing.md) — **Fishing System Development** — Xây mới FSM theo [luật câu](FISHING.md) và tài liệu đối chiếu, 4 cá, pendingCatch, keep/release, Assist, regression.
- [05](../phases/05-inventory.md) — **Inventory, economy & persistence** — Kho, shop, transaction, cứu trợ, migration giữa phiên bản Farm Retreat, backup, export/import, multi-tab.
- [06](../phases/06-farm-depth.md) — **Farm expansion & greenhouse** — 8 cây, 48 ô mở khóa, nhà kính 12 ô, vịt/dê/cừu/bò theo config và animation riêng.

## Kế tiếp và ước lượng

Tuyến chính **06 → 06A → 06B → 07 → 08 → 09 → 10 → 11 → 12**. Beta sau 10, ứng viên sau 11.5 và gate 11, release theo REL. Chỉ định hướng Vercel static.

Theo [D85–D87](DECISIONS.md), Development Acceptance chỉ cho phép phần độc lập được giao, có điểm dừng và mốc xét lại. Release Acceptance giữ nguyên mọi gate, thiết bị và ngưỡng. Chỉ hoãn phần cần máy thật tới 11 hoặc trước release, ghi UNVERIFIED theo [QA](QUALITY_ASSURANCE.md). **[D88](DECISIONS.md) chỉ mở 09.0A** sau khi chủ dự án duyệt VA-00 tại `b5c195a`. [D89](DECISIONS.md) chỉ bổ sung một lượt ổn định 09.0A từ `bff7a97`. [VA-00A PARTIAL](evidence/09.0A-stabilization/README.md). [D90](DECISIONS.md) chỉ mở [mẫu 09.1A](evidence/09.1A/README.md), đã được chủ dự án duyệt hình theo [D92](DECISIONS.md). [D93](DECISIONS.md) mở riêng 09.1B trên mẫu đã duyệt, đã được duyệt hình theo [D94](DECISIONS.md). VA-01 PARTIAL. [09.2](../phases/09.2-vegetation.md) chia thành A thông, B cỏ, C hoa và D gió, tương tác, phân bố, LOD. [D95](DECISIONS.md) cho phép nhân rộng thông sau tự đánh giá mẫu A. [D96](DECISIONS.md) duyệt mỹ thuật thông và chỉ mở có điều kiện [09.2B](evidence/09.2B/README.md). [D97](DECISIONS.md) duyệt mỹ thuật B và giao riêng [09.2C](../phases/09.2-vegetation.md). [D98](DECISIONS.md) duyệt mỹ thuật C, cho phép D và xét VA-02 tích lũy. [D99](DECISIONS.md) duyệt D và tổng thể A–D. [VA-02 PARTIAL](evidence/09.2D-PA01/README.md). [D100](DECISIONS.md) xác nhận VA02D-01 tại 726f8d1 trong phạm vi đã thử, chỉ giao [mẫu cửa kho](evidence/09.3-store/README.md) theo D85. [D101](DECISIONS.md) duyệt mỹ thuật mẫu. [D102](DECISIONS.md) giao nhân rộng theo D85. [VA-03 PARTIAL](evidence/09.3/README.md), đã duyệt hình tại 79e6c81. [D103](DECISIONS.md) giao riêng 09.3A theo D85. [VA-03A PARTIAL](evidence/09.3A/README.md), D105 duyệt hình tay. D106 giao riêng [09.4](evidence/09.4/README.md) có điều kiện. VA-04 PARTIAL. D91 áp dụng quy tắc chọn bằng chứng cho mọi phase.

| Phase | Sau | Công việc, lý do và nguy cơ làm lại | Độ khó · phiên dự kiến |
|---|---|---|---|
| [06A · Player Movement & Game Feel](../phases/06a-player.md) | 06 | Chốt nền, aim, điều khiển và tay trước khi đặt socket. Đổi điểm dừng ảnh hưởng nhiều test đi bộ. | L · 4–6 |
| [06B · World Interaction & Physical Simulation](../phases/06b-interaction.md) | 06A, PB-01–04, PB-05A, PB-05B và PB-06 được mở khi 06A PARTIAL theo [D67, D69](DECISIONS.md) | Chốt chọn đích, cue, guard và proxy dùng chung trước khi nhân ra nhà. Lỗi lớn nhất là mất hoặc nhân giao dịch. | XL · 6–10 |
| [07 · Homestead & Daily Life](../phases/07-homestead.md) | 06A/06B PARTIAL, mở có điều kiện theo [D79](DECISIONS.md) | 07A sinh hoạt → 07B lưu và di trú → 07C nấu ăn → 07D trang trí, Creative và sổ. Base `6d02ffd`. [Kiểm tích hợp 07](evidence/integration-07/README.md) PARTIAL. Giữ gate 07. | L · 4–7 |
| [08 · Weather, Time & Audio](../phases/08-environment.md) | 07 PARTIAL, mở đến [nghiệm thu tích hợp 08](evidence/integration-08/README.md) theo [D84](DECISIONS.md) | 08A hai đồng hồ và mock → 08B API và chế độ → 08C thời tiết và ánh sáng → 08D âm thanh không gian. Base `a67ba2e`. 08 PARTIAL. D87 chỉ mở 09.0. | L · 4–7 |
| [09 · Visual Overhaul & Immersion](../phases/09-visuals.md) | 08 PARTIAL, D87 cho 09.0, D88 cho 09.0A | Chốt mẫu, nền đồ họa, nâng từng nhóm và kiểm chi phí khi ghép. Thêm 09.0A và 09.3A có điều kiện. | XL · 11–18 hoặc 13–22 nếu tách tay |
| [10 · UI/UX Overhaul](../phases/10-ux.md) | 09 | Kiểm độ đọc trên cảnh thật và mọi luồng. Trợ năng, phản hồi và input thiết yếu làm ngay từ 06A. | L · 6–10 |
| [11 · Performance Optimization & QA](../phases/11-qa.md) | 10 | Profile lại toàn bộ nội dung trước tối ưu và preset. Giữ xác minh máy thật cho gate phát hành. | XL · 6–12 |
| [12 · Release & Deployment](../phases/12-release.md) | 11 | Chốt dist, license, smoke, backup. Deployment cần phép riêng. | M · 1–2 |

Ước tính cho các bước 09–12 theo phương án kết hợp chọn lọc là **24–42 phiên** khi phân bổ tay cục bộ hoặc **26–46 phiên** khi tách 09.3A. Một phiên quy ước 2–4 giờ tập trung. Quota tương đối dựa trên số vòng đọc mã, dựng mẫu, so hình, sửa và kiểm chứng, không quy đổi thành số token hoặc tiền. Thời gian chờ duyệt, thiết bị, làm asset ngoài và các phiên bổ sung để xử lý lỗi hay xét gate cha tính riêng. Đánh giá lại sau VA-00. Không gộp quyền thực hiện các bước để khớp ước tính.

## Danh mục bước độc lập

Cột “Sau” là dependency mặc định. Phải kiểm build, [PROGRESS](PROGRESS.md), quyền được giao và ngoại lệ Development Acceptance đã ghi trước khi thực hiện. Sau 09.9, 10.5 và 11.5 phải xét gate cha riêng. Chỉ một quyết định có giới hạn mới cho phép bắt đầu việc độc lập khi gate trước PARTIAL. Không thay điều kiện Release Acceptance.

Đánh giá tay tại 09.0, chốt sau 09.3. Nếu thay model hoặc rig chung, thực hiện 09.3A riêng. Nếu đủ bằng chỉnh cục bộ, ghi quyết định phân bổ theo [09.3A](../phases/09.3A-hands.md) trước 09.4, không cần phiên riêng. Đối chiếu đủ VA-03A tại 09.9 ở cả hai đường. Cột cuối ghi số phiên và quota tương đối.

| Phiên | Tên | Sau | AC | Kết quả cần có | Phiên dự kiến · quota |
|---|---|---|---|---|---|
| [09.0](../phases/09.0-audit.md) | Visual Audit & Art Direction | 08 PARTIAL, D87 | VA-00 | Chốt chuẩn trước khi thay thế tài nguyên. | 1–2 · Vừa |
| [09.0A](../phases/09.0A-graphics.md) | Graphics Foundation & Multi-device Support | 09.0 PASS + D88 | VA-00A | Ba cấu hình thử, vòng đời, gương và chi phí từng pass. | 1–2 · Cao |
| [09.1](../phases/09.1-terrain.md) | Terrain & Landscape | 09.0A | VA-01 | Làm địa hình đọc được khi đi bộ và cúi sát đất. | 1 · Vừa |
| [09.2](../phases/09.2-vegetation.md) | Vegetation & Nature | 09.1 | VA-02 | Tạo rừng thông và thảm cây có biến thiên, phản ứng tại chỗ. | 1–2 · Cao |
| [09.3](../phases/09.3-architecture.md) | Architecture & Interior | 09.2 | VA-03 | Công trình có tỷ lệ, chất liệu và chi tiết sử dụng đáng tin. | 1–2 · Cao |
| [09.3A](../phases/09.3A-hands.md) | First-person Hands, Tools & Animation | 09.3 | VA-03A | D103 chọn thay chung. [VA-03A PARTIAL](evidence/09.3A/README.md), D105 duyệt hình. | Gộp hoặc 2–4 · Cao |
| [09.4](../phases/09.4-water.md) | Water & Fishing Visuals | 09.3A hoặc 09.3 + quyết định phân bổ | VA-04 | Đọc được phao trên nước có chiều sâu ở mọi thời điểm. | 1–2 · Cao |
| [09.5](../phases/09.5-crops.md) | Farming Visuals & Effects | 09.4 | VA-05 | Nhìn ra giống, giai đoạn và nhu cầu nước trước khi mở bảng. | 1 · Vừa |
| [09.6](../phases/09.6-animals.md) | Animal Models & Animation | 09.5 · [D111](PROGRESS.md#d111) | [VA-06 PARTIAL](evidence/09.6/TESTS.md) | Từng loài có tỷ lệ tự nhiên và chuyển trọng lượng đúng. | 1–2 · Cao |
| [09.7](../phases/09.7-lighting.md) | Lighting & Atmosphere | 09.6 | VA-07 | Giữ khả năng định hướng từ sớm đến đêm, cả hai phía cửa. | 1 · Cao |
| [09.8](../phases/09.8-effects.md) | Environmental VFX & Post-processing | 09.7 | VA-08 | Cảnh phản hồi thời tiết mà vẫn giữ rõ thao tác. | 1 · Vừa |
| [09.9](../phases/09.9-review.md) | Visual Consistency & Quality Review | 09.8 | VA-09 | Chốt chất lượng tổng thể và ghi lại mọi điểm chưa đạt. | 1–2 · Cao |
| [10.0](../phases/10.0-audit.md) | UI/UX Audit | 09 | UI-00 | Tìm điểm lạc hướng và thao tác dư trước thiết kế lại. | 1 · Thấp |
| [10.1](../phases/10.1-design.md) | Cozy Design System | 10.0 | UI-01 | Đồng bộ chữ, màu, icon, khoảng cách và trạng thái. | 1 · Vừa |
| [10.2](../phases/10.2-shell.md) | Main Menu, HUD & Settings | 10.1 | UI-02 | Cho phép vào, nghỉ và tiếp tục an toàn với ít lớp che cảnh. | 1–2 · Vừa |
| [10.3](../phases/10.3-gameplay.md) | Gameplay UI | 10.2 | UI-03 | Hoàn tất hoạt động và xem kết quả mà không phải đoán giao dịch. | 1–2 · Cao |
| [10.4](../phases/10.4-mobile.md) | Mobile Controls & Responsive Design | 10.3 | UI-04 | Dùng được bằng hai tay và các kiểu cầm khác nhau. | 1–2 · Cao |
| [10.5](../phases/10.5-accessibility.md) | Accessibility & Interaction Polish | 10.4 | UI-05 | Kiểm tra khả năng tiếp cận và giảm thao tác dư trên toàn luồng. | 1–2 · Vừa |
| [11.0](../phases/11.0-profiling.md) | Performance Audit & Profiling | 10 | PF-00 | Tìm chi phí có thể tái hiện trên bản có đủ nội dung. | 1–2 · Cao |
| [11.1](../phases/11.1-cpu.md) | CPU & Game Loop | 11.0 | PF-01 | Giảm công việc lặp ở simulation và UI. | 1–2 · Cao |
| [11.2](../phases/11.2-gpu.md) | GPU & Rendering | 11.1 | PF-02 | Giảm chi phí vẽ vẫn giữ trải nghiệm đã duyệt. | 1–2 · Cao |
| [11.3](../phases/11.3-memory.md) | Memory & Asset Loading | 11.2 | PF-03 | Giới hạn bộ nhớ và thời gian vào game. | 1–2 · Cao |
| [11.4](../phases/11.4-quality.md) | Adaptive Graphics Quality | 11.3 | PF-04 | Tự điều chỉnh theo khả năng thực và cho phép chọn tay. | 1–2 · Cao |
| [11.5](../phases/11.5-regression.md) | Regression, Stress & Stability Testing | 11.4 | PF-05 | Xác nhận bản ứng viên trước phát hành. | 1–2 · Rất cao |
| [12](../phases/12-release.md) | Release & Deployment | 11 | REL-01–04 | Bản phát hành, license, backup, smoke và quyền deploy riêng. | 1–2 · Cao |

Hiệu năng theo dõi từ 06A theo D75, không chờ 11. Chọn T và P độc lập cho từng bước. Lỗi nền phải tái hiện và phân loại trước khi đo mức cải thiện. Giữ điều kiện [QA](QUALITY_ASSURANCE.md) và [ngân sách](PERFORMANCE_BUDGET.md) trong mọi bước.
