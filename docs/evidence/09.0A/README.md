# 09.0A · Nền đồ họa

**VA-00A · PARTIAL** · 17/12/2026 · [So ảnh V2–V4](review.html) · [Cấu hình](../../RENDERING.md) · [Chi phí](performance.json) · [Pass](passes.json) · [Tải](load.json) · [Trace V2](trace.json)

Chủ dự án đã duyệt [VA-00](../09.0/README.md) tại `b5c195a`. [D88](../../DECISIONS.md) xác nhận sáu góc, ba hướng mẫu và hướng thử mesh tay chung. 09.0A không thay tay. Chốt phạm vi 09.3A sau 09.3. Base toàn 09 vẫn là `aca5bf1`.

## Điều kiện và cách đọc

- Nhận `main` sạch tại `b5c195a918989cfd5eaa59148de624f6cde4494f`. Dùng Node 22.14.0 và npm 11.6.4, Windows, Intel Iris Xe 30.0.101.3111, 59 Hz theo Windows, nguồn ngoài, không khóa nhiệt và tải nền. Chromium 160.0.8195.19 headless ANGLE D3D11, một worker. Cờ GPU và SHA-256 dist nằm trong trường build từng nhóm pass. Commit trong log là HEAD trước sửa. Các bản sau sửa chưa commit.
- Không trộn chỉ số khung với clip hoặc trace. Cùng preview 127.0.0.1, 1366×768, DPR 1, viewport riêng 844×390 giả lập. P1 một cửa sổ 30 s, P2 ba context độc lập × 60 s sau 3 s làm ấm. [sample](../../../tests/performance/sample.ts) đếm bốn hàm draw WebGL và thời gian rAF. Bảng so trung vị từng chỉ số qua các lượt, cộng số khung dài, lấy max lớn nhất. Đối chiếu log theo [Budget](../../PERFORMANCE_BUDGET.md). Dữ liệu tóm tắt giữ thông số, heap hai điểm và mốc >100 ms. Delta rAF thô ở test-results cục bộ.
- [Replay](../09.0/replay.mjs) chạy trên production, khóa [farm v6](../09.0/farm.json), seed 900, môi trường 808, hướng và giờ của [09.0](../09.0/README.md). Cùng thao tác tới V2, V3, V4 và cùng tick 750, 1565, 653. Thêm tham số quality khi mở, không đổi asset hay dist trong trang thử. Dùng đồng hồ fixture tới pose, trả lại thời gian thực khi đo pacing. Bài tải dùng đồng hồ thật từ đầu. Giữ các giới hạn fixture, kể cả khoảng quăng 20 m. Chỉ đối chiếu cùng điều kiện. Preset cũ trên desktop dùng shadow 2048 và gương 768×512.
- [Vòng đời](../../ASSET_MANIFEST.md) · Đếm bufferData theo binding, texStorage2D theo cạnh và số mip, chương trình đã tạo trừ lệnh xóa. Byte texture màu tính theo RGBA8 hoặc sRGB8_ALPHA8, làm tròn xuống từng cạnh mip. Tách shadow và target, chưa tính padding, bản sao driver, đệm trong trình duyệt hoặc canvas CPU. Đếm hạn chế này không cho biết VRAM. Dữ liệu GPU từ EXT_disjoint_timer_query_webgl2, mở ở draw đầu, đóng khi đổi framebuffer hoặc đầu rAF kế, bỏ disjoint và mẫu chưa sẵn sàng. Khoảng CPU từ trước draw đầu đến sau draw cuối trong pass, gồm chờ driver. Đây là khoảng nộp lệnh, chưa bao gồm toàn bộ logic hoặc bước chuẩn bị. Không cộng CPU với GPU. Không có pass hậu kỳ.
- Bài pass cho từng góc có trạng thái đầu, hash farm, ảnh gốc, frame đầu khi spawn và nhóm khung tại điểm kiểm. Sau 60 tick hướng gốc, xoay về yaw π, đi thêm 60 tick tại chỗ, quay nhanh về tâm hồ, đối chiếu farm và pose. Lặp bốn vòng và ghi số buffer, byte, texture, chương trình. Nhóm back có thể chứa khung trước khi lệnh xoay đến tick. Kiểm thứ tự gương rồi main trong cùng khung mới. Ở V4 câu đang khóa góc, máy ảnh nằm trên nước. Không dùng nhóm hidden của V4 làm bằng chứng hồ khuất.
- Kịch bản kính, bến và đàn theo [tích hợp 08](../integration-08/README.md), cùng [expanded](../../../tests/fullFarm.ts). Dùng lại log HEAD của 08 trên Lake-Dx7u5AwA. Không có diff runtime, test, script hay package giữa `3c381a5` và `b5c195a`. Không gán lại PASS cho bản cũ. Mưa V5 qua cửa hai vòng, bến giữ chuột 640 ms rồi giật và kéo 1,8 s. RNG cắn trong tuyến này không khóa. Đàn V2 đủ 16 con ăn, kiểm snapshot trước/sau. Lượt này khác V3 ba gà quay về hồ. Tách thời gian chờ cá và tải nền khỏi kết luận về input.

## VA00-01 tại ô dâu

[Đối chứng](../09.0/PERF.md) cho thấy khung dài lặp ở giây 13,7. Probe chạy từ V2 tick 750, ghi IndexedDB, tick, key 6 ở lượt có lệnh và CDP devtools.timeline, GPU, V8, indexeddb quanh giây 12–15. Ở bản gốc, tick 1560 và 1561 có hai lần ghi, mỗi lần dưới 11 ms. Khung 205,1 ms trùng CommandBuffer::Flush 199,0 ms trên CrGpuMain, cảnh báo bỏ 7 bước. Lượt có lệnh nhận cần, khung 225,8 ms và flush 237,9 ms. Probe đầu chờ HUD câu ngoài bến nên timeout, đổi sang đọc rodSelected. Không sửa kỳ vọng của suite.

Bỏ gương khuất vẫn thấy 281,2 ms với 72 draw, 274,2 ms trong flush trên bản thử Lake-oAFjlQQj. Khi đàn thay đổi sau nhịp farm, tham chiếu plots vẫn giữ nguyên. [Garden](../../../src/render/garden.ts) bỏ upload lại instanceColor nếu plots và hiệu ứng chờ không đổi. Giữ cập nhật khi đổi ẩm hoặc tới điểm chạm. [Ca hồi quy](../../../tests/unit/graphics.test.ts) kiểm version buffer. Cũng thu lưới cỏ từ ô 32 m về ba vùng sau khi thấy main đầu 48 → 59 draw. Lake-CiHNtYlL còn 50. Không quy toàn bộ thời gian flush cho một lệnh, driver hay IndexedDB. Giữ VA00-01 mở.

## Chi phí pass trên Lake-C0lo_B-5

Xem [ba cấu hình và cách khóa mức](../../RENDERING.md) cùng [log pass](passes.json). DPR thực 1 trên cả ba. Mỗi ô ghi draw / tam giác / CPU ms / GPU ms. V4 lúc spawn ở hiên có shadow, gương và main cùng frame. Dòng ổn định lấy trung vị có điều kiện trên các khung có pass tương ứng. Không nhân gương cho mọi frame.

| Cảnh · pass | Low | Medium | High |
|---|---|---|---|
| Spawn · shadow | 27 / 255252 / 28,8 / 1,70 | 27 / 255252 / 27,8 / 3,07 | 27 / 255252 / 25,2 / 3,84 |
| Spawn · gương | 40 / 307167 / 49,6 / 5,74 | 41 / 360011 / 52,9 / 9,11 | 41 / 360011 / 82,6 / 14,56 |
| Spawn · main | 50 / 308281 / 42,9 / 10,30 | 50 / 360693 / 24,7 / 7,92 | 50 / 360693 / 34,3 / 8,38 |
| V2 · main | 51 / 629543 / 1,4 / 13,08 | 51 / 681955 / 1,6 / 12,36 | 51 / 681955 / 2,1 / 12,70 |
| V3 · main | 58 / 456085 / 2,0 / 5,83 | 58 / 486735 / 1,9 / 7,21 | 58 / 549263 / 2,7 / 6,76 |
| V4 · main | 67 / 304211 / 0,7 / 4,46 | 67 / 337582 / 1,1 / 4,65 | 67 / 337582 / 1,6 / 5,10 |
| V4 · gương | 17 / 290153 / 0,2 / 1,53 | 17 / 323524 / 0,2 / 2,51 | 17 / 323524 / 0,3 / 3,39 |

- Bản gốc nộp 48 main + 39 gương + 27 bóng ở spawn. Nhóm hidden vẫn có gương ở 6/12 khung V2 và 5/12 khung V3. Sang bản mới, V2 và V3 có 12 khung hồ khuất mỗi góc mỗi mức, 0 pass gương. Khi quay lại, khung có gương ghi gương trước main. So trực tiếp [Low](low-V3-back.png), [Medium](medium-V3-back.png), [High](high-V3-back.png). Ở V2 khi quay lại, log uniform cuối trên Low khác hai phần tử depth do near của gương. Đây là giá trị cuối nộp vào WebGL, không xác định riêng projection của main. FOV, view, eye, tick, đích, HUD, thời tiết, trạng thái câu và hash farm cuối khớp. Cả chín snapshot ban đầu khớp toàn bộ state với V tương ứng. Giữ giới hạn kiểm ảnh ở những góc này.
- [Lia qua 16 con](turn.json) · Hướng ban đầu x ≈ −29, z ≈ 14,5, yaw ≈ −3,09. 841 khung Low và 840 khung Medium liên tiếp không vẽ gương. Xoay về hồ và quay lại, bản trước ghép thân có đỉnh 249/251. Sau ghép trên Lake-DXERN_uk, Low 105 main + 94 gương = 199, vượt 79. Medium 105 + 104 = 209, dư 11. Không suy dư GPU từ draw. [Đàn](medium-flock.png) và [hồ](medium-lake.png) giữ khớp, bóng, cây và màu cảnh. Trên Lake-C0lo_B-5, vượt 50 m từ tâm hồ dùng layer phong cảnh riêng cho gương Low, về đủ từ 47 m. Đỉnh Low của cả lượt đi và về còn 105 + 13 = 118, dư 2. Medium vẫn 209. Đây là ca khác 08 đứng cho ăn. Không giảm số con hay bỏ gương khi chưa chắc khuất.
- V3 Low từng đạt đỉnh 134 khi xoay, cắt theo hộp còn 131, theo đĩa còn 109 trong nhóm back. Trên build cuối đỉnh cả bài V3 Low gồm spawn là 117. Lỗi bắt buộc khi lia đàn được xử lý tiếp bằng layer xa Low. Mẫu V3 High thêm 62.528 tam giác main so với Medium ở cùng góc, cùng 58 draw. Chưa cho nhân rộng tải.
- V4 có 480 buffer với 3.142.038 / 4.286.674 / 4.286.674 byte, 22 texture và 57 chương trình. V2 có 392 buffer, 6.980.426 / 8.124.302 / 8.124.302 byte, 25 texture và 57 chương trình. Bốn chu kỳ quay ở mỗi góc và mức giữ nguyên bộ đếm. Byte texture màu ghi được 16.973.912 / 16.973.912 / 33.751.128. Gương RGBA8 riêng theo kích thước cần 393.216 / 1.572.864 / 2.457.600 byte màu. Không cộng lặp vào tổng do texStorage có thể đã chứa target. Shadow 512² / 1024² / 2048². Ví dụ V2 Medium còn có ba texture xương RGBA32F 8×8, tổng 3.072 B chưa tính vào RGBA8. Depth, đỉnh khi upload, RAM toàn tiến trình, VRAM, chi phí shader riêng và rò rỉ dài hạn UNVERIFIED. Chưa có bằng chứng ổn định trên mobile.

## Tải, thao tác và hình ảnh

[Log tải](load.json) · Bản cuối có tiền tố limit/. Mỗi ô thời gian tính bằng ms từ điều hướng, ghi draw đầu trên màn hình / nộp xong main / Shift đã nhận khi hiện HUD. Đây là thời gian CPU và trình duyệt quan sát được. Chưa đo lúc photon đến màn hình. Lạnh và reload cùng context mỗi mức một cặp. Không có video trong phép đo.

| Cấu hình | Lạnh | Reload | Transfer lạnh / ấm B | Đỉnh draw 4, 2, 6 |
|---|---|---|---|---|
| Bản cũ | 2153 / 2309 / 2325 | 1464 / 1479 / 1535 | 446321 / 1200 | 90, 90, 115 |
| Low | 3104 / 3295 / 3308 | 1602 / 1627 / 1656 | 447813 / 1200 | 93, 93, 118 |
| Medium | 3002 / 3197 / 3210 | 1610 / 1633 / 1664 | 447813 / 1200 | 94, 94, 119 |
| High | 3032 / 3238 / 3252 | 1806 / 1835 / 1875 | 447813 / 1200 | 94, 94, 119 |

- Transfer tăng 1.492 B. JS nén qua preview 129.248 + 310.463 B. Dist thô 1.508.502 B gồm favicon. Dư hơn 19 MB initial và 98 MB tổng so với 20/100 MB, dưới mục tiêu thử 5 MB. Vite vẫn cảnh báo chunk Lake 1.095,13 kB, gzip build 313,22 kB. Không có decoder mới. [Quyền sở hữu và hủy tài nguyên](../../ASSET_MANIFEST.md).
- Medium chậm thêm 884,9 ms lạnh và 129,0 ms reload. Lượt trước ghép thân 2.206/1.403 ms, sau ghép 3.745/1.784 ms, sau chỉnh layer xa Low 3.210/1.664 ms. Các lượt khác thời điểm và nhiệt độ. Không quy riêng cho shader hay mạng. Lần đầu và lặp sau warm chờ 3 s, bấm 4, 2, 6 xen kẽ 1. Cả hai vòng cùng đỉnh draw như bảng, khoảng rAF lớn nhất 16,8 ms. Tách khỏi lần bấm ngay khi HUD sẵn sàng.
- [So sánh ảnh](review.html) · V2 giữ hai màu đất và quả đỏ. V3 thấy bóng chân, máng, mào và cánh. Mép máng vẫn che một phần mỏ. [Mưa V5](medium-V5.png) còn khó tách kính ở xa. [Touch Low](low-touch-V4.png) còn thấy dây, phao nhỏ ở 20 m, nút hủy và thanh công cụ. [Video Medium](route.webm) và [log](tour.json) từ Lake-DXERN_uk trước chỉnh layer xa chỉ áp dụng Low. Không dùng video đo frame time. Chưa duyệt chất lượng nghệ thuật cuối.

### Chênh lệch tải và phản hồi

- [Đối chứng tải riêng](paired.json) · Chạy xen kẽ cũ/mới, mới/cũ, cũ/mới, trình duyệt mới mỗi lượt. Tách build cũ từ `git archive` b5c195a, dùng LF. Build ở đường dẫn khác tạo tên chunk khác. Từ chối mẫu trước đo do hash không khớp. Khôi phục đúng hai tên và tham chiếu trong thư mục đo riêng. So SHA-256 của từng file phục vụ với [manifest cũ](../09.0/build.json) và manifest bản cuối trước mỗi lần chạy. Không thay dist nghiệm thu. Đồng hồ thật, đo đến footer và ghi thời điểm gọi WebGL. Bài có instrumentation riêng, không nhập vào bảng tải.
- HUD lạnh cũ 3.349 / 4.520 / 3.626 ms, mới 3.390 / 3.875 / 5.782 ms, trung vị +6,9%. Chunk Lake nhận xong ở trung vị 245 / 253 ms. WebGL tạo shader đầu khoảng 1.382 / 1.350 ms. Từ shader đầu đến HUD khoảng 2.244 / 2.224 ms. 54 → 56 lần link, chưa đo compile bất đồng bộ. Lượt chậm nhất 5.782 ms đã tốn 3.558 ms trước shader đầu. Biến động lớn nằm cả trước WebGL. Chưa tách hết chi phí JS, dựng hình, môi trường, nhiệt và chờ GPU. Không kết luận tải nhanh hơn.
- [Đổi công cụ](input.json) · Ghi thời gian từ keydown tới rAF đầu quan sát rodSelected đúng trên build cuối. 6 → 1 một vòng đầu rồi mười vòng, cách 350 ms, 1366×768. Low / Medium / High lần bấm 6 đầu 33,6 / 260,2 / 42,1 ms. Đỉnh 20 lần lặp 17,5 / 17,2 / 21,3 ms. Mức thử đầu tiên là Medium. Trước chỉnh layer xa, cùng probe thấy 252,2 ms ở Medium. Ở sáu lượt trình duyệt lạnh tách riêng, phím 6 ngay sau HUD có độ trễ 503 / 633 / 1.142 ms cũ và 476 / 594 / 47 ms mới. Có ở cả hai build. Không mất lệnh. Không dùng mốc Shift hay thời gian đổi biến làm latency tới pixel. Giữ VA00A-02 mở.
- [Câu cùng seed](cue.json) · Trên bản thử đầu, cùng seed 900 nhưng Low/Medium ra grass sau 26,15549 s, High ra tilapia sau 8,37093 s. Tiêu thụ Math.random trong dựng hình đã làm lệch chuỗi. Tách nguồn ngẫu nhiên phiên. Mẫu limit-same cho cùng trout, 22,963761 s, Bite tick 2000, Reeling 2005, khớp toàn bộ trạng thái ghi ở năm mốc. Touch giả lập High nhận gọi rung 55 ms khi cho phép, Medium Giảm rung không gọi. [Ảnh cắn](bite.png) và [giật](hook.png). Chưa xác nhận phần cứng rung, âm hoặc touch máy thật. Không đổi schema hoặc xác suất cấu hình.

### Dấu vết kỹ thuật

[Xem lệnh và chi tiết probe](REPLAY.md). `passes.json` có base, C, box, disc, skin và final. `turn.json`, `cue.json`, `load.json` dùng tiền tố limit cho build cuối. Phân biệt `performance.json` mục final-V2 và final-*-V4 với bản thử C. Probe V2 có phím 6 ở bản trước thay layer Low nhận cần, không lỗi và không còn flush dài trong đoạn xét. Đối chiếu lại trên bản cuối bằng P2.

## Nghiệm thu chức năng

Session `va00a-xe1217` · base `b5c195a` · 1 worker. Gate sau 09.0A giữ nguyên. Không lấy số ca discovery làm PASS.

- A · Baseline hiên sạch `run-h5ReYj` T0/P2 208,01 s với build từ `run-y9qgJk`. Cùng điều kiện xe09a1217. Tái dùng trước V2 từ 09.0 và ba tuyến 08. Không chạy lại 08 ngoài tuyến.
- B/C · `test:dev` lần đầu báo 83 lỗi no-undef ở replay lịch sử. Giới hạn khai báo môi trường browser và Node cho đúng file trong ESLint, không sửa bằng chứng. Lượt cuối typecheck và lint qua ở `run-GBLP6C`. `test:targeted` kiểm trường hợp câu, graphics và loading khi build thay đổi. Mốc 8, 9, 10 ca graphics, một lần trượt do giả định thứ tự duyệt thân trước đầu trong fixture, sửa thứ tự tạo khớp thử. 11 rồi 12/12 ở `run-9Qfa3s`. `run-Mw7dtP` build và spawn qua. Không có dependency hay migration mới.
- D · Plan T2 Extended/P2 cho 26 file unit, 105 ca Chromium trong 21 file. PB05A khớp 79 ca, dự báo riêng 1.458 s. `run-7CRZIv` 1.504,17 s qua 46 selector, 384 unit, 95/96 browser, FAIL W13 desktop dòng 58. Chưa chạy chín ca độc quyền hay P2.
- [Kiểm tiếng bước chân](footsteps.json) · Hai lượt đo độc lập sau tắt ambience. AnalyserNode đọc PCM sau master. Cùng đoạn giữ S, có 33/105 và 36/114 khung trên 0,0005, trong khi năm mẫu thưa lượt đầu đều dưới ngưỡng. Footfall chỉ dài 125–320 ms. Sửa riêng [test W13](../../../tests/browser/audio.spec.ts) đọc theo rAF khi giữ phím, giữ ngưỡng và hạn 10 s. Không thay âm thanh game. C kiểm riêng `run-yHvOie` 1/1, 14,53 s. Không cấp PASS nghe thật.
- D tiếp · Chưa có snapshot đạt, lập lại plan trên toàn diff. Hai ca audio mất hiệu lực do chung file. `run-nudc5B` 629,40 s, kiểm tĩnh, selector, typecheck và lint qua, tái dùng build và 26 file unit. 11 browser mới gồm cả hai ca audio và chín ca độc quyền, 94 dùng lại từ lần một, đủ 105. Giữ hồi quy SAVE, FISH, farm clock, input, tương tác, đổi trạng thái, môi trường và tải. P2 hiên ba mẫu mới, baseline dùng lại. Trạng thái runner **review-open**.

```powershell
$flags = '--session','va00a-xe1217','--base','b5c195a','--workers','1','--task','sub-phase','--scope','scene,shell,loading','--perf','P2','--route','porch','--conditions','xe09a1217'
npm.cmd run test:plan -- @flags
npm.cmd run test:final -- @flags --list
npm.cmd run test:changed -- @flags
npm.cmd run test:targeted -- --session va00a-xe1217 --workers 1 --suite tests/browser/audio.spec.ts --name "08D UX-05 W13"
npm.cmd run test:plan -- @flags
npm.cmd run test:final -- @flags --list
npm.cmd run test:changed -- @flags --reason "96 executed, 95 passed. W13 missed transient footsteps. Changed audio.spec only, 94 reusable. Targeted W13 cannot cover both audio cases, 9 exclusive cases and porch P2."
```

## Chi phí trên tuyến

[Log đối chứng](performance.json) · P2 Medium, ba lượt 60 s cho từng bản. Mỗi cặp là cũ → mới. Cột FPS dùng trung vị FPS trung bình của từng lượt. FPS trung vị rAF đều 59,88. Cột draw dùng trung vị và **đỉnh cao nhất trong ba lượt**. Khung dài ghi tổng >50 / >100 ms, p95 và p99 tính bằng ms. Góc đứng VA-00 và tuyến hành động 08 có fixture khác nhau.

| Tuyến | FPS TB | p95 / p99 | Max ms | Khung dài | Draw |
|---|---:|---|---|---|---|
| Hiên lia ngang | 59,79 → 59,67 | 16,7 / 16,8 → 16,7 / 16,8 | 66,7 → 133,3 | 3 / 0 → 3 / 3 | 48 / 96 → 50 / 101 |
| VA-00 V2 ô dâu | 59,67 → 60,00 | 16,8 / 16,8 → 16,7 / 16,8 | 216,6 → 50,0 | 7 / 3 → 0 / 0 | 75 / 146 → 51 / 51 |
| V5 qua cửa kính | 59,59 → 59,62 | 16,8 / 16,8 → 16,8 / 16,8 | 233,3 → 50,0 | 3 / 2 → 0 / 0 | 54 / 129 → 58 / 135 |
| V5 bến mưa | 59,67 → 59,59 | 16,8 / 16,8 → 16,8 / 16,8 | 133,3 → 183,3 | 7 / 2 → 6 / 4 | 59 / 86 → 60 / 88 |
| V2 đàn ăn | 59,82 → 59,94 | 16,8 / 16,8 → 16,8 / 16,8 | 83,2 → 66,7 | 1 / 0 → 1 / 0 | 91 / 222 → 33 / 36 |

- V2 · Đo lại sau thay hình học đàn. Bản C trước ghép thân đạt đỉnh 75 draw và 33,4 ms. Bản cuối ba đỉnh 51/51/51 draw, còn 169 so với trần Medium riêng góc này. Trong 207,2 s chạy P2 sau, ba cửa sổ không còn >50 ms. Heap JS ba lượt lần lượt 36,3 → 27,6 / 31,2 → 28,2 / 37,7 → 28,5 MiB. Không dùng hai điểm heap để kết luận không leak.
- Hiên · Cả ba khoảng dài cùng kết thúc tại giây 0,467. Lượt 1 mất 133,3 ms, lượt 2 và 3 mất 116,6 ms. Trước thay đổi không có >100 ms. Giữ VA00A-03 mở, không suy PASS từ exit 0.
- Kính · Cũ có 133,4 và 233,3 ms gần lúc ra lần hai, mới không có trong mẫu. Cảnh báo bỏ bước cả kịch bản mới lần lượt 5, 5, 4. Log cảnh báo gồm cả quãng đi tới và warm, không gán vào cửa sổ đo nếu thiếu timestamp. E08-01 vẫn mở.
- Bến · Cũ có 116,7 và 133,3 ms sát lúc giật. Mới lượt 1 chuyển Reeling ở +21,024 s, hai khoảng ngay sau đó 183,3 và 150,1 ms kết thúc ở +21,232 và +21,416 s. Sau nhả có 116,7 ms ở +28,049 s. Lượt 2 có 116,7 ms ở +20,966 s sau nhả. Lượt 3 max 33,4 ms. Cảnh báo bỏ 3, 2, 3 bước, không lỗi trang, cả ba lần ghi nhận giật và nhả. Giữ E08-01 cùng giới hạn trace 08, chưa chứng minh nguyên nhân chung cho các khoảng này.
- Đàn · Ba lượt cùng tiến từ 16 đến 76 s hoạt động, các máng từ 5/3/3/2/3 về 0, 16/16 con đã ăn, không cảnh báo bỏ bước. Cả chín lượt của ba tuyến bổ sung qua assertion trong 11,6 phút. Giữ cảnh báo THREE.Clock và giới hạn dữ liệu thiết bị.

### Kiểm riêng hiên và V4

- [Mười lần lia](porch.json) trên mỗi build, sau warm 3 s, kéo (520,320) → (820,320) → (520,320), mỗi chiều 14 bước, nghỉ 400 ms. Ghi CDP ở lần đầu, không dùng thay P2. Bản gốc max 16,8 ms trên cả mười. Medium 166,6 ms tại yaw −0,9 lần đầu, chín lần sau 16,8 ms. Không lỗi trang, camera quay lại hướng đầu. Có cảnh báo bỏ 8/15 bước trên toàn hành trình cũ/mới, chưa định vị cảnh báo vào đúng tick. Bộ đếm calls bị trùng tên với trackScene ở probe này. Không dùng trường null.
- [Tách bộ đếm](porch-draw.json) và ghi lại đúng lượt lia đầu hai bản. Mỗi dòng gpuRecords là ms bắt đầu, ms gọi JS, tên hàm WebGL, chương trình có USE_SKINNING và có phải draw đầu của chương trình hay không. Lần đầu có texStorage2D ở +304,6 ms, draw skinned lúc +304,9 và +392,1 ms. Hai lệnh GetProgramiv chờ 78,8 và khoảng 59 ms, khung rAF 150 ms so với mức cũ dưới 100 ms. Không thấy gọi linkProgram mới trong cửa sổ. Dù đã compile cả hai đích, vẫn có chờ driver khi dùng thực tế. Không quy toàn bộ cho texture hoặc một shader. Đây là hồi quy khung đầu, hành trình vẫn trả pose và không tái hiện ở chín lần kế. VA00A-03 giữ mở. Kiểm chi phí warm-up thật của hai biến thể đối chiếu tải lạnh trước khi tăng tải. Chưa chấp nhận đánh đổi thêm thời gian khởi động.
- V4 P1 trên build cuối, mỗi mức một cửa sổ 30 s, tổng 119,7 s có chuẩn bị. [Trước](../09.0/PERF.md) 59,87 / 59,88 FPS, p95/p99 16,8/16,8 ms, max 50 ms, draw 50/85. Sau cả ba 60,00 / 59,88 FPS, p95/p99 16,7/16,8 ms, max 16,8 ms, không >50 ms, draw 67/87. Draw trung vị tăng 34% trong khi đỉnh tăng 2,4%. Trong nhóm pass V4 đang chờ, main riêng đã là 67 draw và gương 17 khi làm mới. Ở bản thử C trước tách RNG, P1 Medium là 51/87 draw. Cùng pose đầu không đảm bảo số khung ở từng pha giống nhau sau khi thay nguồn ngẫu nhiên câu. Ở bản cuối thời gian chờ 22,96 s chiếm hơn nửa cửa sổ 30 s. Thiếu nhật ký chuyển pha từng frame ở bản cũ, không quy delta trung vị cho gương. Kiểm theo từng pha ở 11. Thời gian khung p95 so với mục tiêu Low/Medium/High còn khoảng +16,63 / +5,52 / −0,03 ms trên mẫu V4, không coi là dư GPU.

| Mức | Mục tiêu FPS / draw | Đỉnh quan sát trong các ca kiểm mức | Kết luận cục bộ |
|---|---|---|---|
| Low | 30 / 120 | 118 kể cả lia và đổi cần | Đạt trên mẫu Iris Xe, dư 2 draw. Chưa chứng nhận máy yếu. |
| Medium | 45 / 220 | 209 khi lia | Đạt FPS và draw trên tuyến đo. Còn hồi quy đầu và nhịp bến. |
| High | 60 / 350 | 136 trong nhóm pass V2–V4 | **FAIL FPS trung vị 59,88** trên V4, không làm tròn. Chưa đo đàn mở rộng ở High. |

Đỉnh trong bảng không phải trần toàn game. Không có đồng hồ GPU tin cậy cho mọi frame, đo đầu-cuối input tới màn hình, pin, nhiệt, WebKit, Android Chrome và iOS Safari thật, stress hay soak. Các mục này UNVERIFIED. Mẫu touch Chromium chỉ kiểm bố cục và hành vi giả lập.

## Kết luận VA-00A

- **Có bằng chứng đạt từng phần** · Khóa cấu hình, tách input, haptic và reset. Cùng dữ liệu và tick ra cùng trạng thái trên mẫu chuẩn. LOD có vùng chuyển, bounds có đệm, bỏ gương khuất, làm mới khi nhìn lại, khôi phục target khi lỗi, lặp tài nguyên và truyền tải trong trần. Hồi quy tự động qua trong phạm vi T2. Không hỗ trợ đổi nóng.
- **Development Acceptance · PARTIAL** · D88 đã cho triển khai riêng bước này. Không tự đóng VA-00A, 09 hay mở 09.1. Ưu tiên xem VA00A-03, tải VA00A-02, bến mưa E08-01 và giới hạn Low/High trước tăng tải. Giữ [các issue khác](../../KNOWN_ISSUES.md) kể cả VA00-01/02, PA02-01 FAIL và E08-02.
- **Release Acceptance · Chưa đạt** · Giữ 06A–08 PARTIAL, chưa duyệt art cuối, thiếu đánh giá người chơi và phần máy thật tới 11 hoặc trước phát hành. Không suy PASS máy khác từ Iris Xe. Không thay save, không commit, push hay deploy.

## Bàn giao và giới hạn chi phí

- `npm.cmd run test:report -- --session va00a-xe1217` trước delta hồ sơ ghi 22 lượt thực thi, 2.544,754 s. Ba lượt trượt được giữ gồm lint replay, thứ tự phần trong fixture và W13. Hai lượt hồi quy, hai đợt P2 hiên với sáu mẫu mới. 114 ca browser thực thi gồm các lần kiểm hẹp, 94 dùng lại. 455 lượt unit qua kể cả chẩn đoán và lặp, 26 **file** dùng lại. Không cộng các số này thành số ca duy nhất.
- Ngoài runner, ba tuyến bổ sung hết 695,5 s, V2 207,2 s, V4 119,7 s. Tổng 1.022,4 s. Probe C và ảnh, clip, trace, kiểm trang so sánh, sáu lượt chẩn đoán tải, kiểm W13 và kiểm mười lần lia tách riêng. Không tính discovery, thời gian chỉnh sửa và chẩn đoán vào tổng CLI. So với lặp cả bộ, lượt D thứ hai tránh chạy lại 94/105 browser. Không ước lượng tiết kiệm từ số này vì hai lượt khác phần P2 và ca độc quyền.
- Kiểm trạng thái đầu và SHA-256 của sáu mẫu V2/V4 cuối so với manifest và góc gốc, hash chín ảnh chính, 12 cách chọn ảnh trong trang review, mở được clip 1024×576 dài 26,16 s. Kiểm đường dẫn tương đối, diff, mã VA-00/VA-00A, thứ tự 08 → 09.0 → 09.0A và điểm dừng. Bước E chỉ đổi hồ sơ, chạy `test:plan -- --mode delta --session va00a-xe1217 --workers 1`, `test:delta` và đọc lại `test:report`. Giữ trạng thái review-open của D.
