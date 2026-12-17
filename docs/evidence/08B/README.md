# 08B · Weather API & Reality Modes

17/12/2026 · **PARTIAL** · [D84](../../DECISIONS.md) · Phiên `env08b-1217`. Main sạch `5a337cf` trước sửa, base tích hợp 08 vẫn là `a67ba2e`. Build `Lake-YMZsgmAM`, [hash, lệnh thực thi và ca qua đến hết D](runner.json). [Hợp đồng](../../TIME_WEATHER.md) · [Giới hạn](../../KNOWN_ISSUES.md). Dừng trước 08C.

## Kết quả trong phạm vi 08B

| AC và ID | Điều kiện, kỳ vọng và kết quả |
|---|---|
| ENV-02, W09–11 | PASS tự động. [Chromium](../../../tests/browser/weather.spec.ts) desktop 1366×768 và chạm giả lập 390×844, world v6 mở rộng 4×. Chọn Local rồi Creative ở 23:59, mưa, gió 0. Bản ghi không đổi trong menu. Sau khi tiếp tục ngoại tuyến, mỗi giây active tăng đúng 4 giây farm. [Reality](reality.png) và [Creative](creative.png) dùng dữ liệu tổng hợp. |
| ENV-03 | PASS phần mô phỏng. Mẫu WMO 61 làm tăng ẩm luống ngoài và giảm ẩm trong kính. [Unit 08B](../../../tests/unit/weather.test.ts) xác nhận Water mưa ban ngày, mây và hướng gió. [Unit 08A](../../../tests/unit/environment.test.ts) dùng chung snapshot cho AI, cây, Water tại 1×/2×/4×, giữ loài và lực khi đổi mẫu lúc chờ, cắn và kéo. Không dùng các ca này để nghiệm thu hình hoặc âm. |
| ENV-04, W09/10/12 | PASS tự động. Kiểm schema, đơn vị, mốc vùng, không định vị khi mở, từ chối về Đà Lạt, quyền cấp/thu hồi giả, làm tròn và bỏ kết quả muộn. Reload dùng lại mẫu Đà Lạt, không giữ Local. Kiểm trước/đúng 15 phút, ẩn tab, pause, tuổi 60 phút và sau đó, thiếu hoặc hỏng cache, offline, HTTP 429, JSON lỗi, phục hồi, timeout 7.999/8.000 ms. [Thử thêm Chromium](stale.json) 15,861 s gồm chụp V2 rồi dùng mẫu Đà Lạt đã lọc, cố định giờ +61 phút, giữ một request 9,5 s. [Stale và Quá 8 giây](stale.png) vẫn giữ giờ mẫu 12:30. |
| ENV-05, W11 | PASS. Chọn Creative trong lúc fetch và trong lúc đọc JSON, kiểm abort và không ghi cache muộn. Hai chu kỳ 15 phút giả không có request mới. Có thể đổi giờ, mưa và gió mà không bật bản nháp trang trí. |
| ENV-07, W09 | PASS Live Đà Lạt. Kiểm độc lập bằng trình duyệt trên dist, không route API. [Chrome](chrome.json) và [Edge](msedge.json) mỗi bên 1 request, HTTP 200, 0 lỗi trang. Mẫu 12:30 giờ Việt Nam, 24,1 °C, gió 4,1 m/s, bình minh 05:59, hoàng hôn 17:24. Đã bỏ tọa độ khỏi hồ sơ. Chưa thử vị trí người thật. |
| Hồi quy | PASS tự động trong lựa chọn D. ENV-01/S07, FARM-02/03, FISH-01–05, SAVE-01–05, migration, pending, reload, kiểm một lần nhận thưởng, giao dịch và tương tác dùng chung. Không sửa FarmClock, FSM, save, settings hoặc hàng ghi. |
| Còn lại | UNVERIFIED máy đích, quyền thật và vòng đời trên Android/iOS, playtest, tải nhiều phiên, stress, soak và chi phí mưa ở kính, bến, 16 con. ENV-06 và phần chuyển hình/âm thuộc 08C–D. Giữ toàn bộ issue và gate cũ. |

## Kiểm trải nghiệm và nguồn

- Hiên V2 cùng góc trên Chromium 1366×768, [trước](before.png) và [sau](after.png), Tạm dừng [trước](pause-before.png) và [sau](pause-after.png). V2 khóa nguồn, không dùng để chứng nhận API.
- Ngoài runner, Playwright với Vite preview tại localhost cổng 4186. Trang mới không có query, chờ HUD Live, mở bảng từ Tạm dừng, chọn Creative, bật mưa và chỉnh giờ, tiếp tục, ngắt mạng, lặp mở bảng, về Đà Lạt rồi tiếp tục. [Chrome 158](chrome-home.png) 1366×768 chuột/phím 10,543 s, [bảng nguồn](chrome-panel.png) và [clip không âm](modes.webm). [Edge 159](msedge-panel.png) 844×390 chạm giả lập 9,988 s, [cache ngoại tuyến](msedge-offline.png). Hai rAF tính từ click mở bảng lần đầu/lặp lần lượt là 27,8/22,4 và 30,1/27,8 ms. Đây là chẩn đoán, chưa đo độ trễ đầu vào đến màn hình. Lượt thử script Chrome đầu lỗi mã hóa tiếng Việt ở selector PowerShell, chuyển stdin sang UTF-8 rồi chạy đủ hai trình duyệt.
- Dữ liệu thời tiết từ [Open-Meteo](https://open-meteo.com/) theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), đã lọc và quy đổi cho game. [Đối chiếu giấy phép, mức dùng và riêng tư](../../ASSET_MANIFEST.md). Chỉ dành cho thử nghiệm phi thương mại với endpoint miễn phí. Không khóa API hay dịch vụ trung gian.

## D71, D75, D80

```powershell
$common = @('--session','env08b-1217','--perf','P2','--route','porch','--conditions','env08b-porch')
$task = @('--task','sub-phase','--base','5a337cf','--scope','environment,clock,ui,session,farm,animals,fishing,save')
npm.cmd run test:plan '--' @common --baseline
npm.cmd run test:changed '--' @common --baseline
npm.cmd run test:targeted '--' --session env08b-1217 --suite tests/unit/weather.test.ts --name 08B
npm.cmd run test:dev '--' --session env08b-1217
npm.cmd run test:targeted '--' --session env08b-1217 --suite tests/browser/weather.spec.ts --name 08B
npm.cmd run test:dev '--' --session env08b-1217
npm.cmd run test:strategy
npm.cmd run test:plan '--' @common @task
npm.cmd run test:changed '--' @common @task
npm.cmd run test:plan '--' --mode delta --session env08b-1217
npm.cmd run test:delta '--' --session env08b-1217 --reason '08B evidence and handover only'
npm.cmd run test:report '--' --session env08b-1217
```

- A. Plan initial T2 Extended/P2 trên phạm vi clock, UI, session, farm, animals, fishing và save. T0/P2 nền `run-j6PD8A`, 230,47 s exit 0, dùng build `run-DnjXx3`. Kiểm ngoài runner bằng curl với địa điểm công khai Đà Lạt, HTTP 200 trong 1,92 s.
- B/C. T1/P0. Unit 7/7 exit 0. Dev đầu exit 2 vì tham chiếu lost trước khai báo, chuyển khai báo lên. Chromium 3/3 exit 0 trên build `run-3rZrsM`. Dev lại exit 0. Kiểm selector riêng 42/43, tái hiện lỗi đếm 11 thay vì 12 suite sau thêm weather. Bổ sung xác nhận tên và tổng. 43/43 exit 0.
- D. Thêm scope environment. Plan dự báo 1.458 s cho 79 ca lịch sử tuần tự. Đã khởi chạy trước thông báo riêng của D, không gọi list riêng. Discovery tích hợp bằng --list thu đủ 102 ca trong 20 file. `run-doM9la` T2 Extended/P2, một worker, exit 0 trong 2.007,84 s, review-open. 43 selector, typecheck, lint và 328 unit trong 23 file qua. Dùng lại build C. Chromium 93 chức năng + 9 độc quyền qua, 102 mới, 0 dùng lại, 0 bỏ qua. Mã nguồn, helper, bộ chọn và khóa chẩn đoán khác lượt cũ. Không cần lặp diện rộng.
- Báo cáo A–D cộng 6 lượt, 1 lỗi dev nêu trên, 2.364,168 s. Tổng lượt chạy 335 unit, 105 Chromium đã tính cả chẩn đoán, 2 lần dùng lại build. Không gộp lượt thủ công và plan vào tổng. E chỉ kiểm delta tài liệu.

## P2 · Hiên

`env08b-porch` · Windows, Iris Xe 30.0.101.3111, màn hình báo 59 Hz, Chromium headless 160.0.8195.19 ANGLE D3D11, 1366×768 DPR 1 mặc định. [Tuyến](../../../tests/performance/route.ts) nghỉ 3 giây, quay qua lại bằng chuột, 3 × 60 giây mỗi bản, không quay video. Nguồn, nhiệt và tải nền ngoài runner chưa kiểm soát.

| Bản | FPS trung bình từng lượt | p95/p99 trung vị (ms) | Đỉnh khung (ms) | Khung >50 / >100 ms cộng | Draw đỉnh |
|---|---|---|---|---|---|
| [Trước](before.json) | 59,60 / 59,82 / 59,77 | 16,7 / 16,8 | 83,4 / 100 / 66,6 | 10 / 0 | 96 / 96 / 96 |
| [Sau](after.json) | 59,97 / 59,99 / 60,00 | 16,8 / 16,8 | 33,4 / 33,4 / 16,8 | 0 / 0 | 96 / 97 / 96 |

So thủ công, **đối chứng tự động UNVERIFIED**. [Helper](../../../tests/browser/support.ts) đổi từ mô phỏng mặc định 08A sang V2 cố định 10:00 quang để cách ly mạng. Đổi hash giao thức, không sửa khóa hoặc dùng số đo này để kết luận cải thiện. P2 chưa đo chi phí refresh Live.
