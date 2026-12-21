# VA-09 · Nhật ký D108 theo build

[Gate](acceptance.md) · [Hình và hành trình](visual-matrix.md) · [Chi phí](performance.md) · [Kết quả D126 riêng](../09.8C/refinement/tests.md)

## A · Lập kế hoạch

- Phiên `va099review`, Cloud Linux, Node 24.22.3, npm 11.19.1, Playwright 1.66.0, Chromium 156.0.8078.79, 4 CPU khả dụng. Dùng lại checkout, node_modules và cache trình duyệt. Không cài lại hay xóa lock. Main remote và origin/main đã đối chiếu trước khi tạo nhánh `phase/09.9-visual-consistency-review` từ `b9a6e01fa77f75e1959bd0ba8afaf3305c8d5f41`. Trạng thái lúc nhận sạch tại `1256eb4`. Không sửa nhánh cũ.
- Base cộng dồn `aca5bf1d1f7c155c00549ec69f2a6bf1fa459c87` là tổ tiên B. So sánh ảnh và mã 09.9 riêng từ B. Plan rộng từ A lên T3 vì `.github/workflows/telegram.yml` chưa có ánh xạ tác động, không thu base để né kiểm. Chọn P2 cabin do thay trình bày 3D và ảnh hưởng tích hợp. 124 ID browser, 25 dự kiến mới, 0 receipt đủ điều kiện. 105 yêu cầu thiết bị trong plan có giao với pilot. Dự báo D107 873 giây trên 23 tiêu đề, PB05A không có ước lượng. Đây là dự báo, không phải kết quả.
- Chromium của runner dùng SwiftShader. Các lượt review độc lập dùng Mesa llvmpipe. Cả hai là phần mềm. Không chạy benchmark GPU trên Cloud. Không dùng lại PASS giữa các hash, giữa dự án trình duyệt hay các driver.

## B và C · Đỏ trước, xanh sau, kiểm hẹp

```sh
node_modules/.bin/vitest run tests/unit/fixtures.test.ts tests/unit/hands.test.ts -t VA-09 --maxWorkers=1
npm run test:targeted -- --session va099review --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/hands.test.ts --suite tests/unit/fishing.test.ts --suite tests/unit/audio.test.ts --suite tests/unit/graphics.test.ts --plan
npm run test:targeted -- --session va099review --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/hands.test.ts --suite tests/unit/fishing.test.ts --suite tests/unit/audio.test.ts --suite tests/unit/graphics.test.ts
```

- Hai bước kiểm [VA-09 H12–14 và C08](red-green.txt) trong các file đã có ánh xạ. Cả hai trượt trên runtime B trước sửa, 18,59 s. Sau b9a5f68 và sửa C08, cả hai qua, 18,56 s. 112 ca bị lọc mỗi lượt không tính là PASS. [Probe B](probe-B.json) và [C](probe-C.json) cùng seed, kết quả và sai lệch theo tick tại [hồ sơ lỗi](issues.md).
- T1/P0 `run-euc9ME` 41,72 s, exit 1. [194 ca theo tên](units-C.json) có 193 PASS, 1 FAIL. Bốn file qua trọn là audio, fishing, graphics và hands. Fixtures trượt `PB-03 H01 at 12 Hz` do 6.560 ms vượt 5.000 ms. Cùng bài ở 30/60/90/144 Hz hoàn tất. Không thấy lỗi so khớp cửa trước điểm dừng. Không đổi hạn hay assertion.
- Kiểm thời gian tách khỏi pilot WebGL. `--workers 1` điều khiển runner browser. Vitest mặc định dựa trên CPU khả dụng, các tệp có thể tranh CPU khi dựng hình học nội thất. Chỉ kiểm giả thuyết này bằng môi trường `VITEST_MAX_WORKERS=1` và selector đúng tên. Không dùng kết quả lẻ xóa lần trượt đầu.

- Lần cô lập `run-1vNHR9` T1/P0, 9,53 s tổng, exit 0. H01 ở 12 Hz đạt 1.800 ms, 56 bỏ lọc. Kết quả phù hợp giả thuyết tranh CPU, chưa đủ kết luận nguyên nhân. Giữ FAIL trước. Cùng cấu hình Vitest cho D, không thay timeout.

```sh
export VITEST_MAX_WORKERS=1
npm run test:targeted -- --session va099review --workers 1 --suite tests/unit/fixtures.test.ts --name 'PB-03 H01 at 12 Hz' --reason 'Serialize Vitest to isolate cold furniture cost from concurrent suites after run-euc9ME. No timeout or assertion changes.' --plan
npm run test:targeted -- --session va099review --workers 1 --suite tests/unit/fixtures.test.ts --name 'PB-03 H01 at 12 Hz' --reason 'Serialize Vitest to isolate cold furniture cost from concurrent suites after run-euc9ME. No timeout or assertion changes.'
```

## Review ngoài runner

Các script trong thư mục này chỉ tạo chứng cứ hoặc kiểm trang tĩnh. Không đăng ký thành ca nghiệm thu, không bù danh sách browser bằng chạy tay. Mỗi lượt dùng một preview, một browser và context mới. A/B dựng từ nguồn nguyên bản, C từ runtime `7436568ed55cedcdd825fa2b4728216f42251f6d`. Đường dẫn dist lần lượt là `test-results/va099/A/dist`, `test-results/va099/B/dist` và `dist`.

```sh
node docs/evidence/09.9/matrix.mjs A native 123456
node docs/evidence/09.9/matrix.mjs B low 123456
node docs/evidence/09.9/matrix.mjs C low,medium,high 612345
node docs/evidence/09.9/matrix.mjs C touch 123456
node docs/evidence/09.9/journeys.mjs C 1234567
node docs/evidence/09.9/journeys.mjs C 89
node docs/evidence/09.9/journeys.mjs C 10
node docs/evidence/09.9/live.mjs C
node docs/evidence/09.9/pack.mjs
node docs/evidence/09.9/movies.mjs
node docs/evidence/09.9/check-review.mjs
```

- `probe.mjs B` và `probe.mjs C` chạy lần lượt với đúng mã nguồn ứng với tham số, không chỉ đổi nhãn. Đây là tái hiện định lượng bằng Vite SSR, không phải clip Playwright. [Mã đo](probe.mjs).
- Lượt thử đổi trời V1 ban đầu giữ nhầm cùng mẫu khi ghim snapshot. Loại ảnh, sửa đầu vào harness, kiểm đúng mẫu trước mỗi lần ghi. Lượt A đầu lệch 5 tick ở V1, V4 và V6 khi R3F còn chuyển pause. Loại ba kết quả ấy, giữ V2/3/5 và chỉ chụp lại 1/4/6 sau khi chờ commit và bù lượng input chưa được nhận. Không nới dung sai.
- Tệp review chứa hash PNG, dữ liệu thô và trace. `movies.mjs` kiểm hash từng hình, encode không âm, kiểm giải mã bằng FFmpeg và đếm frame. Thời lượng phát bản dựng theo tick không đại diện tốc độ máy. Realtime giữ wall clock riêng.

[Mười tuyến Low](visual-matrix.md) dùng 236 khung đã chọn, không có pageerror, hoàn tất các điều kiện trong [script](journeys.mjs). Sáu tuyến yêu cầu J01–J06 và bốn tuyến mở rộng J07–J10. Không cấp receipt D108 cho replay. [Một lượt realtime](clips/live.json) giữ riêng khoảng chờ khi mở và các quãng dừng trong H17. [Chỉ mục clip](clips/index.json).

Kiểm trang trên Chromium tại 1366 × 900, 390 × 844, 320 × 620 và 800 × 1024 qua HTTP loopback. Cả bốn qua kiểm tràn ngang, selector, slider bàn phím, phóng 1:1 và mở phát 11/11 video. Desktop giải mã được toàn bộ 132 mục ảnh. Kiểm riêng bản HTML nhúng tại 390 × 844, ngắt mạng sau khi tải, chạm đổi 11 clip và phóng V6 B ↔ C thành công. Chính sách trình duyệt Cloud chặn `file://` với ERR_BLOCKED_BY_ADMINISTRATOR nên chưa xác minh mở trực tiếp tệp bằng trình quản lý trên điện thoại. Tệp nhúng có liên kết báo cáo trỏ GitHub, cần kết nối và quyền repo để đọc thêm.

## D · Lệnh nghiệm thu tích lũy

Dùng [subreaper liên tục của Cloud](../../CLOUD_DEVELOPMENT.md) khi chạy qua nhiều nhóm preview.

```sh
export VITEST_MAX_WORKERS=1
npm run test:plan -- --session va099review --task phase --base aca5bf1 --scope environment,decor,cooking,animals,farm,fishing,inventory,camera,movement,input,world,settings,audio,hands,scene,loading,save,clock,session --perf P2 --route cabin --conditions va099 --workers 1
slow_life_cloud_run npm run test:changed -- --session va099review --task phase --base aca5bf1 --scope environment,decor,cooking,animals,farm,fishing,inventory,camera,movement,input,world,settings,audio,hands,scene,loading,save,clock,session --perf P2 --route cabin --conditions va099 --workers 1 --reason 'D128 cumulative phase from aca5bf1, new tray and C08 runtime. Isolate CPU contention seen on the first H01 cold furniture case by serializing Vitest. Preserve all clocks, deadlines, assertions and previous failures.'
npm run test:report -- --session va099review
```

### Lịch sử không đổi

[Kiểm kê 19 tệp queue của Phase 09](previous-queues.json) đối chiếu từng byte với b9a6e01 trước khi thêm hồ sơ mới. D125 giữ log phiên và 97 ID chờ của lượt sau. D126 có source `7001efebd57743db868e8c3600c88a370a2636f7bbf708e53be4e98c68a8d0f7`. [Hàng đợi Refinement](../09.8C/refinement/hardware.json) có SHA-256 `51d75188bcd04d4c88a472c5530dfbc5d389f9766084acdb1f251ee58387988b`, 102 ID và 25 ưu tiên. [Kết quả](../09.8C/refinement/results.json) có 6 PASS, 19 FAIL, 83 DEFERRED_HARDWARE. D127 đổi lịch, không gộp receipt với C và không yêu cầu chạy thiết bị trong phiên này.

### Kết quả tại 677d3a5

- `run-43CL01` T3 / P2, exit 1, 1.796,01 s (29 phút 56 s). Bản dựng khớp toàn bộ hash trong [C](builds.json), không chứa chứng cứ. Dự báo D107 vẫn là 873 s cho 23 tiêu đề. 124 ID, 9 độc quyền, 25 chạy mới, 0 tái dùng. Căn cứ T3 là `.github/workflows/telegram.yml` chưa xác định được phạm vi ảnh hưởng trên toàn diff. Các lượt trước khác nguồn. Không giảm sàn vì riêng 09.9 ít thay đổi.
- Static PASS, test:strategy 81/81, typecheck và lint PASS, [Vitest](units-D.json) 558/558 trên 28 tệp, 80,08 s. H01 ở 12 Hz 1.391 ms, khay 692 ms, C08 118 ms. [Kiểm H01 hẹp](units-H01.json) không được tính thêm vào 558. Build PASS, còn cảnh báo chunk lớn và deprecation Three CJS ở unit.
- [Bảng 124 ID](browser-ids.md) · [Kết quả nguyên bản](results.json) · [Lỗi trích từ cases.json](failures.json). 2 PASS, 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED, 0 CACHED_PASS, 0 BLOCKED_ENVIRONMENT. Chromium 108 gồm 25 ca đã chạy và 83 hoãn. Chrome và Edge mỗi nhóm 8 UNVERIFIED do không mở được context khi probe. Chưa kiểm P2 phần cứng.
- Trong 108 ID trùng D126, 19 tiếp tục FAIL, 4 trước PASS nay FAIL, 0 trước FAIL nay PASS và 2 PASS trên cả hai. 83 hoãn giữ nguyên. So riêng kết quả, không đổi D126.
- [Hàng đợi](hardware.json) `va099review` có 122 ID, 33 ưu tiên. SHA-256 `b62ae4293ba9986c550f8e520ff61a61f1ba52aaf412d25ba07235ed2b10c4bb`, checksum runner `0380f6f2350572135c1b9e716b6cad78346fa1afbeaf9fb93bc8fd0ce8219c10`. HEAD `677d3a59288989da1ca2b6edb438551c36a6d638`. Source `a46799d42eec3060fc5cd59ed1cce650979755ef69a15a5beb9489613567948e`. Số 105 trong plan gồm sáu ca thử giao với danh sách Cloud. Queue cuối gồm cả các ca trượt cần xác minh lại. Chỉ đếm mỗi ID một lần.

### Lỗi theo điểm dừng

- PB-02 thu hoạch, P08 chọn cần, PA-01 và ca farm có dữ liệu hỏng dừng ở `support.ts:72` khi đếm nút Skip. Ba ca đi từ hiên chưa tới thao tác chính. Ca farm chưa tới kiểm dữ liệu sau từ chối ghi.
- 11 ca inventory dừng ở `waitForWorld` trong `open`. Trong đó có phục hồi `beforeReplace` từng đạt ở D126. FISH-05 đã kiểm nút Giữ bị khóa và cá chờ còn nguyên khi đầy túi, trượt khi đợi thế giới sau reload tại `fishing.spec.ts:210`, chưa tới bước thả. Đặt các ca này ở nhóm kiểm trước tại 11.
- Ba ca loading lần lượt trượt lúc chờ `.wake-skip` trong 10 s, chờ HUD sau khôi phục WebGL và gọi tap lặp. Không quy lỗi cho thao tác P07 khi ca chưa đi tới đó. H17 chỉ được xác minh ở các tuyến và điều kiện ghi rõ.
- Hai ca WebGL2 (1366 × 768, 667 × 375) và cấu hình cục bộ hỏng trượt khi đợi đồng thời chương trình shader và footer ở `scene.spec.ts:11`, chưa tới kiểm biên hoặc fallback. W10 từ chối vị trí trượt tại `support.ts:72`. Hai ca PASS là thiếu WebGL2 có hướng dẫn và khoảng hở dưới chậu treo W01.
- Runner phân loại 17 readiness-timeout, 5 other-timeout và 1 hud-timeout. Bốn ID từng đạt ở D126 nay trượt là farm lỗi, FISH-05, SAVE-02 `beforeReplace` và W10. Đây là các thay đổi cần xác minh, chưa có bằng chứng quy lỗi cho thay đổi khay hoặc gợn.
- Không dùng trạng thái chậm trên SwiftShader làm bằng chứng mất dữ liệu, lỗi hình cụ thể hay an toàn để phát hành. Chưa xác nhận căn nguyên P0/P1 mới. Theo dõi các ca trượt ở cùng build trên GPU thật. Không chạy lại để loại timeout hoặc kéo dài deadline.

### Bù đúng nguồn ở Phase 11

- [Queue C](hardware.json) giữ nguyên nội dung runner. Sao chép vào `test-results/hardware-va099review.json` trong checkout Windows cùng source và test. Giữ riêng từng lượt, không sao chép dist hoặc PASS. Xác minh Chromium GPU thật, Chrome và Edge, cùng worker, browser, driver và điều kiện. Giữ mã phiên mới để tránh ghi đè. Chỉ dùng lệnh sau ở Phase 11.

```powershell
New-Item -ItemType Directory -Force -Path test-results
Copy-Item docs/evidence/09.9/hardware.json test-results/hardware-va099review.json
npm run test:hardware -- --queue test-results/hardware-va099review.json --workers 1 --list
npm run test:hardware -- --queue test-results/hardware-va099review.json --workers 1
```

- P2 `cabin` 3 × 60 s mỗi bản, `va099`. Base chính thức của lượt D vẫn là `aca5bf1`. [Giao thức](../../../scripts/test-performance.mjs) băm các tệp đo. Giữa A và C, `playwright.config.ts`, `scripts/test-performance.mjs`, `tests/browser/{depth.spec,support}.ts` và `tests/performance/{route,sample}.ts` đều thay đổi. Cửa đi từ X 0 sang 2,18 m. Không ghép hai receipt hoặc công bố delta chuẩn từ hai lượt không tương đương. Báo riêng từng mốc và giữ phần so sánh tích lũy chưa xác minh nếu chưa có phương pháp tương thích.
- B và C giữ nguyên các tệp đo trên. Để tách chi phí 09.9, tại 11 dùng checkout B sạch và lệnh `npm run test:plan -- --session va099b --workers 1 --baseline --perf P2 --route cabin --conditions va099bc` rồi `npm run test:changed` cùng cờ. Khi so C giữ tuyến và điều kiện `va099bc`, dùng base `b9a6e01` riêng và bỏ `--baseline`. Đây là phép đo B/C, không thay queue cộng dồn. Xem [kế hoạch kiểm máy](../../../phases/11-qa.md#va09).

## E · Thay đổi tài liệu sau D

```sh
npm run test:plan -- --mode delta --session va099review --workers 1
npm run test:delta -- --session va099review --workers 1
npm run test:report -- --session va099review
```

Chỉ kiểm phần hồ sơ thay đổi sau D. Không dùng kiểm tĩnh tài liệu để chuyển trạng thái các ca browser hay cấp receipt phần cứng.
