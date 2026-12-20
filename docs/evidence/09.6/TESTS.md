# Kiểm thử 09.6 · dalat096

Base `d74400f`, Chromium Cloud, Linux, SwiftShader, 1 worker. D108 gồm bản sửa cô lập fingerprint 09.5A. Không sửa ngưỡng, timeout, hoặc queue 09.5A.

## A đến C

- A · `test:plan` trên base sạch. Probe trong sandbox không tạo được context, chạy lại trong Cloud có Chromium. T2 Standard / P2 meadow, 92 ID, trần 22 mới, 0 dùng lại, 74 cần GPU gồm cả mẫu đối chứng. PB05A 1.381 s cho 71 ID lịch sử, D107 872 s cho 22. Chưa đo P2 trên Cloud.
- B · Typecheck phát hiện ba tham số callback không dùng và profile.level rộng hơn union của hàm tạo. Đã sửa và kiểm lại. Prettier 3.6.2 chạy trong scratch, không sửa package hoặc lock.
- C · `npm run test:targeted -- --session dalat096 --workers 1 --suite tests/unit/bonding.test.ts --name VA-06`. T1/P0 run-MsFSzF 11/11, 13,44 s. Mở rộng kiểm nước, bước cuối và trở lại camera sau tinh chỉnh móng. run-cgeieC 11 đạt, 5 FAIL, 24,13 s. Pha bước thiếu đúng quãng đường tick đầu khi khởi tạo. Tính từ tổng walked, thêm điều kiện chỉ giới hạn đặt móng từ phía trước máng. run-BGinbg đạt 16/16, 16,30 s. Hai lượt sau ghi lý do riêng. Bổ sung trường hợp cừu mới mua khi inspection chưa có cá thể ở lượt D. Không chuyển chẩn đoán thành nghiệm thu.
- Chẩn đoán hình · Lần chụp đầu với viewport lớn quá hạn waitForWorld 30 s. Dùng trang chẩn đoán khởi tạo nhỏ, chờ renderer có cảnh, đặt đúng kích thước canvas trước khi dựng. Không đổi bài test chính thức. [Điều kiện và hình](README.md).

## Chẩn đoán tay

[Vuốt Bơ](chicken-palm.webp) · [Vuốt bò](cow-palm.webp) · [Mẫu của cả năm](palms-clock.json)

- Chromium hỗ trợ touch giả lập. Khởi tạo viewport 480 × 270, đặt canvas và camera 844 × 390, fixture đủ 16 con. Dùng trực tiếp FarmSession.care và rig production trên `1db0fec`, tiến ngang 1 mm mỗi tick, cúi camera theo con vật, bật Reduced Motion khi vuốt và đổi slot ở tick 74. Đọc cả tư thế và dữ liệu sau flush. Lần đầu dùng đồng hồ tự đặt làm thời gian pet vượt activeSeconds, guard từ chối save nên loại phép thử đó. Đo lại bằng FarmSession.step cho cả năm, bond mỗi con bằng 5, lần kế tiếp báo còn 59 giây.
- Mỗi hàng samples là tick, khoảng cách gốc bàn tay tới điểm palm của rig (m) và tỷ lệ tay trong camera. Cả 20 mốc khớp điểm palm. Con số này không đo độ sâu ngón so với lưới. Ảnh là hai khung ở tick 41. Đây là phép thử có điều khiển, chưa kiểm đường đi pointer/touch ngoài đời hoặc trường hợp vượt tầm.
- Kiểm review qua HTTP localhost ở chiều rộng 1366, 844 và 390 px. Tải được mười ảnh trong trang, so sánh V3 ở 67%, năm video khai báo 7,2 giây, nút nửa tốc độ và bố cục không tràn ngang.

## Phạm vi chức năng

| AC và ID | Bằng chứng trên Cloud | Còn phải kiểm |
|---|---|---|
| VA-06, A02–A06, AN-01 | [bonding](../../../tests/unit/bonding.test.ts) kiểm hướng chú ý, mốc cấp, lượng và ngắt ăn, bước thẳng, xoay, điểm mỏ/mõm, bước cuối và trở lại camera. [expansion](../../../tests/unit/expansion.test.ts) kiểm đường đi của 16 con. | Đi chen nhau, tránh tường, góc xiên ở mép máng, mức gần cạn và chuyển LOD liên tục. |
| A07–A09, AN-04, PB-05A, VA-03A | Tương tác với con đang đi, con ngủ, hồi brush, cue, cooldown, tay khi giảm chuyển động, mái che khi mưa và ngủ. [Đàn](../../../tests/unit/animals.test.ts) kiểm dọn, khóa cổng và hành vi mất đường. | Hành trình bằng chuột và cảm ứng, cắt camera, tiếp xúc khi với xa, chạm sừng và trùng âm. |
| A10–A13, AN-02/03/06 | Tick sản phẩm, ID của ổ qua reload, túi đầy và lặp. Vắt và xén khi nhả, đổi slot, rời, đổi lứa, hoàn tất hoặc lỗi ghi. Lông đọc từ inspection, có kiểm rollback trước khi ghi giao dịch mua. | Đối chiếu tổng hàng trên máy thật, save/reload qua UI, nhận thưởng một lần khi spam và thao tác khi chạm biên. Kiểm lại cả đường vào game và SAVE. |

Đây là bản đồ coverage, chưa nghiệm thu trọn AC. Không mở thêm hành vi AI hoặc tác động offline.

## D · Toàn bộ thay đổi từ d74400f

```sh
npm run test:plan -- --session dalat096 --workers 1 --task sub-phase --base d74400f --scope animals,hands --perf P2 --route meadow --conditions iris096
npm run test:changed -- --session dalat096 --workers 1 --task sub-phase --base d74400f --scope animals,hands --perf P2 --route meadow --conditions iris096
```

Lần đầu trên `1db0fec`, run-Iua9J7, 1.361,26 s, exit 1. T2 Extended. Đạt static, strategy 78/78, typecheck, lint, unit 408/408 (22 tệp) và build Lake-Q9ei-Lg9.js. Cảnh báo Vite về chunk lớn. Trần 23 mới, 0 dùng lại, 87 cần phần cứng trước khi chạy. D107 873 s cho 23 ca, PB-05A 1.458 s cho 79 tiêu đề khớp. [Kết quả](1db0fec/results.json) · [Đối chứng](1db0fec/control.json) · [Queue 102 ID, 25 ưu tiên](1db0fec/hardware.json).

| Trạng thái Chromium | ID | Chi tiết |
|---|---:|---|
| PASS | 4 | FISH-05 túi đầy, thiếu WebGL2, khoảng hở W01, W10. |
| FAIL | 19 | 3 walk (PB-02, P08, PA-01), 1 HUD, 11 readiness (SAVE, LIFE), 4 timeout khác (dữ liệu hỏng, hai viewport 1366×768 và 667×375, settings). |
| DEFERRED_HARDWARE | 83 | Để lại trong queue cùng mọi FAIL. |
| BLOCKED_ENVIRONMENT / UNVERIFIED / CACHED_PASS | 0 / 0 / 0 | Đối chứng ghi HUD ở 31.255 ms, hết thời gian trước khi đo W. D108 không gán nguyên nhân, cho chạy đúng một walk bổ sung rồi chỉ kiểm các nhóm độc lập. |

## C và D · Sửa tiếp xúc nền

[Đo trên rig cũ](landing-before.json) phát hiện phần dưới bụng dê và bò thấp hơn mặt nền khi nằm. Chẩn đoán tiếp cho thấy hàm dê vẫn thấp sau khi giải quyết bầu vú. Sửa góc gập cổ dê, gấp mô mềm khi nằm, nâng điểm chạm khi gặm cỏ. Tăng độ bao phủ cho năm ca VA-06 bằng cách biến đổi từng đỉnh da qua skeleton và so với nền khi nghỉ, thức và gặm cỏ. `test:targeted` như C, lọc `--name "keeps one skin"`, run-sT7rq5 5/5, 11,01 s. Xem [mẫu sau](landing.json). Không nới dung sai.

```sh
npm run test:plan -- --mode delta --session dalat096 --workers 1
npm run test:delta -- --session dalat096 --workers 1 --reason "Retest the cumulative build after rest and grazing geometry changed. Keep prior timeouts and check the unchanged movement control on this build."
```

Hai tệp thay đổi là livestock và bonding. Build mới vô hiệu các receipt trình duyệt. Plan delta giữ phạm vi D tích lũy, 20 tệp unit dùng lại, 23 ca Chromium tối đa, 0 receipt trình duyệt dùng lại. T2 Extended / P2 như trên. Không thực thi hàng đợi 09.5A hoặc benchmark trên SwiftShader.

### Kết quả trên 99c4261

Run-w8eR67, exit 1, 1.260,24 s. Đạt static, strategy 78/78, typecheck, lint, build Lake-DtRFsHXp.js, unit 68/68 mới (bonding 61, weather 7) và 20 tệp unit từ run-Iua9J7 (340 ca). Vite vẫn cảnh báo kích thước chunk. [Kết quả từng ID](results.json).

| Trạng thái Chromium | ID | Chi tiết |
|---|---:|---|
| PASS | 3 | FISH-05 túi đầy, thiếu WebGL2, W01. |
| FAIL | 20 | 11 readiness cùng hết 15 giây ở waitForWorld trong SAVE và LIFE, 1 HUD chưa thấy footer kịp thời, 1 walk P08, 7 timeout khác gồm PB-02 và PA-01 khi nhả phím, dữ liệu hỏng, hai viewport, settings và W10. |
| DEFERRED_HARDWARE | 83 | Ngoài mẫu. Thiếu bằng chứng GPU để đo P2. |
| BLOCKED_ENVIRONMENT / UNVERIFIED / CACHED_PASS | 0 / 0 / 0 | Chỉ một ID có chữ ký walk 12 s, chưa đủ hai ID để kích hoạt đối chứng mới. |

Không giả định do môi trường với mọi timeout. Cũng chưa có bằng chứng từ các timeout để kết luận mất dữ liệu hoặc cộng thưởng sai. Xác minh lại đúng các điểm dừng trước khi xét các luồng phụ thuộc. Không đổi kết quả 09.5, 09.5A hoặc chuyển PASS giữa các bản khác fingerprint.

### Máy thật

[Hàng đợi 103 ID](hardware.json), 26 ưu tiên, bằng bản gốc `test-results/hardware-dalat096.json`. Xét 20 FAIL và các ca urgent trước. Nguồn `99c4261` hoặc cây có cùng portable source. Giữ các queue riêng, kể cả [09.5A](../09.5A/hardware.json), [09.5](../09.5/hardware.json) và [bản trước khi sửa tư thế](1db0fec/hardware.json). Không hợp nhất giữa các fingerprint.

Trên Iris Xe Windows, dùng Chromium đã xác minh, một worker, Medium, cùng nguồn điện và điều kiện `iris096`. Tại checkout sạch `d74400f` lấy mốc P2 meadow nếu chưa có mẫu hợp lệ. P2 cần ba lượt 60 giây mỗi bản.

```sh
npm run test:plan -- --baseline --perf P2 --route meadow --conditions iris096 --workers 1
npm run test:changed -- --baseline --perf P2 --route meadow --conditions iris096 --workers 1
```

Trở lại bản có hồ sơ 09.6, kiểm danh sách rồi chạy hàng đợi.

```sh
npm run test:hardware -- --queue docs/evidence/09.6/hardware.json --workers 1 --list
npm run test:hardware -- --queue docs/evidence/09.6/hardware.json --workers 1
```

Lệnh chạy trên máy giữ tệp gốc là `npm run test:hardware -- --queue test-results/hardware-dalat096.json --workers 1`. Xem remaining.json sau lượt bù. Kiểm thực địa A02–A13 trên chuột/phím, touch thật Android/iOS, Chrome, Edge, WebKit, bật/tắt giảm chuyển động. Xem LOD và bóng ở ba preset, đồng cỏ khuất hồ, 1 và 16 con, đo GPU, heap, bộ nhớ đồ họa, giật khi tăng đàn hoặc đổi góc. Giữ stress, soak và playtest theo gate cũ.

## E · Hồ sơ

`test:hardware --list` đã đối chiếu đủ 103 ID trên cùng cây nguồn, không chạy ca nào. Kiểm lại SHA-256 của 16 tệp ảnh và video. Không có tệp nào trong dist. Dùng `npm run test:plan -- --mode delta --session dalat096 --workers 1` trước delta tài liệu và `npm run test:report -- --session dalat096` để xem tổng hợp. Delta tài liệu giữ checkpoint mở, không thay kết quả D.
