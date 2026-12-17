# 08A · Environment Clock & Simulation Foundation

17/12/2026 · **PARTIAL** · [D84](../../DECISIONS.md). Main sạch, HEAD và base toàn 08 `a67ba2e`, phiên `env08a-1217`. Production `Lake-Ce-VpGV7`. [Hash, lượt thực thi và kết quả từng ca Chromium](runner.json). Chỉ phần mock của [08](../../../phases/08-environment.md). Giữ 06A, 06B, 07 và 07A–D PARTIAL.

## Đối chiếu

| Phạm vi | Kết quả và bằng chứng |
|---|---|
| ENV-01, S07, FARM-02 | PASS tự động trong phạm vi phiên. [Chromium](../../../tests/browser/environment.spec.ts) dùng world v6 mở rộng, 4×, hai luống xà lách ẩm 40. Pause và ẩn tab giả lập giữ nguyên snapshot sau 2,2 s mỗi lần. Mất mạng vẫn tăng 4 giây farm mỗi giây chơi. Mở lại với đồng hồ máy +24 h và V6 chỉ tính xung mới. [Save cũ](../../../tests/unit/farm-session.test.ts) giữ nguyên khi nạp. Chưa xác minh đóng cưỡng bức giữa lúc ghi. |
| ENV-02, W08/W11 phần dữ liệu | PASS mock. [Unit](../../../tests/unit/environment.test.ts) kiểm trước/đúng mốc pha sáng, qua ngày, chọn mẫu Creative nóng, không nhảy farmClock. Thay mẫu sau step không đổi Water đến tick sau. Không có UI hoặc API mode thật. |
| ENV-03, FARM-03, W06/W07 phần mô phỏng | PASS mock. Cùng mẫu mưa đêm cho đàn, cây và Water ở 1×/2×/4×. Mỗi phút farm ngoài trời +8 ẩm, nhà kính −0,7. [Ảnh ở hiên với dữ liệu V5](chromium-rain.png). Vẫn dùng hình PB-06 và đèn cũ. Chưa nghiệm thu chuyển sáng, gió, sương hay mái dưới thời tiết thật. |
| FISH-01–05, C01–14, SAVE-01–05, LIFE-01–03 | Hồi quy tự động qua trong T2. Với mốc V1, 3 m, roll 0,4 chọn cá chép. V5 trong Waiting giữ loài và thời gian. Bite chốt mưa ban ngày. V6, V5, V1 không đổi lực và mẫu sau đó. G05 cả chuột và chạm, túi đầy, reload, giao dịch, nấu và migration qua. Giữ world v6, IndexedDB v1. |
| ENV-04–07, UX-05 | Chờ 08B–D. ENV-07 UNVERIFIED. Không kết luận từ mock về Live, permission, cache, mixer hoặc chất lượng hình và âm. |

## Thực thi D71, D75 và D80

Lệnh dưới đây dùng npm.cmd trên PowerShell với dấu phân cách `'--'`. Hai lần gọi plan ban đầu dùng dấu phân cách không quote bị npm lấy mất cờ, không chạy test. Đã sửa cú pháp trước khi lấy baseline. Plan và list chỉ dùng kiểm lựa chọn.

```powershell
$common = @('--session','env08a-1217','--perf','P2','--route','garden','--conditions','env08a-local')
$task = @('--task','sub-phase','--base','a67ba2e','--scope','clock,session,farm,animals,fishing,save')
npm.cmd run test:plan '--' @common --baseline
npm.cmd run test:changed '--' @common --baseline
npm.cmd run test:dev '--' --session env08a-1217
npm.cmd run test:targeted '--' --session env08a-1217 --suite tests/unit/environment.test.ts --name 08A
npm.cmd run test:targeted '--' --session env08a-1217 --suite tests/browser/environment.spec.ts --name 08A
npm.cmd run test:plan '--' @common @task
npm.cmd run test:changed '--' @common @task --list
npm.cmd run test:changed '--' @common @task
npm.cmd run test:targeted '--' --session env08a-1217 --suite tests/browser/animals.spec.ts --name 'desktop chicken care'
npm.cmd run test:targeted '--' --session env08a-1217 --suite tests/browser/animals.spec.ts --name 'chicken care'
npm.cmd run test:plan '--' @common @task --workers 1
npm.cmd run test:changed '--' @common @task --workers 1 --reason 'D1 98/99 Chromium, pet target changed from Me to Mo. Verify same hen, bond and missing P2. No successful snapshot.'
npm.cmd run test:report '--' --session env08a-1217
```

- A, B, C. Plan T2 Extended/P2. Baseline T0/P2 `run-wAxxAL` 238,82 s, build từ `run-n99lQ6`. Dev qua. Unit 6/6, sau bổ sung 6/7 vì kỳ vọng sai rô phi. Trong sương bình minh, trọng số rô phi 44,82/115,9825 < 0,4. Sửa kỳ vọng đúng loài và thời gian chờ cá chép, lọc `--name settlement` qua. Giữ nguyên cấu hình câu. Browser list 1, hai lượt kiểm 1/1, lượt sau thêm active mất mạng. Build từ `run-DnjXx3`. Kiểm riêng `npm.cmd run test:strategy` 42/42.
- D1 `run-um4xrD` exit 1 sau 1.797,45 s. Một worker, 42 selector, typecheck, lint, 391 unit qua. 90/90 chức năng và 8/9 độc quyền. [Lần vuốt Mè](first-pet.png) đã gắn bó 5. Lần tiếp nhận “Mơ rúc vào tay bạn” thay vì “Vuốt ve lại”. Chưa đo bản sau. C kiểm desktop riêng 1/1 trên cùng build. [Sửa điều kiện test](../../../tests/browser/animals.spec.ts) xác nhận đang nhắm Mè cả hai lần và kiểm thêm bond [0, 0, 5]. Không nới timeout, không đổi AI. C kiểm lại 2/2.
- D2 `run-3GiVhV` exit 0 sau 475,93 s, review-open. D1 thiếu snapshot nên lập lại plan toàn diff, list 99 ca, giữ một worker. 42/42 selector, typecheck và lint chạy mới. Dùng lại build, baseline và 25 file unit từ D1 (391 ca, gồm 7 ca 08A). Chromium 3 mới, 96 dùng lại từ D1, tổng 99/99, 0 bỏ qua. P2 sau sửa đo mới 3 lượt. Dự báo lịch sử 1.458 s cho 79 ca tuần tự trước cache. Báo cáo đến hết D có 11 lượt thực thi, 2 lần trượt đã nêu, 2.794,198 s bao gồm A–D. Không cộng lặp thành số test duy nhất.
- E. Ngoài runner, Playwright trên Vite preview cùng dist, `/?env=V5`, farm mới 1×. [Chrome 158](chrome.json) 1366×768 [ảnh](chrome.png) và [clip không âm](pause.webm), 16,465 s. [Edge 159](msedge.json) giả lập chạm 844×390 [ảnh](msedge.png), 15,349 s. Chờ 2,9 s, Esc hoặc chạm pause, so revision và hai đồng hồ sau 2,15 s đứng yên. Ngắt mạng, tiếp tục rồi lặp. Cả hai ghi 3 → 6 giây active và farm, revision 2 → 4 qua hai khoảng chơi, không lỗi trang hoặc request HTTP ngoài origin. Không bao gồm tải mới offline. Chưa có playtest và thiết bị đích.

## P2 · Ô 02

`env08a-local` · Windows, Intel Iris Xe driver 30.0.101.3111, màn hình báo 59 Hz, Chromium headless 160.0.8195.19 ANGLE D3D11, 1366×768 DPR 1, mặc định, cùng [tuyến](../../../tests/performance/route.ts) xới/gieo/tưới sau 3 s chờ. Không quay trong phép đo. Nguồn, nhiệt và tải nền ngoài runner chưa kiểm soát. [Trước](before.json) và [sau](after.json) mỗi bên 3 × 60 s.

| Bản | FPS trung bình từng lượt | p95 / p99 trung vị (ms) | Đỉnh từng lượt (ms) | Số khung >100 ms | Draw đỉnh |
|---|---|---|---|---|---|
| Trước | 58,04 / 59,22 / 59,50 | 16,8 / 16,8 | 416,7 / 266,7 / 250 | 8 / 2 / 1 | 111 / 109 / 102 |
| Sau | 59,52 / 59,50 / 59,32 | 16,8 / 16,8 | 150 / 266,7 / 199,9 | 1 / 1 / 2 | 102 / 110 / 110 |

Bốn khung dài bản sau bắt đầu tại 100 / 100 / 83,3 và 316,6 ms theo từng lượt. [Chẩn đoán riêng](garden.json) 21,149 s, cùng chuỗi phím, ghi mốc rAF, long task, WebGL và IndexedDB. Hai khung 183,2 và 116,6 ms trùng chờ getProgramInfoLog 164,8 và 105,8 ms. Commit quan sát ngoài hai khoảng, ô 02 đạt ẩm 40%. Chưa quy nguyên nhân cho mọi khung. Giữ PB04-02, K11-03 / P06-02 và các issue trước. Chưa nghiệm thu P2 mưa ở kính/bến/16 con, máy thật, stress, soak, GPU từng pass hoặc độ trễ đầu vào đầy đủ. Dừng trước 08B.
