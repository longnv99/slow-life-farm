## 09.4 · Hồ và trải nghiệm câu cá

**Draft · VA-04 PARTIAL**. Nhánh `phase/09.4-water-fishing` từ `845d25f`, so với main. D106 cho triển khai A–H có điều kiện. Giữ duyệt tay D105, các FAIL cũ và điểm dừng trước 09.5.

- Mặt hồ theo bờ, Fresnel, phản xạ theo gương gần nhất, nền sỏi khúc xạ cục bộ, hướng gió và vòng mưa. Không thêm render target hay pass toàn cảnh.
- Cần graphite, cán bần, máy câu, bốn khoen và dây có viền. Giữ socket, rig và quỹ đạo. Phao không báo trước Bite. Dùng chung giọt cho điểm rơi, cá vùng, nâng và thả sau khi ghi.
- Không sửa logic câu, phần thưởng, input, camera, RNG hoặc lưu trữ.

| [V4 gốc](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-before.webp) | [V4 sau ghép](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-after.webp) |
|---|---|
| ![Trước](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-before.webp?raw=true) | ![Sau](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-after.webp?raw=true) |

[So tám ảnh](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/review.html) · [Quăng cần](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/cast.mp4) · [Thu và thả cá](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/fight.mp4) · [Phương pháp, build và chi phí](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/README.md) · [Kết quả từng ca](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/TESTS.md)

Ở V4, draw chính 69 → 42, lượt gương gần nhất giữ 18, tam giác chính 423.905 → 439.487. Buffer +332.652 byte, một chương trình shader thêm, texture giữ 13. Chưa đo p99 hay GPU trên Iris Xe.

Typecheck, lint, build, 48 selector và 374 unit đạt. Chromium 8/106 đạt, 98 trượt, gồm 35 ca walk ở support.ts:84 và 10 ca chờ mở ở support.ts:59. SAVE-01 còn FAIL. Hai luồng kiểm trực tiếp qua IndexedDB ghi nhận đúng một cá khi bấm đúp. FISH-05 túi đầy qua. Giữ VA03A-03, E08-01 và PA02-01. Chưa có nghiệm thu phần cứng P2, duyệt hình 09.4 hoặc Release Acceptance.

### Playtest

1. Chạy build production, tới bến `/?env=V4&quality=medium`, chọn 6, giữ và thả E ở 3/25 m. Xem tay đỡ, dây qua khoen, gợn tại điểm rơi, chóp phao và chữ chờ.
2. Đổi V5 Low với chạm, V6 High ban đêm. Kiểm Assist, giảm rung, mở sổ khi Bite, giật, thu và nhả, hủy hoặc đổi slot, giữ và thả sau reload. Kiểm kho đúng một lần.
3. Đo P2 dock cùng cấu hình trên hai bản, kiểm gương lúc quay lại, thử laptop và mobile thật. Chỉ xét bước sau khi có quyết định riêng của chủ dự án. Không merge hoặc deploy trong phiên này.
