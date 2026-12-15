# Phase 04 — Fishing System Development
## Prompt thực thi
Bạn là Senior Game Developer/Technical Artist. Đọc AGENTS.md, docs/PROGRESS.md, docs/ROADMAP.md, docs/ACCEPTANCE.md và docs/FISHING.md. Kiểm tra gate trước, baseline và thay đổi người dùng. Triển khai code thật trong phạm vi dưới đây, không chạy phase khác.
## Scope
Xây mới FSM theo docs/FISHING.md và reference/fishing/, 4 cá, pendingCatch, keep/release, Assist, regression.
## Gate
FISH-01–05 và kiểm tra WORLD-04.
## Quy trình
1. Xác định module liên quan trong Farm Retreat, file cần sửa, test trước khi sửa. Nếu blocker hoặc xung đột tài liệu, báo rõ.
2. Implement domain/config trước, adapter/render/UI sau; không duplicate desktop/mobile.
3. Chạy typecheck, lint, unit, build, browser test liên quan và regression. Ghi lệnh/kết quả thực; screenshot/metrics nếu phù hợp. Không giả lập bằng chứng.
4. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST; ghi AC pass/fail/unverified và việc hoãn. Gate chưa đạt → PARTIAL/BLOCKED. Dừng và báo cáo; không push/deploy nếu chưa được phép.

## Chỉ mục lịch sử 1.1 · không mở lại phase

- **Mục tiêu** — Hoàn thành vòng câu độc lập. **Phụ thuộc** — [03](03-animals.md) và hành lang bến 01.
- **Hiện trạng đầu vào** — World, bến và clock có trước, chưa có FSM.
- **Chức năng, luật và kỹ thuật** — Bốn loài, một FSM 60 Hz, một pending theo ID, không lệ thuộc tốc độ vườn. Chi tiết theo Scope, Gate và phần Phase 04 trong [TECHNICAL](../docs/TECHNICAL.md).
- **Hình, trải nghiệm và hiệu năng** — Quan sát cần, dây, phao và tension, đo nhịp tại bến trong các luồng chuột và touch.
- **Bàn giao và ngoài phạm vi** — FSM, sổ, save và bộ ảnh 04. Không nhập save Fishing Retreat hoặc thêm mồi bắt buộc.
- **Hoàn tất** theo Gate và quy trình kiểm thử gốc. Tra [PROGRESS](../docs/PROGRESS.md) và [bằng chứng 04](../docs/evidence/04/) để biết phạm vi đã thử và phần hoãn. Prompt trên được lưu để đối chiếu, không tự chạy lại.
