# Phase 03 — Chicken & animal foundation
## Prompt thực thi
Bạn là Senior Game Developer/Technical Artist. Đọc AGENTS.md, docs/PROGRESS.md, docs/ROADMAP.md, docs/ACCEPTANCE.md và docs/ANIMALS.md. Kiểm tra gate trước, baseline và thay đổi người dùng. Triển khai code thật trong phạm vi dưới đây, không chạy phase khác.
## Scope
3 gà, waypoint, needs, feed/water/pet, trứng, animation, save.
## Gate
AN-01–04, AN-06 cho gà; stress 16 con hoãn phase 11.
## Quy trình
1. Xác định module reuse, file cần sửa, test trước khi sửa. Nếu blocker hoặc xung đột tài liệu, báo rõ.
2. Implement domain/config trước, adapter/render/UI sau; không duplicate desktop/mobile.
3. Chạy typecheck, lint, unit, build, browser test liên quan và regression. Ghi lệnh/kết quả thực; screenshot/metrics nếu phù hợp. Không giả lập bằng chứng.
4. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST; ghi AC pass/fail/unverified và việc hoãn. Gate chưa đạt → PARTIAL/BLOCKED. Dừng và báo cáo; không push/deploy nếu chưa được phép.

## Chỉ mục lịch sử 1.1 · không mở lại phase

- **Mục tiêu** — Chăm ba gà và thu trứng an toàn. **Phụ thuộc** — [02](02-farming.md).
- **Hiện trạng đầu vào** — 02 đã có farm clock và lưu tối thiểu.
- **Chức năng, luật và kỹ thuật** — AI theo vùng, quyết định 4 Hz, sản phẩm theo ID, không chết hoặc trừ bond. Chi tiết theo Scope, Gate và phần Phase 03 trong [TECHNICAL](../docs/TECHNICAL.md).
- **Hình, trải nghiệm và hiệu năng** — Kiểm bước, ăn, nghỉ và vuốt, đo rAF và draw sân gà theo bằng chứng đã có, chưa chốt AN-05.
- **Bàn giao và ngoài phạm vi** — Đàn, hoạt ảnh, save, kiểm thử và ảnh 03. Chưa mở bốn loài sau.
- **Hoàn tất** theo Gate và quy trình kiểm thử gốc. Tra [PROGRESS](../docs/PROGRESS.md) và [bằng chứng 03](../docs/evidence/03/) để biết phạm vi đã thử và phần hoãn. Prompt trên được lưu để đối chiếu, không tự chạy lại.
