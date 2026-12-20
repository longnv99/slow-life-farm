# 09.7 · Ánh sáng và bầu không khí

[So ảnh](review.html) · [Bộ đếm và ma trận](cost.json) · [Tuyến kiểm và giới hạn](TESTS.md) · [D113](../../DECISIONS.md)

**Implementation** · `32a36af` → `e254f04`, Lake-C4uUcUuI.js → Lake-DMwTFudI.js. Phạm vi hình ảnh độc lập theo D85. **Art Approval** · Chủ dự án duyệt 09.6/09.6A tại `68b5b8c`. Chờ duyệt 09.7. **Release Acceptance** · VA-07 PARTIAL. Giữ nguyên VA-06 và các nghĩa vụ cũ. Dừng ở PR.

## D91 · Cách xem

| Góc | Điều kiện khớp trước và sau | Điểm soi |
|---|---|---|
| [V1 trước](dawn-before.webp) · [sau](dawn.webp) | Tick 100, 05:45 sương, Auto | Bản đầu che gần hết bờ xa. Hạ mật độ từ 0,0297 xuống khoảng 0,019, tách gốc và ngọn thông, thu sắc hồng ở lần chỉnh sau. |
| [V4 trước](dusk-before.webp) · [sau](dusk.webp) | Tick 653, 18:05 quang, gió 2 m/s, Waiting 0,533 s | Lần thử đầu đĩa sáng khuất sau tán. Chỉnh trục chung cho mặt trời và gương, so phao 20 m, tay, dây và vùng chói. |
| [V6 trước](home-before.webp) · [sau](home.webp) | Tick 195, 21:00 khô, cửa mở, công tắc On, lò sáng | Thấy thớ mặt bàn và các chân trên ván. Hạn chế điểm nóng ở bộ trà. Lò ngoài khung hình, không suy chất lượng ngọn lửa từ V6. |
| [Trưa](day.webp) · [đêm](night.webp) | Góc V1, tick 100, 12:00 và 21:00, Auto | Kiểm độ đọc biển, đường và vùng sáng. Sau vòng đầu thay kính đèn phẳng bằng chuyển màu tâm–rìa. |

Chromium 156.0.8078.79, Playwright 1.66, Linux SwiftShader, 1366×768 DPR 1 Medium, FOV 70°, Reduced Motion, HUD thu gọn. Fixture ngày 15/06/2026 UTC+7, mọc 05:30, lặn 18:15, gió từ 270° tốc độ 1 m/s nếu không ghi khác. Seed trình duyệt 900, môi trường 808. [Dữ liệu](cost.json) giữ hash build, fixture và PNG gốc, pose, ma trận và thông số đèn. Từng cặp trùng tick, mắt, ma trận chiếu và nhìn, thời tiết, trạng thái câu và thiết bị. V4 z = −18,020 m, V6 z ≈ 4,019 m. Bản review WebP chất lượng 88, tám ảnh khoảng 1 MiB. Giữ riêng ảnh thử Low, High và 844×390 touch giả lập ở test-results.

## Chi phí chẩn đoán

Đếm draw thực bằng renderer.info sau từng render, chặn riêng bốn hàm draw WebGL khi target là bản đồ bóng. Cột gương và chính đã trừ bóng. Làm mới bóng có chủ đích một lần khi đổi góc, sau đó đọc khung tĩnh. Hai bản có cùng số draw, tam giác, geometry, texture và byte buffer trong từng cặp.

| Cảnh | Chính + gương + bóng = tổng | Tĩnh | Tam giác khi làm mới | Chương trình trước → sau | Geometry / texture | Buffer B | texStorage2D B ước tính |
|---|---:|---:|---:|---:|---:|---:|---:|
| V1 Low | 42 + 35 + 29 = 106 | 42 | 1.495.049 | 30 → 32 | 52 / 12 | 3.650.426 | 14.244.192 |
| V1 Medium | 43 + 36 + 29 = 108 | 43 | 1.541.457 | 30 → 32 | 53 / 12 | 3.728.722 | 16.603.488 |
| V1 High | 43 + 38 + 29 = 110 | 43 | 1.601.229 | 32 → 34 | 53 / 12 | 3.728.722 | 42.817.888 |
| V4 Medium | 42 + 18 + 29 = 89 | 42 | 1.321.133 | 35 → 37 | 73 / 13 | 4.512.538 | 16.625.332 |
| V6 Medium | 48 + 0 + 29 = 77 | 48 | 967.318 | 34 → 36 | 72 / 16 | 5.165.478 | 23.244.488 |

- **Bóng** · 29 draw khi ép vẽ lại, 0 ở khung tĩnh. Depth24 danh nghĩa 0,75 / 3 / 12 MiB, giữ 512 / 1024 / 2048. So trực tiếp hàm update hai bản với Atmosphere ở 60 tick/s, không gọi WebGL. Sau mẫu đầu, đứng trưa 600 tick và đứng đêm 600 tick đều 0. Mở rồi đóng cửa 44 tick mỗi chiều, mỗi chiều 8 → 7. Chỉ đổi mưa trưa 840 tick vẫn 0. Từ trưa mưa sang 21:00 mưa 840 tick, Low 24 → 21, Medium và High 59 → 53. Không tính invalidation do cây trồng hoặc đổi LOD.
- **AO và sương** · Mỗi phần thêm 0 draw, 0 target, 0 texture và 0 biến thể riêng. AO dùng kênh G của map nền sẵn có, thêm lấy mẫu ở ván sát nền và phép tính khoảng cách tới người chơi. Giữ batch tiếp xúc động vật. Sương dùng FogExp2, thay độ sâu theo cao độ đỉnh thông và tính màu trời trong shader sẵn có. Chưa có dữ liệu dư GPU để thêm volumetric hoặc light shafts.
- **Đèn** · Giữ 5 point light không có shadow map. Hai chương trình tăng thêm ứng với shader kính đèn màn hình và gương. Vite Lake gzip 348,52 → 349,65 kB, vẫn cảnh báo chunk >500 kB. Transfer ở V1 896.510 → 897.583 B. Không thêm asset tải ngoài.
- **Giới hạn** · Tính texStorage2D theo kích thước và từng mip đã ghi, 4 B/texel cho RGBA8, sRGB8_ALPHA8, RG16F và 3 B cho Depth24. Thiếu padding, renderbuffer, cấp phát khác và bộ nhớ driver. Heap JS đơn điểm biến động, ví dụ Low 41.854.752 → 64.087.234 B, Medium 66.169.778 → 61.918.797 B. Cần kiểm giữ tài nguyên và peak trên máy thật. Chưa đo thời gian GPU riêng từng phần, cold/warm tới input, FPS, độ trễ, nhiệt hoặc VRAM. Các khung mẫu dưới trần draw, không phải đỉnh toàn tuyến hay PASS P2.
