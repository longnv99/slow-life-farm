# 09.8 · Mưa bên hồ Đà Lạt

[So bốn cặp và xem clip](review.html) · [D108](TESTS.md) · [D115](../../DECISIONS.md) · [Số đếm, ma trận và hash](cost.json)

**VA-08 PARTIAL** · Bản trước `baaa426` gồm 09.7 và 09.7A đã được chủ dự án duyệt. Bản sau `7b60f43` chờ duyệt. Giữ mọi nghĩa vụ kiểm máy thật.

## Cách xem

- [V5 trước](before-glass.webp) và [sau](glass.webp) · 14:00, tick 846. Đi từ hiên vào giữa hai luống, nhà kính đã mở, van tắt. Nhìn xuyên qua kính cuối nhà, so viền giọt với vệt mưa ở xa. Mẫu đầu hơi đều và sáng trên vách. Bản sau tách vị trí khỏi kích thước giọt, giảm sáng về đêm.
- [V4 trước](before-dock.webp) và [sau](dock.webp) · Biến thể 14:00 mưa, tick 653, Waiting 0,533 s, 20 m. Dây và phao đỏ vẫn phân biệt được. Gợn tiền cảnh có thêm vòng phụ, nhịp và tâm thay đổi theo lần chạm. Dùng cùng cách khóa 20 m của 09.7A sau khi kiểm lực thực trong khoảng ±0,2 m. V4 chuẩn 18:05 kiểm riêng.
- [Hiên Low trước](before-low.webp) và [sau](low.webp) · 14:00, tick 100. So vệt xiên, nền dưới mái, đất và cỏ trước bậc gỗ. Hạt ở mẫu đầu khó thấy trên nền sương, đã tăng độ đậm ở đầu và nới vùng gần từ 9 lên 11 m.
- [Đêm trước](before-storm.webp) và [sau](storm.webp) · 21:00, tick 100, Auto. So độ sáng hạt trên biển chỉ đường và mặt đất quanh đèn.

Chromium 156.0.8078.79 Linux ANGLE SwiftShader, 1366 × 768, DPR 1, FOV 70°, Medium trừ cặp Low. Ngày mô phỏng 15/06/2026, UTC+7, mọc 05:30, lặn 18:15, hướng 270°, 3 m/s ban ngày mưa, 1 m/s cặp đêm. Cùng fixture seed 808, cùng ma trận, giờ, tick, UI thu gọn và Reduced Motion tắt. Ảnh WebP lossless chuyển trực tiếp từ screenshot trang production. Bản sau bắt đầu chụp khi diff code còn trên HEAD cũ, sau đó commit nguyên mã. Xem hash dist trong cost.json.

## Màu và AA

Pipeline Three dùng dữ liệu tuyến tính cho ánh sáng, buffer, mặt nạ và gương. Map màu khai báo sRGB. Trời và hồ phối theo bảng màu hiển thị, dùng sRGBTransferEOTF trước colorspace_fragment để đầu ra màn hình mã hóa đúng một lần. Vệt mưa và hạt nhận màu tuyến tính, đi qua colorspace_fragment. Không đổi NoToneMapping hoặc áp thêm gamma. HUD DOM ngoài canvas.

[Thí nghiệm mẫu](colour.json) ở hiên 14:00 trước tinh chỉnh, tắt riêng vệt mưa, sau đó đặt damp về 0 trong shader đã biên dịch, giữ trời mưa. Thử tăng nguồn trực tiếp 22% làm đất sáng hơn. Tắt antialias ngay lúc tạo context thay đổi 78.789 pixel ít nhất 3 mức ở một kênh, màu trung bình hầu như giữ nguyên. Vẫn chọn AA gốc để giữ biên cột và cành. Thử grading ấm trên số liệu pixel, mỗi kênh 8 bit lấy (x − 112) × 1,075 + 112 rồi cộng (3, 0, −4) và kẹp biên. Ở ảnh đêm trước sửa, số pixel luma dưới 12 tăng từ 4.549 lên 16.354, dễ mất chi tiết. Đếm trên cả screenshot gồm nút mắt, không dùng phép thử này để sửa ảnh bàn giao. Giữ màu gốc, không thêm pass, bloom, DOF, motion blur hoặc flare. Chưa đo GPU hoặc xác nhận bằng màn hình đích.

## Chi phí

Số trước → sau ở cùng góc. Cột draw gồm bóng + gương không tính bóng + cảnh chính, lấy lần làm mới gần nhất. Geometry và texture là bộ đếm Three đang dùng, chương trình là cache của renderer tại thời điểm chụp. Byte buffer gồm cả thuộc tính instance và index đã upload. Heap JS thô tính theo MB thập phân.

| Góc | Draw trước = sau | Geometry / texture | Chương trình | Byte buffer | Heap MB | Vệt mưa sau |
|---|---|---|---|---|---|---|
| V5 | 32 + 0 + 34 | 59 / 13 | 38 → 40 | 4.556.074 → 4.562.097 | 42,19 → 42,49 | 138 |
| V4 | 29 + 15 + 40 | 72 / 13 | 38 → 40 | 4.518.874 → 4.524.657 | 57,49 → 51,92 | 219 |
| Đêm | 29 + 33 + 41 | 52 / 12 | 33 → 35 | 3.735.058 → 3.740.841 | 65,93 → 52,80 | 137 |
| Hiên Low | 29 + 32 + 40 | 51 / 12 | 33 → 35 | 3.586.714 → 3.591.281 | 37,74 → 49,36 | 58 |

Tam giác ở khung làm mới trước = sau, theo thứ tự bảng là 1.295.162, 1.321.421, 1.541.457 và 1.491.049. Không thêm render target, texture hay pass. Ước tính texStorage2D cả mip lần lượt 18,00 / 17,67 / 17,65 / 14,51 MB ở cả hai bản, lấy 4 byte/texel kể cả đệm depth24. Không bao gồm mọi cấp phát driver, renderbuffer hay VRAM. Chunk Lake gzip 351,73 → 354,07 kB. Chương trình tăng 2 trong các mẫu mưa. Giới hạn mưa trước = sau 112/264/264 trên Low/Medium/High. Số đoạn line gửi lên ở khung tĩnh lần lượt 208 → 138, 372 → 327 (gồm cả dây và rig), 172 → 137 và 75 → 58. Giữ một draw vệt mưa. Kết quả này chưa đo số fragment hay thời gian GPU.

Bốn cặp chưa có hạt ambient trong khung tĩnh. Khi có lá, bụi hoặc côn trùng, thêm tối đa một draw chính, một geometry và một shader, 20/36/52 quad tối đa. Không thêm hạt vào gương. V4 chuẩn ghi nhận 13 instance lúc chờ. So theo giới hạn vì chưa có bộ đếm riêng trong bản cũ. Màn hình touch giả lập 844 × 390 dùng Low, không chứng minh hiệu năng mobile.

### Mười chu kỳ Low

[20 điểm đo](cycles.json) · Từ mưa ổn định ở hiên, đổi trưa khô 26 s (`day`) rồi mưa 18 s (`low`) × 10 theo tick. CDP collectGarbage trước mỗi mẫu heap. Mưa trả về 0/112 ở cả 10 mốc khô, 45–64 đoạn khi mưa. Lần đầu thấy hạt môi trường ở chu kỳ 2 tải thêm đúng một plane, 6 buffer gồm ma trận và màu, 1.660 byte, một chương trình. Từ đó qua hết chu kỳ 10 không tăng thêm, 292 buffer, 3.592.941 byte, 52 geometry, 12 texture, 36 chương trình. Mọi mốc có 215 tham chiếu material riêng biệt trong scene. Cache giữ lại pool khi ẩn. Unit kiểm dispose riêng khi rời scene.

Heap JS sau GC ở cuối mưa lần 1, 2, 5, 8, 9, 10 lần lượt 20,97 / 21,44 / 21,77 / 21,85 / 21,87 / 21,85 MB. Đỉnh sau GC 22,21 MB khi khô lần 10. Không kết luận rò rỉ hoặc loại trừ tăng heap dài hạn. Cần kiểm lại phiên dài, rời scene, thời gian compile hạt đầu tiên, fill Low, GPU theo pass và P2 trên máy đích.
