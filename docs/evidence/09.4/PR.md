## 09.4 · Hồ và trải nghiệm câu cá

**PR #3 · VA-04 PARTIAL · Chưa sẵn sàng merge**. Nhánh `phase/09.4-water-fishing` từ `845d25f`, so với main. D106 cho triển khai A–H có điều kiện. Giữ duyệt tay D105, các FAIL cũ và điểm dừng trước 09.5.

- Mặt hồ theo bờ, Fresnel, phản xạ theo gương gần nhất, nền sỏi khúc xạ cục bộ, hướng gió và vòng mưa. Không thêm render target hay pass toàn cảnh.
- Cần graphite, cán bần, máy câu, bốn khoen và dây có viền. Giữ socket, rig và quỹ đạo. Phao không báo trước Bite. Dùng chung giọt cho điểm rơi, cá vùng, nâng và thả sau khi ghi.
- Không sửa logic câu, phần thưởng, input, camera, RNG hoặc lưu trữ.

| [V4 gốc](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-before.webp) | [V4 sau ghép](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-after.webp) |
|---|---|
| ![Trước](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-before.webp?raw=true) | ![Sau](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/dusk-after.webp?raw=true) |

[So tám ảnh](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/review.html) · [Quăng cần](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/cast.mp4) · [Thu và thả cá](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/fight.mp4) · [Phương pháp, build và chi phí](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/README.md) · [Kết quả từng ca](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/TESTS.md)

Ở V4, draw chính 69 → 42, lượt gương gần nhất giữ 18, tam giác chính 423.905 → 439.487. Buffer +332.652 byte, một chương trình shader thêm, texture giữ 13. Chưa đo p99 hay GPU trên Iris Xe.

### Điều tra hồi quy

[Chi tiết đối chứng và kết quả sau sửa](https://github.com/longnv99/slow-life-farm/blob/phase/09.4-water-fishing/docs/evidence/09.4/stabilization/README.md)

- Lượt gốc D106 có 8/106 Chromium đạt, 98 trượt. 44 ca dừng trong walk, 12 khi ngắm, 15 khi mở cảnh hoặc chờ UI, 6 khi chờ di chuyển hay dữ liệu và 21 ca khác. FISH-05 qua, cả hai SAVE-01 trượt.
- Trước sửa kiểm thử, cùng 5 ca đạt 0/5 trên main và 0/5 trên PR với SwiftShader, một worker. Lần thăm dò riêng không xử lý hình học đạt 5/5 trên mỗi bản. Trên bốn khung kéo dài, input W đã nhận nhưng chỉ tiến 20 tick. Mesa llvmpipe cũng trượt walk. Không dùng phép cô lập, ảnh hoặc FPS của nó để nghiệm thu.
- Sửa cách chờ sau reload, quan sát giao dịch từ một tài liệu cùng origin và kiểm toàn bộ snapshot trước quyết định. Thêm unit P08 qua khung trễ, nhấn slot và giữ chuột trước tick tiếp theo. Không tăng timeout hoặc giảm độ chi tiết.
- Phép cô lập qua G02, G05 chuột/chạm, G06, P08, FISH-05, SAVE-01, hái hai lần và giao dịch bị hủy. Không thấy mất dữ liệu hay thưởng lặp trong mẫu này. Giữ VA04-01, VA04-02, VA03A-03, E08-01 và PA02-01. Chưa có nghiệm thu P2 trên phần cứng, duyệt hình 09.4 hoặc Release Acceptance.

**Sau sửa kiểm thử `cf4b7c7`** · Cùng mẫu 5 ca trên SwiftShader đạt 1/5. Thêm FISH-05, kết quả từng ca cuối là 2 PASS và 4 FAIL. SAVE-01 v6 và FISH-05 qua. V5 xác nhận đúng dữ liệu nhưng trượt thao tác mở túi. Loading trượt chờ HUD, P08 và PB-02 chuột trượt walk. 27 ca đi hết ở các lượt cô lập trên nhánh, không tính vào nghiệm thu. Static, typecheck, lint, build, 48/48 selector và 375/375 unit qua. Discovery khớp 106 ID. Giữ T2 Extended và P2 dock cho máy đại diện. Chưa chạy lại toàn bộ 106 ca.

### Playtest

1. Chạy build production, tới bến `/?env=V4&quality=medium`, chọn 6, giữ và thả E ở 3/25 m. Xem tay đỡ, dây qua khoen, gợn tại điểm rơi, chóp phao và chữ chờ.
2. Đổi V5 Low với chạm, V6 High ban đêm. Kiểm Assist, giảm rung, mở sổ khi Bite, giật, thu và nhả, hủy hoặc đổi slot, giữ và thả sau reload. Kiểm kho đúng một lần.
3. Đo P2 dock cùng cấu hình trên hai bản, kiểm gương lúc quay lại, thử laptop và mobile thật. Chỉ xét bước sau khi có quyết định riêng của chủ dự án. Không merge hoặc deploy trong phiên này.
