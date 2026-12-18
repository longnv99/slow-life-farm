# 09.2C · Cẩm tú cầu, hoa dại và cây trang trí · 18/12/2026

[So bốn góc](review.html) · [Gió, tiếp xúc và chuyển khoảng cách](wind.webm) · [Trạng thái ảnh](images.json) · [Chi phí](cost.json) · [VA-02](../../../phases/09.2-vegetation.md)

**Development Acceptance · PARTIAL** — [D97](../../DECISIONS.md) ghi nhận chủ dự án đã duyệt mỹ thuật B và giao riêng C. Main sạch `4abbf7a146c1124038459b8d70b1777a0561a241`, năm hash production khớp bản B, Lake-Db9bK9RB. Bản C tại cây làm việc là Lake-C8ZEDpro. Đã mở rộng sau khi tự kiểm mẫu. Chờ chủ dự án duyệt hình C, dừng trước D. Giữ VA02A-01 và VA02B-01/02, chuyển tối ưu sâu sang 11.0/11.2.

**Release Acceptance · Chưa đạt** — VA-02 còn cần A–D tích lũy từ `5697073`. Giữ VA-01, VA-00A, 06A–08 PARTIAL, PA02-01 FAIL, các ngưỡng và issue hiện có. Máy Android/iOS thật, High trên máy đích, WebKit, stress, soak, playtest độc lập và duyệt cuối C còn UNVERIFIED. Chủ dự án và QA kiểm lại trên bản ứng viên ở 11 hoặc trước phát hành.

## Từ mẫu tới toàn cảnh

Bản B có một lõi, 22 lá và sáu đầu mỗi đầu 13 khối đa diện trên mỗi bụi. Hoa dại có cuống và một khối màu. Cùng kiểu khối xuất hiện ở chậu nhà kính. Mẫu đầu dãy bên phải ở (2,28, −7,6), trước khi ra bến. Giữ nguyên vị trí bụi, lịch gieo hoa dại, thảm cỏ, thông, địa hình và proxy. Không sửa cây trồng, luật, save, collision hay input.

- Lần đầu Lake-Ga0lNPwi lỗi biên dịch shader do ghi RGB vào vec4. Giữ kênh alpha của Three.js, ghi riêng RGB. Lake-Dm4-8Tqd có cánh nhưng thân lộ nhiều, đầu tròn đều và chênh sắc quá mạnh. Xoay 360° ở bến p95 50 / 33,4 ms so với 33,4 / 33,4 ms gốc, cảnh báo bỏ một bước. Không dùng lượt lỗi hoặc thử mẫu để nghiệm thu.
- Lake-Cc95GZ3I tăng bề rộng và độ vươn của lá, thay góc mọc và độ dẹt, giảm độ lớn nhụy, kiểm gió 0 / 1 / 3 m/s, Low và Medium. Mẫu Medium cận 41 → 43 draw chính, 507.337 → 517.385 tam giác do còn vẽ cả lưới cũ cho bụi khác. Xoay p95 33,4 / 33,4 ms, đỉnh 66,8 ms. Đủ cơ sở thử toàn bản đồ.
- Trên toàn cảnh, lớp xa còn giống khối tròn. Thử sắc độ trên bề mặt tạo nhiều đốm tối ở khoảng cách trung bình. Bản cuối dùng bốn tam giác theo đúng tâm của mỗi bông. 195 nhánh trên 34 bụi, 5–7 nhánh mỗi bụi, 46 bông mỗi đầu. Hướng vươn và cỡ nhánh theo seed từng bụi. Sắc non xanh kem, lam, tím và hồng. Cúc dại 291 / 718 cây theo Low / Medium, cộng 108 cành cho 12 chậu treo. Mặt cánh và gân lá rõ hơn khi cúi gần. Cánh vẫn có cạnh thẳng, chồng mép và có thể rung nhẹ. Một số cụm lặp dáng, nhụy mờ khi lùi xa.
- Khay hoa, bình cúc, sen đá và vòng lá ghép vào đúng mesh cũ để khi cầm, đặt, xoay hoặc hủy không phát sinh một mô hình khác. Lần đầu lá vòng thấp hơn đế 0,435 mm. Thu ngắn lá và đối chiếu chiều cao, rộng, sâu với kích thước đích. Không thay hitbox hay vị trí đặt.

## Điều kiện và hình

Windows, Intel Iris Xe D3D11 30.0.101.3111, 59 Hz, cắm nguồn và pin 100% lúc đầu. Chromium headless 160.0.8195.19 dùng GPU, 1366×768 DPR 1, Medium, mắt 2,13 m, FOV 70°, Giảm rung. Replay từ [09.0](../09.0/replay.mjs) với chặng riêng, [fixture](../09.0/farm.json), seed 900/808, 15/06/2026 UTC+7, tối đa 5 tick mỗi khung. D91 giữ bốn cặp 10:00 theo tác động. Dùng lại V1/V3 của B để kiểm riêng sau khi đối chiếu build, cảnh, farm, ma trận, giờ, tick và HUD. PNG thử ở test-results. WebP lossless đối chiếu RGB, SHA-256 và trạng thái trong images.json.

| Góc / tick | Mắt X, Z | Đích X, Z, cao so với nền | Quan sát |
|---|---|---|---|
| Cận / 381 | 1,678 / −6,846 | 2,28 / −7,6 / 0,72 | Cánh, nhụy, gân lá, cụm non |
| Lối đi / 249 | 0 / −4,991 | 3,2 / −7,6 / 0,72 | Mép đường và lối ra bến còn thoáng |
| Cúc / 507 | 2,252 / −9,54 | 1,77 / −10,27 / 0,21 | Ba bông nhỏ ở chân đèn, không che đèn |
| Nhà kính / 983 | 14,001 / 12,013 | 10,46 / 12 / 2,18 | Lá và hoa trên chậu, khoảng trống tới luống |

V1 sương 05:45 thấy chữ Bến câu và lối giữa hai dãy hoa. V3 08:00 đúng nhịp mổ, thấy biển Thóc, chân gà và máng. W01/W05 tại z ≈ −7,45 m, đi ngang từ x = 0 đến 3,05 m rồi về, lặp ở ba mức gió, lượt cuối mưa. Khi đi qua x ≈ 2,58 m, đuôi tiếp xúc trễ khoảng 0,37 m, sau khi về dưới 1 mm. Gió X truyền vào shader 0 / 0,10583 / 0,18330. Clip 1024×576 tua theo tick, có đoạn lùi tới x ≈ −5 m rồi trở lại. Không dùng clip đo FPS. Chưa thấy trôi gốc hoặc biến mất cả bụi trong đoạn kiểm. Cảm giác chuyển lớp ở mọi góc và vận tốc còn cần xem trong D nếu được giao.

## Chi phí B → C

| Góc Medium | Draw chính | Tam giác gửi | Buffer WebGL đã cấp, byte |
|---|---:|---:|---:|
| Cận | 41 → 42 | 507.337 → 561.713 | 4.894.466 → 4.703.402 |
| Lối đi | 40 → 41 | 545.941 → 634.085 | 4.479.702 → 4.288.638 |
| Cúc | 36 → 37 | 488.237 → 517.773 | 4.896.546 → 4.705.482 |
| Nhà kính | 60 → 60 | 587.259 → 583.539 | 7.550.222 → 7.226.718 |
| V1 | 42 → 43 | 464.913 → 513.601 | 4.375.450 → 4.184.386 |
| V3 | 64 → 64 | 610.399 → 605.059 | 7.665.502 → 7.341.998 |

- Góc lối đi tăng 16,1% tam giác, 2,5% draw. Lưới cánh gần riêng thêm một draw khi có bụi gần. Mỗi nhánh 440 tam giác, thêm 1.380 ở gần. Cúc 108 tam giác mỗi cây. [Tầm và cách lọc](../../RENDERING.md) theo vị trí người chơi. Chi tiết gần thu từ 69% tầm. Dữ liệu sinh ở (0,−5) trước frustum có 44 / 66 cụm cánh Low / Medium. Phạm vi đệm tính cả một số instance đã thu hết. Không coi buffer đã cấp theo góc là tổng VRAM.
- Cả hai bản không dùng alpha trên hoa ngoài trời. Không thêm lớp blend hay alpha test. Giữ vật liệu xem trước khay vốn có. Chi phí fragment đặc vẽ chồng và alpha thông thực, CPU/GPU toàn cảnh, tổng RAM, VRAM và rò rỉ dài hạn chưa xác minh. 59 chương trình, 24 texture ở cận, 25 trong kính, không đổi. Timer GPU pass chính có ít mẫu hợp lệ, cận trung vị 12,82 → 11,60 ms (3 mỗi bản), lối đi 16,61 → 17,91 ms (1 mỗi bản), nhà kính không có mẫu. Chưa đủ kết luận xu hướng.

### Xoay và tải

Xoay 360° tại (0,−9,98), hai chiều, 8 giây mỗi chiều. Cùng V2 nắng, sau warm-up, dùng rAF. Cặp đầu có lúc quá tải. Giữ từng khung >50 ms trong `before/after.low` và `medium` của cost.json. Kiểm hẹp nối tiếp trên đúng hai dist, lưu ở `check`. Không dùng kiểm hẹp thay lượt đầu.

| Mật độ / lượt | FPS trung bình hai chiều B → C | p95 hai chiều B → C (ms) |
|---|---|---|
| Low đầu | 6,78 / 44,04 → 39,42 / 44,28 | 49,9 / 33,4 → 50 / 33,4 |
| Low kiểm lại | 45,66 / 41,95 → 49,40 / 49,15 | 33,4 / 33,4 → 33,4 / 33,4 |
| Medium đầu | 36,72 / 33,93 → 38,09 / 37,35 | 33,4 / 33,4 → 33,4 / 49,9 |
| Medium kiểm lại | 39,46 / 39,84 → 41,95 / 40,67 | 33,4 / 33,4 → 33,4 / 33,4 |

- Low B có bảy khung trên 100 ms, đỉnh 8.266,4 ms làm chiều đầu kéo dài tới 12,98 giây. Cảnh báo bỏ 15 bước. Low C hai khung 150 ms chiều ngược ở 3,25 và 5,32 giây, bỏ 4 bước. Medium B đỉnh 83,4 ms, C chiều ngược 116,7 ms ở 5,75 giây, bỏ 2 bước. Kiểm lại, đỉnh hai bản trên cả hai mật độ ≤66,8 ms, không báo bỏ bước. Có lúc Windows chỉ còn khoảng 0,6 GB RAM trống. Thiếu log nhiệt, tải nền, RAM và xung đồng bộ theo khung. Chưa xác định nguyên nhân. Medium vẫn dưới mục tiêu trung bình 45 FPS khi xoay. Giữ [VA02C-01](../../KNOWN_ISSUES.md).
- Tải lạnh V2 đến gửi pass chính 4.134,2 → 2.345,2 ms, nhận phím 4.152,7 → 2.358,5 ms. Reload nhận phím 4.550,8 → 1.754,2 ms. Dữ liệu lạnh 456.507 → 459.016 B, JS nén 448.405 → 450.914 B. Giữ cảnh báo Vite >500 kB. Đỉnh rAF khi chọn 4/2/6 từ tay trống lần đầu 66,6 / 350 / 33,4 → 50 / 33,4 / 33,4 ms, lặp 383,4 / 33,4 / 283,4 → 33,4 / 50 / 50,1 ms. Một cặp có độ nhiễu cao, không kết luận hoa làm tăng tốc. Chưa đo trực tiếp từ input đến màn hình.

### P2 · Hiên Medium, xe092c

Cùng máy, browser, preset, DPR, nguồn và tuyến. Ba trang mới mỗi bản, V2, warm-up 3 giây, đo 60 giây mỗi trang. Lia chuột ngang từ 520 đến 820 rồi trở lại theo [route](../../../tests/performance/route.ts). Lấy trung vị từng chỉ số qua ba lượt, cộng số khung dài và lấy đỉnh lớn nhất. [Dữ liệu](cost.json) lưu từng lượt ở `p2.rows`, gồm heap và thời điểm kết thúc các khung trên 50 ms.

| Chỉ số | B · 4abbf7a | C · Lake-C8ZEDpro |
|---|---:|---:|
| FPS trung bình từng lượt | 37,51 / 37,64 / 35,65 | 43,01 / 42,61 / 42,52 |
| FPS trung bình / trung vị | 37,51 / 30,03 | 42,61 / 59,88 |
| p95 / p99 / đỉnh (ms) | 33,4 / 50 / 433,3 | 33,4 / 33,4 / 183,2 |
| Khung >50 / >100 ms | 51 / 8 | 16 / 3 |
| Draw mọi pass trung vị / đỉnh | 42 / 89 | 43 / 92 |

B có hai khoảng dài gần cuối phút ở lượt 1 và 2, ba khoảng liên tiếp quanh giây 36 của lượt 3, hai khoảng rời rạc ở giây 24 và 17 cùng một khung 100,1 ms ở giây 0,5. C có 150 / 100,1 / 183,2 ms tại giây 1,50 / 0,60 / 0,62 của từng lượt. Cả hai bản bị CLI gắn cờ lặp khung >100 ms. Đỉnh draw tăng 3,4%, còn dưới trần Medium 220. FPS trung bình tăng 13,6% nhưng vẫn dưới 45. FPS trung vị nhảy bậc do nhịp 16,7 / 33,3 ms. Không quy mức tăng cho riêng hoa. Chưa có log bước bỏ đồng bộ P2.

**Điều tra sau D** · Hai cặp B–C xen kẽ trên đúng dist, Chromium mới mỗi lần, 3 giây làm ấm, hai lần lia như P2, mỗi cửa sổ 3 giây. Ghi rAF và Long Animation Frames riêng trong `pan` của cost.json. Đỉnh lần đầu / lặp (ms) là B 166,6 / 50, C 116,7 / 66,7, B 100 / 66,6 và C 66,7 / 66,8. Cặp đầu có khung >100 ms ở B tại 0,65 và 1,70 giây, C tại 1,28 giây. Cả bốn trang có cảnh báo bỏ bước (7 / 9 / 8 / 7), không xác định trùng khung nào. Không có lỗi trang. Đã tái hiện khựng đầu tuyến ở cả bản B và C. Chưa cô lập được nguyên nhân, giữ VA02C-01 để kiểm lại chi phí hoa cùng vấn đề cũ ở 11. Không dùng chẩn đoán thay P2.

## Nhật ký

PowerShell, `npm.cmd run`, session `bloom092c-xe`, một worker từ plan, discovery tới chạy. Các mã run là log tạm trong test-results. Không đổi timeout hoặc hạ tiêu chí.

- **A** · Đối chiếu PROGRESS, dependency, VA-02 một phần, W01/W05, WORLD-01–04, P01/P03/P08/P11, H12–16, V1/V3, SAVE, FISH và farm clock. `test:plan` trước sửa, `test:plan` và `test:changed` với `--baseline --session bloom092c-xe --workers 1 --perf P2 --route porch --conditions xe092c`. T0/P2 run-Ki7YaN 249,48 s, build dùng lại từ run-Mv9jOY, ba phép đo mới.
- **B–C** · Build Vite và replay cục bộ. Sửa lỗi shader, góc quay gió còn nhìn biển, đường tiếp cận nhà kính vướng đá và lỗi kiểu clone thuộc tính màu. Giữ lại lỗi hình học vòng lá ở run-RZxrvV, 2/3 qua trong 5,13 s. T1/P0 `test:targeted -- --session bloom092c-xe --workers 1 --suite tests/unit/graphics.test.ts --name "VA-02 flowers"` qua 3/3 sau sửa run-V7rk76 3,43 s và sau chốt lớp xa run-mZFS03 4,28 s. Cùng cờ kiểm riêng `tests/browser/surroundings.spec.ts` với `PB-06 W01` qua 2/2 run-yEdRR2 55,21 s trên Lake-BLAvgAl8. `tests/browser/fixtures.spec.ts` với `PB-03 H01` qua 2/2 run-yo5veC 72,10 s trên Lake-C8ZEDpro. Kiểm thêm kệ có ba cây, khay trong nhà, gần/xa Low, High ở góc mẫu, gió và mưa. Touch là giả lập.
- **D** · `test:plan`, `test:final --list` và `test:changed` cùng cờ `--session bloom092c-xe --workers 1 --perf P2 --route porch --conditions xe092c --task sub-phase --base 4abbf7a --scope landscape`. T2 Extended/P2 theo batch, scene và decor. Ước lượng PB-05A 1.370 s từ 72 ca khớp. Chọn 94 ca mới trong 17 tệp, 9 ca độc quyền. run-oJXyBJ qua static, 46 strategy, typecheck, lint, 265 unit trong 16 tệp. Tái dùng build run-yo5veC. 85/85 ca chức năng và 9/9 độc quyền qua ngay lượt đầu, không bỏ ca. 3 mẫu P2 mới, đối chứng từ run-Ki7YaN, exit 0 sau 2.202,87 s, review-open.
- **Chi tiết độc quyền** · H12–16 xem trước lần đầu / lặp p95 33,4 / 33,4 ms, đỉnh 50 / 66,7 ms, 102 draw. H10 nấu lần đầu / lặp đỉnh 49,9 / 50,1 ms. Không có khung >100 ms trong các thống kê độc quyền. Vườn 60 ô chín và 16 con trong khoảng 2 giây đạt trung bình 23,31 FPS, p95 50 ms, đỉnh 94 draw. Lịch sử [B](../09.2B/README.md) khi kiểm riêng có p95 50,1 ms, đỉnh 95 draw. Giữ rủi ro tốc độ ở vùng đầy tải, góc dừng có thể khác. Không dùng mẫu ngắn này làm P2.
- **E** · Kiểm trang review offline, bốn cặp, thanh kéo, chế độ cạnh nhau, viewport 390 px, clip, link, SHA-256 và dist. Cập nhật hồ sơ, `test:plan -- --mode delta --session bloom092c-xe --workers 1`, `test:delta -- --session bloom092c-xe --workers 1` và `test:report -- --session bloom092c-xe`. Không gia hạn PASS.

**Dừng ở 09.2C** · VA-02 PARTIAL. Đề nghị duyệt sắc hoa, độ thưa lá, khoảng cách đổi chi tiết và độ đọc đường. Chưa mở 09.2D.
