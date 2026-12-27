# Phase 12 · Release & Deployment
**[D148](../docs/DECISIONS.md#d148)** · 12A Personal Release Preparation trên Cloud sau báo cáo 11.5. 12B Public Release và Hardware QA tạm hoãn. Giữ REL-01–04 và checklist dưới đây.


**Mục tiêu** — Đóng gói bản web đã nghiệm thu, xác nhận khả năng phát hành tĩnh trên Vercel.

**Phụ thuộc** — [11](11-qa.md) có báo cáo cuối 11.5, [ACCEPTANCE](../docs/ACCEPTANCE.md), [TECHNICAL](../docs/TECHNICAL.md) và [manifest](../docs/ASSET_MANIFEST.md). **Hiện trạng** — 06 build được dist tại máy, chưa có bằng chứng release hay URL production. Kiểm lại trạng thái khi nhận phase.

**Release Acceptance** — Theo [D85](../docs/DECISIONS.md), việc cho phép phát triển độc lập không miễn PF-05, QA-01–05, stress, soak, playtest hay Chrome Android và Safari iOS thật. Đối chiếu từng mục từng hoãn với đúng ứng viên. Thiếu bằng chứng giữ UNVERIFIED, chưa đủ nghiệm thu đa nền tảng. Mọi ngoại lệ theo REL-03 cần quyết định riêng, không thay trạng thái AC hoặc tự đổi phạm vi phát hành.

## Phạm vi và yêu cầu

- **Chức năng** — Khóa mã bản ứng viên, build sạch, preview, kiểm entry, đường dẫn, credits, quyền nguồn, README chạy/chơi, giới hạn và hướng dẫn xuất save trước khi đổi origin.
- **Luật** — Không backend/auth/cloud. Không gộp dữ liệu giữa origin, không hứa tải trang mới offline. Không đưa dữ liệu riêng, secret, hồ sơ kiểm thử hoặc asset chưa rõ quyền vào gói.
- **Kỹ thuật và cách làm** — Đối chiếu hash bản QA với dist, thử phục hồi bằng JSON trên hồ sơ tách biệt. Ghi cách quay lại bản phát hành phù hợp schema, bảo vệ save mới trước rollback. Xác minh điều kiện hosting và thời tiết khi thực sự phát hành. Chỉ deploy Vercel khi được phép riêng.
- **Hình và trải nghiệm** — Không placeholder hoặc nút giả, ảnh và credit đúng bản. Màn thiếu WebGL, từ chối quyền, mất mạng và save lỗi có cách xử lý.
- **Hiệu năng** — Kiểm transfer, first playable, smoke 3 mức và đối chiếu [ngân sách](../docs/PERFORMANCE_BUDGET.md) trên artifact cuối. Nếu đổi artifact chạy lại gate chịu ảnh hưởng.

## Nghiệm thu

Chuẩn bị phát hành chính thức dùng `--task release` theo [D75](../docs/DECISIONS.md), báo trước T3 và P3. Đối chiếu cùng artifact với gate 11, lưu bằng chứng stress, ổn định dài hạn và thiết bị theo [Budget](../docs/PERFORMANCE_BUDGET.md). Giữ quyền deploy riêng.

- **AC** — REL-01–04 theo [ma trận](../docs/ACCEPTANCE.md), không blocker nghiêm trọng. REL-04 có điều kiện, chỉ ghi URL đã truy cập và kiểm sau deploy được phép. Nếu chưa deploy ghi rõ chưa triển khai và không tuyên bố live.
- **Kiểm thử** — [QA chung](../docs/QUALITY_ASSURANCE.md), preview sạch, Continue, New hủy, import, thu, câu, bán, reload, lỗi mạng, máy thật. Lặp smoke tại URL khi có phép.
- **Bàn giao** — Artifact, hash, release notes, notice/credits, hướng dẫn backup/rollback, log và handover. **Ngoài phạm vi** — Domain, dịch vụ trả phí, thay đổi sản phẩm hay xuất bản chưa duyệt.
- **Hoàn tất** khi REL áp dụng có bằng chứng và không blocker. Thiếu gate ghi PARTIAL/BLOCKED. Không tự chuyển ngoại lệ thành PASS.

## Prompt Codex

Đọc AGENTS.md, docs/PROGRESS.md và phases/12-release.md. Xác minh gate 11, chỉ đóng gói và smoke phạm vi được phép. Không commit, push hoặc deploy nếu chưa được phép. Ghi REL theo bằng chứng, cập nhật handover và dừng.
