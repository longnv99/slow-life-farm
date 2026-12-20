# VA-07 · Tinh chỉnh 09.7A · D108

[So ảnh](review.html) · [Chi phí](README.md) · [Kết quả 09.7](../09.7/TESTS.md) · [Quyền triển khai D114](../../DECISIONS.md)

## A–C · Cùng một worker

Tại A, HEAD sạch và đầu [PR #7](https://github.com/longnv99/slow-life-farm/pull/7) cùng là `80f0ba0`, main `32a36af`, base toàn 09 `aca5bf1`. Phiên `dalat097a` trên Linux, Chromium 156.0.8078.79, ANGLE SwiftShader, Playwright 1.66. T2 Extended, P2 porch hoãn. Trước sửa, plan 102 ID, tối đa 23 ID Cloud gồm 15 mới và 8 có thể tái dùng, 83 ID máy thật tính cả phần giao. D107 873 s cho 23 ID, PB-05A 1.427 s cho 75 ID. Đây là dự báo. D xét lại theo diff thực.

**C · T1/P0** · `run-Qu2DUd` 4,18 s, 7/7 VA-07 qua, bỏ qua 37 ngoài bộ lọc. Kiểm cả hai mức invalidation, 128 mốc phút quanh từng lần mọc/lặn, 840 bước × 1/60 s cho mỗi mốc, không hiện đồng thời trăng và mặt trời, mưa dày che cả hai, khép vòng và thu hồi tài nguyên. Kiểm selector VA-07, typecheck, lint phần thay đổi và build production. Cảnh báo chunk Vite vẫn còn.

### ENV-06 · FAIL ở cả hai bản

- Giữ [run-FZWa03 của 09.7](../09.7/env06.json). [run-5omu32](env06.json) 09.7A exit 1 sau 78,61 s. Hết 60 s **của cả test** tại [dòng 108](../../../tests/browser/surroundings.spec.ts#L108), trước lần bấm E đầu tiên. Không đổi timeout 10 s của expect, giới hạn ca, input hay HUD.
- [Đối chứng](hud.json) trên build `80f0ba0` dùng [cùng open, trackScene, controls, hook skyState](hud.mjs) nhưng chỉ đo tới gợi ý. Đo thời gian thực, không thay đồng hồ, không phải một lần chạy nghiệm thu. Trong Node, ready sau 10,509 s, kết thúc aim lúc 71,917 s, đọc được locator lúc 81,305 s. Trong trang, từ navigation, pointerdown 25,653 s, bốn bước kéo tới 35,807 / 46,359 / 56,966 / 64,463 s. Observer thấy “EThắp · Đèn hiên” lúc 64,447 s, RAF thứ 33. Mỗi hàng trace gồm nhãn, ms, số RAF đã đếm và lệnh draw đã quan sát.
- Phần lớn thời gian mất trong đoạn chờ đọc ma trận camera và phát chuỗi pointer qua nhiều khung WebGL. HUD đúng đích đã xuất hiện trong đối chứng nhưng muộn hơn ngân sách. Không có bằng chứng sai hit target để sửa gameplay. Trace này không đo trực tiếp thời điểm DOM của hai run FAIL. Cần ENV-06 thời gian thực trên phần cứng, gồm click Auto trên HUD.

### H04, W05–08, W11 · Đối chứng chức năng và hình

[Hành trình](journey.json) gửi E bật/tắt, chuyển mẫu 12:00 → 21:00 mưa trong 14 giây. Manual Off giữ đèn hiên và đèn treo tắt. Ở giây 7, đèn bến và đường đạt 4,35. Sau lệnh `autoLight`, đèn trong nhà 24, hiên 7, hai đèn còn lại 9. Đã xem gợi ý “Thắp” khi tắt và “Tắt” khi Auto. Qua cửa nhà, đi ra, mở kho, tới bàn dụng cụ và trở lại ngoài kho. Dùng tick cố định và chỉ gửi một số khung cho WebGL. Không đo latency, không thay thế thao tác người dùng xuyên suốt.

[Camera phụ](views.json) quan sát lò, chân đồ, vách, cửa và cửa sổ đóng ban đêm, mở ban ngày, nhà kính và chuồng ở hai điều kiện. Vị trí máy ảnh và trạng thái cửa đặt trực tiếp, không dùng làm bằng chứng đi lại. Các ảnh này không có mặt hồ để đối chứng gương. Giữ ảnh lò, bỏ các ảnh trung gian khỏi Git.

### Tái hiện

Giữ một CLI tại một thời điểm. Các script trong thư mục này chạy từ gốc, độc lập khỏi ứng dụng. Để so bản cũ, dùng đúng script này trên từng checkout sau build. Không gọi lại queue cũ.

```sh
npm run test:plan -- --session dalat097a --workers 1 --task sub-phase --scope scene,environment,water --base 80f0ba0 --perf P2 --route porch --conditions iris097a
npm run test:targeted -- --session dalat097a --workers 1 --suite tests/unit/graphics.test.ts --name VA-07
node --test --test-concurrency=1 --test-name-pattern=VA-07 scripts/test-strategy.test.mjs
npm run test:targeted -- --session dalat097a --workers 1 --suite tests/browser/surroundings.spec.ts --name ENV-06
npm run build
# hud.mjs chỉ dùng đối chứng trên 80f0ba0
node docs/evidence/09.7A/hud.mjs
# Trên 89d5dff
node docs/evidence/09.7A/replay.mjs finala dawn,dusk,night,home,day,high,touch
node docs/evidence/09.7A/replay.mjs travel097a route,views
# Mỗi lần một process, đổi polish thành old ở 32a36af, prior ở 80f0ba0
node docs/evidence/09.7A/replay.mjs polish1 low
node docs/evidence/09.7A/replay.mjs polish2 low
node docs/evidence/09.7A/replay.mjs polish3 low
git show 80f0ba0:src/render/lighting.ts > test-results/priorLight.ts
node docs/evidence/09.7A/transitions.mjs
```

## D · T2 Extended / P2 porch

Lập lại plan toàn diff với cùng cờ. 106 ID bắt buộc, tối đa 23 mới, 0 browser tái dùng do thay source, 87 máy thật gồm phần giao. D107 dự báo 873 s cho 23 ID, PB-05A 1.458 s cho 79. [run-OU0Iu9](results.json) thực tế 845,80 s, exit 1. Static, 79 strategy, typecheck, lint và 415 unit trong 22 file đạt. Build dùng lại từ run-5omu32. 22 ID Chromium chạy thật ở D. Không chạy toàn E2E, T3, P2 hay queue cũ. P2 chuyển sang Iris Xe.

| Trạng thái D | Số ID | Phạm vi |
|---|---:|---|
| PASS | 8 | Dữ liệu farm hỏng, FISH-05, SAVE-01 gửi vào kho rồi giữ cá, WebGL2 667×375, fallback WebGL2 và settings, VA-02 W01 shader, W10 từ chối vị trí |
| FAIL | 14 | 2 walk, 1 HUD, 10 click, 1 desktop 1366×768 |
| BLOCKED_ENVIRONMENT | 42 | Có điều kiện đi bộ chung chưa đáp ứng trên Cloud |
| DEFERRED_HARDWARE | 42 | Ca phụ thuộc thiết bị và thời gian thực, gồm ENV-06. Vẫn giữ FAIL của ENV-06 tại C |

So toàn bộ cặp ID và trạng thái với [09.7](../09.7/results.json) khớp 106/106. Không có chuyển đổi PASS → FAIL trong mẫu D. Điều này không xác nhận nguyên nhân của từng timeout hoặc loại trừ regression chưa quan sát được.

- PB-02 và P08 dừng tại [walk](../../../tests/browser/support.ts#L104), timeout 12 s. [Đối chứng D107](control.json) có HUD ở 9,923 s, nhận phím ở 16,041 s, z giảm đến −0,997 m ở tick 30. Khoảng cách giữa các mẫu frame sau keydown khoảng 3,4–3,6 s. Không có lỗi console ở đối chứng. Lượt tải cảnh riêng dừng tại [footer](../../../tests/browser/loading.spec.ts#L46), 10 s.
- [Inventory](../../../tests/browser/inventory.spec.ts) có mười lần click timeout 15 s. Dòng 81, 113 và 266 ở túi đồ, 90 (hai fixture), 150 và 314 ở khôi phục, 338 và helper dòng 24 (hai fixture) ở điều khiển khác. Giữ từng FAIL. WebGL2 1366×768 hết hạn tổng 60 s dù có ảnh trong thư mục test.

## E · Bàn giao

```sh
npm run test:plan -- --session dalat097a --workers 1 --task sub-phase --scope scene,environment,water --base 80f0ba0 --perf P2 --route porch --conditions iris097a
npm run test:changed -- --session dalat097a --workers 1 --task sub-phase --scope scene,environment,water --base 80f0ba0 --perf P2 --route porch --conditions iris097a
npm run test:hardware -- --queue test-results/hardware-dalat097a.json --workers 1 --list
npm run test:report -- --session dalat097a
npm run test:plan -- --mode delta --session dalat097a --workers 1
npm run test:delta -- --session dalat097a --workers 1
```

[Queue 09.7A](hardware.json) · 98 ID, 20 ưu tiên, gồm 14 FAIL và 84 ca bị chặn hoặc hoãn. Kiểm danh sách 3,58 s exit 0. Không thực thi queue trên Cloud. Bảo lưu [queue 09.7](../09.7/hardware.json), [09.6A](../09.6A/hardware.json) và các checkpoint cũ độc lập. Không chuyển PASS giữa build và thiết bị.

### Trên Windows có GPU thật

1. Đối chứng P2 tại checkout sạch `80f0ba0` trên cùng máy, cùng GPU, browser, preset, tuyến và điều kiện. Giữ cache/chứng cứ cho bản mới.
2. Ở `89d5dff` hoặc commit hồ sơ có cùng source và dist, chép file queue đúng bản vào test-results. Với checkout chỉ có code, lấy file từ commit hồ sơ. Không sửa ID, checksum, timeout hoặc ngưỡng.

```powershell
# Baseline 80f0ba0
npm run test:plan -- --baseline --perf P2 --route porch --conditions iris097a --workers 1 --session iris097abase
npm run test:changed -- --baseline --perf P2 --route porch --conditions iris097a --workers 1 --session iris097abase
# Checkout hồ sơ của 09.7A
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/09.7A/hardware.json test-results/hardware-dalat097a.json
npm run test:hardware -- --queue test-results/hardware-dalat097a.json --workers 1
```

Kiểm tay lúc khởi động lần đầu và lặp, active và pause, chuột và touch, đi qua mái/cửa theo cả hai chiều, đèn Off khi mưa rồi Auto, lò bật/tắt, chuồng và kính. Lia quanh đường núi và mặt hồ ở bốn buổi, nhất là lúc mọc/lặn. Kiểm phao, dây, tay, biển, góc tối, bóng trượt chân, shimmering, xuyên sáng và mây che trăng. Đo riêng Low/Medium/High, ưu tiên Iris Xe Medium, kiểm điện thoại thật. So CPU/GPU, compile, shadow, gương, heap phiên dài và sau khi thoát scene. Chưa duyệt mỹ thuật hoặc nghiệm thu phát hành.

**Kết phiên** · `run-4JHA0x` delta T0/P0 1,33 s, static đạt, exit 2 do checkpoint D còn mở. Báo cáo tới mốc này có bốn lượt, 929.927 ms, một lượt rộng, 23 ca browser thực thi gồm ENV-06 targeted và 22 ở D. Không có mẫu benchmark. Build dùng lại một lần. Không cộng 7 unit C vào 415 unit D để tính độ phủ. Đã mở review.html bằng Chromium headless ở chiều rộng 1366 và 390 px, giải mã đủ 12 ảnh, kiểm năm thanh kéo, nút đổi toàn trang và không tràn ngang. Đường dẫn test-results trong JSON là nguồn ghi tạm của runner, bằng chứng bền vững nằm trong thư mục này.
