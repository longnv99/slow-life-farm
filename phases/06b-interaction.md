# Phase 06B · World Interaction & Physical Simulation

**Mục tiêu** — Chọn được vật có chủ ý, thấy và nghe đúng điểm chạm, hủy an toàn.
**Phụ thuộc** — [06A](06a-player.md) đạt cả pose logic, bề mặt, tay và ngắt lệnh. Theo [D67 và D69](../docs/DECISIONS.md), chủ dự án cho phép PB-01–04, PB-05A, PB-05B và PB-06 trên PA-01–04 khi 06A PARTIAL. Giữ mọi gate và ngưỡng. Dừng sau PB-06, chưa đóng 06B.
**Hiện trạng** — [Interaction](../src/world/interaction.ts) đã nối [PB-01](../docs/evidence/06B/PB-01/README.md), dùng một đích cho HUD, viền và lệnh. Giữ cửa kính khóa, đèn, tưới liên tục, khóa ID khi thu và nhánh câu. [FarmSession](../src/farm/session.ts) quản lý snapshot, túi đã ghi và [phản hồi PB-02](../docs/evidence/06B/PB-02/README.md) theo từng lần áp dụng. [PB-03](../docs/evidence/06B/PB-03/README.md) nối cổng trượt, khóa kính và các mẫu nhà theo [proxy chung](../src/world/fixtures.ts). Chưa lưu nhà. [PB-04](../docs/evidence/06B/PB-04/README.md) nối giữ qua luống và động tác theo giống cây. [PB-05A](../docs/evidence/06B/PB-05A/README.md) nối phản ứng đàn, bàn tay, máng, ổ, chổi và thu sữa/len. [PB-05B](../docs/evidence/06B/PB-05B/README.md) nối hai tay với cần, dây, phao, cá và các quyết định sau ghi. [PB-06](../docs/evidence/06B/PB-06/README.md) nối bước, cây, nước và mái bằng mẫu cục bộ. Dừng triển khai 06B tại PB-06. [D79](../docs/DECISIONS.md) mở riêng 07 có điều kiện, giữ 06B PARTIAL.

## Phạm vi, cách triển khai và nghiệm thu

Theo [WORLD_INTERACTION](../docs/WORLD_INTERACTION.md) và [ma trận ID](../docs/INTERACTION_MATRIX.md). Giao từng dòng thành phiên riêng. PB-01 trước PB-02, các nhóm còn lại dùng cả hai, kết thúc bằng thử tích hợp.

| AC | Chức năng | Kiểm thử và điều kiện đạt |
|---|---|---|
| PB-01 | Resolve một đích cho nhãn, viền và lệnh. Ưu tiên ngữ cảnh, LOS, dung sai, khóa ID, hỗ trợ tool tùy chọn. | P09–P12. Lưới điểm ngắm trong/ngoài dung sai cho chuột và touch, hai ô sát, con đi trước máng, vật sau cửa, biên 2,5 m. Không chọn xuyên, đổi sai hoặc kích hoạt phá hủy tự động. |
| PB-02 | Định nghĩa intent, mốc chạm, guard, ngắt và phản hồi một lần. Nối animation, physics nhẹ, domain, VFX, Web Audio, haptic và persistence. | Replay 1 và 5 tick/frame, phát lại cue, bỏ clip, đúp, lỗi ghi, reload hai phía commit. Mỗi intent có tối đa một kết quả, không báo sai thành công. |
| PB-03 | Dùng proxy động chung cho cổng, mẫu cửa, cửa sổ, ngăn kéo, công tắc, neo ghế/giường, nâng–xoay–đặt vật snap. | A01, F11 và fixture H01–H06/H12–H14. Mỗi mẫu có guard, hình, âm, collider khớp, lối ra và hủy. Không kẹp hoặc chặn spawn. Nội dung và lưu nhà ở 07. |
| PB-04 | Cuốc, rắc hạt, bón, nghiêng bình, dòng nước, lá, van, hái theo loại và giữ kéo qua ô. | F01–F12. Trên hai loại input thử dãy xen ô khóa/chín, thiếu hạt, đầy túi, nhả và quay lại. Không mất nguồn, đúng cooldown và lứa. |
| PB-05A · Animal Interaction & Animation | Chăm 5 loài, nhìn tay khi châm, tránh, chuyển ăn/ngủ/trú, vuốt và thu. Hoàn thiện hình ảnh đàn ở 09.6. | A02–A13 theo hành vi. Hủy trước ngưỡng sữa/len, đổi produced, thử vật nuôi di chuyển khi chăm, không nhân sản phẩm. |
| PB-05B · Immersive Fishing Interaction & Animation | Dùng hai tay và một cần của PA-04. Hoàn thiện động tác quăng cần, giật cá, thu dây bằng tay trái, phản ứng hai tay theo lực kéo, dây, phao, cá quẫy, bắt, giữ và thả theo FSM hiện có. Nâng cấp model và hiệu ứng ở [09.4](09.4-water.md). | C01–C14 theo hành vi. Kiểm điểm tiếp xúc tay quay trong cả vòng, động tác khi nhả, hai lỗi dây và giảm rung. Mở sổ giữa bite, reload pending, giữ/thả. So cùng seed, không đổi phần thưởng hoặc phát lại giao dịch. |
| PB-06 | Mặt nền và vùng mái, bước theo vật liệu, lá/cỏ, dấu chân tạm, bắn nước, gió, ướt và indoor/outdoor với mẫu local. | W01–W07. Đi từ đất qua gỗ vào dưới mái và qua mép kính trong mưa thử. Không xuyên mái, không ướt sai gameplay, pool thu hồi và âm đổi mặt đúng bước. |

## Ràng buộc

- **Luật** — [FARMING](../docs/FARMING.md), [ANIMALS](../docs/ANIMALS.md), [FISHING](../docs/FISHING.md) và [LIFE_ECONOMY](../docs/LIFE_ECONOMY.md) giữ thẩm quyền. Hủy không hoàn tác phần đã ghi hoặc xóa pending. Không lưu trạng thái tay dang dở.
- **Kỹ thuật** — Mở rộng navigation, Interaction và adapter quanh FarmSession. Dùng hình học đơn giản, giới hạn hành trình và animation. Thử một luồng trọn vẹn trước khi áp dụng rộng. Không tạo FSM câu, engine, kho, hàng ghi hay vòng tick song song.
- **Hình và trải nghiệm** — [ANIMATION](../docs/ANIMATION.md) quy định điểm chạm và blend. Chữ và viền rõ khi mute hoặc tắt rung. Không bắt ngắm từng pixel.
- **Hiệu năng** — Đếm query/tick, cấp phát proxy cho 16 con, số hạt, giọng và delta CPU/GPU theo [ngân sách](../docs/PERFORMANCE_BUDGET.md). Giới hạn cue theo vùng, không bỏ sự kiện gameplay.
- **Kiểm thử** — [QA](../docs/QUALITY_ASSURANCE.md), thử lệch góc, mất capture, thao tác 3 ngón, 30/60/90/144, đổi tốc độ, lỗi save và fallback không audio/haptic. Lưu log lệnh–cue–revision và clip trước/sau từng loại.
- **Bàn giao** — API đã nối, fixture và hồi quy, trạng thái từng ID, danh sách tích hợp 07/08/09. **Ngoài phạm vi** — Recipe, bộ 12 món, dịch vụ live và art phát hành.
- **Hoàn tất** khi PB-01–04, PB-05A, PB-05B, PB-06, WORLD-01–04, FARM-01–07, AN-01–04/AN-06, FISH-01–05 và SAVE-01–05 qua trong phạm vi, hồ sơ cập nhật. AN-05 vẫn thuộc 11.5. Thiếu gate ghi PARTIAL/BLOCKED.

## Prompt Codex

Đọc AGENTS.md, docs/PROGRESS.md, phases/06b-interaction.md và nhóm ID liên quan. Xác minh 06A và ngoại lệ D67 và D69 chỉ áp dụng cho PB-01–04, PB-05A, PB-05B và PB-06, chỉ làm lát PB được giao, kiểm chuỗi từ input tới commit, ghi AC, regression và chi phí. Dừng triển khai 06B tại PB-06. [D79](../docs/DECISIONS.md) mở riêng 07 có điều kiện, giữ 06B PARTIAL.
