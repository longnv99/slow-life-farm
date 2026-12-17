# Phase 08 · Nghiệm thu tích hợp 08A–08D

17/12/2026 · **PARTIAL** · [D84](../../DECISIONS.md) · `int08-1217`. Nhánh main sạch lúc nhận, từ `a67ba2e` (Lake-C-G9I-BG) đến `3c381a5` (Lake-Dx7u5AwA). Node 22.14.0, npm 11.6.4. Không thay world v6, settings v1, schema, dependency hoặc ngưỡng. [Điều kiện](../../../phases/08-environment.md) · [AC](../../ACCEPTANCE.md) · [Ma trận](../../INTERACTION_MATRIX.md).

## Đồng bộ và hồi quy

| Gate | Kết quả và giới hạn |
|---|---|
| ENV-01, S07 | PASS tự động. [FixedLoop và FarmSession](../../../tests/unit/environment.test.ts) ở 1×/2×/4×, [pause, ẩn, offline và mở lại](../../../tests/browser/environment.spec.ts). Chỉ giây active cấp tiến trình, mất mạng vẫn chơi, trở lại không bù. Chưa kiểm hệ điều hành đóng cưỡng bức khi ghi. |
| ENV-02–03, F13, A09, C04–08 | PASS tự động. [Lake](../../../src/render/Lake.tsx) lấy một mẫu mỗi tick. [Phiên](../../../src/farm/session.ts) giữ Water cho angle. Cây ngoài nhận mưa, luống kính vẫn mất ẩm, đàn nhận night/rain. Giữ loài và thời gian chờ khi phao đã chạm nước, lấy lại mẫu khi cắn, cố định lực lúc kéo. Đổi giờ và mode không tua growth hoặc giờ nghỉ. Độ ướt hình tách khỏi tưới. |
| ENV-04–05, W09–12 | PASS tự động. [Dịch vụ](../../../src/core/weather.ts) kiểm chu kỳ 15 phút khi active, timeout 8 s, mẫu quá 60 phút, offline, denied, thu hồi quyền giả lập và kết quả muộn. Hủy qua AbortController, kiểm generation sau parse và id của callback vị trí. [Adapter](../../../src/core/meteo.ts) chỉ lưu mẫu Đà Lạt đã lọc. Local làm tròn tại máy, Creative dùng bộ nhớ riêng. [Unit](../../../tests/unit/weather.test.ts) và [Chromium](../../../tests/browser/weather.spec.ts). |
| ENV-07, W09 | PASS Live Đà Lạt theo [08B Chrome](../08B/chrome.json) và [Edge](../08B/msedge.json), mỗi trình duyệt một HTTP 200, không có lỗi trang. `git diff c90b486 3c381a5 -- src/core src/ui/Weather.tsx tests/browser/weather.spec.ts` rỗng. Giữ lượt live của tính năng này, không tính thành test lại bản mới hay quyền Local thật. Kiểm điều kiện sử dụng và ghi nguồn trước release theo [manifest](../../ASSET_MANIFEST.md). |
| ENV-06, H04, W05–08, W11 | PASS phần tự động, **UNVERIFIED trải nghiệm**. [Atmosphere](../../../src/world/atmosphere.ts) chuyển trời trong 14 s active, thấm 18 s, khô 26 s. Âm bám mức trình diễn, đèn tay ưu tiên Auto. [H04](../../../tests/browser/surroundings.spec.ts), [biên mái](../../../tests/unit/surroundings.test.ts), [hình 08C](../08C/README.md) và kiểm kết hợp bên dưới. |
| UX-05, W01–04, W06, W08, W13 | PASS phần tự động, **UNVERIFIED nghe thật**. [PCM sau master](../../../tests/browser/audio.spec.ts), [âm theo vùng](../../../tests/unit/audio.test.ts), [clip 08D](../08D/README.md) cùng build. Gesture, mute, zero master, nhóm, chuyển nền, quay lại, reload, bước chân, cửa, bếp, đàn và nước. Bốn clip stereo không cắt đỉnh ở mức mặc định. Chưa duyệt nghe lâu, mức cực đại, loa, tai nghe, độ rõ tín hiệu cá cắn và rung thật. |
| Hồi quy | SAVE-01–05, migration v1–5 → v6, pending/reload, giao dịch, FISH-01–05, loop, clock, FarmSession, đàn, bếp và kệ theo [lựa chọn D](runner.json). Theo dõi E08A-02, E08C-02, H07D-02, PB04-02 và H07-01. Không dùng PASS lại để kết luận lỗi gián đoạn đã hết. |

## Kiểm kết hợp trên production

[Hành trình bến](cycle.json) dùng Chromium, farm mở rộng, V2, phím và chuột. Trước gesture có 0 đầu ra. Sau khi đi tới bến và chọn cần, mở Thời tiết & giờ rồi Tiếp tục 10 lần. CDP đếm cùng danh sách loại listener trên window (32) và document (4), một master, bảy nguồn nền lặp. Trong cả hành trình, đỉnh 16 nguồn buffer và oscillator đã lên lịch chưa kết thúc, về 7 ở cuối. Không thấy tích lũy trong phạm vi này. Không đo mọi node DOM hay chứng nhận hết leak.

- Ném, đổi sang Creative 22:00 mưa khi chờ, chuyển 10:00 khô lúc cắn, giật thành công rồi chuyển lại mưa khi đang kéo. HUD vẫn Reeling sau khi tiếp tục. Nhả chuột, không kiểm nhận cá ở lượt này. [Ảnh bến 22:00](rain-night.png) khi về Idle. Không phát request dự báo trong V2/Creative.
- Sau 15,8 s, đổi sang ngày khô. Lúc ướt, sau khoảng 7,2 s và khi khô, uniform mưa lần lượt 1 → 0,479 → 0. Hệ số ngày 0 → 0,521 → 1. Gain lớp mưa 0,068 → 0,034 → 0. Trạng thái suspended ngay sau bấm Tiếp tục là mẫu tức thời, context trở lại running. Gain là điều khiển lớp âm, xem PCM riêng tại 08D.
- Đỉnh 264 đoạn mưa ngoài trời, đúng [trần](../../../src/world/surroundings.ts) desktop. Low 112 theo cấu hình và unit. Theo [Lake](../../../src/render/Lake.tsx) có cảnh chính, phản chiếu khi cần và cập nhật bản đồ bóng có điều kiện. Đỉnh ba đích vẽ khác nhau trong một khoảng rAF kể cả màn hình. Đếm đích không cho biết thời gian GPU từng pass.
- [Sương 05:45](../08D/lake.png) còn thấy dây và phao ở 13 m, [bến đêm khô](../08D/night.png) còn thấy bờ, ảnh đêm mưa tối hơn. Cần người chơi xác nhận phao xa, mép đường, cửa, bóng và độ rõ màn nhỏ. [V1–V6](../../TIME_WEATHER.md) dùng seed 808 và query `?env=V1` đến `?env=V6`. Giữ riêng [fixture và ma trận](../08C/final-views.json). Chưa khóa toàn bộ camera, save, RNG hay phê duyệt VA-00.

## Hiệu năng P2

[24 mẫu đã kiểm cấu trúc và đối chiếu](perf.json) · `irisInt08` · Windows, Chromium headless 160.0.8195.19, ANGLE D3D11 Iris Xe, 1366×768, DPR 1, nhịp quan sát khoảng 60 Hz. Một worker, không video, từng context riêng, chờ 3 s, đo 3 × 60 s mỗi tuyến mỗi bản. Không kiểm soát nguồn điện, nhiệt, driver và tải nền. Chưa có số đo thiết bị đích, preset chuẩn, latency input, GPU theo pass, heap dài hạn hoặc toàn bộ tick bỏ. Hai điểm heap chỉ để tham khảo.

- Meadow chuẩn theo [depth](../../../tests/browser/depth.spec.ts), 60 ô chín, 16 con, không cấp thức ăn. Helper 08B thêm V2 vào URL, protocol và thư mục đối chứng khác, runner không tự ghép. So thủ công vì fixture, tuyến, cửa sổ và bộ đếm giữ nguyên. Bản gốc dùng daylight.
- Ba tuyến bổ sung dùng [expanded](../../../tests/fullFarm.ts), [open, walk, trackScene](../../../tests/browser/support.ts) và thuật toán [sample](../../../tests/performance/sample.ts) chung trên hai dist. Khi ghi tách theo tuyến, giữ delta thô cục bộ để chạy validateSamples và assess, đưa mốc >100 ms vào hồ sơ. Mốc thao tác tính từ lúc Playwright thấy bắt đầu đo, có sai số so với rAF.
- Kính và bến dùng `?pb06=rain` trên base, `?env=V5` trên HEAD. Mưa cũ chỉ là hiệu ứng. Sau 08 có mẫu giờ, gió, phản hồi mô phỏng và âm thanh. Đối chiếu chi phí toàn cảnh, không cô lập riêng renderer hay âm. Kính đi W đến z −4,93, D đến x 13,96, S đến z 8,3. Trong mẫu vào z 12,2 và ra 8,3 hai vòng, nghỉ 1,5 s mỗi điểm. Bến đi W đến z −18,2, chọn 6, giữ chuột 640 ms, chờ cắn, giật, giữ 1,8 s rồi nhả. Không khóa RNG câu.
- Đàn ăn dùng trời khô, mỗi con hunger 80,5 để tìm thức ăn ở giây 30. Khẩu phần 5/3/3/2/3 theo các máng, fixture qua validFarm. Shift+W đến z −4,95, A đến x −29, S đến z 14,4, nhắm (−28,6, 24, 0,86). Đối chiếu IndexedDB trước/sau. Trời mưa khiến đàn trú nên tách kiểm đi ăn khỏi hai tuyến mưa.

Mỗi ô ghi base → HEAD. FPS trung bình, p95/p99 và đỉnh draw lấy trung vị ba mẫu. Đếm khung dài cộng cả ba mẫu. FPS trung vị khung 59,88 trên cả bốn tuyến, không làm tròn thành 60.

| Tuyến | FPS trung bình | p95/p99 ms | Khung >50 / >100 ms | Max ms | Đỉnh draw |
|---|---|---|---|---|---|
| Kính mưa | 59,32 → 59,59 | 16,8/16,8 → 16,8/16,8 | 7/4 → 3/2 | 183,3 → 233,3 | 149 → 129 |
| Bến mưa | 59,65 → 59,67 | 16,8/16,8 → 16,8/16,8 | 5/2 → 7/2 | 150,1 → 133,3 | 85 → 85 |
| 16 con ăn | 59,84 → 59,82 | 16,8/16,8 → 16,8/16,8 | 1/0 → 1/0 | 66,7 → 83,2 | 111 → 222 |
| Meadow chuẩn | 59,92 → 59,85 | 16,8/16,8 → 16,7/16,8 | 0/0 → 8/0 | 50 → 83,4 | 99 → 199 |

## Phân tích các khung dài

[Trace đã lọc](traces.json) gồm mốc thao tác, khoảng rAF, long animation frames và sự kiện CDP trên 20 ms chồng cửa sổ khung dài. Thời gian tính bằng ms, mốc CDP tương đối từ mark08start, trừ origin khi đọc rAF và Long Animation Frames. Các sự kiện lồng nhau không cộng dồn. Không so FPS bằng trace.

- **Kính**. Base vượt 100 ms khi ra lần hai ở mẫu 1/2 (166,7 và 183,3 ms), khi đứng yên ở mẫu 2 (150 ms) và ra lần đầu ở mẫu 3 (133,3 ms). HEAD có 133,4 và 233,3 ms ở 10,98 và 11,02 s, đều ra lần hai. Trace cả đường ghi khung sát HUD 249,9 → 233,4 ms, bản mới thêm 183,3 ms trên đường đi và 150 ms khi vào lần ba. Cảnh báo FixedLoop đầu tiên lần lượt 11 và 9 bước ở sát HUD. Không suy ra tổng bước bỏ.
- Với đúng nhịp nghỉ 1,5 s, trace ở HEAD ghi 149,9 rồi 150 ms khi ra lần hai. Trong lần sau, `GLES2::GetUniformfv` ở luồng chính chờ 150,0 ms, trùng WebGL flush 147,3 ms. [walk](../../../tests/browser/support.ts) đọc đồng bộ viewMatrix. Kiểm riêng bốn vòng bằng ma trận từ trackScene, bỏ đọc ngược chỉ trong probe. Vẫn có 116,7 ms khi vào lần ba, chồng WebGL flush 138,8 ms. Không loại mẫu P2, chưa quy cho helper hoặc một shader cụ thể.
- **Bến**. Base 150,1 ms giữa Bite và Reeling và 133,3 ms sau khi nhả. HEAD 116,7 và 133,3 ms gần lúc giật, mẫu còn lại 66,6 ms cùng đoạn. Trace đầu 183,3 ms sau nhả. Trace sau 200 ms ngay sau Reeling, `GLES2Implementation::GetProgramiv` 176,2 ms, luồng ANGLE có tác vụ 163,2 ms. Chưa định danh chương trình hoặc chứng minh hồi quy từ 08. Kiểm ở 11 với cache lạnh/ấm, phân biệt chuyển động cần, nước, gợn, phản chiếu và âm, so lần đầu với lần lặp, đo cả độ trễ input. Giữ nguyên cửa sổ cắn và luật câu.
- **Đàn**. Cả sáu mẫu ăn từ 0 đến 16 con, hết khẩu phần. Đỉnh draw 111 → 222, trung vị khung 91 → 91. Kiểm riêng cùng góc 26 s, 157/1.567 khoảng rAF có cả màn hình và phản chiếu, 29 khoảng có 111 + 111 draw. [Lighting](../../../src/render/lighting.ts) yêu cầu làm mới gương sau 0,16 s trên desktop kể cả khi camera đứng yên. Đỉnh dưới High 350 nhưng hơn mục tiêu Medium 220 hai lệnh. Chưa chạy preset Medium. Cần đánh giá bỏ lượt gương khi hồ ngoài tầm nhìn ở 11, giữ chuyển động môi trường và kiểm khi quay lại bờ.
- Không có bằng chứng đủ để quy các khung dài cho riêng Phase 08 hay để sửa luật hoặc giảm chất lượng. Giữ theo dõi tại [KNOWN_ISSUES](../../KNOWN_ISSUES.md), không tuyên bố đạt 60 FPS, không đóng issue từ số trung vị.

## Thực thi và nguồn

PowerShell, cùng phiên trong cả hai thư mục. Lệnh baseline chạy ở worktree sạch tách tại `a67ba2e`, kiểm tra sau đó trên main ở HEAD. Số đo và report của worktree được ghi riêng.

```powershell
$s = 'int08-1217'
$p = @('--session',$s,'--perf','P2','--route','meadow','--conditions','irisInt08')
$t = @('--task','phase','--base','a67ba2e','--scope','environment,audio,settings,clock,session,farm,animals,fishing,world,scene,ui,save,cooking,inventory')
npm.cmd run test:plan -- @p @t
npm.cmd run test:plan -- @p --baseline
npm.cmd run test:changed -- @p --baseline
npm.cmd run test:targeted -- --session $s --suite tests/unit/environment.test.ts --name "keeps settlement"
npm.cmd run test:changed -- @p @t --list
npm.cmd run test:plan -- @p @t
npm.cmd run test:changed -- @p @t
npm.cmd run test:plan -- --mode delta --session $s
npm.cmd run test:delta -- --session $s --reason "Hồ sơ tích hợp 08"
npm.cmd run test:report -- --session $s
```

- A. Plan đầu khảo sát dock. Tuyến này chỉ chọn cần nên chuyển sang meadow để đo đàn chuẩn và dùng hành trình kéo thực riêng ở bến. T0/P2 baseline `run-99sDnt` 310,61 s. Build base còn cảnh báo chunk lớn. Không dùng full test, không đo lại các tuyến 08A–D không đổi.
- C. T1/P0 `run-l66lvc` 1/1 trong 2,08 s, xác minh lại điểm chốt lực khi đổi mẫu. Discovery 105 ca, 9 độc quyền. Không lấy lượt lọc, discovery hay probe đóng gate.
- Ngoài runner, chạy Playwright trên dist ở 4173, từng nhóm nối tiếp, `node node_modules/@playwright/test/cli.js test --config test-results/int08-1217/probe.config.ts --workers=1 --reporter=list -g "glass|dock|feeding"`, STAGE=base rồi head. Dùng cấu hình tạm diagnostic cho hai trace đường vào và ca cycle, frames cho CDP. Không thêm suite vào catalog hoặc sửa script dự án. Trace vào kính trước 1/1 trong 29 s. Sau 08D, trace qua, cycle trượt lần đầu trong nhóm 2,6 phút vì bộ chọn `^Creative$` không nhận tên “✓ Creative” khi đã chọn. [Ảnh đầu](first.png). Đổi bộ chọn của probe thành `Creative$`, giữ timeout 125 s. Chạy riêng cycle 1/1 trong 1,2 phút.
- Chín phép đo ngoài runner mỗi bản qua, 11,5 và 11,6 phút. Truy vết tại kính và bến trên HEAD 2/2 trong 1,6 phút. Lần ghi đầu trùng khóa `long`, giữ được rAF và Long Animation Frames nhưng thiếu danh sách sự kiện CDP. Ghi riêng `events` ở lượt bổ sung 2/2 trong 1,6 phút, giữ hai vòng qua cửa thay vì bốn để nhắm đúng lần ra thứ hai. Probe gương 1/1 trong 48,4 s. Probe không đọc ngược khi đi 1/1 trong 57,7 s. Không dùng các lượt chẩn đoán thay P2.
- D1. Plan T2 Extended/P2, lịch sử PB-05A 1.458 s cho 79 ca tuần tự. Discovery ở một worker dự báo 105 ca dùng lại. Plan không đọc được tải GPU, khi chạy runner đo GPU 7% và tự chọn hai worker, đổi khóa browser. Đáng lẽ cố định `--workers 1` theo discovery. `run-csEhC4` 852,62 s, tái dùng 23 file unit với 343 ca, chạy mới 61/61 trong 4 file. Trong 96 ca chức năng, 95 qua, [PA-04 trượt](plot-03.png) sau kéo chuột tới ô 03 thay vì ô 02. Chưa nhấn thu. Không có kết quả 9 ca độc quyền hoặc snapshot D1.
- C lần hai. `npm.cmd run test:targeted -- --session int08-1217 --suite tests/browser/hands.spec.ts --name "PA-04 a harvest survives"`, `run-UtvMrw` 1/1 trong 21,92 s. Giữ nguyên mã, timeout và kiểm thưởng. Chưa biết vị trí dừng và góc kéo chính xác của lần trượt. Lần riêng không đủ xác nhận hành vi dưới tải song song.
- D2. Lập lại plan, list và test:changed với cùng `@p @t`, thêm `--workers 2 --reason "PA04 plot 03 instead of 02 in run-csEhC4, verify isolated result and finish exclusive group"`. `run-f8sV1P` dùng lại 27 file unit (404 ca), 95 Chromium, selector 45/45, typecheck, lint và build. Chạy mới 1 ca PA-04 và 9 độc quyền, mỗi nhóm chỉ cần một worker. Tổng 105/105 Chromium, gồm G05 chuột/chạm, H11 và PB-06. Dùng mẫu meadow từ depth trong nhóm độc quyền, đo thêm hai mẫu. [Hash dist và nguồn từng ca](runner.json), [lượt gốc 08D](../08D/runner.json). Không chạy T3 hoặc P3.
- D2 hoàn tất sau 631,45 s, exit 0, review-open. Report main đến hết D có 4 lượt trong 1.508,052 s, 1 thất bại, 107 lượt browser chạy và 95 lượt tái dùng, 62 lượt unit qua mới, 50 lượt dùng lại file unit. Đây là chi phí cả chẩn đoán và lần trượt. Không cộng trùng các ca. Baseline ở worktree riêng và chẩn đoán ngoài runner đã tách ở trên. Sau D chỉ cập nhật hồ sơ và kiểm delta T0/P0, không gia hạn PASS.

## Quyết định bàn giao

**Chưa đủ điều kiện mở Phase 09 theo [roadmap](../../ROADMAP.md).** Có mốc tái lập và đường dữ liệu ổn định trong các ca tự động đã kiểm. 06A/06B, 07 và 08A–D vẫn PARTIAL. D84 dừng tại đây. Không thay mã game, không hạ gate.

1. Trên Chrome Android, Safari iOS thật và desktop đích, kiểm Local khi từ chối/thu hồi, chuyển mạng, ẩn/hiện, khóa màn hình, mở lại sau khi hệ điều hành ngắt trong lúc ghi. Giữ dữ liệu vị trí cá nhân ngoài hồ sơ.
2. Playtest thường và Giảm rung qua cửa, mái kính, đường đêm và phao xa. Nghe lâu dưới các mái, khi xoay và lúc cắn/kéo bằng loa và tai nghe. Xác nhận thao tác phím, chạm, mute, cue hình và rung.
3. Giữ stress, soak, kiểm lại khung dài, độ trễ và ngân sách từng preset ở 11. Giữ gate và issue cũ, kể cả PA02-01, PA04-01 và PB04-02. Chỉ xem xét chuyển bước sau khi đủ gate hoặc có quyết định mở riêng của chủ dự án.
