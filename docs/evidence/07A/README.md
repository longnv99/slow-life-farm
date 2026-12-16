# 07A · Home Interaction & Daily Activities

Ngày 16/12/2026. [D79](../../DECISIONS.md) mở có điều kiện trên main sạch tại `6d02ffd0d88409a8b34994c146477250e0912eda`. Mốc toàn 07 giữ nguyên. 06A, 06B và 07A PARTIAL. LIFE-05 và H01–08 trong phạm vi 07A. Giữ world v5, không làm 07B–07D.

**Bản cuối** — [T2 Extended](t2-final.txt) và [P2 mở cửa](cabin-final.json) trên Lake-BArGf-QB. Xem phân tích lần rót đầu ở cuối trang. Ảnh và clip trong bảng thuộc bản ngay trước khi chuẩn bị sớm chương trình vẽ.

## Kiểm tra từ build

Tới bàn trà trong nhà cạnh lò hoặc ở hiên, nhắm mặt bàn, dùng E hoặc chạm Tương tác, rồi chọn nút hoặc phím của ô 1/2. Nhấn lại để dừng khi đang pha. X, đổi dụng cụ, rời mục tiêu và pause ngắt thao tác. Đèn có nút trả về tự động sau khi chỉnh bằng tay. Công tắc hiên lần lượt chuyển Tắt, Bật và Tự động. Đồng hồ farm vẫn chạy theo luật hiện có khi sinh hoạt.

## Chẩn đoán

- PowerShell chuyển sai cờ khi gọi npm.ps1, dùng npm.cmd. Mốc P2 lấy trên HEAD sạch. Ba process đo đều exit 0, PowerShell báo 1 khi chuyển stderr qua Tee-Object, đã kiểm tệp đo và bản ghi baseline. Playwright không nhận cờ --video, chuyển sang cấu hình video riêng cho lượt ghi clip.
- Lake-CkXNPk2u, 0/2 ca mới. Bàn có prompt nhưng chưa nối lệnh dùng đối tượng table. Lake-ChxlLB3h, 1/2 ca, touch qua, desktop mất lệnh ngay sau pause do HUD hiện đích trước khi input có ID. Xóa đích khi ngắt pha, chọn lại bằng picker. Một unit đứng chồng vùng cấm sát bàn, chỉnh điểm đứng trên nền trống, giữ kiểm âm. Lake-Bx6hmId7 qua 31/31 unit fixtures và 2/2 ca mới.
- Lake-BO4S8SCH qua 4/4 ca 07A, gồm kiểm cửa kho và đèn. Xem ảnh nhận thấy quai lọt vào lòng tách. Đổi sang nửa vòng nối thành tách. Không đổi timeout hoặc bỏ assertion.

## Kết quả chức năng trên Lake-C_y3ra6E, kiểm lại trên Lake-BArGf-QB

| ID | Đã kiểm | Bằng chứng |
|---|---|---|
| H01–03 | PASS trong ca đã chọn. Mở cửa từ hiên, qua một cánh kho, chặn quét, đảo chiều ray, cửa sổ thay đổi độ lọt gió, ngăn kéo đồng bộ proxy. | [Cửa kho](desktop/store.png), [cửa nhà](touch/swing.png), [cửa sổ](touch/window.png), [ngăn kéo](touch/drawer.png) |
| H04 | PASS bật, tắt, trả về Auto ở hiên. Ba đèn qua unit khi đổi yêu cầu môi trường. Auto với hoàng hôn thật chưa kiểm, thuộc 08. | [Công tắc](touch/switch.png), [kiểm mode](../../../tests/unit/fixtures.test.ts) |
| H05–06 | PASS hạ mắt, rời, ngắt, có lối ra dự phòng. Hai ghế xa kiểm bằng unit. | [Bên lò](desktop/fireside.png), [hiên](touch/seat.png), [giường](touch/bed.png) |
| H07 | PASS chọn đồ uống, tạm dừng lúc rót, chọn lại và trả tách. Unit kiểm cả hai đồ uống, bốn lần phát âm, hủy khi quay đi, đổi dụng cụ, mất quyền hoặc ngắt. | [Chọn](touch/choice.png), [rót](desktop/pour.png), [khuấy](desktop/stir.png), [nhấp](touch/sip.png), [đặt xuống](desktop/returned.png) |
| H08 | PASS bật/tắt, kiểm mức âm về 0 ngoài phòng. Dùng lại một nguồn âm gió PB-06, không tạo vòng phát theo lần bật. | [Lò sáng](desktop/lit.png), [mạch âm](../../../src/audio/footsteps.ts) |
| LIFE-05 | PASS phạm vi tự động 07A. Không trừ đồ, không có yêu cầu ăn, nợ, phạt hay lệnh tua giờ. Giữ hồi quy clock 4×, LIFE-01/02, SAVE-01–05, FISH-05 và G02/G05/G06. | [Nhật ký T2](t2.txt), [hành trình](../../../tests/browser/fixtures.spec.ts) |

[Clip desktop 1366×768](desktop/video.webm) và [cảm ứng giả lập 844×390](touch/video.webm) quay riêng bằng Playwright, không có track âm. Đã xem ảnh, chuyển gợi ý khỏi tách và kiểm lại lòng tách. Ở tầm xa tay có thể che một phần ấm. Chưa playtest bằng người, chưa nghe trên thiết bị, chưa xác minh rung, Android/iOS thật, đầy đủ trợ năng, stress hoặc soak. H07A-01 còn mở. Chưa nghiệm thu 06A, 06B hoặc toàn 07.

## Lệnh, thời gian và điều kiện

- Trước sửa, `npm.cmd run test:plan -- --baseline --perf P2 --route cabin --conditions home07a-chromium` và `test:changed` cùng cờ. T0, build dùng lại PASS run-1DMVRD, P2 mới run-YrGNFo hết 223,17 s. [Dữ liệu gốc](cabin-before.json).
- Sau sửa, `npm.cmd run test:plan -- --task sub-phase --scope world,hands,camera,audio,ui,shell --base 6d02ffd --perf P2 --route cabin --conditions home07a-chromium`. T2 Extended và P2. Ước lượng PB-05A 1.458 s cho 79 tên cũ một worker. `npm.cmd run test:changed` cùng cờ thêm `--list` thu 86 ca trong 16 file. Plan và list không tính PASS.
- Bỏ `--list`, [run-XCkRWP](t2.txt) exit 0 sau 1.333,77 s, gồm P2. Kiểm tĩnh, 32 selector, typecheck, lint, 326 unit trong 20 file và build mới đều PASS. Vite còn cảnh báo chunk trên 500 kB, Lake 1.069,64 kB minify, 303,60 kB gzip. Chromium mới 79/79 với 2 worker (737,8 s), 7/7 độc quyền (354,4 s), 0 tái dùng. Các lệnh chẩn đoán dùng `npm.cmd test -- tests/unit/fixtures.test.ts`, `npm.cmd run build`, `node_modules/.bin/playwright.cmd test --project=chromium tests/browser/fixtures.spec.ts -g "07A" --reporter=list` với output riêng. Ghi clip lại 2/2 ca LIFE-05 trong 48,6 s.
- Windows, Intel Iris Xe 30.0.101.3111, ANGLE D3D11, màn báo 59 Hz, nguồn AC khi kiểm, không có số nhiệt. Chromium headless 160.0.8195.19, GPU bật, cờ [Playwright](../../../playwright.config.ts), 1366×768 DPR 1, cảnh mặc định, save mới, không live. Độc quyền từng lượt, chờ 3 s, lấy rAF và draw WebGL2 cả pass phụ, không quay trong phép đo. Thiếu CPU/GPU ms, VRAM, latency input và tải lạnh. Không kết luận preset High đạt 60 từ kết quả 59,88.
- [Góc phòng trước](before.png) và [sau](after.png). Để lặp lại, chép [route](room.ts.txt) và [config](config.ts.txt) thành room.ts và playwright.config.ts dưới test-results/room07. Từ mỗi thư mục con mới chạy Playwright test với `--config ../playwright.config.ts --reporter=list --output ./out`, đặt FARM_ROUTE=room, FARM_SAMPLE_MS=60000 và STAGE=before hoặc after. Dùng dist tương ứng, không build lại giữa ba lượt. Cùng đường đi, dừng x≈−1,96 z≈4,86 và ngắm về vị trí lò. Chỉ bản sau bật lò. Đây là chi phí cả góc nhà mới, chưa tách từng thành phần.

## P2 trung gian Lake-C_y3ra6E · 3 × 60 s cho mỗi ô so sánh

Trung vị ba lượt cho từng chỉ số, riêng khung dài nhất lấy max và số khung dài tính tổng ba lượt. Đọc cả bảng ở [mốc mở cửa](cabin-before.json), [bản sau](cabin-after.json) và [góc phòng](room.json). Sáu mẫu phòng qua validateSamples, mỗi lần gọi Playwright khoảng 1,3 phút gồm đi bộ. Cảnh cửa đo từ hiên mở vào nhà. Cảnh phòng nhìn từ trong nhà về lò, sau khi hành động bật đã hoàn tất.

| Cảnh | FPS trung bình / trung vị | p95 / p99 ms | Max ms | >50 / >100 ms | Draw đỉnh trung vị |
|---|---:|---:|---:|---:|---:|
| Hiên trước | 59,70 / 59,88 | 16,7 / 16,8 | 66,7 | 7 / 0 | 64 |
| Hiên sau | 59,75 / 59,88 | 16,7 / 16,8 | 66,7 | 6 / 0 | 75 |
| Phòng trước | 59,90 / 59,88 | 16,8 / 16,8 | 66,6 | 2 / 0 | 37 |
| Phòng sau | 60,00 / 59,88 | 16,8 / 16,8 | 16,8 | 0 / 0 | 51 |

Hiên cảnh báo draw tăng 17,19%, trung vị số khung >50 ms mỗi lượt 2 → 3. Đỉnh tuyệt đối 65 → 76. Phòng tăng draw 37,84% vượt ngưỡng điều tra, vẫn dưới trần thiết kế. [Đo riêng](draw.ts.txt) cùng đường đi, 10 lần chuyển lò, đếm trung vị khung sau 1,1 s, luôn 48 khi tắt, 51 khi bật. Ba draw chênh lệch khớp hai lớp lửa và quầng sáng. Phần còn lại đã có khi lò tắt, gồm mô hình lò, cần gạt và khay có các phần chuyển động riêng. Sai số góc dừng làm thay số vật thấy được. Đổi góc sang bàn, trước pha 41, ba lần rót đều 46, trả về 40/41/41. Không thấy số draw cộng dồn. Lượt riêng này hết 44,8 s, có một khung 149,9 ms trong nhóm đồ uống, tách khỏi các cửa sổ P2.

## Lần rót đầu và bản cuối Lake-BArGf-QB

- [Bật tắt lò và pha ba lượt](draw-log.txt) có một khung 149,9 ms. [Chạy mười lượt](repeat.ts.txt) với trình duyệt mới, [lượt đầu](repeat-log.txt) có khung 166,7 ms kết thúc khoảng 907 ms sau chọn món uống, đúng lúc bắt đầu hiện dòng rót, chất lỏng và hơi. Không lặp trong chín lần còn lại.
- [Đo riêng lệnh WebGL](probe.ts.txt) phát hiện hai lần liên kết và hai lần chờ getProgramInfoLog 11,5 và 111,8 ms gần thời điểm 751–765 ms sau chọn, khung 133,4 ms. Đã xếp biên dịch vật liệu trong lòng tách cho hai đầu ra cùng lúc chuẩn bị cảnh bằng KHR_parallel_shader_compile của 06B. Lặp probe không có liên kết mới hoặc lần chờ trên 5 ms ở nhóm hàm này. Probe dùng để chẩn đoán, không thay mẫu P2.
- [Mười lượt trên bản cuối](warm-log.txt) xen kẽ trà/cà phê. Số draw 40 → 46 → 40 mỗi lượt, không có khung >50 ms trong cửa sổ theo dõi. Có thể tái hiện bằng cách thay room.ts trong cấu hình góc phòng bằng tên từng script draw.ts, repeat.ts hoặc probe.ts, dùng cùng thư mục và một worker. Các script được lưu dưới dạng văn bản cùng bằng chứng. Mỗi script dùng trang và phiên riêng.
- Lập plan lại sau thay đổi render, [test:changed run-xCnK1B](t2-final.txt) trên toàn diff với cùng cờ. Exit 0, 1.287,49 s gồm đo cabin. Mới 32/32 selector, typecheck, lint, 326/326 unit, build và 86/86 Chromium (79 chức năng hai worker trong 686,3 s, 7 độc quyền một worker trong 359,2 s), không bỏ ca hoặc tái dùng. Chunk Lake 1.069,70 kB minify, 303,61 kB gzip, còn cảnh báo Vite. [Ngồi](final-fireside.png), [rót](final-pour.png), [nhấp](final-sip.png), [cảm ứng giả lập](final-touch.png). Giữ clip ở bản trước khi chuẩn bị shader, không ghi lại clip trùng.
- [P2 cửa bản cuối](cabin-final.json) so với cùng HEAD gốc trong 3 × 60 s. Trung vị FPS trung bình 59,70 → 60,00, trung vị FPS theo frame 59,88 → 59,88. p95/p99 giữ 16,7/16,8 ms. Đỉnh max 66,7 → 16,8 ms. Không có khung >100 ms. Trung vị draw đỉnh 64 → 75 (+17,19%), cờ cảnh báo draw còn mở.
- Giữ H07A-01/02 cùng mọi issue trước. Phần profiling chưa cấp thiết chuyển [backlog 11](../../../phases/11-qa.md). Theo điều chỉnh cuối phiên, tận dụng kết quả của bản cuối, chỉ kiểm riêng thay đổi tài liệu sau đó. Chưa triển khai 07B.

### Góc phòng trên bản cuối

[Ba lượt đo cuối](room-final.json) trên Lake-BArGf-QB, cùng tuyến, so [ba lượt gốc](room.json). Dùng lại dữ liệu gốc hợp lệ. Cả ba lượt đo mới đều đã khởi chạy theo cùng lệnh trước điều chỉnh quy trình, để chạy đến hết. [Ảnh sau đo](final-room.png). Trung vị FPS trung bình 59,90 → 59,95. FPS trung vị 59,88 và p95/p99 16,8/16,8 ms không đổi. Max 66,6 ms, một khung >50 ms, không khung >100 ms trên bản cuối. Đỉnh draw 51/51/58, trung vị 37 → 51 (+37,84%). Giữ cờ điều tra draw H07A-02, không chạy lại regression hoặc tối ưu thêm trong phiên.
