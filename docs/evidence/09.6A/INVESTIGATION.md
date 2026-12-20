# Điều tra 20 FAIL của 09.6

[Phân bổ và lỗi gốc](../09.6/results.json) · [Queue gốc](../09.6/hardware.json) · [Biên bản](../09.6/TESTS.md) · [Lượt mới](results.json) · [Đo đối chứng](probes.json)

## Kết luận

Cả 20 ID Chromium trên `99c4261` vẫn giữ FAIL lịch sử. Không có lỗi nào trong 20 ca là assertion về hình học, thao tác vật nuôi hoặc sai số lượng sản phẩm. Nhiều ca dừng trước chính hành vi cần kiểm. Có khả năng phần dựng cảnh chung góp vào độ trễ. Chưa tách được chi phí riêng của đàn khỏi trình duyệt, driver và tải dựng toàn cảnh bằng các timeout này.

So cùng ID với [09.5A](../09.5A/results.json), 11 đã FAIL, 8 từng PASS, PA-01 thiếu kết quả thực thi trong mẫu đó. Chữ ký có thể khác dù trạng thái giống. Chín SAVE ở 09.5A đã đi tới click, nay dừng sớm hơn. Hai walk cũ có chữ ký 12 giây, ở lượt 09.6 cuối chỉ còn P08 khớp. W10 đạt ở lượt 09.6 đầu nhưng quá hạn ở lượt sau. Ưu tiên đối chứng 8 ID chuyển từ PASS và các điểm chặn dữ liệu trên máy thật.

| Nhóm | Số | Triệu chứng ở run-w8eR67 và mức liên quan | Kiểm tiếp |
|---|---:|---|---|
| R | 11 | SAVE và LIFE trong inventory.spec.ts. [open và waitForWorld](../../../tests/browser/support.ts#L71) hết 15 giây ở lần mở đầu. Rủi ro cao cho xác minh save, túi đầy và thưởng, liên hệ gián tiếp qua khung hình đầu. | Đọc revision, pending, kho trước/sau reload. Kiểm hai writer, lỗi quota, phục hồi và giao dịch lặp. |
| H | 1 | HUD chờ footer 10 giây sau khi nhả chunk Lake. Liên quan trực tiếp thời gian khởi tạo render. [useFirstFrame](../../../src/render/Lake.tsx#L81) chờ pass màn hình xong và một requestAnimationFrame nữa. | Đo từ restore qua pass chính tới HUD ở cả load và reload. Không bỏ chốt sẵn sàng. |
| W | 1 | P08 gặp waitForFunction 12 giây khi đi đến điểm câu. Liên hệ gián tiếp qua tốc độ tick khi dựng thế giới. | So tick, tọa độ, nhả phím và thứ tự thao tác chọn cần. |
| K | 2 | PB-02 và PA-01 hết ngân sách ca 60 giây. keyboard.up khi thoát walk gặp trang đã đóng. Đây là vị trí báo lỗi, chưa xác định phím nhả là nguyên nhân. | Tách thời gian vào cảnh và di chuyển, kiểm cả vị trí nghỉ. Chỉ W khớp chữ ký dừng nhóm D108 ở lượt cũ. |
| V | 2 | 1366×768 dừng tại đọc khung DOM, 667×375 tại đọc GPU từ canvas sau các kiểm kích thước. Liên quan cảnh chung, chưa thấy assertion tràn hay mất context. | Cùng viewport, xác minh bố cục, thao tác touch, renderer và thời gian sau frame đầu. |
| I | 3 | Hết ngân sách tại I sau cảnh báo save hỏng, Escape sau nạp settings sai, Enter mở dự báo khi W10 từ chối vị trí. Phạm vi chức năng riêng, cùng phụ thuộc luồng chính. | Ưu tiên xác nhận save hỏng và settings gốc không bị ghi đè, W10 không gửi vị trí. |

## Đối chứng có kiểm soát

Mỗi bản một lần trên Chromium 156.0.8078.79, Linux Cloud, SwiftShader, một worker. Cùng V2 1280×720, profile trình duyệt mới, chờ 15 giây như [SAVE-01 deposit](../../../tests/browser/inventory.spec.ts#L273). Fixture có pending carp ID 1 và 1.980 lettuce. Ghi thời điểm request đọc current thành công, lần gọi drawElementsInstanced đầu trong framebuffer màn hình và quan sát footer. Đọc snapshot ở trang thứ hai. Bản d74400f dựng từ git archive, a8da2c1 dùng lại dist 99c4261 có cùng mã game. Lần thiết lập đầu cần context tường minh để thêm trang đọc, đã sửa riêng dụng cụ quan sát.

| Bản | Chunk | Đọc current ms | Lệnh vẽ ms | Kết quả |
|---|---|---:|---:|---|
| d74400f, trước 09.6 | Lake-oYZogZd3 | 1.686 | 9.441 | waitForWorld hết 15 giây |
| a8da2c1, PR #6 trước tinh chỉnh | Lake-DtRFsHXp | 1.660 | 8.720 | Cùng điểm dừng |
| 09.6A, trước chỉnh viền ngực vịt | Lake-CxHt9zQG | 1.650 | 9.878 | Cùng điểm dừng |

Không ghi nhận footer ở thời điểm lấy mẫu. Có WebGL program, không ghi nhận lỗi page, console hoặc HTTP. Lệnh vẽ chỉ cho thấy trình duyệt đã gửi việc, chưa chứng minh pass hoàn tất. Đọc lại đều revision 1, pending 1, carp trong túi 0. Cùng lỗi tái hiện được trước khi có model mới. Một mẫu mỗi bản chưa xác định nguyên nhân chung cho cả 20 ca hoặc loại trừ regression thời gian. Không tăng timeout, không gắn BLOCKED_ENVIRONMENT thủ công, không dùng phép đo làm PASS. Chưa có bằng chứng để sửa persistence, input hay hành vi gameplay.

## Từng ID

Dùng 9 ký tự đầu của phần sau dấu gạch trong Playwright ID để tra JSON. Ghép trên ID đầy đủ. Các cột cũ theo [09.5A](../09.5A/results.json), [09.6 đầu](../09.6/1db0fec/results.json) và 09.6 cuối. Vị trí lỗi lấy từ progress.json của từng nhóm. Dấu gạch ngang là thiếu kết quả ghép trong mẫu tương ứng.

| Nhóm | ID và tên ca | 09.5A | 1db0fec | 99c4261 · FAIL tại | 09.6A |
|---|---|---|---|---|---|
| H | `ea758d8b7` · spawn waits for Lake, restoration and the main frame before enabling the HUD | PASS | FAIL | footer · loading.spec.ts:46, loading.spec.ts:52 | FAIL · footer · loading.spec.ts:46, loading.spec.ts:52 |
| I | `0d7c6f1cc` · farm desktop · rejects corrupt farm data without overwriting the old snapshot | PASS | FAIL | keyboard.press · farm.spec.ts:157 | FAIL · keyboard.press · farm.spec.ts:157 |
| I | `390059565` · invalid local settings are preserved with session-only fallback | PASS | FAIL | keyboard.press · scene.spec.ts:206 | FAIL · page.evaluate · scene.spec.ts:15, scene.spec.ts:205 |
| I | `b5ea1aeb2` · 08B W10 denied falls back without transmitting a local position | PASS | PASS | locator.press · weather.spec.ts:116 | PASS |
| K | `3ca666cbe` · keyboard · PA-01 stop, jump at dock, reset and interrupt movement | — | FAIL | keyboard.up · support.ts:127, movement.spec.ts:27 | FAIL · keyboard.up · support.ts:127, movement.spec.ts:27 |
| K | `d16004c80` · mouse · PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL | FAIL | keyboard.up · support.ts:127, contact.spec.ts:29 | FAIL · page.waitForFunction · support.ts:104, contact.spec.ts:29 |
| R | `0ff299dfd` · LIFE-02 zero coins, claim once and reject full storage | PASS | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `14616a3d5` · SAVE-05 Web Locks blocks a second writer until the first closes | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `2290dccb2` · 07B SAVE-02 denied IndexedDB never starts a writable replacement | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `3c84eafa0` · 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `5546219c1` · 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `560557697` · SAVE-05 no Web Locks, stale revision cannot overwrite another client | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `5898d583b` · SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `60facfabd` · SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `b6453a32b` · 07B SAVE-02 recover missing current from v5 previous | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `bce425ca3` · 07B SAVE-02 recover missing current from v5 beforeReplace | FAIL | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| R | `f1c94f3f1` · SAVE-01 deposit while pending, reload and keep one fish | PASS | FAIL | page.waitForFunction · support.ts:79, support.ts:71 | FAIL · page.waitForFunction · support.ts:79, support.ts:71 |
| V | `2e608bf62` · 1366x768 · renders WebGL2 without overflow | PASS | FAIL | locator.evaluateAll · scene.spec.ts:26 | FAIL · locator.evaluateAll · scene.spec.ts:26 |
| V | `a012443b5` · 667x375 · renders WebGL2 without overflow | PASS | FAIL | locator.evaluate · scene.spec.ts:44 | FAIL · page.evaluate · scene.spec.ts:35 |
| W | `b74afbe6c` · P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL | FAIL | page.waitForFunction · support.ts:104, fishing.spec.ts:281 | FAIL · page.waitForFunction · support.ts:104, fishing.spec.ts:281 |

**Kết quả 09.6A** · Cùng 20 ID đều xuất hiện trong mẫu mới. W10 PASS. PB-02 trở lại đúng chữ ký walk-timeout như P08. 667×375 dừng ở phần đo chồng lấn, settings dừng khi đọc trạng thái trong openLake. Các ca khác giữ cùng điểm dừng trong bảng. [Đối chứng walk](control.json) thiếu mẫu để phân loại do môi trường, xem [TESTS](TESTS.md). Chưa tìm được regression giao dịch có thể tái hiện do 09.6. Để mở VA06-03 và ưu tiên xác minh trên GPU thật.
