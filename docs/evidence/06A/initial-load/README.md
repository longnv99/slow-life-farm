# Tải cảnh lần đầu và khi reload · 15/12/2026

Đối chứng sau PA-02 trên nhánh main từ `e38f6d4`. So bản `Lake-BEB_P7oH` lưu riêng trước sửa với `Lake-vfrxTJrr`. Bản trung gian `Lake-KlqRh9lX` dùng cùng renderer nhưng gắn phím bằng effect muộn hơn. Không chỉnh bằng chứng PA-01/02. Giữ world v5, cài đặt, mô phỏng và quy tắc điều khiển.

## Kiểm tra trực quan

Ghi riêng qua CDP Page.screencastFrame ở 1366×768. [Trước sửa](before.json) thấy [HUD trên nền gradient](before.png) tại 648 ms, khung 3D ở 11.648 ms. [Sau sửa](after.json) thấy [trạng thái chờ](waiting.png) tại 450 ms, [hiên, bóng và mặt hồ](scene.png) tại 2.866 ms và [HUD trên cảnh](ready.png) tại 2.916 ms. Mốc của trình duyệt, có chi phí ghi hình. Bản dựng trong thư mục riêng `Lake-B_1w7JGh` cho ảnh và lượt lặp tuyến có JS trùng dist cuối sau khi chuẩn hóa tên chunk băm.

## Kết quả mở trang

[Dữ liệu gốc](matrix.json) gồm 24 mẫu trước (`before`), 24 mẫu trung gian (`after`) và 24 mẫu cuối (`verified`). Bảng dùng bản trước và bản cuối, đơn vị giây từ navigation start, trung vị của 3 profile trình duyệt mới cho mỗi tổ hợp. Mỗi profile nạp lạnh, chờ giao dịch lưu hoàn tất rồi reload ngay trong cùng tab để phục hồi bản lưu thật. Cả 36 lần reload có dữ liệu. Từng mốc lấy trung vị độc lập.

| Môi trường | Playwright | Cold trước → sau | Warm trước → sau | HUD sau sửa cold / warm |
|---|---|---:|---:|---:|
| Production | Không gắn | 20,792 → 3,433 | 15,970 → 2,405 | 3,445 / 2,413 |
| Production | Debug | 20,835 → 5,591 | 14,186 → 3,619 | 5,632 / 3,643 |
| Development | Không gắn | 14,015 → 4,947 | 11,312 → 3,706 | 4,958 / 3,717 |
| Development | Debug | 13,027 → 6,512 | 14,491 → 4,906 | 6,568 / 4,936 |

- `frame` là thời điểm gọi rAF đầu tiên sau draw ra framebuffer chính. `hud` là lúc MutationObserver thấy tâm ngắm trong DOM. Trước sửa, HUD có trước khung chính từ 9,69 đến 21,11 giây. Ở bản cuối, HUD theo sau khung chính 4,9–55,7 ms trong 24/24 lần. Đây là mốc ở trình duyệt, chưa đo thời điểm pixel hiện trên màn hình vật lý hay độ trễ input-to-photon.
- Windows, Chromium headless shell 160.0.8195.19, Intel Iris Xe ANGLE D3D11, 1366×768, DPR 1, Vite localhost. Chế độ plain mở trực tiếp cùng executable bằng tiến trình riêng, không CDP hoặc Playwright điều khiển. Debug dùng Playwright, CDP Debugger.enable và tracing với snapshots, screenshots, không tạm dừng ở breakpoint. Cả hai dùng cùng probe trong trang. Chế độ debug có cờ khởi chạy mặc định của Playwright. Không suy ra debugger làm tăng hoặc giảm tốc từ sai khác nhỏ.
- Cold ở đây là profile mới, không xóa cache hệ điều hành, driver hay cache máy chủ. Vite dev có bước tối ưu dependency ở lượt đầu. Mở lạnh Production plain dao động 12,134–21,345 giây trước sửa và 3,049–3,723 giây sau sửa. Các lượt chạy nối tiếp, tải máy thay đổi, có lúc chạy kiểm tra mã trong đợt baseline. Bản trung gian plain có trung vị 3,026 / 1,897 giây. Biến động cả ở các bước trước khi gắn input, không quy chênh lệch cho việc chuyển hook. Vòng cuối có debug chậm hơn ở cả bốn tổ hợp, vòng trung gian không có xu hướng nhất quán. Không dùng phần trăm giảm làm cam kết trên máy khác.
- Chưa đo môi trường mạng thật, các GPU khác, điện thoại thật, VRAM, nhiệt độ hoặc thời gian GPU độc lập. Không chốt gate 11. Không thấy lý do bỏ import động hoặc thay đường lưu.

## Tách chi phí

[Profile và thử từng thay đổi](profiles.json) dùng các lượt riêng. Bảng so `diag-before` với `recheck` trên bản cuối. Tất cả là Production plain trừ `ab-normal` dùng Playwright không debug. Hai số trong mỗi ô là cold / warm, đơn vị ms. Mốc GPU là **thời gian trên luồng gọi WebGL**, có thể gộp chờ việc đã xếp trước đó. Các hàng lồng nhau và chạy song song không cộng dồn.

| Giai đoạn | Trước | Sau |
|---|---:|---:|
| Resource Lake, startTime đến responseEnd | 58 / 40 | 71 / 20 |
| IndexedDB open đến get thành công | 18 / 9 | 42 / 8 |
| Đã lấy WebGL context của canvas, mốc từ navigation | 801 / 601 | 680 / 603 |
| Batch đầu + cấu trúc + sàn + cây + finish, gồm tạo map dùng chung ở bản mới | 274 / 226 | 342 / 305 |
| Địa hình, gồm hai canvas | 127 / 814 | 463 / 425 |
| Bờ xa | 31 / 30 | 12 / 20 |
| Vườn và nhóm mở rộng | 4.283 / 3.973 | 31 / 34 |
| Chuồng, dụng cụ câu | 79 / 79 | 71 / 88 |
| Đồng bộ luống và cập nhật đàn đầu tiên | 57 / 47 | 85 / 49 |
| Từ hết tạo dụng cụ đến lúc gọi render phản chiếu, gồm R3F, cập nhật, gắn target và chờ WebGL | 4.617 / 4.010 | 302 / 291 |
| Clear shadow đến clear phản chiếu | 99 / 64 | 270 / 38 |
| Clear phản chiếu đến clear khung chính | 1.199 / 226 | 375 / 147 |
| Clear khung chính đến rAF sau draw | 1.183 / 148 | 447 / 85 |
| Tổng chờ getProgramInfoLog trong các lượt vẽ | 2.357 / 320 | 940 / 96 |
| Khung chính từ navigation | 12.763 / 10.216 | 3.115 / 2.087 |

- Ở các bản trước PA-01, PA-01 và PA-02 có cùng 8 lần vẽ vân gỗ, 9 đất, 9 tán thông. Ba cặp đối chứng lần lượt 12,59 / 9,90 s, 12,28 / 10,42 s và 12,76 / 10,22 s. Bản PA-02 trong so sánh này có thêm dấu thời gian. Không có bằng chứng thay đổi di chuyển hay camera tạo ra điểm nghẽn.
- Từng lần `Batch.finish()` từng tạo cả các map không dùng. Riêng 9 texture đất đã cần 288.000 ellipse và 288.000 nét sáng. React hiển thị HUD ngay khi render App, còn Suspense chỉ theo dõi import. Dựng xong canvas vẫn còn phần chuẩn bị cảnh và chờ shader trước khi có ảnh.
- Dùng chung map cho thế giới, các luống, cửa, chuồng và bờ xa đưa thời gian về 5,15 / 2,64 s. Thêm gợi ý canvas 2D ưu tiên CPU đưa về 4,15 / 2,10 s. Chi phí ghi nét địa hình đồng bộ có thể tăng nhưng thời gian chờ sau đó giảm. Giữ nguyên seed, kích thước và số nét mỗi map. Raster có thể sai khác nhỏ theo trình duyệt.
- Thử xếp lệnh compile cho cảnh tĩnh ở cả hai đích ngay trước vẽ cho kết quả 3,09 / 1,97 s. Bản cuối bắt đầu compile cho màn hình trước khi đồng bộ vườn và đàn, có kiểm tra hỗ trợ song song. Link tăng 24 lên 30 chương trình, 24 lần kiểm tra log ở lần vẽ đầu, giữ kiểm tra lỗi. Không biên dịch trước toàn bộ scene, không giảm độ phân giải hoặc bỏ lượt vẽ nào. Shadow 2048², phản chiếu 768×512 trên máy đo. Giữ mức cảm ứng 512² và 384×256. Chưa đo chi phí trên GPU không hỗ trợ song song.
- Tiếp tục dựng đầy đủ khu vực spawn ngay lần đầu. Chuồng và dụng cụ chỉ chiếm dưới 100 ms ở mẫu này, nên không chia tải gây xuất hiện muộn, nhất là khi mở nông trại đã mở rộng. Không thêm tài nguyên tải ngoài.

## Di chuyển và khung hình dài

[Tuyến PA-02](../PA-02/README.md) so với bản trung gian cùng renderer, [1](1.json), [2](2.json), [3](3.json), 60 s mỗi lượt, [clip riêng](movement.webm). Trung vị FPS trung bình 59,30 → 58,62. P95 16,7 → 16,8 ms, đỉnh 87 → 87 draw, số khung phản chiếu 1.951 → 1.966. Lượt 2 bất thường, trung bình 46,86 FPS và 16 khoảng trên 100 ms rải ở nhiều đoạn, lớn nhất 2.649,9 ms. Giữ nguyên mẫu này.

Chạy riêng một lượt cùng tuyến 60 s mỗi bản, không quay. [Trước](route-before.json) 59,27 FPS, [cuối](route-after.json) 59,37 FPS. Cùng p95/p99 16,8 ms, đỉnh 87 draw, 3 khoảng trên 100 ms quanh lúc đi, xoay và chọn cần. Max 216,6 → 266,8 ms. Cảnh báo bỏ bước đầu tiên 246 → 14, không phải tổng bước bỏ. Transfer 380.127 → 380.448 B. Không lặp lại đợt khựng nhiều giây ở lượt riêng. Chưa xác định nguyên nhân mẫu ngoại lệ, không đóng K11-03 hoặc chứng nhận pacing.

## Kiểm tra hồi quy

1. `npm run typecheck`, `npm run lint`, `npm test` và `npm run build` đều exit 0 trước và sau, 159/159 Vitest. Không đổi dependency. Vite vẫn cảnh báo chunk Lake. R3F vẫn cảnh báo THREE.Clock trong dev.
2. Từ các thư mục test-results/load-* riêng, dùng `../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --project=chromium --output=run --reporter=list`. Bản trung gian [45/52 Chromium](chromium.txt) và [11/12 Chrome, Edge](channels.txt). Riêng clock chín sau 100,219 giây. Các ca câu cá và SAVE-01–05 qua. Lúc chờ cây có chạy song song ca chẩn đoán nhận phím nên không dùng lượt đó làm benchmark.
3. Khi gắn HUD bằng state và input bằng effect thường, có lúc nhấn ngay Shift hoặc I bị bỏ qua. MutationObserver gửi Shift tại lần đầu thấy footer, [trượt trước](red.txt), [đạt sau](green.txt) khi gắn input và phím tắt trong useLayoutEffect. Nếu mất focus lúc đọc save, phím di chuyển vẫn bị khóa cho đến khi tiếp tục. Các helper mở game giữ kiểm CURRENT_PROGRAM và chờ thêm footer trước khi thao tác. Ca chăm gà giữ nguyên mốc canvas và hạn 10 s.
4. Trên dist cuối, dùng `--last-failed` với .last-run.json từ lượt Chromium, [7/7 đạt](retry.txt). Gồm chờ đàn uống nước, đi tới khu vịt, hai ca nhắm máng cỏ, túi sau reload, túi đầy và phím tại khung đầu. Không quy mọi ca trượt cho cùng nguyên nhân. [9/9 kiểm lại](player.txt) với `-g "PA-01|PA-02|spawn waits|desktop movement|context loss|fullscreen toggles"`. Các nhóm có giao nhau. Không chạy lại cả 52 trong một lượt trên bản cuối.

5. Bản cuối [12/12 Chrome và Edge](browsers.txt) với `--project=chrome --project=edge`. [7/7 Chromium](save.txt) với `-g "desktop chicken care|SAVE-0|FISH-05"`. Sau reload, giao dịch ghi xong tại 3.954 ms trên desktop và 5.129 ms trên cảm ứng giả lập. Revision 40 → 41 và 36 → 37. Cả hai còn 2 trứng và qua các assertion sau reload. Không sửa lịch lưu hoặc test animals.

## Lặp lại phép đo

Dùng Node 22.14, npm 11.6.4 và trình duyệt Playwright đã cài. Chạy riêng từng lệnh từ thư mục gốc. Nếu chỉ có headless shell, đặt `LOAD_BROWSER` thành đường dẫn file thực thi. Dùng cùng bản ở cả hai chế độ. Tên kết quả nằm trong test-results. Dùng thư mục snapshot chứa src, public, index.html, vite.config.ts, tsconfig.json, package.json và dist của đúng phiên bản.

```powershell
npm run build
node tests/loading.mjs load-verified test-results/load-fixed
node tests/loading-profile.mjs test-results/load-final
node tests/loading.mjs load-recheck test-results/load-final prod plain 1 profile
node tests/movement.mjs load-route
```

[Probe](../../../../tests/loading.mjs) chỉ chạy ở máy chủ đo riêng trên loopback. [Build đo từng hàm](../../../../tests/loading-profile.mjs) thêm performance.measure vào bản sao riêng của Lake, không vào dist phát hành. Mỗi tệp trong matrix và profiles chứa hai phần tử cold, warm. Các cặp `gl` ghi số lần gọi và tổng ms, `textures` ghi rộng, cao và mốc lấy context 2D, `passes` ghi kích thước đích và mốc clear. `lake` ghi startTime, responseEnd và transferSize. Có thể kiểm tra lại UI bằng [loading.spec.ts](../../../../tests/browser/loading.spec.ts) khi chủ động giữ yêu cầu chunk và sự kiện IndexedDB. Không thay đổi giới hạn chờ của ca chăm gà.
