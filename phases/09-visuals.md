# Phase 09 · Visual Overhaul & Immersion

**Mục tiêu** — Đưa cả cảnh và chi tiết trong tầm tay tới chuẩn bán hiện thực cao nguyên.

**Phụ thuộc** — [08](08-environment.md) phải DONE. **Hiện trạng** — Mốc 06 có shader hồ, mesh procedural và LOD cây. Dùng 08 để dựng nền theo giờ thật hoặc mô phỏng cố định.

## Phạm vi và cách thực hiện

Thực hiện từng phiên theo thứ tự dưới đây. Mỗi bước sau phụ thuộc bước liền trước. File này dùng để kiểm gate cha sau bước cuối, không cấp quyền chạy cả chuỗi.

- [09.0 · Visual Audit & Art Direction](09.0-audit.md)
- [09.1 · Terrain & Landscape](09.1-terrain.md)
- [09.2 · Vegetation & Nature](09.2-vegetation.md)
- [09.3 · Architecture & Interior](09.3-architecture.md)
- [09.4 · Water & Fishing Visuals](09.4-water.md)
- [09.5 · Farming Visuals & Effects](09.5-crops.md)
- [09.6 · Animal Models & Animation](09.6-animals.md)
- [09.7 · Lighting & Atmosphere](09.7-lighting.md)
- [09.8 · Environmental VFX & Post-processing](09.8-effects.md)
- [09.9 · Visual Consistency & Quality Review](09.9-review.md)

## Yêu cầu và nghiệm thu

- **Chức năng và luật** — Đồng nhất bề mặt, kiến trúc, tay, vật nuôi, ánh sáng và thời tiết. Không thay luật gameplay, collider hoặc ID bằng thay đổi art.
- **Kỹ thuật** — Giữ R3F/WebGL2, dùng pass có chi phí đo được, asset có nguồn, fallback và dispose.
- **Hình và trải nghiệm** — Duyệt sáu góc thật và tuyến động. Không có placeholder cuối.
- **Hiệu năng** — Đo delta CPU/GPU và bộ nhớ từng thay đổi, đo cả cảnh ở 09.9.
- **AC bắt buộc** — VA-00–09, UX-04 và UX-07. Xem [nguồn chính](../docs/VISUAL_QUALITY.md).
- **Kiểm thử** — So before/after, quyền, pose, clip, đủ regression, người dùng duyệt sáu góc. Áp dụng [QA chung](../docs/QUALITY_ASSURANCE.md).
- **Bàn giao** — Sản phẩm các bước, bảng AC với bằng chứng cùng build tích hợp, hạn chế và handover.
- **Ngoài phạm vi** — Thêm nội dung gameplay, mua asset, UI overhaul.
- **Hoàn tất** khi mọi bước và AC bắt buộc đã PASS, không blocker. Ghi PARTIAL/BLOCKED nếu thiếu.

## Prompt Codex

Đọc AGENTS.md, docs/PROGRESS.md, phases/09-visuals.md. Nếu được giao một bước, chỉ làm file bước đó. Nếu được giao nghiệm thu 09, đối chiếu bằng chứng toàn chuỗi và báo từng AC còn thiếu. Dừng ở gate.
