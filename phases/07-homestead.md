# Phase 07 · Homestead & Daily Life

**Mục tiêu** — Nhà gỗ có thể sử dụng hàng ngày, từ ngồi ngắm hồ đến nấu và đặt đồ, hoàn toàn tùy chọn.

**Phụ thuộc** — Giao dịch và save 05–06, tay và nền 06A, [06B](06b-interaction.md) PB-01–04, PB-05A, PB-05B, PB-06. [D79](../docs/DECISIONS.md) mở có điều kiện trên nền đã triển khai tại `6d02ffd` (base toàn 07). 06A và 06B vẫn PARTIAL, giữ toàn bộ gate và issue. Đọc [LIFE_ECONOMY](../docs/LIFE_ECONOMY.md) và [ma trận H01–H16](../docs/INTERACTION_MATRIX.md).

**Nền trước 07** — 06 có nhà đi vào được, tea, kitchen, bed và ghế có ghi chú. Sổ cá và bảng đàn tồn tại riêng. World v5 kiểm tra chính xác trường, tập khóa vật phẩm và cân bằng cá. Kiểm lại các mẫu tương tác đã bàn giao ở 06B.

## Bốn bước tuần tự, mỗi bước nhận việc riêng

### 07A · Home Interaction & Daily Activities

Sau nền D79. LIFE-05, H01–08, kiểm lối đi, hủy, ngắt và hồi quy đồng hồ, save, câu. H04 bàn giao override cho 08. Trạng thái nhà trong phiên, giữ world v5. Dừng trước 07B.

Nối cửa, cửa sổ, ngăn tủ, công tắc, ghế trong nhà/ngoài trời, giường, trà/cà phê và lò sưởi. Dùng neo, proxy, âm và điểm thoát của 06B. Cung cấp trạng thái đèn cho 08. Không để trang trí chặn hoạt động.

### 07B · Persistence & Data Migration

Sau 07A. SAVE-01–05, FISH-01–05, nền dữ liệu LIFE-03/04/06. Thiết kế migration trước khi thêm món. Xác định schema kế tiếp, defaults cho v1–5, trường sổ và công thức. Kiểm tra tồn cá sau bán và **tiêu thụ** theo loài. Cập nhật allowlist, validator, backup, JSON và fixture cùng nhau. Dùng hàng ghi hiện có. Không giảm kept hoặc xóa kỷ lục.

Ngày 17/12/2026, D79 mở đến 07B trên `0fd32dd`. [World v6 và kiểm thử](../docs/evidence/07B/README.md) theo [D81](../docs/DECISIONS.md). Giữ 06A, 06B và 07A PARTIAL, mọi issue và nghiệm thu. Dừng trước 07C.

### 07C · Cooking & Food Experience

Sau 07B. LIFE-03/05, H09–11. Bốn công thức, nấu 2–5 s, thưởng thức/bán. Tách panel chọn món đang pause khỏi thời gian hành động active. Giao dịch cả lô sau kiểm lại nguyên liệu và chỗ cho kết quả. Không lưu tiến độ thao tác dở.

Ngày 17/12/2026, D79 mở đến 07C trên `df2da33`. [D82](../docs/DECISIONS.md) và [kiểm chứng bếp](../docs/evidence/07C/README.md) dùng hợp đồng D81. Giữ nguyên các issue và gate đã có. Dừng trước 07D.

### 07D · Decoration, Creative Mode & Journal

Sau 07C. LIFE-04–06, H12–16. Mười hai món snap, preview, xoay, đặt, hủy, nhấc lại. Dùng ID cố định, slot và góc hợp lệ. Thử Creative bằng bản nháp tách biệt. Gộp sổ cây, đàn, cá và món qua dữ liệu domain, không phục dựng lịch sử không có trong save.

Ngày 17/12/2026, D79 mở đến 07D trên `26f4988`. [D83](../docs/DECISIONS.md) và [bằng chứng](../docs/evidence/07D/README.md). Giữ nguyên các issue và nghiệm thu cũ. Dừng sau 07D, chưa đóng 07, chưa mở 08.

## Kiểm tích hợp và ổn định

Ngày 17/12/2026, sau 07D `87a170a`, [D79](../docs/DECISIONS.md) mở nghiệm thu chung từ `6d02ffd`. [Kết quả theo gate](../docs/evidence/integration-07/README.md) PARTIAL. Luồng nhà, save, Creative, sổ và hồi quy tự động đã kiểm. Giữ H07D-02/03 và H07-01 cùng mọi điều kiện trước. Chưa đóng 07, chưa mở 08.

## Ràng buộc và gate

- **Luật** — LIFE-03 nấu, hủy, reload không nhân đôi. LIFE-04 trang trí lưu đúng và không chặn cửa/lối đi. LIFE-05 mọi hoạt động tùy chọn, không penalty, không skip giờ. LIFE-06 sổ và unlock đúng ID. Giữ LIFE-01–02.
- **Kỹ thuật** — Giữ bếp trong domain TS, preview và commit dùng cùng kiểm tra. Một thay đổi save có migration, không đổi DB vì đổi schema. Truyền vùng mái, điểm sáng và nguồn âm cho 08.
- **Hình và trải nghiệm** — Tay chạm đúng vật, hạ mắt khi ngồi, không khóa camera sau đứng dậy. Hơi nước, lửa và âm cục bộ có thể ngắt. Gợi ý lý do thiếu vật liệu hoặc snap sai.
- **Hiệu năng** — So trong/ngoài nhà, đủ 12 món, lò sáng và thao tác liên tục theo [budget](../docs/PERFORMANCE_BUDGET.md). Không tạo ánh sáng động cho từng món.
- **Kiểm thử** — [QA](../docs/QUALITY_ASSURANCE.md), tất cả món, cá từng loài, hết chỗ sau trừ, reload giữa nấu, hai input cùng lúc, lỗi ghi, pending, v1–5, thử đặt từng món sát cửa và đi mọi lối sau reload. So world trước/sau Creative.
- **Bàn giao** — Luồng nhà, config, migration, test, clip, ảnh và dữ liệu tích hợp 08. **Ngoài phạm vi** — Xây tự do, hunger, thời tiết live, art cuối.
- **Hoàn tất** khi LIFE-03–06, lối đi, SAVE-01–05, FISH-01–05 và hồi quy chung PASS. Ghi PARTIAL/BLOCKED nếu thiếu.

## Prompt Codex

Đọc AGENTS.md, docs/PROGRESS.md và phases/07-homestead.md. Theo D79 trên nền 06A/06B PARTIAL, làm đúng lát 07 được giao. Bảo toàn số cá theo loài, guard và lối đi. Ghi kết quả LIFE/SAVE/FISH, cập nhật hồ sơ và dừng.
