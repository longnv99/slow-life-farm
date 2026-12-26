# UI-04 · Nhật ký D108

[Phạm vi và cách thử](README.md) · [Review D91](review.html) · [Ma trận Chromium](matrix.md) · [Hàng đợi D143](hardware-mobile104.json) · [Số đo thô](latency.json)

## A · Phạm vi

26/12/2026. Nhánh `phase/10.4-mobile-controls`, base sạch `565c4633f1c53fa920dd5eedcba4c82f8126bddb` sau fetch origin/main, PR #28. Không có checkpoint đang mở cho mobile104. Đọc D85–87, D108, D142 và [hàng đợi 10.3](../10.3/final/qa.md). Bảo toàn lỗi đi bộ, PA02-01, nghĩa vụ thiết bị và save. Rủi ro chính là mất capture, double tap, giữ lệnh khi xoay, che phao, chồng slot, reset nhầm phím và gửi lệnh khi nhập lượng. Phạm vi P01–04, P07–10, P13, U03–06, UX-02/03, UI-04, hồi quy farm clock, save và câu.

Linux Cloud, Playwright 1.66.0, Chromium 156.0.8078.79 WebGL2 ANGLE SwiftShader. Không có WebKit trong cache hệ thống. Plan đầu 130 ID Chromium, 43 mới, không tái dùng, 93 cần phần cứng kể cả mẫu giao nhau. PB-05A khớp 76 mục, 1.401 s. Chọn T2 Extended, P2 porch do đường camera và đa chạm. P2 chưa chạy trên Cloud, cần đo ở hai nguồn trên cùng GPU. Không đổi renderer, preset mặc định hay engine.

## B–C · Self Review & Final Refinement

| Lượt | Thời gian | Kết quả và xử lý |
|---|---:|---|
| Y5yx8R | 177,53 s | Chẩn đoán trước sửa đủ 30 mẫu. Runner exit 1 do đầu vào thay đổi khi tạo node_modules/.vite. Không dùng làm baseline nghiệm thu. |
| eiHgdl | 5,60 s | Vite từ chối mở preview. Xác minh PID 1900 zombie, không con, cổng trống. Lưu khóa cũ và dùng slow_life_cloud_run theo hướng dẫn Cloud. |
| AysgWk | 20,26 s | FAIL trước sửa, không có bộ chọn cỡ nút. Chụp ảnh đối chứng. |
| XLj2p9 | 23,91 s | Static, TypeScript, ESLint qua. |
| T8HeF7 | 19,00 s | FAIL sau sửa, bộ chọn có trong DOM nhưng bị ẩn bởi CSS Mouse Look dành cho máy thuần chạm. Ảnh còn cho thấy chú thích nằm đè tiêu đề. |
| EH2ZtC | 10,44 s | Giới hạn selector ẩn ở hàng chuột và trả chú thích về luồng thường. Đảo tay, hai cỡ, vị trí, tải lại, đặt lại và tải lại lần hai đi hết. |
| 7Fi6pU | 128,58 s | Qua 7 cấu hình và nhập số. Ảnh lề 44 px có ô cuối hở một phần. Chỉnh chiều rộng theo bội 44 và snap khi cuộn. |
| UPpgHq | 88,67 s | Đi/nhìn/dùng, nhả riêng capture, xoay và chuyển sang chuột, vào Cài đặt dọc. |
| MEOfzE | 12,98 s | Desktop 1920×1080, 1366×768, 1024×768. Nhìn tự do không bị reset cùng bố cục. Tab, Enter, Esc trở lại Đổi phím. |
| aUe6bQ | 4,30 s | 142/142 unit, gồm capture mất trước got/lost, bỏ nhấn trùng, giữ lệnh nguồn khác, settings cũ, dữ liệu ngoài miền và revision cũ. |
| NaNtOh | 20,90 s | Static, TypeScript, ESLint qua sau tinh chỉnh. |
| 7zYTEe | 142,29 s | Qua lại bảy cấu hình, vuốt dải hạt thật qua CDP không chọn nhầm. Bàn phím mô phỏng bằng thu viewport, Enter nhả focus, so toàn snapshot. |

Lượt `--review` đi hết vẫn exit 2, UNVERIFIED. Chỉ dùng để kiểm thao tác và hình. Đọc lại diff tích lũy từ base, đối chiếu mẫu 02/04/07/09 và kiểm selector trong [test-strategy.test.mjs](../../../scripts/test-strategy.test.mjs). Không đổi assertion hay deadline có sẵn.

**Minh chứng.** PNG gốc từ test:targeted chuyển WebP chất lượng 94 ở kích thước gốc. Before từ AysgWk, sau từ gc2dOi cho Cài đặt dọc 390×844 và phần chỉnh ngang 667×375. LbvOsf cho desktop 1366×768. UPpgHq cho ba ngón 667×375. 7zYTEe cho túi hạt màn dọc và 667×375 lề 44/21. Hai WebM của gc2dOi và UPpgHq sang H.264 CRF 18 không âm, 666×374, giữ tốc độ, clip thứ hai bỏ 36 giây vào cảnh và về hiên. Đã xem chuỗi khung hình, có chờ dài trên renderer phần mềm. Ảnh và clip kiểm cục bộ theo từng mốc, D kiểm riêng sau khi gọn hóa chủ sở hữu pointer.

| Vite production | Base byte / gzip | 10.4 byte / gzip |
|---|---:|---:|
| index JS | 447993 / 149713 | 452256 / 150985 |
| index CSS | 131148 / 26062 | 136173 / 27280 |
| Lake | 1241178 / 368516 | 1241178 / 368516 |

Mốc [D142](../10.3/final/qa.md) trùng ba tên tệp và kích thước build trước sửa. Gzip Node zlib mức 6 tăng 2.490 byte. Không thêm pass, vật liệu, texture hoặc chu kỳ cập nhật. Chưa đo draw, heap, stress, soak hay pacing trên phần cứng.

## P03 · Chạm ba ngón

[30 mẫu từng lượt](latency.json), ms, p95 theo hạng 29. Ở hiên, giữ cần và bàn tay, vuốt qua lại 32 px. Bắt đầu từ pointermove.timeStamp, theo dõi lúc listener nhận sự kiện, ma trận camera đầu tiên đổi hướng trong framebuffer chính, rồi callback requestAnimationFrame tiếp. Cột cuối tính p95 từng hiệu số.

| Lượt | Phân phối sự kiện | Camera | rAF tiếp | Từ listener đến camera |
|---|---:|---:|---:|---:|
| Y5yx8R trước thay đổi | 3599 | 3612 | 5085,7 | 24 |
| epXg8q phát triển 10.4 | 3468,5 | 3471,6 | 4485,8 | 16,7 |

Cả hai đều vượt ngân sách hai chu kỳ 06A (33,33 ms ở 60 Hz, 66,67 ms ở 30 Hz). Phần lớn độ trễ đã có trước khi listener nhận sự kiện. SwiftShader không giữ được 30/60 Hz. rAF chỉ đánh dấu cơ hội vẽ, chưa xác nhận khung đã xuất ra màn hình. Không suy ra mức cải thiện hay PASS trên điện thoại. Lượt sau chạy 167,21 s, exit 2 chẩn đoán, trước tinh chỉnh bảng Cài đặt. Giữ PA02-01 và P2 tại 11.

## D · Tìm và sửa hồi quy

Lượt đầu `kwDkCG` chạy 2.376,75 s, exit 1. 89/89 kiểm chiến lược, 597/597 unit (26 tệp), build qua, lint và TypeScript dùng lại. Chromium chạy 47 ca, 43 PASS, 4 FAIL, 91 DEFERRED_HARDWARE. Giữ nguyên FAIL đi bộ PB-02, P08, PA-01. UI-01 compact home phát hiện nhóm Điều khiển tràn dọc 227 px ở 926×345. Đã tách sơ đồ và bộ chọn sang bảng riêng cạnh Đổi phím. Kiểm lại ở C trước delta, không thay đổi kiểm thử UI-01.

| Lượt | Giây | Kết quả |
|---|---:|---|
| c8xPLH | 24,52 | Static, typecheck và lint qua. |
| U9ebtF | 10,96 | UI-01 PASS, cuộn dư 0 px sau 926×345 → 844×320 → 667×285 → 390×844 → 926×345. |
| gc2dOi | 11,49 | Review U06 qua cả hai lần tải lại. Bảng mới không tràn ngang hoặc dọc ở 667×375. |
| LbvOsf | 11,20 | Review desktop qua. Esc trả focus đúng nút, Tab sang Đổi phím, Nhìn tự do vẫn bật. |
| bkMm1c | 132,52 | U03/U04 PASS qua đường Tạm dừng → Cài đặt → Điều khiển → Bố cục cảm ứng rồi Esc hai lần. |

## D · Delta trên bản bàn giao

Sau lượt đầu 47 ca, thay đổi App, Cài đặt, CSS chung và suite controls làm mất hiệu lực 47/47 kết quả Chromium. Kiểm hẹp chưa bao phủ các hộp thoại, focus, save và cử chỉ dùng chung. Plan từ cùng base giữ T2 Extended, P2 porch, 1 worker, 138 ID, 47 mới, 0 dùng lại, 97 cần phần cứng gồm cả 6 ca đối chứng. Hai lượt D có cùng ước lượng PB-05A là 1.458 s cho 79 mục khớp. Trước delta dự kiến khoảng 40 phút theo lượt đầu. Không nâng lên T3.

**Development Acceptance · PARTIAL.** Lượt `O4OByg` chạy 2.126,84 s, exit 1. Static, 89/89 kiểm chiến lược và 597/597 unit trong 26 tệp PASS. TypeScript và lint CACHED_PASS từ `c8xPLH`, build CACHED_PASS từ `U9ebtF`. [Đối chiếu D142](matrix.md) giữ đủ 40 PASS, 3 FAIL, 90 DEFERRED_HARDWARE của 133 ca cũ. Thêm 4 PASS chức năng và 1 DEFERRED_HARDWARE đo độ trễ. Không có ca cũ chuyển từ PASS sang FAIL.

| Chromium | PASS | FAIL | DEFERRED_HARDWARE |
|---|---:|---:|---:|
| Độc lập | 26 | 0 | 0 |
| Toàn vẹn | 13 | 0 | 0 |
| Khởi động | 3 | 0 | 0 |
| Shader | 2 | 0 | 0 |
| Đi bộ | 0 | 3 | 43 |
| Thời gian thực | 0 | 0 | 37 |
| Nhịp thao tác | 0 | 0 | 11 |
| Tổng | 44 | 3 | 91 |

- UI-01 compact home qua trong 1,140 s. UI-04 cũ qua cả hai ca màn ngang nhỏ, HUD và 9 vật tư. UI-03 qua 7/7, P13 qua 4/4. Giữ toàn bộ kiểm tra giao dịch và khôi phục.
- UI-04 mới qua U06 (2,990 s), ba ngón P01/P03/P08 (72,933 s), U03/U04 (123,151 s) và desktop (2,412 s). Chạm qua CDP ở 667×375 làm đổi vị trí, đổi góc và phát phản hồi thao tác. Nhả capture của bàn tay vẫn đi và xoay được. Xoay dọc dừng chuyển động, sự kiện ngón cũ không xoay tiếp. Kéo chuột sau đó vẫn đổi góc.
- UX-02/03 kiểm ô bấm và cuộn. 390×844, 320×568, 568×320, 667×375 có và không có lề, 844×390 và 1024×768. Với hai cụm cỡ lớn đảo tay và dịch vào trong, kiểm cạnh ≥44 px, giao nhau, điểm giữa nhận chạm và lề mô phỏng. Khung 667×180 mô phỏng bàn phím. Enter nhả focus, không đổi snapshot. Chưa kiểm mọi tổ hợp cỡ, vị trí và thiết bị.
- [PB-02](../../../tests/browser/contact.spec.ts#L32) 81,946 s, [P08](../../../tests/browser/fishing.spec.ts#L292) 75,474 s và [PA-01](../../../tests/browser/movement.spec.ts#L31) 81,180 s cùng FAIL tại [walk](../../../tests/browser/support.ts#L213) với hạn 12.000 ms như [D142](../10.3/final/qa.md). Chưa qua được bước đi đến vị trí thử. Không quy nguyên nhân cho thiết bị khi chưa đối chứng.

## E · Bàn giao

**Release Acceptance · PARTIAL.** Giữ Draft, chưa đủ điều kiện merge. [Phase 11](../../../phases/11-qa.md#mobile104) giữ riêng D140–143. UI-04 chưa qua kiểm điện thoại và playtest. Xem [các thao tác cần thử](README.md). Không đóng gate hay mở 10.5.

`test:report` sau D ghi 20 lượt lệnh, gồm 2 lượt rộng, tổng 5.515,949 s, 107 lượt browser và 1.336 lượt unit qua, kể cả kiểm hẹp và lượt trước sửa. Không cộng các lượt vào kết quả bản cuối. Không có mẫu P2 hợp lệ. Kiểm riêng ngoài runner bằng ffmpeg giải mã cả hai MP4. Chromium chặn file:// với ERR_BLOCKED_BY_ADMINISTRATOR, nên kiểm trang tĩnh qua HTTP loopback. Bảy ảnh và metadata hai clip 4,04 s và 45,36 s tải đủ, không tràn ngang ở 390×844, 667×375, 1366×768. Kiểm liên kết nội bộ và diff từ base.

[Queue D143](hardware-mobile104.json) là bản sao từ lượt D cuối, 97 ca, 9 ưu tiên. Trường head là HEAD trước commit `565c463`. Dùng nguồn `d78eda41c0fdc09aa712500419364121de5ecd8a9f71d65e2abe07347e89ca98` của bản bàn giao. Không trộn queue 98 ca lượt đầu từ nguồn `cdf44c31` trước khi sửa UI-01, hay queue của phase khác. Ưu tiên ba lỗi walk, PB-02 chạm, thu hoạch kép, PB-04 và LIFE-01 chuột/chạm.

Trên Windows GPU thật, ưu tiên Iris Xe. Lấy baseline ở checkout sạch `565c463`, giữ nguyên máy, trình duyệt, điều kiện và cache đo. P2 porch 3 × 60 s mỗi bản.

```powershell
npm run test:plan -- --session mobile104base --workers 1 --baseline --perf P2 --route porch --conditions mobile104
npm run test:changed -- --session mobile104base --workers 1 --baseline --perf P2 --route porch --conditions mobile104
```

Trên checkout chứa thay đổi 10.4, kiểm checksum bằng runner trước khi chạy.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.4/hardware-mobile104.json test-results/hardware-mobile104.json
npm run test:hardware -- --queue test-results/hardware-mobile104.json --workers 1 --list
npm run test:hardware -- --queue test-results/hardware-mobile104.json --workers 1
```

## Lệnh tái lập

Dùng cache Cloud và [slow_life_cloud_run](../../CLOUD_DEVELOPMENT.md) trước lệnh có preview trên host để lại zombie. Dùng một worker và giữ nguyên base. Mỗi lệnh chạy sau khi lệnh trước kết thúc. Khi kiểm lại sau lỗi đã thêm `--reason` nêu thay đổi tương ứng ở bảng trên.

```sh
npm run test:plan -- --session mobile104 --workers 1 --task sub-phase --base 565c463 --scope ui,input,camera,save,fishing,farm --route porch --conditions mobile104
npm run test:dev -- --session mobile104 --workers 1
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/unit/controls.test.ts --suite tests/unit/input.test.ts --suite tests/unit/contact.test.ts
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'U06 portrait layout' --review
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'P01 P03 P08 three contacts' --review
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'U03 U04 stable' --review
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'UI-04 desktop settings' --review
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'P03 three finger' --diagnostic
npm run test:plan -- --session mobile104 --workers 1 --task sub-phase --base 565c463 --scope ui,input,camera,save,fishing,farm --route porch --conditions mobile104
npm run test:changed -- --session mobile104 --workers 1 --task sub-phase --base 565c463 --scope ui,input,camera,save,fishing,farm --route porch --conditions mobile104
npm run test:dev -- --session mobile104 --workers 1
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/inventory.spec.ts --name 'UI-01 compact home' --reason 'UI-01 overflow by 227px at 926x345. Moved layout into its own sheet with return focus.'
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'U06 portrait layout' --review --reason 'UI-01 overflow by 227px at 926x345. Moved layout into its own sheet with return focus.'
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'UI-04 desktop settings' --review --reason 'UI-01 overflow by 227px at 926x345. Moved layout into its own sheet with return focus.'
npm run test:targeted -- --session mobile104 --workers 1 --suite tests/browser/controls.spec.ts --name 'U03 U04 stable' --reason 'UI-01 overflow by 227px at 926x345. Moved layout into its own sheet with return focus.'
npm run test:plan -- --mode delta --session mobile104 --workers 1
npm run test:delta -- --session mobile104 --workers 1 --reason 'D1 ran 47 cases, UI-01 overflowed 227 px at 926x345. Split layout sheet and checked compact return, focus and thumb reach. Shared App dialog and cozy CSS affect all flows beyond targeted tests. D108 plan invalidates all 47 browser receipts, retains build lint and typecheck. Compare three existing walk failures to D142 on the new dist.'
npm run test:report -- --session mobile104
```

Sau khi chốt hồ sơ, `npm run test:plan -- --mode delta --session mobile104 --workers 1` xác nhận đầu vào khớp, chỉ còn T0/P0, 0 ca mới và 0 dùng lại. `npm run test:delta -- --session mobile104 --workers 1` tại `BlS9cw` qua kiểm tĩnh trong 0,994 s. Exit 2, UNVERIFIED vì checkpoint D còn mở. `npm run test:report -- --session mobile104` sau E ghi 21 lượt, 5.516,943 s, không đổi kết quả browser và unit.
