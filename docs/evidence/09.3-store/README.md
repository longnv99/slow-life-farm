# VA-03 · Mẫu cửa kho · 18/12/2026

[So bốn góc và xem clip](review.html) · [Ảnh và SHA-256](images.json) · [Chi phí và các góc kiểm](cost.json) · [Quyết định D100](../../DECISIONS.md)

**Development Acceptance** · Chờ chủ dự án duyệt mỹ thuật mẫu trên Lake-DuVTciRl. Chỉ [hai cánh](../../../src/render/storeDoor.ts), chốt và nẹp chặn sát cửa kho. Không giao nhân rộng hoặc mở 09.3A, 09.4.

**Release Acceptance** · VA-03 PARTIAL. Chưa nghiệm thu mọi lối, 12 đồ, toàn bộ kiến trúc hay VA-03A. Giữ các lần FAIL ở D, các gate trước, PA02-01 FAIL và [issue mở](../../KNOWN_ISSUES.md). Android/iOS thật, High đích, WebKit, người chơi độc lập, stress và soak UNVERIFIED. Chốt hướng tay sau 09.3 theo D85 và trước 09.4.

## Nhận xét và các vòng chỉnh

- 726f8d1 · Hai màu lặp luân phiên trên các hộp phẳng. Nẹp xiên cắt vào thanh ngang và không có bản lề thật. Tâm núm cách mặt giữa 14 cm trong khi rig nhắm 9,9 cm tính từ mặt giữa. Chừa sáng trên đầu cửa. Giữ tông ấm của mặt tiền và tương phản với lá.
- Thử lần đầu · 20 ván có màu và vân riêng. Thớ đổi hướng theo tiết diện, lượn quanh mắt. Hai bên cùng vị trí mắt xuyên ván. Vai chéo cắt theo mặt nẹp và chống từ bản lề dưới lên mép tự do. Thay núm bằng tay kéo đứng. Khi so ảnh và rà hệ tọa độ phát hiện chốt tĩnh chưa cộng X kho, đầu cửa còn hở, đầu vít quá đều.
- Lần hai · Đưa chốt tĩnh về kho, thêm chặn trên, đậm khe và thớ, mòn sáng quanh đế tay, sắc gỉ nhẹ, đai và mép kim loại bóng hơn. Bản thử hiện vệt bóng chéo trên chặn hẹp.
- Bản giao · Thu mỏng lá bản lề sát cột, giảm phân đoạn chi tiết nhỏ, cho cụm chốt tĩnh và chặn dưới đà dùng màu râm cố định theo vật liệu, không nhận bóng bản đồ ở dải này. Hai cánh vẫn đổ và nhận bóng. Không đổi ánh sáng chung. Gỗ rõ ở 0,8 m, tay nắm dễ tìm từ sân, đêm tối hơn. Vân nẹp còn dùng lại, chi tiết sát mắt và mặt cắt đầu ván chưa tương đương ảnh thật. Dấu vàng ở góc là chỉ báo ngắm có sẵn.

## Kiểm bằng bản production

- Theo [D91](../../VISUAL_QUALITY.md), dùng lại fixture, đường đi và khóa đồng hồ từ [VA-00](../09.0/replay.mjs), điều chỉnh ở harness cục bộ. Không có cặp ảnh cửa cũ đồng điều kiện. Iris Xe D3D11 30.0.101.3111, Windows, Chromium 160.0.8195.19, 1366×768 DPR 1, Medium, FOV 70°, mắt Y 2,13 m, Giảm rung. Seed cảnh 900, môi trường 808, 15/06/2026 UTC+7, +X. Đối chiếu SHA dist, trạng thái, ma trận, tick, thời tiết, farm và pixel RGB sau chuyển WebP lossless. Ẩn HUD, giữ chỉ báo ngắm. Ảnh thử ở test-results/kho, không đưa vào dist.
- V2 10 giờ · Đi W tới −5, A tới −17,55, S về −2,55 và 0,90. Nhìn tâm kho rồi hai tay nắm. Mở bằng E tại (−17,815, 1,59, h 1,17), tiến vào tới Z 4,46. Ảnh tick 733, 847, 868 và 1025. So với [nhận xét VA-00](../09.0/ASSETS.md) về ngón cái và cổ tay. Tâm tay kéo ở X cục bộ ±0,79 m, cao 1,17 m, Z ±0,099 m. Ở xa rig giới hạn 0,55 m, khớp theo hình chiếu. Ngón che cán, tay áo có thể gập nổi khi đưa ngang, chưa xác nhận ôm từng đốt trong không gian. Không can thiệp rig, IK hoặc solver.
- [Clip H01](motion.webm) · 124 khung từ gameplay, 3 tick mỗi khung, ghép bốn đoạn 1,55 s không âm thanh. Không dùng làm phép đo FPS. Kiểm lần lượt mở ngoài, đóng trong, mở trong và đóng ngoài từ Z 0,883 / 4,461 / 3,931 / 1,104. Ghi tiến độ trong cost.json. Mỗi lượt đi hết 0–90° hoặc ngược lại trong 48 bước, trục (−19,94 hoặc −16,06, Z 1,69). Không thấy chốt trượt hoặc tay nắm rời cánh. Đứng trong vùng quét Z 2,385 không đóng ép. Tỳ sát Z 1,299 vẫn mở được. Ngoài tầm 2,5 m từ bên đối diện không nhắm được cánh trái đã mở. Tiến tới X −18,638 và Z 0,883 mở đóng được cánh trái cả Low cảm ứng giả lập 844×390 và High trên Iris Xe. Chuyển khô → mưa → đêm, kiểm thêm ở Medium khi mưa 14 giờ và đêm khô 21 giờ. Không xác nhận tay trên thiết bị thật.
- V3 08 giờ · 3 gà, Bơ ăn, độ cúi 0,998 tại tick 1565. V5 14 giờ · mưa, gió 3 m/s, 12 ô, khung kính và luống rõ. V6 21 giờ · On, lò sáng, mặt bếp trong bóng, không thấy khe mới. Sai lệch vị trí lần lượt 0,006 / 0,021 / 0,019 m, góc <0,001°. Đây là kiểm hồi quy ở góc chuẩn, khu vực không sửa giữ [ảnh VA-00](../09.0/review.html) làm tham chiếu lịch sử. Không dùng lại PASS của build cũ.

## Chi phí trên Iris Xe

Tuyến CLI cabin mở cửa nhà. Bổ sung tuyến store dùng [sample](../../../tests/performance/sample.ts) vì chỉ tuyến này thấy cánh mới ở cự ly tay. Fixture trên, Medium, một worker, không clip, làm ấm 3 s, trả về đồng hồ thực. Sau mốc ban đầu 30 s trên 726f8d1 có 2 khung >100 ms, đỉnh 200 ms, chuyển P2 tại kho. Ba trang độc lập mỗi bản, 60 s mỗi lượt. Từ (−17,534, 0,883), ngắm (−17,96, 1,59, 1,23), nhấn E, chờ 1,8 s, ngắm cánh mở tại (−16,06, 2,52, 1,17), nhấn E, chờ 1,8 s. Tổng ba chu kỳ rồi đứng yên. Khóa cùng phiên bản Chromium, cờ, driver và fixture. Tần số hệ thống báo 59 Hz. Nhiệt, nguồn, xung và tải nền không khóa.

| Chỉ số | 726f8d1 | Lake-DuVTciRl |
|---|---:|---:|
| FPS trung bình từng lượt | 27,89 / 27,74 / 23,70 | 26,89 / 26,20 / 28,36 |
| Trung vị của FPS trung bình | 27,74 | 26,89 |
| FPS trung vị / mục tiêu Medium | 30,03 / 45 | 30,03 / 45 |
| p95 / p99 (ms) | 50 / 66,7 | 50 / 83,3 |
| Khung >50 / >100 ms, cộng ba lượt | 270 / 4 | 217 / 30 |
| Đỉnh từng lượt (ms) | 450 / 266,7 / 650 | 916,6 / 1083,3 / 350 |
| Draw giữa / đỉnh | 68 / 102 | 71 / 105 |
| Draw chính nhìn gần / trong kho | 31 / 45 | 34 / 48 |
| Tam giác cận / trong kho | 452.995 / 501.763 | 461.915 / 510.683 |
| Buffer WebGL đã thấy khi nhìn gần (byte) | 4.563.766 | 5.295.590 |
| Texture / chương trình WebGL khi nhìn gần | 24 / 61 | 25 / 62 |
| dist (byte) | 1.540.072 | 1.834.531 |
| Hai JS nén truyền thực, chưa gồm header (byte) | 452.121 | 454.192 |
| Byte tới điều khiển lạnh / ấm, gồm header | 460.223 / 1.200 | 752.334 / 1.500 |
| Gửi khung chính lạnh / ấm (ms) | 3.685 / 2.541 | 3.580 / 2.027 |
| Nhận phím lạnh / ấm (ms) | 3.776 / 2.628 | 3.598 / 2.081 |

- **VA03-01 OPEN** · Cả hai dưới 45 FPS. FPS trung bình giữa giảm 3,1%, p99 tăng 24,9%. Trên mẫu, 27/30 khung trên 100 ms bắt đầu sau giây 15 khi đã đứng yên. Lượt 2 có khung 317 ms gần lệnh đầu và đỉnh 1.083 ms ở giây 17. Log bỏ bước mô phỏng xuất hiện cả hai bản, không có bộ đếm đủ để suy tổng. So hẹp đảo thứ tự, 10 thao tác mỗi bản, 414 khung mẫu không có khung >100 ms, 404 khung gốc có hai. Không dùng chẩn đoán này thay P2 hoặc kết luận nguyên nhân. Cần tách paging, CPU, GPU và input với máy ổn định trước quyết định nhân rộng.
- Tải một lần mỗi trạng thái cache, không suy tăng tốc. Build tăng 294.459 byte. Ảnh 289.740 byte, 1.024² RGBA8 ước 5,33 MiB gồm mip. Hai cánh chung material gỗ và sắt, map màu sRGB kiêm bump, roughness 0,76 và 0,52, metalness sắt 0,42. Không alpha, pass mới hoặc đổi bóng chung. Vẫn hai mesh đổ bóng, ước tính 1.120 thay cho 848 tam giác cánh nếu cả hai vào lượt bóng (20 thanh mỗi cánh × 28 tam giác so với 22 hộp và hai núm). GPU time và chi phí tách riêng shadow, mirror, decode, heap đỉnh, leak và latency vật lý UNVERIFIED. Vite vẫn cảnh báo chunk lớn.
- **Nhân rộng, chỉ là ước lượng** · Năm cụm tương đương cùng thấy trong một lượt chính sẽ cộng 15 draw và 44.600 tam giác so với kiểu cũ. Tạo lại buffer riêng có thể cộng 3,49 MiB. Dùng chung texture vẫn chỉ thêm khoảng 5,33 MiB. Không cộng tuyến tính FPS, không lấy 105 draw làm đỉnh toàn bản đồ. Chỉ dùng vân gỗ thô và các dải nẹp cho nhà, chuồng, bến sau khi tách phần bóng tiếp xúc phụ thuộc bố trí cửa. Dùng chung hình học và vật liệu, ghép chi tiết tĩnh theo cụm culling, giữ riêng khớp chuyển động. Ưu tiên bỏ rãnh vít và đai ở xa trước. Thử một khung nhà và ván ngoài mưa, kiểm lại điểm chạm, bóng và draw ở góc nhiều công trình trước khi mở rộng.

## Nghiệm thu và giới hạn

Cùng --session kho093-xe --workers 1 trên main sạch lúc đầu, HEAD 726f8d197324be602452a494cdccc1856b9c5250. Dùng npm.cmd trong PowerShell vì npm.ps1 đã nuốt dấu phân cách ở lần xem plan đầu. Không tính plan, discovery hoặc targeted vào PASS.

| Bước | Kết quả thực |
|---|---|
| A · test:plan và test:changed --baseline --perf P1 --route cabin --conditions kho093-xe-med | run-MEx5pO, 46,51 s. Dùng lại build run-iq6Y0f. Lake-Cgy1YPot trùng SHA 726f8d1. |
| C · test:targeted, fixtures.test.ts, tên “both store leaves” | run-i9AeKO, 15,55 s. Một ca T1/P0 qua. Kiểm ảnh, thao tác và clip ngoài runner. |
| D · test:plan, test:final --list và test:changed | --task sub-phase --scope scene --base 726f8d1 --perf P1 --route cabin --conditions kho093-xe-med. T2 Standard. PB05A ước 908 s cho 51 ca khớp, discovery 69. run-dU8Efa 1.187,04 s. Static, 46 strategy, typecheck, lint, 220 unit, production build qua. 61/63 Chromium qua, hai FAIL, chưa chạy sáu ca độc quyền. |
| C · W13 và H04 | Tại audio.spec.ts:44 vẫn running sau Escape và 10 s dù có dialog. Tại fixtures.spec.ts:65 chuột không thấy lời nhắc công tắc sau 10 s. So gốc và mẫu với cùng input đã thấy suspended và lời nhắc trên cả hai. test:targeted “W13 unlock” run-K0UpW4 16,18 s và “mouse PB-03 H01” run-4Jn4bv 42,95 s đều qua. Chưa xác định nguyên nhân. |
| D · run-7tghXt 327,29 s | Lập lại cùng plan và discovery do chưa có snapshot. Hai ca trên qua, 61 dùng lại, năm ca độc quyền qua. FAIL depth.spec.ts:130, chờ đi đến Z 14,4 quá 12 s. |
| C / D · Đồng cỏ | test:targeted “full meadow with three herds” qua trong 97,61 s. D run-vv7UuQ 93,28 s dùng lại 68, FAIL lần này ở dòng 142 khi đi ngang. Mẫu 2 s trước lỗi có 36,70 FPS, đỉnh 50 ms. Rà riêng đường đi WASD của peak, bỏ đoạn chụp và profiling. X −37 tới −21 mất 10,06 s ở gốc, timeout ở mẫu tại X −27,48. Khoảng giữa hai mẫu vị trí tối đa 1,2 → 6,03 s. Có lúc Windows báo 57 MiB trống và 27.344 trang đọc/s sau đo. Không quy lỗi cho một nguyên nhân. |
| D · run-7eoJ8T 95,52 s | Sau khi quan sát bộ nhớ phục hồi, cùng plan với --reason, chạy một ca, 68 dùng lại từ hai lượt đầu. Đồng cỏ qua trong 45,4 s. P1 cabin 30 s, FPS trung bình 27,07 → 30,85, p95 50 → 50 ms, p99 50,1 → 50,1 ms, draw đỉnh 80 → 80. Một khung 133,3 ms bắt đầu giây 4,87 trên mẫu, ngoài thời gian mở. Không thay P2 ở kho. |

**Theo AC** · H01 cửa kho desktop và cảm ứng giả lập qua ngay lượt D đầu. H01–H06 gồm cửa nhà, cửa sổ, ngăn kéo, công tắc, đèn, nghỉ ghế và giường có kết quả qua trên Chromium. H04 chuột giữ FAIL đầu. Hồi quy PA-01, SAVE-01, FISH-05, farm clock có kết quả qua. Cộng dồn 69 ca Chromium khác nhau qua, giữ bốn lần trượt trên ba ca. Không thay mã, fixture, timeout hoặc ngưỡng để xử lý lỗi ngoài mẫu. Thiếu chứng nhận ổn định và duyệt hình. Log chi tiết cục bộ trong test-results theo mã run. Đối chứng âm thanh, di chuyển và đo ngắn nằm trong cost.json.
