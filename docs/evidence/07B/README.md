# 07B · Persistence & Data Migration · 17/12/2026

**PARTIAL** · D79 mở đến 07B. Nhánh main sạch trước sửa tại `0fd32ddce85f5dbd3682a9061639645b919f014b`, sau 07A `c147ce5`. Base toàn 07 vẫn là `6d02ffd`. [Hợp đồng v6](../../TECHNICAL.md) và [quyết định D81](../../DECISIONS.md). Chưa mở 07C.

## Phạm vi

- Kiểm [v1–v5 và v6](../../../tests/unit/migration.test.ts), [sổ cá](../../../tests/unit/fishing.test.ts), [túi và kho](../../../tests/unit/inventory.test.ts) và [IndexedDB trên dist](../../../tests/browser/inventory.spec.ts). Mỗi ca độc lập. [Mẫu v5](../../../tests/worldV5.ts) xuất bằng exportWorld của HEAD trước sửa, dữ liệu tổng hợp. Không dùng hồ sơ người chơi hay save Fishing Retreat.
- Mẫu có 71 xu, farmClock 480, activeSeconds 240, 17 trứng trong kho. Chép 5 lần bắt, 3 lần giữ, 1 đã bán, 1 trong túi, 1 trong kho, ID 5 đang chờ, kỷ lục 60 cm và 4 kg. Decode nhiều lần không tăng revision 13, không tạo món hay mở khóa cũ. Cả bốn loài qua chuyển đi/về, mô phỏng tiêu thụ, bán cá, ghi lần bắt kế và vòng JSON. Từ chối sai tổng dù tổng chung các loài không đổi.
- SAVE-01/02, C11–14, S01/02/05/07. Ép abort transaction khi Giữ, current v5 và previous không đổi. Reload, nhấn đúp Giữ, túi có 2 chép, kho có 1, kept 4 và sold 1, không còn pending. Thử chờ ghi, quota giả lập khi đã có consumed và mở phiên mới trước/sau xác nhận. Khi mất current, phục hồi riêng từ previous hoặc beforeReplace, revision tăng, Thả giữ nguyên sổ. Từ chối quyền mở IndexedDB không cho tạo mới.
- SAVE-03/04/05, S03/04/06/08. Thử hủy và xác nhận reset, settings, xuất v6, sai game, kích thước, schema tương lai, tồn sai, nhập v5, checkpoint, khóa thẻ và xung đột revision khi không có Web Locks. Không suy ra khả năng chịu cưỡng bức đóng ngoài các ca mô phỏng.
- FISH-01–05, C01–14 và LIFE-01/02. G01–06 qua luật cast, lực và thời hạn, Assist và các tổ hợp thời tiết/ánh sáng thử nghiệm, giữ/thả đúng ID, đổi dụng cụ, ngắt và tải lại, hoàn thành bằng chuột và cảm ứng giả lập. Giữ hồi quy farm clock, luống đầy, đàn và H01–08.
- LIFE-03/04/06, H09–16 mới kiểm cấu trúc. [Ảnh túi](stock-v6.png) sau khi chọn cá nướng từ fixture, mở lại sau reload vẫn ×1. Không có clip hành động mới vì chưa triển khai nấu hay đặt đồ. Kiểm 4 ID món, 12 vị trí, góc, trùng, trường lạ và dữ liệu nháp. Chưa nghiệm thu gameplay, mốc unlock, giá bán, lối đi, Creative hay giao diện sổ tổng.

## Quy trình A–E

Dùng npm.cmd trên PowerShell để giữ nguyên cờ sau `--`. Lần gọi npm qua wrapper làm mất cờ ở plan đầu, chưa chạy test. Mã phiên `farm07b-1217`. Plan, list và lượt chẩn đoán không tính PASS nghiệm thu.

```powershell
npm.cmd run test:plan -- --session farm07b-1217 --task sub-phase --base 0fd32dd --scope save,inventory,fishing,farm,session
npm.cmd run test:plan -- --session farm07b-1217 --baseline --perf P1 --route porch --conditions farm07b-local
npm.cmd run test:changed -- --session farm07b-1217 --baseline --perf P1 --route porch --conditions farm07b-local --reason "Paused inventory has no continuous draws; measure autosave on porch"
npm.cmd run test:dev -- --session farm07b-1217
npm.cmd run test:targeted -- --session farm07b-1217 --suite tests/unit/migration.test.ts --name "07B"
npm.cmd run test:strategy
npm.cmd run test:targeted -- --session farm07b-1217 --suite tests/browser/inventory.spec.ts --name "07B" --list
npm.cmd run test:targeted -- --session farm07b-1217 --suite tests/browser/inventory.spec.ts --name "07B"
npm.cmd run test:targeted -- --session farm07b-1217 --suite tests/browser/inventory.spec.ts --name "SAVE-02"
npm.cmd run test:plan -- --session farm07b-1217 --task sub-phase --base 0fd32dd --scope save,inventory,fishing,farm,session --perf P1 --route porch --conditions farm07b-local
npm.cmd run test:final -- --session farm07b-1217 --task sub-phase --base 0fd32dd --scope save,inventory,fishing,farm,session --perf P1 --route porch --conditions farm07b-local --list
npm.cmd run test:changed -- --session farm07b-1217 --task sub-phase --base 0fd32dd --scope save,inventory,fishing,farm,session --perf P1 --route porch --conditions farm07b-local
npm.cmd run test:plan -- --mode delta --session farm07b-1217
npm.cmd run test:delta -- --session farm07b-1217 --reason "07B documentation and evidence only"
npm.cmd run test:report -- --session farm07b-1217
```

- A · P0 ban đầu. Sau khi xác định cần sửa phân loại icon khi nhập món, lấy baseline P1 trước sửa UI trên HEAD không có diff. Lượt inventory cùng cờ với porch trừ route, 42,46 s, lỗi Incomplete frame or GPU data, không có mẫu. Panel pause dùng frameloop demand. Lấy mốc porch có autosave trong 40,58 s, dùng lại build của run-678VxY, giữ điều kiện farm07b-local. Không coi chi phí hiên là chi phí panel.
- B/C · test:dev trượt kiểu v5 bị suy thành never, sửa kiểu đầu vào, typecheck và lint qua. Selector đầu 38/39, bổ sung hành trình câu khi thay validFarm, sau đó 39/39. Unit 11/11 rồi 12/12 khi thêm ghi chậm và quota. Chromium 5/5, kiểm thêm SAVE-02 4/4 sau sửa phạm vi bắt lỗi ghi checkpoint. Xem [lịch sử CLI](session.json). Hai lần chạy selector riêng ngoài lifecycle, lần cuối chạy lại trong D. Không dùng cache chẩn đoán cho kết quả suite đầy đủ.
- D · Ước lượng T2 Extended 15–30 phút, PB05A khớp 65 ca, 1.414 giây tuần tự, P1 1–3 phút. Không đặt mục tiêu thời gian làm gate.
- [D · Kết quả từng ca](checks.json) một lượt test:changed, 1.119,45 s. 39/39 selector, typecheck, lint, 319/319 unit chạy mới trong 19 tệp, Chromium 70/70 chức năng với 2 worker và 7/7 độc quyền chạy tuần tự. Không dùng lại ca unit/browser. Dùng lại dist Lake-CjXh8Kf9 của run-efbVjJ, vẫn có cảnh báo chunk trên 500 kB. SAVE-01–05 và FISH-01–05 PASS tự động. Tính đến D, 1.300,89 s CLI, 86 lượt Chromium, 342 lượt unit gồm kiểm cục bộ, hai lượt trượt A/B như trên. Không cộng thời gian thủ công, plan/list hay suy ra mức tiết kiệm.
- E · Chỉ cập nhật hồ sơ, dùng delta T0/P0 theo snapshot run-Lrajnr. Kiểm 936 liên kết nội bộ trong 12 tệp Markdown có thay đổi, không thấy đích bị thiếu. Giữ nguyên gate, chưa có playtest máy đích, stress hoặc soak. [H07B-01](../../KNOWN_ISSUES.md) còn mở cùng các issue cũ.

## Đối chiếu P1 tại hiên

Windows, Chromium headless 160.0.8195.19, ANGLE Intel Iris Xe D3D11, 1366×768, DPR 1. Farm mới, hiên, quay nhìn và autosave, chờ 3 s rồi đo 30 s. Cùng điều kiện farm07b-local. Không xác nhận nhiệt, nguồn, Hz màn hình hay preset trên máy đích.

| Mẫu | FPS TB / trung vị | p95 / p99 / đỉnh (ms) | Khung >50 / >100 ms | Draw trung vị / đỉnh |
|---|---:|---:|---:|---:|
| [Trước · Lake-BArGf-QB](before.json) | 59,70 / 59,88 | 16,8 / 16,8 / 50,0 | 0 / 0 | 48 / 96 |
| [Sau · Lake-CjXh8Kf9](after.json) | 59,97 / 59,88 | 16,7 / 16,8 / 33,3 | 0 / 0 | 48 / 96 |

Runner giữ **review-open** vì khóa baseline có [support.ts](../../../tests/browser/support.ts). Chỉ thay kiểu Fixture từ Omit sang Pick để mô tả v1. So transpileModule ESNext của helper tại HEAD và bản cuối được cùng SHA-256 `81112c4f53731f6a9528259d0cd2b3945dc9f425d03d7d5f90d5e54bd4f815b8`. Chạy riêng validateSamples trên từng mẫu rồi assess của [bộ đo](../../../scripts/test-performance.mjs) không có cờ hoặc cảnh báo. Đây là đối chiếu thủ công, không đổi khóa hay trạng thái runner. Không có phép đo P1 hợp lệ khi túi đang mở. Dừng trước 07C.
