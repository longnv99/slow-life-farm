# VA-08A · Tinh chỉnh nội thất trên PR #12

[Đối chiếu trực quan](review.html) · [Mặt bằng và neo](LAYOUT.md) · [Clip 6,27 s](contact.webm) · [Kết quả và kiểm phần cứng](TESTS.md) · [Hồ sơ trước](../README.md) · [D120](../../../DECISIONS.md#d120)

**PARTIAL · Chờ chủ dự án duyệt hình.** Bản trước là `7c11db4` trên nhánh `phase/09.8a-interior-overhaul`, cùng runtime với ảnh D119 tại `dc705ed`. Bản tinh chỉnh `6ea170e` được kiểm lần đầu, sau đó chủ dự án yêu cầu bỏ bức tranh hoa. Bản giao `9de7c60` bỏ cả khung và tranh phía trên lò, giữ bình hoa và dây leo trên bệ. Toàn bộ hình mới và clip đều chụp lại trên bản giao. Giữ nguyên save v6, H01–H16, luồng vào game và Telegram. Chưa mở 09.8B/C. Máy thật theo lịch Phase 11, tiêu chí và lỗi gốc còn nguyên.

## Từ hình tham chiếu đến bản chạy

- Đối chiếu trực tiếp [interior.png](../../../art-references/lakeside-cozy-cabin/interior.png) và [exterior.png](../../../art-references/lakeside-cozy-cabin/exterior.png). Phòng hướng ra bến, bếp xô thơm bên trái, ghế cửa sổ dưới rèm, lò và cửa bên phải. Chỉ sửa kết cấu phục vụ tầm nhìn qua kính. Bến, bờ và thảm cây có sẵn. Bờ và hoa vẫn che một phần mặt nước, nhất là từ gối.
- Lượt một kiểm cửa kính và ghế. Bớt hai đố, mở khoang giữa từ 0,73 lên 2,15 m giữa hai trục. Nâng xà, giảm dốc mái, đồng bộ chắn mưa. Ảnh thử còn lộ mép tôn và cột gần giữa tầm nằm. Lượt hai bọc gỗ sát xà, đổi hướng nhìn, hạ lưng sofa 15 cm, bo nếp chăn và tạo lõm gối. Lượt cuối ốp thêm hai mặt bên lò, phá nhịp đều của lửa, chỉnh ánh hắt lên vải và chân bàn.
- Đường đi sau sofa rộng thêm 21,5 cm và lối giường bên kệ rộng thêm 17 cm. Ba ghế ăn có ray, chỗ ngồi và hướng nhìn riêng. Ghế dài và sofa ưu tiên vị trí gần người chơi. Cánh, tay nắm và ngăn kéo giữ nguyên khớp. Lò tắt dần, Reduced Motion giữ pha lửa và cường độ ổn định khi đã nóng.
- Chỉ giữ chín WebP mới. Ba ảnh trước đọc từ D119. [Phòng](main.webp) và [góc ngủ](bed.webp) khớp eye, view, projection, tick, thời tiết, preset và FOV. [H06](pillow.webp) cùng thao tác từ (1,36, 8,51), cùng tick và projection, thay tọa độ mắt và góc nhìn theo thiết kế. [H05](seat.webp) so bằng trải nghiệm, hai hệ số chiều sâu projection ghi được cũng khác. [Cận lò](hearth.webp) và bốn điều kiện sáng kiểm chi tiết. Không so màu giữa các preset khác giờ.
- [Clip](contact.webm) ghi Low 854 × 480, 94 khung ở 15 hình/giây, 4 tick mô phỏng mỗi hình. H05 ghế A, H06 nằm và dậy, H08 nhóm lửa. Cắt giữa các vị trí. [Dữ liệu chuyển động](motion.json) và [ảnh/clip H01, H03 cũ](../review.html) lưu tách biệt. Tốc độ phát clip không phải tốc độ GPU.

## Vì sao tăng từ 4,71 lên 9,30 MB

[Đo WebGL](cost.json) và [mốc trước A](../cost.json) dùng byte cấp phát buffer tại khung phòng, gồm vertex, index và instance. `9807d7a` 4.709.181 → D119 9.301.845, tăng 4.592.664 byte. Riêng bảy mesh trong `cabin interior` tại D119 dùng 4.255.760 byte. Cụm này thay nhiều phần trước dùng hình học cơ sở qua instance. Sau gộp theo vật liệu, mỗi đỉnh có XYZ, normal, UV, RGB Float32, tổng 44 byte trước index. Vòng đồng, ống đèn, đồ sơn và vải lặp nhiều đỉnh dù ít lượt vẽ. Tách số tĩnh dưới đây khỏi tổng WebGL vì các mesh cũ bị thay, việc tải theo góc và bộ đệm khác cũng ảnh hưởng chênh lệch.

| BufferGeometry tĩnh | D119, byte | D120, byte | Thay đổi |
|---|---:|---:|---|
| Đồ sơn | 1.499.108 | 777.861 | 29.425 đỉnh, bỏ tranh, bỏ UV không đọc |
| Phụ kiện | 1.234.328 | 671.244 | 24.324 đỉnh, giữ đường cong và phân đoạn |
| Vải ghế, rèm, gối | 948.284 | 645.353 | 17.701 → 18.545 đỉnh, tăng chi tiết gối mềm |
| Gỗ | 410.400 | 244.872 | 8.592 đỉnh, cuộn offset UV theo từng thanh |
| Chăn | 140.188 | 128.118 | 2.597 → 3.654 đỉnh, nếp gấp và viền cuộn |
| Đèn và thảm | 23.452 | 12.872 | Giữ cả hai texture |
| Khối lò | 503.680 | 201.747 | 10.790 → 7.391 đỉnh, đá có chỉ mục, bỏ mặt lưng bị khuất |
| **Tổng các mesh trên** | **4.759.440** | **2.682.067** | **−43,6%** |

[Đo hình học](profile.mjs) cộng `array.byteLength` mọi attribute và index sau gộp. [Đóng gói](../../../../src/render/cabinBuffers.ts) chỉ sau biến đổi, giữ XYZ Float32, pháp tuyến Int8 chuẩn hóa, RGB và UV cần dùng ở half float, bảo toàn màu tuyến tính lớn hơn 1. Ba bộ trà dùng chung bốn hình và vật liệu tĩnh. Khớp, mức nước và hơi riêng. Một mặt cong trong hộp lửa thay hai lớp lưỡi lửa và quầng sáng. Nhiễu chỉ chạy trong diện tích đó. Lò, phòng ẩn sau tường khi ở phía sau và cách tâm hơn 9 m, hoặc từ 29 m. Bộ trà ẩn từ 16 m. Ẩn giảm công vẽ, buffer đã tải vẫn tồn tại tới khi giải phóng scene.

## Chi phí trên production

Chromium 156.0.8078.79, ANGLE SwiftShader, 1366 × 768 DPR 1, FOV 70°, seed 808, cùng fixture và thứ tự trong từng chuỗi. Tổng draw và tam giác gồm pass phụ, bóng đã nằm trong bộ đếm. Bộ nhớ dùng MB thập phân. Cột texture ước lượng texStorage2D gồm mip, D24 tính 4 byte mỗi texel, chưa tính padding driver.

| Khung | Draw trước → sau | Tam giác trước → sau | Buffer MB trước → sau | Texture MB hai bản | Chương trình hai bản |
|---|---:|---:|---:|---:|---:|
| Phòng 17:08 Medium | 143 → 141 | 1.678.399 → 1.680.075 | 9,30 → 6,85 | 19,14 | 49 |
| Giường | 144 → 142 | 1.849.103 → 1.852.587 | 12,39 → 9,93 | 27,22 | 60 |
| H06 | 119 → 116 | 1.179.028 → 1.175.416 | 12,47 → 10,00 | 27,92 | 60 |
| Từ bến | 124 → 122 | 1.194.930 → 1.198.582 | 12,47 → 10,00 | 27,92 | 60 |
| V6 · bếp | 77 → 77 | 1.049.468 → 1.050.088 | 9,02 → 7,19 | 24,73 | 43 |
| Lò | 146 → 144 | 1.849.639 → 1.851.315 | 12,11 → 9,83 | 27,57 | 59 |
| Đêm | 111 → 109 | 1.168.594 → 1.170.438 | 12,29 → 9,84 | 27,92 | 61 |
| Low 17:49 | 111 → 109 | 1.125.218 → 1.127.062 | 9,19 → 6,73 | 15,99 | 49 |

- Phòng giảm 2.453.364 byte (26,4%), còn cao hơn trước Phase A 2.139.300 byte. 87 → 77 geometry quản lý tại tick 185, 229 → 219 material trong scene. 30 lượt bóng, 32 lượt gương còn lại, 79 lượt màn hình. Giữ 5 đèn điểm, không thêm shadow map hoặc pass. Tam giác tăng 1.676 (0,10%) do ưu tiên mép vải và bề mặt đá.
- [High lúc trưa](high.webp) 178 draw, 6,85 MB buffer, 48,50 MB texture. [Mưa V5](rain.webp) 141 draw, 6,85 MB và 19,14 MB. Chưa có cặp tương đương trước A cho hai khung này. [Ngân sách](../../../PERFORMANCE_BUDGET.md#cabin) vẫn 120/220/350 draw. Các khung riêng không chứng nhận đỉnh tuyến.
- Dist 2.046.523 → 2.052.079 byte. JS thô 1.608.842 → 1.614.398 byte, gzip theo Vite 494,49 → 496,66 kB. Transfer quan sát tại khung phòng 912.101 → 914.266 byte. Cảnh báo chunk lớn của Vite còn nguyên. Heap một mẫu 68,92 → 75,22 MB, biến thiên GC. Chưa đo đỉnh RAM, VRAM, chi phí shader theo thời gian, FPS, p95, chuyển preset và hủy cảnh trên GPU thật.
