# 08C · Weather Effects & Environmental Lighting

17/12/2026 · **PARTIAL** · [D84](../../DECISIONS.md) · `env08c-1217`. Main sạch `c90b486985a696484e1e913e238b34966cc2ca35` trước sửa, base tích hợp 08 giữ `a67ba2e`. Production `Lake-YMZsgmAM` → `Lake-CZAWeFBu` → `Lake-BXeUsYK3`. [Hợp đồng](../../TIME_WEATHER.md) · [Log runner và hash](runner.json) · [Các giới hạn](../../KNOWN_ISSUES.md). Dừng trước 08D.

## Kiểm theo AC và tương tác

| Mã | Kết quả trong phạm vi 08C |
|---|---|
| ENV-03, W06–07 | PASS phần tự động. [08A](../../../tests/unit/environment.test.ts) và [trình duyệt](../../../tests/browser/environment.spec.ts) kiểm clock, luống lộ thiên so với kính, đàn và chốt cá. [08C](../../../tests/unit/surroundings.test.ts) kiểm hai đầu và giữa từng vệt ở biên các vùng mái đã mở, gió 20 m/s, hai ngân sách, so farm trước/sau. Giữ PB-06 kiểm đúng biên, mái chồng và unlock. V5 đi từ hiên qua đường đá, vào kính, ra và vào lại. |
| W05, W08, W11 | PASS phần kiểm tự động. Đổi đích giữa chừng, mẫu cùng đích phút sau, gió ngừng, ngày địa phương qua nửa đêm, chuyển 14 s, ướt 18 s và khô 26 s. [Playwright](../../../tests/browser/surroundings.spec.ts) đọc uniform thực của WebGL khi chuyển ngày khô → Creative 23:59 mưa. Mẫu gameplay đổi theo tick, không đợi hình. |
| H04, ENV-06 | PASS phần logic và hình đã thử. Auto tắt V2, bật V6. Tắt tay ban ngày, sang đêm mưa vẫn tắt, trả Auto sáng. Đã thử công tắc hiên và đèn trần ở nhà, ba đèn theo ID trong unit, chạm giả lập và chuột/phím. **ENV-06 toàn phần UNVERIFIED**. Chưa làm không gian âm thanh 08D hoặc nghe thử thực tế. |
| Hồi quy | PASS tự động trên build cuối. T2 Extended gồm SAVE-01–05, migration, pending, giao dịch, FISH-01–05, G05 chuột/chạm, FarmClock, API giả và 07C. H11 trượt D1, giữ theo dõi E08C-02. Không thay schema, ghi save hoặc luật mô phỏng. |
| Ngoài phép thử | Chưa duyệt cảm giác, độ đọc trên màn hình thật, đủ mọi góc/cường độ, máy đích, Android/iOS, stress và soak. Gió và bề mặt là phần phản hồi 08C của W05/W07, giữ yêu cầu 09.2 và 09.8. Giữ toàn bộ issue và nghĩa vụ cũ. |

## Ảnh và clip từ build

Chromium headless 160.0.8195.19, 1366×768, DPR 1, FOV cơ sở 70°, seed môi trường 808. [Ma trận và fixture trước](before-views.json) và [sau](final-views.json). [expanded](../../../tests/fullFarm.ts) cùng hash, hiên ở điểm xuất phát, kính theo WASD và chuột có sai số dừng. V1–V6 chỉ khóa mẫu. Đây là ảnh kiểm 08C, chưa phải bộ góc chuẩn hoặc duyệt art 09.0.

| Cảnh | Trước | Sau | Kiểm thêm ở bến |
|---|---|---|---|
| V1 · 05:45 sương | [Hiên](before-V1.png) | [Sương sớm](final-V1.png) | [Phao](float-V1.png) · [Clip](dock-V1.webm) |
| V2 · 10:00 khô | [Hiên](before-V2.png) | [Đèn Auto tắt](final-V2.png) | [Chuyển trời](transition.webm) |
| V4 · 18:05 hoàng hôn | [Hiên](before-V4.png) | [Ánh chiều](final-V4.png) | [Phản chiếu](float-V4.png) · [Clip](dock-V4.webm) |
| V5 · 14:00 mưa | [Hiên](before-V5.png) | [Trời mưa](final-V5.png) | [Phao](float-V5.png) · [Kéo](reel.png) · [Clip](dock-V5.webm) |
| V6 · 21:00 khô | [Hiên](before-V6.png) | [Đèn tự sáng](final-V6.png) | [Phao](float-V6.png) · [Clip](dock-V6.webm) |
| V5 · Ngoài kính | [Trước](before-exterior.png) | [Sau](final-exterior.png) | [Qua mái hai lần](glass.webm) |
| V5 · Trong nhìn ra | [Trước](before-inside.png) | [Sau](final-inside.png) | [Lối giữa luống](glassbeds.png) |
| V5 · Ngước lên mái | [Trước](before-roof.png) | [Sau](final-roof.png) | Giọt trên hai mặt dốc, nhìn xuyên kính ra trời |

- Clip WebM VP9 1024×576, 25 fps không âm, ghi riêng ngoài phép đo. Ảnh đối chiếu hiên, kính và clip qua mái ghi lại trên Lake-BXeUsYK3. Các clip bến và chuyển trời, ảnh bổ sung ngoài kính và Edge giữ từ Lake-CZAWeFBu. Bản sau chỉ dùng chung chương trình gỗ cho phần mở rộng, giữ độ ướt bằng 0 ở nhóm đó. Không dùng clip cũ để chứng nhận nhịp khung trên bản cuối. Từ V2, [giữa chuyển](halfway.png), [23:59 mưa gió 20 m/s](rainnight.png), [qua cửa mở](doorway.png), [phòng sau trả Auto](room.png), [tạnh](drying.png) và [khô](dry.png). Phía xa trong phòng tối hơn vùng dưới đèn. V1, V4, V5 và V6 vẫn phân biệt được phao ở khoảng 12–13 m trong ảnh, cần người chơi duyệt ở màn nhỏ. Chỉ clip V5 đi qua cắn và kéo. Không dùng clip để xác nhận cả chu trình ghi thưởng.
- [Edge 159.0.4402.55](edge.png), chạm giả lập 844×390, Giảm rung, Creative đêm mưa, tắt đèn tay rồi Auto. Không lỗi trang. Không dùng quyền vị trí hoặc gọi API thật cho các ảnh này.

## Hiệu năng

Windows 11 Home 10.0.22631, Intel Iris Xe 30.0.101.3111, màn hình báo 59 Hz, ANGLE D3D11. Chromium headless như trên, preset mặc định. Không kiểm soát được nhiệt, nguồn và tải nền ngoài runner. Mỗi bản chờ 3 giây tại điểm đo, 3 lượt độc lập × 60 giây, không video, một worker. Báo riêng FPS trung bình từng lượt và trung vị FPS từng khung. Mọi giá trị làm tròn dưới đây chỉ để trình bày.

| Tuyến | FPS trung bình | FPS trung vị | p95 / p99 trung vị ms | Đỉnh ms từng lượt | Tổng >50 / >100 ms | Draw đỉnh từng lượt |
|---|---|---|---|---|---|---|
| [Hiên trước](porch-before.json) | 60,00 / 59,79 / 59,82 | 59,88 | 16,7 / 16,8 | 16,8 / 83,3 / 50 | 1 / 0 | 96 / 96 / 96 |
| [Hiên trước tối ưu](porch-intermediate.json) | 59,52 / 59,49 / 59,59 | 59,88 | 16,7 / 16,8 | 316,6 / 366,6 / 300 | 4 / 3 | 96 / 96 / 96 |
| [Hiên sau](porch-after.json) | 59,85 / 59,82 / 59,80 | 59,88 | 16,8 / 16,8 | 50 / 49,9 / 66,7 | 1 / 0 | 96 / 96 / 96 |
| [Kính trước](glass-before.json) | 59,85 / 59,74 / 59,79 | 59,88 | 16,8 / 16,8 | 33,4 / 83,4 / 50,1 | 3 / 0 | 129 / 129 / 129 |
| [Kính trước tối ưu](glass-intermediate.json) | 59,82 / 60,00 / 60,00 | 59,88 | 16,7 / 16,8 | 150 / 16,8 / 16,8 | 1 / 1 | 129 / 129 / 129 |
| [Kính sau](glass-after.json) | 59,80 / 59,70 / 59,35 | 59,88 | 16,8 / 16,8 | 50 / 66,7 / 150 | 3 / 1 | 129 / 129 / 129 |

- Hiên V2, [runner](../../../tests/performance/route.ts) với quét chuột. So tự động với run-dJRIBZ. Sau sửa shader, trung vị FPS trung bình không giảm, p95 tăng 0,6%, p99 và đỉnh draw không đổi. Không lặp khựng >100 ms trên 3 mẫu cuối.
- Kính đo ngoài runner trên dist từng bản. Dùng [open, trackScene và walk](../../../tests/browser/support.ts), expanded V5 16 con. Từ hiên đi W tới z −4,93, D tới x 13,96, S tới z 8,3, chờ rồi [đo](../../../tests/performance/sample.ts). Hai vòng S vào z 12,2, W ra 8,3, mỗi điểm nghỉ 1,5 s, đứng nhìn ra vườn tới hết mẫu. Các tệp số đo hiên và kính là bản tóm tắt, bỏ mảng delta thô và rút gọn đường dẫn máy, lưu heap hai đầu, cảnh báo toàn hành trình và lỗi trang. Tổng thời gian mỗi nhóm 3 ca và panorama khoảng 4,6 phút. Clip kính cuối ghi lại trong 28,8 s. Giữ khung 150 ms ở lượt đầu trước tối ưu và lượt ba sau tối ưu, chưa biết nguyên nhân.
- [Chẩn đoán lại](glass-trace.json) trên Lake-CZAWeFBu 37,9 s, mốc theo performance.now và rAF. Ba lần qua cửa từ 17,54 đến 37,16 s không lặp khung >100 ms. Trước đó có khung 133,4 ms tại 2,53 s và 133,3 ms tại 10,54 s khi đi tới điểm đo. Có cảnh báo bỏ bước ở 2,67 s. Cảnh báo FixedLoop chỉ ghi lần đầu mỗi trang, không suy ra tổng số bước bỏ. P2 kính trước ghi 1/1/1, trước tối ưu 4/3/3, cuối 4/2/2 ở cảnh báo đầu. Không loại bỏ khung bất thường khỏi đánh giá.
- [Chuyển trời](changes.json) trên Lake-CZAWeFBu ngoài runner 55 s. Chờ 3 giây ở hiên V2, dùng Creative 23:59 mưa gió 20 m/s → 10:15 khô lặng → lặp đêm mưa, 16 s mỗi đoạn sau Tiếp tục. p95 và p99 16,8 ms, đỉnh 50,1 / 50,1 / 50 ms, tối đa 113 draw. Cảnh báo 7 bước trong hành trình, thiếu mốc chính xác. Đo từ sau click và bỏ callback rAF đầu, chưa đo input tới màn hình.
- Đây là số liệu phát triển trên một cấu hình. Trung vị 59,88 không đạt đích 60 của High. Không quy mọi khung dài cho GPU. Giữ đối chiếu tích hợp toàn 08 ở kính, bến kéo cá trong mưa và đàn 16 con khi ăn, profiler CPU/GPU, thiết bị, stress và soak.

## D71, D75, D80

```powershell
$common = @('--session','env08c-1217','--perf','P2','--route','porch','--conditions','env08c-porch')
$task = @('--task','sub-phase','--base','c90b486','--scope','environment,scene,landscape,world,settings,session,farm,animals,fishing,save')
npm.cmd run test:plan '--' @common @task
npm.cmd run test:plan '--' @common --baseline
npm.cmd run test:changed '--' @common --baseline
npm.cmd run test:targeted '--' --session env08c-1217 --suite tests/unit/surroundings.test.ts --name 08C
npm.cmd run test:dev '--' --session env08c-1217
npm.cmd run test:dev '--' --session env08c-1217
npm.cmd run test:strategy
npm.cmd run test:targeted '--' --session env08c-1217 --suite tests/browser/surroundings.spec.ts --name 08C
npm.cmd run test:dev '--' --session env08c-1217
npm.cmd run test:targeted '--' --session env08c-1217 --suite tests/unit/surroundings.test.ts --name 08C
npm.cmd run test:targeted '--' --session env08c-1217 --suite tests/browser/surroundings.spec.ts --name 08C
npm.cmd run test:plan '--' @common @task
npm.cmd run test:changed '--' @common @task
npm.cmd run test:targeted '--' --session env08c-1217 --suite tests/browser/cooking.spec.ts --name 'desktop 07C'
$retry = @('--workers','2','--reason','D1 93 of 94 functional passed. H11 timed out waiting for transient action. Isolated diagnostic passed. Keep keys for 93 passes and run remaining H11 alone then 9 exclusive and P2.')
npm.cmd run test:plan '--' @common @task @retry
npm.cmd run test:changed '--' @common @task @retry --list
npm.cmd run test:changed '--' @common @task @retry
npm.cmd run test:targeted '--' --session env08c-1217 --suite tests/browser/surroundings.spec.ts --name 08C
npm.cmd run test:plan '--' --mode delta --session env08c-1217
npm.cmd run test:plan '--' --mode delta --session env08c-1217
npm.cmd run test:delta '--' --session env08c-1217 --reason 'D2 first porch turn stalled 300-367ms in 3 of 3 samples. Shared timber now reuses precompiled program. Verified targeted 08C and 3 turns. Build hash changed, require new browser results and new P2 measurements.' --list
npm.cmd run test:delta '--' --session env08c-1217 --reason 'D2 first porch turn stalled 300-367ms in 3 of 3 samples. Shared timber now reuses precompiled program. Verified targeted 08C and 3 turns. Build hash changed, require new browser results and new P2 measurements.'
npm.cmd run test:plan '--' --mode delta --session env08c-1217
npm.cmd run test:delta '--' --session env08c-1217 --reason '08C evidence and handover only'
npm.cmd run test:report '--' --session env08c-1217
```

- A. T0/P2 `run-dJRIBZ` exit 0 trong 207,03 s, dùng lại build `run-3rZrsM`.
- B/C. T1/P0, unit 2/2. Dev đầu exit 2 do thiếu màu FogExp2, kiểu hook đọc WebGL và minute trong fixture. Sửa rồi dev exit 0, 44 selector qua và Chromium 1/1. Kiểm panorama 37,8 s trên `Lake-DswzLtLM`, chỉnh mật độ mưa, giọt mái, bóng cửa và khung đầu. Dev, unit 2/2, Chromium 1/1 qua trên Lake-CZAWeFBu. Vite vẫn cảnh báo chunk trên 500 kB, Three cảnh báo Clock.
- Bổ sung ngoài runner bằng Playwright trên localhost cổng 4173. Script tạm tại `test-results/env08c-1217` với probe.config.ts và movie.config.ts. Lần đầu cấu hình video và channel trong describe bị từ chối trước khi chạy. Chuyển sang project. Hai ca timing và sáu clip qua, dừng tiến trình exit 1 khi nhận ra grep Edge trùng tên project và chọn dư. Thu hẹp đúng ca chạm Edge, 1/1 qua 20,6 s. Không dùng chẩn đoán này để thay nghiệm thu.
- D. Dự báo 1.458 s cho 79 ca lịch sử tuần tự. D1 `run-16getj`, 866,33 s exit 1. 44 selector, 385 unit qua, dùng lại typecheck và lint `run-hCFStw`, build `run-ZlCSLd`. Chromium 93/94 qua, 2 worker. H11 desktop timeout 110 s sau [ảnh có nút](first-egg.png) khi chờ [Thưởng thức](first-timeout.png), trạng thái served dài 2,8 s. T1/P0 riêng `run-Rkldcx` qua 55,8 s. D2 từ cùng base, `run-ueQcgp` exit 0 trong 780,55 s, dùng lại 93 browser, 25 file unit và 4 bước. Chạy 1 ca còn thiếu 59,2 s và 9 ca độc quyền. P2 hiên review-open.
- Quay lại C. Khựng xoay đầu lặp cả ba mẫu trong 0,7 s đầu ở hiên. [Trace](diag-turn.json) chỉ ra hai lần link chương trình MeshStandardMaterial dùng instancing và map, một cho gương và một cho màn hình. Có lần chờ getProgramInfoLog 104,7 ms. Bản sửa dùng đồng nhất shader gỗ kể cả khi độ ướt luôn bằng 0. T1/P0 Chromium 08C `run-e296Ay` qua. [Trace sau](fixed-turn.json) không tạo hai chương trình khi xoay, cả ba lần không có khung >42 ms trong thao tác, còn khung 200 ms sát thời điểm HUD. Các trace khởi động trên trang mới, chờ 3 s rồi lặp ba lần thao tác của route porch, nghỉ 650 ms. Không so FPS từ trace. Đo lại P2 tại kính và hiên vì shader chung.
- D3. Delta từ snapshot D2 chỉ đổi `src/render/batch.ts`. Đổi build và khóa dùng chung, giữ base, baseline và build mới từ C. `run-hTtZLq` exit 0 trong 1.504,70 s, kiểm tĩnh, 44 selector, typecheck, lint, 385 unit (25 file), 103 Chromium mới gồm 94 chức năng và 9 độc quyền. H11 desktop qua cả khi chạy song song. P2 đủ 3 mẫu mới, không cờ cảnh báo. Giữ PARTIAL vì các phần chưa kiểm và khựng tại kính.
- E. Chỉ hồ sơ. Không gia hạn PASS, không tự đóng issue. `test:report` đến hết D gồm 13 lượt, 3.543,697 s, 2 lỗi đã nêu. Cộng cả chẩn đoán có 774 lượt unit qua, 211 lượt Chromium chạy, 93 dùng lại, 25 file unit dùng lại, 10 bước dùng lại và 9 mẫu P2 hiên. Không cộng plan, list, ảnh, clip và phép đo ngoài runner.
