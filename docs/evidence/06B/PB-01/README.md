# PB-01 · Chọn đích · 16/12/2026

**Phạm vi**. Nhánh main từ `0e30cba9024a235ec7f0790295f32dcc86266083`, đã có diff hồ sơ kiểm lại 06A và `docs/evidence/06A/recheck-0e30cba/`. Giữ nguyên các tệp chứng cứ đó. [D67](../../../DECISIONS.md) chỉ cho phép mở PB-01. 06A vẫn PARTIAL, chưa mở PB-02. Đối chiếu [yêu cầu](../../../../phases/06b-interaction.md), [P09–P12](../../../INTERACTION_MATRIX.md) và [kỹ thuật](../../../TECHNICAL.md).

## Những gì đã kiểm

| ID | Phép thử | Kết quả trong phạm vi tự động |
|---|---|---|
| P09 | Chuột 2° và touch 4°. So hai bên, trên biên, cách biên 0,05° và 1°. Kiểm mặt hộp trước, tại và sau 2,5 m với độ lệch 1 mm. Hai ô liền kề, vật nuôi đi trước máng, cửa nhà kính, cạnh tường không nhãn và ID thay đổi sau nhấn. | PASS ở [unit](../../../../tests/unit/target.test.ts). Giữ đúng ô 02 khi đứng giữa hai ô và chỉ ô 02 phù hợp với cuốc. Bỏ lệnh nếu lúc lấy mẫu ID đã khác. Tia có dung sai cũng phải thấy đúng điểm chạm. |
| P10 | Bật Gợi ý dụng cụ trong Tạm dừng, dùng tay trống nhìn luống, cầm cuốc, hủy, cầm lại rồi xới. Thử nhấn thêm trước khi có HUD mới. | PASS. Lần đầu chỉ chọn dụng cụ. Chưa xới khi hủy. Không tự nhổ, mua hoặc trừ hạt. [Clip chuột và phím](mouse-garden.webm) · [Clip cảm ứng giả lập](touch-garden.webm). |
| P11 | Đọc biển Vườn rau, Đồng cỏ, Bến câu và Bàn dụng cụ trong unit. Đi tới biển Bến câu bằng phím/cần ảo, đọc rồi quay đi trên dist. | PASS. Đúng ghi chú, không giao dịch. [Clip đọc biển](touch-sign.webm). |
| P12 | Mất capture khi giữ bình, touchcancel, con vật khác vào vị trí khi đang giữ giỏ, quay lại đích cũ. | PASS ở các ca đã chạy. Chỉ ô 02 được tưới. Sau 1,35 s độ ẩm vẫn 40%, không tự tưới tiếp. Mất ID dừng thu, không chuyển phần thưởng sang con khác. |

[Kiểm thử trình duyệt](../../../../tests/browser/target.spec.ts) dùng input Playwright và CDP, hồ sơ độc lập, đọc vị trí thật trong ma trận WebGL và đối chiếu IndexedDB. Phép thử gần mép đèn hiên lệch khoảng 3° cho thấy hai mức dung sai khác nhau. [Cổng sân](touch-gate.png) và [gà ngủ](touch-nap.png) dùng fixture hồi quy đàn. Phép thử hình học dùng proxy gameplay. Chưa xác minh từng góc trên bề mặt mesh, che khuất bởi từng lá hay tiếp xúc tay với vật.

## Môi trường và lệnh

Windows 11 10.0.22631, Intel Iris Xe 30.0.101.3111, ANGLE D3D11. Windows báo 59 Hz. Chromium headless 160.0.8195.19, desktop 1366×768 và touch giả lập 844×390 cho bộ PB-01. Node 22.14.0, npm 11.6.4. Chưa đo pin, nhiệt, độ trễ vật lý hoặc chơi thử trên Android/iOS thật.

- Trước sửa, `npm.cmd run test:plan -- --task sub-phase --scope world` dự kiến T2. `npm.cmd run build -- --outDir test-results/pb01-base` tạo Lake-GJcCVuDV và `node tests/movement.mjs pb01-before test-results/pb01-base` exit 0. Không chạy Full E2E trước sửa.
- `npm.cmd test -- tests/unit/world.test.ts tests/unit/farm-session.test.ts tests/unit/controls.test.ts tests/unit/fishing.test.ts tests/unit/inventory.test.ts` qua 68/68. Typecheck đầu trượt TS6133 và TS2349 khi còn đoạn tính gợi ý cũ, trùng tên seed. Bỏ đoạn trùng, kiểm lại qua. `npm.cmd test -- tests/unit/target.test.ts` qua 16/16 rồi 21/21 sau khi thêm replay và chặn hành động ngoài ý định. Thử 30/60/90/144 Hz và khung 250 ms. Sau 65 tick mỗi lượt có 65 lần lấy proxy, chỉ một lệnh xới.
- Quay riêng bằng `$env:PB01_VIDEO='1'` trong tiến trình thử. Chạy `../../node_modules/.bin/playwright.cmd test --config=../../playwright.config.ts --project=chromium target.spec.ts --output=journey --reporter=list` từ từng thư mục mới dưới test-results. [Lỗi đầu](first.txt) do khai báo video trong describe. Chuyển lên đầu tệp. [Lượt kế](capture.txt) trên Lake-BkaimVg_ qua 3/4, desktop chờ boundingBox của nút cảm ứng đang ẩn. Chỉ lấy vị trí nút ở touch, đợi đúng trạng thái Bình tưới ở cả hai. Giữ nguyên assertion và timeout. Thêm kiểm ID lúc nhấn và nhả chuột. [Chạy lại](retry.txt) với `-g "mouse .*P10"` trên Lake-CFq3L-ZM qua 1/1. Clip chuột từ bản này, hai clip touch từ Lake-BkaimVg_.
- Lượt quay P10 ghi ô 02, ẩm 40%, revision 6 ở desktop và 7 ở touch. Trong T3 cả hai đều ở revision 6. Revision bao gồm autosave. Hai ô bên cạnh vẫn chưa xới và còn 100 xu. Cảnh báo NO_COLOR khi chạy từ PowerShell không thay đổi kết quả phép thử.

## Ảnh từ bản dựng Lake-CFq3L-ZM

| Tình huống | Chuột và phím | Cảm ứng giả lập |
|---|---|---|
| Xem trước cuốc khi đang để tay trống | [Vườn rau](mouse-preview.png) | [Vườn rau](touch-preview.png) |
| Đọc rồi rời biển chỉ dẫn | [Bến câu](mouse-sign.png) | [Bến câu](touch-sign.png) |

Xem thêm [giữ giỏ bên dê](goat-hold.png) và [bên cừu](sheep-hold.png). Vòng dưới chân giữ phần thân và mặt con vật dễ nhìn. Viền không che đất ở giữa luống. Độ rõ ở mọi góc và đánh giá người chơi còn chờ kiểm chứng.

## Kiểm tra cuối

`npm.cmd run test:plan -- --task sub-phase --scope world` và `npm.cmd run test:changed -- --task sub-phase --scope world` trên toàn diff chọn **T3** do Lake và FarmSession. [Log thực thi](t3.txt) exit 0. Kiểm tĩnh, 9/9 ca bộ chọn lúc chạy, typecheck, lint, 217/217 Vitest gồm 21 ca mới, build và 79/79 Playwright trong 21,6 phút, một worker, không retry hay bỏ qua. Chromium 63/63 gồm 4/4 ca PB-01. Chrome 158.0.8127.108 và Edge 159.0.4402.55 mỗi bên 8/8 theo bộ lọc desktop. Cảnh báo LF/CRLF của Git trên stderr được PowerShell gắn NativeCommandError. Vite vẫn cảnh báo chunk trên 500 kB.

- Qua tưới liên tục, 3 ngón chạy–đi–xoay, mất capture, pause, SAVE-01–05, FISH-05, farm clock và K11-01. Mốc commit sau reload 2,891 s desktop và 3,470 s touch giả lập. Cả hai còn hai trứng. Các ca giữ giỏ kiểm ngắt, giữ đủ và reload. Chưa có trace đồng bộ âm thanh, tay và thời điểm commit.
- Sau T3 chỉ bổ sung [ánh xạ bộ chọn](../../../../scripts/test-strategy.mjs) và [test ánh xạ](../../../../scripts/test-strategy.test.mjs) cho các lượt T2 tiếp theo, kèm hồ sơ. Không đổi dist, unit game hay spec. [Lần đầu](strategy-first.txt) kiểm nhầm danh sách unit rời trong khi world chọn toàn bộ Vitest ngay cả với fix. Kiểm đúng T2, toàn bộ unit và spec target. `npm.cmd run test:strategy` [qua 10/10](strategy.txt), `npm.cmd run lint` qua. Kiểm lại plan và [test:changed cùng cờ thêm --list](list.txt), giữ nguyên tier, bước, worker, project và thứ tự 79 vị trí ca đã chạy. Không chạy lặp E2E. Chỉ dùng danh sách để kiểm phạm vi.

## Hiệu năng

Cùng máy và trình duyệt Chromium nêu trên, DPR 1, 1366×768, WebGL2, `--enable-gpu --enable-unsafe-swiftshader`. Hai bản đều báo Iris Xe. Cấu hình tự động hiện hành, chưa có preset. [Tuyến hiên–bến](../../../../tests/movement.mjs), chờ 3 giây, 3 × 60 giây mỗi bản, không quay trong lượt đo. Sau T3 chạy `node tests/movement.mjs pb01-after` exit 0. Bảng lấy trung vị ba lượt, trừ hàng ghi tổng.

| Chỉ số | 0e30cba · [1](before/1.json) · [2](before/2.json) · [3](before/3.json) | PB-01 · [1](after/1.json) · [2](after/2.json) · [3](after/3.json) |
|---|---:|---:|
| FPS trung bình / trung vị | 59,42 / 59,88 | 59,10 / 59,88 |
| p95 / p99 (ms) | 16,7 / 16,8 | 16,8 / 16,8 |
| Tổng khoảng >50 / >100 ms | 15 / 5 | 19 / 7 |
| Tối đa qua ba lượt (ms) | 183,2 | 5.349,8 |
| Draw trung vị / đỉnh, gồm pass phụ | 47 / 90 | 47 / 88 |
| Khung có phản chiếu | 1.948 | 1.938 |
| Khung đầu có ma trận (ms) | 1.807,3 | 2.296,5 |
| Transfer (byte) | 393.800 | 395.820 |
| Lake / index gzip (kB) | 282,75 / 108,12 | 283,83 / 109,02 |

Ảnh [trước](before/dock.png) và [sau](after/dock.png), clip [trước](before/movement.webm) và [sau](after/movement.webm) trong lượt 0 riêng. Mỗi log chỉ ghi lần cảnh báo bỏ tick đầu tiên, lần lượt 2/6/4 và 1/7/3. Không suy tổng tick bỏ hoặc rò bộ nhớ từ hai điểm heap. Khung đầu chỉ là mốc WebGL. Chưa xác minh lạnh/ấm trên máy đích, pin, nhiệt, VRAM hay ngân sách preset. Chưa đạt kết luận về pacing.

**Điều tra.** FPS trung bình giảm 0,53%, mốc khung đầu tăng 27,1%, thêm hai khoảng >100 ms. Trước sửa có hai lần trong lúc xoay, hai lần khi chọn cần và một lần đi lui tới. Sau sửa có ba lần khi xoay, hai lần khi chọn cần, một lần khi đi lui tới và một khoảng 5.349,8 ms ở bến trong lượt 2, bắt đầu trước khi bỏ cần. Thời điểm trùng thao tác chưa đủ kết luận nguyên nhân.

### Đối chiếu riêng PB-01

[Ảnh trước](lamp/old.png) · [Ảnh sau](lamp/new.png) · [Clip trước](lamp/old.webm) · [Clip sau](lamp/new.webm). Kéo chuột 158 px từ hiên, dừng cách mép proxy đèn khoảng 1,1°. Không có AudioContext và vibrate trong lượt quay. Nhấn E trên [bản cũ](lamp/old.json) hiện hướng dẫn, [bản mới](lamp/new.json) hiện đúng lệnh, tắt đèn và đổi nhãn sang Thắp. Không có pageerror trong hai lượt. Chưa thử tắt âm riêng lúc trang bị.

- [Vi đo CPU bằng Node](cpu.json) với [mã đo](cpu.txt). Nạp ba module liên quan từ HEAD hoặc cây đang làm qua Vite, dùng cùng fixture 60 ô, 16 con. Mỗi tick tính một khung, HUD mỗi 8 tick. Làm nóng 3.000 tick, đo ba lần 12.000 tick. Trung vị µs/tick khi nhìn luống 10,00 → 5,83, khe hai ô 6,60 → 19,88, sân 8,66 → 11,14. Ở khe, bản mới chọn được đích 12.000/12.000 lần, bản cũ 0. Chi phí tăng ở nhánh tìm điểm gần nhất. Lượt lấy proxy giảm 13.500 → 12.000, cùng 16 đối tượng được dùng lại. Không tính vẽ, mô phỏng cả farm hay CPU trên điện thoại.
- [Mẫu WebGL](lamp/probe.json) và [mã đo](lamp/probe.txt). Ba lượt 3 giây mỗi bản xen kẽ, đứng yên sau khi kéo. Khi hiện viền, draw trung vị 50 → 51. Thời gian callback rAF có vẽ trung vị 1,8 → 1,6 ms. GPU timer WebGL2 quanh callback trung vị 5,06 → 5,18 ms, p95 lấy trung vị ba lượt 6,96 → 5,50 ms. Đây là chi phí cả callback trong cảnh này, chưa tách GPU riêng của viền. Không thêm hạt. Khi nhận gợi ý phát tối đa một click cho lần đổi từ tay trống sang dụng cụ, không thêm vòng âm.

Các mã đo dạng txt dùng từ gốc repo với `Get-Content -Raw <tệp> | node --input-type=module` sau khi có dist và test-results/pb01-base tương ứng. Chạy riêng từng phép, lưu kết quả ở test-results.

### Kiểm lại các khoảng dài

[Log sự kiện, khoảng rAF và Long Tasks](turns.json) · [Mã đo](turns.txt). Dùng cùng trình duyệt, mỗi lần mở context mới. Thứ tự cũ–mới, mới–cũ, cũ–mới. Mỗi lượt 10 lần xoay tới mép đèn rồi quay về, đi tới bến và đổi cần 10 lần. Phép chẩn đoán này tách khỏi bảng 3 × 60 giây.

- Khung đầu 3.283,5 / 2.200,3 / 3.044,3 ms ở bản cũ và 2.305,1 / 2.209,2 / 3.135,5 ms ở PB-01. Cả hai bản có tác vụ thứ hai lúc tải dao động giữa khoảng 540–593 ms và 1.432–1.465 ms. Chiều tăng thời gian tải ở bảng chính không lặp lại khi xen kẽ.
- P95 lúc xoay 16,8 → 16,7 ms lấy trung vị ba lượt. Bản cũ không hiện lệnh ở góc thử. PB-01 hiện đúng nhãn đèn ở cả 30 điểm dừng. Có 3 → 4 khoảng >100 ms trong phần xoay. Trên PB-01 cả bốn ở lần kéo đầu, không có ở 27 lần lặp tiếp theo. Chưa tách riêng thời gian tải shader hay tác động của viền ở lần đầu. Kiểm tiếp độ trễ thấy nhãn khi chơi trên thiết bị đích.
- Chọn cần có khoảng >100 ms ở 29/30 lần trên **mỗi bản**, tính từ keydown 6 tới keydown 1, dịch biên về trước 16,7 ms để lấy khung chứa phím. Khoảng 5,35 giây không lặp trong sáu lượt. Không thấy lỗi mới lặp lại làm đổi đích hay mất lệnh. Giữ K11-03 / P06-02 mở ở [Phase 11](../../../../phases/11-qa.md), chưa xác định nguyên nhân. Pacing vẫn chưa đạt yêu cầu ở thao tác đổi cần.

## Giới hạn

Giữ [PA02-01 và PA04-01](../../../KNOWN_ISSUES.md). Phép đo vuốt 60 Hz giả lập trên 06A vẫn FAIL, độ trễ trên thiết bị thật và mức thoải mái khi chơi thường/Giảm rung UNVERIFIED. Chưa có người chơi đánh giá độ tự nhiên của dung sai, cách cầm dụng cụ, âm click hay độ rõ của viền ở các điều kiện ánh sáng khác nhau. Chưa có kết luận về ngân sách mọi thiết bị. Việc phân tích thêm các khung dài không ảnh hưởng trực tiếp PB-01 nằm trong [backlog Phase 11](../../../../phases/11-qa.md). Chưa thay cơ chế commit, hoạt ảnh tiếp xúc hoặc logic giật cá.
