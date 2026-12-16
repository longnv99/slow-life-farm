# 06B · PB-04 · Vườn · 16/12/2026

HEAD và base trước sửa `3d1d40b06303a0bbf06260460d1e508981015b5d`, main sạch. Node 22.14.0, npm 11.6.4, Windows 11, Intel Iris Xe. [D69](../../../DECISIONS.md) cho phép riêng PB-04, không miễn gate 06A. Mốc đóng toàn 06B vẫn là `0e30cba`. PARTIAL, dừng trước PB-05A.

## Phạm vi và cách kiểm

Task sub-phase, scope farm,hands,input,world,audio,scene,session,inventory. F01–F12, FARM-01–07, hồi quy PB-01–03, đồng hồ, câu và lưu. [Unit](../../../../tests/unit/gardening.test.ts) và [Chromium](../../../../tests/browser/gardening.spec.ts) dùng dữ liệu riêng. Chromium 160.0.8195.19, 1366×768 chuột/phím và 844×390 cảm ứng giả lập. Ảnh và video từ dist. Chưa có người chơi duyệt hoặc thiết bị di động thật.

## Xem chuyển động

[So trước và sau theo từng giống](compare.html) · [Đưa cà chua về giỏ](after/tomato.webm) · [Nhổ cà rốt](after/carrot.webm) · [Đầy túi khi đang hái](after/touch-F09.png)

Mỗi clip thu dùng một phiên mới. Dựng ô 02 bằng dữ liệu đạt validFarm, đặt một cây chín đủ lượt đầu, ô 03 có cà chua đang lớn. Dùng WASD đi từ hiên, xoay chuột, 5 và E. Chụp hai thời điểm và đọc IndexedDB. [Bản gốc](before-harvest.txt) Lake-DshnqzrJ và [bản có động tác](after-harvest.txt) Lake-Ct2EgSth. Số nhận theo thứ tự xà lách, cà rốt, cà chua, dâu tây, bắp cải, hướng dương, khoai tây, bí đỏ đều là 2, 3, 3, 3, 2, 2, 4, 2. Giữ hình gốc JPG, rút mỗi clip lấy 3,5 giây cuối ở 960×540 bằng FFmpeg đi kèm Playwright, tốc độ gốc, không âm thanh. Camera dừng theo điều khiển thực nên góc có sai khác nhỏ.

Đã xem chuỗi khung cách 200 ms. Cà chua, dâu còn tán sau lần đầu. Củ bật cùng đất, quả tới tay phải rồi rơi bên quai giỏ trái. Hướng dương ở sát mép trên khi cúi sâu. Tám clip thu có trước khi chỉnh nhịp âm chạm, van, góc nâng túi hạt và ngắt gieo ở chế độ bật/tắt. Hồi quy tám giống kiểm lại trên rig của build cuối qua unit. Chưa đánh giá độ khớp mọi ngón, sự thoải mái hoặc độ trễ loa/mô-tơ rung trên thiết bị thật.

**Dụng cụ và van trên build cuối.** [Trước](before-tools.txt) và [sau](final-tools.txt) khi [xới, gieo, bón, tưới](after/tools.webm). Bón bằng nút Phân, kiểm cờ bón ở 02 và độ ẩm ô 03 từ 10% lên gần 50%. [Túi hạt lần đầu](sow-first.jpg) và [tư thế đã nâng](after/sow.jpg). [Van](after/valve.webm) dùng 12 luống cà chua trong nhà kính mở, ẩm 5% ban đầu. [Trước](before-valve.txt) và [sau](after-valve.txt) cùng báo tưới 12 ô. Khi đọc lại, ô đầu còn trên 44%. Hai cặp lấy 15 và 6 giây cuối, cùng quy cách với clip thu. Trong video van, khi xoay xong thì nước đã ngừng rơi. [Ảnh giọt nước](after/spray.jpg) ở lượt riêng xoay ngay 60 ms sau khi nhấn E, không quay video.

## Ma trận kiểm chứng

| ID | Kết quả trong phạm vi tự động | Giới hạn |
|---|---|---|
| F01, F11 | PASS ngắm, xem trạng thái, khóa 27, chỉ quầy, chặn cửa và mua kính qua target, fixtures, depth, gardening. | Còn playtest ở biên. |
| F02, F04, F05 | PASS chọn giống, kéo từ 02 qua 01 rồi quay lại và tới 03. Hai hạt, hai cây, hết hạt dừng, không gieo chồng, reload đúng. [Chuột](after/mouse-F05.png), [touch](after/touch-F05.png). | Đổi giống, nhả trước ô tiếp và tùy chọn bật/tắt còn có unit. |
| F03, F06, F07 | PASS xới, gieo, bón, tưới, kiểm hình học cuốc và vòi, giữ qua ô, cooldown, bón một lần qua các lứa. | Còn góc cực trị khi chuyển slot và đổi đích nhanh. |
| F08, F09 | PASS giữ 27 khóa → 06 chín → 27 → 06. Qua hai ô xà lách rồi thiếu chỗ ở ô thứ ba, tổng 4, giữ nguyên nguồn và túi khi từ chối. [Chuột](after/mouse-F09.png), [touch](after/touch-F09.png). Unit kiểm từng giống ở một trong 30/60/90/144 Hz, ID quay lại đã chín và giỏ theo đúng lần ghi. | Lỗi ghi PB-02 kiểm bằng chuột. Chưa thử tất cả tổ hợp giống × tần số × thiết bị. |
| F10 | PASS desktop hủy và xác nhận nhổ không nhận hàng, domain và save giữ điều kiện cũ. | Nhổ qua hội thoại bằng touch và trường hợp chạm đúp trên thiết bị thật chưa xác minh riêng. |
| F12 | PASS [chuột](after/mouse-F12.png) và [touch](after/touch-F12.png) với một ô đủ điều kiện. Unit xen đất trống, ô đầy, bình trước và sau van. Depth kiểm 12 ô và thu cà chua rồi reload. | Cần xem độ sát tay với vành van ở mọi khoảng cách. |

Không thay điều kiện nghiệm thu FARM-01–07. Hồi quy thao tác, growth, mưa, lứa và túi theo domain và hành trình. Phần không mỏi của FARM-06, máy đích, cảm giác ở tốc độ rê khác nhau, thường và Giảm rung vẫn UNVERIFIED.

## Các lượt thử

1. Lệnh npm mặc định của PowerShell nhận sai cờ sub-phase. Dùng npm.cmd để truyền nguyên cờ cho CLI. [Plan](plan.txt) chọn T2. Một worker vì có lúc Windows chỉ còn 958.424 KiB RAM trống. Không chạy T3.
2. `npm.cmd test -- tests/unit/gardening.test.ts tests/unit/hands.test.ts tests/unit/contact.test.ts` [lần đầu](unit-first.txt) 49/53. Bốn ca mới đặt mắt sau biển ở ô 01. Chuyển sang tiếp cận từ phía nam, giữ nguyên LOS. [Chạy riêng gardening](unit-retry.txt) qua 6/6. Sau đó thêm hai ca kiểm nhịp âm và nhả hạt khi bật tùy chọn tưới.
3. Từ test-results/pb04-browser chạy Playwright với `--config=../../playwright.config.ts --project=chromium tests/browser/gardening.spec.ts --reporter=list --output=first`. [Lần đầu](browser-first.txt) 5/8. Ba ca desktop đọc vị trí nút cảm ứng bị ẩn. Chỉ đọc hộp nút khi dùng touch. [Lệnh lọc qua .cmd](browser-retry.txt) bị tách tại ký tự ống, chưa chạy. Dùng `node ../../node_modules/@playwright/test/cli.js test` với cùng cờ và `-g 'mouse.*(F05|F09)' --output=retry2`. [Kiểm lại](browser-retry2.txt) qua 3/3. T2 kiểm lại toàn bộ.
4. [Lượt quay gốc hỗn hợp](before-clip.txt) đi sang 01 bị hụt ô khi xoay tới cà rốt, số nhận 0. Dùng cùng ô 02 cho cả tám giống để đối chiếu. Bản nâng túi đầu còn che tay trái sau bảng hạt. Điều chỉnh tư thế ở [hands](../../../../src/render/hands.ts). Giữ nguyên HUD, input và FOV.
5. [T2](t2.txt) run-Cm7u88, exit 0. `npm.cmd run test:plan -- --task sub-phase --scope farm,hands,input,world,audio,scene,session,inventory --workers 1`, sau đó `npm.cmd run test:changed` cùng cờ. PASS static, selector 21/21, typecheck, lint, 269 unit trong 19 file, build Lake-DC2URTUN 1.034,54 kB, gzip 289,26 kB. Còn cảnh báo chunk trên 500 kB. Collection 77 ca trong 15 spec. PASS mới 70 chức năng và 7 độc quyền Chromium, không skip, tái dùng 0. Có FISH-05, SAVE-01, farm clock, tăng trưởng 4×, PB-01–03, lỗi và đọc lại. Không chạy Chrome, Edge hoặc T3.
6. Sau khi cập nhật tài liệu và minh chứng, [lập plan trên toàn diff](final-plan.txt) vẫn chọn T2. [Kiểm lại](recheck.txt) cùng cờ, exit 0. Chạy lại kiểm tĩnh và collection, tái dùng selector, typecheck, lint, 19 file unit, build và 77 ca Chromium của run-Cm7u88 còn khớp. Không tính lượt tái dùng là ca chạy mới.

## Đo trước và sau

Production, Windows 11, Chromium headless 160.0.8195.19, ANGLE Iris Xe D3D11, 1366×768 DPR 1. Bản gốc Lake-DshnqzrJ và bản cuối Lake-DC2URTUN. Cờ `--enable-gpu --enable-unsafe-swiftshader`. Phiên độc lập, dừng ở ô 02, chờ 3 giây, không quay hay chạy cùng CLI khác trên GPU. Dùng open, controls, walk, trackScene và measureScene của [support](../../../../tests/browser/support.ts). Không xác định nhiệt, nguồn, tần số màn thực hoặc preset phát hành.

| 60 giây, cây chín ở 01 | FPS trung bình trước → sau | p95 ms | Đỉnh draw | Số khung >100 ms | Max ms |
|---|---:|---:|---:|---:|---:|
| Xà lách [gốc](before/perf1.json) / [mới](after/perf1.json) | 58,52 → 44,69 | 16,8 → 33,4 | 139 → 142 | 4 → 4 | 266,7 → 316,7 |
| Cà rốt [gốc](before/perf2.json) / [mới](after/perf2.json) | 50,87 → 47,67 | 33,4 → 33,4 | 140 → 142 | 1 → 1 | 166,7 → 100,1 |
| Cà chua [gốc](before/perf3.json) / [mới](after/perf3.json) | 41,19 → 50,82 | 33,4 → 33,4 | 140 → 142 | 1 → 0 | 133,3 → 66,7 |

Cuốc, gieo, tưới 02, thử gieo lên cây ở 03, tưới, thu 01, lặp 10 vòng chuyển bình qua 02/03. Log lưu HUD, revision, số nhận, heap CDP hai đầu. Việc xoay bằng chuột khi cầm bình có thể tưới ngay từ lúc bắt đầu kéo. Lệnh tiếp theo vẫn phải qua cooldown. Ba lượt mỗi bản lần lượt trồng xà lách, cà rốt, cà chua ở 01. Trung vị FPS trung bình giảm 6,29%, p95 33,4 ms, FPS trung vị 59,88 cả hai bản. Trung vị mở fixture tới khung có footer và WebGL 3.092 → 2.650 ms. Transfer 402.361 → 405.383 B. Đo thêm cùng một giống, đổi thứ tự bản để điều tra.

## Đối chứng cùng giống cà chua

Sáu tiến trình Chromium mới lần lượt chạy gốc, mới, mới, gốc, gốc, mới. Cùng fixture và đường đi ở trên, cố định ô 01 là cà chua chín. Đo riêng 60 giây sau 3 giây chờ, ghi khoảng giữa các callback, số draw, thời điểm và dòng thông báo ở khung dài. Cả sáu lần thu được 3 quả và cây ra lứa mới.

| Lượt | Mở ms | FPS trung bình | p95 / p99 ms | Draw đỉnh | >100 ms | Max ms |
|---|---:|---:|---:|---:|---:|---:|
| [1 gốc](before/pair1-1.json) | 2.538 | 58,60 | 16,8 / 16,8 | 140 | 3 | 283,4 |
| [2 mới](after/pair2-1.json) | 3.103 | 57,52 | 16,8 / 33,4 | 142 | 4 | 300 |
| [3 mới](after/pair3-1.json) | 3.284 | 58,25 | 16,8 / 33,3 | 142 | 6 | 333,3 |
| [4 gốc](before/pair4-1.json) | 2.873 | 58,24 | 16,8 / 16,8 | 140 | 5 | 366,6 |
| [5 gốc](before/pair5-1.json) | 2.942 | 58,70 | 16,8 / 16,8 | 140 | 4 | 316,8 |
| [6 mới](after/pair6-1.json) | 2.997 | 50,27 | 33,4 / 50 | 141 | 6 | 450 |

Trung vị của ba FPS trung bình 58,60 → 57,52 (−1,85%). FPS trung vị từng lượt đều 59,88. Trung vị p95 giữ 16,8 ms, p99 tăng 16,8 → 33,4 ms. Tải tới fixture 2.873 → 3.103 ms (+8,03%). Có 12 → 16 khoảng trên 100 ms, tập trung trong 13 giây đầu. Cả hai bản cùng có ở lúc xới và khi thu, gồm lúc đang hiện thông báo lưu và khi báo nhận hàng. Bản mới có thêm hai lượt ở lúc chọn hạt và một ở lúc cầm giỏ. Khi lặp chuyển bình 10 vòng sau đó không thấy khung trên 100 ms. Dòng thông báo chỉ định vị thao tác, chưa đủ quy nguyên nhân cho IndexedDB, shader hay GPU. Không loại lượt 6. Giữ cảnh báo PB04-02.

**Chẩn đoán trong cùng tiến trình.** [Lần đầu](warm-missed.json) rê hụt 01, nhận 0, dừng phép đo. Đổi sang tay trống, quay qua 02 rồi ngắm lệch 0,18 m về phía 02 trong ô 01, giữ điều kiện phải nhận 3 quả. Chạy lại với context độc lập trong cùng Chromium, 15 giây đầu mỗi lượt. Khung dài nhất theo thứ tự [mới](after/warm1.json) 350, [gốc](before/warm2.json) 100,1, [gốc](before/warm3.json) 100, [mới](after/warm4.json) 100,1, [mới](after/warm5.json) 133,2, [gốc](before/warm6.json) 133,4 ms. Hai lần sau cùng đều chỉ khoảng 35–37 FPS trung bình. Tải fixture bản mới 2.276 ms so với gốc 3.503 ms theo trung vị, ngược chiều loạt tiến trình mới. Có dấu hiệu chi phí lần đầu và dao động giữa lượt, chưa cô lập được nguyên nhân hoặc loại trừ hồi quy. Giữ nguyên giới hạn và giữ PB-04 PARTIAL.

**Chẩn đoán tại ô 02.** [Log](gpu.txt) và [mẫu thô](gpu.json) riêng, thứ tự gốc–mới–mới–gốc–gốc–mới, 5 lần E sau warm-up. Mỗi lần cuốc, gieo, ba lần tưới đến 100%. 33 lần khởi phát nguồn âm theo bộ lọc trên mỗi lượt. Trên bản cuối, thời gian từ sự kiện E đến gọi nguồn âm đầu tương ứng 490–498, 156–157 và 268–283 ms. Không đo loa. Trung vị ba lượt của callback rAF có draw 1,8 → 2,0 ms, GPU qua EXT_disjoint_timer_query_webgl2 4,81 → 4,72 ms, p95 GPU 6,41 → 7,56 ms. Đỉnh draw 100 → 105. Khung dài nhất của ba lượt bản cuối 83,3 / 33,4 / 50 ms. Mẫu gốc đầu có bốn khoảng >100 ms. Không suy ra đạt đích từ phép đo ngắn.

**Mở đủ đất và đàn.** [T2 PB-03](../PB-03/t2.txt) so với [T2 hiện tại](t2.txt), chỉ 2 giây mỗi điểm trong depth. Vườn đỉnh 143 → 141, có một khung 183,4 ms. Kính 31 → 33, vượt mốc cảnh báo. Vòng van và núm xoay tách khỏi batch tĩnh, dùng hai nhóm box và log độc lập với đường ống. Chưa đủ dữ liệu xác nhận độ ổn định khi mở hết vườn. Theo dõi cùng K11-03 / P06-02. Chưa đo VRAM, shader theo pass, retained heap dài hạn, độ trễ thiết bị và máy di động thật.
