# Phase 02 — Farming vertical slice
## Prompt thực thi
Bạn là Senior Game Developer/Technical Artist. Đọc AGENTS.md, docs/PROGRESS.md, docs/ROADMAP.md, docs/ACCEPTANCE.md và docs/FARMING.md. Kiểm tra gate trước, baseline và thay đổi người dùng. Triển khai code thật trong phạm vi dưới đây, không chạy phase khác.
## Scope
3 cây đầu, 12 ô thử nghiệm, stage mesh, tưới, thu hoạch; transaction kho tối thiểu, farm clock và save tối thiểu.
## Gate
FARM-01–07 cho phạm vi 3 cây, greenhouse test hoãn tới phase 06.
## Quy trình
1. Xác định module reuse, file cần sửa, test trước khi sửa. Nếu blocker hoặc xung đột tài liệu, báo rõ.
2. Implement domain/config trước, adapter/render/UI sau; không duplicate desktop/mobile.
3. Chạy typecheck, lint, unit, build, browser test liên quan và regression. Ghi lệnh/kết quả thực; screenshot/metrics nếu phù hợp. Không giả lập bằng chứng.
4. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST; ghi AC pass/fail/unverified và việc hoãn. Gate chưa đạt → PARTIAL/BLOCKED. Dừng và báo cáo; không push/deploy nếu chưa được phép.

## Chỉ mục lịch sử 1.1 · không mở lại phase

- **Mục tiêu** — Hoàn tất một vòng trồng và thu. **Phụ thuộc** — [01](01-world.md).
- **Hiện trạng đầu vào** — 01 đã có 24 hộp luống, chưa có mô phỏng.
- **Chức năng, luật và kỹ thuật** — 12 ô thử, ba giống, clock 1 Hz, giao dịch trên bản sao, không spoil hoặc phạt offline. Chi tiết theo Scope, Gate và phần Phase 02 trong [TECHNICAL](../docs/TECHNICAL.md).
- **Hình, trải nghiệm và hiệu năng** — Xem bốn stage và phản hồi dụng cụ, đo vườn 12 ô, không tăng growth theo FPS.
- **Bàn giao và ngoài phạm vi** — Luật vườn, lưu tối thiểu, test và ảnh 02. Hoãn kính tới 06.
- **Hoàn tất** theo Gate và quy trình kiểm thử gốc. Tra [PROGRESS](../docs/PROGRESS.md) và [bằng chứng 02](../docs/evidence/02/) để biết phạm vi đã thử và phần hoãn. Prompt trên được lưu để đối chiếu, không tự chạy lại.
