# PB-02 · Nhấn, chạm và lưu · 16/12/2026

Bắt đầu trên main sạch tại `3df2ffa334574f171ce65a9da972459176fc656e`. [D69](../../../DECISIONS.md) mở rộng ngoại lệ tới [PB-02](../../../../phases/06b-interaction.md). 06A và 06B vẫn PARTIAL. Chưa mở PB-03. Xem [D70](../../../DECISIONS.md), [luồng dữ liệu](../../../TECHNICAL.md), [hoạt ảnh](../../../ANIMATION.md) và [ID](../../../INTERACTION_MATRIX.md).

## Phạm vi đã kiểm

| Hành vi | Kết quả tự động | Giới hạn |
|---|---|---|
| P09–P12, F03 | Phát lại cùng cạnh E trong 60 tick, một hoặc năm tick mỗi frame. Chỉ gọi xới một lần. Có và bỏ clip cho cùng farm. Đọc phản hồi hai lần mỗi frame không phát lại âm hoặc rung. | Lệnh tức thời giữ tick cũ. Lưỡi cuốc chạm sau 480 ms, không dùng clip quyết định lúc trừ đồ. |
| F03, F06 | Lưỡi chạm và dòng bắt đầu ở cùng frame gọi âm trong phép thử dưới đây. Ngắt sau lệnh tưới bỏ âm chờ, giữ 40% ẩm. | Đo khi đang cầm đúng dụng cụ ở ô 02. Chưa đo tiếng thực ra loa hoặc thời gian nước đi hết đường rơi. |
| F08 | Hai ô chín, hai lượt hái, phát lại ID đầu. Ghi cũ không xác nhận lượt sau. Lỗi ghi giữ dữ liệu trong bộ nhớ để xuất. | Giỏ tạm tối đa 8 chỗ, không được lưu. Kéo qua nhiều ô để hái thuộc F09/PB-04. |
| A12, P12 | Giữ thu dê qua đủ 2 giây active ở 30/60/90/144 Hz và 1×/2×/4×. Ở biên kiểm nhả, đổi slot, quay đi, đổi produced, pause, mất quyền ghi và hết chỗ. | Nhả được quan sát tại tick cuối thì ngắt trước khi cộng tick. Chi tiết tay theo loài thuộc PB-05A. |
| SAVE, D40 | Chờ ghi đúng snapshot, lỗi trước và sau bản ghi cũ, reload, không tái phát thưởng. Kiểm IDB trên build khi không có AudioContext và vibrate. | Ca từ chối lưu dùng abort chủ động trong trình duyệt thử nghiệm, không phải hỏng ổ đĩa vật lý. |

Không đổi cơ chế câu, quyết định cá, rollback giao dịch hay world v5. Phần tích hợp về sau cần giữ ID khi thêm tương tác nhà 07, dùng thời gian active cho mốc và tách thời tiết 08, kiểm lại vị trí bề mặt và âm sau khi thay model ở 09.

## Ca kiểm tra quyết định

- [Unit](../../../../tests/unit/contact.test.ts) · [log 22/22](unit.txt). Hai lượt thu luống đang chờ sau lần ghi tốc độ. Lệnh số 7, intent số 1, plot-2, slot 4. Bản cũ revision 2 vẫn 0 rau. Ghi mới thành công ở revision 3, reload đủ 4 rau từ hai ô. Khi quota lỗi, không có revision xác nhận, reload 0 rau và cây vẫn còn, bản xuất bộ nhớ giữ 4 rau. Phát lại cùng ID không gọi lại thay đổi đã tiêu thụ.
- [Playwright](../../../../tests/browser/contact.spec.ts) · [log quay 2/2](capture.txt). Tắt AudioContext và vibrate trước khi mở game. Dùng đường đi thực tới ô 02 rồi nhấn bằng chuột hoặc chạm. [Clip khi hủy giao dịch](failed.webm) có revision 5 → 5, túi 0 rau và cây chín còn nguyên. [Clip khi lưu được](saved.webm) có revision 6 → 6, đủ 2 rau. Cả hai trên bản thử Lake-Dy_9dqem trước tinh chỉnh mốc nước và xử lý ngắt. Revision cụ thể có thể khác do autosave.

## Kiểm điểm chạm

[Mã đo rig](rig.txt) · [Từng mẫu](rig.json). Từ gốc repo, `Get-Content -Raw docs/evidence/06B/PB-02/rig.txt | node --input-type=module`. Đo trên camera 70°, chuột ở luống 02, pose cố định. Mốc hình là khung đầu lưỡi tới mặt luống hoặc lưu lượng từ đầu vòi dương. Mốc âm là khung gọi bộ phát. Lưu riêng rig trong lúc tinh chỉnh, sau đó [unit](unit.txt) lặp trên mã cuối. Sai lệch cho phép tối đa một frame trình bày ở tốc độ ổn định.

| Hz mô phỏng | Xới, hình / âm | Tưới, hình / âm | Số đoạn nước tối đa trong mẫu |
|---:|---:|---:|---:|
| 12, 5 tick/frame | 6 / 6 | 4 / 4 | 35 |
| 30 | 15 / 15 | 9 / 9 | 84 |
| 60 | 30 / 30 | 17 / 17 | 168 |
| 90 | 45 / 45 | 26 / 26 | 252 |
| 144 | 72 / 72 | 41 / 41 | 406 |

Ở mốc thử 220 ms, tiếng nước sớm 1/1/2/3/5 frame tương ứng các hàng trên. Chuyển sang bước active thứ 16 sau lệnh. Không tăng pool 7 × 100 đoạn hay 28 hạt đất. Một âm xới gồm một nguồn nhiễu và một âm trầm. Một âm tưới có 9 nguồn ngắn, không tạo loop mới. Haptic tối đa một xung trong một frame nếu chạm và không Giảm rung. Giữ một lần resolve ở tick thường, dùng lại proxy 16 con theo PB-01. Lệnh nhận phản hồi tra vị trí khi áp dụng, không truy vấn lại đường nhìn trong renderer.

## Môi trường và cách chạy

Windows 11, Intel Iris Xe, ANGLE Direct3D11, Chromium headless 160.0.8195.19. Cấu hình thường, 1366×768 DPR 1, touch giả lập 844×390. Các script đo bật GPU và cho phép SwiftShader, log nhận Iris Xe. Không có điện thoại, người chơi hay máy đo âm và rung trong phiên này.

1. `npm.cmd run test:plan -- --task sub-phase --scope world,hands` dự kiến T2. `npm.cmd run build -- --outDir test-results/pb02-base` dựng mốc Lake-CFq3L-ZM. Chạy `node tests/movement.mjs pb02-before test-results/pb02-base` và hai lượt quay `node tests/garden-actions.mjs pb02-old-hoe test-results/pb02-base video`, `node tests/garden-actions.mjs pb02-old-water test-results/pb02-base video water`. Exit 0. Không chạy E2E đầy đủ trước sửa.
2. `npm.cmd test -- tests/unit/farm-session.test.ts tests/unit/target.test.ts tests/unit/hands.test.ts tests/unit/controls.test.ts` qua 66/66. Typecheck đầu lỗi TS2345 do TypeScript suy rộng phase thành string. Khai báo kiểu Effect và kiểm lại qua. [Unit đầu](unit-first.txt) trượt 1/17 do ngắt sau thu đã ghi đè denied thành cancelled khi túi đầy. Chỉ đóng token còn mở. `npm.cmd test -- tests/unit/contact.test.ts -t "on full"` qua 1/1. Thêm 5 ca so mốc rig, `npm.cmd test -- tests/unit/contact.test.ts --reporter=verbose` qua 22/22.
3. Quay riêng từ thư mục mới dưới test-results với `$env:PB02_VIDEO='1'` trong tiến trình cục bộ và `../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --project=chromium contact.spec.ts --output=journey --reporter=list`. Không quay trong lượt đo hiệu năng.
4. Tính lại plan cùng cờ. Lake, App và FarmSession nâng lên T3. `npm.cmd run test:changed -- --task sub-phase --scope world,hands --list` [thu 81 ca](list.txt). Danh sách chỉ để đối chiếu tên và phạm vi.

### Phát hiện khi xem ảnh

[Ảnh đầu](failed-first.png) cho thấy cảnh đã bỏ cây nhưng thông tin còn dự báo “+2 vào túi” và nhãn ngắm báo “Chưa có cây”. Đã dừng [lượt T3 trung gian](t3-interrupted.txt) ở Lake-CHg8Y4QK để sửa. 16 ca đầu qua, từ ca 17 trở đi worker và preview đang bị dừng, các dòng lỗi 17–29 không dùng để kết luận. Đổi chữ thành sản lượng, ẩn nhãn hành động khi chờ kho đồ hoặc gặp lỗi. Sau lỗi thu, đồng bộ luống với snapshot đã ghi, vẫn giữ bộ nhớ để xuất. Bổ sung assertion cho bảng và nhãn ngắm.

[Chạy lại riêng ca chuột](retry.txt) với `-g "mouse .*PB-02"` qua 1/1 trên Lake-B0Hsh7QS, revision 6 → 6 và 0 rau. [Ảnh sau sửa](failed.png) · [Clip sau sửa](failed-final.webm).

### Hồi quy trên Lake-B0Hsh7QS

`npm.cmd run test:changed -- --task sub-phase --scope world,hands` bắt đầu 10:51:25, kết thúc 11:15:31. [Log T3](t3-first.txt) exit 1. Kiểm tra tĩnh, 11/11 ca bộ chọn, typecheck, lint, 239/239 unit, build qua. Playwright 1 worker, 23 phút, 79 qua, 2 trượt, 0 bỏ. Cả hai ca thu PB-02 qua. Chạy riêng `fishing.spec.ts target.spec.ts -g "G02 locked movement|mouse .*PB-01 P09 P10 P12" --repeat-each=2` trên Chromium cùng dist, [4/4 qua](retry-both.txt) trong 2,5 phút. Kết quả chạy lại chưa giải thích được lỗi đầu nên kiểm tra tiếp.

- [P12 chuột](target-first.png) ghi 79,9833% ở ô 02 dù đã nhả capture sau khi thấy 40%. Hai lượt thử lại đều đúng 40%. [Tách riêng sự kiện Chromium](capture-events.txt) trên vùng nhận chuột. Gọi releasePointerCapture trước chuyển động đầu tiên ở 0, 17, 100, 250 và 500 ms. Cả năm lượt chỉ nhận pointerdown (có capture), pointermove và pointerup (đã mất capture). Không có gotpointercapture hay lostpointercapture. Khi thiếu sự kiện, bản cũ có thể tiếp tục tưới sau cooldown 1 giây. Log T3 không ghi chuỗi sự kiện nên chưa thể kết luận đó là nguyên nhân duy nhất.
- Bổ sung kiểm tra capture thật trước khi đọc cờ ngắt ở mỗi tick, dùng chung cho vùng cảnh và nút tương tác. Khi mất capture, bỏ đúng lệnh chờ theo con trỏ và ngắt giữ dù chưa có pointermove. Giữ nguyên nhấn ngắn, cooldown và ngưỡng kiểm. Ca unit mới trượt lần đầu khi chưa có checkHolds. Sau sửa [23/23 qua](unit23.txt) với `npm.cmd test -- tests/unit/contact.test.ts --reporter=verbose`.
- [G02](g02-first.png) trượt ở tọa độ Y từ +2,1300 sang −2,1300 m. [Phép đo](dock.txt) ghi đồng thời camera chính và lần tải viewMatrix gần nhất trên [hai bản](dock.json). Bản gốc và Lake-B0Hsh7QS đều có các cặp Y trái dấu ở bến. Camera chính giữ nguyên cả ba tọa độ khi thử S, Shift và Space trong 250 ms. Không tái hiện đổi dấu ở lần lấy mẫu đó. Bộ đo cũ nhận cả lượt phản chiếu. Nay trackScene chỉ lưu mắt ở đích vẽ chính, báo lỗi khi G02 thiếu ma trận. Giữ đối chiếu ba trục 4 chữ số, hai lần quăng, kiểm đứt dây, tuột cá và sổ cá. Không thay luật câu.
- Chạy lại các phép chẩn đoán từ gốc repo bằng `Get-Content -Raw docs/evidence/06B/PB-02/<tên>.txt | node --input-type=module`. Các script so hai bản cần bản gốc ở test-results/pb02-base, bản mới ở dist, cổng 4186 trống. Mỗi lượt ghi ra test-results, giữ riêng dữ liệu gốc trước khi đo tiếp.

### Xác minh sau sửa trên Lake-DzMYcON5

- `npm.cmd run test:plan -- --task sub-phase --scope world,hands` trên [toàn diff](plan.txt) chọn T3. Kiểm lại toàn bộ vì đã sửa input dùng chung, App, Lake và bộ đo Playwright sau lỗi. `npm.cmd run test:changed -- --task sub-phase --scope world,hands` từ 11:20:05 đến 11:41:51, [exit 0](t3.txt). Static, 11/11 test bộ chọn, typecheck, lint, 240/240 unit trong 17 tệp, build và 81/81 Playwright qua. Một worker, 21,3 phút trình duyệt, 0 trượt, 0 bỏ. Chromium 160.0.8195.19 65/65, Chrome 158.0.8127.108 và Edge 159.0.4402.55 cùng 8/8. Vite vẫn cảnh báo chunk lớn hơn 500 kB.
- P12 ca 62/64. Sau mất capture chuột, ô 02 còn 39,9667% ẩm, sau touchCancel còn 40%. G02 ca 32 qua trong 38,5 giây. Giữ hồi quy câu G05, FISH-05, G06, đồng hồ 4×, reload và hai tab. Thời gian ghi lại sau reload ở ca chăm gà là 3.764 và 3.707 ms.
- F08 ca 6/7. [Lỗi ghi bằng chuột](after/failed.png), revision 5 → 5 và 0 rau. [Thu thành công bằng touch giả lập](after/saved.png), revision 6 → 6 và đúng 2 rau. A12 ca 16/17 thử ngắt, giữ đủ và tải lại. [Dê](after/goat-hold.png) · [Cừu](after/sheep-hold.png). Các ảnh ở thư mục after lấy từ bản đã sửa capture.
- Mã mới vẫn cần playtest, kiểm trên máy đích, bao gồm loa và rung, trước khi kết luận về cảm giác điều khiển. T3 xanh không đóng các gate này.

## Chi phí trước và sau

`node tests/movement.mjs pb02-after`, cùng [tuyến](../../../../tests/movement.mjs) hiên → xoay → bến → chọn cần → đi lui tới, cùng máy và trình duyệt. Chờ 3 giây sau khi thấy cảnh. Lượt 0 quay riêng [trước](before/movement.webm) và [sau](after/movement.webm). [Bến trước](before/dock.png) · [Bến sau](after/dock.png). Lấy trung vị ba lượt 60 giây cho từng chỉ số, riêng số khoảng dài cộng cả ba lượt. Dữ liệu gồm thời điểm input, số draw từng mẫu và heap đầu/cuối.

| Chỉ số | 3df2ffa · [1](before/1.json), [2](before/2.json), [3](before/3.json) | PB-02 · [1](after/1.json), [2](after/2.json), [3](after/3.json) |
|---|---:|---:|
| FPS trung bình / trung vị | 59,42 / 59,88 | 59,65 / 59,88 |
| p95 / p99 (ms) | 16,8 / 16,8 | 16,7 / 16,8 |
| Khoảng >50 / >100 ms | 16 / 8 | 10 / 4 |
| Dài nhất trong ba lượt (ms) | 216,6 | 166,7 |
| Draw trung vị / đỉnh điển hình | 47 / 89 | 47 / 89 |
| Khung có phản chiếu | 1.946 | 1.952 |
| Khung đầu có ma trận mắt (ms) | 2.161,4 | 1.803,9 |
| Transfer (byte) | 395.820 | 397.396 |
| JS Lake / index gzip (kB) | 283,83 / 109,02 | 284,36 / 110,08 |

Có 3 → 1 khoảng >100 ms khi xoay lần đầu, 3 → 3 ngay sau chọn cần, 2 → 0 quanh thao tác S. Cảnh báo số bước bỏ đầu tiên từng lượt là 3/2/1 → 1/3/5. Không suy tổng số bước từ cảnh báo đầu. Trùng thời điểm chưa xác định nhân quả. Giữ [K11-03 / P06-02](../../../KNOWN_ISSUES.md) và [điều tra trên PB-01](../PB-01/turns.json). Mốc khung đầu có thể chịu ảnh hưởng cache. Không dùng 59,88 để kết luận đạt 60 Hz. Chưa đo nguồn, nhiệt, VRAM, bộ nhớ dài hạn, từng pass trên GPU hay máy đích. Không đóng QA-01.

### Tại ô 02

Dùng [garden-actions](../../../../tests/garden-actions.mjs) với `node tests/garden-actions.mjs pb02-new-hoe dist video`, `node tests/garden-actions.mjs pb02-new-water dist video water` và `node tests/garden-actions.mjs pb02-frames dist`, đều exit 0.

| Hành động | Trước | Sau |
|---|---|---|
| Xới | [Clip](before/hoe.webm) · [log](before/hoe.json) | [Clip](after/hoe.webm) · [log](after/hoe.json) |
| Tưới | [Clip](before/water.webm) · [log](before/water.json) | [Clip](after/water.webm) · [log](after/water.json) |

[Ảnh từng bước](after/capture.json) với đồng hồ điều khiển riêng, đơn vị ms. [0](after/idle.jpg) → [240](after/prepare.jpg) → [384](after/swing.jpg) → [496](after/impact.jpg) → [688](after/recovery.jpg) → [992](after/rest.jpg). Ảnh 496 ms cho thấy lưỡi cuốc ở mặt luống. Dùng phép đo rig ở trên để tìm khung chạm đầu tiên.

[Script đo riêng](probe.txt) chạy Chromium lần lượt bản gốc, mới, mới, gốc, gốc, mới. Chờ 3 giây tại ô 02, nhấn E để xới, chọn bình sau 1,3 giây, nhấn E sau 0,7 giây rồi chờ 1,6 giây nữa. Thời gian callback rAF gồm cả gửi lệnh, không đại diện toàn bộ CPU. GPU dùng EXT_disjoint_timer_query_webgl2 và bỏ kết quả khi có cờ disjoint. Đo lịch nguồn âm nhiễu đầu tiên từ keydown bằng performance.now và độ lệch so với AudioContext.currentTime. Không đo âm ra loa. Các phép đo chẩn đoán này có thêm chi phí, tách khỏi tuyến 60 giây.

[Đủ sáu lượt](probe.json) đều xới và tưới đúng ô 02, đạt 40% và ghi nhận 1 nguồn nhiễu xới, 9 nguồn nước mỗi lượt. Trung vị của ba lượt mỗi bản như sau.

| Chỉ số | Trước | Sau |
|---|---:|---:|
| Callback có draw, trung vị / p95 (ms) | 1,50 / 3,50 | 1,50 / 2,80 |
| GPU trung vị / p95 (ms) | 4,88 / 7,29 | 5,16 / 6,63 |
| Khoảng rAF p95 (ms) | 16,8 | 16,8 |
| Draw trung vị / đỉnh điển hình | 31 / 92 | 31 / 90 |
| E → lịch âm xới (ms) | 174,5 | 492,5 |
| E → lịch âm nước (ms) | 11,7 | 279,5 |

Mốc lịch âm mới bám lưỡi cuốc 480 ms và đầu vòi 266,7 ms sau tick nhận lệnh. Khoảng dài 366,6 ms lúc xới và 133,4 ms lúc tưới chỉ xuất hiện ở lượt đầu bản gốc. Bản mới có khoảng tối đa 50,1 ms. GPU trung vị tăng khoảng 0,28 ms, p95 giảm 0,66 ms. Xét từng cặp theo thứ tự chạy, GPU trung vị 4,82 → 5,56, 4,88 → 4,94 và 6,63 → 5,16 ms. Hai bản có độ dao động chồng lấn. Chưa thể quy thay đổi cho một hiệu ứng cụ thể. Không dùng mẫu ngắn này để kết luận chi phí trên điện thoại.
