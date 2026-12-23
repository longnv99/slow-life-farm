# Mobile V3.3 A · Phase 10

> Cập nhật sau nghiệm thu · Chủ dự án đã duyệt và merge [PR #25](https://github.com/longnv99/slow-life-farm/pull/25) tại `07e4f9b`. Các nhận xét về Draft bên dưới ghi lại thời điểm kiểm trước merge. Kết quả và hàng đợi gốc được giữ nguyên.

**PR #25 · Vòng cuối** · [Ảnh mobile](final/review.html) · [QA và hàng đợi](final/README.md) · [PB-02 và P08 trên main](final/comparison.md).

**Sau fe7f962** · [Căn nút đóng và chữ trong thẻ luống](plot/review.html) · [QA và hàng đợi mới](plot/README.md).

**Cập nhật sau 229f127** · [Xem nút mới trước và sau](actions/review.html) · [QA và hàng đợi hiện tại](actions/README.md). Phần dưới giữ bằng chứng của lượt gốc.

[Đối chiếu 13 màn](review.html) · [Hình do chủ dự án cung cấp](target/) · [Ảnh game](runtime/) · [Trước sửa](before/) · [Kiểm tra thêm](checks/) · [Biểu tượng](icons.json)

Ngày 22/12/2026. Base `a4fa9a367133cfa17d689bfe52744c2a74cc7c47` trên main sau #24. Phạm vi D135 chỉ là bản sửa giao diện. Không thay đổi logic game, lưu, renderer, thời gian hay dữ liệu thời tiết. Giữ mốc dừng D134.

## Cách đọc ảnh

Các ảnh “Runtime” là ảnh Playwright chụp từ game Vite production, Chromium 156.0.8078.79, Playwright 1.66.0 trên Linux, WebGL2 ANGLE SwiftShader. Bật cảm ứng và viewport CSS cho mobile. Desktop dùng chuột. Không có WebKit trong bộ browser của máy. Mẫu gốc 2× được giữ nguyên, chỉ dùng trong gallery. Đối chiếu bố cục, hình và độ che phủ, bỏ qua thời điểm, cảnh 3D và dữ liệu trong phiên. Các bản WebP của game được mã hóa từ PNG ở nguyên kích thước.

- Trước sửa và sau sửa dùng V2 Low với hoạt cảnh thức giấc tắt trong cài đặt. Bản lưu thử world v6 có hai luống dâu và hai loài cá trong nhật ký. Menu chính khi chưa có save được kiểm riêng. Không nhập mẫu vào game. Phần chơi dùng scene thật, theo dõi viewMatrix để đi đến luống và bến bằng đầu vào người chơi. Screen 01 mở kính lúp, trở lại, đóng và mở lại. 02 chọn vật tư A. Các thao tác câu dùng phím, chuột và chạm tùy lượt.
- Các màn pause, túi, nhật ký, cài đặt, lưu, xác nhận và thời tiết qua điều hướng trong game. Quay lại đi đúng bảng cha. Không cấp hoặc xin quyền vị trí để chụp ảnh. Số liệu thời tiết phụ thuộc nguồn tại lúc chụp. Không xác nhận API trực tiếp. Bài túi đầy dùng cá hồi chờ nhận từ save, 1.980 xà lách, 24/24 ô và 12.345.678 xu. Cất bớt hạt, kiểm tra phản hồi. Chồng cùng loại vẫn gộp theo loại trên UI.
- Đo hình chữ nhật bằng getBoundingClientRect, kiểm clientHeight và scrollHeight, điểm bấm và giao giữa các vùng nhận chạm, so sánh tọa độ chín nút sau từng lượt chạm. Khi cuộn, chỉ xét phần nằm trong vùng hiển thị. Ngưỡng 44 × 44 CSS px theo UI-01. Ảnh 01 rộng 156 và cao 90 px kể cả viền. Thanh dưới 272, thanh hạt 404, tiện ích 182 và 138 px vì giữ bước 44. Nhãn hạt vẫn đọc được bằng tên truy cập. Không hiện phương án B.
- Ảnh trước sửa phản ánh lỗi logo bị ẩn tại chiều cao thấp, lưới 3 × 3, footer Pause và phần chi tiết Túi đồ. Khác biệt có save và không có save cần đọc riêng khi so sánh. Các số 03 trong bộ mẫu vốn bị bỏ qua.

## Thay đổi kỹ thuật

- Chỉ kích hoạt bộ token gọn khi con trỏ chính là cảm ứng hoặc cửa sổ hẹp hay thấp. Dùng dvh và VisualViewport theo sự kiện, chừa safe area bốn phía. Giữ pinch zoom. ResizeObserver chỉ theo dõi dải vật tư khi mở. Không đo DOM trong vòng game. Không thêm thư viện, render loop, bộ lọc toàn màn hình hay thay renderer.
- Tách margin 16 px của nút trong thẻ khỏi trạng thái chọn vật tư. Dành trước cột cho hàng tiện ích, ẩn hành động không khả dụng. Tách thẻ câu, giờ, xu, địa điểm và phản hồi. Giữ pointer capture, hủy, đảo tay, nhãn và trạng thái. Chi tiết luống chỉ hiện một lần, kiểm tra mục tiêu trước khi nhổ. Thẻ chi tiết có thể tự cuộn.
- Dùng Grid với phần giữa co được và cuộn riêng, giữ track đầu và cuối của bảng. Cùng hệ thống cho mua bán, mở rộng, trang trí, bếp, chăm vật nuôi, lưu và xác nhận. Phần kiểm trực quan và phần chỉ rà mã được phân biệt bên dưới.

## Đo responsive

[41 trạng thái đã đo](geometry.json) gồm `screen` theo CSS px, `box` và từng target dạng x, y, rộng, cao. `bars` bổ sung clientHeight và scrollHeight. `scroll` đo tràn ngoài trang. `overflow` ghi cả tràn chủ ý, gồm tên hạt chỉ dành cho trình đọc, viền trang trí, hoa góc menu và dải vật tư khi hẹp. `small` và `clash` đều rỗng trên các mẫu đo. Không suy rộng sang mọi trạng thái game.

| CSS px | Kiểm trên Chromium | Quan sát |
|---|---|---|
| 926 × 345 | 13 màn, lưu, xác nhận, kho trống, đổi nhóm, ẩn và mở HUD | Pause 359 × 241, lưới vật tư và túi ổn định. Lưới túi nhìn đủ 24 ô, hai cá hiện đủ. Không tràn trang. |
| 844 × 320 | Thu chiều cao, Pause, túi, Điều khiển, dải hạt | Cả chín nút một hàng, hai cột điều khiển. |
| 667 × 285 | Túi, Pause, Nhật ký, thời tiết, Creative, hạt, Điều khiển | Sau khi sửa, túi và nhật ký 649 × 270, trọn 8 × 3 ô và hai thẻ, đầu và chân tách biệt. |
| 844 × 390, 932 × 430 | Pause và túi | Sáu mục, 24 ô, Trang bị và chuyển đồ trong khung. |
| 390 × 844 | Đổi ngang sang dọc trong game, hạt, túi, sổ, thời tiết, Điều khiển | Tabs xuống hàng, dải hạt cuộn ngang thêm 32 px. Không cuộn trang. |
| 430 × 932 | Pause và túi | Hình dọc, chi tiết bên dưới và hành động tách riêng. |
| 1024 × 768 | Touch, Pause và túi, xoay lại ngang điện thoại | Giữ bảng compact 744 × 294 và HUD phục hồi. |
| 1366 × 768, 1920 × 1080 | Desktop, Pause và túi | Không bật data-compact. Pause 496 × 538, túi 902 × 532. Không tràn ngang trang hay tràn dọc dialog. |

- Mô phỏng bằng ghi đè các biến khoảng an toàn trái/phải 54, trên 8, dưới 21 px. Sửa phép cộng lặp phần đệm dưới để toàn bộ Trang bị trong khung. Xác minh lại túi 744 × 294 tại (91,20). Mở Tiện ích không đổi vị trí bốn ô đầu, HUD ẩn chỉ còn Hiện giao diện. Thanh đổi chiều cao trong Chromium không chứng nhận được toolbar Safari thật.
- Lưu và khôi phục hiển thị cả nút tạo nông trại, cảnh báo rời game vẫn cần xác nhận. Lần đầu có 31 px cuộn trong phần lưu, 10 px ở danh sách cá màn thấp, 2 px ở Creative và 7 px ở chi tiết túi khi mô phỏng safe area. Đo lại trên bản sửa đều hết. Màn hình dọc xếp lại thành một cột khi cần.

## Trải nghiệm và chi phí

- Câu ở bến qua Idle, Charging, Casting, Waiting, Bite, Reeling và Failed. Lượt đầu hủy bằng chạm. Lượt sau giữ tới đứt dây. Waiting và Bite 230 × 50, Reeling 230 × 89 ở ảnh chụp để đủ chỉ dẫn và thước lực. Nút chính ẩn lúc chờ, khi cá cắn chuyển sang máy câu. Ảnh nhận cá chạy từ pendingCatch và xử lý đầy túi, chưa xác nhận trọn lần quăng đến bắt thành công trực tiếp trên touch.
- Permissions-Policy tắt fullscreen cho lần kiểm không hỗ trợ. Hai nút còn lại nằm trong nền kính. CDP touchStart ở ba vùng joystick, chạy và tương tác sau đảo tay, touchMove rồi touchCancel. Đã thấy di chuyển, phản hồi tương tác và aria-pressed bật rồi tắt. Nhật ký sự kiện có pointercancel và lostpointercapture cho scene, run và action.
- Rà mã các nhánh điều kiện luống, hỗ trợ hạt giống, quầy mua/bán, mở rộng, bếp, đàn, trang trí và cảnh báo. Dùng chung quy tắc mới ở bảng và thẻ liên quan. Chưa kiểm hình độc lập mọi nhánh, mọi nhãn dài, mọi trạng thái sinh trưởng hay tất cả thiết lập bật/tắt trên thiết bị. Không kết luận PASS cho các trường hợp chưa chạy.

| Build Vite, kB gzip | main sau #24 | V3.3 | Chênh lệch |
|---|---:|---:|---:|
| CSS đầu vào | 16,05 | 22,85 | +6,80 |
| JS đầu vào | 141,08 | 142,47 | +1,39 |
| Lake | 371,94 | 371,94 | 0 |

13 icon WebP tổng 110.316 byte trước khi đóng gói, dùng lại glob ảnh hiện có. Không cộng vào cỡ tải mở game vì ảnh có thể được nhúng hoặc tải khi hiện. Cảnh báo Vite chunk Lake trên 500 kB đã có ở main. Dung lượng không xác nhận tốc độ khởi động, độ trễ chạm hay FPS. Đo P1 và đối chiếu trên phần cứng.

## Kiểm thử theo D108

- Session `mv33a`, một worker. Bước C có hai lần bị khóa preview trước khi chạy ca. Đã dừng preview riêng, kiểm tra cổng trống và chuyển khóa của PID 6063 ở trạng thái Z theo CLOUD_DEVELOPMENT. Dùng hàm thu hồi tiến trình con từ tài liệu này.
- Lượt C đầu có thực thi ghi nhận FAIL ở phép so Promise trong test mới và quá 15 s khi locator.tap chờ SwiftShader. Đã chờ đúng kết quả đo và gửi chạm qua Chromium tại tâm đã kiểm điểm nhận sự kiện. Không sửa hay hạ điều kiện của các test cũ. Lượt C đã sửa T1/P0 PASS 2/2 trong 323,59 s, gồm đổi chiều cao, xoay máy, kiểm từng nút vật tư, khôi phục HUD, túi và nhật ký trống. Sau đó sửa CSS riêng cho nhãn chạy và khoảng trống giữa cần điều khiển với bảng xem cây.
- Khi chạy lại nhãn địa điểm nằm từ x = 399,7 đến 526,3, tách khỏi đồng hồ và xu kết thúc ở 222,0 và thanh tiện ích bắt đầu tại 699,1. [Đo đa chạm và chi tiết](touch.txt) cho thấy nút Nhổ cây tách khỏi hai góc, xác nhận rồi chọn Giữ cây. Ở 667 × 285, chỉ phần thông tin cây cần cuộn 33 px.
- Bước D trên diff tích lũy dùng lệnh bên dưới. T2 Extended, P1 inventory, 0 ca browser dùng lại. Plan dự báo 873 s theo 23 ca D107 có số liệu và 1.458 s theo 79 ca PB-05A của toàn lựa chọn. Thực tế 1.650,57 s cho D, trong đó 29 ca browser chạy. Report C và D cộng 2.031,33 s, gồm cả lần thử không khởi động được server. Không dùng số lượt cộng dồn làm số ID.

```sh
npm run test:changed -- --session mv33a --base a4fa9a3 --task sub-phase --scope ui,inventory,fishing,environment --perf P1 --route inventory --workers 1
```

| Kiểm tra | Kết quả |
|---|---|
| Static, test:strategy, typecheck, lint, Vitest, production build | PASS, gồm 83/83 test chiến lược và 424/424 unit |
| [Chromium](browser.md) | 27 PASS, 2 FAIL, 44 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE. D kết thúc với mã 1. |
| Ca UI | Cả 5 ca UI đã chạy đều PASS. Gồm hai ca V3.3, focus, chuyển đồ mobile và desktop, tùy chọn chuyển động trước khi vào game. |
| Nhóm độc lập | PASS khởi động, phục hồi context, chạm lặp, FISH-05, từ chối vị trí, lưu và phục hồi, WebGL2 1366 × 768 và 667 × 375, fallback. |
| PB-02 thu hoạch bằng chuột và P08 chọn cần | FAIL sau 116,51 và 114,24 s. Cùng hết 12 s ở walk trong support.ts trước thao tác chính. [Đối chứng](control.json) cũng trượt, không có lỗi console. Không suy ra kết quả bước thu hoạch hay ném cần. |
| GPU, P1 | Chưa đo. [Hàng đợi 91 ca](hardware-mv33a.json) gồm 8 ca ưu tiên. 115 ID gồm 29 ca đã thực thi và 86 ca chưa chạy. Hàng đợi có cả 5 mẫu Cloud phải đối chiếu lại. |

## Bàn giao

**Development Acceptance · PARTIAL.** Đã triển khai trong phạm vi D135 và đối chiếu 13 mẫu. Có thể review dưới dạng Draft. Chưa đề nghị merge khi chưa kiểm các ca ưu tiên. Chưa xác nhận hồi quy tương tác trên phần cứng. Dừng tại đây theo yêu cầu của chủ dự án.

**Release Acceptance · PARTIAL.** Chưa đủ điều kiện phát hành. Giữ các vấn đề lịch sử D134. Các bước dưới đây UNVERIFIED đến khi chạy trên máy thật, ưu tiên 8 ca trước phần phụ thuộc và hoàn tất trước phát hành tại Phase 11.

1. Trên Windows Iris Xe cùng source, sao chép hàng đợi của bản này vào test-results. Trường head là HEAD lúc chạy trên diff chưa commit. Giữ nguyên source và checksum. Bắt đầu bằng hàng đợi này, rà log 8 ca ưu tiên PB-02, P08, thu hoạch một lần, PB-04 và LIFE-01, sau đó kiểm đủ các ca còn thiếu, P1 Inventory 30 s và so sánh với main cùng điều kiện.
2. Trên Safari iPhone và Chrome Android, kiểm toolbar hiện/ẩn, notch và home indicator, bàn phím nhập số, vùng nhìn khi xoay, chữ 200%, VoiceOver/TalkBack, giảm chuyển động và độ trong suốt, hủy chạm, đổi bên joystick, đổi chế độ giữ/bật tắt, camera, fullscreen và focus khi quay lại.
3. Kiểm luống trống, đã xới, cây khô, chín, hết hạt, cạn phân, túi đầy, quầy/bếp/đàn/mở rộng. Chạy trọn câu thành công, giữ, thả, phục hồi sau khi thoát, mạng và quyền vị trí. Đo khởi động, khựng, nhiệt và bộ nhớ trên thiết bị mục tiêu. Giữ các gate cũ của repo.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.1/mobile-v33/hardware-mv33a.json test-results/hardware-mv33a.json
npm run test:hardware -- --queue test-results/hardware-mv33a.json --workers 1
```
