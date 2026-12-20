# Từ bến về nhà · 09.8B Exterior Overhaul

[So sánh và clip H01](review.html) · [Neo D120](../09.8A/refinement/LAYOUT.md) · [Giao việc](../../DECISIONS.md#d121) · [Phần cứng](../../DECISIONS.md#d122)

**VA-08B PARTIAL** · Chủ dự án đã duyệt mỹ thuật 09.8A Refinement sau PR #12. Bản B chờ duyệt riêng. Development Acceptance giới hạn ở thay đổi ngoại thất và bằng chứng Cloud. Release Acceptance chưa đạt. Không đóng VA-08 hay VA-08A, không triển khai C.

## Mặt bằng và tầm nhìn

- **Một vỏ nhà.** Sàn thế giới 0,48 m, X ±5, Z 2…10. Dốc mái 0,52, nóc Y 6,20 trên sàn, mái hiên tâm (0, 0,08), pitch −0,09. Ván đứng, vì kèo trước, diềm và lớp ngói theo chính mái đó. Giữ vùng Shelter và chuyển âm mái. Trục H08 (4,36, 4,04) xuyên lên miệng Y 6,74. Đèn treo ở (3,58, 2,57, 1,51) dùng cường độ đèn H04, không thêm đèn điểm.
- **Từ bến nhìn về +Z.** H01 bên trái kính, tâm X 2,18, trục X 3,10 tại Z 2,15. Kính Z 2, X −3,58…0,82, Y 0,56…3,06. Giữ cả ba đố D120. Nhìn thấy đệm H05, đèn bàn, sofa, bếp và bàn ăn thật. Củi dưới bàn H07, đèn treo và giỏ trên vùng ghế hoặc hàng rào. P07 giữ (0,0). Đèn cột H04 vẫn tương tác ở (1,26, −1,8). Dùng thân chậu cao 0,72 m và chân cột rộng 0,35 m cho collision.
- **Bậc.** X −1,54…1,02, Z −2,92…−2. Hai mặt rộng 2,56 m, sâu 0,46 m, Y 0,075 và 0,15. Đoạn dốc về sàn dài 0,94 m theo Z, góc 9,07°. Bước ngang lớn nhất 0,15 m. Cùng dữ liệu cho mesh và groundAt. Đá lát sát nền, cỏ ở mạch, giữ đường đất cắt ngang. Nhiễu ở mép đá chỉ ảnh hưởng hình.
- **Từ nhà nhìn về −Z.** Hạ chậu và cụm hoa gần trục đi bộ, giãn dải phía bờ. Từ ghế thấy mặt nước hai bên bến rõ hơn. Từ gối vẫn chỉ có dải nước hẹp do bờ và đồ trong nhà. Giữ mắt H06 (2,23, 1,14, 9,30), yaw 0,281 và pitch 0,016. Chân trái/phải X 1,545 / 3,695 tại Z 8,51. Ưu tiên lối vào, dự phòng tâm X 1,35 / 3,89. Không đổi H17, góc khởi động hoặc save v6.

## A–C · Đối chứng và sửa lỗi

Session `porch098b`. Base sạch `c17eec94cd6bc4743335d58ecec743de65b67815`. Giữ base tích lũy 09 là `aca5bf1`. A dự tính T2 Extended, P2 porch, 106 ID Chromium, tối đa 23 mới, 0 tái dùng, 87 cần máy thật gồm 4 probe giao nhau. D107 873 s, PB05A 1.458 s cho 79 ID khớp. D thêm scope movement vì có mặt đỡ mới. Không chạy T3 hay lấy mẫu P2 trên phần mềm.

- T1/P0 `run-0ZwjHi` 141/143 trên movement, surroundings, fixtures, graphics, world. Ca mới đổi chiều không phanh lệch 0,6404 m, vượt 0,55. W04 thiếu tiếng đất. `run-I2qe5J` 30/31 trên hai suite liên quan sau khi dừng 18 tick và để lại lối giao. Còn W04 vì cú nhảy vượt giao lộ. Trace đáp tại Z −6,161. Đảo chiều uốn mạch đá về phía bậc lệch trái. `run-L3A9Dm` đạt đúng W04 với ngưỡng cũ. Hai lệnh nhập sai scope weather và bộ lọc name với hai suite đã bị CLI từ chối trước khi chạy.
- Phát hiện hằng số nguyên trong GLSL ở giao lộ khi kiểm production. Xuất số thực, kiểm lại shader trên Chromium. Ảnh thử đầu cho thấy giỏ treo bị khuất hoa. Dùng cụm hoa có LOD, thêm đèn treo. Clip `5708dae` lộ sáng ở hai góc trên cánh. `ba6ddd1` chỉ thay tiết diện nẹp và đà, mép chặn Z 2,0545 trước cánh đóng Z 2,075. Ghi lại clip và ảnh giao trên mã đã sửa.
- Hai hành trình chẩn đoán `5708dae` dùng input bàn phím trong mưa và cần chạm giả lập ban đêm. Không gán lại vị trí. Hướng ngắm qua API input, thao tác E hoặc nút chạm. Đi P07 → bến Z −17 → hiên → mở cửa → phòng → H06 → ra bến. Cả hai trở lại (1,369, 8,392) sau khi dậy. Bấm reset bằng chuột hoặc chạm về (0,0) ở tick 2362, giữ cửa mở. Không lặp sau thay nẹp tĩnh. Clip cuối ghi liên tục 45 khung, Low 854 × 480, 4 tick/khung, 15 hình/giây, H01 từ Z 0 đến 4,019. Không dùng các lượt này thay PASS thời gian thực.

### Tái hiện D91

Chromium 156.0.8078.79, ANGLE SwiftShader, seed 808, DPR 1, FOV 70°, 1366 × 768 cho tất cả ảnh. Vite preview trên loopback. Bốn cặp cùng pose, tick, ánh sáng, fixture, kích thước, preset Medium và thời tiết. Hai ảnh từ phòng kiểm lại D120, sáu ảnh khác tách đêm, mưa, khói và preset. Giữ PNG thử tại test-results, chuyển ảnh chọn sang WebP chất lượng 91. Không chỉnh nội dung. Mỗi lệnh dùng dist của revision tương ứng. Chuẩn bị script trước khi đổi revision.

```sh
mkdir -p test-results/b
patch -o test-results/b/orig docs/evidence/09.8A/replay.mjs < docs/evidence/09.8A/refinement/replay.patch
patch -o test-results/b/replay.mjs test-results/b/orig < docs/evidence/09.8B/replay.patch
# Sau npm run build ở từng mốc
# c17eec9
node test-results/b/replay.mjs baseb day
# 5708dae
node test-results/b/replay.mjs cabinb walk,touch
# ba6ddd1
node test-results/b/replay.mjs sealed clip,day,night,flue,wet,low,high,main
ffmpeg -framerate 15 -i test-results/cabin/sealed/frame-%d.png -an -c:v libvpx-vp9 -threads 3 -crf 28 -b:v 0 -pix_fmt yuv420p threshold.webm
```

## Chi phí production

[Đếm pass, ma trận, WebGL, hash và kích thước dist](cost.json) · [Clip và hai hành trình](motion.json). Bảng theo thứ tự chụp, c17eec9 → ba6ddd1. Mỗi hàng gồm mọi draw trong khung, kể cả bóng và gương khi được cập nhật. Buffer là byte WebGL đang được theo dõi, gồm vertex, index và instance. Texture tính texStorage2D cùng mip, D24 tính 4 byte mỗi texel. Không bao gồm căn hàng của driver. MB thập phân.

| Medium 17:08 | Draw | Tam giác | Buffer MB | Texture MB hai bản | Chương trình |
|---|---:|---:|---:|---:|---:|
| Bến | 210 → 208 | 1.924.307 → 1.977.419 | 9,891 → 9,921 | 27,57 | 68 → 66 |
| Lối đá | 120 → 119 | 1.250.894 → 1.280.920 | 9,981 → 10,010 | 27,92 | 68 → 66 |
| Cận hiên | 102 → 101 | 1.264.498 → 1.312.462 | 9,981 → 10,010 | 27,92 | 68 → 66 |
| Gối H06 | 116 → 115 | 1.175.418 → 1.210.966 | 9,990 → 10,020 | 27,92 | 68 → 66 |
| Ghế H05 | 118 → 117 | 1.610.201 → 1.663.725 | 9,990 → 10,020 | 27,92 | 68 → 66 |

- Bến gồm 30 draw bóng, 88 → 87 draw gương, 92 → 91 draw màn hình. Cận hiên có 30 draw bóng, không cập nhật gương trong khung. Cả năm góc tăng 29.740 byte buffer, không tăng số geometry hoặc texture được theo dõi. Dùng instance chung, không sao chép khối nội thất đã đóng gói D120. Cận hiên tăng 47.964 tam giác (3,79%). Đánh đổi chính là thêm kết cấu và hoa trong các batch dùng chung.
- Tại phòng ở tick 185, đối chiếu [D120](../09.8A/refinement/README.md), 141 → 140 draw, 6.848.481 → 6.878.221 byte. Các góc độc lập trên bản B gồm cận hiên Low 17:49 100 draw, High 12:00 101 draw, Medium 21:00 101 draw. Mưa góc rộng 187 draw, 214 đoạn mưa và tia nước. Không suy ra đỉnh của tuyến từ các mẫu này. Giữ trần 120/220/350.
- Tại (3,84, −8,98), diện tích chiếu của kính chính bằng 2,078% khung. Hộp kín chỉ raster mặt trước từ mỗi hướng, cửa động một tấm hai phía một pass. Không thêm reflection. Tổng diện tích 9 quad khói gồm phần chồng nhau là 1,187% lúc 21 giờ, 1,195% lúc mưa, 0 khi tắt H08. Đây là ước tính hình học trước depth test và che khuất, chưa có bộ đếm fragment GPU. Không trừ trực tiếp draw bật/tắt vì hai khung khác lịch gương. Dùng lại nhóm hạt loại khỏi gương, không tăng dung lượng. Reduced Motion ẩn hạt. Độ ướt theo cùng đồng hồ khô và Shelter. Ván tĩnh vẫn lấy mẫu tâm nên rìa bậc giao mép mái có thể chuyển độ ướt theo cả thanh.
- Dist 2.052.079 → 2.059.114 byte. JS thô 1.614.398 → 1.621.433 byte, gzip Vite 496,66 → 499,41 kB. Transfer ở bến 914.266 → 916.962 byte. Vite còn cảnh báo chunk lớn. Chưa đo compile time, RAM/VRAM đỉnh, thời gian GPU, latency, stress, soak hoặc giải phóng driver sau hủy cảnh.

## D và E · Kiểm theo tác động

```sh
npm run test:plan -- --session porch098b --workers 1 --task sub-phase --base c17eec9 --scope scene,world,hands,decor,movement --perf P2 --route porch --conditions porch098b
npm run test:changed -- --session porch098b --workers 1 --task sub-phase --base c17eec9 --scope scene,world,hands,decor,movement --perf P2 --route porch --conditions porch098b
```

### Truy vết

- D `run-o9Z3Wl` tại `ba6ddd1`, exit 1 sau 31,52 s. 81/81 kiểm thử công cụ, typecheck và lint đạt. 524/525 unit. P01–04 tại camera.test.ts:65 báo 0,0574334 m > 0,009 m. Từ P07 chạy thẳng nay gặp bậc, phép trừ cũ tính cả độ trễ P05 khi cơ thể đổi cao độ vào nhún bước. `6076f51` chỉ sửa test. Giữ đối chứng đường phẳng và tách độ trễ bằng đáp ứng mũ của chiều cao nền trên đường thật. Giữ giới hạn 9 mm và mọi ngưỡng cũ. C `run-5Us1Y7` đạt cả hai ca. [Lỗi unit ban đầu](unit-failures.json).
- D delta `run-5Fe1Tc` tại `6076f51`. Runner chưa cấp receipt cho nhóm unit trượt. 81 kiểm thử công cụ, typecheck, lint, 526/526 unit trong 27 tệp và build đạt. Hash bảy tệp dist khớp bản ghi D91. Chromium 1 PASS khởi tạo và 2 FAIL khi walk timeout 12 s, [đối chứng](interrupted/control.json) tick 55 Z −1,889. Trước nhóm integrity, Vite phát hiện PID 9407 còn giữ khóa preview. Dừng sau 155,08 s, exit 1. [Trạng thái từng ID](interrupted/results.json) · [Queue trung gian](interrupted/hardware.json), không chạy thay cho queue cuối.
- Đã kiểm báo cáo phiên, checkpoint, PID 9407 zombie không có con, cổng 4173 trống và không còn runner.lock. Chuyển duy nhất khóa Vite tương ứng vào log. Dùng hàm thu hồi tiến trình theo [Cloud](../../CLOUD_DEVELOPMENT.md), không bỏ qua khóa. Giữ nguyên hash, trình duyệt, worker và ngưỡng. Đặt reason cho nhóm preview bị gián đoạn. Hai probe trước đó vẫn timeout trong điều kiện mới. Không chạy lại để lấy PASS.

```sh
npm run test:targeted -- --session porch098b --workers 1 --suite tests/unit/camera.test.ts --name 'P01–04 bounds' --reason 'Separate the exponential P05 step response from P01 bob at the new porch. Verify the original 9 mm ceiling on both the original flat control and real route.'
npm run test:plan -- --mode delta --session porch098b --workers 1
npm run test:delta -- --session porch098b --workers 1 --reason 'Only camera.test.ts changed after the failed D measurement. Both the flat control and the stair route now enforce 9 mm bob separately from P05 step easing. Complete the pending build and unexecuted browser IDs with valid receipts.'
npm run test:report -- --session porch098b
npm run test:plan -- --session porch098b --workers 1 --task sub-phase --base c17eec9 --scope scene,world,hands,decor,movement --perf P2 --route porch --conditions porch098b --resume
slow_life_cloud_run npm run test:changed -- --session porch098b --workers 1 --task sub-phase --base c17eec9 --scope scene,world,hands,decor,movement --perf P2 --route porch --conditions porch098b --resume --reason 'Previous Vite PID 9407 remained a zombie after pilot. Verified no children and port 4173 free, archived only its stale lock. Run under documented Linux child subreaper to check whether process accumulation affects walk progress and permit preview handoff to the pending integrity and independent groups. Keep pilot failures.'
```

**D cuối · run-XJKg5j** · 492,69 s, exit 1. Giữ 27 tệp unit (526 ca), kiểm công cụ, typecheck, lint, build và khởi tạo Chromium từ run-5Fe1Tc. [106 ID](results.json) gồm **10 PASS, 1 CACHED_PASS, 11 FAIL, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE, 0 UNVERIFIED**. Chạy 21 ID, không cộng hai probe lặp vào tổng. P2 không có mẫu.

| AC và ID | Bằng chứng trong phạm vi | Phần còn mở |
|---|---|---|
| WORLD-01–04, VA-03/07, P05–07/09, H01–08, LIFE-05 | Unit world, movement, target, camera, hands, fixtures và kiểm production nêu trên. H01 đóng/mở, hai hướng qua kính, chân H06, P07 và ấm trà dùng cơ chế cũ. | Hành trình thời gian thực, cắt xa hai chiều, thao tác chuột, chạm và giữ trên thiết bị thật. |
| VA-08/08B, ENV-06, W05–08/13 | Unit surroundings, audio, weather, graphics. Kiểm tia mưa xiên, vùng che chồng nhau, khô dần, mười chu kỳ, bộ nhớ hạt và disposal trên ba preset. Ảnh khói H08 hai trạng thái, clip ngưỡng cửa. | Duyệt hình, nghe âm mái hai hướng, kiểm nhấp nháy và mép ướt khi di chuyển trên máy thật. |
| SAVE, FISH, farm clock | Unit đạt. Chromium qua bảo toàn farm hỏng, FISH-05 đầy túi, LIFE-02, SAVE-01 cất đồ, tải lại và giữ một cá, WebGL2 hai kích thước, fallback WebGL2/settings, W01 và W10. | Giữ mọi lỗi và bước chưa chạy. Chưa kết luận an toàn phát hành. |

[11 lỗi theo ID](failures.json) đều đã FAIL tại D120. PB-02 và P08 hết 12 s tại support.ts:104 trước tương tác đích. [Đối chứng](control.json) HUD 5.525 ms, W khi ready ở tick 5, tick 55 đạt Z −1,900, không lỗi console. D108 chặn 42 ca chung điều kiện. Chín FAIL inventory ở locator.click 15 s, gồm pending v5, previous, beforeReplace, export/import, IndexedDB, phục hồi, lưu tay và hai tình huống nhiều tab. Giữ FAIL độc lập với phân loại máy. Chưa xác nhận lỗi chức năng mới, mất dữ liệu hay nhân thưởng. Nếu tái hiện, chặn luồng liên quan và xử lý ngay, không hoãn theo D122.

### E · Bàn giao

[Queue cuối](hardware.json) cho mã và test tại `6076f51`, 96 ID, 17 ưu tiên. Queue gồm cả probe cần đối chứng. Tại [Phase 11](../../../phases/11-qa.md#va08b) xác minh Chromium GPU thật, ưu tiên Iris Xe. Cùng máy, nguồn, Hz, viewport, DPR, preset, fixture, xoay hiên và warm-up, P2 3 × 60 s mỗi bản, không quay clip. Giữ remaining.json nếu chỉ bù một phần. Desktop và Android/iOS thật kiểm các ID trên, nhất là phản hồi lần đầu và lặp lại, Reduced Motion, FOV biên, đổi preset, kẹt cánh khi lùi chéo, hai lối giường, góc kính và đèn tối. Không nhập queue từ D117 hay D120.

```powershell
# Base sạch c17eec9
npm run test:plan -- --session porch098bbase --workers 1 --baseline --perf P2 --route porch --conditions porch098b
npm run test:changed -- --session porch098bbase --workers 1 --baseline --perf P2 --route porch --conditions porch098b
# Trên bản giao cùng hash nguồn
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/09.8B/hardware.json test-results/hardware-porch098b.json
npm run test:hardware -- --queue test-results/hardware-porch098b.json --workers 1
```

Review HTML dùng liên kết tương đối. Chính sách Chrome chặn file:// trong môi trường này. Kiểm offline bằng route nội bộ phục vụ đúng tệp, 390 và 1280 px, không tràn ngang. Đổi đủ bốn cặp ảnh, điều khiển thanh chia, xem cạnh nhau, phóng to, đổi sáu trạng thái, phát WebM 3 s. Kiểm hash của ảnh gốc và 45 khung trước khi mã hóa. [Hash hồ sơ](SHA256SUMS).
