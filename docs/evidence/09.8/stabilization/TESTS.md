# 09.8 · Rà soát PR #8 · 20/12/2026

**VA-08 PARTIAL** · [D116](../../../DECISIONS.md) · [Bằng chứng ban đầu](../TESTS.md) · [So ảnh](../review.html). Chưa đủ bằng chứng khuyến nghị merge. Ba lỗi thời hạn tái hiện ở cả hai phiên bản. Chưa thấy sai dữ liệu, nhân thưởng, sai bố cục hoặc mất phím trong phần đã quan sát. Chưa loại trừ chi phí dựng hình tăng trên máy đích.

## A · Đối chứng ba ca đổi trạng thái

Phiên `stabilize098`, một worker, Linux, Chromium 156.0.8078.79 WebGL2 ANGLE SwiftShader. Nhánh sạch `phase-09.8-effects` ở `d039910`. Main `7b08f99` chỉ thêm workflow Telegram của PR #9 so với `baaa426`. Dùng `baaa426` làm mốc 09.7A và `d039910` cho PR trước sửa. [SHA-256 dist](dist.json) khớp toàn bộ file của hai bản before và final trong [cost.json](../cost.json). Plan A cho phần sửa từ `d039910` là T2 Standard, scene, P2 porch / iris098s. Không có Chromium phần cứng.

T1/P0 chẩn đoán, mỗi ca một lần mỗi checkout. Giữ test, trình tự, fixture, cấu hình, trình duyệt và thời hạn. Chỉ thêm cùng [bộ ghi](observe.mjs) vào spec ở hai worktree tạm. [Sáu kết quả](paired.json) có ID, mã run, thời gian và sự kiện. Tính từ điều hướng trang game đến lúc hàm render màn hình đầu trả về và đến khi DOM có footer, đơn vị ms. Tổng từng lượt gồm cả build, runner và dọn dẹp.

| Ca | Lịch sử 09.7A → 09.8 | 09.7A vẽ / HUD | PR vẽ / HUD | Tổng giây hai lượt | Điểm dừng cả hai bản |
|---|---|---:|---:|---:|---|
| SAVE-01 deposit while pending | PASS → FAIL | 7.112 / 16.892 | 10.116 / 19.408 | 32,50 / 34,03 | FAIL, waitForWorld 15 s trước thao tác đầu |
| WebGL2 667×375 | PASS → FAIL | 7.221 / 14.773 | 12.426 / 19.749 | 81,38 / 83,39 | FAIL, hết 60 s trong page.screenshot |
| PA-01 keyboard | BLOCKED_ENVIRONMENT → FAIL | 10.498 / 21.560 | 11.140 / 22.027 | 86,45 / 83,30 | FAIL, walk 12 s và tổng 60 s |

- [SAVE-01](../../../../tests/browser/support.ts#L79) đợi cả footer và CURRENT_PROGRAM. [Lake](../../../../src/render/Lake.tsx#L82) bỏ qua gương, chỉ gọi onReady ở RAF sau lượt màn hình khi context còn tốt. Khoảng trễ lớn sau submit xuất hiện cả trên 09.7A. Giữ rào chắn để tránh cho tương tác sớm khi chưa có hình.
- [667×375](../../../../tests/browser/scene.spec.ts) đã kiểm xong biên, chồng lấn và đọc GPU. Chi phí chụp nằm chung ngân sách với khởi tạo và các RAF. Chưa xác minh ảnh và kiểm lỗi console cuối ca. Không thấy assertion bố cục sai.
- [PA-01](../../../../tests/browser/movement.spec.ts) có keydown, tọa độ camera khớp viewMatrix. Chỉ có ba khung sau nhấn W trước keyup, z cuối −0,390 / −0,376 m. Ở giới hạn 5 bước mỗi khung, 60 Hz, đi bộ 2,65 m/s, ba khung chỉ cho phép tối đa 0,663 m kể cả khi đạt vận tốc ngay. Đích khoảng 18,2 m. Chờ đọc WebGL và tốc độ vẽ phần mềm ảnh hưởng thời hạn thực. Không thay đổi bước mô phỏng, input hoặc polling.
- Ba ca phụ thuộc tiến độ render. Chưa phát hiện lỗi logic test hoặc regression chức năng riêng của PR. Mỗi ca chỉ có một cặp, có chi phí quan sát và tải CPU không bảo đảm giống nhau. Có một phép đếm tài nguyên Node trong khoảng chạy PA-01 baseline. Các mốc PR đều muộn hơn, cần đo khởi động cùng máy thật. Giữ FAIL gốc, cả các lỗi ngoài ba ID.

## B · Khởi tạo và thu hồi

| V2 đến hết lần vẽ màn hình đầu | 09.7A | PR trước sửa | `af5972e` |
|---|---:|---:|---:|
| Program sau gương / sau màn hình | 15 / 30 | 16 / 33 | — / 33 |
| compileShader / linkProgram | 60 / 30 | 66 / 33 | — |
| createBuffer / byte bufferData | 270 / 3.477.138 | 283 / 3.483.699 | — |
| Geometry / texture hiển thị trong renderer.info | 49 / 11 | 50 / 11 | 50 / 11 |
| Draw calls màn hình | 40 | 41 | 41 |

Dấu — là chưa đo. Các số đếm API tích lũy qua gương và màn hình. Thời gian hàm JavaScript trả về không đo được lúc GPU hoàn tất. Số chương trình ở V2 phụ thuộc hạt đang hiện, khác [bốn cặp đã chụp](../README.md). Không thêm pass. Cloud không có KHR_parallel_shader_compile, warm bằng 0 cả sáu lượt.

[Đếm trên CPU](resources.json) bằng [Vite SSR](resources.mjs), canvas giả cho biển, cùng một Texture thay các map. Đếm ID Three cấp trong hàm, byte ArrayBuffer duy nhất gắn vào hình và sự kiện dispose của geometry, material và InstancedMesh. Không bao gồm heap đối tượng JS, texture thật hay thời gian GPU. Thời gian một lần tạo ở Node chỉ để chẩn đoán.

| Nhóm | 09.7A geometry / material · byte | PR trước sửa | `af5972e` | Dispose sau sửa |
|---|---:|---:|---:|---:|
| traces Low | 3 / 3 · 5.368 | 4 / 4 · 7.924 | 4 / 4 · 7.924 | 11/11 |
| traces Medium | 3 / 3 · 11.440 | 4 / 4 · 16.428 | 4 / 4 · 16.428 | 11/11 |
| 8 nhóm trong extensions | 93 / 45 · 274.344 | 93 / 53 · 275.699 | 23 / 23 · 274.356 | 64/64 |

- [Batch.finish](../../../../src/render/batch.ts) trước đây tạo cả hình không dùng, chỉ 23 geometry và 23 material của extensions gắn vào scene. Đây là cấp phát CPU thừa đã tồn tại trước 09.8. Chưa có bằng chứng rò GPU từ phần bỏ đi. Nay chỉ tạo theo bucket, vẫn chia sẻ gỗ, vật liệu mờ và hình cỏ. Nhóm có cùng độ phơi mưa lặp một byte chuẩn hóa theo số instance. Thế giới hỗn hợp vẫn lấy Shelter từng tâm. Giữ nguyên nguồn shader và thông số hình ảnh.
- Three WebGLRenderer.compile dùng traverse khi chuẩn bị material, đi qua cả con bị ẩn. Trước đây gl.compile(world) bên gương duyệt thêm bốn đối tượng VFX dù chúng bị loại khi vẽ. Tách effects cùng cao độ, chỉ prewarm cho màn hình, vẫn loại khỏi render gương và thêm rõ vào disposeScene. Đây là tối ưu nhánh KHR theo mã nguồn. Cần xác minh số program thực sự tiết kiệm trên máy có KHR. Không quy timeout Cloud cho nhánh này.

## C · Kiểm hẹp sau sửa

- Typecheck, lint phần đổi, selector VA-08 và production build qua. Vite vẫn cảnh báo chunk Lake 1.197,21 kB. T1/P0 `run-DISZNO` 6,93 s đạt 2/2 test mới về cấp phát cửa, mặt nạ khô, ngoài trời và qua mái. `run-qgRYF7` 5,96 s đạt 12/12 W0, gồm W06 mưa xiên qua mép mái, W07 mười chu kỳ mỗi preset, chuyển mưa và tạnh, thu hồi, giảm chuyển động và dữ liệu farm.
- [Replay chẩn đoán](journey.mjs) trên production `af5972e` giữ lần vẽ đầu, ngăn submit WebGL tiếp theo và quan sát footer. PA-01 cố định đồng hồ và bước R3F 1/60 s, đọc camera trực tiếp. [Kết quả](replay.json) gồm lần đầu SAVE dừng do context không mở được tab đọc, lần hai sai phạm vi biến fixture sau khi đã cất. Đã sửa hai lỗi riêng của script, chỉ chạy lại phần SAVE để kiểm reload. Không sửa spec gốc hay thời hạn.
- SAVE-01 trên tab đọc IndexedDB độc lập. Revision 2 sau cất có 6 hạt trong kho, túi còn 0 hạt, 0 cá, pending và nhật ký giữ nguyên. Sau reload, toàn bộ snapshot bằng nhau. Nhấp đúp Giữ cá chỉ tạo revision 3, pending trống, 1 cá trong túi, nhật ký đếm 1 và giữ 1, kho còn 6 hạt. HUD xuất hiện ở 26.344 và 20.453 ms trong lượt này. Độ trễ tải vẫn cao trên Cloud.
- PA-01 dừng ở z = −18,197, nhảy cao thêm 0,403 m, hạ về vị trí cũ, reset về gốc, blur khi đang chạy rồi tiếp tục vẫn đứng ở z = −1,890. 667×375 kiểm 13 phần tử hiển thị và 3 cụm điều khiển, không tràn hoặc chồng. Các quan sát cô lập này không nghiệm thu tốc độ, screenshot, chuỗi khung sau resume hoặc E2E.
- Giữ [V1–V6, Low, Reduced Motion và chuyển thời tiết](../TESTS.md), [qua mái](../journey.json), [10 chu kỳ Low](../cycles.json), [phao và kính](../review.html) làm mốc của bản trước sửa. Không đổi GLSL, số hạt, chuyển động, độ ẩm, logic câu, thưởng, lưu, thời tiết hoặc input. Không thêm ảnh, chưa xác nhận khớp pixel build mới.

### Tái hiện chẩn đoán

Dùng hai worktree tạm độc lập, cùng dependency và executable. Đặt [observe.mjs](observe.mjs) trong tests/browser của mỗi worktree, thêm `import './observe.mjs'` cuối từng spec tương ứng, không đưa các thay đổi đó vào game. Chạy plan bằng cách nối `--plan` trước khi thực thi mỗi dòng targeted. Dùng mã phiên mới cho lần đối chứng độc lập. Giữ tên case và ghi lý do thực. Lệnh dưới mô tả lượt đã chạy.

```sh
npm run test:targeted -- --session stabilize098 --workers 1 --diagnostic --suite tests/browser/inventory.spec.ts --name 'SAVE-01 deposit while pending' --reason 'Paired trace of first draw, shader links, HUD and input progress'
npm run test:targeted -- --session stabilize098 --workers 1 --diagnostic --suite tests/browser/scene.spec.ts --name '667x375 renders WebGL2' --reason 'Paired trace of first draw, shader links, HUD and input progress'
npm run test:targeted -- --session stabilize098 --workers 1 --diagnostic --suite tests/browser/movement.spec.ts --name 'keyboard PA-01 stop' --reason 'Paired trace of first draw, shader links, HUD and input progress'
# Chép cùng script vào checkout tương ứng để đếm cả ba mốc
node docs/evidence/09.8/stabilization/resources.mjs
# Bản sau sửa
node --test --test-concurrency=1 --test-name-pattern VA-08 scripts/test-strategy.test.mjs
npm run test:targeted -- --session stabilize098 --workers 1 --suite tests/unit/graphics.test.ts --name VA-08
npm run test:targeted -- --session stabilize098 --workers 1 --suite tests/unit/surroundings.test.ts --name W0
npm run build
node docs/evidence/09.8/stabilization/journey.mjs diagnostic save walk layout
```

## D · Kiểm diff từ d039910

`Lake.tsx` thuộc shell và `batch.ts` thuộc scene. Selector nâng sàn lên T2 Extended, P2. Dự báo PB-05A 1.458 giây cho 79 ID có lịch sử. Giữ `--hardwareOnly` từ A để tránh lặp E2E diện rộng sau sáu lượt đối chứng trên SwiftShader. Không có PASS khớp để dùng lại trong D sau thay đổi bộ chọn và mã. `run-QZB7qL` 95,47 s, exit 2 PARTIAL, static, 80 strategy, typecheck, lint và 309/309 unit trong 18 tệp đạt, gồm save, fishing, input, camera và weather. Build kiểm riêng tại C. D chạy 0 browser, 0 phép đo, 106 DEFERRED_HARDWARE. Chưa có PASS E2E cho bản sửa. [Kết quả D cũ](../TESTS.md) và 17 FAIL giữ nguyên.

```sh
npm run test:plan -- --session stabilize098 --workers 1 --task fix --base d039910 --scope scene --hardwareOnly --perf P2 --route porch --conditions iris098s
npm run test:changed -- --session stabilize098 --workers 1 --task fix --base d039910 --scope scene --hardwareOnly --perf P2 --route porch --conditions iris098s
```

## E · Windows và điểm xét lại

[Queue đúng bản sửa](hardware.json) 106 ID có 20 ID ưu tiên tự động. Kiểm trước cả ba ca trong bảng A, gồm PA-01 keyboard và 667×375 chưa được runner gắn cờ ưu tiên. Xác nhận cold boot và reload, footer, CURRENT_PROGRAM, shader trên máy hỗ trợ KHR, thao tác đầu và lặp, ghi một cá, không mất save, không trôi sau resume. Nếu sai dữ liệu hay thưởng, chặn tích hợp liên quan ngay. Xét lại merge với chủ dự án khi có đối chứng thực. Giữ các [nghĩa vụ trước](../TESTS.md), không nhập chung queue khác source. Kiểm cả W06/W07 trong mưa xiên, cửa kính, đêm và khô lại, Low, Reduced Motion, dây và phao, cấp phát khi bật tắt và sau khi rời scene, heap dài hạn, touch và mobile thực.

P2 porch trên Chromium Iris Xe đã xác minh, cùng browser, viewport, preset, nguồn điện, điều kiện iris098s, 3 × 60 s mỗi bản. Chỉ thực hiện trên phần cứng đúng điều kiện.

```powershell
# d039910 sạch
npm run test:plan -- --session iris098sbase --workers 1 --baseline --perf P2 --route porch --conditions iris098s
npm run test:changed -- --session iris098sbase --workers 1 --baseline --perf P2 --route porch --conditions iris098s
# Nhánh bàn giao có mã af5972e
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/09.8/stabilization/hardware.json test-results/hardware-stabilize098.json
npm run test:hardware -- --queue test-results/hardware-stabilize098.json --workers 1
```

### Kết phiên

`npm run test:plan -- --mode delta --session stabilize098 --workers 1` xác nhận inputsMatch, chỉ hồ sơ. `npm run test:delta -- --session stabilize098 --workers 1 --reason "E documentation and diagnostics only, preserve open D checkpoint"` T0/P0, run-TIxEBs 2,51 s, static PASS, exit 2 vì checkpoint D còn mở. `npm run test:report -- --session stabilize098 --workers 1` tại nhánh sửa ghi 4 lượt 110.866 ms, 323 lượt unit đạt gồm 14 ca ở C, không benchmark. Sáu lượt Chromium FAIL ở hai worktree đối chứng lưu riêng trong paired.json, không thuộc tổng này.
