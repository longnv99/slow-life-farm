# WOOD-02 · Đèn trên trụ cuối cầu

[Trước và sau](review.html) · [Bộ đếm, camera và SHA-256](cost.json) · [Phạm vi 13.6](../../../../phases/13.6-rustic-wood-signage.md) · [Đối chiếu bốn mẫu trước lần sửa này](../refinement/README.md)

Trong [PR #54](https://github.com/longnv99/slow-life-farm/pull/54), chủ dự án duyệt đặt đèn vintage trực tiếp lên trụ thứ sáu. So với `f407828`, mã `c41191b` thay riêng thân 19 cm ở bến bằng cùng trụ vuông 34 cm, mũ vát, đai sắt, hai đinh, hai vòng dây và nút buộc như năm vị trí khác. Đèn hiên vẫn dùng chân riêng. Hai chụp đèn dùng chung một nhóm instancing.

| Trước | Sau |
|---|---|
| ![Hai trụ khác cỡ](before/desktop-night-lamp.webp) | ![Hai trụ cùng cỡ](after/desktop-night-lamp.webp) |
| ![Đế đèn trên mặt cầu](before/mobile-day-post.webp) | ![Đế đồng trên mũ gỗ](after/mobile-day-post.webp) |

## Tự rà soát

- Đế đồng tựa trên mũ gỗ ở cao độ 1,013 m. Đỉnh đèn vẫn ở 1,56 m, bóng đèn và điểm tương tác giữ nguyên. Không sửa vật lý, đường đi, vị trí câu cá, nội thất hay save.
- Lần kiểm đầu thấy vân gỗ trên mép vát bị lóa khi bật đèn. Đã giảm độ sáng của phần gỗ dưới đế đồng, chỉ ở trụ sát bóng đèn và phía trên cao độ mặt cầu. Không thay vị trí, cường độ nguồn sáng, mạch điều khiển hay vùng chiếu xuống ván cầu.
- Cả hai góc cận đều thấy vân dọc của trụ, hai vòng thừng và đinh trên đai sắt. Ở 21h, vùng sáng dưới đế đồng dịu hơn sau khi chỉnh, vẫn thấy vân gỗ. Dấu góc mảnh gần đèn là khung ngắm của tương tác có sẵn.

## Kiểm tra T1/P0

Chỉ dùng `test:targeted` với một worker và QA hình trong phạm vi, kể cả bước D. Không chạy full suite, changed, delta, benchmark, lint hay typecheck riêng. Chín ca riêng biệt. Sau khi xử lý lóa, chỉ kiểm lại nhóm WOOD-02 và các góc bị ảnh hưởng.

```sh
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers
npm run test:targeted -- --session wood136 --workers 1 --suite tests/unit/graphics.test.ts --name "13.6 WOOD-02 dock" --reason "Check the shared dock supports and vintage head against the unchanged porch, bulb position and light controls."
```

| Bộ lọc --name trên cùng lệnh | Lượt | Thời gian | Kết quả |
|---|---|---:|---|
| `13.6 WOOD-02 dock` | run-CyWlSa | 4,05 s | 5 PASS, trụ, đinh, dây, độ cao đế và bóng |
| `13.4 keeps both lanterns grounded` | run-K0miFv | 3,53 s | 2 PASS, hai mức chi tiết |
| `13.4 preserves manual overrides` | run-DblQB2 | 3,65 s | 1 PASS, công tắc và nguồn sáng dùng chung |
| `13.4 follows the sky` | run-0FGQHi | 4,14 s | 1 PASS, ngày đêm và tạm dừng |
| `13.6 WOOD-02 dock` với `--reason "Recheck lamp seat and shared dock geometry after shielding the wood immediately below the bronze skirt."` | run-i5H91n | 1,33 s | FAIL trước khi chạy unit. Liên kết từ PROJECT_HANDOVER đến trang bằng chứng này còn thiếu. |
| `13.6 WOOD-02 dock` với `--reason "Added the missing dock-lamp evidence page flagged by run-i5H91n before Vitest. Recheck the five dock cases after shading the cap."` | run-iVPR1k | 4,62 s | 5 PASS sau khi bổ sung trang |

## Chi phí riêng của lần sửa

Một nắp vát, hai dải kim loại và hai đinh thêm 148 tam giác vào các nhóm đã có. Shader đèn thu các tam giác chân đèn cũ về một điểm ở bến, dùng lại thuộc tính đỉnh có sẵn. GPU vẫn nhận các đỉnh đó, không vẽ thêm chân đèn. Dây giữ 2.360 tam giác trên Low và 3.968 trên High, bỏ thuộc tính màu ba byte mỗi đỉnh, giảm 4.644 byte trên Low và 7.374 byte trên High cho riêng lưới dây. Dùng lại bản đồ gỗ, vân dây và ánh sáng. Không thêm cấp phát mỗi khung hình.

Bốn cặp giữ nguyên số lệnh vẽ và số texture. Mỗi góc tăng 148 tam giác, dưới 0,035% tổng số tam giác của khung hình. Chunk Lake có mã quan sát tăng từ 320,06 lên 320,20 kB gzip.

| Góc | Lệnh vẽ | Tam giác | Hình học | Texture | Chương trình GPU |
|---|---:|---:|---:|---:|---:|
| High · 21h00 · Hai trụ cuối cầu · Đèn bật [trước](before/desktop-night-lamp.webp) / [sau](after/desktop-night-lamp.webp) | 23 → 23 | 519 927 → 520 075 | 90 → 90 | 19 → 19 | 77 → 76 |
| High · 10h00 · Chụp đèn và đầu trụ · Ban ngày [trước](before/desktop-day-detail.webp) / [sau](after/desktop-day-detail.webp) | 23 → 23 | 435 385 → 435 533 | 91 → 91 | 20 → 20 | 78 → 77 |
| Low · 10h00 · Trụ đèn và nút dây · Ban ngày [trước](before/mobile-day-post.webp) / [sau](after/mobile-day-post.webp) | 22 → 22 | 423 557 → 423 705 | 88 → 88 | 19 → 19 | 58 → 57 |
| Low · 21h00 · Trụ đèn và nút dây · Ban đêm [trước](before/mobile-night-post.webp) / [sau](after/mobile-night-post.webp) | 21 → 21 | 423 543 → 423 691 | 88 → 88 | 19 → 19 | 58 → 57 |

Ảnh từ hai bản Vite production với mã quan sát ngoài kho. Chromium 156.0.8078.79 trên Linux, ANGLE SwiftShader. Desktop High 1366 × 768 và Mobile Low cảm ứng ngang mô phỏng 844 × 390, DPR 1. Giữ camera, preset, FOV 70°, Y = 1,65 m và V2 lúc 10h hoặc V6 lúc 21h trong từng cặp. Seed 808 và 53. Ảnh Desktop High ban đêm trước sửa dùng lại khung hình của lượt `f407828`. Đọc `renderer.info` tại khung thứ năm của mỗi góc sau khi nạp font. Lệnh vẽ và tam giác chỉ tính lượt vẽ lên màn hình. Hoạt ảnh có thể lệch vài khung. Vite vẫn cảnh báo chunk trên 500 kB.

Development Acceptance PARTIAL chờ duyệt hình. Release Acceptance PARTIAL chưa kiểm FPS, bộ nhớ GPU và thiết bị Android/iOS thật. Chưa kiểm mưa và điều khiển trực tiếp trong game. Giữ nguyên các tồn đọng của 13.6.
