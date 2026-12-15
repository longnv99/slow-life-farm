# Phase 00 — Project Initialization & Foundation
## Prompt thực thi
Bạn là Senior Game Developer/Technical Artist. Đọc AGENTS.md, docs/PROGRESS.md, docs/ROADMAP.md, docs/ACCEPTANCE.md và docs/TECHNICAL.md. Kiểm tra gate trước, baseline và thay đổi người dùng. Triển khai code thật trong phạm vi dưới đây, không chạy phase khác.
## Scope
Kiểm kê baseline greenfield, khởi tạo React/TS/Vite, Three.js/R3F, loop, input chung, config, interface persistence, scene kiểm tra WebGL2, unit và browser test. Không làm bản đồ hoặc gameplay các phase sau.
## Gate
INIT-01 baseline và ranh giới module có tài liệu, bảo toàn reference. INIT-02 typecheck, lint, unit, build và preview thành công. INIT-03 loop 60 Hz, tick 4/1 Hz, giới hạn catch-up, input desktop/touch và reset có test. INIT-04 config và hợp đồng save có version, namespace riêng, kiểm tra dữ liệu. INIT-05 scene WebGL2 vẽ được trên desktop và viewport cảm ứng, có thông báo khi thiếu hoặc mất context, lưu ảnh từ build. Ghi riêng kết quả máy thật.
## Quy trình
1. Xác định module liên quan trong Farm Retreat, file cần sửa, test trước khi sửa. Nếu blocker hoặc xung đột tài liệu, báo rõ.
2. Implement domain/config trước, adapter/render/UI sau; không duplicate desktop/mobile.
3. Chạy typecheck, lint, unit, build, browser test liên quan và regression. Ghi lệnh/kết quả thực; screenshot/metrics nếu phù hợp. Không giả lập bằng chứng.
4. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST; ghi AC pass/fail/unverified và việc hoãn. Gate chưa đạt → PARTIAL/BLOCKED. Dừng và báo cáo; không push/deploy nếu chưa được phép.

## Chỉ mục lịch sử 1.1 · không mở lại phase

- **Mục tiêu** — Đặt nền dự án greenfield. **Phụ thuộc** — Không có phase trước.
- **Hiện trạng đầu vào** — Không có mã, save hay asset nguồn bắt buộc.
- **Chức năng, luật và kỹ thuật** — Một loop 60 Hz, đầu vào chung, thiết lập có version, không tiến trình offline. Chi tiết theo Scope, Gate và phần Phase 00 trong [TECHNICAL](../docs/TECHNICAL.md).
- **Hình, trải nghiệm và hiệu năng** — Kiểm scene WebGL2 và fallback trên sáu viewport, đo bundle và rAF ban đầu.
- **Bàn giao và ngoài phạm vi** — Bộ công cụ, scene, test và ảnh 00. Chưa làm world hoặc gameplay.
- **Hoàn tất** theo Gate và quy trình kiểm thử gốc. Tra [PROGRESS](../docs/PROGRESS.md) và [bằng chứng 00](../docs/evidence/00/) để biết phạm vi đã thử và phần hoãn. Prompt trên được lưu để đối chiếu, không tự chạy lại.
