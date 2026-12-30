# PR #50 · Lưới sóng, bướm và ngưỡng mưa

So với `22e2373` trên cùng nhánh. Đạt **27/27 ca targeted**. [Số đo, mã kiểm tra ảnh và trạng thái khi chụp](cost.json). Thử trên bản dựng QA riêng, không đưa công cụ điều khiển cảnh vào game.

| Điều kiện | Trước | Sau |
|---|---|---|
| Low · 10,7 m/s | ![Lưới cũ](lake-before.webp) | ![Lưới thưa](lake-after.webp) |
| Auto · 0,2 giây sau khi hoa biến mất | ![Bướm đứng yên trong không khí](daisy-before.webp) | ![Bướm cất cánh về phía hàng rào](daisy-after.webp) |
| 300 tick mưa · 60 Hz | ![Trời nắng sau mưa nhưng bỏ qua cơ hội](bow-before.webp) | ![Cầu vồng khi đủ 5 giây và trúng lần xét](bow-after.webp) |

## VA-04, NAT-08 · Chi phí mặt hồ

Gió nhẹ dùng mặt nước phẳng sẵn có. Khi độ nhô đáng kể, lưới thưa giảm **72,4%** tam giác nước ở Low và **73,8%** ở High tại 8 và 10,7 m/s. Các hàng và cột mới tách dần theo biên độ sóng, dùng chung pha với vòng mưa và phao. Ở 12 m/s lưới đang chuyển tiếp và đã có đủ số tam giác. Tại 1,4 và [20 m/s](gale.webp), cả Low và High đều trùng từng pixel với ảnh gốc trước khi nén WebP.

Cùng cảnh mưa từ bến (0,18 m, −16,3 m), 10 giờ sáng, hướng gió 275°, seed thời tiết 808. Chromium 156 dùng ANGLE Mesa llvmpipe, DPR 1. Low cảm ứng ngang giả lập 844 × 390, High 1280 × 720. So khớp thời gian, độ trôi, zoom, ma trận máy ảnh và lịch phản chiếu. Sau khi đặt mỗi mức gió, chạy ít nhất 24 giây mô phỏng, làm nóng 5 khung rồi đo 10 cặp luân phiên thứ tự trước và sau. Hai hàng cuối đo lại sau khi giữ đúng cách làm tròn Float32 ở mép lưới High, loại hai tam giác chìm thừa.

| Mức | Gió m/s | Tam giác nước | Tam giác cả cảnh | Lệnh vẽ | ms/khung | Lưới vẽ KiB | JS sau GC MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| Low | 1,4 | 1.152 → 1.152 | 406.812 → 406.812 | 22 → 22 | 400,8 → 381,2 | 18,8 → 18,8 | 18,53 → 18,5 |
| Low | 5,1 | 9.460 → 1.152 | 415.118 → 406.810 | 22 → 22 | 331,65 → 317,35 | 173,7 → 18,8 | 18,9 → 18,92 |
| Low | 8 | 9.460 → 2.614 | 415.118 → 408.272 | 22 → 22 | 357,25 → 351,75 | 173,7 → 47,0 | 18,95 → 18,98 |
| Low | 10,7 | 9.460 → 2.614 | 415.119 → 408.273 | 22 → 22 | 322,55 → 312,7 | 173,7 → 47,0 | 19,08 → 19,12 |
| Low | 12 | 9.460 → 9.460 | 415.121 → 415.121 | 22 → 22 | 353,85 → 330 | 173,7 → 203,3 | 19,17 → 19,21 |
| Low | 20 | 9.460 → 9.460 | 415.123 → 415.123 | 22 → 22 | 393,85 → 370,85 | 173,7 → 203,3 | 19,23 → 19,28 |
| High | 1,4 | 1.152 → 1.152 | 437.010 → 437.010 | 24 → 24 | 579,7 → 557,85 | 18,8 → 18,8 | 20,15 → 20,2 |
| High | 5,1 | 46.590 → 1.152 | 482.441 → 437.003 | 24 → 24 | 540,3 → 401 | 867,1 → 18,8 | 20,51 → 20,51 |
| High | 8 | 46.590 → 12.190 | 482.434 → 448.034 | 24 → 24 | 511,5 → 446,75 | 867,1 → 224,6 | 20,55 → 20,58 |
| High | 10,7 | 46.590 → 12.190 | 482.418 → 448.018 | 24 → 24 | 529,15 → 456,85 | 867,1 → 224,6 | 20,7 → 20,73 |
| High | 12 | 46.590 → 46.590 | 482.424 → 482.424 | 24 → 24 | 536,45 → 556,55 | 867,1 → 1015,7 | 20,77 → 20,75 |
| High | 20 | 46.590 → 46.590 | 482.406 → 482.406 | 24 → 24 | 562,25 → 559,15 | 867,1 → 1015,7 | 20,85 → 20,83 |

Trước → sau. Thời gian trung vị mỗi khung gồm cập nhật, vẽ và chờ đọc một pixel. Ở 12 m/s trên High, thời gian tăng 3,7% trong lượt đo lại. Thời gian có nhiễu do kết xuất phần mềm. Mỗi khung chỉ vẽ một mặt hồ, giữ 33 texture và 80 / 88 chương trình shader ở Low / High. Không thêm lượt phản chiếu.

Cột lưới vẽ chỉ tính mảng vị trí, khoảng cách tới bờ và chỉ mục đang dùng. Ở Low, sau khi đi từ lặng gió đến 8 m/s, tổng mảng đã tạo giảm từ 197.080 xuống 67.300 byte. Khi đi qua cả ba mức chi tiết, bộ nhớ đệm **tăng** từ 197.080 lên 275.440 byte trên Low và từ 907.156 lên 1.289.212 byte trên High. Chi phí này gồm lưới thưa giữ lại để tránh tạo lại khi gió dao động và khoảng cách tới bờ khi tách đỉnh. Giải phóng cả hai lưới khi thay cấu hình hoặc rời cảnh. Bộ nhớ JS sau thu gom đo riêng, chưa đo VRAM.

## NAT-03 · Bướm khi Auto thay cảnh

Tái hiện bằng cách đưa lựa chọn High rồi Low vào đúng hàm đổi cấu hình của Auto trong bản QA. Dùng hoa trong cảnh thật, không thay vị trí bướm. Khi [hoa cúc ở High](perched.webp) biến mất, bản cũ vẫn giữ bướm ở cùng độ cao 0,229 m so với gốc hoa sau 1,9 giây. Bản sửa cho bướm bay lên 0,586 m sau 0,2 giây, sau đó mờ dần và đã ngừng vẽ tại 1,9 giây. Với cẩm tú cầu còn hiện diện, bướm giữ nguyên điểm đậu. Ca unit kiểm thêm đổi thứ tự, thu ngắn hoa theo khoảng cách, tạm dừng và quay lại sau thời gian nghỉ.

## NAT-02 · Mốc mưa 5 giây

Bản cũ cộng 300 lần 1/60 giây thành 4,999999999999988 giây và bỏ qua lần xét. Với sai số cho phép 10⁻⁹ giây, 299 tick chưa đủ, 300 và 301 tick đều đủ. Tại 9 giờ sáng, sau 25 giây trời quang, seed 53 cho cường độ cầu vồng lần lượt 0, 1, 1 cả trong lịch sự kiện và shader. Giữ xác suất 55%, một cơ hội mỗi đợt mưa, điều kiện nắng và thời gian chờ.

## Phạm vi kiểm tra

```bash
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/graphics.test.ts --name 'VA-04' --reason 'PR 50 review, adaptive wave grid detail, height, rain contacts and mirror'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name '13.3 rain reaches' --reason 'PR 50 review, rain contacts as the grid changes'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/hands.test.ts --name 'follows the wave' --reason 'PR 50 review, floating tackle on the displaced mesh'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/butterflies.test.ts --name '13.3 butterflies' --reason 'PR 50 review, validate reordered and missing flower anchors through Auto'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/moments.test.ts --name 'five-second rainbow threshold' --reason 'PR 50 review, rain duration at 299 300 301 ticks'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/moments.test.ts --name 'gives one chance after real rain' --reason 'PR 50 review, rainbow timing and cooldown'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/moments.test.ts --name 'allows a miss' --reason 'PR 50 review, overcast and renewed rain'
```

Từng lượt theo thứ tự trên gồm `run-dvRNXj` (12), `run-tEpZwO` (4), `run-KRIi1h` (1), `run-eeNEno` (5), `run-Xu1ID6` (3), `run-zQD3VL` (1), `run-kA96aW` (1). TypeScript và ESLint đạt trên 10 tệp mã và kiểm thử thay đổi. Các ca sóng kiểm cả Low, Medium và High, đổi lưới hai chiều, độ cao và độ dốc tại ô đang tách, gió triệt tiêu, giảm chuyển động và thu hồi tài nguyên.

Theo yêu cầu chỉ kiểm ba sửa đổi, không chạy full suite, full QA, changed, final, delta hay benchmark toàn game. Development Acceptance và Release Acceptance giữ PARTIAL. Hiệu năng máy thật, độ trễ tạo lưới lần đầu, điều kiện tự kích hoạt Auto do tải máy và nhiệt độ thiết bị **UNVERIFIED**.
