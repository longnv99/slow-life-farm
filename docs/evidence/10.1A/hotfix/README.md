# 10.1A · Lỗi Pointer Lock khi chuyển cảnh

[PR #26](https://github.com/longnv99/slow-life-farm/pull/26) · [D138](../../../DECISIONS.md#d138) · [Hồ sơ trước sửa](../final/README.md) · [Mã xử lý](../../../../src/input/pointerLock.ts) · [Regression test](../../../../tests/unit/controls.test.ts)

**Development Acceptance · PARTIAL. Release Acceptance · PARTIAL.** Giữ phạm vi P13/UI-01A. Cùng checkout, nhánh và phiên look101a. Mốc review `e8a163199566933cc36b2d84e128acfc3f8a720a`, mã hotfix `6cd88e3a584e068fe81b238576c5afa5d09a76cf`, base tích lũy `07e4f9bdf5d1416f3fd466682801395dcf4f533e`.

## Vì sao B không nhận chuột

Khi A đã bị tháo, yêu cầu xin khóa vẫn có thể kết thúc muộn. Sự kiện pointerlockerror trên document không mang mã yêu cầu. Trước sửa, listener của B coi mọi lỗi là lỗi của B, chuyển sang denied và xóa pending. Khi B trở thành pointerLockElement, sync không còn nhận quyền và release cũng không thể trả chuột.

- Với Promise, chỉ kết quả của chính yêu cầu xác nhận từ chối. Sự kiện document vẫn có thể giúp đồng bộ chủ khóa. Khi đã hủy thì nhả đúng phần tử một lần.
- Với API void, bộ quan sát sau dispose đánh dấu sự kiện ở pha capture. Mỗi sự kiện chỉ một bộ quan sát cũ nhận. B kiểm tra chủ khóa thực, không chặn sự kiện của thành phần khác. Nếu listener cũ đã tháo trước khi lỗi tới, B vẫn đối chiếu grant cho đúng phần tử đã xin và phân biệt người dùng đã hủy hay vẫn đang chờ. Khi đổi từ Kéo về khóa, ngắt drag đang dở để tránh phát lệnh do nhả.
- Khi lỗi có thể thuộc một trong hai cảnh, phần tử cũ được đánh dấu bằng khóa yếu có hạn. Nếu grant thật sự thuộc A, trả đúng một lần. Một yêu cầu mới chủ động trên node đó xóa dấu cũ. Không giữ React callback của A. Không thêm polling, request tự động, state theo chuyển động chuột hay thay UI, adapter phím, touch hoặc gameplay.

**Giới hạn legacy.** Không thể gán chắc chắn lỗi vô danh nếu cả hai yêu cầu đều dùng API void. Trong trường hợp chỉ có một lỗi và không có kết quả nào khác, B có thể chờ tối đa 60 giây trước khi báo từ chối và dùng Kéo. Timer được hủy khi có kết quả hoặc dispose. Bộ quan sát sau dispose cũng có hạn 60 giây như trước. Không bảo đảm nhận grant khi API void hoàn toàn im lặng vượt hạn. Máy thật vẫn cần kiểm thứ tự thông báo, quyền OS, Esc và độ trễ. Các phép kiểm dưới đây dùng EventTarget và đồng hồ giả.

## C · T1/P0 · Trước và sau

Bộ lọc ban đầu là `cross-scene`. Cùng một document, hai node và hai adapter, A đã unbind và dispose khi B xin khóa. Mỗi lần mở rộng test dùng lý do riêng, không sửa điều kiện cũ.

| Lượt | Quan sát |
|---|---|
| run-Is8N2Y · e8a1631 | 9 FAIL, 2 PASS trên 11 ca. Cả 4 tổ hợp Promise/void chuyển nhầm trạng thái. Khi B hủy rồi nhận grant, exit 0 thay vì 1. |
| run-J240Vl | 11/11 sau tách Promise và nhận diện lỗi do bộ quan sát cũ xử lý. |
| run-ZJWu10 → run-JzrA4Q | 2 FAIL trong 15 khi A đã reject trước sự kiện, B legacy có hoặc không hủy. Đối chiếu lại chủ khóa và ý định nhả, 88/88 P13 đạt. |
| run-pYDBFU → run-4fVjJo | 2 FAIL khi lỗi thật thuộc B, A legacy vẫn được cấp. Sau kiểm đúng node cũ, 90/90 P13 đạt. |
| run-vZc03p | 91/91, gồm cảnh thứ ba tái dùng node A và nhận quyền hợp lệ. |
| run-HtpCfR → run-pEkzFv | A đã là chủ khi lỗi đến, exit 2 thay vì 1. Kiểm chủ trước khi nhận lỗi, 92/92 P13 đạt, gồm 19 ca mới và 73 ca cũ. |

Đã kiểm nhấp kích hoạt không gửi lệnh, click sau đúng một act, delta 17/3 chỉ tiêu thụ một lần, không xin lại khi đang chờ, nhả sau hủy, không cập nhật A, không còn listener và timer sau cleanup. Giữ ma trận [keyup, click và hold](../final/input.md).

```sh
npm run test:targeted -- --session look101a --workers 1 --suite tests/unit/controls.test.ts --name cross-scene --reason 'Reproduce delayed document errors contaminating later PointerLook requests on e8a1631'
npm run test:targeted -- --session look101a --workers 1 --suite tests/unit/controls.test.ts --name 'UI-01A P13 simulated pointer lock' --reason 'Verify simultaneous grant and error after checking the actual owner before claiming an anonymous failure'
npm run test:plan -- --mode delta --session look101a --workers 1
npm run test:delta -- --session look101a --workers 1 --reason 'Verify cross-scene error ownership, late grant release and legacy fallback on cumulative runtime diff after 19 focused regressions'
npm run test:report -- --session look101a
```

## D · T2 Extended và P1 porch

Chạy 1 worker, Linux Cloud, Chromium và WebGL2 SwiftShader. D108 chọn 34 ca mới, 0 browser tái sử dụng trên 121 ID. Trong 93 ID cần phần cứng có 6 ca thăm dò chạy cả trên Cloud. Mục tiêu 15–30 phút, P1 1–3 phút. PB-05A khớp 79 ca với 1.458 s và D107 khớp 23 ca với 873 s. Không ngoại suy phần thiếu. Giữ [24 FAIL của D trước](../final/regression.md) và mọi nghĩa vụ đã ghi, kể cả khi kết quả lượt này khác.

**run-paP7Ly · Chromium 156.0.8078.79.** 10 PASS, 24 FAIL, 87 DEFERRED_HARDWARE. Static, strategy 85/85, typecheck, lint và production build đạt. Unit đạt 537/537, gồm 114 test chạy mới tại controls và weather, 423 test từ 21 suite có receipt hợp lệ của run-ahI6dP. Không cộng các lượt targeted vào D. Không đổi timeout hay assertion browser.

D mất 4.528,40 s, exit 1. Kết quả từng ID trùng D trước, gồm 24 timeout. Các điểm dừng có thể thay đổi. Ba mươi ID ưu tiên và 111 ID trong queue trùng bản refinement. P1 porch còn DEFERRED_HARDWARE.

**UI-01A.** Native Chromium đã qua xác nhận khóa, yaw −0,24 rad, không có phản hồi Hướng tâm khi kích hoạt và có phản hồi sau click kế tiếp. Ca này hết 180 s tại keyboard.down W, chưa tới Esc. Fullscreen hết 180 s khi kiểm fullscreenElement sau click, chưa tới Túi. Ca mô phỏng từ chối xác nhận denied rồi hết 180 s khi đọc yaw sau kéo, trước Thử lại. Cả ba giữ FAIL. Không suy ra hành vi đồng thời hai scene từ E2E này. Chứng cứ về race đến từ unit. Hai UI-04 dừng ở evaluate Tiện ích trước tap, cùng điểm dừng như [lần trước](../final/regression.md). Không quy nguyên nhân tất cả timeout cho môi trường.

**Chi phí.** Cùng cách đo JS + CSS production [đã ghi](../final/performance.md), tổng 1.793.983 B, gzip 535.662 B. So với e8a1631 tăng 1.197 B gốc và 326 B gzip. Không thêm dependency hoặc asset. Đường cấp quyền và lỗi dùng WeakMap, WeakRef và sự kiện. Chỉ nhánh lỗi mơ hồ của legacy thêm timer dọn, không xin quyền lại.

| Ca Chromium | D trước | Hotfix | Điểm dừng lần này |
|---|---|---|---|
| [mouse › PB-02 harvest without audio or vibration, transaction outcome and reload](../../../../tests/browser/contact.spec.ts) | FAIL | FAIL | locator.waitFor: Test timeout of 180000ms exceeded. · support.ts:116 → support.ts:99 → support.ts:151 → contact.spec.ts:31 |
| [UI-01A desktop movement P13 native lock, P03 and Escape](../../../../tests/browser/controls.spec.ts) | FAIL | FAIL | keyboard.down: Test timeout of 180000ms exceeded. · controls.spec.ts:311 |
| [UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag](../../../../tests/browser/controls.spec.ts) | FAIL | FAIL | Test timeout of 180000ms exceeded. Error: page.evaluate: Target page, context or browser has been closed · controls.spec.ts:331 |
| [UI-01A desktop movement P13 denial, retry, late permission, focus and touch](../../../../tests/browser/controls.spec.ts) | FAIL | FAIL | Test timeout of 180000ms exceeded · controls.spec.ts:401 |
| [farm desktop › rejects corrupt farm data without overwriting the old snapshot](../../../../tests/browser/farm.spec.ts) | PASS | PASS | — |
| [FISH-05 full bag retains the pending reward until explicit release](../../../../tests/browser/fishing.spec.ts) | PASS | PASS | — |
| [P08 C01–03 mouse hold immediately after choosing the rod between frames](../../../../tests/browser/fishing.spec.ts) | FAIL | FAIL | locator.waitFor: Test timeout of 180000ms exceeded. · support.ts:116 → support.ts:99 → support.ts:151 → fishing.spec.ts:291 |
| [07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | Test timeout of 120000ms exceeded. Error: expect(locator).toBeVisible() failed · inventory.spec.ts:33 → inventory.spec.ts:38 → inventory.spec.ts:132 |
| [07B SAVE-02 recover missing current from v5 previous](../../../../tests/browser/inventory.spec.ts) | PASS | PASS | — |
| [07B SAVE-02 recover missing current from v5 beforeReplace](../../../../tests/browser/inventory.spec.ts) | PASS | PASS | — |
| [07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | page.evaluate: Test timeout of 240000ms exceeded. · inventory.spec.ts:20 → inventory.spec.ts:38 → inventory.spec.ts:176 |
| [07B SAVE-02 denied IndexedDB never starts a writable replacement](../../../../tests/browser/inventory.spec.ts) | PASS | PASS | — |
| [LIFE-02 zero coins, claim once and reject full storage](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | page.evaluate: Test timeout of 120000ms exceeded. · inventory.spec.ts:20 → inventory.spec.ts:38 → inventory.spec.ts:44 → inventory.spec.ts:319 |
| [SAVE-01 deposit while pending, reload and keep one fish](../../../../tests/browser/inventory.spec.ts) | PASS | PASS | — |
| [SAVE-02 corrupted current preserved, exported and explicitly repaired from previous](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | page.evaluate: Test timeout of 120000ms exceeded. · inventory.spec.ts:20 → inventory.spec.ts:38 → inventory.spec.ts:60 → inventory.spec.ts:402 |
| [SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | page.evaluate: Test timeout of 240000ms exceeded. · inventory.spec.ts:20 → inventory.spec.ts:38 → inventory.spec.ts:60 → inventory.spec.ts:451 |
| [SAVE-05 Web Locks blocks a second writer until the first closes](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | Test timeout of 180000ms exceeded. Error: expect(locator).toBeVisible() failed · inventory.spec.ts:33 → inventory.spec.ts:38 → inventory.spec.ts:44 → inventory.spec.ts:475 |
| [SAVE-05 no Web Locks, stale revision cannot overwrite another client](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | Test timeout of 120000ms exceeded. Error: expect(locator).toBeEnabled() failed · inventory.spec.ts:39 → inventory.spec.ts:44 → inventory.spec.ts:501 |
| [UI-01 Pause focus, quantity and committed round trip](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | page.evaluate: Test timeout of 120000ms exceeded. · inventory.spec.ts:20 → inventory.spec.ts:537 |
| [UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | page.evaluate: Test timeout of 120000ms exceeded. · inventory.spec.ts:20 → inventory.spec.ts:537 |
| [UI-02 menu reads without play and remembers independent motion choices](../../../../tests/browser/inventory.spec.ts) | PASS | PASS | — |
| [Mobile V3.3 › UI-01 compact home, settings and toolbar resize before entry](../../../../tests/browser/inventory.spec.ts) | PASS | PASS | — |
| [Mobile V3.3 › UI-04 small landscape keeps plot details, actions and seed strip reachable](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | TimeoutError: locator.evaluate: Timeout 15000ms exceeded. · inventory.spec.ts:613 → inventory.spec.ts:653 |
| [Mobile V3.3 › UI-04 fixed HUD, nine stable supply targets, pause, bag and journal](../../../../tests/browser/inventory.spec.ts) | FAIL | FAIL | TimeoutError: locator.evaluate: Timeout 15000ms exceeded. · inventory.spec.ts:613 → inventory.spec.ts:776 |
| [spawn waits for Lake, restoration and the main frame before enabling the HUD](../../../../tests/browser/loading.spec.ts) | FAIL | FAIL | keyboard.down: Test timeout of 240000ms exceeded. · loading.spec.ts:103 → loading.spec.ts:115 |
| [VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload](../../../../tests/browser/loading.spec.ts) | FAIL | FAIL | Test timeout of 240000ms exceeded. Error: expect(locator).toHaveAttribute(expected) failed · loading.spec.ts:196 |
| [touch H17 › VA-08C repeated taps, disabled audio and animation off](../../../../tests/browser/loading.spec.ts) | FAIL | FAIL | locator.getAttribute: Test timeout of 180000ms exceeded. · loading.spec.ts:266 |
| [keyboard › PA-01 stop, jump at dock, reset and interrupt movement](../../../../tests/browser/movement.spec.ts) | FAIL | FAIL | locator.waitFor: Test timeout of 180000ms exceeded. · support.ts:116 → support.ts:99 → support.ts:151 → movement.spec.ts:28 |
| [1366x768 › renders WebGL2 without overflow](../../../../tests/browser/scene.spec.ts) | FAIL | FAIL | page.waitForFunction: Test timeout of 120000ms exceeded. · scene.spec.ts:12 → scene.spec.ts:35 |
| [667x375 › renders WebGL2 without overflow](../../../../tests/browser/scene.spec.ts) | FAIL | FAIL | locator.evaluateAll: Test timeout of 120000ms exceeded. · scene.spec.ts:36 |
| [missing WebGL2 gives an actionable fallback](../../../../tests/browser/scene.spec.ts) | PASS | PASS | — |
| [invalid local settings are preserved with session-only fallback](../../../../tests/browser/scene.spec.ts) | FAIL | FAIL | page.waitForFunction: Test timeout of 60000ms exceeded. · scene.spec.ts:12 → scene.spec.ts:224 |
| [VA-02 W01 vertical clearance under hanging flowers and over grass](../../../../tests/browser/surroundings.spec.ts) | PASS | PASS | — |
| [08B W10 denied falls back without transmitting a local position](../../../../tests/browser/weather.spec.ts) | FAIL | FAIL | locator.waitFor: Test timeout of 60000ms exceeded. · support.ts:116 → support.ts:99 → weather.spec.ts:115 |

## Phase 11

[Queue gốc](../hardware-look101a.json) · [Sau refinement](../final/hardware-look101a.json) · [Hotfix](hardware-look101a.json). Đối chiếu theo ID, giữ nguyên từng source hash. Không ghép tệp để chạy.

| Mốc | ID | Ưu tiên |
|---|---:|---:|
| 7771c2a | 98 | 14 |
| e16035b | 111 | 30 |
| 6cd88e3 | 111 | 30 |
| Hợp ID ba mốc | 111 | 30 |

Khi dùng bản hotfix trên máy Windows, chép đúng queue sang thư mục kết quả riêng rồi chạy từ gốc checkout.

```powershell
New-Item -ItemType Directory -Force -Path test-results
Copy-Item docs/evidence/10.1A/hotfix/hardware-look101a.json test-results/hardware-look101a.json
npm run test:hardware -- --queue test-results/hardware-look101a.json --workers 1
```

Kiểm trước hết hai thứ tự cấp và từ chối giữa hai cảnh, hủy khi đang chờ, nhấp sau Esc, quay lại sau panel, không mất chuột hay nhân lệnh. Giữ đối chứng lưu và thưởng sau reload. Dùng Windows GPU thật, Intel Iris Xe, Chrome và Edge, chuột vật lý và polling cao, quyền OS, laptop lai, nhiều ngón, Safari iPhone, Chrome Android. Đo độ trễ, FPS và frame pacing, gồm P1 porch với điều kiện iris101a. Không dùng tốc độ SwiftShader để đánh giá GPU. Giữ cả hai mức nghiệm thu PARTIAL, không mở 10.2.
