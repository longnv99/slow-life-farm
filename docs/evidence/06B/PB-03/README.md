# 06B · PB-03 · 16/12/2026

Base và HEAD trước sửa `4c56694f34cb2eed62d473899805e2d4c761a3ac`, main sạch. Node 22.14.0, npm 11.6.4, Windows. Bước con của 06B, base đóng toàn phase vẫn là `0e30cba`. [D69](../../../DECISIONS.md) chỉ mở đến PB-03. Giữ 06A PARTIAL.

## AC PB-03 · PARTIAL

| ID | Phần đã kiểm qua | Còn mở |
|---|---|---|
| A01 | Guard, trượt cổng, lối người và đàn, hủy trước lệnh, snapshot, lỗi ghi và tải lại | Cảm giác tiếp xúc trên máy đích |
| F11 | Chặn lối, chỉ quầy khi khóa, gỡ chặn sau mua | Trải nghiệm trên máy đích |
| H01–03 | Bản lề và thanh trượt, kiểm vật cản, đảo chiều, giới hạn, hủy, tiếng khi thao tác và dừng | PB03-02 trượt kiểm khung dài khi mở cửa lần đầu |
| H04 | Nấc công tắc, đèn hiên và thủ công / Auto | Nối môi trường ở 08 |
| H05–06 | Neo nghỉ, hủy, điểm ra dự phòng và không nhảy giờ | Chuyển góc thường / Giảm rung cần playtest |
| H12–14 | Nâng, xoay, ngắm vào ô, kiểm chỗ trống, hủy, giữ đúng một khay | Nội dung và lưu nhà thuộc 07 |

PB03-01 UNVERIFIED trên máy thật. Chưa chứng nhận thao tác ba ngón, mọi trường hợp mất capture, tắt âm / rung và đổi hướng màn hình cho từng ID. Giữ PA02-01 FAIL và PA04-01 UNVERIFIED theo [hồ sơ 06A](../../06A/recheck-0e30cba/README.md).

## Cách thử trên bản build

- A01. Từ lối vào sân, ngắm phần gỗ có chốt vàng bên trái, tương tác để trượt cổng. Chờ gà vào sân. Thử đứng vướng hoặc chạy ngang giữa hành trình.
- F11. Đi theo lối giữa vườn đến cửa kính. Khi chưa mua, cửa có biển và gợi ý tới quầy. Mua nhà kính xong thì đi được.
- H01–04. Từ hiên nhìn về phía nhà. Mở cửa, thử hủy bằng X hoặc nút ×. Công tắc ở mặt trong tường trước, phía đông cửa. Bên tường sau có cửa sổ trượt và ngăn kéo dưới mặt tủ. Ngắm lại cánh đang mở để khép.
- H05–06. Ngồi ghế hiên hoặc nằm trên giường. Nhìn quanh rồi tương tác lần nữa hoặc hủy. Thử cả Giảm rung.
- H12–14. Vào nhà, nhìn sang phía giường. Nâng khay hoa, rê hoặc vuốt để chọn khung sàn, bấm Xoay 90°. Thử hai hướng tại khung sát cửa. Kiểm thông báo vướng, lùi khỏi khung trước khi đặt. X hoặc đổi dụng cụ để hủy. Tải lại luôn trở về bố trí mẫu.

## Kiểm tra trực tiếp

- [Chromium lần đầu](browser-first.txt) chạy riêng hai ca nhà, chuột và touch đều qua trên Lake-BtHXBNyb. [Khóa kính](browser-lock.txt) 2/2 trên Lake--1uF35wQ. Sau đó thêm kiểm tọa độ mắt khi dừng trước kính. Cả hai lệnh dùng Playwright, project chromium, một worker từ thư mục riêng trong test-results.
- [Lượt Vitest đầu](unit-first.txt) 19/21. Kiểm sau mua kính đòi 16 con, fixture gán farm trực tiếp còn 3 Agent. Chuyển sang `FarmSession.load` với fixture expanded đã kiểm bằng validator. `npm.cmd test -- tests/unit/fixtures.test.ts -t F11` qua 2/2, 19 ca ngoài bộ lọc. [Chạy lại file](unit.txt) 21/21 sau sửa kiểm đường nhìn. Xác minh tái dùng 16 Body qua 60 tick, một picker mỗi tick thông thường, thêm kiểm tia khi có preview. Quét cánh dùng một hộp tạm có sẵn mỗi cánh. Không thêm hạt. Mỗi tiếng mới dùng 1–2 nguồn nhiễu ngắn từ Web Audio.
- A01 kiểm chặn khi đang trượt và lỗi ghi, tải lại giữa hành trình, trạng thái saved hoặc failed theo snapshot. F11 kiểm cả hai phía mở khóa. H01 kiểm tư thế cửa và số lần phát hiệu ứng qua từng frame, đường vào, người hoặc vật đi vào cung quét. H02–03 kiểm ray, đảo chiều và giới hạn. H04 thử thẻ bị khóa ghi và ba nấc. H05–06 thử cả bốn điểm nghỉ, điểm ra bị chiếm và Giảm rung. H12–14 thử hủy, ngắt, lệnh cũ sau xoay và không tạo bản sao. Không đưa trạng thái mẫu nhà vào snapshot.

## Đo trước và sau

`npm.cmd run build -- --outDir test-results/pb03-base`, `node tests/movement.mjs pb03-before test-results/pb03-base`, `npm.cmd run build`, `node tests/movement.mjs pb03-after`. Các lệnh exit 0. Một lượt quay riêng mỗi bản rồi ba lượt 60 giây không quay, warm-up 3 giây. Hiên → đi và xoay → bến → chọn cần → đi lại. Chromium 160.0.8195.19 headless, ANGLE D3D11 Iris Xe, 1366×768 DPR 1, nhịp quan sát khoảng 60 Hz, cùng cờ GPU theo [script](../../../../tests/movement.mjs). Chưa có nguồn điện, nhiệt độ, driver chi tiết, preset hoàn chỉnh hoặc máy thật cầm tay.

| Build và lượt | Trung vị FPS trung bình | p95 / p99 ms | Đỉnh draw trung vị | Tổng khoảng >100 ms | Trung vị tới frame đầu ms | Transfer B |
|---|---:|---:|---:|---:|---:|---:|
| Lake-DzMYcON5 [1](before/1.json) [2](before/2.json) [3](before/3.json) | 59,67 | 16,8 / 16,8 | 89 | 7 | 1.502,9 | 397.396 |
| Lake-Cd_uCufE [1](after/1.json) [2](after/2.json) [3](after/3.json) | 56,87 | 16,8 / 33,3 | 88 | 6 | 3.194,3 | 402.385 |
| Lake-DshnqzrJ [1](final/1.json) [2](final/2.json) [3](final/3.json) | 59,79 | 16,8 / 16,8 | 88 | 3 | 1.709,3 | 402.361 |

**Bản giữa phiên Lake-Cd_uCufE.** FPS trung vị trong mỗi lượt khoảng 59,88. FPS trung bình giảm 4,7%, p99 tăng và thời gian tới frame đầu vượt mốc điều tra 5%. Trước sửa cả ba lượt có khoảng dài khi quay và chọn cần, thêm 116,6 ms khi đi lại ở lượt 2. Sau sửa ghi nhận 850 / 833,4 / 616,7 ms lúc xoay và 1.266,6 / 1.349,9 / 1.099,9 ms khi chọn cần. Cảnh báo bỏ tick đầu tiên mỗi lượt trước 3 / 1 / 3, sau 46 / 45 / 28. Không phải tổng số tick bỏ. Vite vẫn cảnh báo chunk Lake trên 500 kB.

### Điều tra khi vượt mốc

[Đo lại đoạn đầu](dock.txt) theo thứ tự [gốc](old1.json), [mới](new1.json), [mới](new2.json), [gốc](old2.json). Giữ đúng nhịp tới thao tác chọn cần, dừng sau đó. Tới frame đầu 4.527 / 4.568 / 4.500 / 5.095 ms. Lúc xoay 733 / 767 / 700 / 950 ms. Chọn cần 883 / 983 / 1.167 / 1.033 ms. p99 cả bốn lượt 33,4 ms. Bản gốc cũng chậm hơn ba lượt đầu. Chưa tách được nguyên nhân từ máy, cache shader hay thay đổi mã. Giữ K11-03 / P06-02 mở.

[Đo riêng tại cửa](probe.txt) dùng cùng camera đứng ở hiên, 3 giây làm nóng, 10 cặp E–X mỗi trang, gốc / mới / mới / gốc / gốc / mới. Bản gốc lối vào trống, đo chi phí cùng input. [Lần đầu](probe-first.json) trung vị các lượt có 24 → 60 draw, callback rAF 2,6 → 4,3 ms và GPU 5,82 → 8,93 ms. Việc vô hiệu cache phản chiếu mỗi tick buộc vẽ lại cảnh khi nhìn vào nhà. Đã bỏ yêu cầu đó, vẫn cập nhật theo thay đổi camera và lệnh. Giữ bước quét và tốc độ cánh. Ba lượt 60 giây ở trên đo trước thay đổi này, tuyến đó không di chuyển cánh cửa.

[Ba lượt sau bỏ vẽ thừa](probe-final.json), Lake-lU9hFVit, cùng script chỉ chạy nhánh mới. Trung vị draw 31, callback rAF 3,4 ms, GPU 6,53 ms, p95 GPU 26,78 ms. Mỗi lượt có 10 lệnh, 10 tiếng chốt và 10 tiếng gỗ. Khung dài nhất tại lần mở đầu 550 / 500 / 683 ms. [Thử riêng biên dịch sớm vật liệu tay](probe-hand.json) vẫn có 583 / 433 / 517 ms nên bỏ thử nghiệm. Bản đối chứng cũng có khung dài khi bấm lần đầu, tối đa 200–250 ms. Cần tiếp tục cô lập PB03-02. Không dùng các phép đo có instrument để duyệt FPS. rAF chỉ bao gồm callback, GPU dùng EXT_disjoint_timer_query_webgl2 và bỏ mẫu disjoint. Không đo độ trễ từ loa. Chưa có bằng chứng pacing đạt chuẩn.

### Đo lại bản bàn giao Lake-DshnqzrJ

- `node tests/movement.mjs pb03-final` exit 0 sau T2, vẫn ba lần 60 giây, tách clip. FPS trung vị từng lượt 59,88. Mỗi lượt có hai khoảng >50 ms. Đỉnh 100 / 133,2 / 133,3 ms. Lượt 2 và 3 có khoảng >100 ms khi chọn cần, lượt 3 còn 116,7 ms lúc xoay. Cảnh báo bỏ tick đầu 1 / 3 / 2. So với gốc, trung vị FPS trung bình tăng 0,2%, p95 và p99 giữ nguyên, đỉnh draw giảm 1, transfer tăng 4.965 B. K11-03 / P06-02 tiếp tục mở.
- Tới frame đầu tăng 13,7% so với ba lượt gốc. Chạy [đối chứng khởi động](startup.txt) bằng `node test-results/pb03-startup.mjs pb03-final`, exit 0. [Tám trang độc lập trong một Chromium](final/first.json) theo thứ tự gốc / mới / mới / gốc / gốc / mới / mới / gốc. Trung vị bốn lượt 1.729,45 → 1.650,75 ms, cùng 106 draw đầu. Không lặp lại mức tăng ở phép đo xen kẽ. Chưa kiểm cache driver lạnh hay máy đích.
- `node test-results/pb03-current.mjs` exit 0. [Cùng phép đo tại cửa](probe.txt), đổi tên [tệp đầu ra](probe-current.json). Trung vị gốc → mới của ba lượt mỗi bản là 24 → 31 draw, callback rAF 1,4 → 1,5 ms, GPU 5,91 → 6,66 ms, p95 GPU 9,38 → 8,89 ms. Khung dài nhất gốc 66,6 / 66,6 / 50 ms, bản mới 83,3 / 150 / 116,7 ms. Hai lần vượt 100 ms đều ngay sau E đầu tiên. **PB03-02 còn tái hiện.** Không quy mức cải thiện giữa các thời điểm trong ngày cho riêng một thay đổi mã.
- 30 cặp mở–hủy cho 30 lệnh E, 30 lần gọi phát chốt 85 ms và 30 lần gọi phát gỗ 145 ms. Từ keydown E đến `AudioBufferSourceNode.start` đầu mỗi cặp, p95 14,4 ms, max 27,2 ms. Không đo độ trễ âm thực, rung, thời điểm chạm tay ở mọi cự ly hoặc FPS bằng clip.

## Kiểm hồi quy D71

- [Collection](list.txt) qua `npm.cmd run test:changed -- --task sub-phase --scope world,movement,animals,audio --workers 1 --list` thu 69 ca Chromium, gồm 7 ca độc quyền. [Plan](plan.txt) chọn T2. Thay đổi Lake, navigation, HUD và phiên kéo theo hồi quy gián tiếp cho cả 14 spec. Dùng một worker vì thời gian khung không ổn định và lúc chạy Chromium riêng từng chỉ còn khoảng 1,38 GB RAM trống. Không chạy T3.
- [T2 đầu](t2-first.txt) Lake-lU9hFVit qua static, 20/20 selector, typecheck, lint, 253 unit và build. Dừng nhóm chức năng ở ca 10 sau khi phát hiện [ca chuột PB-02](contact-first.png) mất dòng báo lỗi ghi túi khi gắn lại input. 8 ca qua, 1 trượt, phần còn lại chưa hoàn thành. Exit 1. Giữ nguyên cảnh báo lỗi và điều kiện kiểm cũ.
- [Tái hiện bằng unit](guard.txt) khi thêm ngắt sau lỗi ghi. `npm.cmd test -- tests/unit/contact.test.ts -t "old writes"` qua 1, trượt 1. Bỏ lệnh xóa thời gian thông báo chung khi ngắt mẫu nhà. [Thử lại](guard-pass.txt) qua 2/2, 21 ca ngoài bộ lọc. Build Lake-DshnqzrJ chỉ khác Lake-lU9hFVit ở sửa này. [Playwright riêng contact.spec.ts -g mouse](retry.txt) qua 1/1, kiểm [ảnh](contact-fixed.png), reload giữ revision 5 và 0 rau như mong đợi. Chưa đo lại chi phí riêng thay đổi khi interrupt.

- [T2 trên build cuối](t2.txt) với `npm.cmd run test:plan -- --task sub-phase --scope world,movement,animals,audio --workers 1` rồi `npm.cmd run test:changed -- --task sub-phase --scope world,movement,animals,audio --workers 1`. Exit 0 trên Lake-DshnqzrJ. Kiểm tĩnh, 20/20 selector, typecheck, lint, 253/253 unit trong 17 file và build qua. Chromium chạy mới 62 ca chức năng và 7 ca độc quyền, qua 69/69, không tái dùng. Có cả lưu và đọc lại, đồng hồ nông trại, chăm đàn, câu cá, PB-01, PB-02 và bốn ca PB-03. Không chạy Chrome/Edge hay kiểm hết milestone.

- [Kiểm sau cập nhật tài liệu và clip](recheck.txt) lập plan lại trên toàn diff rồi chạy cùng lệnh và cờ. T2 qua kiểm tĩnh, thu thập lại ca và tái dùng các PASS khớp đầu vào của run-KBsC5v, gồm 69 Chromium. Không cộng vào số ca mới. `git diff --check` qua.

## Ảnh trên bản production

[Ba hành trình đối chiếu](compare.txt) dùng Playwright Chromium, một worker, cùng viewport cảm ứng giả lập. [Lượt gốc](before/clip.txt) và [lượt cuối](after/clip.txt) đều quay được 3/3. Ca F11 trong clip dùng phím W sau khi chạm để đi thử. Kiểm tọa độ bị chặn trên bản cuối nằm trong T2.

| Clip | Gốc · Lake-DzMYcON5 | Cuối · Lake-DshnqzrJ |
|---|---|---|
| A01 | [Cổng](before/gate.webm) | [Cổng trượt](after/gate.webm) |
| F11 | [Khóa cũ](before/glass.webm) | [Chặn lối](after/glass.webm) |
| H01 | [Lối trống](before/entrance.webm) | [Cửa bản lề](after/entrance.webm) |

[Clip hành trình mẫu trong nhà](cabin.webm) từ [lượt riêng](cabin.txt) `playwright test --project=chromium fixtures.spec.ts -g "touch.*H01"` bật video 844×390, qua 1/1. Video Playwright không có âm thanh. Các mẫu nhà mới chưa có ở mốc gốc.

| Tương tác | Chuột | Cảm ứng giả lập |
|---|---|---|
| A01 | Kiểm quét cổng trong unit | [Cổng](gate.png) |
| F11 | [Đang khóa](mouse/locked.png) | [Đang khóa](touch/locked.png) |
| H01 | [Ngắm](mouse/door.png) · [Đang mở](mouse/swing.png) | [Ngắm](touch/door.png) · [Đang mở](touch/swing.png) |
| H02–03 | [Cửa sổ](mouse/window.png) · [Ngăn kéo](mouse/drawer.png) | [Cửa sổ](touch/window.png) · [Ngăn kéo](touch/drawer.png) |
| H04 | [Công tắc](mouse/switch.png) | [Công tắc](touch/switch.png) |
| H05–06 | [Ghế](mouse/seat.png) · [Giường](mouse/bed.png) | [Ghế](touch/seat.png) · [Giường](touch/bed.png) |
| H12–14 | [Xoay](mouse/preview.png) · [Đặt](mouse/placed.png) | [Xoay](touch/preview.png) · [Đặt](touch/placed.png) |

## Phạm vi

[Unit](../../../../tests/unit/fixtures.test.ts) dùng tick 60 Hz và render mô phỏng 12 (5 tick/frame), 30, 60, 90, 144 Hz. [Chromium](../../../../tests/browser/fixtures.spec.ts) thao tác qua bản production, chuột 1366×768 và touch giả lập 844×390. Không dùng save cá nhân. Không triển khai nội dung hoặc lưu nhà 07, thời tiết 08 hay asset phát hành 09. Chưa kiểm máy thật và playtest độc lập.
