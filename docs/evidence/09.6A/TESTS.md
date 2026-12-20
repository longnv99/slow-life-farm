# Kiểm thử 09.6A · D108 · dalat096a

[Phân tích 20 lỗi trước](INVESTIGATION.md) · [Hình và phép đo](README.md) · [Kết quả delta](results.json) · [Hàng đợi](hardware.json)

Cùng nhánh PR #6, base tích lũy `a8da2c1` chứa `d74400f`. Chromium 156.0.8078.79, Cloud Linux, SwiftShader. Dùng một worker, giữ cô lập fingerprint Vite SSR theo D108 sửa ở 09.5A. Không thay timeout, mức đạt, fixture của bài nghiệm thu hoặc logic dừng nhóm. Không chạy lại queue cũ, toàn E2E, T3 hay P2 trên GPU phần mềm.

## A–C

```sh
npm run test:plan -- --session dalat096a --workers 1 --task sub-phase --base a8da2c1 --scope animals,hands --perf P2 --route meadow --conditions iris096a
npm run test:targeted -- --session dalat096a --workers 1 --suite tests/unit/bonding.test.ts --name VA-06
```

- A · Plan trên đầu PR dự kiến T2 Standard, P2 meadow, 92 ID gồm tối đa 20 mới, 2 có thể dùng lại và 74 cần phần cứng, có giao nhau giữa mẫu và phần cứng. Ước tính PB-05A cho 71 ID là 1.381 giây, D107 cho 22 ID là 872 giây.
- B · So ảnh trên V3, kiểm lưới, tọa độ chân, tay, thao tác thu và mức máng. Chẩn đoán dùng đồng hồ đặt trước, Chromium cục bộ, canvas và module production. Dữ liệu và giới hạn nằm ở [báo cáo](README.md). Không dùng làm receipt.
- C · T1/P0. run-ufApNa đạt 22/22 VA-06 trong 12,68 giây. Sau chỉnh trán và đường vuốt, run-ItDFSD exit 1 do dùng `--name 'VA-06|PB-05A|VA-03A'` như regex. CLI lọc nguyên văn, 66 skipped, 0 chạy, 10,38 giây. Giữ lỗi chọn ca. Có lý do riêng khi chạy đúng file với `--suite tests/unit/bonding.test.ts` không lọc tên. run-J171nx đạt 66/66 trong 14,51 giây. Thu tiếp phần sát mép ngực vịt, kiểm hẹp với `--name 'VA-06 duck'`, run-WXsdO0 đạt 4/4, 7,78 giây. Lượt C không tự cấp nghiệm thu.

## Phạm vi theo tác động

| AC và ID | Đã kiểm | Cần xác nhận thêm |
|---|---|---|
| VA-06, A02–06, AN-01 | [Bonding](../../../tests/unit/bonding.test.ts) giữ cả tâm và đầu ngón trong pha trụ, bước cuối, chuyển LOD, ngủ và ăn. Bổ sung kiểm mọi đỉnh ở máng cạn và đầy. [Expansion](../../../tests/unit/expansion.test.ts) có đường đi đủ 16. Kiểm trực tiếp feed, water và phản ứng khi đến gần. | Đi tránh nhau ở mép ván, đụng góc, đổi hướng nhanh, mặt nước, phản chiếu và LOD liên tục khi di chuyển. |
| A07–09, AN-04, PB-05A, VA-03A | Chạm đầu con đang đi, ngón và tay đổi theo đầu, Reduced Motion, mốc châm, nhả, đổi slot, hủy, cooldown. [Animals](../../../tests/unit/animals.test.ts) kiểm dọn, ngủ, mái, lối đi. | Touch thật ở biên tầm với, xoay nhanh, lúc chen đàn và dưới mái. Kiểm nghe cue và đối chiếu thời điểm bằng thiết bị. |
| A10–13, AN-02/03/06 | Unit về chu kỳ, ổ qua reload, kho đầy, giao dịch lặp và lỗi commit. Dê, bò, cừu giữ tới tick cuối, ngắt giữa chừng, rời tầm, đổi sản phẩm, thu thành công hoặc quota. Quan sát sản phẩm ghi thật vào IndexedDB ở fixture cục bộ. | Hành trình save/reload và khôi phục đầu cuối, túi đầy, hai tab, mất quyền ghi. Có sai thưởng hay ghi đè thì chặn đường bị ảnh hưởng. |

## D · T2 Standard / P2 meadow

Lặp đúng plan A sau khi gom thay đổi. 92 ID, tối đa 22 Chromium mới, 0 receipt browser hợp lệ cho build đã đổi, dùng lại 10 tệp unit, 74 ID cần xác nhận phần cứng.

```sh
npm run test:changed -- --session dalat096a --workers 1 --task sub-phase --base a8da2c1 --scope animals,hands --perf P2 --route meadow --conditions iris096a
npm run test:plan -- --mode delta --session dalat096a --workers 1
npm run test:delta -- --session dalat096a --workers 1 --reason "Đã bỏ tham số neck chưa dùng gây TS6133 ở run-nKCKA0, typecheck và lint độc lập đạt, kiểm phần còn lại từ checkpoint D chưa chạy Chromium"
```

- `114181e` · run-nKCKA0, 56,69 giây, exit 1. Static và strategy 78/78 đạt. TS6133 do tham số neck không dùng tại animalMotion.ts:263. Chưa chạy browser. Giữ [kết quả gốc](114181e/results.json) với 22 UNVERIFIED, 70 DEFERRED_HARDWARE và [queue riêng](114181e/hardware.json) 92 ID.
- `f6dd1aa` · Bỏ đối số thừa ở khai báo và ba nơi gọi, không đổi tính toán. Typecheck và lint độc lập đạt. Plan delta nhận đúng ba tệp, inputsMatch false, giữ cùng base và phạm vi còn thiếu. Chỉ chạy delta từ checkpoint, không mở lượt final mới.

### Delta run-yBWh7i

Exit 1, 1.327,65 giây toàn lượt. Static, strategy 78/78 gồm bảo toàn fingerprint SSR, typecheck, lint và build Lake-C4uUcUuI.js đạt. Vite cảnh báo chunk lớn. Unit đạt 222/222 ở 7 tệp mới. 10 tệp lấy từ run-Iua9J7 gồm 154 ca, tổng 376 trong phạm vi. Không gộp lượt C.

| Chromium · 92 ID | Số | Ghi nhận |
|---|---:|---|
| PASS | 3 | FISH-05 giữ thưởng pending khi đầy, fallback mất WebGL2, W10 từ chối vị trí. |
| FAIL | 19 | 11 readiness-timeout, 2 walk-timeout, 1 hud-timeout, 5 other-timeout. Xem [vị trí trong từng spec](INVESTIGATION.md). |
| DEFERRED_HARDWARE | 70 | Ngoài mẫu thực thi. P2 meadow cũng chờ Chromium xác minh GPU. |
| BLOCKED_ENVIRONMENT / UNVERIFIED / CACHED_PASS | 0 / 0 / 0 | Chỉ áp dụng kết quả browser của lượt này. Giữ các trạng thái cũ riêng. |

Cả 7 nhóm có progress cho đủ 22 ID. PB-02 và P08 cùng dừng ở walk 12 giây. [Đối chứng D108](control.json) ghi sự kiện HUD ở 27.738,5 ms, errors rỗng, waitForFunction quá 15 giây. Thiếu mẫu sau W, **inconclusive**. Runner tiếp tục PA-01, integrity và independent. Không gắn blocker môi trường thủ công, không thử lại. W10 đạt lần này, 19 ID khác trong 20 FAIL cũ vẫn FAIL. Phạm vi 92 ID khác 106 ID của 09.6, không dùng số hoãn để suy ra đã giải quyết các ID ngoài diff.

### Máy thật và điểm dừng

[Queue 09.6A](hardware.json) chứa 89 ID, 25 ưu tiên, gồm cả 19 FAIL. Dùng Chromium xác minh Iris Xe, cùng điều kiện iris096a, không đổi driver, nguồn điện, preset, độ phân giải hoặc tuyến giữa hai bản. Chỉ khi chưa có baseline khớp, trong checkout Windows sạch tại `a8da2c1` đo P2 meadow 3 × 60 giây.

```sh
npm run test:plan -- --baseline --perf P2 --route meadow --conditions iris096a --workers 1
npm run test:changed -- --baseline --perf P2 --route meadow --conditions iris096a --workers 1
```

Sau đó trong checkout nhánh PR có hồ sơ và mã game `f6dd1aa`, giữ baseline, kiểm danh sách rồi chạy queue với một worker. Dùng tệp nguyên gốc, giữ remaining.json nếu chỉ bù một phần.

```sh
npm run test:hardware -- --queue docs/evidence/09.6A/hardware.json --workers 1 --list
npm run test:hardware -- --queue docs/evidence/09.6A/hardware.json --workers 1
```

Bản trong workspace là `test-results/hardware-dalat096a.json`. Không gộp với queue của [09.5A](../09.5A/hardware.json), [09.6 đầu](../09.6/1db0fec/hardware.json), [09.6 cuối](../09.6/hardware.json) hoặc [lượt trước sửa TypeScript](114181e/hardware.json). Giữ checkpoint đang mở. Xét lại VA-06 khi có kết quả khớp, review của chủ dự án, kiểm tay A02–13 với chuột, Reduced Motion và cảm ứng. Giữ kiểm Android/iOS thật tới Phase 11 hoặc trước phát hành theo D85. Không cấp Release Acceptance.

## E · Hồ sơ

Kiểm [review](review.html), danh sách phần cứng và delta tài liệu bằng session dalat096a. Sau D chỉ có thay đổi hồ sơ. Không dùng delta tài liệu để xóa FAIL hoặc đánh dấu hoàn tất.

`test:hardware --list` khớp 89 ID, exit 0 trong 9,13 giây, không chạy ca. Chromium tải được 9 thẻ ảnh (tái dùng ảnh bò), thanh so ảnh 67% và đủ 7 clip. Kiểm phát 0,5× và trở về 1×, hiển thị ở 1366, 844 và 390 px không tràn ngang. Lệnh đối chiếu cuối phiên dùng cùng một worker.

```sh
npm run test:plan -- --mode delta --session dalat096a --workers 1
npm run test:delta -- --session dalat096a --workers 1 --reason "Chỉ cập nhật bằng chứng và hồ sơ 09.6A, giữ nguyên checkpoint D"
npm run test:report -- --session dalat096a
```
