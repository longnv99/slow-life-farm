# 07C · Cooking & Food Experience

Ngày 17/12/2026 · **PARTIAL**. [D79, D81 và D82](../../DECISIONS.md). Nhánh main sạch lúc bắt đầu, HEAD và base bước con `df2da330c46cf402480ec23700ffdc90848381d9`. Mốc toàn 07 vẫn là `6d02ffd`. Session `kitchen07c-1217`, Node 22.14.0, npm 11.6.4. Bản production đối chứng `Lake-CjXh8Kf9`, bản 07C `Lake-02_4SFy4`. Cảnh báo Vite chunk lớn vẫn còn.

## Hành trình và bằng chứng

[Unit](../../../tests/unit/cooking.test.ts) dùng Farm, FarmSession, journal, trade và JSON thật với repository thử. [Chromium](../../../tests/browser/cooking.spec.ts) dùng fixture riêng có hai phần rau, trứng và hai loài cá đã giữ, mỗi loài từng bán một con. Dữ liệu dựng qua createFarm và IndexedDB, không dùng save người chơi. Từ hiên mở cửa, đi đến bàn bếp, nhắm bằng camera, thử E và chuột hoặc Tương tác và chạm. Xem [thiết kế kinh tế](../../LIFE_ECONOMY.md) và [hoạt ảnh](../../ANIMATION.md).

| AC, ID | Kỳ vọng và quan sát cục bộ trên production |
|---|---|
| LIFE-05, H09 | [Bảng món](desktop/menu.png) dừng đồng hồ. [Thiếu cà chua](missing.png) khóa nấu salad. [Chọn cá chép](desktop/fish-menu.png) hiển thị tồn đúng loài. [Touch](touch/fish-menu.png), [390×844](menu-390.png) và [667×375](menu-667.png). Kiểm tràn hộp thoại thêm ở 1024×768 và 1920×1080. |
| LIFE-03, H10 | [Trộn](desktop/salad.png), [chiên](desktop/friedEgg.png), [lật cá](desktop/grilledFish.png), [khuấy súp](touch/vegetableSoup.png). Mỗi lượt thêm một phần, lưu ID một lần. Hủy bằng chuột phải hoặc nút Hủy, ngắt bằng pause, reload trước hạn đều giữ nguyên tồn. Khi hủy transaction IndexedDB chứa cá nướng, [báo lỗi](rollback.png), reload giữ nguyên túi, sổ và công thức. |
| LIFE-03/05, H11 | [Nâng salad](touch/salad-served.png), [cá chín](desktop/grilledFish-served.png), [thưởng thức trứng](desktop/taste.png) trừ một. Reload rồi [bán cá nướng](desktop/sale.png) tại quầy, reload lại có 118 xu và không đổi sổ cá. Không có yêu cầu ăn hay phạt. |
| D81 | Bốn loài qua kho rồi về túi, cá cùng loài pending, đã bán, không đủ đồ, xác nhận sát hạn, đổi tool, rời đích, gửi chồng, giữ kết quả chờ ghi, túi đầy còn hoặc hết chỗ sau trừ, lỗi ghi khi nấu và ăn được kiểm riêng bằng unit. |

### A–C · Chẩn đoán

- A xem plan cho sub-phase, sau đó plan và test:changed baseline T0/P2, run-pshL8x trong 351,88 s. Dùng lại build từ run-efbVjJ. Ba mẫu mới `interior` thực tế đo **bên trong nhà kính**. Giữ kết quả hồi quy và bổ sung so tại bàn bếp, không suy chi phí bếp từ nhà kính.
- C chạy test:targeted unit 07C 14/14 trong 3,08 s. B kiểm test:dev qua typecheck và lint trong 16,29 s. Collection 4 ca trình duyệt, một ca độc quyền. C lần đầu run-ebjQoU qua 4/4 trong 171,89 s nhưng ảnh cho thấy chữ chồng và ẩn, lá rau lọt thành bát và xẻng cắt vào cá. Chỉnh CSS, hình học, tư thế tay và chuyển sang thưởng thức, thêm kiểm menu. Chạy lại đúng file 07C, run-ZVaTPU qua 4/4 trong 173,44 s, không dùng lại. Ảnh ở đây từ lượt sau. Kiểm selector riêng 40/40. Các lượt này không thay nghiệm thu D.
- Phép đo súp trên trang mới và lặp lại, 1280×720 DPR 1, 5,1 giây mỗi cửa sổ, một worker, không quay. Trước chỉnh đạt 59,81/59,81 FPS, max 33,4/33,3 ms. Sau chỉnh 59,81/60,00 FPS, p95 16,8/16,8 ms, max 33,3/16,8 ms, trung vị 39 draw, không có khung >100 ms. Đây là phép đo ngắn quanh thao tác, không đại diện cho P2.

- Sau sửa, chạy lại unit 14/14 trong 3,90 s. Quay riêng [desktop](desktop/video.webm) và [touch giả lập](touch/video.webm) bằng cấu hình bên dưới với STAGE=clip, từ gốc repo gọi `node_modules/.bin/playwright.cmd test --config test-results/kitchen07c/playwright.config.ts --reporter=list --output test-results/kitchen07c/videos -g "four dishes"`. 2/2 trong 1,9 phút. Clip không có track âm.

### Cách đo P2 tại bàn bếp

Windows 11 22631, i5-1135G7, Iris Xe 30.0.101.3111, hệ điều hành báo 59 Hz, pin 100% có nguồn ngoài khi kiểm. Chromium 160.0.8195.19, ANGLE D3D11, 1366×768 DPR 1, preset mặc định desktop, cờ GPU của [Playwright](../../../playwright.config.ts), một worker, không quay. Nhiệt độ và tải nền ngoài phiên chưa kiểm soát được. Dùng trình duyệt mới và farm mặc định mỗi lượt. Cùng vị trí, góc nhìn và điều kiện `iris07c`. Đi vào nhà, ngắm bàn, chờ 3 giây rồi dùng [sample](../../../tests/performance/sample.ts). Tách khỏi phép thử nấu vì bản gốc không có thao tác nấu.

Chép [room](room.ts.txt) và [config](config.ts.txt) thành room.ts và playwright.config.ts dưới test-results/kitchen07c. Dựng bản gốc bằng git archive từ df2da33 gồm src, public, index.html, package.json, tsconfig.json và vite.config.ts vào base bên dưới, chạy Vite build bằng dependency của repo. Bản sau dùng dist từ test:targeted ở gốc repo. Với FARM_SAMPLE_MS=60000, FARM_ROUTE=counter, STAGE=before hoặc after, chạy lệnh sau từ thư mục con mới của kitchen07c cho mỗi lần đo.

```text
../../../node_modules/.bin/playwright.cmd test --config ../playwright.config.ts --reporter=list --output ./out
```

[Góc trước](before.png) và [góc sau](after.png), sai khác nhỏ do vị trí dừng khi đi bộ. [Sáu mẫu và đánh giá](counter.json) qua validateSamples và assess, không có cờ cảnh báo. Thời gian thực khoảng 457 s kể cả mở trang và đi vào nhà. Bảng lấy trung vị ba lượt, riêng max khung lấy giá trị lớn nhất và số khung dài lấy tổng.

| Góc bàn bếp | FPS trung bình | FPS trung vị | p95 / p99 ms | Max ms | >50 / >100 ms | Đỉnh draw trung vị |
|---|---:|---:|---:|---:|---:|---:|
| Trước | 59,77 | 59,88 | 16,7 / 16,8 | 50,1 | 4 / 0 | 26 |
| Sau | 59,90 | 59,88 | 16,7 / 16,8 | 66,6 | 1 / 0 | 27 |

Đỉnh draw trung vị tăng 3,85%, cao nhất 28. p95 và p99 giữ nguyên, chưa thấy khựng >100 ms ở góc bếp trong các cửa sổ đã đo. Giữ H07A-02 và H07B-01 vì điều kiện khác.

## Lệnh kiểm tra

```text
npm.cmd run test:plan -- --session kitchen07c-1217 --task sub-phase --base df2da33 --scope world,hands,audio,ui,shell,inventory,fishing,save,session,clock,farm,input --perf P2 --route interior --conditions iris07c
npm.cmd run test:plan -- --session kitchen07c-1217 --baseline --perf P2 --route interior --conditions iris07c
npm.cmd run test:changed -- --session kitchen07c-1217 --baseline --perf P2 --route interior --conditions iris07c
npm.cmd run test:targeted -- --session kitchen07c-1217 --suite tests/unit/cooking.test.ts --name "07C"
npm.cmd run test:dev -- --session kitchen07c-1217
npm.cmd run test:targeted -- --session kitchen07c-1217 --suite tests/browser/cooking.spec.ts --name "07C" --list
npm.cmd run test:targeted -- --session kitchen07c-1217 --suite tests/browser/cooking.spec.ts --name "07C"
npm.cmd run test:strategy
```

### D · Nghiệm thu toàn diff

- Lần 1, [run-5JPmNw](first.txt), exit 1 sau 807,87 s. Qua 40 selector, typecheck, lint, 360 unit / 23 file, dùng build run-ZVaTPU. Chromium 86/87 ca chức năng đạt, chưa chạy 8 ca độc quyền hoặc P2. [Timeout 90 giây](resume-failure.png) ở lần mở lại bếp sau Escape, trước khi thử reload. Không có snapshot hợp lệ.
- Quay lại C. [Probe](resume.ts.txt) với [cấu hình](probe.config.ts.txt), 18,1 s. Từ gốc repo gọi `node_modules/.bin/playwright.cmd test --config test-results/kitchen07c/probe.config.ts --reporter=list --output test-results/kitchen07c/resume-output` trong cùng thư mục thử như phép đo bếp, để STAGE trống. Khi thanh nấu ẩn, game có thể chưa vẽ khung mới để cập nhật đích. [Log](probe.txt) cho thấy một lần E đến khi số draw giữ nguyên 39508, không mở bảng. Cả ba lần chờ vẽ lại đều mở. Giữ guard từ chối đích cũ. Chỉ sửa cooking.spec.ts, yêu cầu dialog đã đóng, khung hình mới, prompt đúng, túi nguyên vẹn rồi gửi E đúng một lần và xác nhận Bếp nhà. Giữ timeout và các assertion cũ. Lệnh test:targeted lọc "missing ingredients" qua 1/1 trong 36,81 s, run-1GJ1pV.
- Lập lại plan và list từ base cũ sau khi plan delta báo thiếu snapshot. Lần 2 chỉ mất hiệu lực các ca thuộc file bếp. [run-9OQFST](final.txt) dùng lại các PASS còn khớp từ lần 1 và build run-ZVaTPU. Giữ nguyên 95 ca Chromium, gồm 8 ca độc quyền, không lấy lượt chẩn đoán thay nghiệm thu.
- Lượt đo nấu súp lần đầu và lặp trong D đều đạt trung bình 60,00 FPS, p95 và max 16,8 ms. Trung vị 39, đỉnh 62 draw. Ghi nhận bộ đếm oscillator từ 2 lên 4. Chưa kiểm độ trễ âm thanh tới tai người chơi.

**PASS tự động** cho LIFE-03/05, H09–11 trong 07C. D lần 2 exit 0, 808,61 s theo lifecycle. T2 Extended/P2, 40 selector, typecheck, lint, 360 unit qua 23 file dùng lại. Chromium 95/95, 11 mới gồm 3 chức năng và 8 độc quyền, 84 dùng lại. Gồm hồi quy SAVE-01–05, FISH-01–05, LIFE-01–02, v1–5, v6 và farm clock. Hai worker chức năng tối đa, một worker khi đo. Log liên kết là trích đoạn.

[P2 nhà kính](interior.json), 3 × 60 s mỗi bản. Một mẫu sau sửa từ E2E độc quyền, hai mẫu bổ sung. FPS trung bình 59,70 → 59,84, trung vị 59,88 cả hai. p95 16,8 → 16,7 ms, p99 16,8 ms và đỉnh draw trung vị 33 cùng giữ nguyên. Khung >50 ms từ 4 xuống 2, không có khung >100 ms. Không có cờ cảnh báo.

```text
npm.cmd run test:plan -- --session kitchen07c-1217 --task sub-phase --base df2da33 --scope cooking,world,hands,audio,ui,shell,inventory,fishing,save,session,clock,farm,input --perf P2 --route interior --conditions iris07c
npm.cmd run test:changed -- --session kitchen07c-1217 --task sub-phase --base df2da33 --scope cooking,world,hands,audio,ui,shell,inventory,fishing,save,session,clock,farm,input --perf P2 --route interior --conditions iris07c --list
npm.cmd run test:changed -- --session kitchen07c-1217 --task sub-phase --base df2da33 --scope cooking,world,hands,audio,ui,shell,inventory,fishing,save,session,clock,farm,input --perf P2 --route interior --conditions iris07c
npm.cmd run test:targeted -- --session kitchen07c-1217 --suite tests/browser/cooking.spec.ts --name "missing ingredients"
npm.cmd run test:plan -- --mode delta --session kitchen07c-1217
npm.cmd run test:plan -- --session kitchen07c-1217 --task sub-phase --base df2da33 --scope cooking,world,hands,audio,ui,shell,inventory,fishing,save,session,clock,farm,input --perf P2 --route interior --conditions iris07c --reason "First D 86 of 87 functional passed, no snapshot. Resume test now verifies a live frame and unchanged inventory. Reuse matching passes and complete cooking, exclusive journeys and P2."
npm.cmd run test:changed -- --session kitchen07c-1217 --task sub-phase --base df2da33 --scope cooking,world,hands,audio,ui,shell,inventory,fishing,save,session,clock,farm,input --perf P2 --route interior --conditions iris07c --reason "First D 86 of 87 functional passed, no snapshot. Resume test now verifies a live frame and unchanged inventory. Reuse matching passes and complete cooking, exclusive journeys and P2." --list
npm.cmd run test:changed -- --session kitchen07c-1217 --task sub-phase --base df2da33 --scope cooking,world,hands,audio,ui,shell,inventory,fishing,save,session,clock,farm,input --perf P2 --route interior --conditions iris07c --reason "First D 86 of 87 functional passed, no snapshot. Resume test now verifies a live frame and unchanged inventory. Reuse matching passes and complete cooking, exclusive journeys and P2."
npm.cmd run test:plan -- --mode delta --session kitchen07c-1217
npm.cmd run test:delta -- --session kitchen07c-1217 --reason "07C documentation and evidence only"
npm.cmd run test:report -- --session kitchen07c-1217
```

Trước delta hồ sơ, test:report ghi 9 lượt trong 2.373,76 s, gồm 2 lượt D, 1 lần trượt, 6 mẫu P2 runner. Tính cả chẩn đoán có 107 lượt ca browser mới, 84 dùng lại, 388 lượt unit qua mới, 23 file dùng lại. Các số này gồm lần lặp. Tách riêng 6 mẫu bàn bếp, probe, clip và kiểm selector thủ công ở trên. Không cộng plan/list vào PASS.

## Giới hạn

Giữ [H07C-01 và mọi issue cũ](../../KNOWN_ISSUES.md). Thiếu playtest bằng thiết bị đích, Chrome Android, Safari iOS, nghe loa/tai nghe, rung và trễ input thực, xác nhận từng ngón tay ở mọi góc và Giảm rung, đóng cưỡng bức khi ghi, stress, soak và duyệt art. Không suy leak từ heap hai đầu. Chưa xác minh tỷ lệ giảm thời gian toàn nhiệm vụ. Dừng trước 07D.
