# VA-08A · Kiểm thử trên Cloud

[Hồ sơ hình và chi phí](README.md) · [106 ID](results.json) · [Đối chứng di chuyển](control.json) · [Hàng đợi máy thật](hardware.json)

## A–C · Phạm vi và lịch sử gỡ lỗi

20/12/2026, Linux Cloud, Chromium 156.0.8078.79 WebGL2 ANGLE SwiftShader, một worker. Checkout ban đầu `work` tại `baaa426` sạch, fetch main sau PR #11, tạo nhánh từ `9807d7a`. Đọc D85, D91, D108, D117, D118 và quan sát cả hai ảnh gốc. VA-08A là bước con độc lập của 09. Chọn T2 Extended vì ảnh hưởng layout, scene, thao tác tay, âm, bếp, trang trí và các phụ thuộc chung. Giữ P2 cabin cho thay đổi hình, shader và camera. Không có mốc P2 tương đương trên máy này. Build mốc gốc trước chỉnh sửa để đối chiếu hình và tài nguyên. Không chạy lại hàng đợi cũ.

```sh
npm run test:plan -- --session cabin098a --workers 1 --task sub-phase --base 9807d7a --scope world,scene,hands,cooking,decor,audio --perf P2 --route cabin --conditions cabin098a
npm run test:targeted -- --session cabin098a --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/world.test.ts --suite tests/unit/decor.test.ts --suite tests/unit/cooking.test.ts --suite tests/unit/audio.test.ts --suite tests/unit/hands.test.ts
npm run test:targeted -- --session cabin098a --workers 1 --suite tests/browser/fixtures.spec.ts --name "PB-03 H01–06" --review
```

| Lượt T1/P0 hoặc review | Kết quả và xử lý |
|---|---|
| `run-O3YNaW` 6.14 s | 128/145. 14 FAIL do bỏ ID kệ mà cue còn dùng, 3 điểm thử cũ ở giường, cửa và tường. Khôi phục ID, chỉnh tư thế kiểm theo hình và proxy. |
| `run-toLxIh` 6.42 s | 127/127 ở fixtures, world, decor và hands. Giữ 18 kết quả audio và cooking ở lượt đầu. |
| `run-iMuPL2` 2.16 s | 8/8 ca mới về H05, H06 và kính. Đã sửa import thừa phát hiện khi typecheck và chạy selector. |
| `run-EZmbfq` 108.40 s | **2 FAIL** trên production trung gian `Lake-CPKKdDcN.js`. Chuột hết 12 s trong walk đầu tại fixtures.spec.ts:46. Touch hết hạn ca 60 s, CDP bị đóng khi ngắm lần đầu tại dòng 47. Không thu được chuỗi PB-03 thời gian thực. |
| `run-RhR6WD` 2.13 s | 1/1 save đầy đủ, 12 vật × 4 hướng, ray thường và cảm ứng, không ghi lại. CLI từ chối chọn cùng lúc hai suite với một bộ lọc tên, đã tách lệnh. |
| `run-CFo95z` 1.85 s → `run-SZnG0R` 2.47 s | FAIL ở điểm đứng chạm góc ghế bên lò. Sửa tư thế đứng trong fixture. H12–14 qua 4/4, gồm 16 cấu hình khay hoa với 2 hướng bị cấm gần cửa. |
| `run-WktEJo` 2.77 s | 2/2 ca ngắm trong hành trình H01–08 và khay với hai kiểu ray, kể cả ngăn mở. |

[Chẩn đoán riêng](motion.json) với build trung gian ở trên và fixture trùng bản cuối. Các chỉnh sửa hình cuối không thay chuyển động. Từ (0, 0), bàn phím và cần cảm ứng mô phỏng 844 × 390 đều mở cửa, đến bếp (−3.357, 5.344), nhận đích bếp, đến giường, nằm, dậy rồi trở lại (2.164, 0). Lệnh đi và hành động từ input thật của trang, xoay qua `input.look`, mô phỏng bước cố định. Không dịch chuyển tức thời trên hai tuyến. Hình và clip cuối ở `Lake-CqxV17tG.js`. Việc cố định bước và chỉ render một số khung tách được logic khỏi độ trễ, không dùng để thay thế FAIL hoặc làm bằng chứng hiệu năng.

## D · Kiểm theo toàn diff, sau đó delta

Cùng cờ như A, plan trước mỗi lượt, base tích lũy `9807d7a`. 27 suite unit, 21 suite browser, 106 ID Chromium, 23 mới tối đa, 0 browser tái dùng, 87 cần máy thật theo phân bổ ban đầu có giao với probe. D107 dự báo 873 s cho 23 ID. PB-05A dự báo 1.458 s cho 79 ID. Đó là ước lượng theo lịch sử.

```sh
npm run test:changed -- --session cabin098a --workers 1 --task sub-phase --base 9807d7a --scope world,scene,hands,cooking,decor,audio --perf P2 --route cabin --conditions cabin098a
npm run test:targeted -- --session cabin098a --workers 1 --suite tests/unit/movement.test.ts --name "P06 slides" --reason "Reproduce the wall slide on the solid cabin return after moving the opening to X=2.18"
npm run test:plan -- --mode delta --session cabin098a --workers 1
npm run test:delta -- --session cabin098a --workers 1 --reason "Verify P06 at the solid return and complete pending build and D108 probes from 9807d7a"
```

1. `run-zFBipV` 31.61 s, exit 1. 512/513 unit. P06 chỉ dùng tường tĩnh, nay đi đúng qua lỗ cửa tại X 1.50. Dời điểm đầu tới X 3.43 trên đoạn tường kín, giữ quãng trượt >0.50 m, thêm điều kiện tư thế hợp lệ và biên trên Z <2.43. `run-XzlKNy` 1.25 s qua 1/1.
2. Delta chỉ đổi `movement.test.ts`. Runner chưa có receipt phù hợp, chọn lại tổng từ base. `run-dKlKeE` 33.78 s, exit 1. Chiến lược **81/81**, typecheck, lint, **513/513 unit**, build đạt, Vite cảnh báo chunk Lake. Browser chưa chạy do khóa Vite còn giữ PID 4770 từ lượt review. Kiểm PID zombie, không có tiến trình con hay listener 4173. Chuyển đúng file khóa sang log cũ, kiểm report, checkpoint và dist.
3. `run-Tld5xi` dùng lệnh D gốc thêm `--resume` và `--reason` giải thích khóa cũ, qua hàm thu hồi con Linux trong [quy trình Cloud](../../CLOUD_DEVELOPMENT.md). Tái dùng 27 file unit và 4 công cụ của `run-dKlKeE`. Không chạy lại 513 ca để lấy kết quả mới.

## Kết quả Chromium

**557.58 s, exit 1** ở lượt tiếp tục. Trên 106 ID, runner chạy 22 ca mới, **11 PASS, 11 FAIL**, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE, 0 CACHED_PASS, 0 UNVERIFIED trong bảng ID. Một ca đi bộ thuộc kế hoạch 23 ca bị chặn sau đối chứng. Không đổi ngưỡng. Mốc P2 và các phần kiểm tay vẫn UNVERIFIED.

| Nhóm | Kết quả chi tiết |
|---|---|
| 11 PASS | Khởi tạo sau phục hồi và khung chính, bảo toàn farm hỏng, FISH-05 túi đầy, LIFE-02 hết tiền, SAVE-01 cất khi đang chờ xử lý cá, WebGL2 1366×768 và 667×375, hai fallback WebGL2 và settings, khoảng trống dưới giỏ hoa, W10 từ chối vị trí. |
| 2 FAIL khi di chuyển | PB-02 thu hoạch chuột và P08 chọn cần rồi giữ chuột đều dừng trước thao tác chính, [walk](../../../tests/browser/support.ts#L104) hết 12 s. [Đối chứng](control.json) có HUD sau 6.31 s, keydown lúc ready, từ tick 0 đến 50 chỉ đi tới Z −1.893, không có lỗi console. Runner chặn 42 ca cùng điều kiện. Giữ hai lỗi probe. |
| 9 FAIL khi bấm nút | [Inventory](../../../tests/browser/inventory.spec.ts), 15 s tại mỗi điểm. Mở túi dòng 81 và 113. Lưu và khôi phục dòng 90 (hai ca), 150 và 314. Tạm dừng dòng 338 và helper dòng 24 cho cả hai ca SAVE-05. Lượt v5 Keep đã qua assertion bản gốc, số cá và journal sau reload trước khi dừng ở dòng 81. Chưa qua kiểm UI cuối. Không suy ra dữ liệu an toàn cho các ca còn thiếu. |

Cả 11 ID FAIL cũng có trạng thái FAIL ở [09.8](../09.8/results.json), có ca dừng ở bước khác. Năm ID từng FAIL nay PASS gồm LIFE-02, SAVE-01 cất khi pending, khởi tạo và hai kích thước WebGL2. Chỉ đối chiếu lịch sử, không chuyển kết quả hoặc kết luận nguyên nhân chung. Không chạy lại tồn phần cứng của 09.8.

[Hàng đợi](hardware.json) có **96 ID, 17 ưu tiên**, gồm cả probe khởi tạo cần chạy trên phần cứng dù đã PASS ở Cloud. [Hai lỗi review PB-03](review-results.json) được lưu riêng ở C. Trước E, `test:report` ghi 12 lệnh thực thi trong 756.559 s, 3 lượt D kể cả lượt gián đoạn, 24 lượt browser gồm review, 1.296 lượt unit qua tính cả trùng lặp, dùng lại 27 file unit và 4 bước công cụ. Không có mẫu benchmark. Thời gian lệnh không bao gồm xem ảnh, mô phỏng hay soạn hồ sơ.

## Đối chiếu AC

| ID | Bằng chứng có được | Còn mở |
|---|---|---|
| VA-08A, WORLD-01–03, P05–09, PB-01/03 | Unit kiểm lưới, cánh và ray, cửa từ hai phía, vật chắn muộn, bước dài, cầm đồ, chuyển slot, lối hai chiều. Hình production, clip và chẩn đoán trên hai kiểu điều khiển. | Duyệt hình của chủ dự án, va chạm khi xoay nhanh và touch thật. PB-03 review FAIL, chưa đóng AC. |
| H01–04 | Độ mở khớp hình, collider, âm và chốt. Cửa, ray kính, ngăn, cửa trượt đảo chiều, người chắn giữa lúc mở. Đèn tay và Auto, gió, lò và mái che. | Thử lặp từ cả hai phía dưới mưa, nghe tại ngưỡng và dọc mái. |
| H05–08, LIFE-05 | Ghế mới, tư thế nằm, lối thay thế với tủ mở ở FOV hai biên. Unit bình trà, rót, nhấp, trả, huỷ, đổi tool và mất focus. Kiểm đích lò, hơi ấm và tắt/bật. | Dùng mọi ghế và bàn ở thời gian thực, quan sát bàn tay ở cự ly sát, Reduced Motion, ngắt khi chuyển bước. |
| H09–11, LIFE-03/05 | Unit bếp, đồ ăn, hủy và giao dịch, ray trỏ đúng mặt bàn. | Nấu, ăn, bán, hủy giữa chừng bằng cả hai input và xác minh vật phẩm sau reload. |
| H12–16, LIFE-04–06 | Các ca decor, journal và Creative. V6 đủ đồ, bốn góc xoay, chọn từng vật, lối thông, giữ gốc khi lỗi ghi và kiểm khay độc lập. | Dùng sổ, Creative, sửa, hủy, thoát và nạp lại trên GPU thật. |
| SAVE-01–05, FISH, farm clock, PB-02 | Unit migration, session, save, inventory, loop và fishing. Không đổi schema hay luật giao dịch. | Giữ FAIL browser, ưu tiên bảo toàn bản hiện tại, pending, v5, hai writer, số phần thưởng và thao tác khi đầy túi. |

## E · Phần cần thiết bị thật

Hàng đợi riêng có mã nguồn tại `7427c36`. Không sửa checksum, không gộp hàng đợi D117. Dùng Chromium đã xác minh GPU, ưu tiên Iris Xe thật, một worker, cùng browser, preset, Hz, nguồn, fixture và điều kiện máy trên hai checkout sạch. Kiểm chiều cao và khoảng cách tới cửa trước đo. Base ngắm từ X 0, bản mới dịch đến X 2.18 rồi mới đo. Chỉ so khi xác nhận tư thế tương đối, đích, nhịp và warm-up tương đương. Nếu không khớp, ghi UNVERIFIED và lập mốc tương ứng.

```powershell
# Checkout 9807d7a
npm run test:plan -- --session cabin098abase --workers 1 --baseline --perf P2 --route cabin --conditions cabin098a
npm run test:changed -- --session cabin098abase --workers 1 --baseline --perf P2 --route cabin --conditions cabin098a
# Checkout bàn giao với mã nguồn và bộ test tại 7427c36
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/09.8A/hardware.json test-results/hardware-cabin098a.json
npm run test:hardware -- --queue test-results/hardware-cabin098a.json --workers 1
```

Giữ tệp nguồn, đọc `remaining.json` nếu mới bù một phần. P2 **3 × 60 s mỗi bản**, không thu clip lúc đo. Kiểm tay những dòng trên, đặc biệt hai hướng qua cửa, lối hẹp với khay xoay dọc, kệ đầy đồ, FOV biên và nghiêng nhìn gần ngăn tủ. Thu riêng trace qua kính từ bến, cận giường, dưới mái đêm mưa, chuyển preset, shader, CPU/GPU, bộ nhớ sau tháo scene và thao tác đầu/lặp. Xét lại trên máy thật trước Release Acceptance. Giữ Android/iOS thật ở UNVERIFIED tới đợt thiết bị theo D85.

### Kiểm hồ sơ

Bản review tương đối và bản HTML đóng gói đã được kiểm trên Chromium ở chiều rộng 1280 và 390 px khi tắt mạng. Môi trường chặn điều hướng trực tiếp bằng `file://`, nên Playwright phục vụ đúng các byte cục bộ từ fixture cô lập. Kiểm tải ảnh, ba cặp ảnh, kéo thanh chia, xem cạnh nhau, phóng to/đóng, ba chế độ đèn, sơ đồ, phát WebM 854 × 480 trong 3.60 s và không tràn ngang. Không kiểm trình đọc HTML của các ứng dụng chat.

`npm run test:plan -- --mode delta --session cabin098a --workers 1` xác nhận 39 đường dẫn tài liệu và minh chứng, đầu vào runtime khớp. `npm run test:delta -- --session cabin098a --workers 1 --reason "E documentation, production evidence and hardware handoff only. Preserve the open D checkpoint"` kiểm tĩnh T0/P0 đạt, exit 2 vì D còn mở (`run-tl5Xje`, 0.80 s). `npm run test:report -- --session cabin098a` sau lượt này ghi 13 lệnh, tổng 757.355 s, không có mẫu P2. Đã kiểm SHA-256, 118 liên kết mới, tệp bù và đối chiếu dist. Giữ nguyên Telegram, source persistence và hai PNG concept.
