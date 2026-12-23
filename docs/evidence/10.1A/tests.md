# QA 10.1A · D136

[Cách dùng và minh chứng](README.md) · [Từng ID và suite](matrix.md) · [P1 và chi phí](performance.md) · [Hàng đợi](hardware-look101a.json)

**NEEDS FIXES · Development PARTIAL · Release PARTIAL.** Phạm vi duyệt độc lập chỉ đến 10.1A. Code và test tại `7771c2adde3e4958477c8a0cdaa04519acb07a0b`. Dựa trên `07e4f9bdf5d1416f3fd466682801395dcf4f533e`, merge #25, đối chiếu với remote main trước khi sửa. Không sửa ngưỡng, test cũ, cơ chế walk, seed save hay logic thưởng để vượt kiểm thử.

## D · T2 Extended và P1 porch

Phiên `look101a`, `run-YiXDd5`, một worker. Phạm vi input, shell và settings bao gồm đường giữ qua Lake, UI, menu, tải thế giới, lưu và hành vi phụ thuộc. Bổ sung đường từ input tới farm và inventory trong bộ chọn. Không đổi camera rig hoặc renderer. P1 đo 30 s mỗi bản trên cùng máy khi có GPU.

```sh
npm run test:plan -- --session look101a --workers 1 --task sub-phase --base 07e4f9b --scope input,shell,settings --perf P1 --route porch --conditions iris101a
npm run test:changed -- --session look101a --workers 1 --task sub-phase --base 07e4f9b --scope input,shell,settings --perf P1 --route porch --conditions iris101a --reason 'Validate cumulative 10.1A diff after in-page P07 setup and atomic modal assertions, preserving action limits and walk probes'
npm run test:report -- --session look101a
```

Plan A có 116 ID, chạy ngay 31, cần phần cứng 91. D sau thay đổi có 121, chạy ngay 34, cần phần cứng 93, trong đó 6 mẫu giao nhau. Không tái sử dụng PASS. Mục tiêu T2 Extended 15–30 phút, P1 1–3 phút. PB-05A khớp 79 ca với 1.458 s, D107 khớp 23 ca với 873 s. Không ngoại suy ca thiếu.

Thời gian D thực tế 3.501,68 s, exit 1. Static, bộ chọn 85/85, typecheck, lint, Vitest 456/456 trong 23 tệp và build production đạt. Kết quả D tính theo ID duy nhất. Báo cáo phiên gồm cả C nên có thêm 4 lượt FAIL và 1 UNVERIFIED ở browser. Không cộng những lượt này vào số ca D.

| Trình duyệt | Trạng thái | Giới hạn |
|---|---|---|
| Chromium 156.0.8078.79, Linux Cloud, ANGLE Vulkan SwiftShader | 26 PASS, 8 FAIL, 87 DEFERRED_HARDWARE, 0 BLOCKED_ENVIRONMENT, 0 UNVERIFIED, 0 CACHED_PASS | 34 lượt mới. Phần mềm, WebGL2 khả dụng. Xem từng ca trong ma trận. |
| Chrome và Edge Windows | Chưa kiểm | Dùng riêng từng trình duyệt, chuột thật và GPU thật. |
| WebKit, Safari iOS và Chrome Android | Chưa kiểm | Không có kết quả từ các trình duyệt này trong D. Viewport và CDP trên Chromium chỉ mô phỏng. |

## Phân tách bằng chứng UI-01A

| ID | Nguồn | Kết quả và giới hạn |
|---|---|---|
| P03, P13 | Chromium, Pointer Lock gốc, Playwright | PASS 105,46 s. Nhấp xin quyền không ra phản hồi hành động, nhấp sau có “Hướng tâm”. Đọc viewMatrix sau dịch 80 px, tiếp tục xoay với Shift và W+A rồi W+D. Esc trả chuột, không mở Pause và không còn chạy. |
| P13, I01, U04–06 | Chromium, Pointer Lock và fullscreen gốc | PASS 171,03 s. Esc thả khóa, xin lại, giữ trái rồi mở Túi, nhả khi panel mở, quay lại. Không tự khóa, không đổi góc khi rê. Chuyển sang Kéo, kéo 80 px cho cùng mức đổi yaw. Nếu còn fullscreen sau Esc, bài kiểm thoát fullscreen riêng trước khi xin lại. |
| P13, P12 | Chromium, API thay thế trong test | PASS 137,64 s. Từ chối, Kéo, Thử lại, cấp muộn sau khi mở Túi, bỏ sự kiện không tin cậy. Ngắt khi chạm qua CDP, khi API nhả không có keydown và khi blur mô phỏng. Tổng 5 yêu cầu, 4 nhả. Không chứng nhận OS nuốt Esc hay từ chối quyền thật. |
| P03, P09, P12, P13 | 13 unit UI-01A | PASS. Một delta, thay đổi nhanh/chậm, đảo chiều, 90/180/360°, dừng, chặn pitch ±1,42, nhịp mô phỏng 30/60/90/144, giữ và ngắt, đổi đích, bấm phối hợp, dọn listener, quyền muộn và cấu hình cũ. Thiếu API, exception, rejection và sự kiện lỗi đều mô phỏng. |

**UI-01A, P03 và P13 vẫn PARTIAL.** Hai ca native kiểm API thực trong trình duyệt tự động. Chưa kết luận về chuyển động vượt mép màn hình bằng chuột vật lý, độ trễ, khả năng chịu rung, thao tác ba ngón, hành vi OS và các hành trình dài. Ca câu cá ở C là bằng chứng bổ sung.

## Các FAIL ở D

| Ca | Quan sát trước lúc dừng |
|---|---|
| PB-02 chuột | 180 s tổng. Nút Đặt lại góc nhìn hiện và đã cuộn vào vùng nhìn, hết giờ trong click ở porch, trước phần thu hoạch và reload. |
| P08 C01–03 | 180 s tổng. Đang đi tới điểm câu, trang đóng khi nhả phím tại walk. Chưa tới kiểm giữ ngay sau chuyển cần. |
| PA-01 bàn phím | Chờ điều kiện walk 12 s ở movement.spec.ts dòng 31. Runner ghi walk-timeout. |
| UI-04 cảnh ngang nhỏ | 420 s tổng khi đo hình học sau đổi viewport. Locator thấy main, chưa lấy xong kết quả tại inventory.spec.ts dòng 751. |
| UI-04 HUD và Túi | 15 s khi đọc tọa độ nút Tiện ích đã hiện, trước tap tại inventory.spec.ts dòng 776. |
| scene 1366 × 768 | 120 s tổng. Log đã qua đọc biên 11 phần tử và mã renderer. Dừng ở cuối ca, chưa xác nhận ảnh và lỗi console. |
| scene cài đặt lỗi | 60 s tổng trong openLake khi kiểm canvas hiển thị, chưa đến bước mở Cài đặt và kiểm dữ liệu cũ. |
| W10 từ chối định vị | 60 s tổng trong waitForControls khi chờ footer, trước bước xác nhận fallback. Runner ghi readiness-timeout. |

PB-02 và P08 từng trượt ngưỡng walk 12 s ở [đối chứng trước](../10.1/mobile-v33/final/README.md). Điểm dừng lần này khác. Chỉ PA-01 ghi walk-timeout. Giữ nguyên phân loại của runner. Các khoảng cách giữa frame nhiều giây trong trace 1366 × 768 cho thấy giới hạn trên máy này. Chưa xác định nguyên nhân từng lỗi hoặc loại trừ regression.

### Đối chứng UI-04 trên main

Cùng Chromium, SwiftShader, 1 worker, cùng mã inventory.spec.ts và support.ts, build sạch tại `07e4f9b` trong worktree tách biệt. Lần chuẩn bị đầu `run-XZcLzA` dừng trước test do symlink node_modules bị đọc như tệp. Dùng thư mục dependency sao chép nguyên bản rồi chạy `run-6gPtNk` trong 192,45 s. T1/P0 chẩn đoán, exit 1. Không dùng kết quả này thay D.

```sh
npm run test:targeted -- --session look101a --workers 1 --suite tests/browser/inventory.spec.ts --name UI-04 --diagnostic --reason "Check whether both UI-04 timeouts also occur on PR 25 merge, same test code, viewport, SwiftShader and action deadlines"
```

| Ca | 07e4f9b | 7771c2a |
|---|---|---|
| Ngang nhỏ | FAIL 69,67 s. Đọc Tiện ích ở dòng 653 đã thấy nút nhưng hết 15 s. | FAIL 426,27 s. Đã tới Xem cây và đo vùng inspect. |
| HUD cố định | FAIL 103,47 s. Đọc Tiện ích ở dòng 776 hết 15 s. | FAIL 63,85 s. Cùng dòng 776, cùng ngưỡng, nút đã hiện. |

Ca HUD tái hiện đúng bước ở cả hai bản. Ca ngang nhỏ dừng khác bước. Không hạ ngưỡng hoặc suy rằng toàn bộ mobile an toàn.

## C · Kiểm có trọng tâm

- `test:targeted` với cùng phiên, 1 worker, `tests/unit/controls.test.ts`, tên UI-01A. Đạt 13 ca trước và sau khi gia cố xử lý quyền muộn cùng sự kiện tương thích, 5,44 s và 6,12 s cho lượt lệnh. Đã sửa chọn suite phụ thuộc, tên trường TypeScript trùng window.frames và lint mock. Xác minh lại trong D.
- `tests/browser/controls.spec.ts` với `--review`. Lượt P13 native đầu `run-lcAZcq` hết 60 s ở porch, trước xin quyền. `run-0rPLZo` hết 180 s khi kiểm lần vào lại. Tách ca fullscreen và Túi. `run-IFGMmW` hết 180 s ở lần đọc cuối khi đã về Kéo, `run-hpdfDi` hết 180 s khi kiểm sau nhả trong ca mô phỏng. Chỉ trong ca mới, dùng quan sát P07 ngay trong trang sau khi cảnh sẵn sàng và đọc các điều kiện sau nhả cùng lượt. D chạy lại cả ba ca trên production không quay phim.
- P13 fishing `run-kecOaW` dừng kiểm tĩnh do link tới bằng chứng chưa tạo. Sau sửa đường dẫn, `run-UuTHsr` xác nhận trên Chromium việc chọn cần, xin khóa ở Idle, giữ để Charging, Esc về Idle, vào lại, giữ và nhả để Casting rồi hủy phải. Playwright hoàn tất 167,21 s. Lượt review exit 2, UNVERIFIED. D vẫn cần máy thật. Không cộng vào PASS.

## Hồi quy và phần phải kiểm tay

| Nhóm | Đã có | Còn mở trước phát hành |
|---|---|---|
| P01, PA-03a, P09, P12 | Unit movement, input, target, camera và các đoạn đi chéo, đổi hướng, ngắt giữ ở trên | Tái hiện PA-01, kiểm dừng, chạy, nhảy, đổi slot, aimId và cự ly ray khi vừa đi vừa quay. So lệnh với quét theo hàng và E. |
| U03–07, I01, QA-03 | UI-01 Pause trên desktop và touch, trang chủ compact, UI-02, SAVE-01–05 và khôi phục dữ liệu farm lỗi đạt trong phạm vi D | Kiểm ẩn HUD, Tab, Journal, thời tiết, save, xác nhận, đổi bind, giảm rung, lặp mở đóng, quay về menu và mọi viewport trượt. |
| Farm, WORLD-02/03 | Unit farm, gardening, fixtures, cooking và decor | Cuốc, chọn hạt, gieo, tưới đơn và liên tục, thu hoạch và reload, kiểm cây, nhổ và xác nhận. Kiểm H01, H06, cửa, giường, bếp, lò, xoay, đặt và hủy đồ. Ngắt giữa chừng và so dữ liệu trước/sau. |
| FISH-01–05 | Unit fishing, ca FISH-05 túi đầy giữ thưởng, SAVE-01 giữ cá một lần, clip C | P08, cá cắn, giật, kéo, nhả, hủy, mở panel khi được phép, nhận và thả cá, pending, kiểm lại không nhân thưởng hoặc cast khi nhả sau ngắt. |
| H17 | Ba ca loading đạt, gồm phục hồi, mất context, P07, reload và chạm lặp | Kiểm ngủ, thức dậy nhiều lần khi đã chọn Mouse Look, không tự xin quyền. |
| Mobile V3.3 và máy lai | Menu compact, UI-01, H17 touch và mô phỏng đổi nguồn. Giữ nguyên bố cục HUD và nhạy vuốt. | Cả hai UI-04, xoay máy, đảo tay, ba ngón đi + vuốt + dùng, chuột → chạm → chuột trên laptop lai, sự kiện tương thích sau touch. |

## E · Phase 11 hoặc trước phát hành

Delta tài liệu T0/P0 `run-QyLNPG` xác nhận đầu vào khớp và kiểm tĩnh đạt trong 2,34 s. Exit 2, UNVERIFIED vì checkpoint D còn mở. Trang [xem ảnh và video](review.html) đã tải được cả hai ảnh và ba video ở 1366 × 768 và 390 × 844. Không có cuộn ngang ở hai kích thước này.

98 ID cần máy thật gồm 87 ca hoãn, 8 FAIL và 3 ca startup cần đối chiếu dù đã đạt trên Cloud. Có 14 ID được ưu tiên. P1 porch cũng đang mở. Kiểm tra lại tất cả FAIL và các mục ưu tiên trước khi xét gate.

Trên Windows, dùng đúng bản mã trên, sao chép nguyên bản [hàng đợi](hardware-look101a.json) vào `test-results/hardware-look101a.json`. Chạy từ gốc repo, giữ tệp nguồn và mọi hàng đợi cũ.

```sh
npm run test:hardware -- --queue test-results/hardware-look101a.json --workers 1
```

Dùng Chromium GPU đã xác minh với Iris Xe cho P1. Ghi lại từng project, điều kiện và `remaining.json` nếu chưa đủ. QA và chủ dự án đối chiếu từng FAIL trước khi xét lại. Kiểm thủ công Chrome và Edge riêng, chuột thường và polling cao, đổi focus/tab, fullscreen, từ chối quyền thật, phím Esc do OS xử lý, touch trên iOS và Android, máy lai. Đo cả hai chế độ theo [giao thức hiệu năng](performance.md). Dừng nếu có mất dữ liệu, sai đích, sai thưởng hoặc lệnh lặp. Giữ nguyên các nghĩa vụ [D135](../10.1/mobile-v33/final/README.md) và Phase 11. Không mở 10.2.
