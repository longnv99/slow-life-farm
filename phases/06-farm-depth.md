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
