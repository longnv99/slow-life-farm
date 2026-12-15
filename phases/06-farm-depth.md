# Phase 06 — Farm expansion & greenhouse
## Prompt thực thi
Bạn là Senior Game Developer/Technical Artist. Đọc AGENTS.md, docs/PROGRESS.md, docs/ROADMAP.md, docs/ACCEPTANCE.md và docs/FARMING.md, docs/ANIMALS.md. Kiểm tra gate trước, baseline và thay đổi người dùng. Triển khai code thật trong phạm vi dưới đây, không chạy phase khác.
## Scope
8 cây, 48 ô mở khóa, nhà kính 12 ô, vịt/dê/cừu/bò theo config và animation riêng.
## Gate
FARM-01–07, AN-01–04/06 toàn bộ loài.
## Quy trình
1. Xác định module reuse, file cần sửa, test trước khi sửa. Nếu blocker hoặc xung đột tài liệu, báo rõ.
2. Implement domain/config trước, adapter/render/UI sau; không duplicate desktop/mobile.
3. Chạy typecheck, lint, unit, build, browser test liên quan và regression. Ghi lệnh/kết quả thực; screenshot/metrics nếu phù hợp. Không giả lập bằng chứng.
4. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST; ghi AC pass/fail/unverified và việc hoãn. Gate chưa đạt → PARTIAL/BLOCKED. Dừng và báo cáo; không push/deploy nếu chưa được phép.

## Chỉ mục lịch sử 1.1 · không mở lại phase

- **Mục tiêu** — Mở rộng vườn, nhà kính và đủ năm loài. **Phụ thuộc** — [05](05-inventory.md).
- **Hiện trạng đầu vào** — 05 có kho, quầy, world v4, 12 ô và ba gà.
- **Chức năng, luật và kỹ thuật** — 24 ô khởi đầu đến 48+12, giữ quy tắc tái sinh và sản phẩm theo ID, migration v5. Chi tiết theo Scope, Gate và phần Phase 06 trong [TECHNICAL](../docs/TECHNICAL.md).
- **Hình, trải nghiệm và hiệu năng** — Stage và loài nhận diện được, giữ thu có phản hồi. Đo cảnh đầy 60 s, không suy ra QA-01.
- **Bàn giao và ngoài phạm vi** — Cấu hình, AI, mở rộng, migration, test và ảnh 06. Chưa làm nhà, thời tiết live hoặc art cuối.
- **Hoàn tất** theo Gate và quy trình kiểm thử gốc. Tra [PROGRESS](../docs/PROGRESS.md) và [bằng chứng 06](../docs/evidence/06/) để biết phạm vi đã thử và phần hoãn. Prompt trên được lưu để đối chiếu, không tự chạy lại.
