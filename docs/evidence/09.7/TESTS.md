# VA-07 · D108 · dalat097

[Ảnh và chi phí](README.md) · [Hành trình](journey.json) · [Công cụ chụp](replay.mjs)

**A** · Nhánh phase-09.7-lighting, main sạch `32a36af`, base toàn 09 `aca5bf1`, quyết định D113. Cloud Linux, Node 24.22.3, npm 11.19.1, Chromium 156.0.8078.79, Playwright 1.66.0, ANGLE SwiftShader. Probe trong sandbox chưa nhận diện được GPU. Plan ngoài sandbox T2 Extended, P2 porch hoãn, 103 ID, tối đa 23 mới, không tái dùng browser, 84 phần cứng có giao mẫu. PB-05A 1.401 s cho 76 ID, D107 873 s cho 23.

**B–C** · T1/P0, một worker. Ở test mới, run-YIyelT trượt vì so hex sau chuyển đổi sRGB hai lần. run-FQcEop so trực tiếp ba kênh, trượt vì chỉ cấp mẫu cho Atmosphere mà bỏ Surroundings.tick. run-94W9oA cấp mẫu qua adapter thật, 3/3 qua. Giữ cả hai FAIL, dùng lý do riêng, không đổi ngưỡng. run-AMWp6t dừng trước khi chạy ENV-06 vì liên kết tới tệp này khi còn đang viết.

[ENV-06](env06.json) · run-FZWa03 exit 1 sau 77,52 s, hết 60 s tại [gợi ý Thắp](../../../tests/browser/surroundings.spec.ts#L108) sau aim, chưa bấm E. Giữ FAIL kể cả khi D phân bổ ID đó sang máy thật. Unit kiểm 14 s chuyển trạng thái ở từng tick, trục sun, màu, mưa và override. Âm thanh có unit, chưa kiểm nghe thực tế khi qua mái.

### Tái hiện phần chẩn đoán

Chạy từ gốc trên từng checkout tương ứng, dùng cùng công cụ chụp và cache browser. Trang test riêng dùng snapshot 08 cố định, thay nguồn mẫu giả lập, giữ input và va chạm, đặt đồng hồ theo tick, bỏ vẽ các bước trung gian. V4 đặt lực 20 m giữa hai bước rời rạc như 09.4. V6 đặt công tắc và lò trước khi đi. Ép vẽ bóng trong chuyển góc, vẽ hai khung cuối để lấy gương đúng hướng và một khung đứng yên. Loại ảnh thử bỏ qua làm mới gương. Không dùng số liệu này làm benchmark.

```sh
npm run build
node docs/evidence/09.7/replay.mjs base dusk,dawn,home,low,high
# Trên source mới sau build
node docs/evidence/09.7/replay.mjs after dusk,dawn,night,home,day,low,high,touch
node docs/evidence/09.7/replay.mjs travel route
```

[Tuyến riêng](journey.json) · E bật rồi tắt. Đổi mẫu 12:00 → 21:00 mưa. Sau 7 giây đèn bến và đường mỗi đèn 4,348, hiên và đèn nhà gần 0. Sau 14 giây vẫn Off. Gửi autoLight qua input, hiên lên 7, đèn nhà 24. E mở nhà, vào z 4,019 rồi ra, qua cửa kho phải đến z 4,107 rồi quay ra z −0,309. Xem ảnh từng điểm ở test-results/lighting/travel. Không lỗi console trong mẫu. Đó là chẩn đoán, không cấp PASS cho H01/H04, W06/W08 hoặc ENV-06. Không xác nhận kiểm tay đủ mọi góc, hỗ trợ thiết bị thật hoặc chất lượng toàn bộ chuỗi chuyển động.

### Lệnh D108

```sh
npm run test:plan -- --session dalat097 --workers 1 --task sub-phase --scope scene,environment,world --base 32a36af --perf P2 --route porch --conditions iris097
npm run test:targeted -- --session dalat097 --workers 1 --suite tests/unit/graphics.test.ts --name VA-07
npm run test:targeted -- --session dalat097 --workers 1 --suite tests/browser/surroundings.spec.ts --name ENV-06
# Lặp plan A trên toàn diff trước D
npm run test:changed -- --session dalat097 --workers 1 --task sub-phase --scope scene,environment,world --base 32a36af --perf P2 --route porch --conditions iris097
npm run test:report -- --session dalat097
npm run test:plan -- --mode delta --session dalat097 --workers 1
npm run test:delta -- --session dalat097 --workers 1
```

### D · T2 Extended / P2 porch

Plan 106 ID, 23 mới tối đa, 0 browser dùng lại, 87 phần cứng gồm mẫu giao nhau. PB-05A dự báo 1.458 s cho 79 ID, D107 873 s cho 23 ID. [run-1cd87P](results.json) exit 1, 818,90 s. Static, 78 strategy, typecheck, lint và 401 unit qua, dùng lại build từ run-FZWa03. Chromium chạy 22 ID, bỏ một mẫu đi bộ sau [đối chứng](control.json). Không T3, full E2E hay benchmark phần mềm.

| Trạng thái | ID | Kết quả |
|---|---:|---|
| PASS | 8 | Bảo toàn farm hỏng, FISH-05, SAVE-01 gửi đồ rồi giữ cá, WebGL2 667×375, fallback WebGL2 và settings, VA-02 W01 shader, W10 từ chối vị trí. |
| FAIL | 14 | Hai walk, HUD, mười timeout click và một timeout WebGL2 1366×768. |
| BLOCKED_ENVIRONMENT | 42 | Điều kiện đi bộ chung trên SwiftShader. |
| DEFERRED_HARDWARE | 42 | Ca thời gian thực và phụ thuộc máy. P2 cũng chưa chạy. |

So ID với [09.6A](../09.6A/results.json), 14 FAIL đều từng FAIL, bốn FAIL cũ qua ở bản này, ba PASS trùng, một PASS mới trong mẫu. Không suy ra cùng nguyên nhân hoặc xóa FAIL lịch sử.

- PB-02 và P08 timeout tại [walk](../../../tests/browser/support.ts#L104) 12 s, trước thu hoạch hoặc ném cần. Đối chứng có HUD, cùng renderer, không lỗi console, sáu mẫu sau W tới tick 30, đi khoảng 1,015 m. Chỉ áp dụng chặn cho những ca đi bộ chưa thử. Ca loading hết thời gian chờ footer, WebGL2 desktop hết 60 s, chưa tách được chi phí tải hoặc submit.
- [Inventory](../../../tests/browser/inventory.spec.ts) timeout click 15 s. Dòng 81, 113 và 266 mở túi. Dòng 90 hai fixture, 150 và 314 mở khôi phục. Dòng 338 và helper dòng 24 trên hai ca SAVE-05 bấm tạm dừng. Ca aborted v5 đã đi qua kiểm schema lưu và số cá sau reload trước khi dừng ở túi. Không ghi nhận sai thưởng hay mất dữ liệu từ các assertion đã chạy. Phần chưa tới cần kiểm gấp, không quy tất cả cho GPU.

### E · Máy thật

[Queue 09.7](hardware.json) 98 ID, 20 ưu tiên, gồm 14 FAIL và 84 ca bị chặn hoặc hoãn. `--list` 3,70 s exit 0, chỉ kiểm danh sách. Chép sang test-results/hardware-dalat097.json ở checkout Windows cùng nguồn. Trước hết đối chứng P2 trên main sạch `32a36af`, sau đó queue trên `e254f04` hoặc cùng hash nguồn. Giữ cùng máy, driver, nguồn, Chromium Iris Xe, Medium 1366×768 DPR 1, ba lượt 60 s mỗi bản.

```powershell
npm run test:plan -- --baseline --perf P2 --route porch --conditions iris097 --workers 1 --session iris097base
npm run test:changed -- --baseline --perf P2 --route porch --conditions iris097 --workers 1 --session iris097base
npm run test:hardware -- --queue test-results/hardware-dalat097.json --workers 1
```

Ưu tiên dữ liệu và luồng điều khiển, đo thời gian vào cảnh, quay lại, lần đầu và lặp. So trên Low, Medium, High theo tác động. Kiểm tay cả bốn buổi, mưa dưới mái nhà, kho, chuồng, kính, âm thanh, lửa, Auto và từng override, bóng chân và rò sáng khi đi, trồng, chăm và câu. Giữ Iris Xe, Chrome/Edge, Android/iOS thật, stress, soak và duyệt hình UNVERIFIED theo từng nghĩa vụ đến khi đủ bằng chứng. Không gộp queue cũ.

**Đối chiếu cuối** · run-ESHTJJ T0/P0 1,27 s, static đạt, exit 2 do checkpoint D còn mở. Báo cáo tới mốc này 7 lượt, 911.143 ms, một lượt diện rộng, 23 lượt ID trình duyệt gồm ENV-06 targeted, dùng lại một build, không benchmark. Chromium chặn file trực tiếp. Xem review.html qua máy chủ HTTP cục bộ, 8/8 ảnh giải mã đúng, cả ba thanh trượt đổi tới 67% và không tràn ngang ở chiều rộng 1366 và 390 px. Không thay đổi kết quả runtime.
