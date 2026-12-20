# 09.4 · Hồ và trải nghiệm câu cá

[So ảnh và xem hai clip](review.html) · [Chi phí và ma trận](cost.json) · [Tái hiện](replay.mjs) · [Nội dung Draft PR](PR.md)

**VA-04 PARTIAL** · D106 cho phép triển khai A–H trên `845d25f`. Chờ chủ dự án duyệt hình. Chưa có P2 trên máy thật hoặc Release Acceptance.

**Cập nhật sau D106** · [Điều tra và ổn định trên PR #3](stabilization/README.md). Phần dưới ghi kết quả ở mốc triển khai ban đầu.

## Xem tại bến

| Trước · 845d25f | Sau · 09.4 |
|---|---|
| ![V4 trước](dusk-before.webp) | ![V4 sau](dusk-after.webp) |
| ![Cận 3 m trước](day-before.webp) | ![Cận 3 m sau](day-after.webp) |
| ![Quay lại bờ trước](cove-before.webp) | ![Quay lại bờ sau](cove-after.webp) |

[Mưa trên Low](rain-after.webp) · [Đêm trên High](night-after.webp) · [Quăng cần và chạm nước](cast.mp4) · [Cá cắn, kéo, nâng và thả](fight.mp4)

Chạy từ gốc checkout và mở [trang so sánh](http://127.0.0.1:4311/review.html) trên cùng máy. Chromium quản lý của Cloud chặn đường dẫn file. Không cần cài thư viện cho trang xem.

```sh
python3 -m http.server 4311 --bind 127.0.0.1 --directory docs/evidence/09.4
```

## Phạm vi, mẫu thử và nhận xét

| Nhóm | Quan sát và thay đổi |
|---|---|
| A · V4 | Bản gốc dùng mặt vuông hai tam giác, màu theo góc, gương sắc, vệt trắng ngắn. Dây gấp chữ V sát phao, cán ít vân. Giữ bầu trời, ánh sáng, địa hình và hợp đồng PB-05B. So riêng vật liệu ở bến và bờ, rồi ghép dụng cụ và xem từng khung. Giảm hướng chéo lặp trên nước, tách kích thước hạt, chỉnh độ võng và tăng bề ngang phao xa sau lần xem Low. |
| B · Nước | Vùng sâu xanh trầm, vùng cạn ngả màu đất. Nội suy theo dốc bờ thay cho đo sâu cả cảnh. Khúc xạ dịch nền sỏi thủ tục, không nhìn xuyên tới mọi vật chìm. Chi tiết giảm theo khoảng phủ điểm ảnh. |
| C · Gương | Phản chiếu thông và mây dịu hơn, ánh xiên trải theo mặt nước. Dùng lại phép chiếu gương gần nhất, lọc theo khoảng cách và mưa. Tại bờ, khung quay lưng không vẽ gương, khung quay lại có gương trước cảnh chính. Không thấy tay hoặc HUD lặp trong nước ở ảnh đã xem. E08-01 vẫn mở. |
| D · Trời | Gió đã chuyển tiếp điều khiển hướng và biên độ. Lặng vẫn có lớp gợn nhỏ. Mưa có vòng rơi thưa dần theo cường độ hiển thị, đêm giữ bóng thông và vệt sáng xanh nhạt. Dùng fixture, không đổi dự báo, FarmClock hay mạng. |
| E · Bờ | Mép đất ẩm, đá và cụm cỏ cũ nối với lớp sỏi dưới nước. Thêm sóng nhỏ ở chân cọc. Giữ tuyến đi, vật cản và vùng ném. Cận bờ thấy đá thật ở tiền cảnh, chỉ dải phía trên ảnh cho thấy đáy nông. |
| F · Cần | Thân graphite thuôn, bốn khoen, vòng gia cường, cán bần, guồng màu ngọc và đồng, trục, cuộn dây, quai, cần quay và núm. Giữ gốc cán, tay đỡ, vị trí núm và tốc độ quay của D105. Cán có vân rõ trong cảnh sáng. Còn kiểm xuyên ngón ở góc xiên và lúc đổi tải. |
| G · Dây và phao | Dây có viền mảnh, ba nét trong một lệnh vẽ, bám qua khoen tới phao. Phao đỏ, ngà và đen được phóng đại theo cự ly. Ở 3 m thấy mực nước trên thân phao. Ở 25 m Low, chóp đỏ còn vài pixel, cần xem trên màn hình thật. Giữ chữ “Chờ cá cắn” và nhịp phao ổn định suốt Waiting. Bỏ gợi ý sớm 1,4 s trong cả hình lẫn chữ. |
| H · Tác động | Giữ quỹ đạo, độ tải, nhịp tay và mốc âm hiện có. Vòng nước từ điểm rơi, phao nhúng lúc Bite, vệt kéo và giọt lúc cá vùng. Dùng lại tối đa 24 giọt, 8 khi giảm rung. Nâng cá từ phao cuối, thả sau khi lưu. Hiệu ứng cũ tắt khi hụt hoặc đổi slot. |

[Hợp đồng dựng hình](../../RENDERING.md) · [Tiếp xúc và chuyển động](../../ANIMATION.md) · [Nguồn tài sản](../../ASSET_MANIFEST.md). Không thay logic câu, RNG của trò chơi, inventory, schema, rig tay chung, input hoặc camera.

## Đối chứng

Base `845d25fd7ab46450b3e231220730c3bc194c7b01` là main mới hơn `dfc7562`, chỉ bổ sung tài liệu D105 duyệt tay `d9474ca`. Mã nguồn sau ghép `97544b6cf1b7b19559e78b43ec7f1fdc64854e44`. Build production Vite 8.4.3, Node 24.22.3, npm 11.19.1, Chromium 156.0.8078.79 WebGL2 ANGLE Vulkan SwiftShader. Ảnh từ Lake-BVoIqD-p và Lake-0qLaCNEW. [Số liệu](cost.json) chứa SHA-256, fixture, ma trận, tick, thời tiết, lượt vẽ, tài nguyên và mốc clip. Mọi cặp nguồn khớp eye, view, projection, pha, cự ly, tick, preset, DPR, snapshot trời và giảm rung. Không có lỗi console trong các lần chụp.

| Điểm | Tick | Điều kiện | Hình |
|---|---:|---|---|
| V4 | 653 | 18:05 quang, 2 m/s, Medium, 20 m, Waiting 0,533 s | 1366 × 768, pitch −0,102143 rad |
| Cận | 545 | 10:00, 1 m/s, Medium, 3 m, Waiting 0,600 s | 1366 × 768, pitch −0,599452 |
| Mưa | 689 | 14:00, 3 m/s, Low, 25 m, Waiting 0,567 s | 844 × 390, touch giả lập |
| Đêm | 689 | 21:00, 1 m/s, High, 25 m, Waiting 0,567 s | 1366 × 768, pitch −0,081817 |
| Bờ | 399 → 411 → 416 | 10:00, Medium, nhìn bến → quay lưng → quay lại | x 4,196, y 2,13, z −9,268, yaw 0,05, pitch −0,88 khi trở lại |

Mắt ở bến (0, 2,13, −18,020), yaw 0, FOV 70°, DPR 1. Đi bằng W qua va chạm, chọn 6, giữ E theo tick, hướng bằng Input.look. Theo mốc V4 của 09.0, riêng 20 m chuẩn hóa giá trị lực ném trong trang thử vì bước 1/60 s không đạt đúng 20,000 m. Cự ly 3 m, 25 m và clip dùng lực từ thao tác. Dùng seed 900 cho trình duyệt, môi trường mô phỏng 808, 15/06/2026 UTC+7, hướng 270°, bình minh 05:30, hoàng hôn 18:15. Không dùng thời tiết mạng.

[Replay](replay.mjs) dựa trên 09.0, dùng cửa sổ QA riêng, đọc cây React và subscriber R3F trong bản production. Đồng hồ đứng giữa các bước, tiến tối đa 5 tick mỗi lần, bỏ gửi lệnh vẽ khi di chuyển giữa mẫu. Kết quả chỉ dùng đối chiếu, không thay thế Playwright chạy thời gian thật. Giữ tám WebP lossless theo D91. Hai MP4 H.264 im tiếng từ canvas 960 × 540 Medium, tắt giảm rung, 4 tick/ảnh ở 15 hình/s, không HUD. Clip ghi ở Lake-DO9BSCKV ngay trước thay đổi một dòng chữ Waiting trên HUD. Ảnh và kiểm tra chữ dùng bản cuối.

- Quăng 12,53 m, 44 khung. Khung 11 rời tay, khung 29 vào Waiting tại (0, −30,553) trên mặt nước, vòng gợn cùng tâm.
- Kéo và thả, 126 khung. Lược thời gian chờ và hai quãng giữa lúc kéo, tại khung 33 và 45. Khung 3 Bite, 14 Reeling, 85 Caught, 103 về Idle, 114 thấy gợn thả tại (0, −21,020). Cá hồi ID 1, 42,5 cm, 1,15 kg. Sau Thả, pending rỗng, journal 1, kept 0, inventory bằng trước khi thả. Không suy đồng bộ âm thanh từ clip im tiếng.

Tạo lại trong checkout có dependency tương ứng, chạy từng lệnh, cổng 4173 trống. Dùng bản tiện ích này trên checkout gốc với nhãn `before` để bỏ phần thăm dò riêng của 09.4. Xuất vào test-results. Không chạy đồng thời với runner.

```sh
npm run build
node docs/evidence/09.4/replay.mjs after dusk,day,night,cove,rain
node docs/evidence/09.4/replay.mjs motion movie
```

## Chi phí dựng hình

| Khung | Draw chính trước → sau | Tam giác chính trước → sau | Draw / tam giác gương, cả hai | Lượt gương trong khung |
|---|---:|---:|---:|---:|
| V4 chờ | 69 → 42 | 423.905 → 439.487 | 18 / 408.295 | 0, dùng lại |
| 3 m ngày | 71 → 43 | 433.779 → 449.361 | 20 / 415.295 | 0, dùng lại |
| 25 m mưa Low | 69 → 42 | 412.513 → 428.095 | 16 / 396.759 | 1 |
| 25 m đêm High | 67 → 40 | 423.289 → 438.871 | 18 / 408.295 | 1 |
| Bờ vừa quay về | 39 → 39 | 580.653 → 581.803 | 41 / 559.287 | 1 |
| Chân cọc sau hủy | 42 → 42 | 591.545 → 592.695 | 44 / 577.527 | 1 |

Số từ renderer.info sau từng lần render. Với khung dùng lại, cột gương là lần vẽ gần nhất. Nếu cộng gương tương ứng, V4 là 87 → 60 draw và 832.200 → 847.782 tam giác. Khung mưa thực có 85 → 58 draw, khung đêm 85 → 58. Không cộng trùng lượt đã cache. Chưa có bộ đếm độc lập cho bóng, overdraw hay chi phí GPU.

| Tài nguyên tại V4 | Trước | Sau |
|---|---:|---:|
| Geometries / bộ đệm GL | 100 / 478 | 73 / 371 |
| Dung lượng bufferData còn giữ, byte | 4.143.250 | 4.475.902 |
| Tam giác nước / số đoạn Line vẽ | 2 / 36 | 1.152 / 108 |
| Texture Three / kho texStorage2D quan sát | 13 / 11 | 13 / 11 |
| Byte ước tính texStorage2D có mip | 17.673.908 | 17.673.908 |
| Chương trình shader cư trú | 33 | 34 |
| Render target gương / byte ước tính | 1 / 3.145.728 | 1 / 3.145.728 |
| JS heap tức thời, byte | 45.011.174 | 43.250.830 |
| Transfer thấy trong trang, byte | 884.013 | 888.122 |
| Lake JS, byte / gzip kB theo Vite | 1.150.518 / 335,59 | 1.161.039 / 339,77 |

- Thân cần gộp giảm draw, thêm 332.652 byte bộ đệm ở V4. Số shader lúc chờ ở 3 m là 34 → 35, Low mưa 33 → 35, High đêm 35 → 36. Cảnh báo chunk Vite trên 500 kB vẫn còn. Không thêm pass hậu kỳ, shader nước tăng phép tính trên mỗi điểm ảnh.
- Gương Low 384 × 256, Medium 768 × 512, High 960 × 640, tương ứng 98.304 / 393.216 / 614.400 pixel khi cập nhật. Đọc 1 / 3 / 5 mẫu khi dựng nước. Ước tính RGBA8 và depth có đệm 8 byte/pixel tổng cộng 0,75 / 3 / 4,6875 MiB. texStorage2D tính riêng từng mip, 4 byte/texel gồm giả định đệm depth24, Low 14.528.180 byte và High 47.034.036 byte ở hai khung xa, không đổi. Không bao quát mọi allocation của driver, không cộng thành VRAM. Byte buffer gồm cả index, instance và thuộc tính động.
- Mẫu clip sau ghép, draw chính + gương và tam giác chính. Ném khung 11 có 42 + 18 và 449.803. Chạm khung 29 có 42 + 18 và 440.015. Kéo khung 33 có 46 + 18 và 480.367. Nâng khung 85 có 44 + 18 và 479.471. Chưa có đối chứng chuyển động gốc cùng từng tick.
- Chẩn đoán Low sau ba lần bỏ cần về slot 2 giữ 77 geometry, 13 texture, 40 chương trình, 384 buffer tại cả ba điểm nghỉ. Có tăng ở lần đầu kích hoạt. Chưa kết luận rò rỉ hoặc thời gian biên dịch. Chưa đo fill thực, p99, FPS, GPU time, RAM ổn định, nhiệt hay pin trên thiết bị đích.

## Hồi quy và giới hạn

Session `water094-cloud`, Chromium một worker. [Kết quả theo ID](TESTS.md) ghi riêng từng ca. Trên Cloud, D chỉ lập plan và discovery. Theo [hướng dẫn Cloud](../../CLOUD_DEVELOPMENT.md), tách phần chức năng bằng targeted, giữ T2 Extended và P2 dock. Không có snapshot D hay benchmark phần cứng. Không chỉnh timeout, assertion hoặc chạy lại ca trượt để đổi trạng thái.

| Mốc | Bằng chứng |
|---|---|
| Trước ghép | run-dIJV3I qua 94 unit tay, câu, loop, save, farm-session. run-MWHLXu dùng bộ lọc tên nhầm dạng regex, không chọn được ca. Dùng tên literal P08 C01 trên build gốc. run-ySwCjt FAIL khi walk chờ 12 s, trước khi chọn cần. |
| Cục bộ | run-isRA4W và run-zTVr5k trượt TS2339 lần lượt ở kiểu thuộc tính động và dispose geometry trong test. Đã thu hẹp kiểu bộ đệm và dùng geometry cùng material cụ thể trong test. run-V9yFN9 qua 104 unit, run-SAkgOt qua 111 gồm bảy ca mới. run-fubjOx qua typecheck và lint trước khi thay chữ Waiting. |
| Sau ghép | run-AQLQpN kiểm tĩnh, typecheck, lint đạt. test:strategy 48/48. run-IA6z3v 374/374 unit thuộc đúng 22 file của plan. Build đạt. run-vfI8Jl chọn 106 ID Chromium gồm 9 ca chạy riêng, 0 dùng lại. Ước tính PB-05A 1.458 s cho 79 ca từng khớp. |
| Lỗi chuẩn bị hồ sơ | Năm lệnh targeted đầu dừng trước browser do liên kết từ ANIMATION tới README này chưa có đích. Tạo tệp và chạy các nhóm bị chặn. Tệp replay ban đầu có hai lỗi khai báo biến toàn cục của công cụ, đã sửa và lint lại. |
| Hình | Chạy trang review qua HTTP ở 1366 và 390 px. Thử ba góc, vị trí đầu/cuối thanh trượt, tải ảnh và phát hai clip. FFmpeg giải mã cả hai tập tin. Ảnh góc cố định và chuỗi rút gọn không loại trừ nhấp nháy, răng cưa hoặc xuyên mesh ở các góc khác. |

**Chromium FAIL** · 8 đạt và 98 trượt trên 106 ID của run-vfI8Jl, đủ 97 ca thường và 9 ca riêng, không lặp ID trên bản sau. Có 35 lượt walk quá 12 s, 10 lượt chờ open quá 15 s. Các lỗi còn lại gồm timeout thao tác, chờ footer, vị trí, activeSeconds và các assertion khác. Không đủ bằng chứng để quy tất cả cho máy hoặc kết luận tất cả là hồi quy mới. [Danh sách từng ca](TESTS.md).

**Nhật ký D80** · Khoảng 2 giờ 20 phút cho cả phiên Cloud, kể cả khảo sát, chỉnh hình, chạy test và bàn giao. `test:report` của water094-cloud ghi 35 lệnh, 29 lệnh lỗi, tổng 112,74 phút trong runner, 683 lượt unit tính cả các nhóm chồng lặp ở A–C, 107 lượt browser gồm P08 gốc, 0 browser dùng lại, 20 bước công cụ dùng lại. Chưa có lượt D thực thi gộp hoặc mẫu P2. Plan, discovery, chạy selector riêng, chụp hình, phân tích và kiểm thủ công nằm ngoài tổng này. Các nhóm Chromium sau ghép dùng chung build run-P7l51q kể cả sau hai checkpoint `97544b6` và `4054a09`. Plan cuối từ `845d25f` giữ đúng lựa chọn cũ. Kiểm SHA-256 sau khi kết thúc, không thay mã game hoặc test sau checkpoint.

### VA-04 và phần giao VA-03A

- **C01–04** · Đi, trang bị và ném bằng phím trong replay. Cảm ứng Low hủy lúc tích lực rồi ném 3 m. Unit đối chiếu arc, tâm khoen, đỉnh phao, điểm rơi và pool ở 3/25 m. Clip cho thấy tay đỡ rời cán khi ném.
- **C05–08, C14** · Assist và giảm rung bật trong thăm dò Low. Trước Bite còn 14 tick vẫn hiện “Chờ cá cắn”. Mở sổ và tiến 300 tick thử, mô phỏng giữ tick 1515 và cửa sổ 6,8 s. Đóng sổ, đổi fixture mưa sang đêm, lực vẫn 41,45899 và snapshot nước lúc Bite giữ nguyên. Unit với cùng seed tại 3 và 25 m so toàn bộ chuỗi lực, độ giật, khoảng cách, độ căng và cá nhận với và không Assist khi đổi sang mưa đêm sau Bite. Kiểm lượt tay quay ở 30, 60, 90 và 144 Hz mô phỏng.
- **C09–10** · Sau khi bỏ lỡ, tick 1955 Failed, ripple, wake, trail về 0. Tick 2075 Idle. Ba lượt thả phao, đổi slot cho kết quả Idle, reload không có pending hoặc kỷ lục. Đứt và tuột còn phụ thuộc G02 thời gian thật.
- **C11–13** · Unit PB-05B cùng seed cho giữ, thả, ghi lỗi. Clip chứng minh hình khi nâng và thả. run-P7l51q qua FISH-05 túi đầy sau reload. Cần xác minh riêng trọn chu trình G05 chuột và chạm, đồng bộ âm và rung trong một khung.
- **FISH-01–05** · Còn FAIL ở G02, P08, G06 và G05 chuột/chạm tại walk 12 s như mốc P08 gốc. Không suy nguyên nhân từ tên GPU. Không nâng kết quả unit, replay hoặc một ca FISH-05 thành PASS toàn bộ nhóm.
- **PA-04** · run-YmvRgk trượt cả ba. Đổi FOV với chuột vượt 60 s ở mouse.move, chạm vượt 60 s ở locator.tap, giỏ thu hoạch trượt walk. run-Dv8LB5 qua 4/14 scene. Các ca WebGL2 390 × 844 và 667 × 375 đạt. 1366 × 768, 844 × 390, 1024 × 768 và 1920 × 1080 hết giờ. Khôi phục context và các ca input không đạt. Không tự đóng lỗi cũ.

### Phân tích các lần trượt

[Trace cùng build](diagnostics.json) ghi quan sát bổ sung, tách khỏi kết quả Playwright. Dùng đồng hồ thật cho đi bộ và IndexedDB, cùng Chromium và `/?env=V2`, đọc trạng thái từ trang. Không sửa ngưỡng kiểm.

- **Đi ra bến** · Gọi đúng trackScene, open và walk W tới −18,2 m, log camera và tick mỗi callback rAF. Nhấn W khi tick 5 ở z = 0, sau 10,118 s tick 20 tại −0,4066 m, sau 15,014 s tick 25 tại −0,6261 m. Phím lên lúc 19,759 s. HUD đã hiện, trạng thái ready, không thấy lỗi console. Mỗi callback chỉ tiến tối đa năm tick. Lượt này trượt trước khi tới bến và chưa thao tác ném. Còn xác định chi phí từng thành phần trên GPU thật.
- **SAVE-01** · run-Jlr4AT trượt chờ open 15 s trên v5 và thiếu nút Giữ cá trong 10 s sau reload trên v6. Lượt thăm dò độc lập ghi mốc HUD và nút bằng MutationObserver, đọc IndexedDB trước và sau từng thao tác. Với túi v6 đầy, sau khi cất sáu hạt và reload, ở 0,610 s còn pending ID 1. Nút hiện ở 16,075 s. Bấm đúp chỉ cộng một cá, kept 1, pending rỗng và kho còn sáu hạt. Với v5, chủ động hủy giao dịch như fixture kiểm thử. Snapshot gốc revision 13 không đổi và chưa tạo previous. Sau reload và bấm đúp, v6 revision 14, kept 3 → 4, trong túi 1 → 2, previous khớp v5. Không thấy lỗi console. Quan sát này không thay thế hai ca FAIL.
- **E08-01** · Thử tiếp tại bến V4 với cần đã trang bị, 1366 × 768 Medium. Dùng Input.look quay lưng và ngẩng lên khi Idle. Tick 472 không có gương. Quay lại ở tick 477, gương 18 draw trước cảnh chính 31 draw. Ném 25 m, kiểm Waiting các tick 709, 719 và 729, yaw 0 → 0,13 → 0 rad. Phao và dây còn thấy, cả ba lần ghi 108 đoạn Line. Khi Waiting, guideAim khóa yaw quanh hướng ném ±0,23 rad. Không ép quay 180° ngoài hợp đồng để giả lập việc khuất hồ trong pha này. Chưa kiểm khựng và độ ổn định liên tục trên GPU thật.

### Cách kiểm tiếp

1. Trên laptop Iris Xe, cùng nguồn, driver, Hz, viewport, DPR và Medium, lấy ba lượt P2 dock 60 s trên main gốc sạch và bản ứng viên. Ghi cold load, p95/p99, CPU/GPU, shader, fill, bóng, gương, lúc giật, nhả và quay lại bến V5. Tách E08-01 khỏi lỗi đi bộ. Kiểm High trên GPU phù hợp.
2. Đối chiếu lại từng FAIL, nhất là W ra bến, chọn 6 và giữ ngay giữa hai frame. Giữ E ngắn hoặc ít nhất 1,5 s để ném 3/25 m. Xem dây trên vùng nắng và bóng cây. Thử X, đổi slot, sổ khi Bite, giật, thu/nhả, túi đầy, giữ, thả, reload trước và sau quyết định. Đổi trời sau Bite, kiểm đúng cá và một lần cập nhật kho.
3. Trên Android và iOS thật, Low ngang và dọc, lặp thao tác chạm, mất capture, nền và trở lại, Assist, giảm rung, đèn đêm, các FOV và tỷ lệ khung. Xem đỉnh phao, tay trái, núm quay, độ giật, nhiệt và RAM. Kiểm lại VA-03A ở 09.9 và stress, soak ở 11 hoặc trước phát hành.
4. Chờ chủ dự án duyệt hình và xét riêng quyền triển khai bước sau theo D85. Giữ mọi gate trước. Không mở 09.3B hoặc 09.5 trong lần bàn giao này.

Lệnh nghiệm thu dưới đây **chỉ dành cho máy đại diện**, với mã điều kiện đúng cấu hình thực tế. Lập lại plan trước khi chạy, cùng checkout và máy, giữ nguyên mã điều kiện và session cho hai bản. Ở Cloud đã dùng test:plan và test:changed với `--list` ở bước discovery, bỏ mã điều kiện và dùng session Cloud. Phần chức năng chạy qua test:dev, test:strategy, test:targeted với các suite từ plan và test:report.

```sh
# Trên checkout sạch 845d25f
npm run test:plan -- --session water094-xe --workers 1 --baseline --perf P2 --route dock --conditions xe-medium-dock
npm run test:changed -- --session water094-xe --workers 1 --baseline --perf P2 --route dock --conditions xe-medium-dock
```

```sh
# Trên branch 09.4
npm run test:plan -- --session water094-xe --workers 1 --base 845d25f --task sub-phase --scope landscape,rod,fishing --perf P2 --route dock --conditions xe-medium-dock
npm run test:changed -- --session water094-xe --workers 1 --base 845d25f --task sub-phase --scope landscape,rod,fishing --perf P2 --route dock --conditions xe-medium-dock
npm run test:report -- --session water094-xe
```
