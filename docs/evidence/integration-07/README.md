# Phase 07 · Kiểm tích hợp và ổn định

17/12/2026 · **PARTIAL** · [D79–83](../../DECISIONS.md). Main sạch khi nhận, base `6d02ffd`, HEAD `87a170a`, phiên `review07-1217`. Bao gồm 07A, D80, 07B, 07C và 07D. Build production `Lake-C-G9I-BG`. [Hash, nguồn PASS và danh sách ca](runner.json). Không thay game, world v6, IndexedDB v1 hoặc AC. 08 chưa đủ điều kiện theo [roadmap](../../ROADMAP.md).

## Kết quả theo gate

| Phạm vi | Đã kiểm và giới hạn |
|---|---|
| LIFE-01–02, SAVE-01–05, FISH-01–05 | PASS tự động trong phạm vi T2. [Migration](../../../tests/unit/migration.test.ts), [túi, kho, khôi phục và khóa ghi](../../../tests/browser/inventory.spec.ts), [câu](../../../tests/browser/fishing.spec.ts), [07B](../07B/README.md). Giữ v1–5, pending, previous, beforeReplace, sổ và kỷ lục. Lỗi ghi, dữ liệu trộn phiên bản, JSON và xung đột revision đã có ca. Chưa đóng cưỡng bức đúng lúc ghi trên máy đích. |
| LIFE-03, H09–11 | PASS tự động. [Bếp](../07C/README.md) và [giao dịch](../../../tests/unit/cooking.test.ts) gồm bốn món, từng loài, hủy sát hạn, thiếu chỗ, ghi trễ, từ chối ghi, bán và ăn. Tuyến tích hợp giữ 2 cá chép, đã bán 1, trong túi 1. Sau nấu, consumed 0 → 1, túi hết chép và có 1 cá nướng. Giữ count, kept, sold và kỷ lục. Khựng H07-01 còn mở. |
| LIFE-04, H12–14 và lối đi | PASS tự động. [Ca đầy kệ](../../../tests/unit/decor.test.ts) giữ 12 ID × 12 ô × 4 góc, từ chối cửa, kiểm chọn lại từng vật. Bổ sung đi từng đoạn sau vòng JSON, qua cửa, rẽ trước ghế ở z = 4,86 / 4,90 / 4,99, qua hai kệ, giường, tủ, cửa sổ, về hiên rồi yêu cầu khép cửa. Hai kệ có collider cố định, đồ không chiếm thêm sàn. Không suy ra đã chơi mọi hoán vị. |
| LIFE-05, H01–08, H16 | PASS tự động cho phần 07. [Sinh hoạt](../07A/README.md), [fixtures](../../../tests/browser/fixtures.spec.ts) gồm ghế, giường, trà, cà phê, ngắt, đèn và cửa. Creative cất bình trên nháp, xem sổ, so nguyên snapshot IndexedDB trước thoát và kiểm bố trí thật sau thoát. Unit bổ sung từ chối nấu khi sẵn cá, giữ sổ và JSON xuất trong nháp. H04 nối trời vẫn ở 08. |
| LIFE-06, H15 | PASS tự động. [Nhật ký](../07D/README.md) đọc dữ liệu đã ghi theo ID. Tuyến mới thấy Bắt 2, Giữ 2, Thả 0 và món cá nướng trong Creative, giữ đủ 12 món trang trí sau khi bỏ nháp. |
| Hồi quy chung | PASS tự động T2, có save, câu, loop, farm clock, đàn, vườn, input, tay, va chạm, cảnh và tải lại. Chưa có PASS toàn bộ trải nghiệm hoặc thiết bị. Giữ [issue](../../KNOWN_ISSUES.md) và gate 06A/06B, 07A–D. |

## Kiểm trực tiếp trên dist

[Ảnh desktop](desktop.png) và [touch giả lập](touch.png) sau nấu, trước khi nhấc bình. [Clip desktop](../07D/desktop/video.webm) và [touch](../07D/touch/video.webm) từ đúng build cho thao tác kệ, không phải clip tuyến mới. Dùng trang và fixture riêng, không đụng dữ liệu người chơi. [Kịch bản](probe.ts.txt) dựng bố trí bằng domain, kiểm decodeWorld rồi reload. Từ hiên vào nhà, nhóm lò, ngồi, đứng, chọn và ngắt trà, nấu, nhấc, xoay và đặt hai lần, thử Creative và sổ, nằm dậy, kéo và đẩy ngăn tủ, mở và khép cửa sổ, đi ra và yêu cầu khép cửa. Kiểm lại v6 trong IndexedDB.

- [Nhật trình](events.json) lưu mốc rAF theo ms, tọa độ x, z và hướng từ viewMatrix, audio theo trạng thái context và độ dài buffer. Bỏ qua giai đoạn nạp khi xét khựng trong chơi. Không dùng các lượt này thay D. Mọi lượt đo chạy một worker, không quay video.
- probe1 mất khoảng 1,4 phút, exit 1. Hai ca đường ướt qua. Hai ca nhà đòi đặt ngay ở xa, HUD báo cần tới gần. [Luật](../../WORLD_INTERACTION.md) cho nhấc ở mép nhìn thấy, tâm ô đặt vẫn ngoài 2,5 m. probe2 giữ kiểm lý do, bước tới z ≈ 3,6 khi đang cầm rồi đặt đúng ô. Touch qua, desktop trượt khi gửi phím 1 ngay sau E trước lúc xác nhận bảng trà, hiện Bàn tay. Exit 1 sau khoảng 1,3 phút. Phím 1 chỉ chọn trà lúc aimId là choose-drink. Giữ hành vi đổi dụng cụ trước bảng, cần playtest nhấn nhanh. probe3 đợi nút trà hiện như ca 07A, desktop qua trong 49,8 s. Không đổi timeout hoặc assertion của bộ hồi quy.
- Chrome 158.0.8127.108 và Edge 159.0.4402.55 headless trên Windows, cùng tuyến desktop 1366×768, qua 2/2 trong khoảng 1,7 phút. Chromium 160.0.8195.19 chạy thêm touch 844×390. Không thay kiểm tay thật.
- **H07D-02 OPEN.** Ba ca chức năng cũ chạy cùng hai worker, có ghi sự kiện, 3/3 trong 46,2 s. Lò touch bắt đầu đi ngang ở (0, 4,9908), yaw 0. Ở tuyến tích hợp sau reload, desktop dừng tại (−1,9875, 4,9467), touch (−2,12, 4,9908). Log riêng ca bếp dưới tải chỉ còn trang sau reload cuối. PB-06 touch ghi AudioContext running, 170 ms ở z ≈ −1,05 và 230 ms ở z ≈ −2,19. Có khung 150 ms ở ca lò touch và 149,9 ms sau âm bùn ở probe1 bàn phím. Không tái hiện mất âm hoặc mắc khi đi ngang. Chưa cô lập nguyên nhân lần [07D D2](../07D/README.md).

## P2 và chẩn đoán khựng

Windows, Iris Xe 30.0.101.3111, hệ thống 59 Hz, ANGLE D3D11, Chromium headless 160.0.8195.19, 1366×768 DPR 1, mặc định. Không khóa nguồn, nhiệt và tải nền. Từng bộ 3 × 60 s sau 3 s chờ. Dùng [validateSamples và assess](../../../scripts/test-performance.mjs) cho từng cặp. Báo trung vị, riêng khung dài tính tổng.

| Mẫu | FPS trung bình / trung vị | p95 / p99 ms | Đỉnh từng lượt ms | >50 / >100 ms | Draw đỉnh trung vị |
|---|---|---|---|---|---|
| [Cửa 6d02ffd](../07A/cabin-before.json) | 59,702 / 59,88 | 16,7 / 16,8 | 66,7 · 66,7 · 66,7 | 7 / 0 | 64 |
| [Cửa hiện tại](../07D/cabin-after.json) | 59,802 / 59,88 | 16,7 / 16,8 | 16,8 · 50,1 · 83,3 | 3 / 0 | 79 |
| Kệ trống [1](empty-1.json) [2](empty-2.json) [3](empty-3.json) | 59,852 / 59,88 | 16,7 / 16,8 | 116,7 · 33,3 · 66,7 | 3 / 1 | 67 |
| Đủ 12 món [1](../07D/room-after-1.json) [2](../07D/room-after-2.json) [3](../07D/room-after-3.json) | 59,536 / 59,88 | 16,8 / 16,8 | 133,3 · 33,3 · 533,3 | 9 / 2 | 78 |

Cửa nhà chỉ đối chiếu thủ công. Hai bộ còn thư mục nguồn, checksum và tuổi dưới 24 giờ khi kiểm. Kịch bản đo không đổi, support chỉ đổi kiểu TS. Runner báo **UNVERIFIED** vì không có baseline khớp khóa base tích lũy và điều kiện xe07d. Bản gốc dùng home07a-chromium. Đỉnh draw trung vị tăng 23,44%, vượt ngưỡng điều tra. Theo các lần bàn giao, 64 → 75 ở 07A khi thêm nội thất và hiệu ứng, 77 trước 07D rồi 79 sau khi thêm kệ. [Đối chứng lò](../07A/README.md) chỉ giải thích một phần. Đỉnh tuyệt đối 80 dưới trần Medium 220. Không suy 59,88 là đạt 60.

**H07D-03 OPEN.** Cùng build và lò sáng, kệ đầy thêm 11 draw (+16,42%), FPS trung bình giảm 0,53%. Khung 116,7 ms ở giây 45,80 với kệ trống. Các đỉnh kệ đầy ở giây 20,25 và 53,53 của mẫu 1 và 3. [Trace riêng](timeline.json) theo [kịch bản](trace.ts.txt) trong 59,9 s, CPU máy trung bình 13,8%, đỉnh 34%. Đứng 30 s và nhấc, xoay, đặt hai lần trong 6 s, max 16,8 ms cả hai, draw đỉnh 78 và 128. Trace không trùng spike, chưa thể quy lỗi cho đồ hoặc tải nền. Không có số thời gian GPU phần cứng riêng.

**H07-01 OPEN.** Quanh lần đầu mở bếp có đỉnh 133,4 và 200 ms trên Chromium, 100,1 trên Chrome, 116,7 trên Edge. [Hai lượt nấu](kitchen.ts.txt) qua trong 30,4 s, khung 83,3 ms khi bảng mở, 83,4 ms cuối lượt lặp. [Mở 10 lần](modal.ts.txt) trong 32,5 s ghi 150 ms sau khi bảng hiện lần đầu, trước chọn món, không lặp ở chín lần sau. [Trace bếp](mtrace2.json) tách riêng, [mã](mtrace.ts.txt), đỉnh 99,9 ms. Có Layout 17,8 ms, RasterDecoder flush 47,4 ms và FinishPaintCurrentFrame 34,5 ms trên luồng trình duyệt, không cộng dồn thành GPU ms. Lượt đầu script thiếu fixture browser, lỗi sau 13,6 s trước khi đo. Đã sửa script, lấy trace trong 20,2 s. [Thử tắt mờ tạm](pair.ts.txt) không kết luận được. Lần riêng 19,1 s không có rAF >50 ms khi mở. Trong cặp 34,6 s, bản tắt có 83,4 ms, bản thường chạy sau trong cùng worker không vượt 50 ms. Không đổi CSS hoặc chất lượng hình khi chưa tách chi phí lần đầu.

## D71, D75, D80

```powershell
$flags = '--session review07-1217 --task phase --base 6d02ffd --scope world,hands,clock,save,inventory,fishing,cooking,decor,session,shell,ui,farm,animals,input,audio,movement,camera,scene,infra --perf P2 --route cabin --conditions xe07d --workers 2'.Split(' ')
npm.cmd run test:plan -- @flags
npm.cmd run test:targeted -- --session review07-1217 --suite tests/unit/decor.test.ts --name "07D"
npm.cmd run test:plan -- @flags
npm.cmd run test:changed -- @flags --list
npm.cmd run test:changed -- @flags
npm.cmd run test:report -- --session review07-1217
npm.cmd run test:plan -- --mode delta --session review07-1217
npm.cmd run test:delta -- --session review07-1217 --reason "07 integration evidence and handover only"
```

A và D dự báo 1.458 s cho 79 tên cũ tuần tự, không tính cache. C run-W2iMVh 24/24 trong 2,918 s. D run-rIy9kE exit 0 trong 45,097 s, review-open. 41 selector, typecheck, lint và 24 ca decor mới. Dùng lại 360 ca trong 23 file unit và 85 Chromium từ run-Wd7H1F, 13 Chromium còn lại và 3 mẫu cabin từ run-cCAT2y, build từ run-n99lQ6. 98/98 Chromium trong 18 file gồm 9 ca độc quyền. Không gia hạn PASS hoặc lấy kết quả chẩn đoán cho D.

Ngoài runner, dùng Playwright với [config gốc](../../../playwright.config.ts), testDir tạm `test-results/review07-1217`, testMatch theo từng script đã liên kết bỏ đuôi .txt, webServer.cwd là gốc repo, output riêng. Chạy `node_modules/.bin/playwright.cmd test --config test-results/review07-1217/probe.config.ts --project chromium --workers 1 --output test-results/review07-1217/probe3 -g "keys .*full cabin"`. Với Chrome/Edge chọn project tương ứng và lọc đúng tuyến keys. underload dùng bản sao ba spec fixtures, cooking và surroundings, thêm log sự kiện như probe và lọc `touch .*hearth, rest|missing ingredients|stick .*PB-06`. Phòng trống dùng [room.ts của 07D](../07D/README.md) bỏ gán decorations, FARM_ROUTE=room, FARM_SAMPLE_MS=60000, ba lượt khoảng 1,3 phút/lượt, giữ riêng từng measurement.json. Các log trace rút gọn lưu mốc µs, tên luồng, sự kiện dài và tải máy mỗi giây.

**Điểm dừng** — Chưa có playtest người dùng, Android/iOS thật, âm/rung, duyệt chuyển động và hình, stress, soak hoặc bằng chứng đóng cưỡng bức lúc ghi. Kiểm lại thao tác đầu với thiết bị đích và trace đúng lúc khựng. Giữ [backlog 11](../../../phases/11-qa.md) và [bàn giao 08](../../../PROJECT_HANDOVER.md). Chưa triển khai 08.
