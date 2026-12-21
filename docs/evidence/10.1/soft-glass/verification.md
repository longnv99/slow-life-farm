# 10.1 · Kiểm chứng vòng 2

[Phòng duyệt](review.html) · [Đối chiếu hình](README.md) · [Danh mục thành phần](system.md) · [Giao việc D131](../../../DECISIONS.md#d131)

**Development Acceptance** · Chủ dự án đã phê duyệt hướng mỹ thuật. Bản tương tác độc lập chờ duyệt độ giống. Thực hiện trên nhánh `phase/10.1-cozy-design-concepts` từ `3b1f19768516672d557db6c6cf112c90efa0121e`, checkout sạch và trùng remote lúc bắt đầu. [PR #22](https://github.com/longnv99/slow-life-farm/pull/22) mở, Draft, base `phase/10.0-ui-ux-audit` tại `0ab52eb7763c126e5c59580754b8d80390b72c4b` của #21. Runtime giữ nguyên.

**Release Acceptance** · **UI-01 PARTIAL**, [UI-00 PARTIAL](../../10.0/acceptance.md). Các kết quả dưới đây chỉ cho prototype. Giữ nguyên FAIL và hàng đợi D126/D128. Không suy ra PASS gameplay, trợ năng toàn hệ thống hoặc phần cứng.

## Điều chỉnh góc nhìn · D132

Phiên `ui101lake`, từ `2922e83` trên cùng Draft #22. Đổi hai ảnh 01 và 04, thêm hai ảnh dọc, giữ ảnh và đường mở góc cũ. Tái dùng dist High chưa đổi game. So các vị trí trong cảnh thực, chọn khung lệch trái từ hồ để thấy cầu và mặt tiền bên phải bảng kính. Thử trên sáu cỡ của UI-01.

- `CASES=menu,menu-broken,menu-none,menu-pending,pause,hud,hud-seeds node measurements/layout.mjs /tmp/lake.json`. 84 tổ hợp, 3 cảnh báo icon cabin vượt nút Tiếp tục khi chưa có save trên desktop. Thu riêng icon ở nút khóa, kiểm lại `CASES=menu-none,hud,hud-seeds`, 36/36 qua, đích nhỏ nhất 44×44 px. Giữ các kết quả vòng trước ở dưới.
- `CASES=menu,pause node measurements/contrast.mjs /tmp/lake-contrast.json` trên ngày, đêm, mưa. Cập nhật phần tương ứng trong JSON. Mẫu chữ lớn thấp nhất 5,371:1. Đã kiểm HUD → Tạm dừng giữ vườn, trở về menu, Cài đặt quay lại cùng góc, ba thời tiết và chọn lại góc cũ trên Chromium 1366×768 cùng HTML offline dọc 390×844. Không có request ngoài ở lượt offline.
- CSS 43.159 / 11.222 B, JS 31.325 / 13.191 B, HTML 2.447 / 1.147 B gốc / gzip. Sáu ảnh nền bổ sung 1.445.274 B, bản tự chứa 7.709.068 B. Trang nguồn chỉ dùng một ảnh theo cảnh và hướng. Giữ nguyên chi phí blur theo cấu hình, không thêm lớp. Phép đo thời gian mở túi bên dưới thuộc bản 2922e83, chưa đo GPU hay điện thoại thật.
- Dựng lại ảnh bằng `node docs/evidence/10.1/soft-glass/measurements/landing.mjs C` từ gốc với dist hiện hành. Đổi các ảnh `test-results/lakeview/landing*.png` thành WebP 86 trong assets. Chụp riêng bằng `node measurements/shots.mjs screenshots 0 14` và `node measurements/shots.mjs /tmp 3 14 --touch` trong thư mục bản duyệt. Dùng WebP 94 cho ảnh dọc.

## Ghi nhận UI-01 · Mốc 2922e83

|Hạng mục|Bằng chứng|Kết luận cục bộ|
|---|---|---|
|Chữ và bố cục|[Đo rect](measurements/layout.mjs) · [JSON](measurements/layout.json) · [Glyph](measurements/fonts.py)|Chromium 156.0.8078.79 Linux, DPR 1. 16 màn hoặc trạng thái × 6 cỡ × 2 mức chữ, 192 phép kiểm qua. Sau căn số và thêm vuốt, kiểm lại đúng 72 tổ hợp chịu tác động. Không có lỗi console trong các lượt cuối. Cỡ nhỏ nhất 44×44 CSS px. Dùng nhãn dài thử reflow. Đo khi chưa thu nhỏ khung.|
|Font|Cmap bằng fc-query, đo chữ số trong DOM|324 mã duy nhất mỗi độ đậm sau gộp Latin và Vietnamese. Không thiếu U+1EA0–1EF9 hoặc câu thử. Ở 50 px độ rộng số 1 / 4 ban đầu là 21,56 / 36 px với 700. Sau sửa, cả bốn chữ số ở số dư tại 1280×720 đều rộng 21,484 CSS px.|
|Hành trình|[Script](measurements/flows.mjs) · [Kết quả](measurements/flows.json)|Đi qua màn, ngăn xếp, trả focus, phím Tab/I/E/X/Esc/H/1–6, chuột, chạm mô phỏng, chuyển hai chiều, chống gọi lặp, thử lại, ngăn thay bản lưu, cá đầy túi, hai vị trí đích, thiết lập chuyển động và thư viện. Thử iframe 390×844, F2, nền đặc và HTML tự chứa. Kiểm bổ sung giữ focus nút tăng sau Enter và đường A/B/C → vòng 2.|
|Chuyển động|[Phát hiện gốc](../../10.0/motion.md) · [Đặc tả](../../../../phases/10.2-shell.md#motion)|Thử mặc định mới, demo như ảnh, OS giảm, Bật, Tắt, camera riêng, lửa, H17 bật/tắt, hạn chế tạm thời và trả lựa chọn. Kiểm giá trị áp dụng trong bộ nhớ. UNVERIFIED khi đi, đáp, câu hoặc xem H17 thật.|
|Hình ảnh|[Sáu cặp và ba ảnh mobile](README.md)|Xem hai lượt, sửa icon tạm dừng, vật liệu, kích thước, chồng lấn, số lượng và crop. Chưa có duyệt bản kết quả từ chủ dự án.|
|Offline|[Đóng gói](measurements/offline.mjs)|Bản đầu 5.779.770 B gồm nền, mã, font và giấy phép. Chromium `setContent` trong context offline, đã thao tác và đổi cỡ. Không có yêu cầu ngoài. Chưa xác nhận mở `file://` trực tiếp trên máy đích.|

**Quá trình sửa** · Lượt đầu 48 tổ hợp có cảnh báo, gồm vươn ra ngoài hàng của cabin, bảng cá vượt màn, icon đóng và bảng thao tác ở 200%. Lượt tiếp 33, trong đó trang trí góc túi tác động cả icon ba lô vì trùng class. Giới hạn bằng selector cho panel, bố trí lại vùng cuộn và vị trí ảnh nhô. Lượt sau hết cảnh báo. Giữ ngưỡng và kiểm vùng chạm. Các lượt đầu của công cụ có lỗi ghép script và đường dẫn PNG nội bộ, đã sửa trước khi đo. Chỉ đo lại nhóm liên quan khi thay chữ số. Chữ lớn do trang tự phóng, không mô phỏng trọn zoom trình duyệt. Ô cuộn có thể cần cuộn để tới điều khiển.

## Tương phản trên nền ảnh thật

[Script](measurements/contrast.mjs) và [JSON](measurements/contrast.json). Tại 1366×768, sáu màn × ba nền. Mỗi cảnh chụp một lần bình thường và một lần giấu nét chữ cùng bóng chữ. Trong vùng văn bản, lấy điểm lõi lệch tối đa 18 mức mỗi kênh so với màu CSS và khác nền ít nhất 24 mức ở một kênh. So màu chữ với pixel nền tương ứng theo độ chói sRGB. Lấy mức thấp nhất, ngưỡng chữ đậm từ 18,667 px hoặc thường từ 24 px là 3:1, còn lại 4,5:1. Kiểm mẫu núm và rãnh, thanh tạm dừng và nền, hai vành focus bằng pixel.

|Cảnh|Chữ thường|Chữ lớn|Điều khiển|Focus|
|---|---:|---:|---:|---:|
|Ngày|7,186|5,122|4,535|12,677|
|Đêm|5,676|5,122|4,535|12,231|
|Mưa|6,424|5,122|4,535|12,659|

Lỗi ban đầu **2,216:1** ở số 1 chồng hình vật phẩm trên cả ba nền. Bổ sung quầng kem hoặc nền xanh trên ô chọn, đo lại và kiểm riêng các màn có chữ số sau khi ổn định độ rộng. Không bao gồm logo, tùy chọn trong menu native, mọi trạng thái hover/disabled, chi tiết mọi icon hoặc nền động. Không tính việc lấy mẫu là chứng nhận WCAG.

## HUD và điểm tì

Cùng cách lấy hợp các hình chữ nhật theo bước 4 CSS px từ tọa độ (2,2) của [10.0](../../10.0/mobile-audit.md) và [vòng 1](../concepts/accessibility.md). Tính cả khoảng trống bên trong cụm. Bỏ tâm, bóng, lớp quay nhìn và nút phòng duyệt. Mỗi cặp là % thường / chọn vật tư ở 100%. Các phiên bản khác nhau về lệnh và cảnh.

|Khung|10.0|Vòng 1 A|Cozy Soft Glass|
|---|---:|---:|---:|
|1920×1080|2,86 / 6,53|2,41 / 4,44|12,13 / 15,15|
|1366×768|5,86 / 12,79|4,85 / 8,78|12,14 / 15,08|
|1024×768|7,88 / 17,59|6,47 / 11,70|9,23 / 12,02|
|844×390|18,32 / 32,16|13,83 / 17,88|16,07 / 19,79|
|667×375|25,57 / 37,53|18,54 / 23,61|21,05 / 25,95|
|390×844|17,73 / 33,51|13,86 / 26,05|15,62 / 16,64|

Tâm 44×44 không có mẫu bị che. Tại 667 còn 20,98 / 25,88 khi dùng CDP cho inset trái và phải 44, đáy 21. Giữ vị trí điểm tì và thanh nhanh khi mở vật tư. **Vượt mục tiêu đề xuất** 8% desktop và 20% ở 667 khi đóng bảng. Dải vật tư mobile dưới 30%. Giữ cỡ minh họa và tỷ lệ đã duyệt, không đổi AC. Cần chủ dự án xem đánh đổi này. Chưa đo cánh tay, quỹ đạo phao, joystick thật hoặc ba ngón.

## Tải và chi phí vẽ · Mốc 2922e83

[Trace và cân tệp](measurements/perf.mjs) · [Số thô](measurements/performance.json) · [Đối chiếu vòng 1](../concepts/performance.md). Byte gốc / gzip từng tệp. Cột mã tính cả phòng duyệt vòng 2. Vòng 1 A đo lõi riêng. Không coi đây là phép đo tăng bundle sản phẩm.

|Mẫu|CSS|JS|HTML|Font WOFF2|Icon đồ vật|
|---|---:|---:|---:|---:|---:|
|Vòng 1 A|17.860 / 5.672|34.270 / 13.729|4.313 / 1.519|52.224|SVG trong mã|
|Vòng 2|41.034 / 10.760|31.247 / 13.174|2.375 / 1.122|114.192|1.476.170 WebP|

Mã nén và font 139.248 B. Cộng ba atlas thành 1.615.418 B. Sáu nền riêng 2.277.522 B. Bản nguồn chọn một nền theo tình huống. Bản offline chứa toàn bộ, có phụ phí base64. Atlas chiếm phần lớn tải UI. Dự kiến khoảng 18 MiB nếu giải mã cùng lúc cả ba RGBA 1254², chưa đo bộ nhớ GPU.

Chromium headless 1366×768, một trình duyệt. Dùng CDP đo ba lần mở và ba lần đóng túi từ HUD. Cùng CSS, thay chế độ kính. DOM và rAF là trung vị ms mở / đóng. Layout và Paint là tổng sự kiện X của sáu chuyển tiếp, có thể lồng nhau. rAF là lúc callback kế tiếp, chưa đo thời điểm pixel tới màn hình.

|Chế độ|DOM|rAF|Layout|Paint|10 lần đổi lượng, DOM|
|---|---:|---:|---:|---:|---:|
|Kem đặc|16,4 / 6,8|22,5 / 22,6|69,838|47,831|1,0|
|Kính|15,3 / 19,7|34,5 / 27,9|65,658|49,389|6,5|

Ở mẫu cuối Paint tăng 1,558 ms khi bật kính. Lần mở đầu rAF 92,9 / 63,8 ms và đóng đầu 258,6 / **319,6 ms** theo thứ tự đặc / kính. Trước tối ưu cập nhật lượng, trung vị mở khi có kính là 55,4 ms và tổng Paint 46,384 ms. Máy Cloud dao động mạnh. Không quy mọi chênh lệch cho blur hay suy ra tốc độ GPU. Có rủi ro khựng khi chuyển màn lần đầu. Cần đo lại tại tích hợp, gồm raster, compositing, thời gian giải mã ảnh và tương tác đầu trên thiết bị.

HUD 132 phần tử, túi 190. Hover, nhấn rồi nhả ngoài nút không thay cây con. Đổi lượng trong cùng điều kiện chỗ trống giữ panel, lưới và output ở cả hai chế độ. Đổi màn tạo lại phần UI đang xem. Không có WebGL riêng cho icon hoặc vòng JS vẽ liên tục. Không blur cả cảnh. Fallback nền đặc luôn có trong bảng duyệt.

## D108 và cách tái lập

Phiên `ui101glass`. Diff hồ sơ và giao diện mẫu ngoài build, không thay module game. Plan A từ HEAD sạch T0/P0, một worker, không có test browser của game cần chạy hay dùng lại. Dùng build thật để chụp cảnh. Production build hoàn tất, có cảnh báo chunk Lake 1.239,94 kB. Các phép đo độc lập bên trên là chẩn đoán C cho UI-01. Không chạy full, P1–3 hay queue cũ.

Từ gốc bản sao với dependencies của repo, Playwright Chromium và cache môi trường sẵn có. Giữ máy chủ localhost như [hướng dẫn](README.md). Chạy tuần tự. Script ghi lại số đo vào bản sao.

```sh
npm run test:plan -- --session ui101glass --base 3b1f197 --workers 1
# Chỉ khi cần chụp lại nền
npm run build
node docs/evidence/10.1/soft-glass/measurements/scenes.mjs C
cd docs/evidence/10.1/soft-glass
python measurements/fonts.py
node measurements/offline.mjs /tmp/Slow-Life-10.1-Cozy-Soft-Glass.html
node measurements/layout.mjs
node measurements/contrast.mjs
node measurements/perf.mjs
node measurements/flows.mjs /tmp/Slow-Life-10.1-Cozy-Soft-Glass.html
node measurements/shots.mjs screenshots 0
node measurements/shots.mjs /tmp 23 235 --touch
cd ../../../..
npm run test:plan -- --session ui101glass --base 3b1f197 --workers 1
npm run test:changed -- --session ui101glass --base 3b1f197 --workers 1
npm run test:report -- --session ui101glass
```

**Chưa xác minh** · Thiết bị Iris Xe, Android và iOS, tầm ngón thật, notch, bàn phím ảo, zoom, VoiceOver, TalkBack, playtest, nhiều tab, save/revision, H17, shader, hiệu năng trong game và stress/soak. Giữ phần thiết bị ở Phase 11 hoặc trước phát hành. Dừng sau 10.1 vòng 2.

### Biên bản D và E

Bước D ngày 21/12/2026 trên 55 tệp, base tích lũy 3b1f197. `test:plan` chọn T0/P0, static/unit, không probe renderer, không phân bổ project, không có nguồn tái dùng, forecast null. `test:changed` PASS static trong 284 ms, run-CJHDOs. `test:report` exit 0. Không sinh nghĩa vụ phần cứng mới. Đã rà đường dẫn cục bộ của báo cáo, đặc tả, token và các ảnh, kiểm `git diff --cached --check`. Bước E chỉ thêm biên bản vào hồ sơ này. Kết quả static tách biệt khỏi các phép kiểm HTML độc lập.
