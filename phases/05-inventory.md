# Phase 05 — Inventory, economy & persistence
## Prompt thực thi
Bạn là Senior Game Developer/Technical Artist. Đọc AGENTS.md, docs/PROGRESS.md, docs/ROADMAP.md, docs/ACCEPTANCE.md và docs/LIFE_ECONOMY.md, docs/TECHNICAL.md. Kiểm tra gate trước, baseline và thay đổi người dùng. Triển khai code thật trong phạm vi dưới đây, không chạy phase khác.
## Scope
Kho, shop, transaction, cứu trợ, migration, backup, export/import, multi-tab.
## Gate
LIFE-01–02; SAVE-01–05.
## Quy trình
1. Xác định module reuse, file cần sửa, test trước khi sửa. Nếu blocker hoặc xung đột tài liệu, báo rõ.
2. Implement domain/config trước, adapter/render/UI sau; không duplicate desktop/mobile.
3. Chạy typecheck, lint, unit, build, browser test liên quan và regression. Ghi lệnh/kết quả thực; screenshot/metrics nếu phù hợp. Không giả lập bằng chứng.
4. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST; ghi AC pass/fail/unverified và việc hoãn. Gate chưa đạt → PARTIAL/BLOCKED. Dừng và báo cáo; không push/deploy nếu chưa được phép.

## Chỉ mục lịch sử 1.1 · không mở lại phase

- **Mục tiêu** — Mua bán và bảo vệ tiến trình cục bộ. **Phụ thuộc** — [04](04-fishing.md).
- **Hiện trạng đầu vào** — 04 có túi và cá chờ, thiếu kho và giao dịch đầy đủ.
- **Chức năng, luật và kỹ thuật** — Preview, xác nhận nguyên tử, kiểm revision, khôi phục và JSON giới hạn. Không nợ. Chi tiết theo Scope, Gate và phần Phase 05 trong [TECHNICAL](../docs/TECHNICAL.md).
- **Hình, trải nghiệm và hiệu năng** — Nhìn rõ lượng và tổng trên màn nhỏ, theo dõi kích thước build và tần suất ghi.
- **Bàn giao và ngoài phạm vi** — Kho, quầy, recovery, test và ảnh 05. Không backend hoặc cloud save.
- **Hoàn tất** theo Gate và quy trình kiểm thử gốc. Tra [PROGRESS](../docs/PROGRESS.md) và [bằng chứng 05](../docs/evidence/05/) để biết phạm vi đã thử và phần hoãn. Prompt trên được lưu để đối chiếu, không tự chạy lại.
