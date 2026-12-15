# Phase 01 — Farm world & interaction
## Prompt thực thi
Bạn là Senior Game Developer/Technical Artist. Đọc AGENTS.md, docs/PROGRESS.md, docs/ROADMAP.md, docs/ACCEPTANCE.md và docs/GAME_DESIGN.md, docs/UX_ART.md. Kiểm tra gate trước, baseline và thay đổi người dùng. Triển khai code thật trong phạm vi dưới đây, không chạy phase khác.
## Scope
Bố trí nhà, hồ, vườn, chuồng, kho, lối đi; collision, interaction raycast, hotbar, desktop/touch. Thiết kế hồ và bến mới theo yêu cầu câu cá.
## Gate
WORLD-01 đi mọi khu vực không xuyên/rơi; WORLD-02 touch move/look/action; WORLD-03 lối đi và camera đạt; WORLD-04 fishing regression (UNVERIFIED tới khi có FSM tại Phase 04).
## Quy trình
1. Xác định module liên quan trong Farm Retreat, file cần sửa, test trước khi sửa. Nếu blocker hoặc xung đột tài liệu, báo rõ.
2. Implement domain/config trước, adapter/render/UI sau; không duplicate desktop/mobile.
3. Chạy typecheck, lint, unit, build, browser test liên quan và regression. Ghi lệnh/kết quả thực; screenshot/metrics nếu phù hợp. Không giả lập bằng chứng.
4. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST; ghi AC pass/fail/unverified và việc hoãn. Gate chưa đạt → PARTIAL/BLOCKED. Dừng và báo cáo; không push/deploy nếu chưa được phép.

## Chỉ mục lịch sử 1.1 · không mở lại phase

- **Mục tiêu** — Đi bộ tới mọi hoạt động và chọn đúng mục tiêu. **Phụ thuộc** — [00](00-audit.md).
- **Hiện trạng đầu vào** — 00 chỉ có cảnh thử và pose giới hạn.
- **Chức năng, luật và kỹ thuật** — Dùng chung mặt bằng 150×150 m, lưới, biên bờ và một input. Không phát thưởng qua gợi ý. Chi tiết theo Scope, Gate và phần Phase 01 trong [TECHNICAL](../docs/TECHNICAL.md).
- **Hình, trải nghiệm và hiệu năng** — Kiểm camera từ hiên đến bến, tuyến đi bộ dưới 60 s, tầm 2,5 m, đo draw và rAF theo hành trình.
- **Bàn giao và ngoài phạm vi** — World, hotbar, test và ảnh 01. Chưa làm canh tác. WORLD-04 được kiểm sau ở 04.
- **Hoàn tất** theo Gate và quy trình kiểm thử gốc. Tra [PROGRESS](../docs/PROGRESS.md) và [bằng chứng 01](../docs/evidence/01/) để biết phạm vi đã thử và phần hoãn. Prompt trên được lưu để đối chiếu, không tự chạy lại.
