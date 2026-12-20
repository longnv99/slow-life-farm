# 09.8C · Chi phí và các điểm chờ

[Trace](cost.json) · [Kích thước và SHA-256](builds.json) · [Thu thời gian thực](load.mjs) · [Thu hình và bộ nhớ](replay.mjs)

## Bắt đầu chơi

Chromium 156.0.8078.79 Linux, SwiftShader, một worker, preview Vite trên loopback, Low V2, 854 × 480, DPR 1. Cùng máy, profile mới mỗi bản, cold mở lần đầu, warm reload trong cùng trang. Mỗi hàng là một mẫu, đơn vị ms tính từ navigation. Trước ở 1256eb4, sau ở 1b55f3e. Bản 295ba48 siết xử lý Space và giữ thông báo khi ghi lỗi. Kích thước cuối so với base ghi riêng. Thiếu chuỗi nhiều mẫu và thiết bị, chưa kết luận tốc độ tải ổn định.

| Bản | IDB đọc | Phiên đã tải | Draw chính đầu | Đầu H17 | Cuối H17 | HUD | Phím đầu |
|---|---:|---:|---:|---:|---:|---:|---:|
| Trước cold | 378 | — | 2028 | — | — | 4872 | 4874 |
| Trước warm | 867 | — | 2577 | — | — | 5251 | 5252 |
| Sau cold | 315 | 316 | 1872 | 6759 | 13204 | 14823 | 14825 |
| Sau warm | 1589 | 1592 | 3224 | 7586 | 12941 | 14647 | 14648 |
| Sau warm, bỏ ngay | 1595 | 1596 | 3186 | 7332 | 7332 | 9059 | 9060 |
| Sau warm, tắt | 1447 | 1448 | 3071 | 7450 | 7451 | 9228 | 9229 |

- Đọc IDB là lần get thành công đầu. Mốc phiên lấy từ farm:loaded sau load writer. Bản cũ thiếu mark phiên. Draw đầu là drawElementsInstanced trên framebuffer mặc định, chưa kể thời gian hoàn tất pass và rAF. HUD đo khi footer vào DOM. Phím là ShiftLeft tổng hợp được binding nhận ngay trong observer. Clip 01 kiểm riêng W và tọa độ.
- Thời gian H17 thực trên máy ghi là 6.446 và 5.355 ms cho cold/warm. Mốc 5 s là độ dài timeline, không cộng vào tải. Render ở đây có thể mất vài giây một frame. Chênh từ đầu H17 đến HUD còn gồm khoảng 1,6–1,7 s từ mark hoàn tất tới commit DOM. Bỏ qua và OFF hoàn tất cùng callback, vẫn chịu thời gian render đó.
- So cold/warm trước, đến lúc bắt đầu H17 chậm hơn mốc HUD cũ lần lượt 1.887/2.335 ms. OFF đến HUD chậm hơn warm cũ 3.977 ms. Cần profile CPU/GPU, tải mesh cabin và lịch render trên máy thật. Transfer cold tăng 919.542 → 922.413 B, warm 1.800 B. Bản 295ba48 có dist 2.067.914 → 2.076.516 B, JS 1.630.233 → 1.638.316 B, JS gzip Vite 502,90 → 505,68 kB.
- rAF navigation đến HUD gồm cả shell, chỉ 15/25 và 20/29 khoảng. p50 ~16,7 ms ở cả bốn, p95 cold/warm 4399,8/16,8 → 6349,7/1850 ms. Đuôi từ rAF đầu tới frame cuối có thể bị cắt khi HUD commit. Không sử dụng làm p50/p95 gameplay. P2 cabin vẫn cần GPU.

## Runtime cuối 7e9d76d

[Đo lại startup](load-final.json) sau thay đổi vùng phản chiếu Low. Cùng cách lấy mẫu, một lần mỗi đường. Các mốc tính bằng ms từ điều hướng. Với Skip, nút Bỏ qua xuất hiện ở 9.116 ms. Observer bấm ngay bằng click tổng hợp. H17 xử lý ở callback tiếp theo. Tách riêng [video thời gian thực](live.mp4) có chi phí ghi hình.

| Đường | IDB đọc | Phiên đã tải | Draw chính đầu | Đầu H17 | Cuối H17 | HUD | Phím đầu | rAF n · p50 / p95 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Cold | 343 | 343 | 1869 | 7032 | 13793 | 17157 | 17160 | 19 · 16,7 / 6599,7 |
| Warm | 2278 | 2279 | 3992 | 9097 | 15474 | 17707 | 17708 | 30 · 16,7 / 2433,3 |
| Warm, bỏ ngay | 2088 | 2090 | 3773 | 11459 | 11459 | 13828 | 13829 | 28 · 16,7 / 2333,2 |
| Warm, tắt | 2081 | 2082 | 3902 | 8813 | 8814 | 11228 | 11229 | 27 · 16,7 / 16,8 |

Thời gian đến HUD khi tắt tăng 5.977 ms so với warm cũ dù H17 hoàn tất trong 0,2 ms. Khi xem đủ, trước H17 mất 7.032 / 9.097 ms, bản thân H17 mất 6.761 / 6.376 ms, từ hoàn tất tới HUD thêm 3.363 / 2.234 ms. Tách cả ba khoản khi phân tích chậm tải. Không coi độ trễ này là đạt AC. Cần phân biệt chi phí tải và vẽ từ giường, mức nghẽn scheduler và cấp quyền writer trong lần đối chứng tiếp theo. Transfer cold 922.556 B, warm 1.800 B. Dist cuối 2.076.565 B (+8.651 B), JS 1.638.365 B (+8.132 B), JS gzip 505,71 kB (+2,81 kB).

## Render và bộ nhớ

Trong bản chẩn đoán đo theo từng frame bằng gl.info, reset trước subscriber để cộng cả mirror nếu có. Buffer là tổng bufferData còn sống ghi nhận qua WebGL, texture ước theo texStorage2D, 4 byte mỗi texel gồm mip, kể cả depth tính tròn 4. Không bao hết VRAM, renderbuffer, bộ nhớ đệm driver, object JS hay ảnh giải mã. Các cột bộ nhớ là số đã nạp, phụ thuộc lịch sử góc nhìn.

| Đường | Calls | Tam giác | Geometry / texture | Buffer B | Texture B ước |
|---|---:|---:|---:|---:|---:|
| Trước tại hiên | 43–76 | 598.949–1.112.930 | 52 / 12 | 3.672.668 | 14.506.336 |
| Sau OFF rồi P07, 295ba48 | 43–76 | 598.949–1.112.930 | 93 / 19 | 7.304.836 | 21.933.772 |
| H17 trọn, V2 | 76–113 | 662.053–1.146.596 | 93–98 / 19–20 | ≤8.089.000 | ≤21.955.616 |
| H17 mưa, ngang | 80–116 | 666.463–1.150.868 | 95–100 / 19–20 | ≤8.113.104 | ≤21.955.616 |
| Sau 11 lượt H06 rồi P07 | 43–76 | 598.947–1.112.928 | 112 / 32 | 9.205.536 | 24.512.332 |

P07 cùng góc sau OFF giữ draw và tam giác, nhưng góc giường đã nạp thêm tài nguyên trước khi ra hiên. Chưa chứng minh ổn định sau lượt dài. Low tận dụng lớp phản chiếu xa khi ở cuối nhà. H17 dùng lớp phủ CSS, mảng tọa độ gốc cùng trọng số trên chăn hiện có, một rig. Chương trình WebGL được ghi nhận tăng 46 → 47 trong H17 V2, chưa loại trừ compile chậm.

Sau một lượt H06 làm nóng, 10 chu kỳ E vào / E ra đều tới amount 1 và thoát. CDP sau GC cho 21.433.596 → 22.223.964 B JS heap (+790.368), backing 20.763.996 B, 556 node và 271 listener không đổi. Đây là phép thử riêng, vẫn chạy subscriber và input nhưng bỏ gl.render giữa hai lần lấy mẫu để tách chi phí JS. Chưa thể kết luận không rò. Clip H06 có render đầy đủ.

## Đối chứng máy thật

Giữ riêng P2 cabin trước và sau, cùng Chromium GPU, máy, nguồn, Hz, DPR, profile và điều kiện wake098c, 3 × 60 s mỗi bản theo Budget. Chạy lại cold, warm, OFF, mute và lượt đầu sau shader cache lạnh. Tách mốc đầu phiên, từng lần rơi frame, tải context, HUD, lệnh và 10–100 lượt H06 khỏi frame time tuyến. So sánh CPU/GPU, VRAM, GC, listener, drift và nhiệt. Xem [lệnh và queue](tests.md).
