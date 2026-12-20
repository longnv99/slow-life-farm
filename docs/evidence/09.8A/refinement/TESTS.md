# VA-08A · Kiểm thử lượt tinh chỉnh

[Chi phí](README.md) · [Ảnh và clip](review.html) · [Mặt bằng](LAYOUT.md) · [D119](../TESTS.md) · [D120](../../../DECISIONS.md#d120)

## A và B · Cơ sở và tác động

Session `cabinrefine`, nhánh hiện tại của [PR #12](https://github.com/longnv99/slow-life-farm/pull/12), base sạch `7c11db4bf858b8e992d3ed2be85f400111b3f9bf`, lượt đầu `6ea170e939ed232c3b9ada9af02e8c605a59b105`, mã giao `9de7c6034ebbcee30a3859170f01b68e0da1eafb`. Mốc đầu A vẫn là `9807d7a`. Tại A chưa có diff, ước lượng 106 ID, tối đa 23 trên Cloud (12 mới, 11 có thể tái dùng). Dựa trên D108, D117–120 và [VA-08A](../../../../phases/09.8A-interior.md). Ưu tiên camera, chắn tầm nhìn, tương tác, thời tiết và chi phí nội thất. Không chạy tồn phần cứng cũ, full E2E, T3 hoặc benchmark dài.

Cùng Chromium 156.0.8078.79, ANGLE SwiftShader, 1 worker. Dùng ảnh D119 còn khớp làm mốc. [Cost](cost.json) giữ hash dist, fixture, ảnh PNG trước khi chuyển WebP và điều kiện khung. Kiểm mẫu tại cửa sổ rồi điều chỉnh nếp chăn, đố kính, mái, đá, lửa và ánh sáng. Không thêm dependency, đổi schema, timeout hoặc hạ assertion.

## C · Kiểm cục bộ

```sh
npm run test:targeted -- --session cabinrefine --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/hands.test.ts --suite tests/unit/decor.test.ts --suite tests/unit/surroundings.test.ts
npm run test:targeted -- --session cabinrefine --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/hands.test.ts --reason "Recheck H05 H07 H08 after splitting the china pattern, culling fire and tracking the nearer cushion"
```

- `run-qAHKmN` 6,00 s, 139/139. `run-qChSRW` 6,25 s, 104/104 sau đổi bộ trà, cắt xa và chọn chỗ gần, có hai ca mới. Các số chồng lặp, không cộng vào D. Typecheck và lint phạm vi sửa đạt. Build Vite cảnh báo kích thước chunk.
- Đã thử chọn từng ghế bằng chuột và touch, lặp hai lần ngồi/dậy, tầm mắt và điểm trở về. Kiểm H06 ở FOV 65° và 90° với ngăn kéo mở và mỗi lối bị chắn, vùng cận camera và bước đi hai bên. Khay hoa đủ 16 tổ hợp, đủ 12 snap × 4 chiều trên v6, hai hướng ray qua kính. Đối chiếu vertex thật trên viền chăn, tay gạt lò hai chiều, nắm cánh, ngăn kéo, ấm, thìa và cốc. Kiểm chia sẻ mesh, hủy động tác, độ ổn định Reduced Motion, cắt xa, mái che mưa.
- [Chẩn đoán production](motion.json) chạy đầu vào bàn phím và cần chạm giả lập ở bước thời gian cố định. Không đặt lại pose trong hai hành trình. Hướng ngắm gọi API input. Đoạn thử đầu từ bếp Z 5,344 tới ghế A Z 5,105 dừng ở 5,223, sai 0,118 m, vượt 0,11 m. Lưu `shortApproach`. Lệnh dẫn đường dự tính theo tốc độ toàn phần cho bước ngắn từ đứng yên. Đối chứng bằng cách quay về trục Z 4,04 như lộ trình gốc, rồi tiếp cận dọc lối bếp. Giữ nguyên ngưỡng và kiểm cả ba tâm ghế với sai số ≤1 mm. Hai hành trình đều đạt đích bếp, ngồi A/B/C, H06, đứng dậy và về hiên tại tick 2001. Không có bằng chứng kẹt tại ghế A. Kiểm lại bước ngắn trên thiết bị thật.
- Ảnh và clip dùng pose theo cảnh, render bản dist, không thay AC. Không dùng làm receipt thời gian thực. Giữ hai FAIL [PB-03 review D119](../review-results.json) và kết quả H01–H16 ở [hồ sơ gốc](../TESTS.md). Không tự lặp lại toàn tuyến để tìm lần qua.

### Tái hiện hình, clip và đo buffer

Từ thư mục gốc của bản bàn giao, tạo bản sao script trong thư mục kết quả bằng patch. Khi đối chiếu revision cũ, giữ script, patch và dữ liệu đối chiếu bên ngoài cây mã cũ. Giữ nguyên script D119. Các variant khác giờ chạy theo thứ tự đã ghi, không chạy cùng CLI nghiệm thu. Đo hình học tĩnh tại từng revision bằng cùng [script profile](profile.mjs).

```sh
npm run build
mkdir -p test-results/ref
patch -o test-results/ref/replay.mjs docs/evidence/09.8A/replay.mjs < docs/evidence/09.8A/refinement/replay.patch
# 9de7c60 · Hình và clip
node test-results/ref/replay.mjs bare night,day,low,rain,high,clip
node docs/evidence/09.8A/refinement/profile.mjs
ffmpeg -framerate 15 -i test-results/cabin/bare/frame-%d.png -an -c:v libvpx-vp9 -threads 3 -crf 28 -b:v 0 -pix_fmt yuv420p test-results/ref/contact.webm
# 6ea170e · Hành trình, trong bản build riêng
node test-results/ref/replay.mjs travel walk,touch
```

## D · Kiểm theo diff tại `6ea170e`

```sh
npm run test:plan -- --session cabinrefine --workers 1 --task sub-phase --base 7c11db4 --scope scene,world,hands,decor --perf P2 --route cabin --conditions cabinrefine
npm run test:changed -- --session cabinrefine --workers 1 --task sub-phase --base 7c11db4 --scope scene,world,hands,decor --perf P2 --route cabin --conditions cabinrefine
```

D dựa trên diff thực, T2 Extended do chạm `batch`, `hearth` và layout dùng chung. P2 `cabin` DEFERRED_HARDWARE. [Kế hoạch và kết quả từng ID](pre-mantel/results.json) có 94 ID Chromium, tối đa 23 dự kiến mới và 0 dùng lại do hash mới. 75 cần máy thật, giao nhau 4 probe. Ước lượng D107 873 s, PB05A 970 s cho các ca khớp. 12 ID D119 ngoài danh sách D120 thuộc animals, depth, farm, fishing. Giữ ở hồ sơ cũ, không coi là đã qua.

`run-l3VCjV` · Công cụ chiến lược 81/81, typecheck, lint, production build đạt. 25 file unit mới có 508 ca đạt. Tái dùng 5 ca loop, 8 ca save từ `run-dKlKeE`. Tổng 521/521 cho 27 file. Hai lượt lỗi đi bộ dừng ở [support.ts dòng 104](../../../../tests/browser/support.ts#L104) trước thao tác chính, 12 giây mỗi lần. PB-02 chuột tại contact.spec.ts dòng 29 và P08 tại fishing.spec.ts dòng 281. Probe khởi tạo sau phục hồi qua trên Cloud.

**Chromium Cloud · 588.65 s cho D, exit 1** · 11 PASS, 11 FAIL, 34 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED, 0 CACHED_PASS. [Đối chứng](pre-mantel/control.json) ghi HUD sau 6.174 ms, phím W khi ready ở tick 0. Frame ghi cuối tick 50, Z −1,886 m, không có lỗi console trong đối chứng. Sau hai timeout walk và đối chứng, runner chặn 34 ca dùng cùng điều kiện, tiếp tục các nhóm độc lập.

[Đối chiếu lỗi theo ID và vị trí dừng](pre-mantel/failures.json) · 11/11 ID lỗi đã FAIL ở [09.8](../../09.8/results.json), 11/11 ở [09.8A trước tinh chỉnh](../results.json). Giữ nguyên từng FAIL, không coi timeout là xác nhận lỗi nghiệp vụ hoặc chứng nhận an toàn. Không gặp lỗi chức năng mới đã xác nhận qua kiểm tra này. Các bước chưa chạy tới vẫn thiếu bằng chứng.

| Nhóm lỗi | Nơi dừng lần này |
|---|---|
| 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:81:35 |
| 07B SAVE-02 recover missing current from v5 previous | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:90:43 |
| 07B SAVE-02 recover missing current from v5 beforeReplace | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:90:43 |
| 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:113:37 |
| 07B SAVE-02 denied IndexedDB never starts a writable replacement | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:150:41 |
| SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:314:41 |
| SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:338:34 |
| SAVE-05 Web Locks blocks a second writer until the first closes | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:24:34, inventory.spec.ts:390:9 |
| SAVE-05 no Web Locks, stale revision cannot overwrite another client | TimeoutError: locator.click: Timeout 15000ms exceeded. · inventory.spec.ts:24:34, inventory.spec.ts:415:9 |
| PB-02 harvest without audio or vibration, transaction outcome and reload | TimeoutError: page.waitForFunction: Timeout 12000ms exceeded. · support.ts:104:16, contact.spec.ts:29:5 |
| P08 C01–03 mouse hold immediately after choosing the rod between frames | TimeoutError: page.waitForFunction: Timeout 12000ms exceeded. · support.ts:104:16, fishing.spec.ts:281:3 |

Các ID đạt gồm phục hồi và HUD, bảo toàn farm hỏng, FISH-05 túi đầy, LIFE-02, SAVE-01 cất đồ và giữ đúng một cá, WebGL2 1366 × 768 và 667 × 375, hai fallback WebGL2 và settings, khoảng trống dưới giỏ hoa, W10 từ chối vị trí.

Hàng đợi giữ 84 ID, 17 ưu tiên, kể cả probe khởi tạo cần đối chứng GPU. Không chạy lại để tìm PASS. Giữ mọi ngưỡng và checkpoint D.

## D · Sau khi bỏ tranh trên lò

Chủ dự án yêu cầu bỏ tranh sau lượt D đầu. Diff `6ea170e..9de7c60` chỉ bỏ khung và tranh trong `src/render/interior.ts`. Không sửa input, fixture, tọa độ, animation, đèn, gameplay hoặc test. Dùng lại hai hành trình và ảnh gốc D119. Kiểm riêng H07/H08, chụp lại ảnh sau, đo lại chi phí và dựng lại toàn bộ clip. Ghi riêng [hàng đợi trung gian](pre-mantel/hardware.json) 84 ID, 17 ưu tiên và các kết quả lượt đầu ở trên để truy vết.

```sh
npm run test:targeted -- --session cabinrefine --workers 1 --suite tests/unit/fixtures.test.ts --name "VA-08A H07 H08" --reason "Verify the hearth remains operable and culls after removing the requested wall picture"
npm run test:plan -- --mode delta --session cabinrefine --workers 1
npm run test:delta -- --session cabinrefine --workers 1 --reason "User requested removal of the painting after D. The scene bundle changed, so the previous 22 Chromium executions cannot certify it. Keep matching unit receipts and verify impacted fixtures and weather through D108."
```

- C `run-CeNcPC` · 1/1 đạt trong 1,76 s. D theo delta giữ 25 file unit. Hash gói mới làm mất hiệu lực receipt Chromium, 0 dùng lại. Cùng T2 Extended/P2, 94 ID gồm tối đa 23 ca Cloud và 75 ca máy thật, giao 4 probe. Dự kiến 873 s theo D107.
- D `run-VyaN9H` · Exit 1 sau 23,28 s. 81/81 test chiến lược và typecheck đạt. Lint phát hiện hai tham chiếu `console` chưa khai báo trong script đo hình học ở thư mục bằng chứng. Chưa chạy unit hoặc browser. 23 UNVERIFIED và 71 DEFERRED_HARDWARE tại điểm dừng. Đã import `node:console` tường minh và kiểm riêng bằng ESLint. Kết quả script vẫn 2.682.067 byte.
- Plan delta lúc này chỉ còn script bằng chứng, T0/P0, checkpoint mở. Chạy D với cùng base, scope, worker và điều kiện để kiểm phần chưa chạy. Giữ nguyên cơ chế tái dùng và ngưỡng cũ.

```sh
./node_modules/.bin/eslint docs/evidence/09.8A/refinement/profile.mjs --max-warnings 0
node docs/evidence/09.8A/refinement/profile.mjs
npm run test:plan -- --mode delta --session cabinrefine --workers 1
npm run test:plan -- --session cabinrefine --workers 1 --task sub-phase --base 7c11db4 --scope scene,world,hands,decor --perf P2 --route cabin --conditions cabinrefine
npm run test:changed -- --session cabinrefine --workers 1 --task sub-phase --base 7c11db4 --scope scene,world,hands,decor --perf P2 --route cabin --conditions cabinrefine --reason "Fixed the node:console import in the profiling script and verified that file with ESLint. Delta is now static-only with an open checkpoint. Finish the two outstanding unit suites and the unexecuted browser list on the new build, reusing verified steps."
```

**`run-hLPpZI`** · Dùng lại test chiến lược, typecheck và 466 ca thuộc 25 file unit. Lint, build và 55/55 ca mới đạt (48 fixtures và 7 weather). Tổng 521/521 cho 27 file. Giữ cảnh báo chunk JS lớn.

[Chromium trên bản giao](results.json) · D sau sửa lint kéo dài 565,13 s, exit 1. Có 11 PASS, 11 FAIL, 34 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED và 0 CACHED_PASS. Không thay trạng thái ID nào so với lần đầu tại `6ea170e`. [Hàng đợi](hardware.json) gồm 84 ID, 17 ưu tiên. Giữ phép đo P2 cho GPU thật.

[Chi tiết lỗi](failures.json) · Các ca và dòng dừng khớp bảng ở trên. Cả 11 ID đã FAIL tại 09.8 và D119. Hai timeout walk 12 s trước đích Z −4,83 và −18,2, chín timeout click 15 s ở inventory. [Đối chứng](control.json) HUD lúc 6.083,5 ms, phím W lúc ready, tick 0. Vị trí Z tiếp tục thay đổi tới −1,886 m tại tick 50, lệch dưới 1 mm so với cùng tick của lần trước. Không có lỗi console trong đối chứng. Giữ các FAIL để kiểm đúng nguyên nhân. Chưa xác nhận lỗi chức năng mới hoặc mất dữ liệu. Chưa thể chứng nhận những bước chưa chạy tới.

## E · Bàn giao phần cứng theo D120

**VA-08A PARTIAL.** Development Acceptance giới hạn ở công việc nội thất và bằng chứng Cloud. Phê duyệt hình thuộc chủ dự án. Release Acceptance còn mở. Không hoãn lỗi chức năng đã xác nhận. Khi phát hiện mất save, nhân thưởng hoặc lỗi chức năng khác, dừng luồng và sửa tại phạm vi phát sinh.

- [Queue D119](../hardware.json) và [quy trình cũ](../TESTS.md) giữ nguyên ở `7427c36`, 96 ID, 17 ưu tiên, baseline `9807d7a`. [Queue D120](hardware.json) dùng nguồn tương ứng `9de7c60`. Không cộng số ID giữa hai queue, không chuyển PASS giữa hash. Tại [11](../../../../phases/11-qa.md#va08a) kiểm hash đầu vào và từng browser. Chạy Chromium GPU thật, ưu tiên Iris Xe. Tách session máy thật và giữ `remaining.json` nếu mới bù một phần. Không ép cờ GPU.
- Dùng cùng preset, Hz, nguồn, DPR, kích thước, fixture, hành động, warm-up. P2 cabin ba lượt 60 s mỗi bản, không ghi clip khi đo. Tách thêm trace giường, bến, cửa sổ, lò, chuyển preset, hủy cảnh, khung đầu và lặp lại. Giữ trần và lịch D117 độc lập.
- Android/iOS thật và desktop kiểm H01–H16, PB-01/03, P05–09, WORLD-01–03, LIFE-03–06 và SAVE-01–05 theo [bảng gốc](../TESTS.md). Đặc biệt đi ngang và xoay với ngăn mở, từng ghế A/B/C và bước ngắn, chăn và camera hai lối, nắm đồ, âm, mưa, khay, sổ, Creative, đủ 12 snap, đổi hướng đặt, nấu/ăn, hủy, tải lại, FISH và farm clock. Kiểm chuyển động thực ở cả FOV biên, giảm chuyển động, Low và hai preset còn lại.

```powershell
# Tại base sạch 7c11db4 trên máy đo
npm run test:plan -- --session cabinrefinebase --workers 1 --baseline --perf P2 --route cabin --conditions cabinrefine
npm run test:changed -- --session cabinrefinebase --workers 1 --baseline --perf P2 --route cabin --conditions cabinrefine
# Bản bàn giao có mã game và test tại 9de7c60
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/09.8A/refinement/hardware.json test-results/hardware-cabinrefine.json
npm run test:hardware -- --queue test-results/hardware-cabinrefine.json --workers 1
```

### Kiểm hồ sơ

Hai bản review (đường dẫn tương đối và HTML đóng gói) kiểm trên Chromium ở 1280 và 390 px, tắt mạng ngoài, Playwright phục vụ tệp trực tiếp bằng route nội bộ. Đã đổi ba cặp, kéo thanh phân cách, chuyển chế độ cạnh nhau, phóng to, chuyển bốn trạng thái ánh sáng, giải mã sơ đồ và phát clip 854 × 480 dài 6,267 s. Đã kiểm hash nguồn ba ảnh D119 và toàn bộ khung clip. [SHA-256](SHA256SUMS) giữ riêng cho thư mục này.

```sh
npm run test:plan -- --mode delta --session cabinrefine --workers 1
npm run test:delta -- --session cabinrefine --workers 1 --reason "Documentation, D91 production evidence and D120 hardware handoff only. Preserve the open D checkpoint."
npm run test:report -- --session cabinrefine
```

Trước yêu cầu gỡ tranh, delta `run-G7nXfU` T0/P0 khớp đầu vào, chỉ tài liệu và bằng chứng. Kiểm tĩnh đạt trong 0,77 s, exit 2 vì checkpoint D vẫn mở. Không gia hạn PASS. Báo cáo phiên ghi 4 lượt thực thi trong 601,658 s, gồm một D, 22 ca browser, 751 lượt unit đạt tính cả C trùng lặp, 2 tệp unit dùng lại và 0 mẫu P2. Thời gian này không gồm chụp ảnh, clip, lập hồ sơ và xem thủ công.

Sau khi gỡ tranh và hoàn tất D trên bản giao, lặp đúng bước tĩnh với đầu vào runtime khớp.

```sh
npm run test:plan -- --mode delta --session cabinrefine --workers 1
npm run test:delta -- --session cabinrefine --workers 1 --reason "Final D91 files and updated handoff after bare mantel. Static documentation only, keep current partial checkpoint."
npm run test:report -- --session cabinrefine
```

`run-qI4shh` · T0/P0 đạt kiểm tĩnh trong 0,84 s. Exit 2 giữ nguyên checkpoint D tại `run-hLPpZI` và 84 ID cần phần cứng. Cả phiên gồm 8 lệnh thực thi trong 1.192,654 s, 3 lượt D tính cả lượt dừng tại lint. Tổng 44 lượt browser trên hai bản, 807 lượt unit đạt kể cả C trùng lặp, 27 lượt tệp unit dùng lại, 2 bước dùng lại, 0 mẫu P2. Đánh giá bản giao theo 94 ID và 521 ca unit ở lượt D cuối.
