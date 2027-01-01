# Progress — Lakeside Farm Retreat
| Phase | Status | Evidence |
|---|---|---|
| 00 Project Initialization & Foundation | DONE | 14/12/2026 · INIT-01–05 PASS · 16 unit, 16 browser · [Ảnh](evidence/00/) |
| 01 Farm World & Interaction | DONE | 14/12/2026 · WORLD-01–03 PASS, WORLD-04 UNVERIFIED đến Phase 04 · 34 unit, 20 browser · [Ảnh](evidence/01/) |
| 02 Farming System | DONE | 14/12/2026 · FARM-01–07 PASS trong phạm vi 12 ô ngoài trời, nhà kính hoãn tới 06 · 51 unit, 34 browser · [Ảnh](evidence/02/) |
| 03 Animal Husbandry & AI Foundation | DONE | 15/12/2026 · AN-01–04 và AN-06 PASS cho 3 gà · 70 unit, 37 ca browser qua các lượt · [Ảnh và số đo](evidence/03/) |
| 04 Fishing System Development | DONE | 15/12/2026 · FISH-01–05, WORLD-04 PASS · 90 unit · 5 ca câu và 17 ca hồi quy Chromium trên build cuối · [Ảnh và số đo](evidence/04/) |
| 05 Inventory, Economy & Persistence | DONE | 15/12/2026 · LIFE-01–02 và SAVE-01–05 PASS · 99 unit · [Ảnh](evidence/05/) |
| 06 Farm Expansion & Greenhouse | DONE | 15/12/2026 · FARM-01–07, AN-01–04 và AN-06 PASS · 136 unit · 24 ca Chromium qua các lượt · [Ảnh và số đo](evidence/06/) |
| [06A · Player Movement & Game Feel](../phases/06a-player.md) | PARTIAL | PA-01–04 đã triển khai. [Tích hợp sau PB-06](evidence/integration-06/README.md) còn PA02-01 FAIL giả lập 60 Hz, PA04-01 và thiết bị thật UNVERIFIED. |
| [06B · World Interaction & Physical Simulation](../phases/06b-interaction.md) | PARTIAL | PB-01–04, PB-05A/B và PB-06 theo [D67 và D69](DECISIONS.md). [Kiểm lại](evidence/integration-06/README.md) đã sửa giữ chuột và dây khi đổi cần, còn khựng ô 02 và thiếu playtest. |
| [07 · Homestead & Daily Life](../phases/07-homestead.md) | PARTIAL | 17/12/2026 · [Kiểm tích hợp](evidence/integration-07/README.md) từ `6d02ffd` qua `87a170a`. T2 Extended qua, P2 review-open. Còn khựng lần mở bếp, H07D-02/03, playtest và thiết bị. Giữ gate 07 theo D84. |
| 07A · Home Interaction & Daily Activities | PARTIAL | 16/12/2026 · [LIFE-05, H01–08, ảnh, clip và P2](evidence/07A/README.md). Giữ world v5. Còn H07A-01 và các gate cũ. |
| 07B · Persistence & Data Migration | PARTIAL | 17/12/2026 · [World v6, SAVE-01–05 và FISH-01–05](evidence/07B/README.md). Kiểm tự động đạt, còn H07B-01 và gate thiết bị. |
| 07C · Cooking & Food Experience | PARTIAL | 17/12/2026 · [LIFE-03/05 và H09–H11](evidence/07C/README.md). Giữ world v6, H07C-01 và các gate cũ. |
| 07D · Decoration, Creative Mode & Journal | PARTIAL | 17/12/2026 · [LIFE-04–06 và H12–16](evidence/07D/README.md). Giữ world v6, H07D-01/02/03 và các gate cũ. |
| [08 · Weather, Time & Audio](../phases/08-environment.md) | PARTIAL | 17/12/2026 · [D84](DECISIONS.md), base `a67ba2e`. [Nghiệm thu tích hợp 08A–D](evidence/integration-08/README.md) trên `3c381a5`. Còn khựng ở kính và bến, playtest, thiết bị, stress và soak. D84 kết thúc ở tích hợp 08. D87 chỉ mở 09.0. |
| 08A · Environment Clock & Simulation Foundation | PARTIAL | [ENV-01–03 trên mock, kết quả và giới hạn](evidence/08A/README.md). T2 Extended qua, P2 review-open. |
| 08B · Weather API & Reality Modes | PARTIAL | [ENV-02–05, ENV-07, W09–12](evidence/08B/README.md). Đà Lạt Live trên Chrome và Edge. |
| 08C · Weather Effects & Environmental Lighting | PARTIAL | [ENV-03, phần hình ENV-06, H04, W05–08 và W11](evidence/08C/README.md). |
| 08D · Spatial Audio & Soundscape | PARTIAL | [Phần âm ENV-06, UX-05, W01–08, W13 và bốn clip stereo](evidence/08D/README.md). |
| [09 · Visual Overhaul & Immersion](../phases/09-visuals.md) | PARTIAL | Base toàn 09 `aca5bf1`. [D94](DECISIONS.md) duyệt mỹ thuật 09.1B, [D95](DECISIONS.md) cho phép toàn bộ thông trong 09.2A. [D96](DECISIONS.md) duyệt mỹ thuật thông và chỉ mở có điều kiện [09.2B](evidence/09.2B/README.md). [D97](DECISIONS.md) duyệt mỹ thuật B và giao riêng [09.2C](../phases/09.2-vegetation.md). [D98](DECISIONS.md) duyệt mỹ thuật C, cho phép D và xét VA-02 tích lũy. [D99](DECISIONS.md) duyệt D và tổng thể A–D. [VA-02 PARTIAL](evidence/09.2D-PA01/README.md). [D100](DECISIONS.md) xác nhận VA02D-01 tại 726f8d1 trong phạm vi đã thử, chỉ giao [mẫu cửa kho](evidence/09.3-store/README.md) theo D85. [D101](DECISIONS.md) duyệt mỹ thuật mẫu. [D102](DECISIONS.md) giao nhân rộng theo D85. [VA-03 PARTIAL](evidence/09.3/README.md), đã duyệt hình tại 79e6c81. [D103](DECISIONS.md) giao riêng 09.3A theo D85. [VA-03A PARTIAL](evidence/09.3A/README.md). [D105](DECISIONS.md) duyệt hình tay. [D106](DECISIONS.md) chỉ cho 09.4 có điều kiện. [VA-04 PARTIAL](evidence/09.4/README.md). [D128 · Gate tích lũy sau 09.9](evidence/09.9/acceptance.md) giữ cả các refinement, UX-04 và UX-07. |
| [09.0 · Visual Audit & Art Direction](../phases/09.0-audit.md) | DONE | [VA-00](evidence/09.0/README.md) PASS sau khi chủ dự án duyệt [sáu góc](evidence/09.0/review.html) và ba hướng mẫu tại `b5c195a` theo D88. |
| [09.0A · Graphics Foundation](../phases/09.0A-graphics.md) | PARTIAL | [VA-00A](evidence/09.0A/README.md) · D88 và [ổn định D89](evidence/09.0A-stabilization/README.md) · Ngoại lệ D90 và D93 giới hạn ở 09.1. |
| [09.1A · Terrain Visual Prototype](../phases/09.1-terrain.md) | PARTIAL | 17/12/2026 · [VA-01 một phần](evidence/09.1A/README.md) · [So ảnh](evidence/09.1A/review.html) · [Số đo](evidence/09.1A/cost.json). [D92](DECISIONS.md) đã duyệt mỹ thuật mẫu. |
| [09.1B · Terrain & Landscape Expansion](../phases/09.1-terrain.md) | PARTIAL | 18/12/2026 · [VA-01](evidence/09.1B/README.md) · [Duyệt hình](evidence/09.1B/review.html) · [Hiệu năng](evidence/09.1B/cost.json). Đã duyệt mỹ thuật, giữ VA-01 PARTIAL. |
| [09.2A · Pine Trees & Forest](../phases/09.2-vegetation.md) | PARTIAL | [Hồ sơ](evidence/09.2A/README.md) · [Bốn cặp ảnh](evidence/09.2A/review.html) · [Chi phí](evidence/09.2A/cost.json) · Đã duyệt hình theo D96. |
| [09.2B · Grass & Ground Vegetation](../phases/09.2-vegetation.md) | PARTIAL | [Hồ sơ](evidence/09.2B/README.md) · [Bốn cặp ảnh](evidence/09.2B/review.html) · [Chi phí](evidence/09.2B/cost.json) · Đã duyệt mỹ thuật theo D97. |
| [09.2C · Hydrangeas, Flowers & Decorative Plants](../phases/09.2-vegetation.md) | PARTIAL | [Hồ sơ](evidence/09.2C/README.md) · [Bốn cặp ảnh](evidence/09.2C/review.html) · [Chi phí](evidence/09.2C/cost.json). Đã duyệt mỹ thuật C theo D98. |
| [09.2D · Wind, Environmental Interaction, Distribution & LOD](../phases/09.2-vegetation.md) | PARTIAL | [VA-02 tích lũy](evidence/09.2D/README.md) · [Clip và so ảnh](evidence/09.2D/review.html) · [Chi phí](evidence/09.2D/cost.json) · [PA-01 sau mất focus](evidence/09.2D-PA01/README.md). D99 duyệt mỹ thuật A–D. D100 xác nhận bản sửa tại 726f8d1. |
| [09.3 · Architecture & Interior](../phases/09.3-architecture.md) | PARTIAL | D101 duyệt [mẫu cửa kho](evidence/09.3-store/review.html). D102 đã nhân rộng, [duyệt hình](evidence/09.3/review.html) tại 79e6c81 theo D103. |
| [09.3A · First-person Hands, Tools & Animation](../phases/09.3A-hands.md) | PARTIAL | [VA-03A](evidence/09.3A/README.md) · 5 nhóm đã triển khai. [Art Approval: APPROVED · D105](evidence/09.3A/review.html). |
| [09.4 · Water & Fishing Visuals](../phases/09.4-water.md) | PARTIAL | [VA-04](evidence/09.4/README.md) · A–H đã triển khai. [Điều tra D107](#d107). [Ảnh và clip](evidence/09.4/review.html). Chờ duyệt hình và nghiệm thu. |
| [09.5 · Farming Visuals & Effects](../phases/09.5-crops.md) | PARTIAL | [D109](#d109) · [Ảnh và clip](evidence/09.5/review.html) · [VA-05](evidence/09.5/README.md) · Art Approval APPROVED · D111 |
| [09.5A · Farming Visual Polish & Test Stability](evidence/09.5A/README.md) | PARTIAL | [D110](#d110) · [So hình](evidence/09.5A/review.html) · Art Approval APPROVED · D111 |
| [09.6 · Animal Models & Animation](../phases/09.6-animals.md) | PARTIAL | [D111](#d111) · [Năm loài](evidence/09.6/review.html) · [VA-06](evidence/09.6/TESTS.md) |
| [09.6A · Animal Refinement & Validation](evidence/09.6A/README.md) | PARTIAL | [D112](#d112) · [So ảnh và clip](evidence/09.6A/review.html) · [20 FAIL cũ](evidence/09.6A/INVESTIGATION.md) · [D108](evidence/09.6A/TESTS.md) |
| [09.7 · Lighting & Atmosphere](../phases/09.7-lighting.md) | PARTIAL | [D113](#d113) · [So ba cặp ảnh](evidence/09.7/review.html) · [VA-07 và ENV-06](evidence/09.7/TESTS.md) |
| [09.7A · Cinematic Lighting & Atmosphere Polish](../phases/09.7-lighting.md) | PARTIAL | [D114](#d114) · [So ảnh](evidence/09.7A/review.html) · [VA-07, ENV-06](evidence/09.7A/TESTS.md) · [Chi phí và heap](evidence/09.7A/README.md) |
| [09.8 · Environmental VFX & Post-processing](../phases/09.8-effects.md) | PARTIAL | [D117 · Đã duyệt mỹ thuật](#d117) · [Kiểm phần cứng ở 11](../phases/11-qa.md#va08) · [D116](#d116) · [D115](#d115) · [Ảnh và clip](evidence/09.8/review.html) · [VA-08, W06/W07](evidence/09.8/TESTS.md) · [Chi phí](evidence/09.8/README.md) |
| [09.8A · Interior Overhaul](../phases/09.8A-interior.md) | PARTIAL | 20/12/2026 · [Tinh chỉnh](evidence/09.8A/refinement/README.md), [ảnh và clip](evidence/09.8A/refinement/review.html), [D120](DECISIONS.md#d120). Đã duyệt hình sau PR #12, giữ kiểm phần cứng ở 11. |
| [09.8B · Exterior Overhaul](../phases/09.8B-exterior.md) | PARTIAL | VA-08B · [Refinement](evidence/09.8B/refinement/review.html) · [Báo cáo](evidence/09.8B/refinement/README.md) · [D123](DECISIONS.md#d123). Đã duyệt hình và merge theo [D124](DECISIONS.md#d124). Giữ queue D122 và D123. |
| [09.8C · Wake-up & Rest Experience](../phases/09.8C-wake.md) | PARTIAL | [VA-08C](evidence/09.8C/refinement/README.md) · [Duyệt trước và sau](evidence/09.8C/refinement/review.html) · [D126](DECISIONS.md#d126). [D127](DECISIONS.md#d127) · Đã duyệt trải nghiệm. Kiểm thiết bị thật tại [Phase 11](../phases/11-qa.md#va08c), giữ 19 FAIL và 83 hoãn. |
| [09.9 · Visual Consistency & Quality Review](../phases/09.9-review.md) | PARTIAL | [VA-09](evidence/09.9/README.md) theo [D128](DECISIONS.md#d128) · [Tổng duyệt](evidence/09.9/review.html) và [AC](evidence/09.9/acceptance.md). [D129](DECISIONS.md#d129) duyệt hình tích hợp, PR #20 đã merge. |
| [10 · UI/UX Overhaul](../phases/10-ux.md) | PARTIAL | [D129](DECISIONS.md#d129) mở 10.0. [D134](DECISIONS.md#d134) mở riêng phần Refinement. [D136](DECISIONS.md#d136) mở 10.1A. [D143](#d143) mở riêng 10.4 sau #28. [Gate tích lũy từ 57d690f](evidence/10.5/gate.md) và [Final QA D147](#d147). |
| [10.0 · UI/UX Audit](../phases/10.0-audit.md) | PARTIAL | [UI-00](evidence/10.0/acceptance.md) · [Review](evidence/10.0/review.html) · [Hồ sơ](evidence/10.0/README.md) trên 57d690f. 44 bề mặt, 14 hành trình, 6 cỡ, 83 ảnh và 20 vấn đề. Chưa nghiệm thu người chơi và máy thật. |
| [10.1 · Cozy Design System](../phases/10.1-design.md) | PARTIAL | 21/12/2026 · [D131](DECISIONS.md#d131) · [Cozy Soft Glass](evidence/10.1/soft-glass/README.md) từ 3b1f197 trên #22. [Review](evidence/10.1/soft-glass/review.html) · [Đo và lệnh](evidence/10.1/soft-glass/verification.md). [D132](DECISIONS.md#d132) đổi góc Menu và mẫu Tạm dừng từ ngoài hồ vào cầu và cabin sau 2922e83. Đã duyệt vòng 2 ở 1ac21a6. [D133](DECISIONS.md#d133) · [Kết quả trong game](evidence/10.1/implementation/README.md) · [Trước và sau](evidence/10.1/implementation/review.html) · [Lịch sử vòng 1](evidence/10.1/concepts/README.md). #23 đã merge. [D134](DECISIONS.md#d134) · [63 cặp](evidence/10.1/refinement/review.html) · [Mốc c5f754e](evidence/10.1/refinement/README.md). #24 sau sửa lỗi · [Sửa lỗi và đối chiếu](evidence/10.1/refinement/stabilization.md) · [28 ca Cloud](evidence/10.1/refinement/browser.md) · [63 cặp](evidence/10.1/refinement/review.html). UI-01, UI-02 và lint PASS. Mốc 96010ac có 6 FAIL thăm dò. [Final QA](evidence/10.1/refinement/final-qa.md) · 25/28 PASS Cloud, 3 FAIL đi bộ và 2 FAIL P10 riêng ở C. [91 ID và P1](evidence/10.1/refinement/hardware-final24.json) chờ máy thật. Thiết kế đã duyệt. Development và Release PARTIAL. #24 đã merge tại `a4fa9a3`. |
| 10.1 · Mobile V3.3 A | PARTIAL | [QA cuối PR #25](evidence/10.1/mobile-v33/final/README.md) · UI-04 đạt, PB-02 và P08 FAIL trên cả PR và main. 22/12/2026 · [D135](DECISIONS.md#d135) · [Căn góc và chữ](evidence/10.1/mobile-v33/plot/review.html) · [Nút trên thẻ cây và câu cá](evidence/10.1/mobile-v33/actions/review.html) · [13 cặp và trước/sau](evidence/10.1/mobile-v33/review.html) · [Kiểm tra, phần còn thiếu](evidence/10.1/mobile-v33/README.md). Đã duyệt và merge #25 tại `07e4f9b`. |
| [10.1A · Mouse Look](../phases/10.1A-mouse-look.md) | PARTIAL | UI-01A · [D136](DECISIONS.md#d136) · [D137](DECISIONS.md#d137) · [QA sau review](evidence/10.1A/final/README.md) · [D138 và kiểm lỗi chuyển cảnh](evidence/10.1A/hotfix/README.md). 92/92 mô phỏng P13 đạt. Chromium 10 PASS, 24 FAIL, 87 DEFERRED_HARDWARE. P1 porch còn mở. Dừng tại #26, chưa mở 10.2. |
| [10.2 · Main Menu, HUD & Settings](../phases/10.2-shell.md) | PARTIAL | [D140 · QA PR #27](evidence/10.2/final/qa.md) · UI-02 theo [D139](DECISIONS.md#d139) · [Review](evidence/10.2/review.html) · [QA và hàng đợi](evidence/10.2/qa.md) · Giữ D137–138, kiểm thiết bị thật ở 11. |
| [10.3 · Gameplay UI](../phases/10.3-gameplay.md) | PARTIAL | [D142 · PR #28](evidence/10.3/final/README.md) · [QA cuối](evidence/10.3/final/qa.md) · [D141](DECISIONS.md#d141) · [UI-03](evidence/10.3/README.md) · [Ảnh và clip trước/sau](evidence/10.3/review.html) · [D108](evidence/10.3/qa.md) · #28 đã merge tại `565c463`, giữ UI-03 PARTIAL. |
| [10.4 · Mobile Controls & Responsive Design](../phases/10.4-mobile.md) | PARTIAL | [D144 · PR #29](#d144) · [Ảnh và đo vùng chạm](evidence/10.4/cards/review.html) · [QA mới](evidence/10.4/cards/qa.md) · [D143](#d143) · [UI-04](evidence/10.4/README.md) · [Ảnh và clip](evidence/10.4/review.html) · [QA và queue](evidence/10.4/qa.md). Đã duyệt và merge #29 tại `29e6056`. |
| [10.5 · Accessibility & Interaction Polish](../phases/10.5-accessibility.md) | PARTIAL | [D145](#d145) · [UI-05, QA và đối chiếu 10.0](evidence/10.5/README.md) · [Ảnh và clip](evidence/10.5/review.html) · [Gate 10](evidence/10.5/gate.md) · [D146](#d146) · [D147 trên PR #30](#d147). |
| [11 · Performance Optimization & QA](../phases/11-qa.md) | PARTIAL | [D149 · cloud11](evidence/11/hotfix/README.md) |
| [11.6 · Typography & Multi-language](../phases/11.6-i18n.md) | PARTIAL | [D151](evidence/11.6/refinement/README.md) · [Ảnh](evidence/11.6/refinement/review.html) |
| 11.6A · UI Polish & Weather Hotfix | TARGETED | [D152 · Sáu nhóm và ảnh sau sửa](evidence/11.6a/README.md) |
| 11.6 · UI Final Refinement | TARGETED | [CozySelect, icon và 8 ảnh](evidence/11.6-ui-final/README.md) · Còn kiểm tra đường đi đến Bếp. |
| 11.6B · Water & Feed Visual Refinement | TARGETED | [D153 · Máng và hồ vịt trước/sau](evidence/11.6b/README.md) · [Final refinement](evidence/11.6b/final/README.md) |
| 11.7 · Lakeside Relaxation | PR #36, #37 và #38 đã hợp nhất · D157 đạt 10 ca camera targeted · Release PARTIAL | [Góc ghế trên điện thoại dọc](evidence/11.7/portrait.md) · [Góc ngồi và ngắm radio](evidence/11.7/seat.md) · [Ghế, màn chờ và camera](evidence/11.7/hotfix.md) · [D154 · Radio, ghế, trà, mưa và QA](evidence/11.7/README.md) · [Thêm nhạc](../phases/11.7-lakeside.md) |
| 11.7B · Window Seat Immersion | D158 · Đạt 17 ca unit và 6 ca Chromium targeted · Release PARTIAL | [Tư thế ghế, ba hướng nhìn, cảm ứng và giới hạn](evidence/11.7b/README.md) |
| [11.7C · Mobile Landscape Only](../phases/11.7C-landscape.md) | D159 · 6 ca Chromium và 1 ca unit targeted đạt · Release PARTIAL | [Chuyển hướng, trạng thái và nhận diện thiết bị](evidence/11.7c/README.md) · [Chuẩn QA mới](QUALITY_ASSURANCE.md#mobile-landscape) |
| 11.7C · PWA và Game Mode sau #62 | D178 · 7 ca Chromium và 1 unit liên quan đạt · Release PARTIAL | [Thêm ứng dụng, chuyển nông trại và mở lại ngoại tuyến](evidence/mobile-game-mode/README.md) |
| [16 · Cloud Save](../phases/16-cloud-save.md) | D179 · Development đạt trong phạm vi · Release PARTIAL | [Liên kết, chơi offline, xung đột và Vercel Preview](evidence/16/README.md) |
| 11.7C · Nhật ký cá và Cài đặt sau #64 | D180 · 7 ca Chromium liên quan đạt · Release PARTIAL | [Ảnh màn hình ngang và kiểm tra vùng chạm](evidence/mobile-ui-fit/README.md) |
| [12A · Personal Release Preparation](../phases/12-release.md) | PARTIAL | 27/12/2026 · [Build, smoke, REL và checklist](evidence/12A/README.md) tại 833eced. D tích lũy từ 688d6c3. |
| [12B · Public Release và Hardware QA](../phases/12-release.md) | NOT STARTED | QA thiết bị vẫn hoãn theo D148. Bản web dùng ngoại lệ D163. |

### [15 · Đà Lạt in Bloom](../phases/15-dalat-in-bloom.md) · D175

Nền `2a08f81` sau #60. [Ảnh đối chiếu, QA có lọc và chi phí](evidence/15/README.md). Development PARTIAL, Release UNVERIFIED. Không đổi world v8. [Tối ưu sau phản hồi #61](evidence/15/optimization/README.md) · D176. P2 GPU và cảm ứng thật còn thiếu cho phát hành.

### [14 · Cabin Overhaul](../phases/14-cabin-overhaul.md) · D173

[D174](DECISIONS.md#d174) sau khi gộp #59 vào `7014d0f` chuyển công tắc, rèm và kính sang thao tác trực tiếp, bỏ phối màu và chỉ cho dùng dụng cụ nông trại ngoài nhà. [Ảnh, clip, QA và số đo](evidence/14/direct/README.md).

**Development PARTIAL · Release UNVERIFIED**. [Kiểm theo thay đổi, ảnh, clip và chi phí](evidence/14/README.md) từ `27636e7`. Cabin phản ứng với thời tiết và đèn, có thể nghỉ, đọc, nấu, ngắm cá và lưu kỷ niệm. [World v8](TECHNICAL.md#world-v8) mở rộng kho cho tám món. Chưa đóng gate máy thật hoặc thay đổi trạng thái các phase trước.

[Lượt sửa sau review](evidence/14/refinement/README.md) trên PR #59 gom thao tác cạnh cửa sổ, giữ bàn phím ở màn hình nghỉ, tách màu nội thất và sửa dây ảnh, bóng rèm, chăn, bể cùng tiếp xúc tay khi nấu và ăn. Chủ dự án cho phép tự đánh giá và merge sau khi kiểm đúng phần ảnh hưởng. Giữ nguyên hai mức nghiệm thu.

### Fishing Overhaul & Cabin Aquarium · D172

Nền `0cb1862` trên main sau PR #55. Đã ghép dữ liệu đủ 90 dạng, vòng câu, giao dịch theo cá thể, sổ và world v7. Đã đặt bể 120 × 45 × 45 cm tại vị trí C trong cabin và tách kệ cạnh sofa. Xem [quy tắc chơi](FISHING.md), [quyết định](DECISIONS.md#d172), [ảnh thực tế, số đo và QA](evidence/fishing-c/README.md). Chỉ chạy T1/P0 theo bộ lọc và đo chẩn đoán trong cabin. Hai cấp nghiệm thu PARTIAL. Chưa kiểm máy thật.

Theo phản hồi trên PR #56, [nhật ký cá](evidence/fishing-c/journal/README.md) chỉ hiện ảnh và tên loài đã bắt. Chạm để xem biến thể và kỷ lục. Ba ca có lọc của phiên `fishbook` đạt trên Cloud.

[Lượt chỉnh bể và cá](evidence/fishing-c/reef/README.md) từ `b6be4ff` trên PR #56. Đã thay bố cục dưới nước, thêm chuyển động cây, hoàn thiện 90 mẫu cá và căn hàng nút. 5 ca unit và một ca Chromium đạt sau khi sửa lệch ô chọn. Giữ hai lượt FAIL trong báo cáo `reefc`. Trung vị lượt vẽ không đổi với 20 neon. GPU thật UNVERIFIED.

[Ba mẫu Blender, năm biến thể](evidence/fishing-c/blender/README.md) từ `4e1d184` trên PR #56. Đã đưa lưới Blender vào bể và lúc lên cá. Đã tạo lại ảnh chân dung. 6 ca có lọc của phiên `finblend` đạt. Đàn 20 neon Low giảm từ 7.080 xuống 6.920 tam giác, bộ đệm hình học tăng 1.160 byte, vẫn một lượt vẽ. Chưa xác nhận GPU di động thật.

[Hoàn thiện Blender cho 85 dạng còn lại](evidence/fishing-c/school/README.md) từ `0e8c9b2` trên PR #56. Game dùng 47 dáng với hai mức chi tiết cho 90 dạng, 30 loài. Trên save 20 biến thể khác nhau, Low giảm từ 7.344 xuống 5.719 tam giác cho đàn. Đã đối chiếu cả 85 cặp hình và cả hai mức, kiểm bể và cá trên tay. 10 ca T1/P0 có lọc của `finallod` đạt. Giữ hai cấp nghiệm thu PARTIAL và GPU thật UNVERIFIED.

[Sửa tám vấn đề khi rà PR #56](evidence/fishing-c/tankfix/README.md) từ `0b37f7c`. Đã sửa chống chạm lặp, kiểm tra lịch sử, thông báo đầy túi, hiển thị điểm ở màn hình hẹp, Auto khi ngắm, cắt bể sau cửa chớp và hai lỗi chuyển động. Phiên `tankfix` chỉ kiểm có lọc. 18 ca unit và 2 ca Chromium đạt. Giữ ba lượt lỗi khởi chạy trong báo cáo. Development Acceptance và Release Acceptance tiếp tục PARTIAL, GPU thật UNVERIFIED.

[Bể 300 điểm và giao diện cá](evidence/fishing-c/capacity/README.md) từ `861459c` sau PR #56. Giữ bể cũ và 20 con, thu cá lớn khi hiển thị, bỏ điều kiện thả riêng theo loài. Bổ sung ánh sáng khi lên cá từ Hiếm, 30 ô nhật ký, viền chọn cá và biểu tượng Album. Phiên `cap300` chỉ kiểm T1/P0 có lọc. 27 ca unit riêng biệt và 3 ca Chromium đạt. Hai lượt lỗi ở bước kiểm tĩnh được giữ trong báo cáo. Development Acceptance và Release Acceptance PARTIAL, GPU thật UNVERIFIED.

[Chuyển động cá](evidence/fishing-c/motion/README.md) từ `f22dd3c` sau PR #57. Đã sửa trượt lùi khi quay đầu và khi nhường đường, thêm nhịp lướt, đổi hướng theo đàn và chuyển động vây riêng cho betta, cá đuối. Phiên `swim58` kiểm T1/P0 có lọc, đạt 12 ca bơi và 8 ca dựng hình. Development Acceptance và Release Acceptance PARTIAL, chờ duyệt chuyển động và kiểm điện thoại thật.

### 13.6 · Rustic Wood & Signage Overhaul

[Phạm vi](../phases/13.6-rustic-wood-signage.md) · [D171](DECISIONS.md#d171) · [Ảnh và chi phí](evidence/13.6/refinement/README.md). Đã thay 15 biển, chi tiết bến câu, lan can, hàng rào và vật liệu mặt ngoài. Rà PR #54 theo bốn ảnh mẫu, chỉnh dáng biển, cá nhảy, hai vòng dây, nắp vát và màu tay vịn. [Đèn bến](evidence/13.6/dock-lamp/README.md) đặt thẳng trên trụ thứ sáu, giữ chụp vintage và độ cao cũ. T1/P0 targeted trên nền `3fb9e9a`. Hai cấp PARTIAL, chờ duyệt hình và kiểm máy thật.

### 13.5 · Realistic Fishing Water & Interactive Fishing HUD

[Bản sửa PR #53](evidence/13.5/fixes/README.md) · [D170](DECISIONS.md#d170). Giữ ba vòng sóng riêng, làm mượt hướng cá và tự ẩn thanh dụng cụ trong lượt câu. T1/P0 targeted từ `5366809`, chờ duyệt và đối chứng trên thiết bị thật.

[D169](DECISIONS.md#d169) · [Phạm vi](../phases/13.5-fishing-water-hud.md) · [Kết quả và giới hạn](evidence/13.5/README.md). Đã triển khai bốn hiệu ứng câu, hồ thu nhỏ, lực ném, đếm ngược và cảnh báo hai đầu dây. T1/P0 targeted trên `7630212` theo yêu cầu. Giữ hai cấp PARTIAL, chờ duyệt và đối chứng máy thật.

### 13.4 · Cozy Lantern & Outdoor Lighting Overhaul

[D177 · Thường xuân Shamrock](evidence/13.4/shamrock/README.md) sau PR #61. Năm nhánh với 68 lá trên Low và 102 lá trên Vừa và Cao, giữ ghế, kính, chậu và lối đi. Chỉ kiểm phần ảnh hưởng. Development và Release của 13.4 vẫn PARTIAL.

[Sửa PR #52](evidence/13.4/fixes/README.md) · [D168](DECISIONS.md#d168). Chọn được cả bầu đèn và cột, thấy thường xuân ở tư thế ngồi mặc định, chậu có va chạm tròn và đèn tự động theo trời khi trang trí. 13 ca liên quan đạt. Giữ trạng thái PARTIAL ở cả hai cấp.

[D167](DECISIONS.md#d167) · [Phạm vi](../phases/13.4-cozy-lantern.md) · [Ảnh và QA](evidence/13.4/README.md). Sau PR #50, thay ba đèn ngoài trời, thêm năm đèn dầu tự động và thường xuân ở cửa nghe radio. Đạt 9 ca unit liên quan. Chỉ kiểm phần thay đổi theo yêu cầu. Development Acceptance PARTIAL, Release Acceptance PARTIAL. Chờ duyệt hình ảnh và kiểm trên thiết bị thật.

### 13.3 · Living Nature & Random Moments

[D166](DECISIONS.md#d166) · [Phạm vi và tiêu chí](../phases/13.3-living-nature.md) · [QA, chi phí và giới hạn](evidence/13.3/README.md). Đã tích hợp sáu hiện tượng ở ba mức chất lượng trên nền PR #48. Đạt 19 ca unit và 1 ca Chromium targeted, chờ duyệt hình ảnh và chuyển động. Development Acceptance PARTIAL, Release Acceptance PARTIAL. Hiệu năng máy thật UNVERIFIED.

[PR #50 · Gợn mưa](evidence/13.3/rain/README.md). Tâm gợn theo điểm chạm, mỗi vòng lan rộng rồi mờ dần. Đạt 17 ca targeted sau sửa. Có ảnh qua máy ảnh và clip đối chiếu hai mức chất lượng.

[PR #50 · Sóng khi gió mạnh](evidence/13.3/rain/wind/README.md). Đã sửa độ cao sóng, bạc đầu và vòng mưa theo gió. Đạt 30 ca targeted. Trên Low giả lập, số lệnh vẽ không đổi, số tam giác tăng khoảng 2% khi gió 20 m/s.

[PR #50 · Sửa ba lỗi sau review](evidence/13.3/review/README.md). Đạt 27 ca targeted. Low ở 8 m/s giảm từ 9.460 xuống 2.614 tam giác nước, ảnh ở 20 m/s giữ nguyên. Đã kiểm bướm sau khi đổi chất lượng và ngưỡng mưa 299 / 300 / 301 tick. Giữ gate PARTIAL.

[Bug vờn bướm](evidence/13.3/bug/README.md) trên nền `80a7843` sau PR #50. Đã kiểm phản ứng hai chiều, ngắt khi chăm mèo và Giảm chuyển động. Đã sửa [đường qua cổng đồng cỏ](evidence/13.3/bug/home.md) khi gọi Bug và khi Bug về hiên trú mưa hoặc ngủ. Development Acceptance và Release Acceptance giữ PARTIAL.

[PR #51 · Từ đồng cỏ đến ghế cửa sổ](evidence/13.3/bug/seat.md) · Bug qua cửa đang mở để lên ghế. Khi mưa hoặc trời tối mà lối vào bị chặn, Bug nghỉ ở hiên. Đạt 31 ca targeted. Hiệu năng thiết bị thật UNVERIFIED.

### 13.2 · Instant Camera & Memory Album

[D165](DECISIONS.md#d165) · [Cách chơi và tiêu chí](../phases/13.2-instant-camera.md) · [Ảnh, clip, QA theo phạm vi và giới hạn](evidence/13.2/README.md). Chụp tại chỗ bằng máy ảnh số 7, ghi chú, tải PNG, dán vào sổ và treo ảnh trong nhà. Ảnh theo hồ sơ, chỉ lưu trên thiết bị. Development Acceptance chờ review. Release PARTIAL, chưa kiểm máy thật.

[PR #48 · Thu gọn khung ngắm cảm ứng](evidence/13.2/README.md#điều-khiển-khung-ngắm-trên-điện-thoại). Dùng ba chấm màu, giữ vùng chạm 44 px. Hai ca Chromium Low đạt ở chiều cao 270, 320 và 390 px. Chưa kiểm máy thật.

[PR #48 · Album và khôi phục ảnh](evidence/13.2/album-update.md). Giữ ảnh và ghi chú khi lỗi tự lưu, cho cất máy lúc tải và thử lại đúng ảnh. Sổ báo từ 90/100, xóa có xác nhận, gỡ ảnh treo và dùng lại ô trống đầu tiên. Giữ hồ sơ cũ vượt giới hạn. Chỉ QA theo phạm vi.

[Căn giữa nhãn phím sau PR #48](evidence/13.2/README.md#căn-giữa-nhãn-phím). Sửa vị trí năm phím khung ngắm và độ rộng cho tên phím dài trong HUD. Đạt ba ca Chromium theo phạm vi. Chưa thử trên máy thật.

[Thu gọn thanh điều khiển máy ảnh](evidence/13.2/README.md#thu-gọn-thanh-điều-khiển-máy-ảnh). Ba cụm nút trên desktop cao 36–40 px, vùng bấm vẫn cao 44 px. Preset trên desktop chỉ hiện tên. Đạt hai ca Chromium trên desktop và cảm ứng giả lập.

[Hiệu ứng mở album](evidence/13.2/README.md#mở-bìa-album-trước-khi-hiện-ảnh). Hai trang chỉ hiện ảnh và khung trống sau khi bìa mở xong. Đạt ca hồi quy Chromium có và không giảm chuyển động. Đã kiểm thêm thao tác chạm trên mobile Low giả lập.

[Mở album từ trạng thái đóng](evidence/13.2/README.md#album-đóng-hẳn-trước-khi-mở). Bìa da xoay quanh gáy. Trang trái chỉ hiện khi mặt trong bìa lật sang trái. Đạt ca Chromium kiểm màu giấy và thời điểm dán ảnh.

### 13.1 · Black Cat Companion

[D164](DECISIONS.md#d164) · [Cách chơi và AC](../phases/13.1-black-cat-companion.md) · [Kiểm tra, ảnh và video](evidence/13.1/README.md). Từ `main` sau v1.0.0. Slow Life dựng lại [Bug](ASSET_MANIFEST.md#131--bug) từ đầu trong Blender, vẽ bộ lông mướp cam mới và tạo ba mức chi tiết. Nhịp chân bám theo quãng đường, đuôi chuyển động theo hông và ôm thân khi ngủ. Mèo đáp lời gọi bằng tiếng meo, cử động hàm và đôi lúc ngáy khẽ khi ngủ. [Bốn hoạt động khi nghỉ](evidence/13.1/habits.md) gồm ngáp, liếm chân rửa mặt, nhào đệm và vươn vai sau giấc ngủ. Tăng 1.635 byte gzip so với `0cb0f63`, giữ nguyên số lượt vẽ và tam giác. Bảng có chân dung Ginger, tách phần chăm sóc và phần đặt tên. Gặp mèo ở hiên, làm quen, nhận nuôi, đặt tên, gọi, theo dõi phao và ngủ bên chân khi nghe radio. Bổ sung tên, trạng thái nhận nuôi và độ thân thiết vào world v6. Development Acceptance chờ review phạm vi targeted. Release Acceptance PARTIAL. Chưa xác minh thiết bị thật. Không thay phiên bản phát hành.

[PR #47 · Rải hạt cho Bug](evidence/13.1/hand-feed.md) · Tay phải nâng hạt, xoay cổ tay, mở ngón rồi thu về. Hạt đã thả tiếp tục rơi khi xoay nhìn. Đạt 9 ca riêng biệt sau kiểm lại. Có clip góc nhìn thứ nhất và ảnh Low giả lập chạm ngang.

[Âm thanh cho ăn](evidence/13.1/hand-feed.mp4) · Phiên `crunch47` đạt 9 ca có lọc. Đã xác nhận một đợt hạt rơi và năm tiếng nhai theo hàm ở khoảng cách 2,3 m trên Mobile Low giả lập. Chưa kiểm loa điện thoại thật.

[Chuông vòng cổ](evidence/13.1/collar.md) · Phiên `bell47` đạt 6 ca có lọc. Chuông kêu thưa khi đi bộ, theo quãng chạy và ở hai đầu cú nhảy. [Nghe trong cảnh Bug chạy vào nhà](evidence/13.1/collar.mp4).

[Hotfix sau PR #46](evidence/13.1/arrival.md) · Bug đi vòng chân đèn, đổi đích đến ghế khi được gọi rồi người chơi ngồi xuống, vẫy đuôi khi chào và ăn từng cặp hạt. Đạt 23 ca có lọc. Cảnh cận Low thêm một lượt vẽ khi thấy hạt. Chưa đo GPU trên máy thật.

[Hotfix PR #46](evidence/13.1/hotfix.md) · Bug né cánh cửa và tìm điểm tiếp cận khác khi được gọi. Sửa khôi phục nhận nuôi nếu ghi kho lỗi, căn nút Pause trên điện thoại, tách tiếng mèo trong nhà và dùng lại bộ đệm rừ rừ. Đạt 15 ca unit và một luồng Chromium có lọc, giữ kết quả chẩn đoán ban đầu.

### v1.0.0 · First web release

[D163](DECISIONS.md#d163) · [Release notes and QA limits](releases/v1.0.0.md). Fixed the egg count and occupied slots when a quantity is missing. Build, typecheck, changed-file lint and five focused tests passed. Release Acceptance remains PARTIAL.

### 11.7G · Thư gửi Zuly theo ngôn ngữ game

[D162](DECISIONS.md#d162) · Giữ nguyên bản Việt và bổ sung mười bản dịch. [Ảnh và QA](evidence/11.7g/README.md) đạt một ca kiểm bảng dịch và bốn ca Chromium liên quan. Release PARTIAL.

### 11.7F · The Last Tram và hai nút trên màn hình chính

[D161](DECISIONS.md#d161) · Chỉ tải nhạc sau khi nhấn, giữ vùng chạm 44 px trên điện thoại ngang. [Clip có tiếng, ảnh và QA](evidence/11.7f/README.md). Tám ca Chromium liên quan đạt. Release PARTIAL.

### 11.7E · A little world for Zuly

[D160](DECISIONS.md#d160) · Hai ca Chromium targeted đạt cho chữ ký, thư và tương tác trên menu. [Bốn ảnh, clip và kết quả](evidence/11.7e/README.md). Release PARTIAL.

### 11.7D · 29/12/2026 · Hướng radio và nhạc

**Đủ điều kiện review trong phạm vi đã giao** · Radio quay về lối đi, góc Y −1,24 rad. Chốt 14 bài với [14 bìa riêng](evidence/11.7d/covers.md), không bổ sung `fma-006`. [Ảnh và QA hướng máy](evidence/11.7d/README.md) · [Lần nhập nhạc](evidence/11.7d/music.md) · [Nguồn và giấy phép](ASSET_MANIFEST.md).

[Nén 12 MP3 từ 320 xuống 192 kbps](evidence/11.7d/compression.md) giúp bản dựng giảm từ 105.498.070 xuống 68.715.397 byte. Đã kiểm giải mã, thời lượng, phát, tua và chuyển bài trên các tệp đã nén. Release PARTIAL.

Đã [bỏ viền focus trên các điều khiển trong game](evidence/11.7d/focus.md). Chỉ kiểm các luồng liên quan trên Chromium.

### D151 · 28/12/2026 · 11.6 Final Refinement

[Quyết định](DECISIONS.md#d151) · [QA](evidence/11.6/refinement/README.md) · [Ảnh](evidence/11.6/refinement/review.html)

QE4tsL tại 4c1cd6c · T3/P1 garden, 93 strategy, 693 unit, typecheck, lint và build qua. Trên 192 ca có 61 PASS, 3 FAIL, 96 DEFERRED_HARDWARE và 32 UNVERIFIED. REL-01 thời tiết PASS (59834 ms). Giữ PB-02, P08, PA-01 tại walk 12 giây, J03, PA02-01, REL-02 và Pending Hardware QA của D149. Cần kiểm các màn và câu động còn lại, font trên máy thật, trợ năng và P1. Development và Release PARTIAL.

### D150 · 28/12/2026 · 11.6

[Quyết định](DECISIONS.md#d150) · [QA](evidence/11.6/README.md). Delta P4MQdn tại e1799e2 · 93 strategy và 548 unit qua. Chromium có 60 PASS, 4 FAIL, 93 DEFERRED_HARDWARE, 0 UNVERIFIED. P1 garden chờ GPU. D149 giữ nguyên. Theo dõi REL-01. Chờ duyệt lời dịch, gameplay và thiết bị. Chưa Ready.

### D149 · 27/12/2026 · Final hotfix PR #31

[Đối chứng Auto và QA](evidence/11/hotfix/README.md) · [D149](DECISIONS.md#d149) · [Queue 129 ID](evidence/11/hotfix/hardware-cloud11.json)

- **Development Acceptance PARTIAL** · Đủ điều kiện gửi review cá nhân. Trạng thái Ready còn PR_PENDING_EXTERNAL. 833eced giảm dao động giả lập 60/50 từ 8 xuống 2 lần trong 180 giây, sửa tay giữ tài nguyên phòng cũ. 12A có gói mới, dùng hồ sơ thử sau khi sao lưu.
- **Release Acceptance PARTIAL** · D108 delta ddN8nc từ 688d6c3, T3/P3, 92 strategy, 686 unit và 61 Chromium qua. Ba walk FAIL, 91 DEFERRED_HARDWARE, 32 UNVERIFIED. Giữ J03 và phần cứng mở. Không đổi ngưỡng, chưa mở 12B.

### D148 · 27/12/2026 · 11 + 12A · PR #31

Bảy checkpoint 11.0A–11.5, 12A b39f0dc. [Báo cáo và lệnh](evidence/11/README.md) từ 688d6c3. Development/Release PARTIAL. test:changed veDSuB T3/P3 exit 1. Static, 92 strategy, 678 unit, typecheck, lint, build và 61 Chromium qua. PB-02, P08 và PA-01 FAIL tại walk, 91 hoãn phần cứng, 32 UNVERIFIED. [Mẫu tách khởi động](evidence/11/walk.json) có slowTicks, giữ FAIL. Chưa nghiệm thu P3. [Hồ sơ cá nhân](evidence/12A/README.md) đủ thử riêng có backup. Dừng trước Ready, merge, deploy và 12B.

Mỗi lần cập nhật ghi ngày, commit, AC, lệnh, kết quả, blocker, next task. Không đánh dấu DONE khi chưa có evidence.

<a id="d147"></a>

## D147 · 27/12/2026 · UI-05 Final QA

- **Development Acceptance · PARTIAL.** [PR #30](https://github.com/longnv99/slow-life-farm/pull/30) từ `1245b29`, base `57d690f`. [D147](DECISIONS.md#d147) và [D108, lệnh, ảnh, clip và số đo](evidence/10.5/final/README.md). Sáu ca U03 U04 I01 S03 PASS trong 26,090–36,042 s. Không đổi runtime, timeout hoặc assertion gốc. 90 kiểm bộ chọn, typecheck, lint và 673 unit qua. [Chromium](evidence/10.5/final/matrix.md) 2 PASS, 56 CACHED_PASS, 3 FAIL và 91 DEFERRED_HARDWARE. Hai lần trượt UI-04 trong lô đầu có đối chứng. Đủ để review, dừng tại PR.
- **Release Acceptance · PARTIAL.** PB-02, P08, PA-01 vẫn FAIL ở walk 12 s. Giữ [97 ca, 9 ưu tiên](evidence/10.5/final/hardware-access105.json), P2 inventory, J03, thiết bị và playtest ở [11](../phases/11-qa.md#access105). Chưa bắt đầu 11.

<a id="d146"></a>

## D146 · 27/12/2026 · UI-05 Final Hotfix

- **Development Acceptance · PARTIAL.** [PR #30](https://github.com/longnv99/slow-life-farm/pull/30), cùng nhánh và phiên `access105` từ `d94217e`. Sửa Tab và Shift+Tab mở nhầm Túi hoặc Nhật ký khi cảnh báo lưu. [Tái hiện, clip, J03 và lệnh](evidence/10.5/hotfix/README.md). D108 từ `57d690f`, 673 unit. Sau khi kiểm lại U03, [1 PASS, 51 CACHED_PASS, 4 FAIL, 91 DEFERRED_HARDWARE](evidence/10.5/hotfix/matrix.md). UI-04 cuộn qua khi kiểm lại, UI-05 U03 vẫn FAIL tại #30 sau 60 s.
- **Release Acceptance · PARTIAL.** [D146](DECISIONS.md#d146) giữ J03, ba lỗi cũ, P2 và kiểm phần cứng ở [11](../phases/11-qa.md#access105). [Queue 98 ca](evidence/10.5/hotfix/hardware-access105.json) do runner tạo gồm cả U03 đang mở ở PR. Dừng để chủ dự án xem lại, chưa merge, deploy hay mở bước tiếp.

<a id="d145"></a>

## D145 · 26/12/2026 · UI-05 và gate 10

- **Development Acceptance · PARTIAL.** [Quyết định sau merge #29](DECISIONS.md#d145). `phase/10.5-accessibility` từ `29e6056` theo D85. Focus, Esc/Back, gán phím, âm/rung, chữ 200% và số ô đã dùng trên HUD rộng. [Tự review, lệnh và chi phí](evidence/10.5/README.md). 673/673 unit, [50 PASS Chromium gồm ba ca UI-05, 3 FAIL walk, 91 hoãn](evidence/10.5/matrix.md). Nhóm toàn vẹn 13/13 PASS. [Gate 10](evidence/10.5/gate.md) còn mở.
- **Release Acceptance · PARTIAL.** [97 ca máy thật](evidence/10.5/hardware-access105.json) và P2 inventory riêng. Giữ PB-02, P08, PA-01, PA02-01 và [các nguồn cũ cho 11](../phases/11-qa.md#access105). Chưa có playtest và duyệt thiết bị. Chờ chủ dự án review, không merge, deploy hay mở 11.

<a id="d144"></a>

## D144 · 26/12/2026 · PR #29 · Khoảng chạm khi đảo tay

- **Development Acceptance · PARTIAL.** [Sửa thẻ chăm sóc từ dc05363](DECISIONS.md#d144), [ảnh](evidence/10.4/cards/review.html), [QA và lệnh](evidence/10.4/cards/qa.md). 597/597 unit, [47 PASS Chromium, 3 FAIL walk, 91 hoãn](evidence/10.4/cards/matrix.md). 360 tổ hợp, 10.800 điểm hit-test qua trên trình duyệt giả lập.
- **Release Acceptance · PARTIAL.** [97 ca, 9 ưu tiên](evidence/10.4/cards/hardware-mobile104.json) riêng với D143. Giữ [Phase 11](../phases/11-qa.md#mobile104), P2 porch, PA02-01 và UI04-01/02. Chờ duyệt, không mở 10.5.

<a id="d143"></a>

## D143 · 26/12/2026 · 10.4 · UI-04

- **Development Acceptance · PARTIAL.** Chủ dự án mở phần độc lập từ main `565c463` sau merge #28 theo D85 và [D143](DECISIONS.md#d143). Nhánh `phase/10.4-mobile-controls`. [Đa chạm, bố cục và responsive](evidence/10.4/README.md), [review](evidence/10.4/review.html). Sau sửa UI-01, 597/597 unit, [44 PASS Chromium](evidence/10.4/matrix.md), 3 FAIL đi bộ, 91 hoãn. Chờ duyệt 10.4.
- **Release Acceptance · PARTIAL.** [Kết quả, chi phí và lệnh](evidence/10.4/qa.md). Giữ PA02-01, lỗi đi bộ và [97 ca cần đối chứng hoặc máy thật](evidence/10.4/hardware-mobile104.json) ở [11](../phases/11-qa.md#mobile104), tách từng nguồn D140–143. Không đóng gate, chưa mở 10.5.

<a id="d142"></a>

## D142 · 26/12/2026 · 10.3 · Tinh chỉnh PR #28

- **Development Acceptance · PARTIAL.** Trên cùng nhánh `phase/10.3-gameplay-ui` từ `66befa5`, base `44a9291`. [Tự review và sửa UI-03](evidence/10.3/final/README.md) · [So ảnh và video](evidence/10.3/final/review.html). [D142](DECISIONS.md#d142) áp dụng quy trình trong AGENTS cho mọi phase. D108 delta qua 88 selector, 530 unit, 40 ca Chromium, gồm 7/7 UI-03 và 13/13 toàn vẹn. Không có PASS cũ chuyển thành FAIL.
- **Release Acceptance · PARTIAL.** PB-02, P08, PA-01 tiếp tục FAIL ở walk. 90 ca hoãn, P1 inventory và phần cứng còn mở tại 11. [Lệnh và chi phí](evidence/10.3/final/qa.md) · [Ma trận](evidence/10.3/final/matrix.md). Giữ D140, không tự đóng gate hoặc mở 10.4.

<a id="d141"></a>

## D141 · 26/12/2026 · 10.3 Gameplay UI

- **Development Acceptance · PARTIAL.** Chủ dự án duyệt tích hợp 10.2, mở riêng 10.3 theo D85. Từ `44a9291` sau #27, nhánh `phase/10.3-gameplay-ui`. [Luồng và ID](evidence/10.3/README.md), [ảnh và clip](evidence/10.3/review.html). Một đường giao dịch cho chuột, phím và chạm. Giữ nguyên domain và save v6. D qua 87 selector, 529 unit. Chromium 36 PASS, 3 FAIL tại walk và 90 hoãn. UI-04 HUD qua ở bản này.
- **Release Acceptance · PARTIAL.** [Lệnh và số đo D108](evidence/10.3/qa.md), [ma trận](evidence/10.3/matrix.md). Cần P1 inventory trên GPU, P13 thật, kiểm tay UI-03 và thiết bị đích. Giữ nguyên D140 cho Phase 11. Chưa mở 10.4.

<a id="d139"></a>

## D140 · 26/12/2026 · 10.2 tinh chỉnh PR #27

- **Development Acceptance · PARTIAL.** [Đối chiếu 11 ca](evidence/10.2/final/qa.md) từ f65cb83. 647 unit, 86 selector. Chromium 24 → 32 đạt (17 PASS và 15 CACHED_PASS), 11 → 4 FAIL, 90 hoãn. Bảy ca cũ đạt và thêm một ca desktop nhỏ. Integrity 13/13, P13 quyền và focus, Pause 1366 và UI-04 luống đạt. UI-04 HUD qua hai lượt rộng, FAIL khi đo nút Hiện giao diện trong delta cuối. [Ảnh và clip](evidence/10.2/final/review.html).
- **Release Acceptance · PARTIAL.** PB-02, P08, PA-01 FAIL tại walk 12 s. Đối chứng chưa kết luận. Giữ FAIL/PARTIAL cũ. Phase 11 dùng [queue D140](evidence/10.2/final/hardware-shell102.json), 97 ca gồm 10 ưu tiên, P1 inventory và kiểm tay máy thật. Không mở 10.3.

## D139 · 24/12/2026 · UI-02 PARTIAL

- **Development Acceptance · PARTIAL.** Từ `975ae53` sau #26, chủ dự án mở 10.2 theo D85. [Mở phiên, menu, HUD, trợ năng và hai thao tác P13](evidence/10.2/README.md). T2 Extended đạt 644/644 unit. Chromium đạt 24 ca, 11 FAIL hết giờ đã từng FAIL ở D137, 90 DEFERRED_HARDWARE. Queue riêng 104 ca, 17 ưu tiên và P1 inventory.
- **Release Acceptance · PARTIAL.** Bảo lưu FAIL, PARTIAL và hàng đợi trước đó. [Lệnh, đối chứng, phần chưa đạt](evidence/10.2/qa.md). Đối chiếu máy thật ở Phase 11. Dừng ở 10.2, chưa mở 10.3.

<a id="d128"></a>

## D128 · 21/12/2026 · VA-09 PARTIAL

- **Development Acceptance** · Giao riêng theo D85 sau D127 tại b9a6e01. [So ảnh và phát clip](evidence/09.9/review.html) từ A aca5bf1 và B b9a6e01 tới runtime C 7436568. [Hai P2](evidence/09.9/issues.md) sửa đáy khay H12–14 và âm gợn C08. Giữ V99-03 để xem trên màn hình nhỏ.
- **Bằng chứng** · [V1–V6](evidence/09.9/visual-matrix.md) đủ 54 góc × mức × thời tiết, thêm 18 D91 và 18 đêm mưa. [PNG và số đo](evidence/09.9/measurements.json) · [Clip và trace](evidence/09.9/clips/index.json) · [Chi phí](evidence/09.9/performance.md) · [Manifest](evidence/09.9/asset-audit.md).
- **D128** · T3/P2. 558 unit PASS. [124 ID](evidence/09.9/browser-ids.md) · 2 PASS, 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED. [Queue C](evidence/09.9/hardware.json) riêng 122 ID, 33 ưu tiên.
- **Release Acceptance** · [Hồi quy](evidence/09.9/tests.md) và [bảng từng AC](evidence/09.9/acceptance.md) giữ quyền duyệt hình 09.4, 09.9, phần UX và máy thật. D125–127 không đổi. Không mở 10.

<a id="d125"></a>

## D126 · 21/12/2026 · VA-08C PARTIAL

- [Runtime 5e9a0da](evidence/09.8C/refinement/README.md) và test 936cc5e trên nhánh PR #14. Điều chỉnh điểm nhìn, tiếp xúc chăn và giao quyền. [30 lượt production](evidence/09.8C/refinement/performance.md) cho thấy HUD nhanh hơn trên cả bốn đường, vẫn trượt mốc warm, Skip và OFF. Chờ chủ dự án duyệt.
- [Kiểm D108](evidence/09.8C/refinement/tests.md) có 506/506 unit, Chromium 6 PASS, 19 FAIL, 83 DEFERRED_HARDWARE. Giữ [102 ID](evidence/09.8C/refinement/hardware.json) và các queue cũ. Chưa nghiệm thu phát hành.

## D124–125 · 20/12/2026 · VA-08C PARTIAL

- [D124](DECISIONS.md#d124) · Chủ dự án duyệt HEAD 77cf3e0 của PR #13, runtime 663f273, merge tại 1256eb4 rồi giao riêng 09.8C. Giữ VA-08/08A/08B PARTIAL và mọi hàng đợi Phase 11.
- [D125](DECISIONS.md#d125) · [Bàn giao H17 và H06](evidence/09.8C/README.md), [clip](evidence/09.8C/review.html), [snapshot](evidence/09.8C/snapshots.json), [chi phí](evidence/09.8C/performance.md). Runtime 7e9d76d, giữ P07 và world v6. Các nhánh kết thúc trùng pose và farm trước tick đầu.
- [D108](evidence/09.8C/tests.md) · 81 kiểm thử công cụ, typecheck, lint, build và 503 unit đạt trên delta. Chromium 11 PASS, 0 CACHED_PASS, 14 FAIL, 0 BLOCKED_ENVIRONMENT, 83 DEFERRED_HARDWARE, 0 UNVERIFIED. [Máy thật](evidence/09.8C/hardware.json) · 97 ID, 20 ưu tiên, P2 cabin. Dừng chờ chủ dự án duyệt cuối, chưa thực hiện 09.9.

<a id="d123"></a>

## D123 · 20/12/2026 · 09.8B Refinement PARTIAL

- [PR #13](https://github.com/longnv99/slow-life-farm/pull/13) · [Ảnh](evidence/09.8B/refinement/review.html) · [Kiểm thử và chi phí](evidence/09.8B/refinement/README.md). Runtime `663f273` trên `72a8f0b`. Mặt tiền, hiên, lối đá, ánh hắt H04/H08 và giao điểm mưa tại bậc. Giữ D120, D122 và mọi FAIL cũ. Quyết định sau mốc này ở [D124](DECISIONS.md#d124).
- D108 T2 Extended, 81 kiểm thử công cụ, typecheck, lint và build đạt. 516 ca unit mới đạt và 13 ca tái dùng. Chromium có 11 PASS, 0 CACHED_PASS, 11 FAIL, 33 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED. 11/11 lỗi trùng ID và dòng lỗi đầu với bản B gốc. Giữ FAIL và 83 ID cần máy thật, chưa đủ điều kiện phát hành.

<a id="d120"></a>

## D121–122 · 20/12/2026 · VA-08B PARTIAL

- [D121](DECISIONS.md#d121) · Chủ dự án duyệt mỹ thuật Refinement sau PR #12 tại `c17eec9`, giao riêng 09.8B. [Bản dựng](evidence/09.8B/review.html) tại `ba6ddd1`, test tại `6076f51`. Chờ duyệt ngoại thất. VA-08 và VA-08A vẫn PARTIAL.
- [T2 Extended](evidence/09.8B/README.md) · 526/526 unit, Chromium 10 PASS, 1 CACHED_PASS, 11 FAIL, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE, 0 UNVERIFIED. [D122](DECISIONS.md#d122) chuyển kiểm máy thật và P2 porch tới 11, giữ nguyên [vấn đề](KNOWN_ISSUES.md#va08b). Dừng trước C. Các mục dưới là lịch sử.

## D120 · 20/12/2026 · VA-08A Refinement PARTIAL

- [PR #12](https://github.com/longnv99/slow-life-farm/pull/12) · `7c11db4` → `9de7c60`. Bỏ tranh hoa và khung trên lò theo yêu cầu. Trục kính, H05 từng ghế, H06 và viền chăn, lối ra, đèn, lò. [Sơ đồ mới](evidence/09.8A/refinement/LAYOUT.md) · [D91](evidence/09.8A/refinement/review.html) · [Buffer phòng giảm 26,4%](evidence/09.8A/refinement/README.md).
- [Kiểm thử](evidence/09.8A/refinement/TESTS.md) · `cabinrefine`, test:targeted, test:plan, test:changed, test:delta, test:report. T2 Extended/P2, 81 ca chiến lược đạt, 521/521 unit (lượt đầu 508 mới và 13 dùng lại, bản bỏ tranh 55 mới và 466 dùng lại). Trên 94 ID Chromium có 11 PASS, 11 FAIL, 34 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED, 0 CACHED_PASS. Hai đường đi theo tick qua cả ba ghế và giường, chưa chứng nhận thời gian thực. D exit 1. E T0/P0 kiểm tĩnh đạt, exit 2 do D còn mở. Không đo P2 trên SwiftShader.
- [D120](DECISIONS.md#d120) · Development Acceptance giới hạn ở nội thất, chờ chủ dự án duyệt. Release Acceptance còn thiếu. [Kiểm thiết bị ở 11](../phases/11-qa.md#va08a) giữ riêng 96 ID D119 và 84 ID D120. [VA08A-01–03](KNOWN_ISSUES.md#va08a) còn mở. Dừng trước B/C.

<a id="d119"></a>

## D119 · 20/12/2026 · VA-08A PARTIAL

- Từ `9807d7a` sau PR #11 đến `dc705ed` và `7427c36` trên `phase/09.8a-interior-overhaul`. Quyền D85 riêng cho 09.8A. [Mặt bằng](evidence/09.8A/LAYOUT.md), góc ngủ, mẫu cửa sổ, nội thất và tương tác dùng chung proxy. H06 chủ động, không thêm H17.
- [Ảnh D91](evidence/09.8A/review.html) có ba cặp khớp góc, hai hướng qua kính, H05/H06, Low, bếp, lò và đêm. [Clip tay và chuyển mắt](evidence/09.8A/contact.webm), [hash](evidence/09.8A/SHA256SUMS), [chi phí](evidence/09.8A/README.md).
- [Nhật ký lệnh](evidence/09.8A/TESTS.md) · `cabin098a`, `test:targeted` → `test:changed` → `test:delta` → `--resume`, T2 Extended/P2. Chiến lược 81/81, unit 513/513, lint/typecheck/build đạt. Chromium 11 PASS, 11 FAIL, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE, 0 UNVERIFIED. Giữ cả lỗi review chuột và touch. [Tệp bù](evidence/09.8A/hardware.json) cần GPU thật và kiểm tay.
- Development Acceptance chỉ thực hiện A. Release Acceptance chưa đạt. Chờ chủ dự án duyệt mỹ thuật, chưa sang B/C. VA-08 theo D117 vẫn PARTIAL, không chạy lại backlog cũ.

<a id="d118"></a>

## D118 · 20/12/2026 · Kế hoạch cabin, mở phiên và Mouse Look

- **Base** · [PR #8](https://github.com/longnv99/slow-life-farm/pull/8) đã merge tại `ec82cf8`. Base gate 09 vẫn là `aca5bf1`. [D117](#d117) giữ VA-08 PARTIAL, [hai queue riêng tại 11](../phases/11-qa.md#va08) và mọi issue trước.
- **Đã lập kế hoạch** · [D118](DECISIONS.md#d118), [ước lượng và dependency](ROADMAP.md), [source và mặt bằng](TECHNICAL.md#cabin), P13 và H17 trong [ma trận](INTERACTION_MATRIX.md). [Hai PNG gốc](art-references/lakeside-cozy-cabin/README.md) chỉ là concept. VA-08A, VA-08B, VA-08C, UI-01A và phần tích hợp UI-02 UNVERIFIED.
- **Phạm vi kiểm** · `npm run test:plan` và `npm run test:changed` với `--session cabinplan118 --base ec82cf8 --workers 1 --perf P0`, sau đó `npm run test:report -- --session cabinplan118`. T0/P0 PASS tĩnh (0,18 s ở lượt D, 0 browser, 0 phép đo). Đã kiểm 28 dòng bước 09–11, 118 cặp ID, đường dẫn và anchor mới, SHA-256 hai PNG so với ZIP và diff chỉ tài liệu. Không có số đo hoặc minh chứng game mới.
- **Điểm dừng** · PR tài liệu. Chưa triển khai hay duyệt bản dựng mới. Chờ giao riêng 09.8A theo D85, không merge, deploy hoặc tự mở bước sau.

<a id="d117"></a>

## 09.8 · D117 · 20/12/2026 · VA-08 PARTIAL

Chủ dự án duyệt mỹ thuật và cho phép merge [PR #8](https://github.com/longnv99/slow-life-farm/pull/8) tại `c0ffdac` theo [D117](DECISIONS.md#d117). [Phase 11](../phases/11-qa.md#va08) tiếp nhận phần cứng và kiểm tay. Giữ 17 FAIL của D115, 106 DEFERRED_HARDWARE của D116 và các checkpoint cũ. Chỉ cập nhật tài liệu, kiểm tra liên kết, mã VA-08 và phạm vi thay đổi. Chưa nghiệm thu phát hành.

<a id="d116"></a>

## 09.8 · D116 · 20/12/2026 · Ổn định PR #8 · PARTIAL

[Phiên stabilize098](evidence/09.8/stabilization/TESTS.md) · `d039910` → `af5972e`. Ba ID đổi trạng thái cùng FAIL trên cả hai checkout khi đối chứng. Tách khởi tạo hiệu ứng khỏi gương và chỉ cấp phát theo hình sử dụng. Không thấy nhân cá, tràn màn hình hoặc trôi sau resume trong replay cô lập sau sửa.

`test:targeted` 2 + 12 unit đạt. `test:changed` cho diff sửa đạt 309 unit, 80 strategy, lint và typecheck. Build qua tại C. D exit 2, 106 DEFERRED_HARDWARE, P2 porch / iris098s chờ Iris Xe. Giữ mọi lỗi D115. Chưa khuyến nghị merge trước khi đối chiếu ba ca trên máy thật. [D116](DECISIONS.md) giới hạn công việc tới cập nhật PR, chờ chủ dự án duyệt mỹ thuật, chưa nghiệm thu phát hành.

<a id="d115"></a>

## 09.8 · D115 · 20/12/2026 · VA-08 PARTIAL

**Implementation** · Từ main `baaa426` sau [PR #7](https://github.com/longnv99/slow-life-farm/pull/7) đến code `7b60f43`. Vệt mưa, tia bắn, gợn hồ, kính, gỗ, đá và đất ướt, lá, bụi và côn trùng. [Bốn cặp và clip](evidence/09.8/review.html). [Bộ đếm](evidence/09.8/README.md) giữ pass và draw trong bốn cặp, thêm tối đa một draw khi có hạt môi trường.

**Kiểm thử** · [D108 dalat098](evidence/09.8/TESTS.md), một worker. D đạt 423 unit. Chromium 6 PASS, 17 FAIL, 83 DEFERRED_HARDWARE. [Queue 09.8](evidence/09.8/hardware.json) 100 ID, 23 ưu tiên. SAVE-01 pending và 667×375 từ PASS sang timeout, PA-01 keyboard từ bị chặn sang FAIL. C ghi nhận lượt lọc sai, sau đó 12/12 unit qua. Đã xem V1–V6. Low 10 chu kỳ không tăng tài nguyên WebGL sau khi tải batch hạt. Cần đo heap dài hạn và P2 porch trên máy thật.

**Development Acceptance** · [D115](DECISIONS.md) theo D85 chỉ cho phép phần hình ảnh độc lập tới PR vào main. **Art Approval** · Chủ dự án đã duyệt 09.7 và 09.7A, chờ duyệt 09.8. **Release Acceptance** · Chưa đạt. Giữ mọi issue, FAIL, UNVERIFIED, checkpoint và queue trước, kể cả VA-07 PARTIAL. Dừng tại PR, không merge, deploy hay mở 09.9.

<a id="d114"></a>

## 09.7A · D114 · 20/12/2026 · VA-07 PARTIAL

**Implementation** · Trên [PR #7](https://github.com/longnv99/slow-life-farm/pull/7), nhánh phase-09.7-lighting, baseline xác nhận `80f0ba0` → code `89d5dff`. [Mây, trăng, hồ, chân trời và nội thất](evidence/09.7A/review.html). Giữ lối đi và gameplay. Bỏ tia giả. [Chi phí](evidence/09.7A/README.md) giảm 6 draw ở V1/V4, 3 ở V6 khi làm mới. Đổi nhanh sang đêm tăng yêu cầu bóng. Chênh heap thô cũ không lặp sau GC, cần phiên dài.

**Kiểm thử** · [Lệnh, kết quả, thời gian và đối chứng](evidence/09.7A/TESTS.md) D108 một worker `dalat097a`. C đạt 7 VA-07, ENV-06 còn FAIL tại HUD. D `run-OU0Iu9` T2 Extended, P2 porch hoãn, 79 strategy, typecheck, lint và 415 unit qua, tái dùng build. Chromium 8 PASS, 14 FAIL, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE. [Hàng đợi 09.7A](evidence/09.7A/hardware.json) 98 ID, 20 ưu tiên. Không chạy lại queue cũ.

**Development Acceptance** · [D114](DECISIONS.md) theo D85 chỉ đến cập nhật PR #7. **Art Approval** · Chờ chủ dự án duyệt cả 09.7 và 09.7A, giữ duyệt 09.6 và 09.6A ở `68b5b8c`. **Release Acceptance** · Chưa đạt. Giữ VA-06/07 PARTIAL, các gate, issue, FAIL và nghĩa vụ phần cứng cũ. Dừng chờ duyệt và máy thật. Không mở 09.8.

<a id="d113"></a>

## 09.7 · D113 · 20/12/2026 · VA-07 PARTIAL

**Implementation** · Main `32a36af` → `e254f04` trên phase-09.7-lighting. [Trời và sương, đèn, PCF, bóng tiếp xúc và chi phí](evidence/09.7/README.md). Không đổi đồng hồ, gameplay, save, input, logic thời tiết hay model đã duyệt.

**Kiểm thử** · [D108 dalat097](evidence/09.7/TESTS.md) một worker. T2 Extended, P2 porch hoãn. run-1cd87P qua static, 78 strategy, typecheck, lint, 401 unit, dùng lại build. Chromium 8 PASS, 14 FAIL, 42 BLOCKED_ENVIRONMENT sau đối chứng, 42 DEFERRED_HARDWARE. [Queue](evidence/09.7/hardware.json) 98 ID, 20 ưu tiên. ENV-06 targeted FAIL khi chờ HUD đèn. [Chẩn đoán](evidence/09.7/journey.json) chuyển mưa đêm, manual và Auto, vào/ra nhà và kho không thay PASS.

**Development Acceptance** · [D113](DECISIONS.md) cho riêng phần độc lập 09.7 theo D85, dừng ở PR. **Art Approval** · Chủ dự án duyệt 09.6 và 09.6A tại `68b5b8c` đã nhập qua PR #6. [V1, V4, V6 và bốn buổi](evidence/09.7/review.html) 09.7 chờ duyệt. **Release Acceptance** · Chưa đạt. Giữ VA-06, VA-07 PARTIAL, mọi nghĩa vụ và lỗi cũ. Xét lại trên máy thật. Không merge, deploy hoặc mở 09.8.

<a id="d112"></a>

## 09.6A · D112 · 20/12/2026 · VA-06 PARTIAL

**Implementation** · [Bản tinh chỉnh](evidence/09.6A/README.md) của [PR #6](https://github.com/longnv99/slow-life-farm/pull/6) từ `a8da2c1` tới `f6dd1aa`. Khóa vị trí và hướng chân trụ, chỉnh cổ, ngực vịt, tầm với, vân lông, phản ứng tay và tần suất pose sau lưng. Không sửa gameplay.

**Kiểm thử** · [D108 dalat096a](evidence/09.6A/TESTS.md), T2 Standard, P2 meadow hoãn. run-nKCKA0 dừng ở TS6133, run-yBWh7i đạt strategy 78, typecheck, lint, build, 222 unit mới và 154 dùng lại. Chromium 3 PASS, 19 FAIL, 70 DEFERRED_HARDWARE. [Hàng đợi](evidence/09.6A/hardware.json) 89 ID, 25 ưu tiên. [Đối chiếu 20 FAIL cũ](evidence/09.6A/INVESTIGATION.md).

**Development Acceptance** · [D112](DECISIONS.md) cho phép cập nhật PR #6 rồi dừng. **Art Approval** · [Ảnh và clip](evidence/09.6A/review.html) 09.6 và 09.6A chờ chủ dự án, 09.5 và 09.5A đã duyệt. **Release Acceptance** · Chưa đạt. VA-05, VA-06 và nghĩa vụ cũ giữ nguyên. Không mở 09.7.

<a id="d111"></a>

## 09.6 · D111 · 20/12/2026 · VA-06 PARTIAL

[D111](DECISIONS.md) · Chủ dự án duyệt mỹ thuật 09.5 và 09.5A tại PR #5, merge `d74400f`. Mở riêng hình ảnh và hoạt ảnh 09.6. Giữ VA-05 PARTIAL. Các điểm dừng bên dưới là lịch sử.

**Implementation** · [Năm loài](evidence/09.6/README.md) từ `d74400f` đến `99c4261`. Gà và bò làm mẫu trước khi nhân rộng. Giữ Agent, nhịp farm và giao dịch. Có kiểm thử mới cho chân trụ, đỉnh lưới, tiếp xúc máng, culling và lông sau thu. [So V3 và xem clip](evidence/09.6/review.html).

**Kiểm thử** · [D108 dalat096](evidence/09.6/TESTS.md) T2 Extended / P2 meadow. test:changed run-Iua9J7 408 unit đạt, 19 Chromium FAIL. test:delta run-w8eR67 đạt strategy 78, typecheck, lint, 68 unit mới, dùng lại 20 tệp, build Lake-DtRFsHXp.js. Chromium 3 PASS, 20 FAIL, 0 BLOCKED_ENVIRONMENT, 83 DEFERRED_HARDWARE, 0 UNVERIFIED, 0 CACHED_PASS. [Queue](evidence/09.6/hardware.json) 103 ID, 26 ưu tiên. Còn VA06-01–03, P2, input, thiết bị, stress, soak và playtest. Giữ các issue, FAIL, UNVERIFIED và queue trước theo nguồn.

**Development Acceptance** · D111 có điều kiện đến PR vào main. **Art Approval** · 09.5 và 09.5A đã duyệt, 09.6 chờ chủ dự án. **Release Acceptance** · Chưa đạt. Không merge, deploy hoặc mở 09.7.

<a id="d110"></a>

## 09.5A · D110 · 20/12/2026 · VA-05 PARTIAL

**Implementation** · PR #5 từ `5367d0e`, hai commit `2490bb1` và `2da1865`. [So ảnh, clip](evidence/09.5A/review.html) · [Bằng chứng, lệnh và chi phí](evidence/09.5A/README.md). Đã chỉnh cây, luống và giỏ. Chi phí draw và tam giác V2/V5 giữ nguyên. D108 chạy probe riêng, khóa input ổn định. T2 Extended một worker, 77 kiểm tra chiến lược và 395 unit đạt. Chromium 22 ca thực thi, 11 PASS mới gồm cả 10 ID từng UNVERIFIED, 11 FAIL. Còn 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE. [96 ID và P2 vườn](evidence/09.5A/hardware.json) cần máy thật.

**Development Acceptance** · [D110](DECISIONS.md) theo D85 cho phép tới cập nhật PR #5. Không đổi các kết quả cũ. **Art Approval** · Chủ dự án chưa duyệt. **Release Acceptance** · Chưa đạt. Xét lại sau đối chứng lỗi, GPU thật, thiết bị và playtest. Không merge, deploy hoặc mở 09.6.

<a id="d109"></a>

## 09.5 · D109 · 20/12/2026 · VA-05 PARTIAL

**Implementation** · Nhánh `phase/09.5-farming-visuals` từ main `3ab06c7`. [Hồ sơ](evidence/09.5/README.md), [kết quả D108](evidence/09.5/TESTS.md), [so hình](evidence/09.5/review.html). Đã triển khai 32 tổ hợp, tái sinh, độ ẩm, tiếp xúc và phản hồi dụng cụ, giữ quy tắc game và save. Session `dalat095`, một worker, T2 Extended, P2 vườn chưa đo trên GPU thật.

**Development Acceptance** · [D109](DECISIONS.md) cho phép phần độc lập theo D85. Dừng ở PR. Giữ tất cả gate, lỗi và hàng đợi cũ. **Art Approval** · 09.4 và 09.5 chờ chủ dự án. **Release Acceptance** · Chưa đạt. Cần đối chứng lỗi Chromium, kiểm trên Iris Xe, thiết bị thật, playtest và duyệt hình trước khi xét nghiệm thu. Không mở 09.6.

<a id="d108"></a>

## D108 · 20/12/2026 · Hạ tầng kiểm thử toàn dự án

**Bổ sung sau review · PARTIAL** · [Đối chứng theo project](evidence/testing/gpu-projects/README.md) từ `d0b5a4f` đến `3bfac01`. Chrome, Edge và cả hai cùng lúc đã được phân bổ đúng trong mô phỏng, không cần Chromium cho P0. Xác nhận hàng đợi và resume với hai kênh bị thiếu trên Cloud. Kiểm tĩnh, 73/73 chiến lược, 65/65 unit, một ca WebGL2 đạt. D T2 Standard/P0 trên SwiftShader chạy 6 ca, 1 PASS, 5 FAIL trong 310,971 s. V6 trượt ở lần chờ thế giới đầu tiên, cả khi chạy riêng. [14 ID còn lại](evidence/testing/gpu-projects/remaining.json) gồm 13 mục cũ và v6. Không có snapshot nghiệm thu mới. Windows, GPU thật và P1–P3 UNVERIFIED. Hồ sơ đợt đầu ở dưới.

**Phạm vi** · Nhánh `infra/hybrid-testing-strategy` từ main `ac9c65e`. [Chiến lược](TEST_STRATEGY.md) · [Bằng chứng, mô phỏng và lệnh](evidence/testing/hybrid.md) · [Đối chứng tick](evidence/testing/hybrid-control.json). CLI tự nhận diện host và WebGL, phân bổ Cloud và Local, kiểm cache và nhóm lỗi, lưu checkpoint và xuất hàng đợi Windows. Không thay đổi game hoặc đồ họa.

**Đã thử** · Session `hybrid108`. T2 Standard/P0 tại `85cad37`, 60/60 chiến lược, 65/65 unit, static, typecheck, lint và build đạt. Trong 15 ca bắt buộc chạy 7 ca trên SwiftShader. Lượt D 393,932 s, 2 PASS và 5 FAIL. Dùng log này và một lượt đối chứng W trên cùng build để kiểm sửa `f1e83fe`. Giữ hai kết quả đạt và năm lỗi, còn 6 BLOCKED_ENVIRONMENT và 2 DEFERRED_HARDWARE. Runner mới qua 61/61 chiến lược, typecheck và lint. Discovery giữ đủ ID. Mô phỏng D107 giảm từ 106 xuống tối đa 23 ca trên Cloud, giữ đủ 106 nghĩa vụ.

**Development Acceptance** · Đã triển khai và kiểm chứng đường chạy Cloud trong phạm vi trên. Chưa có snapshot D trọn vẹn. [Bù 13 ca](evidence/testing/hybrid-hardware.json) trên laptop, kiểm riêng Windows, GPU thật và luồng phục hồi. Giữ FAIL, kiểm ưu tiên dữ liệu. **Release Acceptance** · Không đổi các gate. Giữ VA-04 PARTIAL và quyền duyệt mỹ thuật của chủ dự án. Không mở phase mới.

<a id="d107"></a>

## 09.4 · D107 · 20/12/2026 · Điều tra hồi quy · VA-04 PARTIAL

**Phạm vi** · [PR #3](https://github.com/longnv99/slow-life-farm/pull/3), main `845d25f`, trước điều tra `051c296`, session `stable094`, một worker. [Hồ sơ đối chứng](evidence/09.4/stabilization/README.md). Giữ [kết quả ban đầu](evidence/09.4/TESTS.md) và D106. Cùng 5 ca có 0 PASS khi vẽ đủ và 5 qua trong phép cô lập không có hình học trên mỗi bản. Điều này khoanh vùng ảnh hưởng của dựng hình phần mềm trong mẫu đã thử. Chưa loại trừ lỗi mới ở ca khác.

**Kết quả tại `cf4b7c7`** · Mẫu 5 ca sau sửa đạt 1/5. Tính thêm FISH-05, 2 PASS và 4 FAIL với cảnh đầy đủ. SAVE-01 v6 và FISH-05 qua. V5 kiểm đúng dữ liệu, trượt click mở túi. P08 và PB-02 chuột trượt walk. Loading trượt chờ footer. 27 ca đi hết ở các lượt cô lập trên PR, chỉ phục vụ chẩn đoán. Static, typecheck, lint, build, 48 selector, 375 unit đạt. T2 Extended, discovery đủ 106 ID. Chưa chạy lại toàn bộ hoặc đo P2 trên Cloud.

**Development Acceptance** · Giới hạn trong [D107](DECISIONS.md). Đã đồng bộ lúc khôi phục, kiểm SAVE-01 từ một trang cùng origin và thêm unit P08 theo tick khi khung dài. Không đổi game hay dữ liệu. Giữ VA04-01 OPEN, các lỗi cũ và điểm dừng tại PR.

**Release Acceptance** · Chưa đạt. Cần Chromium vẽ đủ trên GPU thật, P2 ở bến với baseline phù hợp, thiết bị thật và quyết định mỹ thuật của chủ dự án. Giữ hình D105 và [hồ sơ D106](evidence/09.4/review.html), không mở 09.5.

<a id="d106"></a>

## 09.4 · D106 · 20/12/2026 · VA-04 PARTIAL

**Implementation Complete · A–H.** Base `845d25f` sau D105, mã nguồn `97544b6`, production Lake-0qLaCNEW. [Mẫu V4, chi phí và lệnh kiểm](evidence/09.4/README.md). Mặt hồ theo dốc bờ, khúc xạ nền sỏi, gương theo ma trận đã vẽ, gió và mưa. Cần và máy câu mới trên rig D105, dây qua khoen, phao và giọt theo mốc câu. Bỏ gợi ý trước Bite. Giữ luật chơi, đầu vào và lưu trữ.

**Development Acceptance · Có điều kiện và dừng tại đây.** Chủ dự án giao riêng 09.4 theo [D106](DECISIONS.md). Trước ghép, 94 unit về tay, câu, save và tick qua, P08 trên main trượt ở walk 12 s. Tách kiểm bằng replay qua input. Phiên `water094-cloud`, plan T2 Extended/P2 dock, một worker. Kiểm tĩnh, typecheck, lint, 48 selector, 374 unit trong 22 file và build đạt. [Chromium 8/106 đạt, 98 trượt, gồm 35 ca walk ở support.ts:84 và 10 ca chờ mở ở support.ts:59](evidence/09.4/TESTS.md). P08, G02, G06 và G05 chuột/chạm trên bản mới hết hạn ở walk. Giữ [VA04-01/02](KNOWN_ISSUES.md). Không dùng C thay D.

**Art Approval** · D105 duyệt riêng hình tay. [Ba cặp so và hai clip](evidence/09.4/review.html) của 09.4 chờ chủ dự án xét. **Release Acceptance** · Chưa đạt. Không thay gate D103–105, E08-01, PA02-01 hoặc các FAIL, PARTIAL, UNVERIFIED cũ. QA đối chứng P2 bến và hồi quy trên máy thật. Xét lại VA-03A và VA-04 tại 09.9, kiểm thiết bị và soak ở 11 hoặc trước phát hành. Cần quyết định riêng trước 09.5.

<a id="d105"></a>

## 09.3A · D105 · 20/12/2026 · Art Approval: APPROVED

Chủ dự án duyệt [bản C1–C6](evidence/09.3A/polish/README.md) tại `d9474ca`, tích hợp trên `main` tại `dfc7562`. Dùng [review](evidence/09.3A/review.html) làm chuẩn cho các phase sau. Giữ nguyên hồ sơ lịch sử D103–D104.

**Development Acceptance · Đề xuất có điều kiện, chưa mở 09.4.** Đã chọn nhánh rig chung 09.3A. VA-03 và VA-03A còn PARTIAL nên cần [quyết định riêng theo D85](DECISIONS.md). Sau khi kiểm phần giao nhau dưới đây, chủ dự án có thể giao riêng mẫu nước V4, giữ rig, điểm nắm, input, logic câu, save và thưởng. Dừng xét lại sau mẫu, trước khi ghép cần và guồng. Chặn phần phụ thuộc ngay nếu tái hiện hồi quy, mất điều khiển, kẹt luồng, sai thưởng, mất dữ liệu, crash hoặc vượt trần bắt buộc. Không mở 09.3B.

| Mốc | Việc còn cần kiểm khi được giao |
|---|---|
| Trước khi xét mẫu nước · nhóm phát triển trên Cloud | Đối chiếu bản duyệt với `1d50c88` nếu có sai khác. Ưu tiên đi tới bến, chuyển slot 6, PB-05B, nắm và quay guồng, dây và phao 3/25 m, quăng, giật, kéo, hủy, Failed, Pause/Resume và reload pending. Kiểm FISH-01–05, thưởng đúng một lần, SAVE-01 và farm clock. Xác định lỗi đường đi, touch hoặc tick có chặn tuyến này không. |
| Khi tiếp tục D của 09.3A · nhóm phát triển | Lập lại plan T2 Extended từ `1d50c88`, một worker, chỉ dùng lại PASS đúng khóa. D104 qua 47 selector, 420 unit và 2/106 Chromium trước khi ngắt. 104 ca thiếu kết quả cuối, gồm 21/22 [ca từng trượt](evidence/09.3A/TESTS.md). Ưu tiên đi bộ, trang trí, công tắc, Ô đất 06, vuốt ve và nước, trời đêm, âm thanh touch bị ngắt. So điểm dừng, HUD, tick và input trên hai build, giữ timeout. Sáu ca chẩn đoán trước sửa không bù kết quả sau sửa. Không buộc chạy lại cả 104 ca chỉ để xét mẫu độc lập. |
| Khi tích hợp [VA-04](../phases/09.4-water.md) nếu được giao | Kiểm C01–C14 với Assist và steady, V4 ngày/đêm/mưa, E08-01 khi gương hiện lại, gợn đúng điểm rơi, dây/phao liên tục 3/25 m và đổi trời sau bite không đổi kết quả. Kiểm lại FISH-01–05 và tiếp xúc hai tay theo tác động. |
| Trước khi đóng [VA-03A](../phases/09.3A-hands.md), đối chiếu đủ ở 09.9 | Hoàn tất hồi quy bắt buộc, kiểm sáu slot, một/hai tay, góc xiên, che khuất, hủy và chuyển tư thế, không trùng dụng cụ, mất lệnh hay thưởng sớm. So snapshot khi tắt clip và đồng bộ hình/âm chạm trong một khung ở tốc độ ổn định. |

**Release Acceptance · Chưa đạt.** VA-03A PARTIAL. Giữ VA03A-01/02/03 OPEN, D103 FAIL, D104 bị ngắt, PA02-01 FAIL, VA03-01/02 và mọi [issue, FAIL, UNVERIFIED](KNOWN_ISSUES.md) trước đó. Playtest độc lập còn thiếu, cần người chơi đánh giá riêng.

**Nghiệm thu máy thật** · Nhóm QA đối chứng P2 sau sửa trên Iris Xe Medium với mốc trước sửa cùng điều kiện ở nhà, vườn, bến (3 × 60 s mỗi tuyến). Tách khựng mở cửa và làm đất lần đầu khỏi lần lặp. Kiểm frame time CPU/GPU, độ trễ input và âm hình trên thiết bị. Máy High đích, Android thật và iOS thật còn UNVERIFIED, cần kiểm thao tác, nhiệt, RAM/VRAM, stress và soak theo nền tảng. Ghi build và kết quả từng máy theo [QA](QUALITY_ASSURANCE.md). Chỉ hoãn phần phụ thuộc máy chưa tiếp cận tới 11 hoặc trước release. Không dùng SwiftShader hoặc giả lập để đóng gate.

**Kiểm hồ sơ** · Base `dfc7562`, phiên `art093a-d105`, `npm run test:plan -- --session art093a-d105 --base dfc7562 --workers 1` rồi `test:changed` cùng cờ, T0/P0. Không kiểm lại runtime.

## 09.3A · D104 · 20/12/2026 · PARTIAL

Đã triển khai C1–C6 trên 1d50c88. [Hồ sơ mới](evidence/09.3A/polish/README.md) · [Review](evidence/09.3A/review.html). Chủ dự án dừng kiểm thử sau 420/420 unit và 2/106 Chromium. Còn 104 ca, P2 sau sửa và duyệt mỹ thuật. Chưa đạt Release Acceptance. Dừng tại 09.3A.

## 20/12/2026 · Tích hợp quy trình Cloud

- Phạm vi tài liệu và xác minh môi trường tại `1d50c88`, khớp `origin/main` tại thời điểm kiểm tra. [Hướng dẫn](CLOUD_DEVELOPMENT.md) áp dụng xuyên phase. Không đổi gameplay, AC, selector hay gate. Máy có Node 24.22.3, npm 11.19.1, Playwright 1.66.0, Chromium hệ thống 156.0.8078.79 và FFmpeg 7.1.5. Dùng lại dependency, không cài mới.
- Phiên `cloud-flow-1d50c88`, `npm run test:targeted` T1/P0, một worker, ca WebGL2 1366×768 trong scene.spec.ts. Lần đầu Playwright qua nhưng runner FAIL khi Vite tạo cache làm đổi mtime node_modules. Lượt sau FAIL trước khi chạy ca do khóa preview của PID zombie. Sau kiểm tra PID, cổng và cách ly khóa cũ, `run-fFCuks` exit 0, 1/1 chạy mới, 68,02 s tổng, không đo hiệu năng. [Ảnh production](evidence/cloud/webgl2-1366x768.webp) · Lake-ClehdcYQ · ANGLE Vulkan SwiftShader.
- Open-Meteo trả 403 qua proxy, chưa có tên miền trong quyền mạng hiệu lực. Kiểm lại dự báo Đà Lạt khi cấu hình áp dụng. Giữ mọi checkpoint D103, lỗi và quyết định duyệt đang mở. Phần cứng chưa kiểm vẫn UNVERIFIED.

## 09.3A · D103 · 19–20/12/2026 · Bàn tay và dụng cụ

- **Development Acceptance** · Chủ dự án duyệt mỹ thuật 09.3 trên `79e6c81` và giao riêng năm nhóm 09.3A theo D85. Đã triển khai cả năm trên cây làm việc. Xem [ảnh và clip](evidence/09.3A/review.html), [kết quả, chi phí và giới hạn](evidence/09.3A/README.md).
- **QA · hands093a-xe** · D T2 Extended FAIL run-BSOeUF. Typecheck, lint, 46 kiểm tra chọn ca và 409 unit đạt. Chromium 79/97 đạt ở D và 5/9 đạt ở C bổ sung. Giữ [22 lỗi lần đầu](evidence/09.3A/TESTS.md) trong VA03A-03. [P2 trên Iris Xe](evidence/09.3A/COST.md) ghi FPS trung vị nhà 6, vườn 12 và bến 11,99. Tiếp theo cần đối chứng đường đi và phản hồi touch trên hai build.
- **Release Acceptance** · VA-03A PARTIAL. Giữ các issue hiệu năng, VA03-01/02, PA02-01 FAIL và các gate cũ. Chưa xác minh Android/iOS thật, máy High đích, playtest độc lập, stress và soak. Chờ duyệt mỹ thuật 09.3A. Chủ dự án đã cho phép commit và push. Chưa mở 09.4, không deploy.

## 09.3 · D102 · 18/12/2026 · Nhân rộng sau D101

- [So sánh và clip](evidence/09.3/review.html) · [Kết quả và giới hạn](evidence/09.3/README.md) · [Số đo](evidence/09.3/cost.json). Lake-2oFcpU3W từ 726f8d1, gồm D100–101 chưa commit. Đã áp dụng cho nhà, hiên, kho, chuồng, nhà kính, bến, nội thất, giá dụng cụ và chổi. Giữ cửa kho D101, ID, proxy, socket, snap, collision, gameplay, rig và save.
- T2 Extended, 46 strategy, 289 unit và 106 Chromium qua tích lũy. Giữ bốn FAIL đầu G06, H01–06 chuột và hai PB-06. Kiểm V3/V5/V6, 12 món và H01 hai chiều ba preset trên Iris Xe. P2 cabin 30,03 FPS trung vị hai bản, dưới 45. CLI không ghép baseline khác thư mục, so riêng thấy cảnh báo tăng số khung trên 50 ms. [VA03-03/04](KNOWN_ISSUES.md).
- **Development Acceptance** · Đã triển khai theo D102, dừng chờ chủ dự án duyệt mỹ thuật. Tách 09.3A do giới hạn ngón và nhả tay lặp ở nhiều vật. VA-03A chỉ đối chiếu H01–03, chưa đạt. Chưa mở 09.3A hoặc 09.4.
- **Release Acceptance** · VA-03 PARTIAL. Giữ VA03-01/02, các gate trước, PA02-01 FAIL và toàn bộ issue hiệu năng. Android/iOS thật, máy High đích, WebKit, playtest độc lập, stress, soak UNVERIFIED.

## 09.3 · D100 · 18/12/2026 · Mẫu cửa kho

- [Ảnh và clip](evidence/09.3-store/review.html) · [Lệnh, kết quả và giới hạn](evidence/09.3-store/README.md) · [Chi phí](evidence/09.3-store/cost.json). Phiên kho093-xe từ 726f8d1 đến Lake-DuVTciRl. Hai cánh gỗ, nẹp, tay kéo và bản lề. Giữ ID, proxy, snap, collision, rig, thời gian và save.
- T2 Standard, 46 strategy và 220 unit qua. 69 Chromium qua tích lũy, giữ 4 lần trượt W13, H04 và đồng cỏ. H01–H06 và V3/V5/V6 đã kiểm. P1 cabin cảnh báo một khung 133,3 ms. P2 kho Medium, FPS trung bình 27,74 → 26,89, p95 50 → 50 ms, p99 66,7 → 83,3 ms. Giữ VA03-01/02.
- **Development Acceptance** · Chủ dự án duyệt mỹ thuật mẫu Lake-DuVTciRl theo [D101](DECISIONS.md). Dừng tại mẫu. Chưa nhân rộng, chưa mở 09.3A hoặc 09.4. **Release Acceptance** · VA-03 PARTIAL. Giữ mọi gate và issue hiệu năng. Máy thật, High đích, playtest độc lập, WebKit, stress và soak UNVERIFIED.

## 09.2 · D99 · 18/12/2026 · VA-02 PARTIAL

- Chủ dự án duyệt hình D và toàn bộ thực vật A–D tại 5e0b89b. [VA02D-01, trace, chi phí và lệnh](evidence/09.2D-PA01/README.md) · Lake-Cgy1YPot, phiên resume092d-xe. Sửa thứ tự dừng nội suy và vẽ khi tạm dừng. Lệch camera giữa đóng hộp thoại và cuối quan sát từ 4/10 còn 0/10. PA-01 qua bàn phím và touch giả lập.
- test:changed fix T2 Extended/P1, 46 strategy, 259 unit, 106 Chromium qua các lượt. A13 touch trượt lần đầu, qua khi kiểm riêng và nghiệm thu tiếp. Giữ [lịch sử và rủi ro](KNOWN_ISSUES.md). P1 hiên, p95 cùng 33,4 ms, max 150 → 650 ms. Giữ kế hoạch 11.0/11.2/11.4.
- **Development Acceptance** · Chưa mở 09.3. Mẫu cửa kho độc lập cần duyệt riêng theo D85. **Release Acceptance** · Chưa đạt. Giữ các gate trước, thiết bị thật và kiểm dài còn thiếu theo [D99](DECISIONS.md).

## 09.2D · 18/12/2026 · VA-02 PARTIAL

- [D98](DECISIONS.md) duyệt hình C, triển khai D và rà A–D. 5baa157 → Lake-a96ZrFDY. [VA-02 và lệnh](evidence/09.2D/README.md) · wind092d-xe, phase landscape từ 5697073, workers 1. T2 Extended, 46 strategy, 307 unit, 106 Chromium qua các lượt. PA-01 sau Tiếp tục trượt lần đầu cả hai input và trượt lại khi tách bàn phím. Lượt cuối qua 11 ca, dùng lại 95, giữ FAIL ban đầu và VA02D-01.
- P2 hiên Medium trên Iris Xe, trước A → D, FPS trung bình 59,94 → 43,25, p95 16,8 → 33,4 ms, draw đỉnh 79 → 91. C đo lại → D, 41,71 → 43,25 FPS, p95 cùng 33,4 ms, 4 → 1 khung trên 100 ms. [VA02D-02 và mọi issue cũ](KNOWN_ISSUES.md) còn mở. Chuyển tối ưu sâu sang 11.
- **Development Acceptance** · Đã duyệt A–D theo D99, chưa mở 09.3. **Release Acceptance** · VA-02 PARTIAL. Giữ VA-01, VA-00A, 06A–08 PARTIAL và PA02-01 FAIL. Máy thật, playtest độc lập, stress và soak UNVERIFIED.

## 09.2C · 18/12/2026 · VA-02 PARTIAL

- [D97](DECISIONS.md) duyệt hình B, giao riêng C. Main sạch 4abbf7a khớp cả năm hash của B. Lake-C8ZEDpro thay hình 34 bụi, cúc dại, 12 chậu treo và bốn mẫu cây trang trí trong nhà. Không thay world hay save. Giữ mốc 5697073 cho 09.2 và aca5bf1 cho 09.
- [Ảnh, clip, chi phí và lệnh](evidence/09.2C/README.md) · bloom092c-xe, workers 1. T2 Extended qua 46 strategy, 265 unit và 94 Chromium. P2 hiên Medium, FPS trung bình 37,51 → 42,61, p95 33,4 → 33,4 ms, p99 50 → 33,4 ms, 8 → 3 khung >100 ms. Khựng lần đầu khi lia có ở cả hai bản. Giữ VA02C-01 mở. Giữ [VA02A-01, VA02B-01/02 và VA02C-01](KNOWN_ISSUES.md). Tối ưu sâu ở 11.
- **Development Acceptance** · Đã duyệt hình C theo D98. **Release Acceptance** · Chưa đạt. Giữ các gate cũ, PA02-01 FAIL, máy thật và kiểm dài UNVERIFIED.

## 09.2B · 18/12/2026 · VA-02 PARTIAL

- [D96](DECISIONS.md) ghi nhận duyệt mỹ thuật A và playtest production ổn định theo chủ dự án. Tại máy, SHA-256 khớp 5/5 tệp bản A. Main sạch bc55507 → Lake-Db9bK9RB. Giữ mốc 5697073 cho 09.2, aca5bf1 cho 09. Mẫu hiên–bến đã mở rộng toàn bản đồ, giữ proxy, mô phỏng, save và thông.
- [Lệnh, ảnh, W01/W05 và chi phí](evidence/09.2B/README.md) · grass092b-xe, workers 1, test:targeted rồi test:plan, test:final --list và test:changed. 46 strategy, 271 unit, 105 Chromium qua sau khi kiểm riêng hai ca trượt. P2 hiên, FPS trung bình 37,44 → 41,22, p95 33,4 → 33,4 ms, 1 → 1 khung >100 ms. Giữ VA02A-01 và VA02B-01/02.
- **Development Acceptance** · Đã duyệt hình B theo D97. Giữ phần tối ưu sâu cho 11. **Release Acceptance** · Chưa đạt. Giữ VA-02, VA-01, VA-00A và 06A–08 PARTIAL, PA02-01 FAIL, máy thật, playtest độc lập và kiểm dài UNVERIFIED.

## 09.2A · 18/12/2026 · VA-02 PARTIAL

- [D95](DECISIONS.md) thay điểm dừng mẫu. Main sạch 5697073 → Lake-D34zazfM. Phiên pine092a-xe, workers 1. 376 thông có proxy, 200 cây ngoài và hai dải chân trời. Ba dáng, hai LOD, chung atlas và gió. Không đổi gameplay, đường, collision hay save.
- [Kiểm tra, ảnh và số đo](evidence/09.2A/README.md) · 46 strategy, 230 unit, 68 Chromium qua trên T2 Standard. P2 hiên p95 16,8 → 33,4 ms. Vòng hồ hết chuỗi khựng dài trên ba mẫu cuối, còn giảm FPS và p95 tăng. Hai lần tạm ngưng khi đo, có ghi mẫu và so chéo sau khi thức. Giữ [VA02A-01](KNOWN_ISSUES.md) và các issue cũ.
- **Development Acceptance** · Đã triển khai toàn bộ thông, mỹ thuật đã duyệt theo D96. **Release Acceptance** · Chưa đạt, giữ VA-01, VA-00A, 06A–08 PARTIAL, PA02-01 FAIL và các phần máy thật UNVERIFIED.

## 09.1B · 18/12/2026 · VA-01 PARTIAL

- [D93](DECISIONS.md) · 9cc1107 → Lake-FlWyyV08. Toàn địa hình dùng chung hai texture, gộp đá vào nền, giữ gameplay, save và cao độ. [Sáu cặp đối chiếu](evidence/09.1B/review.html), tám WebP mới và bốn nguồn cũ. D91 đã có trong quy định chung.
- [Phiên terrain091b-xe](evidence/09.1B/README.md) · test:changed T2 Extended/P2 trên toàn 09.1 từ 82705f6. 242 unit, 81 Chromium qua sau khi kiểm riêng G05 chuột, dùng lại 80 ca browser. Giữ lỗi lần đầu. WORLD-01–04 qua trong phạm vi tự động. p95 vòng hồ 16,8 ms cả hai bản. Còn khựng gần bến và p99 mưa tăng, theo dõi VA01A-01 và VA01B-01/02.
- **Development Acceptance** · Triển khai đủ vùng theo D93. VA-01 PARTIAL, mỹ thuật đã duyệt theo D94. **Release Acceptance** · Chưa đạt. Giữ VA-00A, 06A–08 PARTIAL, PA02-01 FAIL và mọi issue cũ. Máy Android/iOS, High trên máy đích, playtest, stress, soak, VRAM và phân bổ chi phí CPU/GPU đầy đủ còn UNVERIFIED.

## 09.1A · 17/12/2026 · VA-01 PARTIAL

- [D90–D91](DECISIONS.md) · base 82705f6, diff Lake-Celrr1oB, phiên terrain091a-xe. Chỉ đổi bề mặt hiên–bến và chuyển sân–vườn. [Bảy ảnh WebP, hai nguồn PNG dùng lại và log](evidence/09.1A/images.json). Từ đây ưu tiên chọn ảnh theo [tác động](VISUAL_QUALITY.md).
- test:changed T2 Extended/P2 qua 46 kiểm tra chiến lược, 241 unit, 81 Chromium. P2 review-open, đối chiếu tay. Đỉnh draw đàn Low/Medium 106/175. Đi mưa p95 16,8 ms, vẫn 9 khung >100 ms, đỉnh 200,1 ms. Giữ [VA01A-01](KNOWN_ISSUES.md), VA00A-02 và toàn bộ issue cũ.
- **Development Acceptance** · Chủ dự án đã duyệt mỹ thuật mẫu theo D92. Dừng chờ giao riêng. Không nhân rộng, đóng 09.1 hoặc mở 09.2. **Release Acceptance** · Chưa đạt. VA-00A, 06A–08 PARTIAL, thiết bị thật UNVERIFIED.

## 09.0A · Ổn định bổ sung · 17/12/2026 · VA-00A PARTIAL

- [D89](DECISIONS.md), base `bff7a97`, Lake-Brg6l4ob. [So sánh và hồ sơ](evidence/09.0A-stabilization/README.md) · Chuẩn bị có chọn lọc shader, một thân gà và mẫu cá lúc Waiting, vẽ canvas trong lúc chờ, gom kim loại đèn, giới hạn tiền cảnh gương Medium. Giữ input, gameplay và save.
- `test:changed` phiên `stab09a-1217`, T2 Extended/P2, 46 kiểm tra chiến lược, 299 unit và 105 Chromium qua. Hiên 133,3 → 33,5 ms, đỉnh draw đàn Low/Medium 118/209 → 106/175. Bến còn 133,3 ms, phím 6 lạnh có lượt 424 ms.
- **Development Acceptance** · Đề xuất xét mẫu 09.1 có điều kiện sau khi chủ dự án giao riêng, kiểm VA00-01 trước tăng tải. Dừng tại D89. **Release Acceptance** · Chưa đạt. Giữ issue, 06A–08 PARTIAL và thiết bị thật UNVERIFIED.

## 09.0A · 17/12/2026 · VA-00A PARTIAL

- Nhận main sạch `b5c195a`, base toàn 09 `aca5bf1`. Chủ dự án duyệt VA-00, V1–6 và A/B/C. D88 chỉ giao 09.0A. [Báo cáo, nguồn PASS, lệnh và thời gian](evidence/09.0A/README.md) · [So ảnh](evidence/09.0A/review.html) · [Vấn đề mở](KNOWN_ISSUES.md).
- Lake-C0lo_B-5 chưa commit. Ba mức [khóa qua URL](RENDERING.md), LOD có vùng chuyển, phân vùng cỏ, bounds gió, skin theo khớp đàn, bóng tiếp xúc instanced, culling gương, quản lý tài nguyên và warm-up. Cách ly RNG câu với renderer sau khi tái hiện lệch loài và thời gian chờ. Không đổi save, asset ngoài, chi phí hay dependency.
- `va00a-xe1217` T2 Extended/P2, Chromium Iris Xe 1366×768 DPR 1, một worker. 46 selector, 384 unit và 105 browser qua. W13 lần đầu trượt, sửa đo bước chân, D lần hai dùng lại 94 ca và chạy 11. Save, câu và farm clock trong phạm vi. `run-nudc5B` vẫn review-open. V2 P2 max 216,6 → 50 ms, đỉnh 146 → 51 draw. Đàn ăn 222 → 36, khi lia Low/Medium 118/209. Kính mưa không còn >100 ms trong mẫu, bến mưa còn bốn khoảng, hiên ba lượt khựng. Tải lạnh và High còn phải kiểm.
- **Development Acceptance** · Đã triển khai và kiểm phần được giao. VA-00A PARTIAL, chưa đạt điều kiện đi tiếp. Dừng trước 09.1. Không tự giao 09.3A. Chốt phạm vi thử tay chung sau 09.3, giữ solver và anchor.
- **Release Acceptance** · Chưa đạt. Giữ 06A–08 PARTIAL, PA02-01 FAIL, VA00-01/02, VA00A-01–03, E08-01/02 và issue cũ. Máy Android/iOS thật UNVERIFIED, thiếu nghe/rung thật, playtest, phê duyệt art cuối, kiểm chi phí và ổn định dài. Không commit, push hoặc deploy.

## 09.0 · 17/12/2026 · Dừng ở VA-00

- Nhận main sạch, HEAD và base chung 09 `aca5bf1`, phiên `va00-1217-xe`. [Bằng chứng và lệnh](evidence/09.0/README.md), [ảnh và hash](evidence/09.0/images.json), [clip](evidence/09.0/route.webm), [P1 và P2](evidence/09.0/PERF.md). Production Lake-Dx7u5AwA. Không sửa game, schema, asset hay test chung.
- **Development Acceptance** · PASS tái lập 6 góc trên 2 viewport, 24 cặp PNG trùng hash. V2 khựng lặp, giữ mở [VA00-01/02](KNOWN_ISSUES.md). Chủ dự án chưa duyệt bộ ảnh và [ba hướng mẫu](evidence/09.0/ASSETS.md). Nghiêng về thử mesh tay chung, giữ solver, chốt sau 09.3 nếu được giao. D87 kết thúc ở đây.
- **Release Acceptance** · UNVERIFIED, không đổi 06A–08, E08-01/02 hoặc các gate cũ. Thiếu playtest, duyệt hình, máy thật và QA dài. Chưa mở 09.0A.

## Kế hoạch trước 09 · 17/12/2026 · Chỉ tài liệu

- Base `f640a24`, main sạch lúc nhận, Node 22.14.0, npm 11.6.4, phiên `docs09qa-1217`. [D85–D87](DECISIONS.md) chốt [QA hai cấp](QUALITY_ASSURANCE.md), Semi-realistic Cozy Đà Lạt, pipeline chọn lọc, Iris Xe làm mốc Medium, [roadmap](ROADMAP.md) và hai AC mới VA-00A, VA-03A. Không đổi mã cũ, runtime, test, asset hay bằng chứng lịch sử.
- **Development Acceptance** — Chỉ mở 09.0 sau kiểm tài liệu. Ghi base riêng trước 09.0, khóa V1–V6, đo nền theo phạm vi, kiểm kê, đánh giá tay và xin duyệt mẫu. Xét lại sau VA-00. Không tự mở 09.0A, không chuyển quyền sang các bước tiếp theo.
- **Release Acceptance** — Chưa đủ. Giữ 06A, 06B, 07, 08 và các gate liên quan PARTIAL, mọi ngưỡng và [issue](KNOWN_ISSUES.md) kể cả E08-01/02. Bằng chứng mobile thật còn thiếu giữ UNVERIFIED tới 11 hoặc trước release. Không suy PASS từ Chromium, WebKit hoặc quyền phát triển.
- **Kiểm tài liệu** — `npm.cmd run test:plan -- --session docs09qa-1217 --base f640a24 --workers 1` rồi `test:changed` cùng cờ. Lượt T0/P0 trên 40 file qua, exit 0, `run-B0MpUp` 0,387 s. Lệnh plan đầu dùng npm trong PowerShell mất cờ, đã chuyển sang npm.cmd. Sau khi đồng bộ nốt hướng sản phẩm và điều kiện vào từng bước, lượt T0/P0 cùng cờ trên 47 file qua, exit 0, `run-j4zI9p` 0,430 s. Kiểm bổ sung 1.571 liên kết nội bộ, 24 bước và AC, hai nhánh 09.4, 24 trạng thái không đổi và `git diff --check` đều qua. Báo cáo phiên dùng `npm.cmd run test:report -- --session docs09qa-1217`. Không chạy regression, E2E hoặc benchmark. Không nghiệm thu VA mới.

## Tích hợp 08A–08D · 17/12/2026 · PARTIAL

- Main sạch `3c381a5`, base `a67ba2e`, phiên `int08-1217`, [D84](DECISIONS.md). [AC, lệnh, ảnh, nguồn kiểm và P2](evidence/integration-08/README.md). ENV-01–05 qua phần tự động, ENV-07 dùng Live 08B, ENV-06 và UX-05 còn duyệt trên thiết bị. Không đổi game hoặc save.
- T2 Extended qua ở D2 với 404 unit và 105 Chromium tính cả PASS hợp lệ. D1 trượt nhắm ô PA-04, qua riêng và D2. P2 review-open tại kính, bến và chi phí phản chiếu. Giữ [E08-01/02](KNOWN_ISSUES.md), issue cũ, playtest, thiết bị, stress và soak. Dừng trước 09.

## 08D · 17/12/2026 · PARTIAL

- Main sạch `b532ea1`, phiên `env08d-1217`, [D84](DECISIONS.md). FarmAudio nối vị trí, hướng nhìn, vật liệu, mái, bờ nước, lò và cửa với Atmosphere 08C. Tùy chọn âm lưu trong settings v1, giữ world v6. [Lệnh, clip, kết quả và giới hạn](evidence/08D/README.md) · Lake-Dx7u5AwA.
- T2 Extended qua 45 selector, 350 unit và 105 Chromium. P2 cabin p95/p99 trung vị 16,7/16,8 ms, một khung 50,1 ms, không có khung >100 ms sau sửa. Chưa duyệt nghe dài trên thiết bị đích. Giữ [issue](KNOWN_ISSUES.md), toàn bộ gate, thiết bị thật, stress, soak và nghe dài. Chờ giao nghiệm thu tích hợp 08 từ `a67ba2e`.

## 08C · 17/12/2026 · PARTIAL

- Main sạch `c90b486`, phiên `env08c-1217`, [D84](DECISIONS.md) mở có điều kiện riêng 08C. [Lệnh, ảnh, 6 clip và số đo](evidence/08C/README.md) · Lake-BXeUsYK3. Dùng lại snapshot 08A–B và mái 06B. Chuyển 14 s, thấm 18 s và khô 26 s active. Đèn tay giữ ưu tiên, công tắc hiên điều khiển thêm đèn trần. Giữ world v6.
- ENV-03, H04, W05–08 và W11 qua phần kiểm tự động của 08C. ENV-06 mới kiểm phần hình và đèn. T2 Extended qua 44 selector, 385 unit và 103 Chromium. D1 timeout bếp desktop, kiểm riêng qua, D2 chạy 10 ca và dùng lại 93. P2 hiên p95/p99 16,8 ms, không còn khung >100 ms trong 3 lượt sau sửa shader. P2 mưa ở kính còn 1 khung 150 ms.
- Giữ [E08C-01–03](KNOWN_ISSUES.md), các issue, gate và PARTIAL trước. Chờ giao 08D, chưa nghiệm thu tích hợp 08.

## 08B · 17/12/2026 · PARTIAL

- Main sạch `5a337cf`, phiên `env08b-1217`, [D84 mở rộng](DECISIONS.md) tới 08B. [Kết quả và lệnh](evidence/08B/README.md) · Lake-YMZsgmAM. Đà Lạt mặc định, Local xin quyền sau giải thích, Creative chỉnh giờ/mưa/gió không fetch. Giữ FarmClock, world v6, IndexedDB v1, hàng ghi và Creative trang trí.
- ENV-02–05, W09–12 qua phần nguồn, UI và mô phỏng. ENV-07 Đà Lạt thực qua Chrome và Edge. T2 Extended qua một lượt test:changed, 43 selector, typecheck, lint, 328 unit, 102 Chromium. Dùng lại build từ C. P2 hiên p95/p99 16,8 ms, không có khung >100 ms sau sửa. Khóa đối chứng đổi theo helper, chỉ so thủ công.
- [E08B-01/02](KNOWN_ISSUES.md). Giữ các trạng thái PARTIAL, ngưỡng, issue và nghĩa vụ trước. Chưa có thiết bị đích và playtest. Chờ giao 08C.

## 08A · 17/12/2026 · PARTIAL

- Main sạch `a67ba2e`, phiên `env08a-1217`. [EnvironmentClock](../src/core/environment.ts) cấp chung snapshot cho cây, đàn và câu. Mẫu V1–V6 cố định, mặc định mô phỏng 10:00. Mất mạng khi vẫn chơi tính đúng giây active. Không bù thời gian ngoài phiên, không đổi world v6 hoặc giao dịch.
- [Lệnh, log, ảnh và clip](evidence/08A/README.md) · Lake-Ce-VpGV7. D1 98/99 Chromium vì đổi đích khi vuốt. Kiểm lại cùng ID. D2 test:changed qua 42 selector, typecheck, lint, 391 unit, 99 Chromium (3 mới, 96 dùng lại). ENV-01–03 PASS trong mock, giữ SAVE-01–05 và FISH-01–05. P2 ô 02 p95/p99 16,8 ms, còn 4 khung >100 ms qua ba lượt.
- [Giới hạn 08A và PB04-02](KNOWN_ISSUES.md). Giữ các gate PARTIAL, issue và nghĩa vụ nghiệm thu cũ. Chưa triển khai nguồn thật, mode UI, ánh sáng hay âm mới. Dừng trước 08B.

## 07 · Kiểm tích hợp và ổn định · 17/12/2026 · PARTIAL

- [D79](DECISIONS.md), main sạch `87a170a` lúc nhận, base `6d02ffd`, phiên `review07-1217`. Mở rộng hai ca [decor](../tests/unit/decor.test.ts) để đi liên tục qua phòng 12 món sau reload và kiểm nấu, sổ, xuất JSON trong Creative. Không thay runtime hoặc schema.
- [Lệnh, số đo, ảnh và trace](evidence/integration-07/README.md) trên Lake-C-G9I-BG. Một lượt test:changed T2 Extended/P2 trong 45,1 s. 41 selector, typecheck, lint, 24 unit mới, 23 file unit dùng lại, tổng 384 unit. 98/98 Chromium dùng lại. LIFE-01–06, H01–16, SAVE-01–05 và FISH-01–05 đạt phần tự động. Kiểm bổ sung bằng Chrome, Edge và Chromium gồm touch giả lập.
- [H07D-02/03 và H07-01](KNOWN_ISSUES.md) vẫn cần kiểm. Chưa đủ bằng chứng để đóng 07. Giữ 06A/06B và 07A–D PARTIAL, kiểm tiếp máy đích và playtest trước quyết định vào 08.

## 07D · 17/12/2026 · PARTIAL

- [D79 mở rộng và D83](DECISIONS.md) trên main sạch `26f4988`, session `decor07d-1217`. 12 món trên hai kệ, nâng, xoay, đổi chỗ, cất, hủy và khôi phục theo ID. Creative thử riêng, không ghi farm. Nhật ký Vườn, Đàn, Cá và Bếp theo dữ liệu đã lưu.
- Lake-C-G9I-BG · [test:changed T2 Extended/P2, ảnh, clip và số đo](evidence/07D/README.md). D1 sửa kệ gây mắc khi đi chéo. D2 có 3 lỗi gián đoạn. D3 qua 41 selector, 384 unit và 98 Chromium, trong đó 13 mới, 85 dùng lại. LIFE-04–06 và H12–16 PASS tự động trong phạm vi đã kiểm. P2 cửa nhà p95 16,7 ms. Phòng đủ đồ p95 16,8 ms, đỉnh 533,3 ms cần kiểm lại.
- Giữ [H07D-01/02/03](KNOWN_ISSUES.md) và toàn bộ issue, playtest, thiết bị và nghiệm thu cũ. Chờ giao nghiệm thu chung 07 từ `6d02ffd`, chưa mở 08.

## 07C · 17/12/2026 · PARTIAL

- [D79 mở rộng và D82](DECISIONS.md) trên main sạch `df2da33`, session `kitchen07c-1217`. Bốn món dùng nguyên liệu từ túi, chọn loài cá, kiểm chỗ sau trừ, lưu cả lô rồi mới nâng món. Có thể thưởng thức tại bếp hoặc bán ở quầy. Không đổi D81, schema, thời gian môi trường hay điều kiện tiến trình.
- Lake-02_4SFy4 · test:changed T2 Extended/P2, [lệnh và bằng chứng](evidence/07C/README.md). Lần đầu trượt ca mở lại sau pause. Sau khi kiểm khung hình mới, lần hai đạt 40 selector, 360 unit, 95 Chromium gồm 11 mới, 84 dùng lại. LIFE-03/05 và H09–11 PASS tự động. P2 góc bếp 59,77 → 59,90 FPS, p95 16,7 ms.
- [Bằng chứng kiểm thử](evidence/07C/README.md) và [H07C-01](KNOWN_ISSUES.md). Giữ toàn bộ issue, nghiệm thu, thiết bị, stress và soak. Không đóng 07. Chờ giao việc trước 07D.

## 07B · 17/12/2026 · PARTIAL

- D79 mở đến 07B trên main sạch `0fd32dd`. [D81](DECISIONS.md) giữ IndexedDB v1 và hàng ghi. World v6 đọc v1–5, thêm consumed theo loài, ID món, sổ và vị trí trang trí. Kiểm từ bản sao đến tệp JSON, xử lý mất current và giữ revision khi chỉ còn checkpoint.
- Lake-CjXh8Kf9 · [Lệnh, ảnh và kết quả](evidence/07B/README.md) T2 Extended/P1 qua 39 selector, typecheck, lint, 319 unit, 77 Chromium mới trong 1.119,45 s. SAVE-01–05, FISH-01–05 PASS tự động. LIFE-03/04/06 mới kiểm dữ liệu. P1 hiên p95 16,8 → 16,7 ms khi so thủ công, runner review-open. Giữ [H07B-01](KNOWN_ISSUES.md), toàn bộ issue và gate cũ. Chờ giao việc trước 07C.

## Hạ tầng QA · D80 · 16/12/2026

Từ main sạch `c147ce5`, [D80](DECISIONS.md) áp dụng [A–E](TEST_STRATEGY.md), lọc suite/tên ca, snapshot, delta và báo cáo theo phiên. [Đối chiếu và lệnh](evidence/testing/lifecycle.md) ghi T2 Standard/P0 qua 38 selector, 61 unit và 5 Chromium trong một lượt rộng 65,65 s. Giữ hash E2E theo build. Chưa xác nhận tỷ lệ tiết kiệm toàn task. Giữ nguyên trạng thái 06A, 06B, 07A, mọi issue và mốc toàn 07. Dừng trước 07B.

## 07A · 16/12/2026 · PARTIAL

- [D79](DECISIONS.md), main sạch trước sửa, base toàn 07 `6d02ffd`. Đã nối H01–08, LIFE-05 trong phạm vi sinh hoạt tự chọn. Thử cửa kho, bàn trà trong nhà và hiên, ghế, giường, ánh lửa, gió, âm và ngắt. Không thêm giao dịch, trạng thái đói hoặc tua giờ.
- Lake-BArGf-QB · [T2 Extended](evidence/07A/t2-final.txt) qua 32 selector, typecheck, lint, 326 unit và 86/86 Chromium chạy mới. [Hồ sơ P2, lệnh, ảnh, clip và giới hạn](evidence/07A/README.md). P2 hiên/phòng p95 16,7/16,8 ms, draw đỉnh trung vị 64 → 75 và 37 → 51. Sau chuẩn bị shader, 10 lần pha không có khung >50 ms. Kiểm tiếp H07A-01/02. Giữ toàn bộ issue và nghiệm thu 06A/06B. Chờ giao việc, dừng trước 07B.

## Tích hợp 06A và 06B sau PB-06 · 16/12/2026

- Từ `b8974db`, [Lake-C06pGcX6](evidence/integration-06/README.md) qua 31 selector, typecheck, lint, build, 324/324 unit, 82/82 Chromium và 8/8 ca Chrome/Edge được chọn. Xem [D78](DECISIONS.md) và [ảnh khi giữ](evidence/integration-06/after/hold.jpg). Sửa P08/C01–03, giữ FSM, save v5 và luật farm.
- [06A từ a9f7402](evidence/integration-06/finalA.txt) và [06B từ 0e30cba](evidence/integration-06/finalB.txt) dùng chung 82 PASS trên cùng build. Đối chứng P2 chỉ hợp lệ với `b8974db`. Chi phí toàn phase từ hai mốc cũ UNVERIFIED.
- T2 Extended, P2. Đỉnh hiên 83,3 → 33,4 ms. PB05B-03 tại bến >100 ms giảm 3 → 0, thử lặp 5/10 → 0/10. PB04-02 ở ô 02 còn 4 khung >100 ms. WASD 40/40 p95 27,7 ms. Vuốt giả lập 60 Hz p95 50,5 ms FAIL. Chưa đủ gate 06A/06B.
- Tiếp theo kiểm trên máy thật, ưu tiên vuốt, lần đầu dùng dụng cụ, tay và phao khi đổi nhanh, phản hồi âm và rung. Giữ [issue](KNOWN_ISSUES.md) và phần profiling cho 11. Chưa mở 07.

## 06B · PB-06 · Tiếp xúc môi trường · 16/12/2026

**PARTIAL** tại HEAD và base `1c1fd5d`, main sạch ban đầu. [D69 và D77](DECISIONS.md) cho phép riêng PB-06 khi 06A còn PARTIAL. [Hồ sơ W01–07](evidence/06B/PB-06/README.md) và [đối chiếu hình](evidence/06B/PB-06/compare.html).

- Đã nối bước PA-01 với âm theo vật liệu, cỏ, lá, bụi hoa, dấu đường ẩm, ao nông, phao, mái và mưa cục bộ. Giữ gameplay, đồng hồ, save v5 và dependency.
- [T2 Extended](evidence/06B/PB-06/t2-recheck.txt) trên Lake-CkNqaxna. Dùng npm.cmd run test:plan, test:changed với `-- --task sub-phase --base 1c1fd5d --scope world,movement,audio,landscape,fishing --perf P2 --route porch --conditions pb06-porch-local-1612 --workers 1`. Ước tính 1.458 s cho 79 tên, thực tế 1.185,72 s lượt đầu và 784,62 s lượt kiểm lại gồm P2. Qua 30 selector, 314 unit, typecheck, lint, build và 81/81 Chromium qua hai lượt. [Lỗi sân vịt](evidence/06B/PB-06/t2.txt) trượt trên cả hai bản, chỉnh bù quãng trượt của helper, giữ AC và PB05B-02. Chạy mới 14 ca và dùng lại 67 ca ở lượt sau.
- P2 mỗi tuyến 3 × 60 s mỗi bản. Đi bộ, p95 giữa 16,8 ms cả hai, đỉnh draw 99 → 100, khung >100 ms 2 → 1. Hiên, p95 giữa 16,7 → 16,8 ms, đỉnh draw 96 → 96, >100 ms 2 → 0 theo log thô. So sánh tự động hiên UNVERIFIED vì thay tệp depth trong khóa. Giữ [PB06-01/02](KNOWN_ISSUES.md).
- Giữ mọi issue và yêu cầu trước, gồm máy thật, playtest, stress và soak. Dừng sau PB-06, chưa đóng 06B, chưa triển khai 07.

## 06B · PB-05B · Immersive Fishing Interaction & Animation · 16/12/2026

**PARTIAL** trên main sạch ban đầu tại HEAD và base `0b9d3b3`, chưa commit. [D69 và D76](DECISIONS.md) cho phép thêm riêng PB-05B khi 06A còn PARTIAL. Dùng lại hai tay PA-04 và PB-01/02. [Hồ sơ AC, lệnh, số đo](evidence/06B/PB-05B/README.md) · [Ảnh và sáu video trước/sau](evidence/06B/PB-05B/compare.html).

- **Đã triển khai** một cần, cổ tay phải đỡ cán, tay trái bám núm suốt vòng thu rồi dừng khi nhả. Đồng bộ tư thế, độ cong, dây qua bốn khoen, phao và cá theo lực của FSM. Nâng cá khi mô phỏng dừng, chỉ trình diễn cất giỏ hoặc thả sau ghi thành công. Giữ thẻ cá chờ sau reload. Không đổi điều khiển, cân bằng, phần thưởng, save v5 hay dependency.
- **Đã kiểm** C01–C14 trong phạm vi tự động, gồm ngắt, hai lỗi dây, bàn tay 30/60/90/144 Hz, reload, thất bại ghi và cùng seed. `npm.cmd run test:plan` và `test:changed` cùng `--task sub-phase --base 0b9d3b3 --scope rod,fishing,hands,scene,audio --perf P2 --route dock --conditions pb05b-dock-local-ac --workers 1`. T2 Extended, ước lượng 1.458 giây Chromium. [Lượt đầu](evidence/06B/PB-05B/t2-first.txt) 1.219,18 giây, selector 29/29, typecheck, lint, 184/184 unit và build Lake-Cl4mOmsi qua, 71/72 Chromium thường, lỗi căn cổng sau nhặt trứng vịt. Đối chứng gốc qua. [Kiểm lại](evidence/06B/PB-05B/t2.txt) trong 614,86 giây gồm P2, tái dùng 71 ca, ca vịt và 7 ca độc quyền qua. Đủ 79/79 Chromium qua hai lượt. Giữ lỗi đầu ở PB05B-02.
- **P2** trên Iris Xe, mỗi bản 3 × 60 giây. Mốc `--baseline` 291,89 giây gồm đo mới và dùng lại build. Trung vị FPS trung bình 58,55 → 59,87, p95 16,8 → 16,7 ms, đỉnh draw 47 → 47. Tổng >100 ms 7 → 2. Còn khung 133,3 ms lúc chọn cần. [Đo 10 lần](evidence/06B/PB-05B/slot.json) và [đảo thứ tự](evidence/06B/PB-05B/slot-reverse.json) xác nhận khựng lặp ở cả hai bản, đỉnh 1.499,9 ms trên bản mới. Pacing FAIL. Giữ [PB05B-01–03 và các issue cũ](KNOWN_ISSUES.md).
- **Còn thiếu** playtest thường/Giảm rung, máy đích, góc khuất, âm, rung, độ trễ, stress và soak. Cần xác minh lại lần chọn cần đầu trên máy đích. Dừng trước PB-06, chưa đóng 06A hoặc 06B.

## Hạ tầng kiểm thử và hiệu năng V2 · 16/12/2026

**DONE trong phạm vi hạ tầng V2.** Nhiệm vụ độc lập trên main sạch tại `51ae466`, Node 22.14.0, npm 11.6.4. [D75](DECISIONS.md) mở rộng D71. [Kiểm toán, mốc thực và ước lượng](evidence/testing/v2.md) bằng `node scripts/test-history.mjs` trên PB-02–04. Không đổi runtime, save v5, dependency, asset hoặc trạng thái 06A/06B. Dừng trước PB-05B.

- Trước sửa `npm.cmd run test:plan -- --task sub-phase --base 51ae466 --scope infra` chọn T2. Sau sửa T2 Standard/P0, máy báo 0,6 GiB RAM trống, CPU 82%, chưa đọc được tải GPU. Chọn 1 worker. `--list` thu 14 ca có 2 độc quyền, config performance riêng thu một bài đo.
- `npm.cmd run test:plan` rồi `npm.cmd run test:changed` cùng cờ `-- --task sub-phase --base 51ae466 --scope infra --workers 1`. Lượt đầu exit 0, 555,28 s, `test-results/run-U2VTZo`. Static, 28/28 selector, typecheck, lint, 58/58 unit và build Lake-B_MUR4SP qua. Vite vẫn cảnh báo chunk trên 500 kB. Chromium 160.0.8195.19 qua mới 12/12 chức năng trong nhóm 324,6 s và 2/2 độc quyền trong nhóm 123,2 s, không skip, không retry. Ước lượng cũ 328 s chỉ tính ca browser, lần này máy chịu tải cao hơn.
- Gate hạ tầng gồm phân loại T/P, đường trực tiếp và gián tiếp, lọc theo ca, cache, load, collection, SAVE-01, FISH-05, giao dịch, farm clock và bộ thu số đo. [Mẫu P1 thử riêng](evidence/testing/v2.md) qua kiểm giao thức, exit 0 trong 54,2 s, bốn khung trên 100 ms. Giữ PB04-02 mở. Chưa chạy lại T3, P2/P3, stress, leak, soak hoặc máy đích. Không thay kết luận các issue đang mở.
- Kiểm lại cùng lệnh sau tài liệu, exit 0 trong 9,50 s. Kiểm tĩnh và collection mới, tái dùng selector, typecheck, lint, 5 tệp unit, build và 14 PASS Chromium từ `run-U2VTZo`, không chạy lại ca browser. Kiểm filter bằng Playwright `--list` với hai tình huống đại diện, cuốc 24 ca T2 Fast/P1 và tương tác 56 ca T2 Standard/P1. Chỉ xác nhận danh sách và smoke, chưa chạy hai bộ gameplay này. Không có blocker hạ tầng. Chờ giao việc mới.

## 06B · PB-05A · 16/12/2026

**PARTIAL.** Từ `a9a3035` trên main sạch, task sub-phase, A02–A13. [D69](DECISIONS.md) mở thêm PB-05A. [Hồ sơ đàn](evidence/06B/PB-05A/README.md) và [đối chiếu chuyển động](evidence/06B/PB-05A/compare.html). Giữ mốc sản phẩm, save v5, AI 4 Hz và đồng hồ farm. Giữ mọi gate, issue và yêu cầu máy thật. Dừng trước PB-05B.

- `npm.cmd run test:plan` và `npm.cmd run test:changed` với `-- --task sub-phase --scope animals,world,hands,audio,scene,session,input,inventory --workers 1`. [T2](evidence/06B/PB-05A/t2.txt) qua selector 22, unit 284, Chromium 79/79 mới, cả build, lint và typecheck. A02–A13 qua phần hành vi tự động. [Clip có âm](evidence/06B/PB-05A/after/cow-audio.webm) quay riêng trên build cuối.
- Đã gộp chổi vào nhóm vật liệu cảnh. So ba lượt 60 giây tại chổi, trung vị FPS trung bình 59,32 → 59,90, p95 16,8 → 16,7 ms, đỉnh draw 39 → 38, tổng khung trên 100 ms 7 → 1. Còn một khung 116,6 ms. Tiếp theo kiểm tiếp xúc ở xa, âm, rung và độ mượt với người chơi và máy đích theo PB05A-01/02, giữ K11-03 và P06-02.

## 06B · PB-04 · 16/12/2026

**PARTIAL.** Từ `3d1d40b` trên main sạch, task sub-phase. [D69 và D73](DECISIONS.md) mở đúng PB-04. [Hồ sơ vườn](evidence/06B/PB-04/README.md) theo F01–F12. Gieo và hái theo dãy, cử chỉ hai tay, giỏ theo lứa đã ghi, đất, lá, van và dòng nước. Giữ toàn bộ issue, yêu cầu máy đích và playtest. Dừng trước PB-05A.

[D71 T2](evidence/06B/PB-04/t2.txt) mới qua 269 unit và 77 Chromium, một worker. [Ảnh và 20 clip đối chiếu](evidence/06B/PB-04/compare.html) gồm tám giống, dụng cụ và van. Cùng tuyến cà chua 3 × 60 giây mỗi bản, trung vị FPS trung bình 58,60 → 57,52, khung trên 100 ms tăng từ 12 lên 16. Giữ [PB04-01/02](KNOWN_ISSUES.md) mở.

## 06B · PB-03 · 16/12/2026

Từ `4c56694` trên main sạch, task sub-phase, AC PB-03. [D69](DECISIONS.md) mở thêm đúng một bước. [PB-03](evidence/06B/PB-03/README.md) nối A01, F11 và mẫu H01–06, H12–14. Dùng chung hình học cho đường đi, tia ngắm, đàn và hiển thị. Mẫu nhà chỉ giữ trong phiên. Dừng trước PB-04.

- Trước sửa `npm.cmd run test:plan -- --task sub-phase --scope world,movement,animals,audio` chọn T2. Đo `npm.cmd run build -- --outDir test-results/pb03-base`, `node tests/movement.mjs pb03-before test-results/pb03-base`, `npm.cmd run build` rồi `node tests/movement.mjs pb03-after`. [Chứng cứ và giới hạn](evidence/06B/PB-03/README.md).
- Hai lượt Chromium cho các mẫu nhà qua ở lần chạy riêng. Unit đầu 19/21, hai ca F11 gán trực tiếp farm mở rộng nên còn ba Agent. Chuyển sang load qua repository thử, lọc F11 qua 2/2, sau đó cả 21/21 unit qua. Hai hành trình riêng thử khóa kính cũng qua. Typecheck, lint và selector 20/20 qua ở bước kiểm giữa phiên.
- **PB-03 PARTIAL**. T2 đầu phát hiện mất báo lỗi ghi của PB-02 khi ngắt input. Tái hiện bằng unit, sửa, thử lại hai ca ghi và ca chuột liên quan đều qua. Trên Lake-DshnqzrJ, `npm.cmd run test:plan` và `npm.cmd run test:changed` cùng cờ `-- --task sub-phase --scope world,movement,animals,audio --workers 1` chọn T2, kiểm tĩnh, selector 20/20, typecheck, lint, unit 253/253 và build qua. [Chromium](evidence/06B/PB-03/t2.txt) chạy mới 69/69 qua, gồm 7 ca độc quyền. [Kiểm lại toàn diff](evidence/06B/PB-03/recheck.txt) sau tài liệu và clip qua kiểm tĩnh, thu thập lại và tái dùng PASS cùng đầu vào. Không chạy T3.
- Ba lượt 60 giây trên bản cuối cho trung vị 59,79 FPS trung bình, p95/p99 16,8 ms. Thử riêng 30 cặp E–X có đủ tiếng chốt và gỗ theo log Web Audio. Hai lượt vẫn khựng lúc mở lần đầu (150 và 116,7 ms). [PB03-01 và PB03-02](KNOWN_ISSUES.md) còn mở.
- 06A vẫn PARTIAL. Giữ mọi giới hạn và yêu cầu máy thật, playtest thường/Giảm rung. Chưa duyệt cảm giác tự nhiên, độ trễ thiết bị hoặc ngân sách hiệu năng. Chờ giao việc tiếp.

## Hạ tầng kiểm thử toàn dự án · 16/12/2026

**DONE trong phạm vi hạ tầng.** Nhiệm vụ độc lập từ `0fc56e1` trên main sạch, Node 22.14.0 và npm 11.6.4. [D71](DECISIONS.md) và [chiến lược](TEST_STRATEGY.md) thay quy tắc chạy T3 theo tên phase. Không sửa gameplay hoặc mở PB-03.

- Mốc [T3 PB-02](evidence/06B/PB-02/t3.txt) cùng Lake-DzMYcON5 qua 240 unit và 81 browser trong đó Playwright mất 21,3 phút. Chỉ dùng làm baseline. Benchmark 1–2–2–1 worker qua 16/16 lượt ca Chromium. Trung bình 31,25 → 23,95 giây trên cùng 4 ca.
- Trước sửa `npm.cmd run test:plan -- --scope infra` chọn T2 với toàn bộ unit và 1 worker. Lần đầu sau đổi selector 6 kiểm thử còn đòi chính sách cũ. Đã thay bằng kiểm cụ thể phụ thuộc, trường hợp T3 và chốt lõi. Bổ sung kiểm base, import bắc cầu, cache, isolation và trường hợp thiếu ca. Sửa một dòng whitespace trong hướng dẫn.
- Kế hoạch đóng thử với base `a9f7402` và `3df2ffa` tính cả các thay đổi đã commit, chọn T2. Không thực thi gate gameplay. `npm.cmd run test:t3 -- --list` thu 81 ca, gồm 7 ca độc quyền. Plan/list không tính PASS. Đã so khớp đủ 81 tên theo project, spec và hành trình với log T3. `node node_modules/vitest/vitest.mjs list --json=test-results/unit-inventory.json` thu 240 ca. Cả 65 file src có mapping. Thử tiến trình treo trong môi trường riêng, watchdog 600 ms kết thúc tiến trình và trả lỗi đúng dự kiến.
- Lượt T2 đầu exit 0, qua 18 kiểm thử selector, 58 unit và 14 Chromium. Khi thử cache, mã lệnh Codex thay đổi gây chạy lại phần chuẩn bị. Đã dừng trước browser, bỏ mã định danh tạm khỏi khóa và bổ sung test. Lint phát hiện throw trong finally có thể che lỗi gốc và một phép gán thừa khi sửa. Đã sửa, kiểm riêng file rồi chạy lại T2. Không nới timeout hay hạ AC.
- Bản cuối `npm.cmd run test:plan -- --scope infra` và `npm.cmd run test:changed -- --scope infra` chọn T2, exit 0. [Thời gian và kết quả từng ca](evidence/testing/optimization.json). Static, selector 19/19, typecheck, lint, 58/58 unit trong 5 file và build qua. Vite còn cảnh báo chunk Lake >500 kB. Chromium 12/12 chức năng trong 151,3 giây với 2 worker, 2/2 đo riêng trong 94,6 giây với 1 worker. Không skip hoặc retry. Tổng lệnh 270,59 giây. Gọi lại riêng sau cập nhật hồ sơ mất 3,32 giây, kiểm tĩnh và collection mới, dùng lại PASS cho build, kiểm mã, 5 file unit và 14 ca browser.
- Không chạy T3 mới, không suy ra hiệu năng cả bộ từ mẫu nhỏ. Không mở thêm gate. Giữ 06A/06B PARTIAL, [giới hạn](KNOWN_ISSUES.md) và [bàn giao](../PROJECT_HANDOVER.md). Chờ chủ dự án giao việc.

## 06B · PB-02 · 16/12/2026

Từ `3df2ffa` trên main sạch. Chủ dự án mở rộng ngoại lệ của PB-01 sang PB-02. Đã đồng bộ [roadmap](ROADMAP.md), [nghiệm thu](ACCEPTANCE.md), [phase](../phases/06b-interaction.md), [D69–70](DECISIONS.md) và [bàn giao](../PROJECT_HANDOVER.md).

- [P09–P12, F03, F06, F08, A12](evidence/06B/PB-02/README.md). Một ID cho mỗi cạnh nhấn, một lần áp dụng cho từng lệnh farm. Giữ tick lệnh tức thời. Khi đang thu, kiểm lại ID, lứa, tầm, quyền ghi và sức chứa. Chỉ xác nhận hàng và thêm rau vào giỏ khi ghi đúng snapshot. Giữ khóa câu, preview giao dịch và schema world v5.
- Trước sửa `npm.cmd run test:plan -- --task sub-phase --scope world,hands` dự kiến T2. Sau sửa lên T3 do Lake, FarmSession và App. Typecheck đầu lỗi kiểu phase, test túi đầy phát hiện denied bị đổi thành cancelled. Đã sửa và thử lại. Đo rig phát hiện âm nước sớm 2–5 frame ở 60–144 Hz. Sau chỉnh, [22/22 unit](evidence/06B/PB-02/unit.txt) qua, lệnh phát âm trùng frame chạm trên cả 10 mẫu.
- [Ảnh lượt đầu](evidence/06B/PB-02/failed-first.png) còn hiển thị dự báo như đã cộng đồ, cảnh trống dù lưu lỗi. Dừng T3 đang chạy để sửa. Bản mới ghi rõ sản lượng, hiển thị lại cây trong bản đã lưu, giữ bộ nhớ cho xuất. [Chạy lại riêng ca lỗi](evidence/06B/PB-02/retry.txt) qua 1/1.
- [Lượt T3 trước sửa capture](evidence/06B/PB-02/t3-first.txt) qua 239/239 unit và 79/81 browser. [Thử lại hai ca trượt](evidence/06B/PB-02/retry-both.txt) qua 4/4. Chromium có thể bỏ qua sự kiện mất capture, khiến bình tiếp tục tưới. Nay kiểm capture ngay trước tick. [23/23 unit PB-02](evidence/06B/PB-02/unit23.txt) qua. G02 nay đo camera chính, báo lỗi nếu thiếu ma trận, giữ nguyên so sánh 4 chữ số.
- `npm.cmd run test:changed -- --task sub-phase --scope world,hands` trên Lake-DzMYcON5, [T3 exit 0](evidence/06B/PB-02/t3.txt). Static, 11/11 test bộ chọn, typecheck, lint, 240/240 unit và build qua. 81/81 browser, 1 worker, 21,3 phút. G02 qua, P12 chuột 39,97% và touch giả lập 40%. [Lỗi lưu](evidence/06B/PB-02/after/failed.png) giữ cây, [ghi thành công](evidence/06B/PB-02/after/saved.png) giữ đúng 2 rau sau reload.
- [So ba lượt 60 giây](evidence/06B/PB-02/README.md), FPS trung bình 59,42 → 59,65, p95 16,8 → 16,7 ms, tổng khoảng >100 ms 8 → 4. Còn khung dài lúc chọn cần cả ba lượt. [Khung xới 496 ms](evidence/06B/PB-02/after/impact.jpg) · [Clip tưới](evidence/06B/PB-02/after/water.webm).
- 06A vẫn PARTIAL. Giữ [PA02-01, PA04-01 và K11-03 / P06-02](KNOWN_ISSUES.md), cần máy thật và playtest thường/Giảm rung. Hoàn tất nghiệm thu đầy đủ 06A rồi chờ giao bước tiếp theo. Chưa mở PB-03.

## 06B · PB-01 · 16/12/2026

Từ `0e30cba` trên main, có sẵn thay đổi bốn hồ sơ sống, handover và chứng cứ kiểm lại 06A. Chủ dự án duyệt [D67](DECISIONS.md) cho riêng PB-01. Đã đồng bộ [roadmap](ROADMAP.md), [gate](ACCEPTANCE.md), [06B](../phases/06b-interaction.md) và [backlog 11](../phases/11-qa.md). Giữ các ngưỡng và test cũ.

- **P09–P12.** Nhãn, viền và lệnh dùng chung đích trong tầm 2,5 m. Khi hụt, thử 2° chuột, 4° chạm, kiểm đường nhìn đến đúng điểm. Lệnh cũ không theo sang đích mới. Mất khóa dừng thu. Quay đi khép ghi chú. [D68](DECISIONS.md) giữ Gợi ý dụng cụ tắt sẵn, cho xem trước, cầm rồi mới dùng. Không đổi world v5.
- **Kiểm thử.** `npm.cmd run test:plan -- --task sub-phase --scope world` dự kiến T2, lên T3 trên toàn diff do Lake và FarmSession. Typecheck đầu lỗi đoạn gợi ý trùng, lượt quay lỗi vị trí cấu hình video rồi timeout khi tìm nút cảm ứng ẩn ở desktop. Đã sửa, chạy lại riêng ca trượt qua 1/1. [Log đầu, kết quả kiểm và số đo](evidence/06B/PB-01/README.md).
- **Kết quả tự động.** `npm.cmd run test:changed -- --task sub-phase --scope world` exit 0. [T3](evidence/06B/PB-01/t3.txt) qua kiểm tĩnh, 9/9 bộ chọn, typecheck, lint, 217/217 Vitest, build Lake-CFq3L-ZM và 79/79 Playwright, 1 worker. P09–P12 qua 21 unit và 4 ca Chromium mới. Đã bổ sung ánh xạ PB-01 cho T2. [Test bộ chọn](evidence/06B/PB-01/strategy.txt) qua 10/10 sau khi sửa kỳ vọng unit rời ở T2, lint qua. Đối chiếu danh sách T3 giữ đủ cùng 79 ca, không chạy lại game khi chỉ cập nhật ánh xạ và hồ sơ.
- **Chi phí.** `node tests/movement.mjs pb01-before test-results/pb01-base` và `node tests/movement.mjs pb01-after` exit 0. Ba lượt 60 giây, FPS trung bình lấy trung vị 59,42 → 59,10. Tổng khoảng >100 ms 5 → 7, gồm một khoảng 5,35 giây tại bến. [Điều tra và giới hạn](evidence/06B/PB-01/README.md). Viền thêm một draw tại đèn. Chưa duyệt ngân sách hiệu năng.
- **Còn mở.** PA02-01 FAIL ở phép đo giả lập 60 Hz trên 06A. Độ trễ máy thật, playtest thường/Giảm rung và đánh giá độ tự nhiên PB-01 UNVERIFIED. Chỉ chuyển profiling K11-03 / P06-02 chưa ảnh hưởng trực tiếp đến PB-01 sang 11. Hoàn tất nghiệm thu đầy đủ 06A trước khi đóng. Chưa mở PB-02.

## 06A · Kiểm điều kiện vào PB-01 · 16/12/2026 · PARTIAL

Từ `0e30cba` trên main sạch. Phase 06 DONE. [Đo lại trên Lake-GJcCVuDV](evidence/06A/recheck-0e30cba/README.md) cùng mã bản dựng [PA-04](evidence/06A/PA-04/README.md). Chỉ cập nhật bốn hồ sơ sống, [handover](../PROJECT_HANDOVER.md) và bằng chứng mới. Giữ nguyên game, test và dữ liệu lịch sử.

- **Kiểm tra local PASS** cho `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd run build`, [196/196 unit](evidence/06A/recheck-0e30cba/unit.txt) và [12/12 Chromium](evidence/06A/recheck-0e30cba/browser.txt) có chọn lọc, 1 worker. PA-01 và PA-03 đạt các ca đã chạy. PA-04 qua 6 slot, FOV, nhảy và reset. Có FISH-05 và SAVE-01. `npm.cmd run test:plan` và `npm.cmd run test:changed` trên toàn diff tài liệu và bằng chứng chọn T0, kiểm tĩnh qua. Chưa chạy lại T3.
- **PA-02 · P03 FAIL.** `node tests/camera.mjs verify06a-0e30cba` exit 1. Chuột 30/60 Hz và vuốt 30 Hz đạt. Vuốt 60 Hz giả lập p95 54,8 ms so với 33,33 ms. Cả 36 lần đều đã quá hạn khi nhận sự kiện. Đủ góc cả 144 mẫu. [Đối chứng](evidence/06A/recheck-0e30cba/delivery.json) cho thấy trễ cả trên trang chỉ đổi màu. Giữ đường pointer theo [D66](DECISIONS.md).
- **PA-03a PASS** trong [phép đo WASD](evidence/06A/recheck-0e30cba/controls.json). `node tests/controls.mjs verify06a-0e30cba` exit 0, 40/40, p95 22,7 ms. Lần W đầu 138,5 ms. **K11-01 PASS** trên desktop và touch giả lập, commit sau reload 4,063 và 4,280 giây, còn đủ hai trứng.
- **PA-04 UNVERIFIED** về độ thoải mái. Cần đối chiếu thường và Giảm rung với người chơi, đo vuốt trên Android/iOS thật và tiếp tục kiểm lần xoay đầu, chọn cần. Giữ [PA02-01, PA04-01, K11-03 / P06-02](KNOWN_ISSUES.md). Trước khi đóng 06A phải đạt đủ PA, WORLD, SAVE, FISH và chạy T3. Dừng trước 06B.

## 06A · PA-04 · 15/12/2026 · PARTIAL

Từ `d8cf5de` trên main. Đã dựng hai tay, tư thế nghỉ, mang và sử dụng, chuyển slot, khớp ngón và tay câu dùng chung. [So sánh 6 slot](evidence/06A/PA-04/compare.html) · [Kiểm chứng](evidence/06A/PA-04/README.md). [Cuốc hai tay](evidence/06A/PA-04/compare.html#hoe), [tưới theo đầu vòi](evidence/06A/PA-04/compare.html#water) và [giỏ tạm 60 + 20 giây](evidence/06A/PA-04/compare.html#harvest) chỉ đọc phản hồi hiện có. Tách tài liệu PB-05A và PB-05B. Dừng trước 06B.

Bản `Lake-GJcCVuDV` chạy `test:plan` và `test:changed -- --task sub-phase --scope scene,camera,fishing`. Thay Lake.tsx nâng T2 lên T3. Kiểm tĩnh, bộ chọn 9/9, typecheck, lint, 196/196 unit, build và 75/75 Playwright đạt. Hai lần hái trong build cho 3 cà chua và 2 xà lách. Giỏ trống sau 80 giây chơi, dữ liệu túi còn đủ. FPS trung bình của ba lượt lấy trung vị 59,25 → 59,55. [Camera cảm ứng 60 Hz](evidence/06A/PA-04/metrics/touch60.json) ngoài T3 trượt với p95 48,6 ms, thử lại 52,0 ms. Còn khung dài, thiếu playtest thường/giảm và thiết bị thật. Chưa đóng 06A.

## Hạ tầng kiểm thử trước PA-04 · 15/12/2026

**DONE trong phạm vi hạ tầng** trên main từ `edaffcb`, Node 22.14.0, npm 11.6.4. [Quy trình T0–T3](TEST_STRATEGY.md), [QA](QUALITY_ASSURANCE.md) và [D58–59](DECISIONS.md). Không đổi game, test hiện có, AC, schema hoặc dependency. 06A vẫn PARTIAL. Giữ [PA02-01, K11-03 / P06-02 và giới hạn PA-03](KNOWN_ISSUES.md). Chờ giao việc, chưa mở PA-04.

- Baseline `npm test` qua 172/172, `npm run build` qua. Bốn lượt Playwright Chromium trên cùng 4 ca đều qua, xem [số đo 1 và 2 worker](TEST_STRATEGY.md).
- Thử CLI trong bản Git cục bộ riêng. Markdown untracked có dấu chọn T0, qua kiểm tĩnh. Link hỏng trả exit 1 đúng dự kiến. Stage sửa cast và khai báo fix chọn T1, 43/43 unit ở fishing, camera và movement qua. Thêm sửa unstaged ở animals nâng T2. Đổi tên loop giữ cả hai đường dẫn và nâng T3. So với HEAD~1 nhận đúng base `0294a56`.
- `npm run test:plan` chọn T2 cho diff hạ tầng. `npm run test:changed` exit 0, kiểm tĩnh, 8/8 test bộ chọn, typecheck, lint, 172/172 unit gồm farm clock, save, câu và build qua. Lake-DsCKoUVp trước/sau 993,12 kB, gzip 272,50 kB, vẫn cảnh báo chunk >500 kB. Chromium 1 worker qua 5/5 trong 48,0 s, gồm FISH-05, SAVE-01, loading và PA-01 phím/cần ảo. Log cục bộ `test-results/strategy-final.txt`.
- `npm run test:t3 -- --list` exit 0, thu 56 Chromium, 8 Chrome, 8 Edge. Chỉ kiểm danh sách T3. Sai scope hoặc ép 2 worker ở T3 đều trả exit 1. Không chạy Full E2E, playtest hay đo game trên thiết bị thật cho thay đổi hạ tầng.

## 06A · PA-03 Input & Controls · 15/12/2026

**PARTIAL** từ `0294a56` trên main sạch. Phase 06 DONE theo [roadmap](ROADMAP.md), PA-01/02 đã có trong repo. Không đổi dependency, schema world v5, tốc độ, gia tốc, góc nhìn, FSM câu hay farm clock. [D54–57](DECISIONS.md) · [Bằng chứng, ảnh, clip, lệnh và số đo](evidence/06A/PA-03/README.md) · [Giới hạn](KNOWN_ISSUES.md).

| AC | Kết quả | Đã kiểm |
|---|---|---|
| PA-03a · P01–04, P07–08 | PASS tự động | [Trượt trên bản gốc](evidence/06A/PA-03/baseline.txt), [qua sau sửa](evidence/06A/PA-03/suite.txt). Phím nhấn và nhả giữa tick vẫn tạo một mẫu. Không đợi nhả chuột. Khi kéo liên tục 40/40 mẫu có dịch chuyển, p95 phím → WebGL 22,4 → 17,2 ms, 1 khung. Còn khung dài riêng khi xoay lần đầu. |
| PA-03 · P01–08, WORLD-02/03 | PASS trong phạm vi tự động | Di chuyển, giữ/bật tắt chạy, nhảy có hạn đệm, đổi phím và phát hiện trùng, kế thừa settings v1, khôi phục, rollback lỗi ghi, đổi nguồn, vuốt, đổi bên, 3 và 5 điểm chạm giả lập, lost capture, blur, pause, xoay, reload. P05–06 dùng lại fixture dốc/bậc và collision. |
| PA-01/02, WORLD-01/04, FISH-01–05, SAVE-01–05, farm clock, K11-01 | PASS chức năng tự động | Replay 30/60/90/144, 10 chu kỳ đi–dừng, dốc, bến, FOV, Giảm rung, câu, khóa di chuyển, lưu và phục hồi. Xà lách 4× có bón chín sau 100,272 s. K11-01 qua cả hai input trong 10 s. |
| PA02-01 · P03 | FAIL vuốt 60 giả lập | 144/144 đủ góc ngay ma trận đầu thay đổi. Bản cuối p95 chuột 30/60 là 36,7/21,2 ms, vuốt 48,3/51,9 ms. Vuốt 60 Hz vượt 33,33 ms. Máy thật và playtest thường/giảm UNVERIFIED. |

- Chạy typecheck, lint, test, build và kiểm diff. Unit 159 → 172. Lake 992,75/272,37 → 993,12/272,50 kB gzip. Vẫn cảnh báo chunk >500 kB. Ba lượt 60 giây mỗi bản, trung vị FPS trung bình 59,22 → 59,65, p95 16,8 → 16,7 ms, draw đỉnh 88 → 90. Tạo AudioContext trước HUD nếu trình duyệt cho phép, chỉ phát sau thao tác.
- Mã trong `src/audio/farm.ts`, `src/config.ts`, `src/input/{browser,controls,input}.ts`, `src/persistence/settings.ts`, `src/render/Lake.tsx`, `src/world/interaction.ts`, `src/ui/{App.tsx,Controls.tsx,style.css}`. Test trong `tests/{unit/controls.test.ts,browser/controls.spec.ts,controls.mjs,turns.mjs}`. Cập nhật README, phase 06A, ACCEPTANCE, INTERACTION_MATRIX, PLAYER_EXPERIENCE, TECHNICAL, bốn hồ sơ sống, bằng chứng và PROJECT_HANDOVER.
- Chromium bản đầu 10/10 và 45/45 qua hai lượt. Bản sửa hủy thao tác 21/22, Chrome/Edge 16/16 theo bộ lọc. Ca tưới trượt do lấy mẫu lúc đã đạt 100%. Sửa lịch lấy mẫu, thêm kiểm tra, chỉnh chỗ nút Dừng và nhãn ở 667×375 rồi chạy lại 12/12. Xem [log theo từng build](evidence/06A/PA-03/README.md).
- Bản cuối `Lake-DsCKoUVp` sau chuẩn bị âm thanh, [11/11 Chromium](evidence/06A/PA-03/audio.txt) và [4/4 Chrome/Edge](evidence/06A/PA-03/desktop-last.txt) theo bộ lọc. [Đo riêng](evidence/06A/PA-03/latest/turns.json) còn 2/3 lần xoay đầu vượt 100 ms, 0/27 lần lặp vượt 100 ms.
- Dừng sau PA-03. Chờ giao việc kiểm thiết bị thật, playtest và theo dõi khung dài. [PA-04](evidence/06A/PA-04/README.md) đã có trong build, còn kiểm chứng.

## Tải cảnh ban đầu sau PA-02 · 15/12/2026

**Đã xử lý lỗi hiển thị và tối ưu trên máy thử**. Công việc riêng sau PA-02 từ `e38f6d4`. Không triển khai PA-03 hoặc phase 11. [Báo cáo, ảnh và phép đo](evidence/06A/initial-load/README.md) · [D52–53](DECISIONS.md).

- Production không gắn Playwright, trung vị ba lượt mở mới 20,792 → 3,433 s, reload 15,970 → 2,405 s. Development 14,015 → 4,947 s và 11,312 → 3,706 s. Mỗi môi trường có đối chứng bật Debugger và tracing. Cả 24 lượt bản cuối cho thấy HUD sau khung chính. Các mẫu có độ phân tán lớn.
- Dùng chung texture cùng seed, giảm tắc khi tạo canvas và biên dịch sớm shader cảnh tĩnh. Giữ đầy đủ cảnh, bóng, phản chiếu, di chuyển, góc nhìn, tương tác, farm clock và world v5. Đã sửa thêm lỗi mất phím đầu sau khi HUD hiện. Không đổi thời hạn kiểm thử.
- Trước và sau, `npm run typecheck`, `npm run lint`, `npm test` (159/159), `npm run build` qua. Còn cảnh báo chunk Lake >500 kB, 992,19 → 992,75 kB, gzip 272,13 → 272,37 kB. Tổng transfer trên tuyến đi 380.127 → 380.448 B.
- Chromium bản trung gian 45/52, chạy lại [7/7 ca trượt](evidence/06A/initial-load/retry.txt) trên bản cuối đều đạt. [9/9 ca riêng](evidence/06A/initial-load/player.txt) gồm PA-01, PA-02, khởi động, focus và WebGL đạt. Lượt đầy đủ có 5/5 câu, SAVE-01–05 qua, xà lách 4× chín sau 100,219 giây. Không coi các lượt tách là một lượt 52/52 trên cùng build.
- Chrome và Edge 11/12 → [12/12](evidence/06A/initial-load/browsers.txt). [Chăm gà desktop, FISH-05 và SAVE-01–05](evidence/06A/initial-load/save.txt) đạt 7/7 bản cuối. K11-01 đã qua cả hai input với hạn 10 giây, ghi xong sau 3,954 s trên desktop và 5,129 s trên touch giả lập.
- Sửa `src/render/{Lake.tsx,batch.ts,garden.ts,structures.ts,shore.ts,terrain.ts}`, `src/ui/App.tsx`, `tests/browser/{support.ts,loading.spec.ts,scene.spec.ts,camera.spec.ts,farm.spec.ts}`, thêm `tests/loading.mjs` và `tests/loading-profile.mjs`. Cập nhật TECHNICAL, bốn hồ sơ sống, bằng chứng và PROJECT_HANDOVER.
- Chưa xác nhận độ trễ vuốt trên máy thật. Vẫn có khung hình dài, xem K11-03. Chờ giao việc tiếp.

## 06A · PA-02 Immersive Camera · 15/12/2026

**PARTIAL** trên `main` từ `e38f6d4` sạch. Xác nhận 06 DONE, PA-01 đã có trong repo. Giữ giới hạn tick, di chuyển, ray, FSM câu, farm clock, save world v5 và dependency. [D49–51](DECISIONS.md) · [Ảnh, clip và số đo](evidence/06A/PA-02/README.md) · [Giới hạn](KNOWN_ISSUES.md).

| AC | Kết quả | Bằng chứng |
|---|---|---|
| PA-01 · P01–07, WORLD-01 | PASS trong phạm vi kiểm lại | [Replay](../tests/unit/movement.test.ts) 600 tick, 30/60/90/144 FPS, 10 lần đi–dừng, [tuyến](../tests/unit/world.test.ts) và hai ca browser bàn phím/stick ở bến đều qua. Không đổi vận tốc, hãm, tiếp xúc hay giới hạn dốc/bậc. |
| PA-02 · P01–07, WORLD-02–03 | PASS chức năng tự động | [Unit](../tests/unit/camera.test.ts) kiểm góc không trễ tick ở 30/60/90/144 FPS, spike 250 ms, va trần, khoảng hở tường, nhịp bước, gia tốc, đáp, thở và tắt offset. [Chromium](../tests/browser/camera.spec.ts) kiểm view/projection, đứng yên, reset, 65/70/90°, mở góc khi chạy, Giảm rung và reload. Không tự đổi Assist. |
| PA-02 · P03 | PARTIAL | [Đo riêng](evidence/06A/PA-02/README.md) 36 mẫu mỗi loại và mỗi nhịp. Đủ góc ngay frame đổi hướng ở 144/144 mẫu trên bản cuối. Chuột 30/60 p95 34,6/21,2 ms, vuốt giả lập 30/60 p95 49,3/52,6 ms. Vuốt 60 trượt ngưỡng 33,33 ms cả trước và sau sửa. |
| WORLD-04, FISH-01–05, C01–05, SAVE-01–05, farm clock | PASS tự động trong phạm vi | 5/5 câu, 8/8 inventory, 10/10 farm, 7/7 depth, scene 14/14. Xà lách ở 4× chín sau 99,778 s. Giữ chọn đích và cung ném, kiểm huỷ, mất focus, khóa ở bến, pending, backup, import, đa thẻ, 6 viewport và ba ngón. |
| AN-06 · K11-01 | FAIL hồi quy | Animals 1/3. Khi tải lại sau chăm gà, không thấy revision tăng trong 10 s trên desktop và touch. Đọc muộn còn đủ hai trứng. Giữ nguyên kiểm tra và bằng chứng cũ. |

### Lệnh, tệp và giới hạn

- Windows, Node 22.14.0, npm 11.6.4. Trước và sau chạy `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `git diff --check` đều exit 0. Vitest 151/151 → 159/159. Lake-DhPs4UiX 989,98/271,39 kB gzip → Lake-BEB_P7oH 992,19/272,13 kB gzip. Còn cảnh báo chunk >500 kB và Git LF/CRLF. Đã sửa kiểu đọc ma trận WebGL và nhãn truy cập hai thanh trượt.
- Từ các thư mục riêng `test-results/pa02-*`, chạy `../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --output=run --reporter=list --project=chromium`. [Baseline](evidence/06A/PA-02/base.txt) thêm `-g "PA-01|chicken care|desktop movement"` 6/6 exit 0. Kiểm riêng camera lần đầu 1/4 exit 1, sau sửa nhãn 4/4 exit 0. [Toàn bộ Chromium](evidence/06A/PA-02/chromium.txt) 49/51 trong 29,7 phút, exit 1.
- Nguồn trong `src/config.ts`, `src/core/{camera,preview}.ts`, `src/input/input.ts`, `src/persistence/settings.ts`, `src/render/{Lake.tsx,tackle.ts}`, `src/ui/{App.tsx,style.css}`. Test trong `tests/unit/camera.test.ts`, `tests/browser/{camera,scene}.spec.ts`, `tests/camera.mjs`. Cập nhật README, TECHNICAL, bốn hồ sơ sống, PROJECT_HANDOVER và thư mục bằng chứng PA-02.
- [Desktop](evidence/06A/PA-02/desktop.txt) thay project bằng `--project=chrome --project=edge`. Exit 1, 11/12. Chrome hết 15 s chờ WebGL trước LIFE-01, Edge 6/6. [Chạy lại](evidence/06A/PA-02/retry.txt) `--project=chrome -g "LIFE-01" --repeat-each=2` 2/2 exit 0, không đổi timeout.
- [So chi phí](evidence/06A/PA-02/README.md) bằng `node tests/movement.mjs pa02-control test-results/pa02-original` và `node tests/movement.mjs pa02-result`, exit 0. Ba lượt 60 s mỗi bản, trung vị FPS trung bình 59,37 → 59,30, p95 16,7 → 16,7 ms. Còn khung dài khi xoay lần đầu và chọn cần. `node tests/camera.mjs pa02-final` exit 1 vì vuốt 60.
- Chưa xác minh máy Android/iOS thật, độ trễ vật lý, nghe và rung thực, playtest độ mỏi/chóng mặt, profiling dài hạn hoặc QA-01. Dừng sau PA-02, chờ giao việc về độ trễ vuốt và K11-01. Chưa làm PA-03.

## 06A · PA-01 Realistic Player Movement · 15/12/2026

**PARTIAL** trên `main` từ `a9f7402` sạch. 06 DONE theo hồ sơ lịch sử, hồi quy hiện tại còn K11-01. Không đổi dependency, schema, tick, balance farm, FSM hoặc góc camera. [Quyết định D46–48](DECISIONS.md), [giới hạn](KNOWN_ISSUES.md), [ảnh, clip, số đo](evidence/06A/PA-01/).

| AC và tương tác | Kết quả | Minh chứng |
|---|---|---|
| PA-01 · P01–03 | PASS mô phỏng | Trước sửa, 30 tick tiến, 30 lùi, 36 nghỉ bằng Input và move. Vận tốc Z từ −2,65 sang +2,65 m/s ở tick 31, về 0 ở tick 61. Sau sửa đạt tốc độ đi ở tick 12, dừng sau 10 tick (166,67 ms, 0,19875 m). 10 chu kỳ không trôi trong 60 tick nghỉ. Kiểm tra joystick một nửa, chéo, chạy → đi, quay 180°. |
| PA-01 · P01–06 | PASS mô phỏng | [Replay 10 giây](../tests/unit/movement.test.ts) ở 30/60/90/144 FPS, 600 tick mỗi lượt, không bỏ bước. Cùng pose và danh sách tiếp xúc, sai lệch 0 m và 0°, giới hạn 0,05 m và 0,5°. XZ cuối (1,31096, −4,95435), 19,60698 m có nền, 15 bước, 2 đáp. Spike 250 ms chạy 5 tick, bỏ 10. |
| PA-01 · P04–06 | PASS fixture | Bậc 0,179/0,180/0,181 m, dốc 24,9/25/25,1°, trượt ngang và chéo, kiểm trần, rơi 0,25 m, nhảy sát bến, chặn cổng, không cộng bước trên không hoặc khi bị chặn. Mặt thế giới vẫn phẳng. |
| WORLD-01, phần tuyến WORLD-03 | PASS | [Test](../tests/unit/world.test.ts) giữ các ca hình học và thêm điều khiển qua Input → move, không đặt lại vị trí giữa các chặng. Đi hai chiều quanh hồ. Thời gian mô phỏng tới nhà 2,47 s, bến 6,62 s, vườn 9,33 s, kính 14,62 s, sân 16,90 s, kho 12,37 s, quầy 6,47 s, đồng 19,98 s, ghế 38,57 s. Chưa tính thời gian người chơi tìm đường. |
| WORLD-02–04, FISH-01–05, SAVE-01–05, farm clock | PASS tự động trong phạm vi | [Chromium](evidence/06A/PA-01/chromium.txt) scene 14/14, depth 7/7, farm 10/10, câu 5/5, inventory 8/8. Xà lách ở 4× chín sau 100,088 s. Có kiểm khóa di chuyển và nhảy khi câu, pending, đa thẻ, backup, thay thế, focus, context, 6 viewport và ba ngón giả lập. |
| AN-06 · K11-01 | FAIL hồi quy touch | Animals 2/3. [Trước](evidence/06A/PA-01/base.txt) và [sau](evidence/06A/PA-01/chromium.txt) đều có một lần chờ revision quá 10 giây. Giữ riêng kết quả Phase 06 lịch sử. |

### Kiểm tra và phạm vi

- Windows, Node 22.14.0, npm 11.6.4. Trước sửa `npm run typecheck`, `npm run lint`, `npm test` (136/136), `npm run build`, `git diff --check` đều exit 0. Chromium lọc `-g "chicken care"` exit 1, desktop qua, touch giả lập 38 → 38 trong 10 s. Bản build cũ giữ riêng để đối chiếu.
- Sau sửa, cùng năm lệnh exit 0, Vitest 151/151 trong 12 file. Đã sửa sai khác −0 ở vận tốc khi nghỉ và lỗi kiểu của log tiếp xúc, ma trận test. Build `Lake-DhPs4UiX.js` 989,98 kB / 271,39 kB gzip so với `Lake-DdxQUiG7.js` 988,90 / 270,91. Vẫn cảnh báo chunk >500 kB.
- Trong thư mục riêng `test-results/pa-*`, chạy `../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --output=run --reporter=list --project=chromium`, exit 1, 46/47 ca hiện hữu trong 26,4 phút. Không bỏ test, không đổi thời hạn hoặc điều kiện tăng revision.
- [Lượt riêng](evidence/06A/PA-01/extra.txt) thêm `-g "PA-01|chicken care"`, exit 1. PA-01 P01/P02/P04/P07 qua 2/2 bằng bàn phím (có Shift) và stick giả lập, kiểm bến, dừng, nhảy, đáp, reset và ngắt khi đang đi. Chạy touch thuộc PA-03. Hai ca K11-01 trượt. Đọc sau lỗi thấy revision tăng và đủ trứng, xem [timeline](KNOWN_ISSUES.md).
- [Desktop](evidence/06A/PA-01/desktop.txt) thay project bằng `--project=chrome --project=edge`, exit 0, 12/12 trong 4,8 phút. Mỗi trình duyệt chạy 6 ca theo bộ lọc của dự án.
- [So hiệu năng và clip](evidence/06A/PA-01/README.md) bằng `node tests/movement.mjs pa-control test-results/pa-original` và `node tests/movement.mjs pa-after`, exit 0. Trung vị ba lượt 60 s của FPS trung bình 58,44 → 59,49, p95 16,8 → 16,8 ms, đỉnh draw 87 → 87. Phản chiếu tăng 9,6% số frame do còn di chuyển khi hãm. Vẫn có khoảng >100 ms. Không kết luận đạt ngân sách toàn game.
- Nguồn thay đổi gồm `src/core/preview.ts`, `src/world/{layout,navigation,ground}.ts`, `src/input/{browser,input}.ts`, `src/render/Lake.tsx`, `src/fishing/cast.ts`. Test trong `tests/unit/{movement,input,world}.test.ts`, `tests/browser/{support,animals.spec,movement.spec}.ts`, `tests/movement.mjs`. Kiểm tra tốc độ tối đa sau tăng tốc và so từng tick chéo. Helper browser nhả sớm theo quãng hãm và đọc ma trận WebGL đến khi đứng yên, giữ đích và kỳ vọng nghiệp vụ. Hồ sơ gồm PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST, PROJECT_HANDOVER và thư mục bằng chứng mới.
- Chưa có người chơi đánh giá độ trượt, mỏi hay chóng mặt. Android/iOS thật, độ trễ vật lý, nghe duyệt, QA-01 và stress dài UNVERIFIED. Dừng sau PA-01, chờ giao xử lý phần còn mở. Chưa làm PA-02.

## Development Kit 1.1 · kiểm toán tài liệu · 15/12/2026

Mốc main `6cbf4ab` sạch trước khi làm. Chỉ cập nhật Markdown. Không mở phase gameplay hoặc thay kết quả lịch sử bên dưới. Xem [audit](PROJECT_AUDIT.md), [roadmap](ROADMAP.md), [D41–45](DECISIONS.md), [phát hiện](KNOWN_ISSUES.md) và [bàn giao](../PROJECT_HANDOVER.md).

| Kiểm tra | Kết quả chạy lại |
|---|---|
| Windows, Node 22.14.0, npm 11.6.4 | `npm run typecheck`, `npm run lint`, `npm test` và `npm run build` exit 0. Vitest 136/136, 11 file. Lake-DdxQUiG7.js 988,90 kB / 270,91 kB gzip, cảnh báo chunk >500 kB. |
| Chromium headless 160.0.8195.19, ANGLE D3D11 Intel Iris Xe | Từ `test-results/kit11` chạy `../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --project=chromium --output=run --reporter=list`. Exit 1, **45/47** trong 24,4 phút. Scene 14/14 gồm 6 viewport, ma trận camera, reset, đa chạm, mất context. Farm 10/10 gồm xà lách 4× chín sau 99,86 s. Depth 7/7, fishing 5/5, inventory 8/8, animals 1/3. |
| Hai ca FAIL trên lượt đầy đủ | [animals.spec.ts](../tests/browser/animals.spec.ts) dòng 143. Sau reload, revision không tăng trong 10 s, desktop 39 → 39, touch giả lập 36 → 36. Đã kiểm hai trứng và dọn trước reload. Các assertion nội dung sau đó chưa chạy. Chưa thể kết luận mất dữ liệu. |
| Chạy lại riêng | Từ `test-results/kit11-retry` chạy cùng lệnh thêm `-g "chicken care"`. Exit 1, 0/2 PASS. Lặp lại lỗi dòng 143 sau 10 s với revision 39 → 39 trên desktop và 38 → 38 trên touch giả lập. Ghi K11-01, tách trạng thái hồi quy hiện tại PARTIAL khỏi gate 06 lịch sử. |
| Chẩn đoán desktop | Từ `test-results/kit11-trace` chạy cùng lệnh thêm `-g "desktop.*chicken care" --trace=on`. Exit 1, 0/1. Hai lần đọc sau reload cùng snapshot đã lưu (revision 37, 2 trứng). Lệnh evaluate thứ hai mất 9,93 s. [K11-01 và timeline](KNOWN_ISSUES.md) ghi rõ giới hạn. Trace tạm trong thư mục run, không đưa vào Git. |
| Quan sát dist | Đã xem ảnh hiên, cổng, vuốt gà, xén len và kéo cá từ lệnh trên. [Mô tả khung hình](PROJECT_AUDIT.md). Mẫu vườn 1366×768 DPR 1 có 102 khoảng rAF trong 2.216,7 ms, trung bình 46,01 FPS, trung vị 59,88, p95 16,8 ms, đỉnh 450 ms, draw 142/142. Kiểm tra ngắn, không thay mốc [60 s](PERFORMANCE_BUDGET.md). |

**Tài liệu 1.1 đã hoàn thành**. Kiểm tra Markdown bằng Node tại máy gồm đường dẫn nội bộ, bảng, mã AC và dependency 22 bước, cặp hàng 116 ID tương tác, đối chiếu lịch sử 00–06 với HEAD. Kiểm phạm vi bằng `git status --porcelain --untracked-files=all`, `git diff --check` và `git diff --exit-code -- src public tests reference docs/evidence package.json package-lock.json playwright.config.ts vite.config.ts tsconfig.json`. Không đổi mã hoặc bằng chứng cũ. Hồi quy game vẫn PARTIAL theo K11-01.

Chưa chạy Chrome/Edge trong lượt này, chưa chơi thử thủ công, nghe duyệt, quay clip, thử máy Android/iOS thật, live weather, QA-01–05 hay đo tách CPU/GPU. Dừng ở tài liệu, chờ giao việc. Khi có phép, kiểm lại baseline rồi bắt đầu PA-01.

## Phase 00 · Project Initialization & Foundation · 14/12/2026

Baseline trước triển khai gồm 33 tệp Markdown, trong đó có 4 tệp reference/fishing được giữ nguyên. Không có source, asset, lockfile, script, build hoặc screenshot để chạy so sánh. `git status --short --branch` trả về `not a git repository`. Không tạo commit, không deploy. Dùng Node 22.14.0, npm 11.6.4 và Windows.

| AC | Kết quả | Minh chứng |
|---|---|---|
| INIT-01 | PASS | [Kiến trúc](TECHNICAL.md), [quyết định](DECISIONS.md), [manifest](ASSET_MANIFEST.md) và baseline trên |
| INIT-02 | PASS | Typecheck, lint, Vitest, Vite build, Vite dev và preview chạy được |
| INIT-03 | PASS | Kiểm tra 30/60/90/144 FPS bằng thời gian giả lập, tick 60/4/1 Hz, giới hạn 5 bước, drag, WASD, stick và swipe đồng thời, pointercancel, reset, blur và visibilitychange |
| INIT-04 | PASS | Kiểm tra namespace, snapshot, revision, lỗi schema, migration, reload cài đặt camera và giữ nguyên dữ liệu hỏng |
| INIT-05 | PASS | WebGL2 hiển thị trong 6 viewport, kiểm tra ma trận camera, fallback thiếu WebGL2, mất context và tải lại, fullscreen |

### Kết quả lệnh

| Lệnh | Kết quả |
|---|---|
| `npm run typecheck`, `npm run lint` | PASS, exit 0, không có lỗi hay cảnh báo ESLint |
| `npm test` | PASS 16/16, 3 file Vitest |
| `npm audit --audit-level=high` | 0 lỗ hổng do npm báo tại thời điểm chạy |
| `npm run build` | PASS, dist tĩnh. Chunk Lake 928,40 kB minify / 246,63 kB gzip (`Lake-Dakd4vcf.js`), cảnh báo vượt ngưỡng 500 kB |
| `npm run test:e2e`, `npm run test:desktop` | 12/12 Chromium và 4/4 Chrome/Edge sau khi sửa favicon |
| `npx playwright test` | PASS 16/16 trên build cuối sau khi chuyển shadow map sang PCF |
| Vite createServer và preview qua Node + Playwright Chrome | PASS cả hai, WebGL 2 có chương trình shader hoạt động, không lỗi console. Cảnh báo THREE.Clock và bỏ bước khi khởi tạo ở dev được ghi trong KNOWN_ISSUES |

### Môi trường và ảnh từ dist

- Chromium 160.0.8195.19 headless dùng ANGLE SwiftShader. [1920×1080](evidence/00/1920x1080.png), [1366×768](evidence/00/1366x768.png), [1024×768](evidence/00/1024x768.png). Giả lập cảm ứng [844×390](evidence/00/844x390.png), [667×375](evidence/00/667x375.png), [390×844](evidence/00/390x844.png).
- [Chrome 158.0.8127.108](evidence/00/chrome-1366x768.png) và [Edge 159.0.4402.55](evidence/00/edge-1366x768.png) headless dùng ANGLE D3D11 trên Intel Iris Xe. Mỗi trình duyệt kiểm tra cảnh ở 1366×768 và luồng camera, pause, cài đặt rồi reload.
- Đo nhanh Chrome preview, 1366×768, DPR 1, đứng yên ở vị trí đầu. Sau 1,5 giây làm nóng, 569 khoảng requestAnimationFrame trong 10 giây cho trung vị 59,9 FPS và p95 16,8 ms. Tổng transferSize trang và tài nguyên 320.278 B. Đây là nhịp trình duyệt của cảnh thử, chưa phải benchmark QA-01.
- UNVERIFIED trên Android/iOS thật, performance stress, farm clock gameplay, save world và FSM câu cá. Các mục này chưa có trong Phase 00. [Vấn đề còn theo dõi](KNOWN_ISSUES.md).

### Tệp được tạo hoặc thay đổi

- Công cụ và entry gồm `.gitignore`, `package.json`, `package-lock.json`, `index.html`, `public/lake.svg`, `tsconfig.json`, `eslint.config.js`, `vite.config.ts`, `playwright.config.ts`.
- Mã trong `src/` gồm `config.ts`, `main.tsx`, `core/{loop,preview}.ts`, `input/{browser,input}.ts`, `persistence/{save,settings}.ts`, `render/{Lake,Deck}.tsx`, `render/{shore,sky}.ts`, `ui/App.tsx` và `ui/style.css`.
- Kiểm thử trong `tests/unit/{input,loop,save}.test.ts`, `tests/browser/scene.spec.ts` và 8 ảnh trong `docs/evidence/00/`.
- Tài liệu gồm AGENTS.md, README.md, phases/{00-audit,01-world,04-fishing}.md và docs/{GAME_DESIGN,TECHNICAL,ROADMAP,ACCEPTANCE,FISHING,PROGRESS,DECISIONS,KNOWN_ISSUES,ASSET_MANIFEST}.md.

Dừng tại gate 00, chờ xác nhận trước Phase 01. Đề xuất kiểm tra tỷ lệ và tuyến đi bộ trên mặt bằng 150×150 m, sau đó nối collision, raycast và hotbar vào input chung. Chưa triển khai các phần này.

## Phase 01 · Farm World & Interaction · 14/12/2026

Trạng thái DONE theo gate hiện tại. Baseline Git `d0246ab`, cây làm việc sạch khi bắt đầu. Đã chạy lại Phase 00 trên Node 22.14.0, npm 11.6.4, Windows. Typecheck, lint, 16/16 unit, build và 16/16 Playwright đều PASS. Giữ nguyên ảnh Phase 00, persistence, loop, reference và lockfile. Sau báo cáo, chủ dự án cho phép commit Phase 01 và push lên `origin/main`. Không deploy.

| AC | Kết quả | Cách kiểm tra và kết quả |
|---|---|---|
| WORLD-01 | PASS | Dùng travel với mặt bằng thật, đi từ hiên đến 9 đích, dọc mọi nhánh đường và quanh hồ hai chiều. Kiểm tra mép bến, đi từ đường vòng vào bờ, bốn biên, trượt theo tường và nhảy. Không xuyên hoặc rơi trong các ca này. [Test](../tests/unit/world.test.ts) |
| WORLD-02 | PASS trên giả lập | Chromium CDP giữ joystick, vuốt và chạm nút thứ ba để tắt đèn. Kiểm tra đổi dụng cụ, cancel, dừng sau pointercancel và reset. Kiểm tra ma trận camera trong WebGL, không dùng API dịch chuyển nội bộ. [Test](../tests/browser/scene.spec.ts) |
| WORLD-03 | PASS | Đường nối được các khu trong mục tiêu 60 giây, xoay tự do, giới hạn pitch, chỉnh độ nhạy, dừng và reset. Nhắm đúng cả 24 ô trong tầm 2,5 m, kiểm tra che khuất và đặt lại slot. Khoảng nước thẳng trước bến liên tục từ 3 đến 25 m. [Ảnh](evidence/01/) |
| WORLD-04 | UNVERIFIED | Đặc tả 01 hoãn regression đến khi có FSM ở Phase 04. Kiểm tra hành lang mặt nước chỉ xác nhận hình học. |

### Lệnh và evidence

| Lệnh | Kết quả thực |
|---|---|
| `npm run typecheck`, `npm run lint` | PASS, exit 0. Đã khai báo đúng môi trường Node và trình duyệt của script chụp ảnh sau lỗi no-undef |
| `npm test` | PASS 34/34 trong 4 file, gồm hợp đồng save và hồi quy input, fixed loop |
| `npm run build` | PASS. Vite tạo `Lake-AjfcDK1d.js` 944,45 kB / gzip 253,68 kB. Cảnh báo chunk >500 kB |
| `npx playwright test` | PASS 20/20 trên dist. Chromium 160.0.8195.19 có 14 ca, Chrome 158.0.8127.108 và Edge 159.0.4402.55 mỗi trình duyệt 3 ca. WebGL2 ANGLE D3D11 Intel Iris Xe. Giữ kiểm tra WebGL fallback, context loss/reload, fullscreen, focus, settings. Lần đầu với GPU 19/20, sửa lỗi 667×375 rồi kiểm tra lại |
| `node tests/capture.mjs` | Chrome headless qua Vite preview, chụp hành trình từ input, đo bằng requestAnimationFrame và đếm bốn lệnh draw WebGL2. [Số đo gốc](evidence/01/metrics.json) |

Thời gian đi ước tính từ độ dài tuyến đã kiểm tra chia cho 2,65 m/s, không chạy, không cộng thời gian quay hoặc dừng xem. Nhà 2,26 s, quầy 6,19 s, bến 6,42 s, vườn 9,06 s, kho 12,11 s, nhà kính 14,34 s, sân và chuồng 16,64 s, đồng cỏ 19,76 s, ghế phía bắc 38,34 s. Có thể in lại bằng `npx vitest run tests/unit/world.test.ts --reporter=verbose --disableConsoleIntercept`.

- Cảnh chơi ở 1366×768 trên Chrome gồm [bến](evidence/01/dock.png), [nhìn về nhà](evidence/01/cabin.png), [tắt đèn](evidence/01/lantern.png), [vườn](evidence/01/garden.png), [nhắm ô đất](evidence/01/plot.png), [kho](evidence/01/storage.png), [bàn dụng cụ](evidence/01/workbench.png), [sân gà](evidence/01/yard.png).
- Ảnh viewport Chromium gồm [1920×1080](evidence/01/1920x1080.png), [1366×768](evidence/01/1366x768.png), [1024×768](evidence/01/1024x768.png), [844×390](evidence/01/844x390.png), [667×375](evidence/01/667x375.png), [390×844](evidence/01/390x844.png). Đối chiếu [Chrome](evidence/01/chrome-1366x768.png) và [Edge](evidence/01/edge-1366x768.png).

### Số đo Chrome, 1366×768, DPR 1

Sau khi có draw call, đợi thêm 2,5 s trước khi đo. Tổng transferSize cho navigation và resource là 331.336 B. Khoảng frame tính theo requestAnimationFrame của trình duyệt. Draw call tính cả lượt phản chiếu nếu có.

| Cảnh | Khoảng frame | FPS trung vị / trung bình | p95 ms | Draw trung vị / cao nhất |
|---|---|---|---|---|
| Hiên, 10 s | 600 | 59,9 / 60,0 | 16,8 | 47 / 85 |
| Đi ra bến, 6 s | 360 | 59,9 / 60,0 | 16,9 | 68 / 85 |
| Trên bến, 10 s | 586 | 59,9 / 58,6 | 17,0 | 27 / 44 |

### Thay đổi và giới hạn

- Mã gồm `src/config.ts`, `core/preview.ts`, `input/{browser,input}.ts`, `world/{layout,navigation,interaction}.ts`, `render/{Lake,Deck}.tsx`, `render/{batch,structures,terrain,nature,shore}.ts`, `ui/{App.tsx,style.css}` dưới src.
- Công cụ và kiểm thử gồm `playwright.config.ts`, `tests/unit/{input,world}.test.ts`, `tests/browser/scene.spec.ts`, `tests/capture.mjs`, `docs/evidence/01/`.
- Hồ sơ gồm README, TECHNICAL, PROGRESS, [DECISIONS D12–15](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md).
- Không có blocker của WORLD-01–03. Android/iOS thật, stress QA-01, save world, farm clock gameplay và câu cá còn UNVERIFIED. Đồ họa hiện tại cần duyệt, đặc biệt tán thông gần và độ sáng kho. Chưa triển khai trồng, nuôi hay giao dịch. Dừng sau Phase 01, chờ đánh giá trước khi nhận Phase 02.

## Phase 02 · Farming System · 14/12/2026

Baseline Git `fa40809` trên main, cây làm việc sạch trước triển khai. Windows, Node 22.14.0, npm 11.6.4. Đã chạy lại Phase 01, typecheck, lint, 34/34 unit, build và 20/20 Playwright đều PASS. Không thay đổi package, lockfile, tọa độ, collision, camera, Player Controller hay ảnh 00/01. Sau báo cáo, chủ dự án yêu cầu commit Phase 02 và push lên `origin/main`. Không deploy hoặc thực hiện Phase 03.

| AC | Kết quả | Bước kiểm tra và thực tế |
|---|---|---|
| FARM-01 | PASS | Dùng cuốc → chọn giống → gieo → tưới và bón → giỏ. Kiểm tra gieo trước xới, gieo chồng, thiếu hạt, bón lặp, hái non, ô 13 và hủy nhổ. Lệnh sai giữ nguyên kho và cây. Nhổ chỉ sau xác nhận. |
| FARM-02 | PASS | So sánh tick 30/60/144 FPS, tốc độ 1×/2×/4×, ngưỡng ẩm 20, đất khô 0,25× và bón +20%. Kiểm tra pause, nạp snapshot cũ và reload không cộng thời gian offline. Xà lách hoàn thành một vụ trong browser. |
| FARM-03 | PASS ngoài trời | Test đầu vào mưa +8, chuyển sang nóng −1,5 và thường −1 điểm/phút, clamp 100. Chỉ 12 ô ngoài trời có mô phỏng. Test đối chứng nhà kính UNVERIFIED, hoãn đúng gate tới Phase 06. Chưa nối thời tiết live. |
| FARM-04 | PASS | Nhấn E hai lần trên xà lách chín rồi reload. Kho +2 và ô về đất đã xới. Chạm đúp trên vụ thật cũng chỉ nhận 2. Kiểm tra snapshot trước và sau giao dịch. |
| FARM-05 | PASS | Xà lách 8 phút cho 2, cà rốt 12 phút cho 3 rồi về đất đã xới. Cà chua 18 phút, hai lần tái sinh 8 phút ở tốc độ chuẩn, mỗi lượt 3 quả, tổng 9. Kiểm tra trước hạn 1 giây và kết thúc lượt 3. |
| FARM-06 | PASS chức năng trên desktop và giả lập | 4 mesh mỗi giống, đổi ở 25/55/100%, cây chín không hỏng. Có phản hồi đất, dụng cụ, hạt, giọt, thu hoạch, HUD và Web Audio. Chọn, giữ tưới và dịch joystick qua hai luống, pointercancel dừng tưới. Độ thoải mái khi chơi dài và điện thoại thật UNVERIFIED. |
| FARM-07 | PASS | 4 ô túi giữ vật tư, 20 ô còn lại có 1.979 xà lách. Thử thêm 2 khi chỉ còn chỗ cho 1, từ chối toàn bộ và giữ cây. Tại 1.978, nhận đủ 2. [Ảnh cảnh báo](evidence/02/full.png). |

### Ảnh và số đo

- **Một vụ liên tục**, Chromium giả lập cảm ứng 844×390. Đi tới vườn qua phím di chuyển, vuốt để nhắm, chạm để xới, gieo xà lách, bón và tưới. Bật 4× qua menu. Tính từ khi tiếp tục, [vừa gieo](evidence/02/live-seeded.png), [nảy mầm sau 24,889 s](evidence/02/live-sprout.png), [đang lớn sau 54,778 s](evidence/02/live-growing.png), [hái được sau 99,505 s](evidence/02/live-mature.png). Độ ẩm từ 40% còn 33%. Dùng Farm Clock thật, không chỉnh đồng hồ hệ thống hay can thiệp thời gian trong game.
- **So sánh ba giống** ở 1366×768. [Đã gieo](evidence/02/seeded.png), [nảy mầm](evidence/02/sprout.png), [đang lớn](evidence/02/growing.png), [chín](evidence/02/mature.png). Playwright nạp các ô do `act` và `advance` tạo trước vào IndexedDB kiểm thử để ba giống ở cùng giai đoạn. Ảnh WebGL từ dist, không chỉnh renderer hay dịch chuyển nội bộ. [Xới đất](evidence/02/till.png), [tưới](evidence/02/water.png), [túi và tốc độ](evidence/02/bag.png), [chọn giống cảm ứng 667×375](evidence/02/touch-seeds.png).
- `npx vitest run tests/unit/plants.test.ts --reporter=verbose --disableConsoleIntercept` PASS 3/3. Số tam giác cây chín mỗi luống theo hình học nguồn lần lượt 40.320 xà lách, 74.144 cà rốt và 37.096 cà chua. Chưa đo stress hoặc FPS thiết bị thật.
- `npx playwright test --project=chromium -g "garden overview" --reporter=list` PASS 1/1. [Toàn cảnh 12 ô chín](evidence/02/garden.png) dùng snapshot tạo từ tick. Đứng yên ở lối vào trên Chromium 1366×768, DPR 1. Sau 2,5 giây làm nóng, 601 khoảng requestAnimationFrame trong 10.016,3 ms, FPS trung vị 59,88, trung bình 60,00, p95 16,8 ms. Đây là nhịp trình duyệt desktop trong cảnh này, chưa phải QA-01.

### Kiểm thử và tệp

- `npm run typecheck`, `npm run lint`, `npm test` PASS 51/51 trong 7 file. `npm run build` PASS, `Lake-DJA34bWQ.js` 953,44 kB minify, 257,14 kB gzip, còn cảnh báo chunk trên 500 kB. `git diff --check` không lỗi, Git có cảnh báo chuyển LF sang CRLF trên Windows.
- `npx playwright test --project=chromium -g "live farm" --reporter=list` PASS 1/1 trong 2 phút. Kiểm tra nguồn âm được khởi chạy trên AudioContext đang chạy, chưa duyệt âm bằng nghe thử.
- `npx playwright test --grep-invert "live farm" --reporter=list` lần đầu 30/32. Toàn bộ 20 ca hồi quy Phase 01 qua. Hai ca Chrome và Edge đã nhận đúng thưởng nhưng phát hiện 404 từ trang chuẩn bị dữ liệu. Đã xác định URL bằng log Chrome và sửa P02-07. Chạy `npx playwright test tests/browser/farm.spec.ts -g "ripe crops|stage |full inventory|touch tools|corrupt farm" --reporter=list` PASS 9/9, gồm cả hai ca lỗi. Dùng Chromium 160.0.8195.19, Chrome 158.0.8127.108 và Edge 159.0.4402.55 headless, WebGL2 ANGLE D3D11 Intel Iris Xe.
- Mã mới gồm `src/farm/{config,farm,session}.ts`, `audio/farm.ts`, `persistence/world.ts`, `render/{garden,plants}.ts`, `ui/Garden.tsx`. Tích hợp vào `src/input/{browser,input}.ts`, `world/{interaction,layout}.ts`, `render/{Lake.tsx,batch.ts}`, `ui/{App.tsx,style.css}`.
- Kiểm thử gồm [logic](../tests/unit/farm.test.ts), [lưu phiên](../tests/unit/farm-session.test.ts), [mesh](../tests/unit/plants.test.ts), [trình duyệt](../tests/browser/farm.spec.ts) và đổi đích ghi ảnh ở `tests/browser/scene.spec.ts`. Tài liệu gồm README, TECHNICAL, PROGRESS, [D16–20](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md) và ảnh trong `docs/evidence/02/`.

Tổng hợp các lượt trên cùng bản build, cả 34 ca Playwright riêng biệt đều đã PASS, gồm 24 Chromium, 5 Chrome và 5 Edge. Không có blocker trong gate 02. SAVE-01–05 đầy đủ hoãn tới Phase 05. Regression câu cá và thưởng cá UNVERIFIED vì chưa có FSM. Tiếp theo là duyệt ảnh, cân bằng và thao tác trên điện thoại thật. Dừng sau Phase 02, chờ giao việc mới.

## Phase 03 · Animal Husbandry & AI Foundation · 15/12/2026

Bắt đầu 14/12, kết thúc 15/12 giờ Việt Nam. Baseline `fe512fe` trên main, cây làm việc sạch. Windows, Node 22.14.0, npm 11.6.4. Đã chạy lại typecheck, lint, 51/51 Vitest, Vite build và 34/34 Playwright của Phase 02. Ảnh của lần chạy nền được trả về đúng nội dung Git ban đầu. Các lần chạy hồi quy sau ghi ảnh bản đồ và vườn vào test-results. Không đổi dependency, lockfile, bản đồ ngoài sân gà, dữ liệu reference hoặc ảnh 00–02. Sau báo cáo, chủ dự án yêu cầu commit Phase 03 và push lên `origin/main`. Không deploy.

| AC | Kết quả | Kiểm tra và kết quả |
|---|---|---|
| AN-01 | PASS cho 3 gà | Mỗi cấu hình cổng chạy 524 giây ở 60 Hz, kiểm tra từng bước với vùng đi được, không đi xuyên vật cản hay nhảy vị trí. Khoảng cách tâm nhỏ nhất 0,631 m. Chặn chỗ ngủ để kiểm tra chọn lại đích sau 8 giây, ít nhất ba lần thử và chỉ đặt lại khi cả điểm đi và đến khuất camera. [Kiểm thử AI](../tests/unit/animals.test.ts) |
| AN-02 | PASS | Khởi tạo 80/80/80/0. Giảm theo giây farm, ăn/uống +40, dọn +30, vuốt +5 với 60 giây active. Test đúng mốc 30, dưới mốc đạt ¼ tốc độ, 480 giây được một trứng, 20.000 giây không chăm vẫn giữ đàn, gắn bó và tối đa hai lượt. Pause và tải lại không cộng thời gian offline. |
| AN-03 | PASS | Thu theo dãy số thứ tự riêng từng con trong mỗi ổ. Khi chỉ đủ chỗ cho 3 trong 4 quả, từ chối toàn bộ và giữ ổ. Đủ chỗ thì nhận cả 4, nạp lại không nhận trùng. Browser nhấn/chạm hai lần vào ổ có 2 quả, túi vẫn chỉ nhận 2. Ổ còn lại giữ nguyên. |
| AN-04 | PASS với mẫu môi trường | [Test phiên](../tests/unit/farm-session.test.ts) dùng cùng Farm Clock 4×. Sau 22 giây mưa cả đàn nghỉ trong chuồng, 3 giây đêm đều ngủ, 12 giây ngày đều thức. Đồng hồ lần lượt 88, 100, 148 giây farm. Đổi mưa/đêm không cấp thêm tiến trình. Mỗi lượt cổng còn thử 6 đợt đổi điều kiện. Chưa có thời tiết trực tiếp. |
| AN-05 | DEFERRED | Stress 16 con thuộc Phase 11. |
| AN-06 | PASS trên desktop và giả lập | [Playwright](../tests/browser/animals.spec.ts) kiểm tra hai máng, vuốt và chờ, nhặt trứng, chổi, tạm dừng, nạp lại tên, nhu cầu, gắn bó, bộ đếm và túi. Hành trình riêng chỉ dùng joystick, vuốt và chạm từ snapshot v1. Ô 02, 12 cà rốt, thời gian và bản sao v1 được giữ. Đóng mở cổng, quan sát Bơ ngủ và thức, chạm lúc ngủ không tăng gắn bó. |

### Bằng chứng

- Mô phỏng với seed cố định. Cổng mở, Bơ, Mơ, Mè lần lượt đi 214,46 m, 180,82 m, 225,94 m. Cổng đóng lần lượt 187,49 m, 170,59 m, 194,70 m. Cả hai lượt ghi nhận đứng ngắm, đi dạo, bới đất, nhìn người chơi, tìm cả hai máng, ăn, uống, về chuồng, nghỉ và ngủ. Vuốt ve có test riêng cho ngắt bữa ăn. In lại bằng `npx vitest run tests/unit/animals.test.ts tests/unit/farm-session.test.ts --disableConsoleIntercept`.
- Đàn gà trong [sân](evidence/03/yard.png), [máng](evidence/03/trough.png), [ăn](evidence/03/meal.png), [vuốt ve](evidence/03/pet.png), [uống](evidence/03/drink.png), [ổ trứng](evidence/03/eggs.png). Hai ca chăm sóc nạp snapshot tạo bằng 120 nhịp 4× của hàm advance để có trứng. Đi đến sân bằng phím, dùng kéo chuột và E hoặc vuốt và chạm. Ảnh là WebGL từ Vite build, không dịch chuyển nội bộ hay sửa renderer.
- Giả lập 844×390 gồm [cổng](evidence/03/touch-gate.png), [ngủ trên rơm](evidence/03/touch-nap.png), [ăn](evidence/03/touch-meal.png), [vuốt ve](evidence/03/touch-pet.png), [uống nước](evidence/03/touch-drink.png), [nhặt trứng](evidence/03/touch-eggs.png). Cổng và giấc ngủ dùng thời gian chơi thật trên hành trình chỉ dùng cảm ứng.

### Kiểm tra và thay đổi

- `npm run typecheck`, `npm run lint`, `npm test` PASS, 70/70 trong 8 tệp Vitest. `npm run build` PASS, Vite xuất `Lake-D3VxDTve.js` 964,59 kB minify / 261,14 kB gzip. Còn cảnh báo chunk >500 kB. `git diff --check` PASS. Không có diff trên package, lockfile và bằng chứng cũ.
- `npx playwright test --reporter=list` chạy 36 ca trên bản tích hợp đầu, 35 PASS. Ca ba ngón sai số ma trận khi dừng. Đã sửa nội suy, giữ nguyên phép so sánh. Hồi quy vườn gồm vụ xà lách 4× trên cảm ứng, nảy mầm sau 24,674 s, lớn 54,897 s, chín 99,91 s. Chrome 158.0.8127.108 và Edge 159.0.4402.55 mỗi trình duyệt qua 5/5 ca bản đồ và vườn.
- Chạy riêng ca chuyển v1 và joystick PASS. Sau khi sửa né nhau, hai luồng chăm sóc PASS, ca joystick trượt tâm do ước lượng tọa độ dừng. Test lấy vị trí dừng từ WebGL để xoay bằng thao tác vuốt. Trong lượt chạy song song trên preview riêng, PowerShell không chuyển đúng tham số outDir qua npm và Vite báo đang có preview ở 4173. Dùng trực tiếp `vite.cmd build --outDir test-results/p03-dist` và preview 4175 với cấu hình tạm trong test-results. Bản cuối dùng lại lệnh build thông thường và preview 4173.
- Mã mới gồm `src/animals/{config,herd,ai,actions}.ts`, `src/render/chickens.ts`. Tích hợp trong `src/farm/{farm,session}.ts`, `persistence/world.ts`, `world/{layout,interaction,navigation}.ts`, `core/preview.ts`, `render/{Lake.tsx,structures.ts}`, `audio/farm.ts` và `ui/{App,Garden}.tsx` dưới src. Giữ tốc độ, camera, input và API di chuyển với đối số cổng tùy chọn.
- Kiểm thử gồm `tests/unit/{animals,farm-session}.test.ts`, `tests/browser/{animals,farm,scene}.spec.ts`, `tests/browser/support.ts` và [ảnh, JSON](evidence/03/). Hồ sơ gồm README, TECHNICAL, PROGRESS, [D21–25](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md).

- Chạy trên build cuối bằng `playwright.cmd test --project=chromium -g "garden migration|three pointers|desktop movement|stick and swipe|chicken care" --output=test-results/verified --reporter=list`. PASS 7/7 trong 4 phút, gồm cả ba hành trình sân gà, test ba ngón giữ nguyên so sánh ma trận, stick/swipe và hai ca di chuyển desktop. Tổng cộng 37 ca Playwright riêng biệt đã qua các lượt, trong đó 27 Chromium, 5 Chrome và 5 Edge. Không chạy lại toàn bộ 37 ca trong một lượt trên build cuối.

### Hiệu năng trên build cuối

Chromium 160.0.8195.19 headless, ANGLE D3D11 Intel Iris Xe, DPR 1. Đứng tại sân nhìn về máng nước sau khi đã chăm gà, lấy 601 khoảng requestAnimationFrame trong 10.016,3 ms ở mỗi viewport. Đếm drawArrays, drawElements và hai biến thể instanced. Tổng transferSize navigation và resource 349.342 B mỗi lượt. Web Audio ghi nhận 37 lần khởi chạy oscillator trên context đang chạy trong mỗi hành trình tính đến lúc đo. Hai JSON có cả trạng thái đàn sau ăn uống, trước và sau tải lại.

| Viewport | FPS trung vị / trung bình | p95 ms | Draw trung vị / cao nhất |
|---|---|---|---|
| [Desktop 1366×768](evidence/03/metrics.json) | 59,88 / 60,00 | 16,8 | 44 / 46 |
| [Cảm ứng giả lập 844×390](evidence/03/touch-metrics.json) | 59,88 / 60,00 | 16,8 | 48 / 49 |

Không có blocker của gate 03. Android/iOS thật, QA-01, duyệt art và nghe thử âm còn UNVERIFIED. Regression câu cá và phần thưởng cá UNVERIFIED do chưa có FSM. SAVE-01–05 đầy đủ vẫn ở Phase 05. Tiếp theo là duyệt hình ảnh, âm thanh và thao tác trên máy thật. Dừng tại Phase 03.

## Phase 04 · Fishing System Development · 15/12/2026

Baseline Git `4ea9673`, cây làm việc sạch trước khi triển khai. Windows, Node 22.14.0 và npm 11.6.4. Phase 03 có world v2, đàn 3 gà, 12 luống hoạt động, hotbar 6 ô và bến nối với Player Controller. Đã chạy lại typecheck, lint, 70/70 unit, build và 33/33 Playwright nền với `npx playwright test --grep-invert "chicken care|garden migration|live farm" --reporter=list`. Chạy riêng các hành trình dài sau tích hợp. Không đổi dependency, lockfile, source reference hoặc ảnh cũ. Sau báo cáo, chủ dự án yêu cầu commit Phase 04 và push lên `origin/main`. Không deploy.

### Gate và cách kiểm tra

| AC | Kết quả | Bằng chứng |
|---|---|---|
| FISH-01 G01 | PASS | [Unit](../tests/unit/fishing.test.ts) thử hiên, nhảy, giữa bến, hai bên lan can, hướng ngược, mép hồ và 3–25 m trước bến. Tích lực 1,5 giây ở 30/60/144 FPS. Quăng lỗi vào Failed, tự thu sau 2 giây. |
| FISH-01 G02 | PASS | Từ 50%, đếm liên tục khi trên 80% đủ 2 giây hoặc dưới 20% đủ 3 giây. Kiểm tra ngay trước và đúng ngưỡng, reset khi an toàn, đứt dây dù ném gần nếu chỉ giữ, cắn hụt, hủy lúc lấy lực, quăng, chờ, cắn và kéo. [Hụt mồi](evidence/04/missed.png). |
| FISH-01 G03–04 | PASS | 128 lượt với RNG kiểm soát chọn đủ 4 loài × 4 thời điểm × 4 thời tiết × 2 chế độ. Thu đến 70% rồi nhả về 42%, cả 128 lượt thành công, đổi môi trường sau bite vẫn giữ lực. Đây là chiến thuật thử, không phải tỷ lệ thắng người chơi. Test ba lần bắt liên tiếp, ID cũ, ghi lại sau quyết định và nhấn đúp. |
| FISH-01 G05–06 | PASS trên Chromium và cảm ứng giả lập | [Playwright](../tests/browser/fishing.spec.ts) đi từ hiên, nhấn và giữ chuột hoặc nút cảm ứng, đổi hướng thu/nhả theo đồng hồ trên HUD. Blur khi đang lấy lực và touchCancel đều không tự quăng. Mở sổ khi cá cắn 4,2 giây, đồng hồ đứng yên, đóng sổ rồi chờ hụt. |
| FISH-02 | PASS | Reload ngay sau khi lưu cá, Esc vẫn giữ kết quả. Nhấp đúp Giữ cá chỉ tăng 1, chạm Thả cá không tăng túi. Tải lại lần hai giữ đúng journal. Lỗi commit quyết định trả bộ nhớ về kết quả chờ. Test v1/v2 → v3, từ chối bản ghi sai ID, kỷ lục hoặc số lượng. |
| FISH-03 | PASS với mẫu môi trường | Giật trong 4/7 giây, cứu dây 2/4 và 3/6 giây. Hai chế độ cho cùng kích thước và kỷ lục với cùng đầu vào. Mọi trọng số dương và tổng bằng 1, thời gian chờ trong khoảng cấu hình. Đổi tốc độ canh tác 1× sang 4× cho tiến trình 10 và 40 giây sau 600 bước, lượt câu giống nhau. Chưa nối dịch vụ live. |
| FISH-04 | PASS | Chuột phải thu phao, phím 2 hủy lượt trước khi chọn cuốc. Khóa làm vườn và chăm gà khi câu. Tải lại lúc quăng hoặc kéo không có cá thưởng. Tiếp tục sau khi ngắt kéo cần lần nhấn mới. |
| FISH-05 | PASS | [Túi đầy](evidence/04/full.png) dùng snapshot kiểm thử, 1.980 xà lách và 4 ô vật tư. Không cho giữ thêm cá, reload vẫn thấy kết quả, thả giữ nguyên túi và kỷ lục. Unit còn kiểm tra xếp vào chồng cá chưa đầy khi cả 24 ô đã dùng. |
| WORLD-04 | PASS | Đi từ hiên tới bến qua phím và joystick. Đo vị trí mắt WebGL khi giữ S, Shift và nhảy trong lúc chờ, không thay đổi. Hai lần cố tình [kéo quá căng](evidence/04/high.png) → [đứt dây](evidence/04/snap.png) và [bỏ chùng](evidence/04/low.png) → [tuột cá](evidence/04/slip.png) đều về Idle, sổ trống. |

### Vòng đời thật trên dist

Mỗi hành trình dùng hồ sơ trình duyệt độc lập, ID đầu tiên bằng 1. Bài thử chỉ đọc HUD, WebGL, sự kiện phát âm và IndexedDB. Không đổi RNG, vị trí hay thời gian trong game. Mốc thời gian bên dưới theo MutationObserver trên HUD, có độ trễ chụp ảnh. Ảnh được chụp qua Playwright, không chỉnh sửa.

- **Chuột** ở 1366×768. [Chọn cần](evidence/04/ready.png) → [lấy lực](evidence/04/charge.png) → [ném 20,8 m](evidence/04/cast.png) → [chạm nước](evidence/04/splash.png) → [phao nổi](evidence/04/float.png) → [cắn sau 8,800 s từ đầu lượt](evidence/04/bite.png) → [vùng vẫy](evidence/04/fight.png) → [bắt sau 27,226 s](evidence/04/caught.png) → tải lại, giữ → [sổ](evidence/04/journal.png) và [túi](evidence/04/bag.png). Rô phi 27,2 cm, 0,57 kg, giữ đúng 1 con.
- **Cảm ứng giả lập** ở 844×390, hỗ trợ và giảm rung bật. [Chọn cần](evidence/04/touch-ready.png) → [lấy lực](evidence/04/touch-charge.png) → [ném 22,6 m](evidence/04/touch-cast.png) → [chạm nước](evidence/04/touch-splash.png) → [phao nổi](evidence/04/touch-float.png) → [cắn sau 9,940 s](evidence/04/touch-bite.png) → [kéo](evidence/04/touch-fight.png) → [bắt sau 29,051 s](evidence/04/touch-caught.png) → tải lại, thả → [sổ](evidence/04/touch-journal.png) và [túi](evidence/04/touch-bag.png). Rô phi 27,8 cm, 0,61 kg, 0 cá trong túi. Cài đặt còn nguyên.
- Mỗi lượt đổi giữa giữ và nhả 12 lần. Ảnh chính được chụp lại trên build cuối. Lượt cảm ứng ban đầu còn bắt được chép 50,2 cm, 2,29 kg. Không gộp số liệu hai build.

### Đo trình duyệt

Chromium 160.0.8195.19 headless, ANGLE D3D11 Intel Iris Xe, DPR 1. Đếm bốn hàm draw WebGL2, lấy khoảng requestAnimationFrame sau khi phao ổn định. Mỗi lượt ghi nhận 2 oscillator khởi động khi audio context đang chạy. Tổng transferSize 358.526 B mỗi lần tải. Mẫu 10 giây gồm cả đọc HUD và chụp ảnh, lượt desktop trùng thời gian chạy kiểm tra mã.

| Tình huống | Khoảng frame | FPS trung vị / trung bình | p95 ms | Draw trung vị / cao nhất |
|---|---|---|---|---|
| [1366×768 chuột](evidence/04/metrics.json) | 354 | 30,03 / 35,34 | 50,0 | 65 / 81 |
| [844×390 giả lập](evidence/04/touch-metrics.json) | 484 | 59,88 / 48,32 | 33,4 | 64 / 80 |
| [Bến 1366×768, 60 giây riêng](evidence/04/dock.json) | 2.450 | 59,88 / 40,82 | 50,0 | 61 / 61 |

Đo riêng sau 2,5 giây làm nóng với cần đã trang bị, chưa ném. Mẫu còn biến động, chưa kết luận đạt 60 FPS ổn định hoặc đạt QA-01.

### Lệnh, kiểm thử và tệp

- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` và `git diff --check` PASS. Lần kiểm tra cuối gồm 90/90 Vitest trong 9 tệp. PowerShell chuyển tùy chọn hiển thị log `--disableConsoleIntercept` cho npm gây cảnh báo, Vitest vẫn chạy đầy đủ. Có thể chạy riêng `node_modules/.bin/vitest.cmd run tests/unit/fishing.test.ts --disableConsoleIntercept`. Vite xuất Lake-Cyt35J66.js 971,87 kB / gzip 264,09 kB. Còn cảnh báo chunk >500 kB và cảnh báo Git về LF/CRLF.
- Chạy `npx playwright test --project=chromium -g "garden migration|chicken care|live farm" --reporter=list --output=test-results/reg` trên bản tích hợp đầu. 3/4 ca qua, gồm nâng save v1 và giấc ngủ, chăm gà cảm ứng và vụ xà lách 4×. Ca chăm gà desktop lệch tâm ngắm. Dùng tọa độ mắt thực từ WebGL rồi thử lại. Hai lần mở preview phụ không thành công do đường dẫn Windows và khóa preview. Dùng lần lượt preview 4173 của dự án.
- `$env:FISH_EVIDENCE='1'` trong PowerShell để ghi ảnh vào docs/evidence/04 khi tạo bằng chứng. `node_modules/.bin/playwright.cmd test tests/browser/fishing.spec.ts --project=chromium --reporter=list --output=test-results/fish-run` ban đầu 2/4. Sau sửa vị trí trỏ chuột khi tiếp tục và kiểm tra dừng đồng hồ, chạy lại 4/4 PASS. Thêm ca riêng G02, chạy cùng lệnh với `-g G02 --output=test-results/fish-extra`. Khi chạy hồi quy thông thường, để trống biến môi trường để chỉ ghi test-results.
- `node_modules/.bin/playwright.cmd test --project=chromium -g "chicken care|three pointers|desktop movement|stick and swipe|corrupt farm|ripe crops|touch tools|context loss|fullscreen|renders WebGL2" --output=test-results/p04-reg --reporter=list` PASS 17/17 trong 5,6 phút. Cả hai luồng chăm gà, 6 viewport, đa chạm, WebGL loss, di chuyển, tưới, thu hoạch và save hỏng đều qua. Chưa chạy lại tất cả dự án Playwright trong một lượt. Chrome 158 và Edge 159 đã chạy ở baseline, các ca câu cá mới chạy bằng Chromium.
- Mã mới ở `src/fishing/{config,cast,fishing,journal}.ts`, `src/render/tackle.ts`, `src/ui/Fishing.tsx`. Tích hợp vào `farm/{farm,session}.ts`, `persistence/{world,settings}.ts`, `input/{input,browser}.ts`, `world/interaction.ts`, `render/{Lake.tsx,sky.ts}`, `audio/farm.ts`, `ui/{App.tsx,Garden.tsx,style.css}` trong src. Kiểm thử tại `tests/unit/{animals,fishing}.test.ts`, `tests/browser/{animals.spec,fishing.spec,support}.ts`. Hồ sơ gồm README, TECHNICAL, PROGRESS, [D26–30](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md) và [evidence/04](evidence/04/).

Ca G02 bổ sung PASS 1/1. Tổng trên build cuối là 5 ca câu cá và 17 ca hồi quy Chromium đều PASS qua các lượt. Bộ bằng chứng gồm 26 PNG và 3 JSON. Không có blocker của gate Phase 04. Android/iOS thật, nghe thử, rung, duyệt mỹ thuật và cân bằng qua playtest còn UNVERIFIED. Bước tiếp theo là duyệt trải nghiệm trên thiết bị thật. Dừng sau Phase 04, chưa triển khai Phase 05.

## Phase 05 · Inventory, Economy & Persistence · 15/12/2026

Baseline Git `11145e3` trên main, sạch trước triển khai. Kiểm tra Phase 04 có bằng chứng FISH-01–05, WORLD-04, world v3 và sổ theo catch ID. Windows, Node 22.14.0, npm 11.6.4. Chạy lại `npm run typecheck`, `npm run lint`, `npm test` (90/90), `npm run build` và `node_modules/.bin/playwright.cmd test --project=chromium -g "corrupt farm|ripe crops|G02|renders WebGL2.*1366" --output=test-results/baseline05 --reporter=list` (3/3, gồm save hỏng, thu hoạch và G02). Không có ca viewport khớp biểu thức cuối ở lượt nền.

### Gate

| AC | Kết quả | Thực tế |
|---|---|---|
| LIFE-01 | PASS | [Unit](../tests/unit/inventory.test.ts) thử cả hai ngăn sát giới hạn, thiếu tiền, thiếu đồ, tràn số, giá mua bán, lệnh lặp và ghi lỗi. [Browser](../tests/browser/inventory.spec.ts) đi từ hiên đến quầy, thử mua quá số dư, mua 2 hạt cà chua, bán 1 chép, 1 cà rốt và 1 trứng. 100 − 20 + 9 + 4 + 5 = 98 xu. Cất 2 hạt, lấy 1, trang bị ô 3 và tải lại còn 7 trong túi, 1 trong kho. Sổ vẫn ghi một cá đã giữ, một cá đã bán. |
| LIFE-02 | PASS | Kiểm tra điều kiện tiền 3/4 xu, cây, hạt trong kho và chỗ trống. [Hết tiền và đầy kho](evidence/05/relief.png) vẫn có thể nhận 3 hạt vào túi. Nhấp đúp rồi tải lại vẫn chỉ 3. Mọi hạt không thể bán. |
| SAVE-01 | PASS | Cất 6 hạt cà rốt khi đang chờ cá với túi đầy, tải lại, nhấp đúp giữ cá, nhận đúng 1 con. Kiểm tra dừng đồng hồ, giao dịch, tiền, kho, cây và trứng qua tải lại. Lưu tay chờ xác nhận ghi. |
| SAVE-02 | PASS | Unit nâng v1, v2, v3 lên v4, giữ pending, từ chối bản lai, dữ liệu sai và schema tương lai. [Bản lỗi](evidence/05/recovery.png) có kho âm, xuất và hủy phục hồi vẫn giữ nguyên. Xác nhận phục hồi previous được 45 xu và 12 trứng trong kho. |
| SAVE-03 | PASS | [Tạo mới](evidence/05/reset.png) có hủy, không đổi snapshot. Xác nhận về 100 xu và giữ cài đặt hỗ trợ. Đối chiếu mốc beforeReplace với world cũ. |
| SAVE-04 | PASS | Xuất và đọc lại JSON, thử JSON thiếu ký tự, khác game, tiền âm và tệp vượt 512 KiB. Bản hiện tại không đổi. Nhập lại bản hợp lệ được 37 xu và 24 cà chua trong kho, revision tăng. |
| SAVE-05 | PASS | [Hai thẻ cùng origin](evidence/05/locked.png) dùng Web Locks. Thẻ thứ hai không ghi, sau khi đóng thẻ đầu và tải lại vẫn giữ 61 xu. Tắt Web Locks trong ca riêng, mô phỏng client khác đã ghi 75 xu. Bản cũ bị từ chối, 75 xu được giữ. |

### Lệnh và ảnh

- Lượt tích hợp `node_modules/.bin/playwright.cmd test --project=chromium -g "G05|G06|FISH-05|chicken care|ripe crops|corrupt farm|desktop movement|touch tools|settings|full inventory|three pointers|desktop tools" --output=test-results/phase05-reg --reporter=list` PASS 14/14. Có hai lượt G05 giữ và thả cá, G06, cá chờ, chăm gà, vườn, input và settings. Khi thử chạy preview phụ, Windows không nhận đường dẫn lệnh và Vite khóa preview thứ hai. Chuyển về chạy lần lượt trên preview chính. `node_modules/.bin/playwright.cmd test tests/browser/inventory.spec.ts --project=chromium --output=test-results/verified05 --reporter=list` PASS 8/8.
- Sau chỉnh nút số lượng, đọc dữ liệu thật ở thẻ chỉ xem và bổ sung kiểm tra dữ liệu, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` PASS, 99/99 Vitest trong 10 tệp. Vite tạo Lake-CKZRALLR.js 972,06 kB minify / 264,15 kB gzip, còn cảnh báo chunk trên 500 kB.
- `$env:INVENTORY_EVIDENCE='1'; node_modules/.bin/playwright.cmd test --project=chromium -g "LIFE-0|SAVE-0|guards, till|invalid local settings|desktop movement, drag|renders WebGL2|FISH-05|corrupt farm|context loss" --output=test-results/final05 --reporter=list` đạt 19/20. SAVE-03/04 đọc IndexedDB khi trang đang tải lại. Chờ DOMContentLoaded và canvas sau xác nhận rồi kiểm tra lại, không bỏ assertion. Chạy lại `node_modules/.bin/tsc.cmd --noEmit` và `node_modules/.bin/eslint.cmd tests/browser/inventory.spec.ts --max-warnings 0` PASS. Windows tách sai bộ lọc ngắn nên chạy cả tệp bằng `node_modules/.bin/playwright.cmd test tests/browser/inventory.spec.ts --output=test-results/recheck05 --reporter=list`. PASS 10/10 trong 2,4 phút, gồm 8 ca Chromium và LIFE-01 trên Chrome 158.0.8127.108, Edge 159.0.4402.55. Tổng cộng 20 ca Chromium riêng biệt và 2 ca Chrome/Edge đã qua trên build cuối. `git diff --check` không lỗi, có cảnh báo LF/CRLF trên Windows. Không chạy toàn bộ Playwright trong một lượt.
- Ảnh Chromium 160.0.8195.19 chụp từ dist. Desktop 1366×768 gồm [mua](evidence/05/shop.png), [bán](evidence/05/sell.png), [túi](evidence/05/bag.png), [kho](evidence/05/storage.png). Cảm ứng 667×375 gồm [mua](evidence/05/touch-shop.png), [bán](evidence/05/touch-sell.png), [túi](evidence/05/touch-bag.png), [kho](evidence/05/touch-storage.png). Dữ liệu đầu vào chuẩn bị trong IndexedDB kiểm thử, dùng di chuyển và tương tác thật. Ảnh cứu trợ 390×844 là viewport dọc trên trình duyệt desktop.

### Tệp và giới hạn

- Mã trong `src/inventory/{items,trade}.ts`, `farm/{config,farm,session}.ts`, `animals/actions.ts`, `fishing/journal.ts`, `world/interaction.ts`, `persistence/{save,settings,world}.ts`, `ui/{App,Fishing,Garden,Inventory,Saves}.tsx` và `ui/inventory.css`.
- Test trong `tests/unit/{inventory,farm,animals,fishing}.test.ts`, `tests/browser/{inventory.spec,support}.ts`. Cập nhật fixture v1/v2 để loại trường của v4 và đặt tiền bằng 0 cho test cứu trợ. Giữ các kiểm tra cũ. Tài liệu README, TECHNICAL, PROGRESS, [D31–34](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md) và [ảnh 05](evidence/05/).
- Không có blocker trong gate 05. Chưa thử Android/iOS thật, hạn mức ổ đĩa thật, art, cân bằng dài hạn hoặc stress QA-01. Không đảm bảo lần ghi cuối nếu đóng cưỡng bức. Không đổi dependency, lockfile, reference hoặc bằng chứng cũ. Sau báo cáo, chủ dự án yêu cầu commit Phase 05 và push lên `origin/main`. Không deploy. Dừng sau Phase 05, chờ duyệt giá thử nghiệm và thao tác trên máy thật.

## Phase 06 · Farm Expansion & Greenhouse · 15/12/2026

Xuất phát từ `e5d2375` trên main, cây làm việc sạch. Đọc lại gate Phase 05 và chạy `npm run typecheck`, `npm run lint`, `npm test` (99/99), `npm run build` (Lake-CKZRALLR.js 972,06 kB) đều PASS. Baseline `node_modules/.bin/playwright.cmd test --project=chromium -g "SAVE-01|LIFE-01|G02|ripe crops" --output=test-results/base06 --reporter=list` PASS 5/5.

### Phạm vi và nghiệm thu

| AC | Kết quả | Kiểm tra và bằng chứng |
|---|---|---|
| FARM-01 | PASS | Giữ thứ tự cuốc, gieo, tưới, bón, thu và xác nhận nhổ. Thử sai dụng cụ, trồng chồng, thiếu hạt, ô chưa mua và thao tác lặp. Không trừ đồ khi từ chối. |
| FARM-02 | PASS | Thời gian theo farm clock, kiểm tra đất khô dưới 20 còn 25%, bón tăng 20%, pause, reload và offline. Cây chín giữ được vô hạn. |
| FARM-03 | PASS | Sau 1 phút mưa từ 40, ô ngoài đạt 48 và ô kính còn 39,3. Phút nóng kế tiếp, dâu trong kính đạt 2 phút growth, ngoài trời 1,9. [Vào nhà kính](evidence/06/interior.png) và mở van bằng E tưới 12 ô. Mỗi ô có cooldown chung với bình, không ảnh hưởng vườn ngoài. |
| FARM-04 | PASS | Cả 8 giống ở plot-48 và glass-12 chỉ nhận đúng một lần sau lưu và đọc lại. Trình duyệt thu cà chua trong kính được 3 quả, tải lại giữ harvestCount 1. |
| FARM-05 | PASS | Cà chua sau 18 phút, dâu sau 20 phút. Tái thu sau 8 và 10 phút tương ứng, tối đa 3 lượt rồi về đất đã cuốc. |
| FARM-06 | PASS chức năng | [Bốn giai đoạn](evidence/06/stages.png), [chọn cả 8 hạt](evidence/06/touch-seeds.png) trên Chromium mô phỏng cảm ứng 844×390. Kiểm tra model và tưới giữ qua nhiều ô. Độ thoải mái khi chơi lâu trên máy thật UNVERIFIED. |
| FARM-07 | PASS | Làm đầy 24 slot, thử thu từng giống ở cả hai khu. Khi thiếu chỗ, ô, lượt thu và túi giữ nguyên. |
| AN-01 | PASS | 16 con ăn, uống hết khẩu phần trong 100 giây mô phỏng. Kiểm tra ranh giới từng bước 60 Hz, có kiếm ăn theo đàn, gặm lá, mò nước và nhai lại. |
| AN-02 | PASS | Năm chu kỳ 8/10/15/20/20 phút, bò cho 2 sữa. Nhu cầu thấp còn 25% tốc độ, tích tối đa 2 lượt. Kiểm tra đọc bản lưu cũ và chạy dài khi đói, giữ bond. |
| AN-03 | PASS | Thu ở ổ gà và vịt, [vắt sữa dê](evidence/06/goat-hold.png) bằng chuột, [xén len](evidence/06/sheep-hold.png) bằng cảm ứng. Hủy, giữ đủ 2 hoặc 3 giây, nhận lặp, túi đầy, chuyển vào kho, bán và reload có test theo loài. Vắt sữa bò được kiểm tra ở domain và session. |
| AN-04 | PASS | Sau 46 giây mưa cả 16 con về nghỉ hoặc ngủ, khi thêm đêm cả đàn ngủ. Lặp 3 vòng có 45 giây khô giữa các vòng. Dùng tín hiệu môi trường kiểm thử, chưa chạy thời tiết trực tuyến. |
| AN-06 | PASS | Tên, nhu cầu và số lượt thu của cả đàn qua JSON và save. Chăm gà hai kiểu điều khiển, dê trên desktop, cừu trên cảm ứng và ổ vịt trên desktop. |
| Tiến trình | PASS | [Quầy mở rộng](evidence/06/shop.png) mua hạt dâu, đất, kính, chuồng và dê. Bấm đúp xác nhận, reload còn đúng 140/650 xu, 36 ô, một dê. Thử thiếu tiền, sai thứ tự, trần 60 ô và 16 con, rollback khi ghi lỗi. World v5 di trú v1–4, giữ đồng hồ, nông sản, đàn, cá và tiền. |

### Lệnh và hồi quy


- `npm run typecheck`, `npm run lint`, `npm test` PASS với 136 bài trong 11 tệp. Giai đoạn đầu còn thiếu 5 hình học, bổ sung đủ rồi kiểm tra lại. Test mới tái hiện thông báo thu hoạch trước khi ghi xong, đã qua sau sửa. `git diff --check` PASS.
- `node_modules/.bin/playwright.cmd test --project=chromium -g "G02|FISH-05|SAVE-0|LIFE-0|touch tools|ripe crops|chicken care|garden migration|corrupt farm" --reporter=list --output=test-results/reg06` trên Lake-DWqpcIPl.js qua 13/16. Đã qua G02 và FISH-05, nhặt rau, tưới giữ, bản lưu hỏng, gà cảm ứng, LIFE-01/02, SAVE-01/02/05. Một ca không đọc được ma trận khi shader cuối thiếu viewMatrix, hai ca hết 10 giây chờ canvas sau reload. Dùng ma trận đã ghi trong cùng cảnh và chờ tối đa 30 giây cho canvas mới. Không bỏ điều kiện kiểm tra dữ liệu.
- `tests/browser/depth.spec.ts` chạy qua các lượt trên Chromium. Bước đầu test đã kỳ vọng sai cây cà chua biến mất sau lượt đầu, sửa để kiểm tra còn cây với đúng một lượt thu. Ca đi qua cổng vịt đôi lúc chạy quá lối, thêm căn giữa theo vị trí camera. `$env:DEPTH_EVIDENCE='1'; node_modules/.bin/playwright.cmd test --project=chromium tests/browser/depth.spec.ts --reporter=list --output=test-results/phase06c -g "interrupt and hold|four stages|duck eggs"` qua 3/4, gồm vắt sữa, xén len và thử hạt giống.
- `$env:DEPTH_MS='60000'; $env:DEPTH_EVIDENCE='1'; node_modules/.bin/playwright.cmd test --project=chromium tests/browser/depth.spec.ts --reporter=list --output=test-results/final06 -g "full garden|duck eggs|full meadow"` đã lấy đủ ba mẫu 60 giây. Đồng cỏ và vịt PASS, nhấn E hai lần thu đúng 6 trứng vịt. Sau khi đo trong kính và tưới, một lần tải ngay sau khi hiện “vào túi” trả về 0 lượt thu. Tái hiện bằng unit với hàng đợi đang ghi. Chuyển xác nhận sang sau commit đúng phiên bản túi và kiểm tra tên cây trước khi thu.
- `$env:DEPTH_EVIDENCE='1'; node_modules/.bin/playwright.cmd test --project=chromium -g "garden migration|desktop .*chicken care|four stages|SAVE-03|buy land" --reporter=list --output=test-results/recheck06` PASS 5/5 trên Lake-BLVuEe29.js, gồm cả 3 ca hồi quy cần chạy lại. Đã xác nhận di trú, đi qua cổng, gà ngủ và thức, chăm gà desktop, mua mở rộng, bốn giai đoạn, tạo mới và nhập lại save. Bảng hạt có khoảng trống với cần di chuyển và nhóm nút thao tác ở [667×375](evidence/06/compact-seeds.png) và [844×390](evidence/06/touch-seeds.png).
- `node_modules/.bin/playwright.cmd test --project=chromium -g "full garden|ripe crops|touch tools|SAVE-01|FISH-05" --output=test-results/commit06 --reporter=list` trên Lake-BjOHmB8-.js qua 4/5. Nhà kính đã qua, nhưng xà lách ngoài trời có thể hiện “Đã xới” trước khi túi có 2 cây được lưu. Đồng bộ cả bảng thông tin ô và vật nuôi với phiên bản đã ghi trong lúc có giao dịch túi đang chờ. Giữ nguyên test nhấn hai lần và tải ngay khi thấy đất đã xới.
- `npm run build` PASS, bản cuối Lake-DdxQUiG7.js 988,90 kB minify, 270,91 kB gzip, còn cảnh báo trên 500 kB.
- `node_modules/.bin/playwright.cmd test --project=chromium -g "full garden|ripe crops|guards, till|touch tools|SAVE-01|FISH-05" --output=test-results/verified06 --reporter=list` trên Lake-DdxQUiG7.js qua 5/6. Qua nhà kính, thao tác từ cuốc đến bón và tưới, cảm ứng, FISH-05 và SAVE-01. Ca xà lách dừng khi chờ canvas sau reload quá 10 giây, trước khi đối chiếu kho. Đồng bộ thời gian chờ canvas sau tải lại thành 30 giây như ở sân gà, giữ nguyên điều kiện kết quả và tải lại ngay sau hai lần nhấn E.
- `node_modules/.bin/playwright.cmd test --project=chromium tests/browser/farm.spec.ts -g "ripe crops" --repeat-each=2 --reporter=list --output=test-results/lettuce06` PASS 2/2 trên cùng bản cuối. Mỗi lần tải lại có 2 xà lách, ô 02 đã trống và có bản trước. Sau đó chạy lại typecheck, lint, unit 136/136 và diff check đều PASS. Tổng cộng 24 ca Chromium riêng biệt đã qua ở các lượt của Phase 06, trong đó 6 ca kiểm tra lại trên bản cuối. Không chạy toàn bộ Playwright trong một lượt. Không còn blocker cho gate 06.

### Hiệu năng khi mở hết đất và chuồng

Chromium headless 160.0.8195.19, Windows, ANGLE trên Intel Iris Xe D3D11, 1366×768, DPR 1. Đo trên dist Lake-BLVuEe29.js trước thay đổi thời điểm hiện xác nhận lưu. Fixture dùng các lệnh mua, cuốc, gieo và tưới, tiến 30 phút farm với mẫu mưa. Mỗi lần đo xác nhận trong IndexedDB có 48 ô ngoài, 12 ô kính, 60 cây trồng đến kỳ và 16 con. Cả thế giới tiếp tục mô phỏng, camera chỉ vẽ phần nhìn thấy. Đi bộ thật tới từng điểm, chờ 3 giây rồi lấy 60 giây requestAnimationFrame ở góc cố định. Đếm bốn hàm draw WebGL2, gồm cả các lượt vẽ phụ. Tài nguyên đã truyền 377.231 byte. Heap là usedSize của Runtime.getHeapUsage qua CDP, chưa tính VRAM và bộ nhớ toàn tiến trình.

| Cảnh và log | Khung hình | FPS trung bình / trung vị | p95 / lâu nhất (ms) | Khung >100 ms | Draw calls trung vị / đỉnh | Heap đầu → cuối (MiB) |
|---|---:|---:|---:|---:|---:|---:|
| [Vườn](evidence/06/garden.json) | 2892 | 48,18 / 59,88 | 16,8 / 683,3 | 34 | 139 / 145 | 42,5 → 35,2 |
| [Trong kính](evidence/06/interior.json) | 3381 | 56,34 / 59,88 | 16,8 / 383,3 | 18 | 30 / 30 | 15,5 → 18,1 |
| [Đồng cỏ](evidence/06/meadow.json) | 3600 | 59,99 / 59,88 | 16,7 / 33,3 | 0 | 78 / 98 | 33,5 → 40,0 |

Lượt đầu Lake-DeDSMhtw.js đạt trung bình [43,02 FPS ở vườn](evidence/06/garden-before.json), [51,14 trong kính](evidence/06/interior-before.json) và [59,80 ngoài đồng](evidence/06/meadow-before.json). Sau khi tách cập nhật màu ẩm và thay đổi mức chi tiết, đỉnh draw calls ở vườn từ 329 còn 145, trung vị từ 132 lên 139. Vẫn có khung hình dài rõ rệt trong vườn. Hai lượt đơn lẻ chưa tách được nguyên nhân và hai mốc heap không xác định được rò rỉ. Chưa thể kết luận luôn đạt 60 FPS hay đạt ngân sách mọi thiết bị.

### Tệp và giới hạn

- Domain và lưu trữ trong `src/farm/{config,expansion,farm,session}.ts`, `animals/{actions,ai,config,herd}.ts`, `world/{interaction,layout}.ts`, `inventory/items.ts`, `persistence/world.ts`. Dùng chung AI, tương tác, giao dịch và hàng đợi ghi hiện có.
- Hình, âm và giao diện trong `src/render/{batch,chickens,garden,livestock,nature,parts,plants,structures}.ts`, `src/render/Lake.tsx`, `audio/farm.ts`, `ui/{App,Garden,Inventory}.tsx`, `ui/{inventory,style}.css`. Xem [vườn](evidence/06/garden.png), [mặt tiền](evidence/06/glasshouse.png), [dâu](evidence/06/berries.png), [cải và hướng dương](evidence/06/cabbage-sunflower.png), [khoai và bí](evidence/06/potato-pumpkin.png), [gà](evidence/06/hens.png), [vịt](evidence/06/ducks.png), [dê](evidence/06/goat.png), [cừu](evidence/06/sheep.png), [bò](evidence/06/cow.png).
- Test trong `tests/{legacy,fullFarm}.ts`, `tests/unit/{animals,expansion,farm,farm-session,fishing,inventory,world}.test.ts`, `tests/browser/{animals.spec,depth.spec,farm.spec,inventory.spec,support}.ts`. Cập nhật README, TECHNICAL, PROGRESS, [D35–40](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md) và [bằng chứng](evidence/06/).
- Chưa xác minh độ thoải mái trên thiết bị di động thật, chất lượng art và âm thanh cuối, nhịp kiếm tiền dài hạn hoặc toàn bộ AN-05 và QA-01. Giữ nguyên dependency, lockfile và reference. Sau báo cáo, chủ dự án yêu cầu commit Phase 06 và push lên `origin/main`. Không deploy. Dừng sau Phase 06, chờ chủ dự án duyệt.
