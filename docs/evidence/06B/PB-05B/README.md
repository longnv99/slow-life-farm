# PB-05B · Câu tại bến · 16/12/2026

**PARTIAL** · [Giao việc và AC](../../../../phases/06b-interaction.md) · [C01–C14](../../../INTERACTION_MATRIX.md) · [Quyết định D69, D75 và D76](../../../DECISIONS.md) · [So ảnh và video](compare.html)

Bắt đầu từ `git status --short --branch` chỉ có `## main...origin/main`, HEAD và base `0b9d3b33c15b3b665f9e87dd5b0e1f3916bef8b6`. Task sub-phase, scope rod, fishing, hands, scene, audio. Hộp quyết định và lịch vẽ của Lake cũng kéo theo ui và shell. Mốc tích lũy cho toàn 06B vẫn là `0e30cba`. PA-01–04 và PB-01/02 đã có. Ngoại lệ chỉ đến PB-05B khi 06A còn PARTIAL. Chưa vào PB-06.

## Xem chuyển động

| Input | Mốc trước sửa · Lake-B_MUR4SP | Bản sau sửa · Lake-Cl4mOmsi |
|---|---|---|
| Chuột · 1366 × 768 | [Video](before/cycle.webm) · [Mốc](before/events.json) | [Video thả](after/cycle.webm) · [Mốc](after/events.json) |
| Chạm giả lập · 844 × 390 · Hỗ trợ và Giảm rung | [Video](before-touch/cycle.webm) · [Mốc](before-touch/events.json) | [Video giữ](after-touch/cycle.webm) · [Mốc](after-touch/events.json) |
| Chuột · Dây căng rồi chùng ở hai lượt | [Video](before-fail/cycle.webm) · [Mốc](before-fail/events.json) | [Video hai lỗi](after-fail/cycle.webm) · [Mốc](after-fail/events.json) |

- Mỗi video dùng trang preview production và context Chromium riêng. Đến bến bằng W hoặc joystick, chọn cần, giữ để lấy lực rồi nhả, bấm khi cắn, luân phiên nhả trên 66 và thu dưới 39 theo meter. Lượt đứt giữ liên tục, lượt tuột thả ngay. Không dùng save của người chơi. Ảnh JPG lấy trực tiếp từ trang. Nhật ký gồm thời điểm yêu cầu ảnh theo performance.now, mắt đọc từ viewMatrix chính, HUD và lỗi JS. Ảnh có thể trễ một số frame. WebM không có âm. Thời gian quay tách khỏi P2.
- [Kịch bản quay](capture.txt) trong test-results dùng seed 751 cho Math.random trên trang và giới hạn dải 0,17–0,30 từ lúc nhả tới lúc giật để chủ động lấy mẫu rô phi. Ảnh hưởng cả nguồn ngẫu nhiên trình duyệt trong game. Thời điểm input, cự ly, vị trí dừng và kích cỡ cá có thể khác. Dùng [test domain với seed 89](../../../../tests/unit/fishing.test.ts) để so phần thưởng chính xác, không suy từ hai clip. Các bài G02/G05/G06 chạy bằng input bình thường, không giới hạn nguồn ngẫu nhiên.
- Thử hình lần đầu thấy [cá dừng sát mặt hồ](trial/paused.jpg) vì Canvas chỉ vẽ theo yêu cầu khi chờ quyết định. Yêu cầu vẽ thêm trong lúc nâng rồi nghỉ. [Ảnh khi thu gần](trial/blocked.jpg) cho thấy tay trái có lúc che phao. Dịch tư thế theo cự ly và độ lệch hướng. [Vòng máy](trial/guide.jpg) từng lệch đầu dây vài pixel. Dùng chính biến đổi của vòng và kiểm lại từng mẫu. Không can thiệp góc ngắm hay ray chọn.

## Đối chiếu hành vi

| ID | Minh chứng và giới hạn |
|---|---|
| C01 | [Đứng ở bến](after/idle.jpg), G01 biên bờ, trên không, hướng ngược và vật cản. G02 kiểm khóa di chuyển. |
| C02 | [Tay lấy đà](after/charge.jpg), G01 giữ 1,5 giây và chặn ở 25 m. G05 mất capture hoặc blur khi lấy lực. |
| C03 | [Vẩy cổ tay](after/cast.jpg). [Unit](../../../../tests/unit/hands.test.ts) so 61 mẫu trên từng cung 3 và 25 m, khoen và phao. G01 thử hướng vướng bờ. |
| C04 | [Chạm nước](after/splash.jpg). Cùng arc, điểm cuối và tâm gợn. Hiệu ứng cuối ở 09.4. |
| C05 | [Chờ](after/wait.jpg) và [cắn](after-touch/bite.jpg). Phao chìm, đổi chữ, tay rời tư thế nghỉ ngay cả khi Giảm rung. Rung vật lý chưa đo. |
| C06 | [Giật cần](after/strike.jpg), G02 cửa sổ 4/7 giây và G06 trễ khi quay lại từ sổ. |
| C07 | [Thu](after/wind1.jpg) và [nhả](after/ease.jpg). Tại 30/60/90/144 Hz giả lập kiểm hơn một vòng, sai số tâm núm dưới 0,01 mm, đầu dây tại vòng, khuỷu, tay phải dưới cán, dừng khi ngắt, giữ núm khi nhả. Kiểm khoảng cách chiếu theo mẫu đỉnh lưới tay trái ở 1,8 m, hướng thẳng, pitch −0,43 rad. Chưa bao quát mọi góc. |
| C08 | [Vùng và nới dây](after-touch/ease.jpg). Lực, độ căng, surge và side cùng điều khiển tay, cần, dây, phao, lưng cá và sóng. G03 đối chiếu 4 loài, điều kiện nước và Assist. 09.4 duyệt model và hiệu ứng cuối. |
| C09 | [Căng](after-fail/snap-danger.jpg), [đứt](after-fail/snap.jpg), [chùng](after-fail/slip-danger.jpg), [tuột](after-fail/slip.jpg). G02 kiểm 2/3 giây, Assist gấp đôi, reset ngưỡng và nhật ký rỗng. |
| C10 | G06 chuyển slot lúc lấy lực, hủy trong lúc chờ và reload lúc bay. Không phát lại lượt dở. |
| C11 | [Nâng](after/lift.jpg), [đỡ](after/land.jpg), G05 khóa khi ghi và reload đúng ID, [unit giao dịch](../../../../tests/unit/fishing.test.ts) cùng seed khi không vẽ và 5 tick mỗi frame. |
| C12 | [Giỏ](after-touch/drop.jpg). Chỉ phát một cue sau ghi, từ chối đúp, FISH-05 đầy túi, SAVE-01 cất bớt rồi giữ. |
| C13 | [Buông](after/release.jpg) và [gợn nước](after/wake.jpg). Không tăng túi, giữ kỷ lục. Ghi lỗi giữ pending, không có cue thành công. |
| C14 | G06 mở sổ trong Bite 4,2 giây, quay lại đúng pha. G05 kiểm lại sổ sau quyết định. Phần UI cuối ở 10.3. |

## Kiểm thử D71 và D75

Node 22.14.0, npm 11.6.4. [Plan](final-plan.txt), [collection](list.txt), [selector thử riêng](strategy.txt), [unit bàn tay](first-unit.txt), [ba ca quyết định](outcomes.txt). Trước sửa plan 75 tên khớp với 1.427 giây. Sau khi nối Lake, UI và âm, T2 Extended, 79 ca khớp với 1.458 giây Chromium theo log PB-05A, chưa gồm build, khởi động và P2. Chọn một worker vì khoảng 1,4 GiB RAM trống. Plan/list chỉ xác định phạm vi.

```powershell
npm.cmd run test:plan -- --baseline --perf P2 --route dock --conditions pb05b-dock-local-ac --workers 1
npm.cmd run test:changed -- --baseline --perf P2 --route dock --conditions pb05b-dock-local-ac --workers 1
npm.cmd run test:plan -- --task sub-phase --base 0b9d3b3 --scope rod,fishing,hands,scene,audio --perf P2 --route dock --conditions pb05b-dock-local-ac --workers 1
npm.cmd run test:changed -- --task sub-phase --base 0b9d3b3 --scope rod,fishing,hands,scene,audio --perf P2 --route dock --conditions pb05b-dock-local-ac --workers 1 --list
npm.cmd run test:changed -- --task sub-phase --base 0b9d3b3 --scope rod,fishing,hands,scene,audio --perf P2 --route dock --conditions pb05b-dock-local-ac --workers 1
```

- Lệnh `--list` mất 6,61 giây, 79 ca trong 15 file, 7 độc quyền. [Lượt đầu](t2-first.txt) run-4JXtAW mất 1.219,18 giây, exit 1. Static, test:strategy 29/29, typecheck, lint, Vitest 184/184 trong 12 file và build qua. Lake-Cl4mOmsi 1.051,26 kB, gzip 296,39 kB, Vite còn cảnh báo chunk >500 kB. Playwright thường 71/72 trong 1.168,5 giây. Chưa chạy nhóm độc quyền và P2 ở lượt này.
- **FAIL đầu** tại [depth](../../../../tests/browser/depth.spec.ts) khi căn lại x = 25 sau khi thu 6 trứng vịt và quay về cổng gà. [Ảnh lỗi](trial/duck.png) thiếu trace vị trí. centerAisle kiểm trước mỗi lần trong bốn lần căn, không đọc lại sau bước cuối. Chưa đủ để kết luận lỗi do thời điểm nhả phím. Chạy đối chứng riêng với bản gốc lưu lại bằng Playwright Chromium, `-g "duck eggs and yard at capacity" --trace on --reporter=list` với config trỏ preview đến bản gốc. [Qua 50,1 giây](control.txt), [x từ 24,56417 đến 24,83800](trial/duck-base.json) lọt ngưỡng 0,24 m. Giữ PB05B-02.
- [Kiểm lại](t2.txt) run-sapYpC cùng cờ, 614,86 giây, exit 0. Không sửa mã, ngưỡng hoặc timeout giữa hai lượt. Static và collection mới. Tái dùng PASS test:strategy, typecheck, lint, Vitest, build và 71 Chromium của run-4JXtAW. Ca vịt qua 43,3 giây. Bảy ca độc quyền qua trong 329,4 giây. Tổng cộng đủ 79/79 Chromium qua hai lượt. P2 sau sửa đo mới trong ba tiến trình lần lượt 77,7 / 78,4 / 78,0 giây.
- G05 chuột 40,3 giây, đổi giữ/nhả 10 lần. [Đang thu](g05/fight.png) · [Đỡ cá](g05/caught.png) · [Sổ](g05/journal.png) · [Dữ liệu](g05/metrics.json). Sau reload, nhấn đúp giữ rô phi #1, 31,3 cm / 0,87 kg. Đúng một cá trong túi, kept = 1. G05 chạm giả lập 39,2 giây, 8 lần đổi. [Đang thu](g05/touch-fight.png) · [Đỡ cá](g05/touch-caught.png) · [Sổ](g05/touch-journal.png) · [Dữ liệu](g05/touch-metrics.json). Sau reload, thả rô phi #1, 32,1 cm / 0,94 kg. Túi và kept = 0, còn kỷ lục. Cả hai đều ghi nhận 2 lần tạo dao động âm thanh.
- **PASS trong phạm vi tự động** cho các hành vi C01–C14 nêu trên, hồi quy FISH-01–05, SAVE-01–05 và đồng hồ nông trại trong bộ được chọn. Giữ FSM, quy tắc input, cân bằng, số lần sinh thưởng, v5 và fixture cũ. Quyết định D76 dùng hoạt ảnh tại bến khi còn lượt câu trên màn hình. Khi reload ở hiên chỉ cho xử lý thẻ cá chờ. Không dựng lại lượt hoặc phát âm quyết định lần nữa sau khi tải.

## Chi phí tại bến

Windows 11 Home Single Language, Intel Iris Xe 30.0.101.3111, hệ điều hành báo 59 Hz, trạng thái pin 2, Chromium 160.0.8195.19 headless ANGLE D3D11, 1366 × 768 DPR 1. Cùng máy, cờ GPU theo [cấu hình](../../../../playwright.config.ts), cùng mã `pb05b-dock-local-ac`, farm mới mặc định, camera ban ngày. Chưa có preset phát hành. CPU lấy mẫu trước khi chạy 26% / 18%, tải nền có biến động. Chưa đo nhiệt, tải GPU hệ thống hoặc tần số màn thực. [Tuyến dock](../../../../tests/performance/route.ts) đi từ hiên bằng W, chờ 3 giây, chọn cần, 3 lượt 60 giây mỗi bản. [Log mốc](base.txt) exit 0 trong 291,89 giây, tái dùng build, đo mới tại run-vh235C. [JSON trước](before/dock-P2.json). G05 và video là bằng chứng thao tác riêng.


[JSON sau](after/dock-P2.json) có cờ `repeated >100ms frames`. Từng lượt có FPS trung vị 59,88, draw trung vị / đỉnh 47 / 47. Heap là usedSize qua CDP ở hai đầu, có thể bị ảnh hưởng bởi thu gom rác.

| Bản · lượt | FPS trung bình | p95 / p99 ms | Max ms | >50 / >100 ms | Heap MiB |
|---|---:|---:|---:|---:|---:|
| Trước 1 | 49,47 | 33,4 / 50,0 | 116,7 | 21 / 1 | 36,67 → 38,59 |
| Trước 2 | 59,82 | 16,8 / 16,8 | 116,7 | 1 / 1 | 36,90 → 31,99 |
| Trước 3 | 58,55 | 16,8 / 16,8 | 283,3 | 8 / 5 | 28,82 → 48,58 |
| Sau 1 | 59,89 | 16,7 / 16,8 | 66,6 | 1 / 0 | 17,24 → 15,80 |
| Sau 2 | 59,87 | 16,8 / 16,8 | 133,3 | 1 / 1 | 30,03 → 16,65 |
| Sau 3 | 59,70 | 16,7 / 16,8 | 133,3 | 1 / 1 | 31,44 → 28,14 |

Trung vị FPS trung bình 58,55 → 59,87 (+2,25%), p95 16,8 → 16,7 ms, p99 16,8 → 16,8 ms. Tổng >50 ms 30 → 3, >100 ms 7 → 2. Biến thiên lớn trên bản gốc. Chưa thể quy cải thiện cho rig. Mốc cuối từng khoảng >100 ms tính từ đầu cửa sổ đo, đơn vị ms, độ dài trong ngoặc.

- Trước 1 khi đứng yên 25.782,4 (116,7). Trước 2 đầu lượt chọn cần 233,4 (116,7). Trước 3 khi đứng yên 4.266,5 (150,1), 5.033,1 (283,3), 5.833,1 (266,7), 5.983,1 (100,1), 6.283,0 (133,3).
- Sau 2 và 3 đầu lượt chọn cần, lần lượt 249,9 (133,3) và 233,3 (133,3). Chưa đạt xác nhận pacing.
- Cửa sổ G05 khoảng 10,016 giây tính từ khi chờ cá, gồm cả chụp ảnh trong ca. Chuột 59,20 FPS trung bình, chạm giả lập 59,90. Cùng trung vị 59,88 và p95 16,7 ms. Max 133,4 / 33,4 ms, >100 ms 1 / 0, draw 66 / 83 và 64 / 83. Không có timestamp khung dài của mẫu này để quy cho hành động. Chỉ P2 tại lúc chọn và đứng cầm cần có đủ ba lượt đối chứng.

### Chẩn đoán đổi dụng cụ · PB05B-03

[Mã đo](slot.txt) chạy riêng sau P2, trên Chromium mới cho từng bản, cùng viewport, W tới z < −18,2 rồi nghỉ 3 giây. Bấm 6, kiểm Idle, đợi 800 ms, bấm 1, kiểm HUD ẩn, đợi 500 ms. Đếm lần có khoảng rAF trên 100 ms giao với 800 ms đầu từ keydown 6. Ghi khoảng >40 ms với độ chính xác 0,01 ms, Long Tasks và một số lời gọi WebGL >3 ms. [Gốc rồi mới](slot.json), sau đó [mới rồi gốc](slot-reverse.json) vì độ chênh lớn ở lượt đầu. Không quay cùng phép đo. Không cộng vào P2.

| Thứ tự | Thấy HUD lần đầu ms | Chọn cần có khoảng >100 ms | Max lần đầu ms | Trung vị max 9 lần tiếp ms |
|---|---:|---:|---:|---:|
| 1 · Gốc | 2.442,2 | 5/10 | 100,0 | 116,7 |
| 2 · Mới | 3.608,5 | 10/10 | 1.499,9 | 266,6 |
| 3 · Mới | 4.955,3 | 10/10 | 833,3 | 216,6 |
| 4 · Gốc | 4.994,8 | 10/10 | 516,7 | 216,7 |

**FAIL về độ đều khi đổi cần.** Cả 40 lần đều vào Idle và bỏ cần được. Mốc HUD và độ dài khung biến động mạnh ngay trên bản gốc. Khi đảo thứ tự, chênh mốc HUD và chín lần chọn lại thu hẹp. Lần đầu vẫn có nguy cơ chậm hơn trên bản mới. Lượt 2 có khoảng 1.499,9 ms còn kéo qua lúc bấm 1. Long Task lớn nhất trên hai lượt mới dài 77 ms. Có lần getProgramInfoLog mất 69,9 ms, chưa giải thích được khoảng dài nhất hoặc chín lần sau. [PB-01](../PB-01/README.md) cũng đã gặp 29/30 lần ở cả hai bản theo cửa sổ đo khi đó. Chưa xác định phần tăng riêng do rig. Giữ PB05B-03 mở cho thao tác này và đối chiếu trên cấu hình đích. [Backlog 11.0](../../../../phases/11-qa.md) nhận phần trace CPU/GPU, shader, trình duyệt và tick bỏ.

## Duyệt hình và phạm vi còn thiếu

- [Phát lại](playback.json) 6/6 WebM trong Chromium và kiểm 40 đường dẫn tài nguyên của trang so sánh. Khi trích mẫu từ file cục bộ, canvas chặn toDataURL. Đã chụp vùng hiển thị sau khi tua thay cho xuất pixel bằng API đó. Các bản quay gốc giữ nguyên. Bản mới dài 38,20 / 38,04 / 41,16 giây. Mẫu cho thấy tay trái theo núm, tay phải đỡ dưới cán, phao gần vẫn thấy khi cá kéo mạnh, tay đỡ cá bên trái hộp chọn và có gợn sau khi thả. Ở 844 × 390, thanh dụng cụ che một phần đáy giỏ. Xem [PB05B-01–03](../../../KNOWN_ISSUES.md).
- **UNVERIFIED** về tiếp xúc da ở mọi góc và cỡ cá, chuyển hướng nhanh, màn dọc, độ thoải mái, âm loa, rung và máy thật. Cần playtest thường và Giảm rung. Chưa phân tách CPU/GPU ms, độ trễ từ input đến hình, tick bỏ, tải lạnh theo giao thức phát hành, stress, soak hoặc leak. Giữ PA02-01 vuốt giả lập 60 Hz FAIL và mọi issue, ngưỡng cùng điều kiện nghiệm thu trước đó. 06A và 06B còn PARTIAL. Dừng trước PB-06.
