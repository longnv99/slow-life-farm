# Roadmap · Development Kit 1.1

Đọc [handover](../PROJECT_HANDOVER.md), [tiến độ và bằng chứng](PROGRESS.md), [audit](PROJECT_AUDIT.md) và [gate](ACCEPTANCE.md). Thứ tự dưới đây là dependency triển khai. Mỗi lần chỉ thực hiện phần được giao và dừng. DONE của cha đòi mọi bước con và gate tích hợp. Một lượt kiểm toán tài liệu không mở phase gameplay.

## Sau v1.0.0 · 15

[Đà Lạt in Bloom](../phases/15-dalat-in-bloom.md) dùng nền 08, 09.2, 13.3, 13.6 và 14 sau #60. [BL-01–07](evidence/15/README.md) chỉ thay phần trình bày cảnh quan.

## Sau v1.0.0 · 14

[Cabin Overhaul](../phases/14-cabin-overhaul.md) kế thừa 07A–D, 08, 11.7B/C, 13.1, 13.2, 13.6 và bể cá sau PR #58. [D173](DECISIONS.md#d173) giữ riêng lựa chọn nội thất, album và kho. [D174](DECISIONS.md#d174) bỏ menu phối màu và chỉ dùng dụng cụ nông trại ngoài nhà. Xem [phần còn phải kiểm](evidence/14/README.md).

## Sau v1.0.0 · 13.6

[Biển và gỗ ngoại thất](../phases/13.6-rustic-wood-signage.md) kế thừa đèn 13.4 và bến câu sau PR #53 (13.5). [D171](DECISIONS.md#d171) giới hạn công việc ở renderer, ảnh đối chứng và QA có lọc.

## Sau v1.0.0 · 13.2

[Instant Camera & Memory Album](../phases/13.2-instant-camera.md) kế thừa 13.1 trên `3df3471`, world v6, bàn tay, ghế cửa sổ và điều khiển điện thoại ngang. [D165](DECISIONS.md#d165) giữ kiểm thử theo phạm vi máy ảnh và album.

## Sau v1.0.0 · 13.1

[Black Cat Companion](../phases/13.1-black-cat-companion.md) cho v1.1.0 kế thừa world v6, ghế cửa sổ 11.7B, điện thoại ngang 11.7C và radio 11.7D. [D164](DECISIONS.md#d164) chỉ giao 13.1 từ `main` sau PR #45, kiểm thử có chọn lọc và dừng ở PR chờ review. Giữ các yêu cầu nghiệm thu thiết bị và phát hành.

## Kiểm thử xuyên suốt

Sau 11.7B (PR #39), áp dụng [11.7C](../phases/11.7C-landscape.md) và [QA điện thoại](QUALITY_ASSURANCE.md#mobile-landscape) cho mọi bước tiếp theo. Kiểm gameplay điện thoại ở tư thế ngang.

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

[11.6 · Typography & Multi-language](../phases/11.6-i18n.md) · D151 PARTIAL. [Phạm vi còn lại và phần cứng](evidence/11.6/refinement/README.md). Giữ 12B NOT STARTED.

## Kế tiếp và ước lượng

Tuyến chính **06 → 06A → 06B → 07 → 08 → 09 → 10 → 11 → 12A → 12B**. Beta sau 10, ứng viên sau 11.5 và gate 11, release theo REL. Chỉ định hướng Vercel static.

Theo [D85–D87](DECISIONS.md), Development Acceptance chỉ cho phép phần độc lập được giao, có điểm dừng và mốc xét lại. Release Acceptance giữ nguyên mọi gate, thiết bị và ngưỡng. Chỉ hoãn phần cần máy thật tới 11 hoặc trước release, ghi UNVERIFIED theo [QA](QUALITY_ASSURANCE.md). **[D88](DECISIONS.md) chỉ mở 09.0A** sau khi chủ dự án duyệt VA-00 tại `b5c195a`. [D89](DECISIONS.md) chỉ bổ sung một lượt ổn định 09.0A từ `bff7a97`. [VA-00A PARTIAL](evidence/09.0A-stabilization/README.md). [D90](DECISIONS.md) chỉ mở [mẫu 09.1A](evidence/09.1A/README.md), đã được chủ dự án duyệt hình theo [D92](DECISIONS.md). [D93](DECISIONS.md) mở riêng 09.1B trên mẫu đã duyệt, đã được duyệt hình theo [D94](DECISIONS.md). VA-01 PARTIAL. [09.2](../phases/09.2-vegetation.md) chia thành A thông, B cỏ, C hoa và D gió, tương tác, phân bố, LOD. [D95](DECISIONS.md) cho phép nhân rộng thông sau tự đánh giá mẫu A. [D96](DECISIONS.md) duyệt mỹ thuật thông và chỉ mở có điều kiện [09.2B](evidence/09.2B/README.md). [D97](DECISIONS.md) duyệt mỹ thuật B và giao riêng [09.2C](../phases/09.2-vegetation.md). [D98](DECISIONS.md) duyệt mỹ thuật C, cho phép D và xét VA-02 tích lũy. [D99](DECISIONS.md) duyệt D và tổng thể A–D. [VA-02 PARTIAL](evidence/09.2D-PA01/README.md). [D100](DECISIONS.md) xác nhận VA02D-01 tại 726f8d1 trong phạm vi đã thử, chỉ giao [mẫu cửa kho](evidence/09.3-store/README.md) theo D85. [D101](DECISIONS.md) duyệt mỹ thuật mẫu. [D102](DECISIONS.md) giao nhân rộng theo D85. [VA-03 PARTIAL](evidence/09.3/README.md), đã duyệt hình tại 79e6c81. [D103](DECISIONS.md) giao riêng 09.3A theo D85. [VA-03A PARTIAL](evidence/09.3A/README.md), D105 duyệt hình tay. D106 giao riêng [09.4](evidence/09.4/README.md) có điều kiện. VA-04 PARTIAL. D91 áp dụng quy tắc chọn bằng chứng cho mọi phase.

| Phase | Sau | Công việc, lý do và nguy cơ làm lại | Độ khó · phiên dự kiến |
|---|---|---|---|
| [06A · Player Movement & Game Feel](../phases/06a-player.md) | 06 | Chốt nền, aim, điều khiển và tay trước khi đặt socket. Đổi điểm dừng ảnh hưởng nhiều test đi bộ. | L · 4–6 |
| [06B · World Interaction & Physical Simulation](../phases/06b-interaction.md) | 06A, PB-01–04, PB-05A, PB-05B và PB-06 được mở khi 06A PARTIAL theo [D67, D69](DECISIONS.md) | Chốt chọn đích, cue, guard và proxy dùng chung trước khi nhân ra nhà. Lỗi lớn nhất là mất hoặc nhân giao dịch. | XL · 6–10 |
| [07 · Homestead & Daily Life](../phases/07-homestead.md) | 06A/06B PARTIAL, mở có điều kiện theo [D79](DECISIONS.md) | 07A sinh hoạt → 07B lưu và di trú → 07C nấu ăn → 07D trang trí, Creative và sổ. Base `6d02ffd`. [Kiểm tích hợp 07](evidence/integration-07/README.md) PARTIAL. Giữ gate 07. | L · 4–7 |
| [08 · Weather, Time & Audio](../phases/08-environment.md) | 07 PARTIAL, mở đến [nghiệm thu tích hợp 08](evidence/integration-08/README.md) theo [D84](DECISIONS.md) | 08A hai đồng hồ và mock → 08B API và chế độ → 08C thời tiết và ánh sáng → 08D âm thanh không gian. Base `a67ba2e`. 08 PARTIAL. D87 chỉ mở 09.0. | L · 4–7 |
| [09 · Visual Overhaul & Immersion](../phases/09-visuals.md) | 08 PARTIAL, D87 cho 09.0, D88 cho 09.0A | Chốt mẫu, nền đồ họa, nâng từng nhóm và kiểm chi phí khi ghép. Đã tách 09.3A. Bổ sung nhà và mở phiên trước 09.9. | XL · 20–32 |
| [10 · UI/UX Overhaul](../phases/10-ux.md) | 09 | Kiểm độ đọc trên cảnh thật và mọi luồng. Thêm Mouse Look, nối menu với H17. | L · 9–14 |
| [11 · Performance Optimization & QA](../phases/11-qa.md) | 10 | Profile lại toàn bộ nội dung trước tối ưu và preset. Giữ xác minh máy thật cho gate phát hành. | XL · 6–12 |
| [16 · Cloud Save](../phases/16-cloud-save.md) | D178, SAVE-04 | Liên kết Safari với ứng dụng, giữ bản trên máy và đồng bộ có kiểm tra phiên bản | L |
| [12A · Personal Release Preparation](../phases/12-release.md) | Báo cáo 11.5, D148 | Build, preview, license, smoke, backup, rollback cá nhân. | M |
| [12B · Public Release và Hardware QA](../phases/12-release.md) | 12A, gate 11 và quyền riêng | Hoãn, giữ xác minh máy thật và REL. | M |

Ước tính quy mô 09–12 theo danh mục hiện tại là **36–60 phiên**. Từ 09.8A đến hết 12 còn **24–40 phiên** theo kế hoạch, gồm 7–10 cho A/B/C, 1–2 cho review 09.9, 9–14 cho 10, 6–12 cho 11 và 1–2 cho 12. Một phiên quy ước 2–4 giờ tập trung. Quota tương đối dựa trên số vòng đọc mã, dựng mẫu, so hình, sửa và kiểm chứng, không quy đổi thành số token hoặc tiền. Thời gian chờ duyệt, thiết bị, làm asset ngoài và các phiên bổ sung để xử lý lỗi hay xét gate cha tính riêng. Ước tính lại sau mẫu mặt bằng A và trước mỗi bước. Không gộp quyền thực hiện các bước để khớp ước tính.

## Lakeside Cozy Cabin · [D118](DECISIONS.md#d118)

[09.8 đã merge](https://github.com/longnv99/slow-life-farm/pull/8) tại `ec82cf8`, mỹ thuật đã duyệt, VA-08 PARTIAL. [D117](DECISIONS.md#d117) chuyển kiểm phần cứng tới [11](../phases/11-qa.md#va08). [09.8A](evidence/09.8A/README.md) đã được giao riêng và triển khai theo [D119](DECISIONS.md#d119), VA-08A PARTIAL. [Tinh chỉnh D120](evidence/09.8A/refinement/README.md) đã duyệt mỹ thuật sau PR #12 tại `c17eec9`. [Phần cứng 09.8A](../phases/11-qa.md#va08a) chuyển tới 11 theo [quyết định riêng](DECISIONS.md#d120). [09.8B](evidence/09.8B/README.md) được giao riêng theo [D121](DECISIONS.md#d121), VA-08B PARTIAL, phần cứng theo [D122](DECISIONS.md#d122). [Refinement B](evidence/09.8B/refinement/README.md) trên PR #13 theo [D123](DECISIONS.md#d123) đã duyệt mỹ thuật và merge tại 1256eb4. [D124](DECISIONS.md#d124) giao riêng [C](evidence/09.8C/README.md), VA-08C PARTIAL. [D127](DECISIONS.md#d127) duyệt C gồm Refinement và Startup Optimization sau PR #14. [D128](DECISIONS.md#d128) giao riêng [09.9](evidence/09.9/README.md). Tạm dừng trước Phase 10, chờ duyệt tích hợp. Giữ base tích lũy 09 `aca5bf1`.

**Khả thi có điều kiện.** [Mặt bằng A](TECHNICAL.md#cabin) đã dùng lại vỏ nhà, Panel, H06, rig tay và save v6. Ba bước trong gói dự kiến 6–12, 4–8 và 2–4 giờ. Dự toán dưới đây tính cả kiểm tương tác và tích hợp. A/B/C tổng **18–32 giờ**, thêm 10.1A **4–8 giờ**. Riêng 10.2 **5–9 giờ** đã tính phần nối menu. 09.9 dự kiến 2–8 giờ gồm rà soát cabin. Chưa tính sửa lỗi ngoài phạm vi.

Giữ bốn file phase mới, chia việc trong từng file. Chỉ đề xuất tách thêm sau khi có bằng chứng và chủ dự án đồng ý. Nếu khối thử không chứa được lối ra thứ hai, cửa nhìn hồ và 12 snap, tách phần mặt bằng/collision của A trước khi dựng chi tiết. Nếu logic mở phiên và khôi phục không thể kiểm độc lập với clip, tách C thành điều phối dữ liệu trước, trình diễn sau. Nếu cần đổi schema, vỏ nhà hoặc mua model, dừng để đánh giá lại phạm vi. Không thêm dependency runtime vào dự toán.

## Danh mục bước độc lập

Cột “Sau” là dependency mặc định. Phải kiểm build, [PROGRESS](PROGRESS.md), quyền được giao và ngoại lệ Development Acceptance đã ghi trước khi thực hiện. Sau 09.9, 10.5 và 11.5 phải xét gate cha riêng. Chỉ một quyết định có giới hạn mới cho phép bắt đầu việc độc lập khi gate trước PARTIAL. Không thay điều kiện Release Acceptance.

D103 đã chọn thực hiện [09.3A](../phases/09.3A-hands.md) riêng. Đối chiếu đủ VA-03A tại 09.9, gồm cả tay chạm chăn của C. Cột cuối ghi số phiên và quota tương đối.

| Phiên | Tên | Sau | AC | Kết quả cần có | Phiên dự kiến · quota |
|---|---|---|---|---|---|
| [09.0](../phases/09.0-audit.md) | Visual Audit & Art Direction | 08 PARTIAL, D87 | VA-00 | Chốt chuẩn trước khi thay thế tài nguyên. | 1–2 · Vừa |
| [09.0A](../phases/09.0A-graphics.md) | Graphics Foundation & Multi-device Support | 09.0 PASS + D88 | VA-00A | Ba cấu hình thử, vòng đời, gương và chi phí từng pass. | 1–2 · Cao |
| [09.1](../phases/09.1-terrain.md) | Terrain & Landscape | 09.0A | VA-01 | Làm địa hình đọc được khi đi bộ và cúi sát đất. | 1 · Vừa |
| [09.2](../phases/09.2-vegetation.md) | Vegetation & Nature | 09.1 | VA-02 | Tạo rừng thông và thảm cây có biến thiên, phản ứng tại chỗ. | 1–2 · Cao |
| [09.3](../phases/09.3-architecture.md) | Architecture & Interior | 09.2 | VA-03 | Công trình có tỷ lệ, chất liệu và chi tiết sử dụng đáng tin. | 1–2 · Cao |
| [09.3A](../phases/09.3A-hands.md) | First-person Hands, Tools & Animation | 09.3 | VA-03A | D103 chọn thay chung. [VA-03A PARTIAL](evidence/09.3A/README.md), D105 duyệt hình. | 2–4 · Cao |
| [09.4](../phases/09.4-water.md) | Water & Fishing Visuals | 09.3A hoặc 09.3 + quyết định phân bổ | VA-04 | Đọc được phao trên nước có chiều sâu ở mọi thời điểm. | 1–2 · Cao |
| [09.5](../phases/09.5-crops.md) | Farming Visuals & Effects | 09.4 | VA-05 | Nhìn ra giống, giai đoạn và nhu cầu nước trước khi mở bảng. | 1 · Vừa |
| [09.6](../phases/09.6-animals.md) | Animal Models & Animation | 09.5 · [D111](PROGRESS.md#d111) | [VA-06 PARTIAL](evidence/09.6/TESTS.md) | Từng loài có tỷ lệ tự nhiên và chuyển trọng lượng đúng. | 1–2 · Cao |
| [09.7](../phases/09.7-lighting.md) | Lighting & Atmosphere | 09.6 | VA-07 | Giữ khả năng định hướng từ sớm đến đêm, cả hai phía cửa. | 1 · Cao |
| [09.8](../phases/09.8-effects.md) | Environmental VFX & Post-processing | 09.7 | VA-08 | Cảnh phản hồi thời tiết mà vẫn giữ rõ thao tác. | 1 · Vừa |
| [09.8A](../phases/09.8A-interior.md) | Interior Overhaul | 09.8 | VA-08A | Phòng chính, góc ngủ, neo dùng chung và lối ra an toàn. | 3–4 · 8–14 giờ · Cao |
| [09.8B](../phases/09.8B-exterior.md) | Exterior Overhaul | 09.8A | VA-08B | Mặt hồ, hiên, kính, mái và lò khớp từ hai phía. | 2–3 · 5–9 giờ · Cao |
| [09.8C](../phases/09.8C-wake.md) | Wake-up & Rest Experience | 09.8B · D124 | [VA-08C PARTIAL](evidence/09.8C/README.md) | D127 đã duyệt hình. H17 một lần mỗi phiên, H06 và P07 riêng, giữ save và hai clock. | 2–3 · 5–9 giờ · Cao |
| [09.9](../phases/09.9-review.md) | Visual Consistency & Quality Review | 09.8C · D128 | [VA-09 PARTIAL](evidence/09.9/acceptance.md) | Rà soát cả nhà và mở phiên trên build ghép. | 1–2 · Cao |
| [10.0](../phases/10.0-audit.md) | UI/UX Audit | 09 | UI-00 | Tìm điểm lạc hướng và thao tác dư trước thiết kế lại. | 1 · Thấp |
| [10.1](../phases/10.1-design.md) | Cozy Design System | 10.0 | UI-01 | Đồng bộ chữ, màu, icon, khoảng cách và trạng thái. | 1 · Vừa |
| [10.1A](../phases/10.1A-mouse-look.md) | Mouse Look | 10.1 | UI-01A | Pointer Lock, Escape, Kéo và touch. | 2–3 · 4–8 giờ · Cao |
| [10.2](../phases/10.2-shell.md) | Main Menu, HUD & Settings | 10.1A + 09.8C | UI-02 | Chơi mới và Tiếp tục qua H17, bảo vệ pending, HUD, settings. | 2–3 · 5–9 giờ · Cao |
| [10.3](../phases/10.3-gameplay.md) | Gameplay UI | 10.2 | UI-03 | Hoàn tất hoạt động và xem kết quả mà không phải đoán giao dịch. | 1–2 · Cao |
| [10.4](../phases/10.4-mobile.md) | Mobile Controls & Responsive Design | 10.3 | UI-04 | Dùng được bằng hai tay và các kiểu cầm khác nhau. | 1–2 · Cao |
| [10.5](../phases/10.5-accessibility.md) | Accessibility & Interaction Polish | 10.4 | UI-05 | Kiểm tra khả năng tiếp cận và giảm thao tác dư trên toàn luồng. | 1–2 · Vừa |
| 11.0A | Cloud Testing Optimization | 10, D148 | D108 | Fixture và replay độc lập GPU. | 1 |
| [11.0B](../phases/11.0-profiling.md) | Performance Audit & Profiling | 11.0A | PF-00 | Tìm chi phí có thể tái hiện trên bản có đủ nội dung. | 1–2 · Cao |
| [11.1](../phases/11.1-cpu.md) | CPU & Game Loop | 11.0B | PF-01 | Giảm công việc lặp ở simulation và UI. | 1–2 · Cao |
| [11.2](../phases/11.2-gpu.md) | GPU & Rendering | 11.1 | PF-02 | Giảm chi phí vẽ vẫn giữ trải nghiệm đã duyệt. | 1–2 · Cao |
| [11.3](../phases/11.3-memory.md) | Memory & Asset Loading | 11.2 | PF-03 | Giới hạn bộ nhớ và thời gian vào game. | 1–2 · Cao |
| [11.4](../phases/11.4-quality.md) | Adaptive Graphics Quality | 11.3 | PF-04 | Tự điều chỉnh theo khả năng thực và cho phép chọn tay. | 1–2 · Cao |
| [11.5](../phases/11.5-regression.md) | Regression, Stress & Stability Testing | 11.4 | PF-05 | Xác nhận bản ứng viên trước phát hành. | 1–2 · Rất cao |
| [12A](../phases/12-release.md) | Personal Release Preparation | 11.5, D148 | REL-01–03 | Bản cá nhân, license, backup và smoke Cloud. | 1 · Cao |
| [12B](../phases/12-release.md) | Public Release và Hardware QA | 12A, gate 11 | REL-01–04 | Hoãn. Máy thật, xác minh quyền, cần duyệt deploy riêng. | 1–2 · Cao |

Hiệu năng theo dõi từ 06A theo D75, không chờ 11. Chọn T và P độc lập cho từng bước. Lỗi nền phải tái hiện và phân loại trước khi đo mức cải thiện. Giữ điều kiện [QA](QUALITY_ASSURANCE.md) và [ngân sách](PERFORMANCE_BUDGET.md) trong mọi bước.
