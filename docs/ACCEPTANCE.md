# Nghiệm thu · Development Kit 1.1

[Quy trình QA](QUALITY_ASSURANCE.md) là gate chung về chức năng, hình, tương tác, hoạt ảnh, hiệu năng, tiện nghi, hồi quy, nền tảng và dữ liệu. [Roadmap](ROADMAP.md) nối từng bước với file và mã duy nhất. Các dải mã bao gồm hai đầu. Chỉ đóng gate khi có bằng chứng theo phạm vi. Chưa có bằng chứng ghi UNVERIFIED, không suy từ gate lịch sử.

## 15 · Đà Lạt in Bloom

[BL-01–07](../phases/15-dalat-in-bloom.md) nối VA-02 với chuyển mùa, nhà gỗ, bến câu và quầy nông sản. [Bằng chứng và giới hạn](evidence/15/README.md). Giữ QA-01–05 và PF-02/03 cho máy thật.

## Nguồn chính

| Nhóm | Định nghĩa |
|---|---|
| INIT, WORLD, SAVE, QA, REL | Trang này và [QA](QUALITY_ASSURANCE.md) |
| FARM, AN, FISH, LIFE, ENV, UX | [Vườn](FARMING.md), [đàn](ANIMALS.md), [cá](FISHING.md), [đời sống](LIFE_ECONOMY.md), [môi trường](TIME_WEATHER.md), [UX](UX_ART.md) |
| PA-01–04, PB-01–04, PB-05A, PB-05B, PB-06 | [06A](../phases/06a-player.md), [06B](../phases/06b-interaction.md), hành vi từng ID theo [ma trận](INTERACTION_MATRIX.md) |
| VA-00–09, VA-00A, VA-03A, VA-08A, VA-08B, VA-08C, UI-00–05, UI-01A, PF-00–05 | Định nghĩa duy nhất tại từng [file bước](ROADMAP.md), rà soát ở [09](../phases/09-visuals.md), [10](../phases/10-ux.md), [11](../phases/11-qa.md) |

## Tiêu chí xuyên suốt

Theo [D85–D87](DECISIONS.md) và [QA](QUALITY_ASSURANCE.md), Development Acceptance cho phép tiếp tục công việc độc lập theo quyết định ghi rõ phạm vi. Release Acceptance giữ đầy đủ AC và máy thật. Ghi kết quả từng AC theo môi trường, giữ FAIL và UNVERIFIED riêng. Có thể hoãn xác minh phụ thuộc Android/iOS thật tới 11 hoặc trước release. Không dùng DONE WITH LIMITATIONS, giả lập hay quyền đi tiếp thay PASS. [D90](DECISIONS.md) chỉ cho phép mẫu 09.1A khi VA-00A PARTIAL. Sau khi duyệt hình mẫu tại D92, [D93](DECISIONS.md) cho triển khai phần còn lại 09.1 và đánh giá VA-01. [D94](DECISIONS.md) ghi nhận duyệt mỹ thuật 09.1B và mở mẫu [09.2A](../phases/09.2-vegetation.md). [D95](DECISIONS.md) cho phép triển khai toàn bộ thông trong A. [D96](DECISIONS.md) duyệt mỹ thuật thông và chỉ mở có điều kiện [09.2B](evidence/09.2B/README.md). [D97](DECISIONS.md) duyệt mỹ thuật B và giao riêng [09.2C](../phases/09.2-vegetation.md). [D98](DECISIONS.md) duyệt mỹ thuật C, cho phép D và xét VA-02 tích lũy. [D99](DECISIONS.md) duyệt D và tổng thể A–D. [VA-02 PARTIAL](evidence/09.2D-PA01/README.md). [D100](DECISIONS.md) xác nhận VA02D-01 tại 726f8d1 trong phạm vi đã thử, chỉ giao [mẫu cửa kho](evidence/09.3-store/README.md) theo D85. [D101](DECISIONS.md) duyệt mỹ thuật mẫu. [D102](DECISIONS.md) giao nhân rộng theo D85. [VA-03 PARTIAL](evidence/09.3/README.md), đã duyệt hình tại 79e6c81. [D103](DECISIONS.md) giao riêng 09.3A theo D85. [VA-03A PARTIAL](evidence/09.3A/README.md), D105 đã duyệt hình tay. D106 mở riêng 09.4. Xem [tiến độ mới nhất](PROGRESS.md#d118) cho các bước sau. Giữ VA-01 PARTIAL và gate VA-02 trên cả A–D. D91 giữ đủ minh chứng bắt buộc.

Trạng thái và evidence theo docs/PROGRESS.md. AC domain nằm trong FARMING, ANIMALS, FISHING, LIFE_ECONOMY, TIME_WEATHER, UX_ART; phase chỉ rõ phạm vi. Evidence gồm build/commit, thiết bị/browser, bước, expected/actual, ảnh/video/log, status PASS/FAIL/UNVERIFIED. Không giảm AC để pass.
- SAVE-01 reload giữ world và pending reward; SAVE-02 corrupt/backup/migration an toàn; SAVE-03 reset confirm/cancel; SAVE-04 export/import invalid không ghi đè; SAVE-05 multi-tab không mất dữ liệu.
- QA-01 đo budget 3 preset và stress scene; QA-02 desktop/mobile hoàn thành trồng, nuôi, câu, bán; QA-03 focus/background/context loss không kẹt; QA-04 offline/denied/save lỗi không mất tiến trình; QA-05 playtest ít nhất 3 phiên 20 phút (nếu không có người thử, ghi chưa xác minh), ghi friction, cảm giác chill, clarity, lỗi và sửa.
- REL-01 build/preview pass; REL-02 không placeholder/nút giả, license đầy đủ; REL-03 mọi gate bắt buộc pass hoặc giới hạn được người dùng chấp nhận rõ; REL-04 URL thật nếu deploy, không bịa.

Mỗi phase cần bằng chứng typecheck, lint, unit liên quan, build, browser smoke, fishing FSM, farm clock và save transaction. Áp dụng [D71](DECISIONS.md) và [T0–T3](TEST_STRATEGY.md) cho tất cả phase và bước con. Khi đóng, đối chiếu diff từ trước bước đầu với từng AC và ID, gồm các phụ thuộc gián tiếp. Ghi tách PASS tái dùng đủ điều kiện, PASS mới, FAIL, UNVERIFIED. Không miễn hành trình, ngưỡng hay thiết bị bắt buộc khi bộ chọn không tìm thấy chúng. Chỉ T3 theo bốn điều kiện của chiến lược, thông báo lý do trước. Chạy regression từ khi có module tương ứng. Trước đó ghi UNVERIFIED, giữ nguyên tiêu chí đến gate triển khai. Test seeded RNG, fake clock, double tap, full inventory, cancel, reload giữa reward, race weather. Thiết bị thật chưa đo phải ghi UNVERIFIED.

## 11.6 · D151

LANG-04 bổ sung 11 locale × 3 viewport với chuyển hạt, đối soát kho và tiền, nhãn trợ năng, biểu tượng và reload offline. [QA](evidence/11.6/refinement/README.md) · [Ảnh](evidence/11.6/refinement/review.html). Giữ PB-02, P08, PA-01 tại walk 12 giây, J03, PA02-01, REL-02 và Pending Hardware QA của D149. Cần kiểm các màn và câu động còn lại, font trên máy thật, trợ năng và P1. Development và Release PARTIAL.

## 11.6 · D150

[TYPE-01, LANG-01–03](../phases/11.6-i18n.md) áp dụng xuyên suốt UI, trợ năng, nội dung động và biển. Đánh giá 11 tiếng trên desktop và mobile, kiểm đổi ngay, lưu lựa chọn, offline, font, clipping và hồi quy. [Development và Release PARTIAL](evidence/11.6/README.md). Giữ các gate đã có.

## Phân bổ gate

[D75](DECISIONS.md) áp dụng hai trục kiểm thử cho mọi bước. Giữ mức sàn D71 ở cả ba nhánh T2, kể cả smoke giao dịch SAVE-01, FISH-05 và unit farm clock. P0–P2 phục vụ phát triển theo [Budget](PERFORMANCE_BUDGET.md). P3 cho nghiệm thu toàn diện 11, phát hành, thay kiến trúc render lớn hoặc yêu cầu của chủ dự án. Không dùng khoảng thời gian mục tiêu, FPS trung bình hay PASS cache để thay bằng chứng thiếu. PF-00–05, QA-01–05, REL và gate thiết bị giữ nguyên.

- 00 Project Initialization & Foundation: INIT-01 baseline và ranh giới module có tài liệu, bảo toàn reference. INIT-02 typecheck, lint, unit, build và preview thành công. INIT-03 loop 60 Hz, tick 4/1 Hz, giới hạn catch-up, input desktop/touch và reset có test. INIT-04 config và hợp đồng save có version, namespace riêng, kiểm tra dữ liệu. INIT-05 scene WebGL2 vẽ được trên desktop và viewport cảm ứng, có thông báo khi thiếu hoặc mất context, lưu ảnh từ build. Ghi riêng kết quả máy thật.
- 01-world: WORLD-01 đi mọi khu vực không xuyên/rơi; WORLD-02 touch move/look/action; WORLD-03 lối đi và camera đạt; WORLD-04 fishing regression (kiểm tra lại ở Phase 04 khi có FSM, không tính PASS trước đó).
- 02-farming: FARM-01–07 cho phạm vi 3 cây, greenhouse test hoãn tới phase 06.
- 03-animals: AN-01–04, AN-06 cho gà; stress 16 con hoãn phase 11.
- 04-fishing: FISH-01–05.
- 05-inventory: LIFE-01–02; SAVE-01–05.
- 06-farm-depth: FARM-01–07, AN-01–04 và AN-06 toàn bộ loài.
- 06A sau 06 — PA-01–04, gồm [PA-03a về WASD khi xoay](../phases/06a-player.md), WORLD-01–04, SAVE-01–05, FISH-01–05 và hồi quy chung.
- 06B sau 06A — PB-01–04, PB-05A, PB-05B, PB-06, WORLD-01–04, FARM-01–07, AN-01–04 và AN-06, FISH-01–05, SAVE-01–05. [D67 và D69](DECISIONS.md) cho phép triển khai PB-01–04, PB-05A, PB-05B và PB-06 khi 06A PARTIAL. 06B dừng tại PB-06, vẫn PARTIAL khi 07 mở theo D79. Giữ nguyên nghiệm thu 06A và 06B. Mẫu nhà và thời tiết ở đây không thay gate 07/08.
- 07-homestead — [D79](DECISIONS.md) thay điểm dừng sau PB-06, cho mở 07 khi 06A/06B còn PARTIAL. Giữ mọi gate cũ. 07A LIFE-05 và H01–08 (H04 bàn giao Auto cho 08), 07B SAVE-01–05 và FISH-01–05 (nền dữ liệu LIFE-03/04/06), 07C LIFE-03/05 và H09–11, 07D LIFE-04–06 và H12–16 (D79 mở đến bước này). Nghiệm thu chung LIFE-03–06, không chặn lối, SAVE-01–05, FISH-01–05 và hồi quy chung trên toàn diff từ `6d02ffd`.
- [08-environment](../phases/08-environment.md) sau 07 — ENV-01–07 và UX-05. [D84](DECISIONS.md) mở có điều kiện 08A (ENV-01–03 trên mock) và [08B](evidence/08B/README.md) (ENV-02–05, ENV-07, W09–12). Mở rộng riêng [08C](evidence/08C/README.md) cho ENV-03, phần hình và đèn của ENV-06, W05–08, W11 và H04. [08D](evidence/08D/README.md) kiểm phần âm ENV-06, UX-05, W01–08 và W13. [Nghiệm thu tích hợp](evidence/integration-08/README.md) PARTIAL. Giữ đủ gate, gồm Live thật cho ENV-07, playtest và thiết bị.
- [09-visuals](../phases/09-visuals.md) sau 08 — D87 chỉ mở [09.0](../phases/09.0-audit.md) trên 08 PARTIAL. [D88](DECISIONS.md) xác nhận VA-00 và chỉ mở 09.0A. Đóng 09 cần VA-00–09, [VA-00A](../phases/09.0A-graphics.md), [VA-03A](../phases/09.3A-hands.md), [VA-08A](../phases/09.8A-interior.md), [VA-08B](../phases/09.8B-exterior.md), [VA-08C](../phases/09.8C-wake.md), UX-04 và UX-07, không placeholder cuối, hồi quy qua. Nếu phân bổ tay và dụng cụ vào bước liên quan, tổng hợp đủ VA-03A tại 09.9. Quyết định phân bổ không phải PASS.
- 10-ux sau 09 — UI-00–05, [UI-01A](../phases/10.1A-mouse-look.md), UX-01–03 và UX-06, SAVE-01–05. [UI-02](../phases/10.2-shell.md) kiểm lại H17 qua U01/S06 trên hai đường vào với P13 và U04.
- 11-qa sau 10 — [D117 và hai queue 09.8](../phases/11-qa.md#va08) giữ riêng, VA-08 PARTIAL. PF-00–05, AN-05, QA-01–05; mọi AC core pass.
- 12-release sau 11 — REL-01–04; không blocker nghiêm trọng.
