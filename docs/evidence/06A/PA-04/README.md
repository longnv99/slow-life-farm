# PA-04 · Hai tay và dụng cụ

**06A · PA-04 · PARTIAL · 15/12/2026**. Từ main `d8cf5de`, cây làm việc sạch lúc bắt đầu. [Thư viện ảnh và video](compare.html) mở được trực tiếp từ đĩa. Ảnh chụp canvas và HUD của game, không ghép tay lên cảnh. Chromium 160.0.8195.19 trên Windows 11, Intel Iris Xe qua ANGLE/D3D11. Ảnh desktop 1366 × 768. Màn hình 844 × 390 là cảm ứng giả lập.

[Ba khung hình từ video giỏ](harvest/sequence.jpg) là phần giỏ ở giây 2, 16 và 28 của [đoạn phim](harvest/fade.webm). Thư viện đã kiểm tra tải 90 ảnh và đọc thông tin sáu video trong Chromium. Không tràn ngang ở 390 và 1.140 px.

## Đối chiếu theo yêu cầu

| Hạng mục | Kết quả trong phạm vi đã đo | Bằng chứng |
|---|---|---|
| P01–08 · Tư thế và chuyển động | Hai tay dùng chung năm mẫu cong ngón. Tay nghỉ có thể khuất khi nhìn ngang. Kiểm 6 slot, góc nhìn 65/70/90°, nhảy, đáp, đổi nhanh, lùi sát tường và giảm rung. | [48 ảnh đối chiếu](compare.html#slot1) · [bàn phím](desktop.webm) · [cảm ứng giả lập](touch.webm) |
| Rig và vùng ngắm | Các ca lấy mẫu qua ngưỡng 17 mm quanh trục cầm, chiều dài cánh tay 305 mm, cẳng tay 270 mm. Kiểm khoảng trống tâm ngắm theo đỉnh chiếu, đầu cần tại một vị trí sát tường. | [Ca hình học](../../../../tests/unit/hands.test.ts) · [góc khớp và chi phí](metrics/rig.json) |
| Câu | Một cần. Cổ tay phải thấp hơn trục khi chịu lực. Chờ cá chỉ dùng tay phải. Bite đưa tay trái tới tay quay, chưa quay. Reeling chỉ quay khi hệ câu báo đang thu dây. Khi dừng thu, tay vẫn trên núm. | [Đối chiếu tư thế và phao](compare.html#fishing) · [video bến](fishing/dock.webm) |
| Cuốc | Hai điểm cầm. Kiểm cung bổ và lưỡi hướng đất ở 30/60/120/144 Hz. Ảnh ở 0, 240, 384, 496, 688 và 992 ms. Ô 02 đã xới. | [Chuỗi trước và sau](compare.html#hoe) · [video](hoe/till.webm) · [kết quả ô](hoe/after/capture.json) |
| Bình tưới | Mẫu giữa bám đầu vòi. Kiểm đổi hướng ở 30/60/144 Hz, rơi theo trọng lực, nước còn trên không khi bình đã dựng. Sau một lần tưới ô 02 đạt 40% ẩm. | [Đổi góc khi tưới](compare.html#water) · [video](water/pour.webm) · [kết quả ô](water/after/capture.json) |
| Giỏ tạm | Hai ô chín, hái 3 cà chua và 2 xà lách, đổi sang cuốc rồi về giỏ. Sau 59 giây còn cả 5 món, sau 83 giây giỏ trống. Đọc lại IndexedDB vẫn đủ 3 và 2, không thêm khóa. Unit kiểm từng mốc 60–80 giây, tạm dừng, hái hụt, hái lại khi đang mờ, giới hạn, tái sử dụng và khoảng hở ở 8 × 8 vị trí. | [Chuỗi 10 ảnh](compare.html#harvest) · [video 29,64 giây](harvest/fade.webm) · [ca trình duyệt](../../../../tests/browser/hands.spec.ts) · [cấu hình](../../../../src/render/harvestBasket.ts) |

**Giới hạn nghiệm thu**. Chưa có playtest người thật so mỏi tay/mắt và độ trễ cảm nhận ở hai chế độ, duyệt mỹ thuật hay Android/iOS thật. Chưa xác minh mọi tư thế và góc tường. Các phép đo vùng nắm không chứng minh toàn bộ bề mặt không xuyên nhau trong mọi frame. Hình có thể thu theo khoảng trống, chưa có tiếp xúc vật lý đầy đủ theo đích. Cúi camera để thấy tay nghỉ. Pha xới và tưới bám phản hồi thành công, chuyển dụng cụ ngay lúc nhận phản hồi có thể làm ngắn động tác. Hợp đồng neo, thông số pha và phạm vi PB-05B ở [ANIMATION](../../../ANIMATION.md). Chưa triển khai 06B.

## Nguồn bản dựng

- Cột trước của sáu slot là bản đầu PA-04 `Lake-ZxDhV_2g` có tay. Bản gốc trước PA-04 chưa có rig này. Cùng lộ trình đứng và đi tại hiên, giữ ngang hoặc cúi, đồng bộ theo bước qua ma trận mắt. Hình chính xác từng lượt có thể lệch nhỏ do nhịp render.
- Ảnh câu từ `Lake-DkVz8w4J` và `Lake-dyvx0qhP`. Ảnh xới so bản sau chỉnh cần với `Lake-BV5sl1bF`. Ảnh tưới so bản sau chỉnh cuốc với `Lake-BnDZ4Nm5`. Ảnh xới và tưới dùng đồng hồ Playwright bước theo ms. Clip chạy theo thời gian thực. Hai clip điều khiển trên `Lake-BnDZ4Nm5`. Clip tưới trên `Lake-CyPvK10d`. Ảnh giỏ, video phần cuối hiệu ứng giỏ và cột sau của sáu slot từ `Lake-GJcCVuDV`. Thời gian ghi trên ảnh giỏ là mốc chụp thực, có thể lệch vài frame so với đồng hồ chơi.
- Các ảnh tham khảo câu chỉ phục vụ quan sát tư thế. Không đưa nội dung của chúng vào tài sản.

## Kết quả kiểm thử

- Dự kiến T2 cho sub-phase, chọn lại trên toàn diff bằng `test:plan` và `test:changed` cùng cờ. Tệp `src/render/Lake.tsx` kích hoạt T3 theo bộ chọn. Kết quả trên `Lake-GJcCVuDV` đạt kiểm tra tĩnh, 9/9 ca chọn test, TypeScript, lint, 196/196 unit ở 15 tệp, build và **75/75 Playwright** trong 23,2 phút, một worker. Chromium 59, Chrome 8, Edge 8. Ba ca riêng PA-04 chạy trên Chromium. Không suy rộng ca riêng sang các trình duyệt khác.
- Kiểm tra bổ sung trong game trên bản cuối dùng fixture lưu có hai cây chín, sau đó đi và hái bằng phím. Lượt chụp tới 83 giây qua. Ảnh đối chiếu sau của sáu slot dùng chính bản này. [Tư thế khi cúi](after-low/poses.json) và [nhìn về bến](after/poses.json) ghi vị trí mắt cùng lỗi trình duyệt.
- Các lượt trước dừng ở phần browser khi yêu cầu thay đổi, không tính đạt. Lỗi đầu gồm tham chiếu cũ của cuốc, kiểu biến đích tưới có thể thiếu và liên kết số đo chưa tạo. Đã sửa và chạy lại. Bài kiểm tra tay sửa dấu pitch khi đọc ma trận và hệ tọa độ khi so khoảng cách núm. Đã chỉnh ngón cái khi nhả và quanh cán cần sau khi phát hiện chưa đủ khoảng hở. Ca giới hạn lòng giỏ trượt 7,43 mm với xà lách, đã giải độ cao theo độ loe của thành và kiểm lại cả tám loại. Đường đi chụp giỏ ban đầu ngắm quá xa ô 03, đã chỉnh góc kéo trong script.
- Lượt quay tưới ban đầu lên 100% vì kịch bản nhấn thêm chuột khi bình đang hoạt động. Một lần khác dừng vì đi quá ô 02. Đã sửa kịch bản đi lại nếu quá đích và chỉ nhấn E một lần trong clip. Ảnh tĩnh vẫn kéo chuột giữa động tác. Giữ kiểm tra 40% cho cả hai, không đổi xử lý lệnh trong game.

## Chi phí và giới hạn đo

Tuyến `tests/movement.mjs`, 1366 × 768, DPR 1, Chromium trên màn hình khoảng 60 Hz. Mỗi bản có một lượt ghi hình riêng (0), rồi ba lượt 60 giây không quay. Mỗi cột dùng trung vị của ba lượt, trừ đỉnh draw, khung lâu nhất và tổng số khung dài.

| Chỉ số | Trước PA-04 | Bản cuối |
|---|---:|---:|
| Dữ liệu gốc | [1](baseline/1.json) · [2](baseline/2.json) · [3](baseline/3.json) | [1](metrics/1.json) · [2](metrics/2.json) · [3](metrics/3.json) |
| FPS trung bình / trung vị | 59,25 / 59,88 | 59,55 / 59,88 |
| p95 / p99 của khoảng rAF (ms) | 16,7 / 16,8 | 16,8 / 16,8 |
| Đỉnh draw / trung vị draw | 91 / 57 | 89 / 47 |
| Tổng khung > 50 ms / > 100 ms | 24 / 11 | 11 / 5 |
| Khung lâu nhất (ms) | 1.483,4 | 216,6 |
| Lần vẽ đầu (ms) | 3.115,6 | 1.847,7 |
| Transfer (byte) | 383.724 | 393.800 |
| Lake JS minified / gzip (kB) | 993,12 / 272,50 | 1.017,49 / 282,75 |

Ba lượt cuối đều còn khung 150–217 ms quanh lần chọn cần và cảnh báo bỏ bước. P99 từng lên 33,3 ms trên bản giữa khi máy bận. Dữ liệu không cô lập driver, cache, nhiệt hoặc tiến trình nền. Không quy khác biệt thời gian tải và các khung dài cho riêng rig. Chưa đo riêng GPU, shader, VRAM, phiên 60 phút và toàn bộ tuyến QA-01. [Đo JS riêng](metrics/rig.json) dùng Node, tạo rig một lần 139 ms, p95 cập nhật từ 0,191 đến 0,356 ms tùy slot, tính cả giỏ đủ tám món. Không bao gồm dựng hình GPU. Bản dựng còn cảnh báo chunk lớn hơn 500 kB.

| Ca bổ sung | Kết quả | Dữ liệu |
|---|---|---|
| Phím khi đang kéo | PASS 40/40, p95 30,4 ms, 2 frame, không link chương trình trong lượt xoay | [controls](metrics/controls.json) |
| Chuột 60 / 30 Hz | PASS p95 20,1 / 35,1 ms | [60](metrics/mouse60.json) · [30](metrics/mouse30.json) |
| Vuốt giả lập 30 Hz | PASS p95 51,1 ms, trần 66,67 ms | [30](metrics/touch30.json) |
| Vuốt giả lập 60 Hz | **FAIL PA02-01** p95 48,6 ms, chạy lại riêng 52,0 ms, trần 33,33 ms. Đều đủ 36/36 lần xoay. | [60](metrics/touch60.json) · [thử lại](metrics/touch60-retry.json) |

`tests/camera.mjs` trả mã 1. Lượt chạy lại chỉ chọn touch 60 trong vòng lặp của script, giữ nguyên phép đo và ngưỡng. P95 từ lúc phát tới lúc trình duyệt giao sự kiện là 45,6 và 49,4 ms. P95 từ handler tới lần gửi khung hình thay đổi là 4 và 5 ms. Không cộng các phân vị. Cần đo máy thật. Không đóng PA02-01, K11-03 hoặc P06-02.

## Tái hiện

Dùng Node 22 và npm trên Windows. Chạy tuần tự tại thư mục dự án, dùng thư mục đầu ra mới để giữ lịch sử. Playwright dùng preview production. Các biến môi trường chỉ bật cho lệnh ghi hình tương ứng.

```powershell
npm.cmd run test:plan -- --task sub-phase --scope "scene,camera,fishing"
npm.cmd run test:changed -- --task sub-phase --scope "scene,camera,fishing"
node tests/hand-cost.mjs
node tests/hands.mjs check-level dist
node tests/hands.mjs check-down dist 201
node tests/garden-actions.mjs check-till dist still hoe
node tests/garden-actions.mjs check-till-video dist video hoe
node tests/garden-actions.mjs check-pour dist still water
node tests/garden-actions.mjs check-pour-video dist video water
node tests/movement.mjs check-movement
node tests/controls.mjs check-controls
node tests/camera.mjs check-camera
# Đặt thêm PA04_VIDEO=1 cho cùng ca nếu cần ghi video giỏ.
$env:PA04_HARVEST='1'
node_modules/.bin/playwright.cmd test tests/browser/hands.spec.ts --project=chromium -g "a harvest" --output=test-results/harvest-check
Remove-Item Env:PA04_HARVEST
$env:PA04_VIDEO='1'
node_modules/.bin/playwright.cmd test tests/browser/hands.spec.ts --project=chromium -g "two arms" --output=test-results/clip-check
Remove-Item Env:PA04_VIDEO
```
