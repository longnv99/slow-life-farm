# 13.3 · Thiên nhiên bên hồ

[Tiêu chí NAT-01–08](../../../phases/13.3-living-nature.md) · [So sánh hình ngoại tuyến](review.html) · [Clip 12 giây](demo.mp4) · [Mẫu đo và góc máy](cost.json)

Gốc `e7262ea` sau PR #48. **Development Acceptance PARTIAL**, chờ duyệt hình ảnh và chuyển động. **Release Acceptance PARTIAL**. Hiệu năng trên thiết bị thật **UNVERIFIED**. Chủ dự án yêu cầu targeted và QA phần thay đổi trong một phiên. Các kết quả dưới đây là kiểm tra cục bộ, chưa đóng gate nghiệm thu.

## Ảnh từ cảnh và bản in

Mở `review.html` từ thư mục đã giải nén hoặc qua máy chủ HTTP cục bộ, chọn thiết bị rồi đổi giữa bản sau PR #48, bản 13.3 và ảnh chụp qua máy ảnh. Bấm ảnh lớn để xem đúng kích thước. Dưới đây là các liên kết trực tiếp dùng trên GitHub.

| Khoảnh khắc | Giờ | Zoom và màu | Desktop High | Mobile ngang Low |
|---|---|---|---|---|
| Đom đóm | 19:30 | 1,42× · Original | [Gốc](desktop-fireflies-before.webp) · [13.3](desktop-fireflies.webp) · [4∶3](desktop-fireflies-print.webp) | [Gốc](mobile-fireflies-before.webp) · [13.3](mobile-fireflies.webp) · [4∶3](mobile-fireflies-print.webp) |
| Cầu vồng | 09:00 | 1,04× · Pine | [Gốc](desktop-rainbow-before.webp) · [13.3](desktop-rainbow.webp) · [4∶3](desktop-rainbow-print.webp) | [Gốc](mobile-rainbow-before.webp) · [13.3](mobile-rainbow.webp) · [4∶3](mobile-rainbow-print.webp) |
| Bướm | 09:40 | 3× · Mist | [Gốc](desktop-butterflies-before.webp) · [13.3](desktop-butterflies.webp) · [4∶3](desktop-butterflies-print.webp) | [Gốc](mobile-butterflies-before.webp) · [13.3](mobile-butterflies.webp) · [4∶3](mobile-butterflies-print.webp) |
| Chim | 08:40 | 3× · Pine | [Gốc](desktop-birds-before.webp) · [13.3](desktop-birds.webp) · [4∶3](desktop-birds-print.webp) | [Gốc](mobile-birds-before.webp) · [13.3](mobile-birds.webp) · [4∶3](mobile-birds-print.webp) |
| Sao băng | 21:10 | 1,13× · Original | [Gốc](desktop-meteor-before.webp) · [13.3](desktop-meteor.webp) · [4∶3](desktop-meteor-print.webp) | [Gốc](mobile-meteor-before.webp) · [13.3](mobile-meteor.webp) · [4∶3](mobile-meteor-print.webp) |
| Sương | 06:06 | 1,32× · Mist | [Gốc](desktop-mist-before.webp) · [13.3](desktop-mist.webp) · [4∶3](desktop-mist-print.webp) | [Gốc](mobile-mist-before.webp) · [13.3](mobile-mist.webp) · [4∶3](mobile-mist-print.webp) |

Mỗi bản in là đầu ra `expose` từ cùng khung hình, trước khi lưu vào album. Desktop 960 × 720, mobile 488 × 366. Tệp WebP dùng để review, không thay đổi đường tải PNG trong game. Đã đối chiếu cả 12 cặp. Chân chim chạm cọc, bướm đậu ở mặt hoa và hai đầu cầu vồng nằm sau hàng cây. Đom đóm tạo cụm ở hai bên lối đi. Vệt sao bị mây che một phần khi di chuyển. Với sương, vẫn thấy bóng thông, đường bờ và khoảng nước trống gần bến.

[Clip Medium](demo.mp4) gồm 171 khung WebGL 768 × 432, dựng ở 14 hình/giây, có cảnh tiến gần chim và bướm. Đã tua nhanh sự đổi thời tiết của cầu vồng và sương. Clip ghi trước lần chặn đom đóm lúc bình minh, ảnh tĩnh bình minh đã chụp lại sau sửa. Tiếng nền kết xuất riêng bằng Soundscape và Mixer của game qua OfflineAudioContext, dùng cùng thứ tự cảnh. Đỉnh tín hiệu mặc định 0,0955, tắt tiếng 0. Clip không phải số đo FPS. Mười hai prototype trong gói do chủ dự án gửi được dùng để đối chiếu màu, ánh sáng và bố cục.

## Chi phí theo cảnh

Mỗi ô ghi **trước → sau**, trung vị từng chỉ số trong 5 khung sau khi cảnh đã sẵn sàng. Đo toàn bộ cảnh ở cùng tư thế, giờ, mức chất lượng và zoom, có tính lượt phản chiếu nếu xảy ra. Không ép cùng lịch phản chiếu. Thời gian gồm cập nhật mô phỏng, vẽ và đợi đọc một điểm ảnh để đồng bộ WebGL. Đo riêng từng góc, không chạy benchmark toàn game. Thiết bị mô phỏng bằng Chromium 156.0.8078.79 với ANGLE Vulkan SwiftShader trên Linux, DPR 1. Do kết xuất bằng CPU, mẫu ngắn và đọc đồng bộ, không suy ra FPS phần cứng hay kết luận chênh lệch nhỏ là hồi quy.

### Desktop High · 1366 × 768

| Cảnh | ms/khung | Draw calls | Tam giác | JS MiB | Geometry / texture |
|---|---:|---:|---:|---:|---:|
| Đom đóm | 2542,8 → 2301,1 | 28 → 29 | 639.227 → 639.383 | 41,1 → 48,2 | 80/21 → 81/21 |
| Cầu vồng | 1257,8 → 1306,5 | 23 → 24 | 430.739 → 433.575 | 41,9 → 61,5 | 80/21 → 82/22 |
| Bướm | 1308,5 → 1312,4 | 25 → 26 | 571.249 → 571.427 | 41,3 → 42,0 | 80/21 → 84/22 |
| Chim | 613,4 → 710,4 | 19 → 20 | 432.257 → 435.093 | 42,0 → 42,9 | 80/21 → 84/22 |
| Sao băng | 1279,2 → 1387,2 | 24 → 24 | 515.115 → 515.115 | 42,3 → 43,1 | 80/21 → 84/22 |
| Sương | 1250,2 → 1419,1 | 23 → 24 | 430.739 → 430.763 | 62,9 → 64,7 | 80/21 → 81/21 |

### Mobile Low · 844 × 390 ngang

| Cảnh | ms/khung | Draw calls | Tam giác | JS MiB | Geometry / texture |
|---|---:|---:|---:|---:|---:|
| Đom đóm | 1467,5 → 1170,7 | 28 → 29 | 609.169 → 609.249 | 48,2 → 73,4 | 80/21 → 81/21 |
| Cầu vồng | 783,9 → 814,3 | 22 → 23 | 410.497 → 413.333 | 54,7 → 85,2 | 80/21 → 82/22 |
| Bướm | 610,8 → 591,1 | 24 → 25 | 524.125 → 524.303 | 38,5 → 39,5 | 80/21 → 84/22 |
| Chim | 450,2 → 413,4 | 18 → 19 | 476.553 → 479.389 | 38,7 → 39,3 | 80/21 → 84/22 |
| Sao băng | 783,9 → 737,3 | 22 → 22 | 421.089 → 421.089 | 39,0 → 39,5 | 80/21 → 84/22 |
| Sương | 707,3 → 776,5 | 21 → 22 | 406.733 → 406.745 | 38,6 → 47,5 | 80/21 → 81/21 |

Cầu vồng và sao băng nằm trong shader trời. Cảnh cầu vồng có thêm một chim trên cọc, chiếm một lệnh vẽ và 2.836 tam giác. Bản chụp bướm có một cá thể trong khung, thêm 178 tam giác. Sương thêm 24 tam giác ở High và 12 ở Low. Các góc này không đại diện cho tải cao nhất khi nhiều cá thể cùng lọt vào khung.

`renderer.info` đếm geometry và texture đã khởi tạo, bao gồm tài nguyên còn trong pool ở các cảnh sau. Đo sương trong phiên riêng. JS heap từ `performance.memory.usedJSHeapSize`, không ép thu gom rác, có cả mã điều khiển QA, ảnh và bộ đệm tạm. Giá trị đầu phiên dao động nhiều, đặc biệt trước khi chuyển khỏi góc cầu vồng trên mobile. Chưa xác định chi phí bộ nhớ thường trú hoặc VRAM. Khối JavaScript Lake trong hai bản build không gắn công cụ đo tăng từ 895.765 lên 921.520 byte, sau gzip từ 284.194 lên 294.721 byte. Vite vẫn cảnh báo kích thước chunk lớn. Chưa đo thời gian mở game trên máy thật.

## Cách tái hiện riêng

- Dùng hai thư mục nguồn tách biệt cho bản gốc và bản thay đổi. Plugin Vite chỉ chèn điều khiển bước thời gian và góc nhìn khi build bản quan sát vào thư mục tạm. Không đổi tệp nguồn trên đĩa để chụp ảnh. Không có nút thử, URL kích hoạt hay biến điều khiển QA trong bản phát hành.
- Đặt V2, tắt rung máy và màn thức dậy. Môi trường seed 808, gió 1,4 m/s từ 275°, mây 16%. Seed sự kiện 53. Mỗi lần đổi cảnh khởi tạo lại lịch, khí quyển và cây. `view` trong [cost.json](cost.json) lưu tọa độ người chơi, đích ngắm và zoom. Mọi điểm đứng đều đi được. Dùng chính bộ lập lịch trong game để xác định thời điểm.
- Chờ 18 giây mưa trước khi chuyển sang nắng cho cầu vồng. Với sương, đặt mưa và ẩm lúc 03:45 trong 18 giây rồi đến 06:06. Chạy các bước 1/60 giây tới mốc `wait`, làm ấm cảnh và để vật thể hiện dần. Với sao băng, chụp trong lúc vệt chạy. Lấy ảnh toàn canvas và ảnh qua Lens trước 5 bước đo 1/30 giây.
- Các kiểm tra điều kiện gồm ngày, đêm, mưa ngắn, mưa trở lại, nắng đến muộn, không trúng xác suất, cooldown, sương qua nửa đêm, mây cắt chuỗi sao, dừng đồng hồ, tiếp cận, chờ quay lại, thay mức chi tiết, Reduce Motion, culling và giải phóng tài nguyên.
- Khi giữ giờ Creative ở bình minh, ban đầu chim và bướm có thể bị bán trong suốt và đom đóm có thể quay lại. Đổi ngưỡng để động vật chỉ mờ trong chuyển cảnh và kết thúc đợt đom đóm trước giờ có sương. Đã bổ sung kiểm tra hồi quy và lấy lại cặp đo bình minh. Các góc còn lại đều ở ngoài vùng thời gian này.

## Nhật ký kiểm thử

Phiên `nature133`, T1/P0. Đạt 19 ca unit khác nhau và 1 ca Chromium, không cộng trùng các lần kiểm lại. Mỗi dòng dùng chung tiền tố `npm run test:targeted -- --session nature133 --workers 1`. Các ca được chọn theo tác động đến W05, W07, W08, W11, W13 và ảnh 13.2.

| Lượt | Kết quả |
|---|---|
| `run-1ZQmay` | FAIL ở bước kiểm tra đầu vào sau khi 16 ca unit đã đạt. Runner báo `Inputs or dist changed during the run`. Mốc thay đổi của node_modules trùng lúc Vitest tạo .vite lần đầu. |
| `run-jblwdD` | PASS 1 ca W08 về âm thanh chim, 3 ca ngoài bộ lọc không chạy. |
| `run-f184OO` | PASS 1 ca máy ảnh khung giữa, 2 ca ngoài bộ lọc không chạy. |
| `run-4FoiKa` | PASS 17 ca trong 4 tệp sau khi có cache và bổ sung hồi quy độ trong suốt. |
| `run-Xch5xB` | FAIL khi kiểm liên kết đến báo cáo đang soạn. Chưa vào Vitest. |
| `run-rJMaVd` | PASS 1 ca cập nhật thuộc 17 ca trên sau khi bổ sung liên kết và chặn đom đóm lúc bình minh. |
| `run-urrzlQ` | FAIL trên Chromium SwiftShader sau 240 giây. Đã qua pinch 2×, hết thời gian khi đọc kích thước nút trong khung ngắm ở memory-mobile.spec.ts dòng 16. |
| `run-8L43n6` | FAIL trước khi mở trang, khóa Vite của lần trước vẫn trỏ tới PID 8410. Tiến trình đã ở trạng thái zombie và cổng 4173 đã đóng. Đã chuyển tệp khóa cũ ra ngoài repo. |
| `run-vR7WnL` | PASS trên Chromium llvmpipe trong 75,8 giây. Mobile Low 568 × 320, đảo tay, Reduce Motion, pinch 2×, Sương Mai, chụp hai ngón, chụp lại, khôi phục WebGL và dán ảnh có ghi chú hai dòng. |

Lần kiểm giao diện sau dùng Chromium 156.0.8078.79 với ANGLE Mesa llvmpipe (LLVM 19.1.7), `EGL_PLATFORM=surfaceless`, `LIBGL_ALWAYS_SOFTWARE=1`, `--use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist` qua đường dẫn Playwright riêng như [13.2](../13.2/README.md). Không đổi mã runner, bài kiểm tra hay timeout. Không dùng llvmpipe thay số đo trước và sau bằng SwiftShader.

Đã kiểm đủ 36 lựa chọn ảnh trong trang review qua máy chủ HTTP cục bộ, gồm tên tệp, kích thước tự nhiên và chiều rộng hiển thị. Không gặp lỗi JavaScript. Môi trường Cloud chặn mở qua `file://`, chưa kiểm luồng đó trực tiếp.

<details>
<summary>Lệnh đã chạy trong phiên</summary>

```bash
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/moments.test.ts --suite tests/unit/lakesideNature.test.ts --suite tests/unit/birds.test.ts --suite tests/unit/butterflies.test.ts --reason '13.3 weather schedules, clearings, startles, motion, LOD and disposal'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/audio.test.ts --name 'W08 birds' --reason 'Soundscape bird fade under existing ambient controls'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/memories.test.ts --name '13.2 camera matches the centered' --reason 'Nature capture through the 4:3 finder at desktop and Low limits'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/moments.test.ts --suite tests/unit/lakesideNature.test.ts --suite tests/unit/birds.test.ts --suite tests/unit/butterflies.test.ts --reason 'Vitest created node_modules/.vite during run-1ZQmay. Recheck only its four suites with stable cache and source.'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/moments.test.ts --name 'creative time stops at dawn' --reason 'Exclude the final firefly colony before local dawn in Creative even at a fixed twilight reading'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/moments.test.ts --name 'creative time stops at dawn' --reason 'Resolve pending evidence links that blocked run-Xch5xB before Vitest and check final dawn cut-off'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/browser/memory-mobile.spec.ts --name "13.2 touch on Low" --reason 'Check the shipping WebGL scene, pinch, film, retake and album paste with the new rendering on mobile Low'
export PLAYWRIGHT_BROWSERS_PATH=/workspace/scratch/mesa-browsers
npm run test:targeted -- --session nature133 --workers 1 --suite tests/browser/memory-mobile.spec.ts --name "13.2 touch on Low" --reason 'Use ANGLE Mesa llvmpipe as in 13.2 to avoid SwiftShader timeouts in run-urrzlQ. Same shipping build and 240s budget.'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/browser/memory-mobile.spec.ts --name "13.2 touch on Low" --reason 'Archived stale Vite lock left by zombie PID 8410 on closed port 4173 that blocked run-8L43n6. Retest the one mobile case with llvmpipe.'
```

</details>

## Giới hạn

- Đã xem ảnh từ bản quan sát và kiểm riêng bản production. Tất cả sáu hiện tượng đều có ảnh desktop và cảm ứng giả lập. Chưa kiểm mọi tổ hợp giờ, màu và góc nhìn. Không thêm dấu hiếm. Giới hạn 100 ảnh, tải PNG, treo ảnh và dữ liệu album không đổi. Chưa chạy lại luồng đầy sổ, tải xuống hoặc treo ảnh trong phiên này.
- Đã kiểm TypeScript và ESLint trên các tệp mã thay đổi. Không có chẩn đoán. Đã rà mã ánh xạ các tệp sang nhóm kiểm thử, chưa chạy riêng Node test của bộ chọn vì nằm ngoài danh mục `test:targeted`.
- Không chạy full suite, `test:changed`, final, delta hoặc benchmark toàn game theo yêu cầu. Hiệu năng thiết bị thật, chất lượng âm thanh trên loa điện thoại, tải lạnh, độ ổn định dài hạn và VRAM đều **UNVERIFIED**. Không suy rộng kết quả này thành PASS toàn game hay điều kiện phát hành.
