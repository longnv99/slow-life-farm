# Kiểm lại Phase 06A ngày 16/12/2026

**PARTIAL.** [PA-02](../../../../phases/06a-player.md) trượt độ trễ vuốt 60 Hz giả lập. PA-04 còn thiếu playtest. [PB-01](../../../../phases/06b-interaction.md) chờ 06A theo [roadmap](../../../ROADMAP.md). Chưa thay mã game, cấu hình, bài kiểm thử hay tiêu chí.

## Mốc chạy

Nhánh main sạch trước khi kiểm, HEAD `0e30cba9024a235ec7f0790295f32dcc86266083`. Windows 11 10.0.22631, Intel Iris Xe, driver 30.0.101.3111, ANGLE D3D11, Windows báo 59 Hz. Node 22.14.0, npm 11.6.4. Chromium headless 160.0.8195.19, một trình duyệt mỗi lượt, profile thử độc lập. Không đo nguồn, nhiệt, độ trễ tới pixel hay màn hình cảm ứng vật lý.

`npm.cmd run build` exit 0, Vite 8.4.3, **Lake-GJcCVuDV** 1.017,49 kB, gzip 282,75 kB. Vẫn cảnh báo chunk trên 500 kB. Tên bundle và kích thước khớp [hồ sơ PA-04](../PA-04/README.md). Mốc T3 75/75 thuộc lượt PA-04. Phiên này kiểm điều kiện vào 06B, chưa đóng 06A.

## PA-02 · P03

`node tests/camera.mjs verify06a-0e30cba` **exit 1**. Dùng nguyên [phép đo](../../../../tests/camera.mjs) trên dist. Từ hiên sau 3 giây, kéo qua lại 24 px, 36 lần mỗi nhóm. Mốc 30 Hz lấy cách khung theo rAF. Mỗi p95 tính riêng ở mẫu thứ 35 sau sắp xếp. Cột toàn trình tính từ timestamp sự kiện tới lúc gửi ma trận chính đầu tiên đổi hướng. Giới hạn 2 chu kỳ, tương ứng 33,33 hoặc 66,67 ms.

| Đầu vào và log | FPS đo | p95 chờ nhận (ms) | p95 nhận → WebGL (ms) | p95 toàn trình (ms) | Số lần quá hạn | Kết quả |
|---|---:|---:|---:|---:|---:|---|
| [Chuột 60](mouse60.json) · 1366×768 | 58,01 | 17,2 | 21,3 | 29,7 | 1/36 | PASS |
| [Chuột 30](mouse30.json) · 1366×768 | 29,79 | 15,9 | 20,2 | 35,3 | 1/36 | PASS |
| [Vuốt 60](touch60.json) · 844×390 | 59,21 | 53,0 | 3,7 | **54,8** | **36/36** | **FAIL** |
| [Vuốt 30](touch30.json) · 844×390 | 30,00 | 33,0 | 20,2 | 50,2 | 0/36 | PASS |

Đủ 144/144 góc ngay khung đầu sau khi nhận, yaw cuối về 0. Ở 60 Hz, cả 36 sự kiện vuốt đều đã muộn trước khi JS nhận. Kết quả cùng chiều với [lần đầu](../PA-04/metrics/touch60.json) và [lần thử lại PA-04](../PA-04/metrics/touch60-retry.json). Giữ nguyên ngưỡng và mốc bắt đầu đo.

### Đối chứng đường nhận

[Log gốc](delivery.json) ghi từng dòng theo thứ tự tên sự kiện, timestamp, thời điểm listener capture chạy và tọa độ X. Lượt chẩn đoán riêng, exit 0. Dùng công cụ local `test-results/pa02-delivery.mjs` qua stdin, chỉ giữ ba chế độ dưới đây và ghi tệp mới. Công cụ tạm nằm ngoài Git. Để lặp phép so sánh, dùng cùng Chromium, viewport và chuỗi CDP touch của camera 60 Hz. Gắn listener thụ động ở capture trước điều hướng, chờ 3 giây mỗi chế độ, đảo X giữa 514 và 490 tại Y 170, nghỉ 95–101 ms. Trang đối chứng có viewport theo thiết bị và body toàn màn hình với touch-action none. Bản động đổi màu nền theo rAF. Mỗi ô là p95 của 36 lần từ timestamp tới listener, tính bằng ms.

| Trang | pointerrawupdate | pointermove |
|---|---:|---:|
| HTML tĩnh | 4,7 | 19,5 |
| HTML đổi màu, không nạp game | 33,6 | 49,8 |
| Game | 36,0 | 50,1 |

Hiện tượng lặp trên trang động rất đơn giản. Ngay cả đường sự kiện thô trong game cũng vượt 33,33 ms. Đổi listener hoặc bỏ qua thời gian giao sự kiện chưa giải quyết được tiêu chí. [Input](../../../../src/input/browser.ts) chuyển delta cho [camera](../../../../src/core/camera.ts) đọc cả khi còn chờ tick. Giữ cách tính góc hiện tại để tránh dự đoán sai khi đảo hướng. Chưa tách được ảnh hưởng của CDP, trình duyệt, driver và lịch dựng hình trên máy này.

## PA-03a · P01–04, P07–08

`node tests/controls.mjs verify06a-0e30cba` exit 0. [Khi giữ chuột và xoay](controls.json), đủ 40/40 mẫu WASD đổi vị trí, p95 22,7 ms và 1 khung, không có linkProgram khi xoay. Riêng W đầu 138,5 ms trùng khoảng rAF dài 150,1 ms. Lần getProgramInfoLog kéo dài 76,2 ms bắt đầu sau khi W đã có phản hồi. Chưa thể quy lần khựng đầu cho lời gọi này. Giữ K11-03 / P06-02 mở, gồm cả [khung dài khi chọn cần](../PA-04/README.md). Chưa đo lại tuyến FPS 3 × 60 giây vì không thay game.

## Hồi quy trên nguồn local

- `npm.cmd run typecheck` và `npm.cmd run lint` exit 0. Kế hoạch dự phòng khi cần sửa game ở camera, input và tay là T2. PowerShell chuyển sai tham số lần đầu với `npm`, dùng `npm.cmd run test:plan -- --task sub-phase --scope "camera,input,hands"` nhận đúng scope. Phạm vi thực tế chỉ kiểm chứng và cập nhật hồ sơ. `npm.cmd run test:plan` trước sửa và sau sửa chọn T0, `npm.cmd run test:changed` exit 0. Kiểm diff, JSON và link qua, có cảnh báo LF/CRLF.
- `npm.cmd test` exit 0, [196/196 Vitest](unit.txt) trong 15 tệp, gồm replay, camera, input, tay, farm clock, câu và save.
- [12/12 Chromium](browser.txt) exit 0, 1 worker, 4,3 phút, không bỏ ca nào trong bộ lọc. PowerShell ghi cảnh báo NO_COLOR của web server vào stderr. PA-01 dừng, nhảy ở bến và reset bằng phím/cần ảo. PA-02 tư thế nghỉ, FOV, Giảm rung và reload. PA-03 nhấn trong khi kéo và [đổi bên, chạy, vuốt](touch-run.png) ở 667×375. PA-04 cả 6 slot ở FOV 65/70/90, nhảy, đổi nhanh và reset trên hai kiểu input. [Bình tưới tại hiên](desktop-water.jpg) ở 1366×768, 70°. Hai ảnh gốc từ dist. Không quay clip mới vì chưa thay trải nghiệm.
- K11-01 desktop / touch giả lập có khung đầu sau reload ở 2.018 / 2.243 ms, commit ở 4.063 / 4.280 ms. Revision 39 → 40 và 36 → 37, activeSeconds 177 → 179 và 176 → 178. Giữ hai trứng, tên, gắn bó và sản phẩm. Đạt hạn 10 giây. Trong mẫu 10 giây chăm gà cảm ứng có một khung 200 ms. FISH-05 giữ cá khi đầy túi đến lúc chủ động thả. SAVE-01 tải lại và giữ đúng một cá.
- Phạm vi browser tập trung P01–08, K11-01, FISH-05 và SAVE-01. Chưa chạy lại trọn WORLD-01–04, FISH-01–05, SAVE-01–05 trên browser, Chrome/Edge hay T3 trong phiên này. Giữ kết quả lịch sử riêng.

Lệnh Playwright từ thư mục mới dưới `test-results`, ở đây là `verify06a-0e30cba`.

```powershell
../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --project=chromium --workers=1 --reporter=list --output=targeted -g "PA-01 stop|PA-02 camera|PA-03 desktop movement tap|run, stick, swipe|PA-04 two arms|chicken care|FISH-05|SAVE-01"
```

## Phần cần kiểm trên thiết bị đích

Áp dụng [trải nghiệm người chơi](../../../PLAYER_EXPERIENCE.md) và [QA](../../../QUALITY_ASSURANCE.md). Các dòng dưới đây đều **UNVERIFIED**. Ghi riêng từng máy, người thử, trình duyệt, Hz, viewport, FOV, độ nhạy, chế độ, thời lượng và thời điểm dừng nếu có.

1. Trên Chrome Android và Safari iOS thật, lấy ít nhất 30 mẫu mỗi kiểu nhìn ở nhịp ổn định 30/60 khi hỗ trợ. Lưu timestamp, lúc nhận, lần đổi góc đầu tiên, số khung và p95. Đánh dấu mẫu thiếu, đo riêng độ trễ vật lý. Giữ kết quả giả lập riêng.
2. Thử cùng tuyến với chuột/phím và cảm ứng ở chế độ thường rồi Giảm rung. Đi vòng hồ, dừng trước biển, tìm luống, đổi nhanh dụng cụ, vuốt vật nuôi, nhảy cạnh bến và theo phao. Kiểm vừa chạy vừa nhìn, nhả một ngón, đổi hướng màn hình và quay lại sau tạm dừng.
3. Ghi chỗ trượt, lệch tâm, bấm nhầm, mất hướng, tay che phao, cảm giác trễ, mỏi tay/mắt, chóng mặt và mức thư giãn. Dừng ngay khi khó chịu. Giữ clip hoặc chuỗi ảnh theo thời điểm, ghi cách xử lý và thử lại.
4. Khi đủ bằng chứng, đối chiếu từng PA, WORLD-01–04, FISH-01–05 và SAVE-01–05. Chạy `npm.cmd run test:t3` trên bản định đóng phase. Chỉ mở PB-01 sau khi đạt gate.
