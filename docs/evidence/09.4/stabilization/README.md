# 09.4 · Điều tra hồi quy Chromium trên Cloud

[Hồ sơ gốc](../README.md) · [106 ca đánh số](../TESTS.md) · [D106](../../../DECISIONS.md) · [Phạm vi nghiệm thu](../../../CLOUD_DEVELOPMENT.md)

**VA-04 PARTIAL · Chưa sẵn sàng merge.** SwiftShader vẽ đủ, cùng năm ca từ 0/5 lên 1/5. Thêm FISH-05, lần kiểm cuối theo từng ca có 2 đạt và 4 trượt trong 6 ca. Không chạy lại 100 ca còn lại, không cộng kết quả khác điều kiện vào lượt **8 PASS, 98 FAIL** ban đầu. Không có bằng chứng đủ để xác nhận tất cả các lỗi chỉ do Cloud.

## Kết quả sau sửa với đầy đủ hình ảnh

[Từng lượt, STT và thời lượng](runs.json) lấy từ cases.json sau khi kiểm các ID trong từng lần chạy, đối chiếu theo file và tiêu đề với discovery gốc. `standard` là cấu hình dự án. `667x375` là đối chứng phụ khác viewport. `partial-gl-flag` và `no-geometry` chỉ là thí nghiệm. Dùng kết quả C của từng bước sửa, không phải một lượt D. SAVE-01 được kiểm trước khi chuyển nguyên helper đọc sang support để dùng chung với FISH-05.

| Ca | Kết quả cuối trong phiên | Quan sát |
|---|---|---|
| 66 · SAVE-01 v5 | FAIL · run-OcGYGk · 66,93 s | Hủy ghi giữ nguyên v5. Sau reload và bấm đúp, previous đúng v5, current lên v6, túi 2, kho 1, kept 4. Sau reload cuối đã đọc đúng dữ liệu, click Mở túi đồ trượt 15 s. Nút có trong cây truy cập thu khi lỗi. Chưa xác minh được UI ×2 ở lượt này. |
| 74 · SAVE-01 v6 | PASS · run-OcGYGk · 34,69 s | Cất 6 hạt, pending và snapshot nguyên sau reload. Bấm đúp chỉ cộng 1, sổ 1/1. Cả nhóm SAVE-01 vẫn exit 1. |
| 45 · P08 | FAIL · run-YIh8zI · 53,09 s | Chưa tới bến trong 12 s. Chưa thử được thao tác chọn và giữ ở lượt này. |
| 79 · loading | FAIL · run-DqGDM1 · 17,42 s | Sau nhả chunk chưa thấy footer trong 10 s. Không sửa bài đo. |
| 8 · PB-02 chuột | FAIL · run-7V9e55 · 59,91 s | Trượt walk 12 s khi đi đoạn đầu, trước khi hái. |
| 43 · FISH-05 | PASS · run-xYe6hI · 34,20 s | Cá chờ vẫn còn sau reload. Sau Thả, pending rỗng, kho và sổ khớp. |

**Giữ lỗi trung gian.** Sau đồng bộ tải, run-qejDBG vẫn trượt v5 ở click cuối và v6 ở open. Ở 667×375, lần đầu 1/3 đạt (74), v5 trượt poll sau quyết định và loading trượt footer. Sau tách trang đọc, v6 qua, v5 trượt ở click cuối giống 1280×720. Cả hai viewport ghi đúng dữ liệu v5 trước click. FISH-05 đã đạt trong lượt D106, trượt poll 10 s sau Thả ở run-cFUPYG trước khi dùng chung helper. Không xóa lượt trượt này.

## Điểm trượt đầu trong 98 ca

Đếm mỗi ID một lần theo lỗi đầu. Đây là nơi test dừng. Cùng điểm dừng chưa đủ kết luận nguyên nhân của từng ca. Các hậu điều kiện sau bước trượt chưa được kiểm chứng ở lượt đó.

| Nhóm | Số | STT trong TESTS.md |
|---|---:|---|
| Đi bộ, chưa chạm tọa độ trước 12 s | 35 | 2–4, 21–29, 31–32, 34–42, 44–48, 55–58, 65, 80, 97 |
| Hết thời gian cả ca trong walk, gồm chờ đứng yên | 9 | 8, 12, 49–50, 60–62, 81, 98 |
| Hết thời gian khi xoay/ngắm bằng chuột hoặc chạm | 12 | 14–20, 51–52, 54, 99, 101 |
| Chưa qua open trong 15 s | 10 | 66–69, 71–73, 76–78 |
| Không thấy HUD hoặc nút sau tải, hết hạn click | 5 | 11, 70, 74–75, 79 |
| Đợi thay đổi vị trí, phiên bản save hoặc activeSeconds | 6 | 1, 10, 30, 88, 104–105 |
| Hết thời gian cả ca ở thao tác khác, ảnh, bố cục hoặc không đủ stack | 21 | 5–7, 9, 13, 53, 59, 63–64, 82, 84, 86–87, 89–91, 93, 95, 100, 102–103 |

## Đối chứng trước sửa

Cùng checkout sạch, cùng Chromium hệ thống 156.0.8078.79, Playwright 1.66.0, ANGLE Vulkan SwiftShader, headless, production, một worker, không retry. Cloud Linux x86-64, 4 CPU theo quota, 16 GiB, không có /dev/dri. Session `stable094`. Từng lệnh C là T1/P0. Không đổi viewport, fixture, preset, thời gian hay hành động trong spec. Đơn vị giây là thời lượng ca Playwright, không phải chi phí GPU.

| Ca | main 845d25f · Lake-BVoIqD-p | PR 051c296 · Lake-0qLaCNEW |
|---|---|---|
| 66 · SAVE-01 v5 | run-2w7Sxo · 19,59 · open 15 s | run-xAhdVV · 29,96 · thiếu thẻ cá sau reload |
| 74 · SAVE-01 v6 | run-2w7Sxo · 18,23 · open 15 s | run-xAhdVV · 29,07 · thiếu nút Giữ sau reload |
| 45 · P08 C01–03 | run-mkhzxx · 51,45 · walk 12 s | run-wh91XD · 49,76 · walk 12 s |
| 79 · loading | run-wWkrOC · 17,22 · footer | run-5sDvax · 17,40 · footer |
| 8 · PB-02 chuột | run-qsCgC9 · 57,91 · walk 12 s | run-S780C0 · 55,60 · walk 12 s |

Hai bản cùng 0/5. SAVE-01 trên PR đã đi xa hơn trong lần này. Trên main, ảnh cây truy cập của cả hai ca khi thu thập lỗi đã có chữ “Đã bắt được cá”. Trong lần gốc trên PR v5 cũng từng trượt ở open. Không suy chênh lệch tốc độ giữa hai bản từ một mẫu.

## Tách các mốc

- Trên PR với cá chờ quyết định, quan sát từ navigation bằng PerformanceObserver, sự kiện mở IndexedDB, Three DevTools, rAF và MutationObserver. Chunk Lake ở 874 ms, IndexedDB mở thành công 988 ms, renderer 1.103 ms. Lượt gương 3.717–4.511 ms, gửi xong lệnh vẽ chính 5.376 ms. rAF tiếp theo ở 13.054 ms, HUD 13.082 ms. Sau Giữ cá, các callback cách nhau khoảng 4–5 s. Việc gửi xong lệnh vẽ không chứng minh pixel đã hiển thị. D53 vẫn đợi rAF sau lượt chính và kiểm tra context.
- [Trace W gốc](../diagnostics.json) có keydown, keyup và bước tiến thật. Tick 5 → 25 sau khoảng 15 giây, z tới −0,6261 m. Ở 60 Hz, tốc độ tối đa 2,65 m/s, riêng 18,2 m cần tối thiểu 413 tick nếu bỏ qua tăng tốc. Giới hạn năm bước mỗi callback cần ít nhất 83 callback để tới vị trí nghỉ. Walk nhả sớm theo quãng phanh rồi kiểm tra đứng yên. Xung nông trại 1 Hz cần 60 tick. Đây là lý do thời gian tường có thể hết trước khi đường đi, cắn câu hoặc ghi định kỳ hoàn tất. Không tăng maxSteps hoặc dùng thời gian tải để bù tiến trình.
- Mesa thay thế cũng là CPU. ANGLE gl/gles thông thường quay về SwiftShader. Không có WebGL2 cho game ở lần thử gl-egl đầu. Chỉ trong tiến trình thử riêng, dùng `EGL_PLATFORM=surfaceless LIBGL_ALWAYS_SOFTWARE=1` với `--enable-gpu --ignore-gpu-blocklist --use-gl=angle --use-angle=gl-egl --ozone-platform=headless`. Canvas xác nhận Mesa llvmpipe LLVM 19.1.7, OpenGL ES 3.2. HUD ở 16,582 s và 20,257 s. W tới −1,26 m ở cuối trace, walk trượt 12 s. Giữ cấu hình dự án, không lấy thời gian này để so GPU.
- Phép thử bốn lệnh vẽ điểm vào bốn pixel cho thấy `--disable-gl-drawing-for-tests` vẫn xuất điểm đỏ từ hai lệnh instanced. Trên PR ban đầu chỉ 1/8 ca thăm dò qua (74). Các ca 8, 9, 34, 43, 45, 66 và 79 trượt, kể cả FISH-05 ở bước poll sau Thả. Bật RASTERIZER_DISCARD độc lập vẫn chạy vertex shader. HUD ở 7,152 s nhưng walk vẫn trượt, z cuối trace −3,21 m.

**Trace sau khi đồng bộ** · [walk-JoL5ep](trace.json) từ cây làm việc sau sửa trên HEAD `051c296`. 1280×720, không lỗi console. Chunk Lake tải xong ở 844 ms, IndexedDB mở ở 1.075 ms, HUD ở 13.476 ms. W xuống lúc 27.393 ms, tick 5. Sau 10,216 s ở tick 20 và z −0,379 m. Sau 15,130 s ở tick 25 và z −0,633 m. W lên khi trình duyệt xử lý được thao tác ở 47.314 ms. Giữa các mẫu, ba lần đọc ma trận và truy vấn liên quan chiếm tổng khoảng 43,3 ms, nhỏ hơn nhiều khoảng trống 4–5 s giữa các callback. Giữ nguyên phép đọc vị trí, ngưỡng 12 s, quãng phanh và yêu cầu camera đứng yên.

## Kiểm soát chi phí hình học

Chỉ dùng để phân biệt lỗi logic và độ trễ của trình dựng. **Không đủ điều kiện nghiệm thu, không có ảnh hay chỉ số GPU hợp lệ.** Trong preview cục bộ riêng, gọi bốn hàm draw của context Three với count bằng 0. Vẫn tạo WebGL2, biên dịch shader, gửi uniform, lấy ma trận camera, chạy rAF, FixedLoop, input từ Playwright, HUD và IndexedDB. Không đổi đồng hồ, seed, bước mô phỏng, test, retry hoặc assertion. Không có hình 3D để kiểm bằng mắt. Ca đếm draw chỉ chứng minh có lệnh gửi. Không kiểm được hình, trễ khi GPU bận hay chi phí vertex/fragment. Không nhập dữ liệu này vào cache PASS. Giữ bản build, CLI nghiệm thu và cấu hình Playwright gốc nguyên vẹn.

| Ca trước sửa | main (giây) | PR (giây) |
|---|---:|---:|
| SAVE-01 v5 | 15,1 | 12,7 |
| SAVE-01 v6 | 11,4 | 9,1 |
| P08 | 14,1 | 15,6 |
| Loading | 12,2 | 9,2 |
| PB-02 chuột | 21,0 | 21,3 |

Cả hai đạt 5/5 ở phép cô lập so với 0/5 khi vẽ đủ. Trên cả hai bản, PB-02 từ chối ghi thu hoạch, revision 5 trước và sau reload, 0 rau. Cùng triệu chứng đã có ở main và phụ thuộc khối lượng render trong các mẫu này. Không có căn cứ quy toàn bộ 98 ca cho môi trường. Không thể loại trừ hồi quy chỉ xuất hiện lúc vẽ đủ, đặc biệt GPU thật, tải lần đầu, mất capture hoặc trễ giữa các khung.

## Thay đổi trên nhánh

- `open` và ba lần tải lại trong hai ca SAVE-01 dùng cùng `waitForWorld`. Đợi footer sau khi game khôi phục và vẽ, kiểm WebGL2 còn sống và chương trình đã bind. Tránh tạo context sớm từ test. Trước đây sau reload, đồng hồ kiểm hộp thoại bắt đầu từ lúc tải HTML, trong khi game còn dựng cảnh. Giữ actionTimeout 15 s, expect 10 s, giới hạn cả ca 120 s. Bước chờ sẵn sàng riêng có thể làm ca kéo dài hơn. Giữ bài loading đo trực tiếp từ lúc nhả chunk.
- Kiểm toàn bộ snapshot v5 sau hủy và tải lại. Trên v6, kiểm cá chờ, sổ, kho sáu hạt, túi chưa có cá, không còn hạt cà rốt và toàn bộ snapshot y nguyên sau reload trước khi bấm đúp. Giữ các kiểm tra thưởng sau quyết định.
- Thêm unit P08 qua Input, FixedLoop, di chuyển, va chạm, FarmSession và Interaction. Bốn khung dài 4 s chỉ tiến 20 tick và chưa có xung farm. Tiếp tục theo tick tới bến, nhả W, chờ nghỉ, chọn cần và giữ chuột giữa khung, ném, hủy và kiểm kho lưu không có cá chờ hay bản ghi mới.
- Không thay mã game, preset, shader, rig, RNG, schema hay dữ liệu người chơi. Giữ bộ ảnh và clip D106.

**Phạm vi thăm dò trên PR** · 27 ID khác nhau đi hết trong các lượt không xử lý hình học, trong đó có 26 ID trượt ở D106 và FISH-05. Bao gồm 5 ca trước sửa (`pr-control` và `probe2`) và 24 ca khi sửa (`money`, `line`, `warehouse`), trùng hai SAVE-01. Kiểm riêng sau khi thêm trang đọc cho SAVE-01 (`persistence`, 2/2) và FISH-05 (`fullbag`, 1/1). Cùng Playwright, link script vào preview thử riêng, không ghi vào dist. 72 ca trượt ban đầu còn lại mới được phân loại từ log. Không suy kết quả 106 ca sau sửa.

## Kiểm riêng câu, thao tác và phần thưởng

Phép cô lập hình học chạy bằng Playwright với một worker và thư mục kết quả riêng. Các đầu vào là chuột, phím và sự kiện chạm CDP từ spec. Các ca dùng đồng hồ trình duyệt. Không tính các số đo hay ảnh từ những lượt này vào hồ sơ hình hoặc P2.

| ID | Quan sát trong phép cô lập |
|---|---|
| 9, 34 · PB-02 chạm và hái hai lần | Cả hai qua. Chạm thu hai rau ở revision 6, sau reload giữ 2 và cây đã hái. Hai lần E vẫn chỉ có hai rau, ô trống, có bản trước. |
| 10, 30 · PA-03 và ENV-01–03 | Cả hai qua. Nhấn và nhả W giữa hai khung khi kéo chuột, chạy và nhảy. Kiểm xung 4×, tạm dừng, ẩn tab và mở lại sau một ngày. |
| 41–42 · G05 | Cả hai qua các trạng thái Charging, Casting, Waiting, Bite, Reeling, Caught và tải lại hai lần. Chuột đổi 12 lần, rô phi ID 1, 24,4 cm và 0,42 kg. Bấm đúp Giữ, sổ 1/1, túi 1. Chạm đổi 16 lần, trắm cỏ ID 1, 58,2 cm và 2,61 kg. Thả, sổ 1/0, túi 0. Assist và giảm rung giữ qua reload. |
| 43–46 · FISH-05, G02, P08, G06 | Túi đầy giữ cá chờ tới khi thả, không thay kho. Khóa di chuyển khi câu, đứt dây và tuột cá đều không ghi thưởng. Chọn 6 và giữ giữa khung lên đúng 100%, ném, hủy. Đổi slot, hủy chuột phải, mở sổ khi Bite, hết hạn và tải lại giữa lúc ném đều qua. |
| 66, 74 · SAVE-01 | Với điều kiện sẵn sàng và kiểm snapshot mới, hai ca qua ở lần cô lập đầu. Đối chiếu riêng lần bổ sung trang đọc bên dưới. |

**Kho và di chuyển** · 13/13 ca bổ sung qua ở phép cô lập. Các ca 67–73 và 75–78 gồm khôi phục v5 từ previous và beforeReplace, xuất dữ liệu hỏng, sửa có xác nhận, nhập hợp lệ và không hợp lệ, từ chối ghi, khóa hai tab, chống ghi đè revision mới khi thiếu Web Locks, mua bán và nhận hạt một lần. Hai ca 80–81 đi tới bến, nhảy, dừng, đặt lại và ngắt di chuyển bằng phím và joystick. Không suy ra thời gian phản hồi, chất lượng khung hình hoặc kết quả trên thiết bị thật.

**Tách xác nhận ghi khỏi luồng vẽ.** Trong lượt vẽ đủ ở 667×375, v5 từng hết 10 s ở poll đọc lại pending sau bấm đúp. Khi chờ chính trang game mở kết nối, đọc và báo hoàn tất, một lần poll có thể vướng nhiều khung chậm. Hai ca SAVE-01 nay mở một tài liệu HTML trống cùng origin trong chính browser context trước lúc khởi động game. Đưa game trở lại trước khi nạp. Trang phụ không khởi chạy game, không xin Web Lock và chỉ dùng giao dịch đọc. Kiểm snapshot đã biết trên trang này trước khi quan sát commit. Giữ assertion pending phải là null, kiểm cả bản previous và số lượng. Thêm kiểm nút Chép hiển thị ×2 sau khi mở túi trên trang game. Mỗi ca dùng context độc lập. FISH-05 sau đó cũng trượt poll 10 s ở lượt đủ cảnh. Dùng lại cùng cách đọc cho Thả cá, kiểm pending trước reload và toàn bộ snapshot sau reload, giữ nguyên assertion sổ và túi sau khi thả.

## Phạm vi bàn giao

- `cf4b7c7` chỉ thay kiểm thử. Không có thay đổi src, asset, cấu hình Playwright, selector hay production so với `051c296`. Giữ tám ảnh và hai clip D106. Không đo GPU hoặc cập nhật ngân sách.
- `test:dev` ban đầu phát hiện đọc trường private trong unit mới (run-W33e13). Đã chuyển sang đếm callback và so thời gian công khai. Static, typecheck, lint qua run-xLZ9YP. 48/48 kiểm tra selector qua. Build production trên mỗi bản thành công. `test:targeted` với 22 cờ `--suite` theo danh sách unit của plan qua 375/375 ở run-pc5BeL, gồm P08 mới. Lần đầu chỉ kiểm riêng P08 ở run-2F4NQG.
- T2 Extended / P2 dock. Discovery run-isMFUl khớp 106/106 ID gốc, 21 file, 9 ca độc quyền, dự báo 106 mới, 0 dùng lại. Ước tính PB-05A là 1.458 s cho 79 ca có mốc. Không chạy lại toàn bộ trên máy này do hai renderer phần mềm đều trượt walk, mã game không đổi và các mẫu đủ xác lập giới hạn thời gian. Chưa có snapshot D hợp lệ. Không dùng delta hoặc hạ P2.
- Báo cáo CLI `stable094` qua lượt unit có 19 lần gọi được ghi, 15 lệnh lỗi gồm các lần đối chứng và lỗi typecheck đầu. 941,048 s, 19 lượt ca browser thực chạy, không tái dùng browser, tái dùng 13 bước, 376 lượt unit đạt gồm một P08 chạy riêng. Lượt thăm dò ngoài runner báo tách ở trên. Không dùng tổng lần chạy thay số ca duy nhất.
- **Cần kiểm trên máy thật** · Chromium, Iris Xe Medium và cùng build hai bên. Kiểm mở HUD, click mở túi sau reload, input chạm/nhả và mất capture, W tới bến, G02/G05/G06, PB-02, lạm dụng nhấp đúp, SAVE-01 và FISH-05. Chạy đủ phần chức năng T2 và P2 dock 3 × 60 s mỗi bản theo điều kiện chuẩn. Kiểm E08-01 lúc gương hiện lại, khựng lần đầu, p95/p99, dây, tay, phao xa, Android/iOS Low, Assist, giảm rung và nền/khôi phục. Giữ VA04-01/02 và các FAIL cũ. Chủ dự án duyệt hình sau khi xem trên thiết bị.

## Lệnh kiểm lại

Lập plan theo base tích lũy, một worker. Dùng `--list` khi lệnh chọn có P2 trên Cloud. Từng lệnh targeted xác minh build trước khi chạy Chromium. Giữ nguyên test loading đo từ lúc nhả chunk. [Hướng dẫn nghiệm thu trên GPU](../README.md) dùng mã phiên và điều kiện riêng cho máy đại diện.

```sh
npm run test:dev -- --session stable094 --workers 1
npm run test:strategy
npm run test:plan -- --session stable094 --workers 1 --base 845d25f --task sub-phase --scope landscape,rod,fishing --perf P2 --route dock
npm run test:changed -- --session stable094 --workers 1 --base 845d25f --task sub-phase --scope landscape,rod,fishing --perf P2 --route dock --list
npm run test:targeted -- --session stable094 --workers 1 --suite tests/browser/inventory.spec.ts --name SAVE-01
npm run test:targeted -- --session stable094 --workers 1 --suite tests/browser/fishing.spec.ts --name 'P08 C01'
npm run test:targeted -- --session stable094 --workers 1 --suite tests/browser/loading.spec.ts --name 'spawn waits'
npm run test:targeted -- --session stable094 --workers 1 --suite tests/browser/contact.spec.ts --name 'mouse PB-02'
npm run test:targeted -- --session stable094 --workers 1 --suite tests/browser/fishing.spec.ts --name FISH-05
npm run test:report -- --session stable094
```

**Đo nguyên nhân khi cần** · Sau build, từ gốc checkout, để trống cổng 4173, chạy riêng `node docs/evidence/09.4/stabilization/walk.mjs`. [Mã quan sát](walk.mjs) dùng chính open, trackScene và walk với W, giữ cảnh đầy đủ. Đọc tick qua cây React của bản production, ghi input, mốc HUD, renderer và thời gian truy vấn WebGL. Script tạo tệp mới trong test-results và trả lỗi nếu walk không tới đích. Có chi phí đo và phụ thuộc cấu trúc React. Không dùng kết quả để cấp PASS.
