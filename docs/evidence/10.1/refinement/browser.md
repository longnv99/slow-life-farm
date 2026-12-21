# D108 · 28 ca trên Chromium Cloud

## Final QA · final24

**25/28 PASS** trên Cloud. Ba FAIL đi bộ, 85 DEFERRED_HARDWARE trong 113 ID. D đầu dừng ở typecheck trước browser. Dấu † ở sáu ca vẫn cần máy thật, gồm cả ba ca Loading/H17 đã qua kiểm tra chức năng. Lượt chạm tự nhiên trên SwiftShader vẫn FAIL. Hai ca P10 riêng ở C đều FAIL trong đoạn đi bộ đầu, không nằm trong 28 ca này. [Nguyên nhân và rủi ro](final-qa.md) · [Hàng đợi](hardware-final24.json).

| Tệp | Ca | Delta 1 (s) | Delta 2 (s) |
|---|---|---:|---:|
| contact.spec.ts | † mouse · PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL · 190.6 | FAIL giữ lại |
| farm.spec.ts | farm desktop · rejects corrupt farm data without overwriting the old snapshot | PASS dùng lại | PASS dùng lại |
| fishing.spec.ts | FISH-05 full bag retains the pending reward until explicit release | PASS · 2.7 | PASS dùng lại |
| fishing.spec.ts | † P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL · 188.3 | FAIL giữ lại |
| inventory.spec.ts | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | 07B SAVE-02 recover missing current from v5 previous | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | 07B SAVE-02 recover missing current from v5 beforeReplace | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | 07B SAVE-02 denied IndexedDB never starts a writable replacement | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | LIFE-02 zero coins, claim once and reject full storage | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | SAVE-01 deposit while pending, reload and keep one fish | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | SAVE-05 Web Locks blocks a second writer until the first closes | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | SAVE-05 no Web Locks, stale revision cannot overwrite another client | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | UI-01 Pause focus, quantity and committed round trip | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip | PASS dùng lại | PASS dùng lại |
| inventory.spec.ts | UI-02 menu reads without play and remembers independent motion choices | PASS dùng lại | PASS dùng lại |
| loading.spec.ts | † spawn waits for Lake, restoration and the main frame before enabling the HUD | FAIL · 250.6 | PASS · 114.7 |
| loading.spec.ts | † VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | PASS · 161.7 | PASS · 150.1 |
| loading.spec.ts | † touch H17 · VA-08C repeated taps, disabled audio and animation off | PASS · 111.1 | PASS · 104.5 |
| movement.spec.ts | † keyboard · PA-01 stop, jump at dock, reset and interrupt movement | FAIL · 157.5 | FAIL giữ lại |
| scene.spec.ts | 1366x768 · renders WebGL2 without overflow | PASS dùng lại | PASS dùng lại |
| scene.spec.ts | 667x375 · renders WebGL2 without overflow | PASS dùng lại | PASS dùng lại |
| scene.spec.ts | missing WebGL2 gives an actionable fallback | PASS dùng lại | PASS dùng lại |
| scene.spec.ts | invalid local settings are preserved with session-only fallback | PASS dùng lại | PASS dùng lại |
| surroundings.spec.ts | VA-02 W01 vertical clearance under hanging flowers and over grass | PASS dùng lại | PASS dùng lại |
| weather.spec.ts | 08B W10 denied falls back without transmitting a local position | PASS dùng lại | PASS dùng lại |

## Lịch sử · stable24

Thời gian thân ca tính bằng giây. PASS cũ là receipt hợp lệ. FAIL cũ giữ nguyên lỗi đã điều tra và không chạy lại. Xem [chẩn đoán](stabilization.md) và [hàng đợi](hardware-stable24.json) cho phần còn lại. Các hàng có dấu † là sáu ca thăm dò D108 cần chạy thêm trên máy thật. Không cộng chúng hai lần.

| Tệp | Ca | D | Delta 1 | Delta 2 |
|---|---|---:|---:|---:|
| contact.spec.ts | † mouse · PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL · 68.8 | FAIL cũ | FAIL cũ |
| farm.spec.ts | farm desktop · rejects corrupt farm data without overwriting the old snapshot | PASS · 1.7 | PASS cũ | PASS cũ |
| fishing.spec.ts | FISH-05 full bag retains the pending reward until explicit release | PASS · 2.1 | PASS cũ | PASS cũ |
| fishing.spec.ts | † P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL · 68.8 | FAIL cũ | FAIL cũ |
| inventory.spec.ts | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | FAIL · 23.8 | PASS · 46.6 | PASS · 45.1 |
| inventory.spec.ts | 07B SAVE-02 recover missing current from v5 previous | FAIL · 32.1 | PASS · 2.2 | PASS · 2.3 |
| inventory.spec.ts | 07B SAVE-02 recover missing current from v5 beforeReplace | FAIL · 32.5 | PASS · 1.8 | PASS · 2.2 |
| inventory.spec.ts | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | FAIL · 46.6 | FAIL · 126.1 | PASS · 142.0 |
| inventory.spec.ts | 07B SAVE-02 denied IndexedDB never starts a writable replacement | PASS · 1.4 | PASS · 1.7 | PASS · 1.5 |
| inventory.spec.ts | LIFE-02 zero coins, claim once and reject full storage | FAIL · 22.6 | PASS · 78.8 | PASS · 72.3 |
| inventory.spec.ts | SAVE-01 deposit while pending, reload and keep one fish | PASS · 2.8 | PASS · 4.5 | PASS · 2.4 |
| inventory.spec.ts | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | FAIL · 39.0 | PASS · 63.2 | PASS · 56.6 |
| inventory.spec.ts | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | FAIL · 21.9 | FAIL · 106.2 | PASS · 184.9 |
| inventory.spec.ts | SAVE-05 Web Locks blocks a second writer until the first closes | FAIL · 57.2 | PASS · 105.2 | PASS · 131.4 |
| inventory.spec.ts | SAVE-05 no Web Locks, stale revision cannot overwrite another client | FAIL · 45.3 | PASS · 50.9 | PASS · 47.9 |
| inventory.spec.ts | UI-01 Pause focus, quantity and committed round trip | PASS · 45.6 | PASS · 47.6 | PASS · 42.3 |
| inventory.spec.ts | UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip | PASS · 61.6 | PASS · 65.0 | PASS · 78.7 |
| inventory.spec.ts | UI-02 menu reads without play and remembers independent motion choices | PASS · 2.1 | PASS · 2.4 | PASS · 2.6 |
| loading.spec.ts | † spawn waits for Lake, restoration and the main frame before enabling the HUD | FAIL · 17.1 | FAIL cũ | FAIL cũ |
| loading.spec.ts | † VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | FAIL · 68.5 | FAIL cũ | FAIL cũ |
| loading.spec.ts | † touch H17 · VA-08C repeated taps, disabled audio and animation off | FAIL · 65.6 | FAIL cũ | FAIL cũ |
| movement.spec.ts | † keyboard · PA-01 stop, jump at dock, reset and interrupt movement | FAIL · 70.2 | FAIL cũ | FAIL cũ |
| scene.spec.ts | 1366x768 · renders WebGL2 without overflow | FAIL · 66.0 | FAIL · 21.5 | PASS · 100.4 |
| scene.spec.ts | 667x375 · renders WebGL2 without overflow | FAIL · 74.2 | PASS · 55.1 | PASS · 62.1 |
| scene.spec.ts | missing WebGL2 gives an actionable fallback | PASS · 0.8 | PASS · 1.2 | PASS · 0.9 |
| scene.spec.ts | invalid local settings are preserved with session-only fallback | FAIL · 60.7 | PASS · 48.5 | PASS · 55.7 |
| surroundings.spec.ts | VA-02 W01 vertical clearance under hanging flowers and over grass | PASS · 0.5 | PASS cũ | PASS cũ |
| weather.spec.ts | 08B W10 denied falls back without transmitting a local position | PASS · 62.3 | PASS cũ | PASS cũ |
