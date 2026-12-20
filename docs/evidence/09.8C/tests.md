# VA-08C · Nhật ký D108

[Review](review.html) · [Chi phí](performance.md) · [Snapshot](snapshots.json) · [11 FAIL của D123](../09.8B/refinement/failures.json)

## Điều kiện và chẩn đoán

- Mã wake098c, base 1256eb4, Chromium 156.0.8078.79 Linux SwiftShader, một worker. Không có máy thật trong môi trường này. A xác định T2 Extended và P2 cabin. D bổ sung 2 ca startup VA-08C, kiểm camera, world, chuyển động, tay, input, phiên, UI và âm thanh.
- C · run-pLwNA7, T1/P0, 131/131 qua trong 6,37 s trên 1b55f3e, nhóm fixtures, farm-session, camera và hands. Ca PlayRequest bổ sung sau đó nằm trong D. Chẩn đoán không cấp receipt nghiệm thu.
- C · run-167fvU exit 1. Ca desktop chờ nút sau restore hết 60 s, mobile đọc chiều cao từ boundingBox null. Cả hai ảnh lỗi đã có HUD. Sửa cách đọc tại thời điểm gắn nút, giữ 48 px và kiểm click thật. run-uSRpbb exit 1. Desktop qua context loss, hồi phục, P07, pagehide/pageshow persisted giả lập, một completion. Touch qua ba lần chạm, đúng nút, tay trống, mở pause và chọn OFF khi thiếu AudioContext. Cả hai hết 60 s khi chờ footer sau reload. Giữ hai FAIL, bổ sung log mốc document/load/H17/footer để phân biệt chờ writer với chờ render.
- D · run-RAwOw5 dừng sau 2,30 s khi kiểm liên kết performance.md tới báo cáo này. Đã bổ sung tệp còn thiếu. Chưa chạy ca nào, không có checkpoint để resume. Lập lại plan toàn diff, giữ thời hạn và ngưỡng.

## Tái lập

```sh
npm run test:plan -- --session wake098c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c
npm run test:changed -- --session wake098c --workers 1 --task sub-phase --base 1256eb4 --scope scene,world,hands,movement,camera,input,session,ui,audio --perf P2 --route cabin --conditions wake098c
```

Lượt RAwOw5 thêm `--reason "Track both navigation timelines under D108 to distinguish a blocked writer from a second render exceeding the existing deadline. Compare P07 walk and click failures by D123 ID."`. Lượt Wy7wB0 thêm tiền tố `Added missing tests.md after static link failure, no checkpoint yet. ` vào lý do trên.

Trên Cloud dùng subreaper theo hướng dẫn repo. Trước khi lặp kiểm checkpoint, nhật ký và lý do. Giữ nguyên FAIL gốc và bằng chứng từng lượt.

## D · Kết quả toàn diff

- run-Wy7wB0 exit 1 sau 29,93 s, trước browser. 81 kiểm thử công cụ, typecheck và lint đạt. 499/500 unit qua. VA-00A báo dải phản chiếu Low sai do áp dụng lớp xa cho cả phía sau cabin. Thu hẹp vùng theo đệm, giữ hysteresis khoảng cách độc lập. C · run-m3mM10 T1/P0 kiểm 49/49 graphics, gồm assertion cũ giữ nguyên và ba ca mới.
- D delta · run-yGbrAi, source 7e9d76d, 1.005,03 s, exit 1, T2 Extended/P2 cabin. Dự toán D107 873 s cho 23 ca khớp, PB05A 1.458 s cho 79 ca khớp. 108 browser bắt buộc, 25 được chọn chạy tại Cloud, 0 tái dùng, 89 cần phần cứng theo plan, có giao với probe. 81 kiểm thử công cụ, typecheck, lint, build, 503/503 unit thuộc 25 file đạt. Vite báo JS lớn hơn 500 kB.
- Chromium · 11 PASS, 0 CACHED_PASS, 14 FAIL, 0 BLOCKED_ENVIRONMENT, 83 DEFERRED_HARDWARE, 0 UNVERIFIED. Xem [trạng thái đủ từng ID](results.json), [log chẩn đoán](diagnostics.json) và [đối chiếu chi tiết](failures.json). Không cấp PASS cho những dòng chưa chạy, các bước riêng đã qua trong một ca FAIL hoặc kết quả giả lập thay cho thiết bị.
- D123 có 11 FAIL. Trên runtime này 3 ID trong số đó PASS, 8 FAIL. Có 6 FAIL ngoài 11 ID cũ. Tên thao tác trong bảng ghi nơi dừng, không kết luận nguyên nhân gốc. Hậu tố 8 ký tự ánh xạ tới ID đầy đủ trong tệp JSON. Không chuyển lỗi timeout thành BLOCKED_ENVIRONMENT.

| ID · nhóm | D123 | Bản C | Bước quan sát được |
|---|---|---|---|
| 4a24b4a2 · contact | walk 12 s | FAIL | PB-02 hết 60 s tại click P07, trước thao tác thu hoạch |
| 5225c5d6 · fishing | walk 12 s | FAIL | P08 hết 60 s lúc keyboard.up trong walk, chưa thử giữ chuột |
| 8d4240f9 · inventory | click 15 s · Mở túi đồ | FAIL | click 15 s · Mở túi đồ |
| ef27f9ab · inventory | click 15 s · Lưu & khôi phục | PASS | Xem kết quả riêng của build |
| 30242b88 · inventory | click 15 s · Lưu & khôi phục | PASS | Xem kết quả riêng của build |
| e38b97a1 · inventory | click 15 s · Mở túi đồ | FAIL | click 15 s · Mở túi đồ |
| 6cad1762 · inventory | click 15 s · Lưu & khôi phục | PASS | Xem kết quả riêng của build |
| 028f8270 · inventory | click 15 s · Lưu & khôi phục | FAIL | click 15 s · Mở túi đồ |
| e4d5598b · inventory | click 15 s · Tạm dừng | FAIL | click 15 s · Tạm dừng |
| fa1dcbf1 · inventory | click 15 s · Tạm dừng | FAIL | click 15 s · Tạm dừng |
| 547f97dd · inventory | click 15 s · Tạm dừng | FAIL | click 15 s · Tạm dừng |
| cf2aa066 · inventory | Ngoài 11 ID | FAIL | LIFE-02 hết 15 s chờ Mở túi đồ sau reload, chưa kiểm số hạt sau tải lại |
| 22c4a2a1 · loading | Ngoài 11 ID | FAIL | Đợi Bỏ qua 10 s sau khi nhả chunk Lake. Ảnh lỗi vẫn ở màn tải |
| 7bfb1f10 · loading | Ngoài 11 ID | FAIL | 60 s, chờ HUD lần reload cuối. Qua context, Skip, P07 và sự kiện persisted |
| 621886ff · loading | Ngoài 11 ID | FAIL | 60 s, tap Thức giấc bật. Đã qua ba lần chạm, nhận click, tay trống và mở pause |
| 2586fbf4 · movement | Ngoài 11 ID | FAIL | PA-01 hết 60 s khi đợi ma trận về hiên sau P07, trước bước nhảy |
| f11698a6 · scene | Ngoài 11 ID | FAIL | 1366 × 768, hết 60 s khi kiểm khung. Ảnh cuối có HUD, chưa đủ kết luận về overflow |

Các ca Chromium đạt trên build này

- 74b25d7e · farm desktop / rejects corrupt farm data without overwriting the old snapshot
- db5f5ad7 · FISH-05 full bag retains the pending reward until explicit release
- ef27f9ab · 07B SAVE-02 recover missing current from v5 previous
- 30242b88 · 07B SAVE-02 recover missing current from v5 beforeReplace
- 6cad1762 · 07B SAVE-02 denied IndexedDB never starts a writable replacement
- 9d840ef1 · SAVE-01 deposit while pending, reload and keep one fish
- ad79789c · 667x375 / renders WebGL2 without overflow
- eb299a76 · missing WebGL2 gives an actionable fallback
- d97c543a · invalid local settings are preserved with session-only fallback
- ca3d4b08 · VA-02 W01 vertical clearance under hanging flowers and over grass
- aa2a86e6 · 08B W10 denied falls back without transmitting a local position

Trong trace desktop, callback của trang thứ hai tới khoảng 62,6 s từ lúc bắt đầu ca, đã vượt hạn 60 s. Mốc farm:loaded của trang đó tại 1.417 ms, chưa có footer trong log. Trên touch, trang đầu báo farm:loaded ở 199 ms, H17:start ở 9.173 ms và footer ở 17.568 ms. Ca chẩn đoán trước đi tới reload, lượt D chỉ đến thao tác đổi cài đặt. Đường OFF có kiểm riêng bằng [load và replay](performance.md). Không đủ dữ liệu để loại trừ chậm tải, kẹt UI hoặc regression thiết bị. Lần đối chứng sau cần giữ log focus, writer, revision, thời gian frame, target pointer và HUD trên máy thật.

<a id="hardware"></a>

## Phase 11 · Bàn giao riêng

[Hàng đợi có checksum](hardware.json) gồm 97 ID với 20 ưu tiên. Giữ riêng [queue trước sửa VA-00A](hardware-Wy7wB0.json) để truy vết, không gộp hay nhận PASS thay nhau. Xem [D117](../../../phases/11-qa.md#va08), [D120](../../../phases/11-qa.md#va08a), [D122 và D123](../../../phases/11-qa.md#va08b). Các tệp nguồn lịch sử không đổi.

Trên Windows ở checkout khớp, ưu tiên Chromium GPU Iris Xe, chạy baseline riêng cho 1256eb4 trước. Giữ môi trường và worker. Sau đó chọn checkout có đúng mã runtime 7e9d76d và hồ sơ bàn giao. Nếu dùng checkout theo SHA runtime, lấy queue từ ZIP bàn giao bên ngoài checkout trước khi chạy. Không sửa checksum.

```powershell
npm run test:plan -- --session wake098cbase --workers 1 --baseline --perf P2 --route cabin --conditions wake098c
npm run test:changed -- --session wake098cbase --workers 1 --baseline --perf P2 --route cabin --conditions wake098c
# Bản sau, sau khi đã đổi checkout và lấy tệp hàng đợi
Copy-Item docs/evidence/09.8C/hardware.json test-results/hardware-wake098c.json
npm run test:hardware -- --queue test-results/hardware-wake098c.json --workers 1
```

Kiểm startup lạnh và ấm, handoff 30/60/120 Hz, quét Low/Medium tại góc giường, P2 cabin, 10–100 lượt H06 và hồi phục sau mất context. Kiểm riêng Android/iOS thật, tap, xoay màn, bfcache, blur khi chạm vải, mute, quyền âm, khóa hai tab, save lỗi và túi đầy. Thực hiện trên dữ liệu thử có backup. Nếu gặp ghi đè, nhân thưởng hay mất dữ liệu phải chặn phần bị ảnh hưởng.

## Nhật ký lệnh bổ sung

```sh
npm run test:targeted -- --session wake098c --workers 1 --suite tests/unit/fixtures.test.ts --suite tests/unit/farm-session.test.ts --suite tests/unit/camera.test.ts --suite tests/unit/hands.test.ts
npm run test:targeted -- --session wake098c --workers 1 --suite tests/browser/loading.spec.ts --name "VA-08C" --diagnostic
npm run test:targeted -- --session wake098c --workers 1 --suite tests/browser/loading.spec.ts --name "VA-08C" --diagnostic --reason "Capture the transient button at insertion to avoid stale CDP handles, require actual tap and recovery event"
npm run test:targeted -- --session wake098c --workers 1 --suite tests/unit/graphics.test.ts --reason "Constrain Low mirror occlusion to mattress and side aisles, preserve original transition band"
npm run test:plan -- --mode delta --session wake098c --workers 1
npm run test:delta -- --session wake098c --workers 1 --reason "Fix Wy7wB0 Low occlusion outside bed aisles. Test original VA-00A band and per-level masks. Run remaining D obligations with both-navigation event traces."
npm run test:report -- --session wake098c
```


## Kiểm trang duyệt

Chromium chặn file:// theo cấu hình máy. Đã phục vụ riêng thư mục evidence qua loopback, kiểm ở 390 × 844 touch giả lập và 1366 × 768. Cả hai tải đủ bảy WebP, đường dẫn tồn tại, các nút cao từ 52 px, không tràn ngang, chọn lần lượt cả bảy MP4 và kiểm thời gian phát tiến lên. Kiểm riêng trang duyệt, không thay thế ca scene 1366 × 768 trong D.
