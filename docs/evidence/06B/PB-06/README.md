# PB-06 · Phản ứng môi trường

Ngày 16/12/2026, main sạch trước sửa, HEAD và base `1c1fd5d98f7d997bdceac5bc9227d9456028e4f0`, sub-phase. [D69, D75 và D77](../../../DECISIONS.md). **PARTIAL**, giữ 06A và 06B PARTIAL. Chưa triển khai 07.

[So sánh ảnh và clip](compare.html) · [API](../../../TECHNICAL.md) · [Unit](../../../../tests/unit/surroundings.test.ts) · [Chromium](../../../../tests/browser/surroundings.spec.ts)

| ID | Kiểm tra trong mẫu PB-06 |
|---|---|
| W01 | Đi ngang bụi hoa trước hiên, xác minh xào xạc theo khoảng cách và cooldown, đứng lại không phát thêm. Thân và lá uốn theo vị trí thực, không thay vật cản. |
| W02 | Đường ẩm có dấu trái/phải, đất khô và gỗ không in. Kiểm hạn, kích thước và tái dùng batch ở cả hai cấu hình. |
| W03 | Gợn và giọt ao vịt theo vị trí bàn chân, nhận tiếp đất, thử hai bên vành. Giữ giới hạn hồ. Phần phao dùng quỹ đạo và điểm nước có sẵn, kiểm thêm với hands và G02/G05. |
| W04 | Replay 1 và 5 tick, tường, nhảy, dừng. Quan sát Web Audio sau gesture trên cả bàn phím và stick từ hiên gỗ qua đường đất ẩm, cỏ, đá và sàn gỗ trong kính. |
| W05 | Gió mẫu có pha theo vị trí thế giới, không đổi LOD theo khoảng cách người chơi. Thử lặng gió và giảm biên độ. Cần duyệt chuyển động ở 09.2. |
| W06 | Lấy cao độ theo mái, kiểm hiên, mép kính, chuồng vịt, chuồng dê trước/sau mở. Đối chiếu toàn bộ đầu mút đoạn mưa trong mẫu ngay cửa kính với vùng che. |
| W07 | Theo dõi ẩm trang trí trong mưa và sau tạnh, snapshot sau khi tạm dừng vẫn giữ ẩm luống ngoài và trong kính. Không gắn vào thời tiết domain, không đổi tốc độ farm. |

## Lần đầu và thử lại

- [6 unit](unit.txt) qua. [Lần đầu](journey.txt) hai ca browser đều chỉ ghi nhận đế đất khô 190 ms. Context có thể đang mở khi bước đầu tới, và mẫu chưa đủ ẩm để yêu cầu tiếng bùn. Cho phép tối đa một giọng chờ mở, trần bốn giọng ngắn. Chờ 2,5 giây cho mưa ngấm trước khi đi, giữ nguyên kỳ vọng. [Thử lại](journey3.txt) 2/2 qua trong 44,7 s. Dùng thời lượng buffer để phân biệt cue, chưa xác minh độ trễ đầu ra loa.
- [Ba clip gốc](before-clip.txt) trên Lake-Cl4mOmsi. [Lượt xem hình](trial-clip.txt) thấy cánh hoa tách cụm và đá thiếu vân. Đổi biến dạng sang vị trí đỉnh, đưa đá vào texture nền. [Ba clip mới](after-clip.txt) trên Lake-ywg4K1CW trước điều chỉnh mở âm. Bản kiểm sau đó Lake-CkNqaxna chỉ khác xử lý âm ở runtime. Video không thu âm. Mỗi hành trình dùng context riêng.

## D75/V2

Node 22.14.0, npm 11.6.4, Windows, Iris Xe 30.0.101.3111, màn báo 59 Hz, nguồn AC ASUS Recommended, Chromium headless 1366×768 DPR 1, preset theo con trỏ mịn. Dùng cờ GPU của playwright.config, không quay khi đo. Nhiệt, tải nền chính xác, GPU timer, chi phí CPU riêng, VRAM, độ trễ thiết bị, stress, leak và soak chưa xác minh. Giữ [PB06-01/02 và mọi issue cũ](../../../KNOWN_ISSUES.md).

- PowerShell chuyển sai cờ qua `npm` ở plan ban đầu. Dùng `npm.cmd run test:plan` rồi `npm.cmd run test:changed` với cùng tham số.
- [Baseline](base.txt) sạch T0/P2 với `-- --baseline --perf P2 --route porch --conditions pb06-porch-local-1612`. 212,19 s. [Dữ liệu gốc](before/porch-P2.json).
- Sau sửa dùng `-- --task sub-phase --base 1c1fd5d --scope world,movement,audio,landscape,fishing --perf P2 --route porch --conditions pb06-porch-local-1612 --workers 1`. Đo porch theo CLI. Tuyến đi bộ bổ sung cùng build sản xuất, không chạy chung CLI. Mỗi bản ba lượt, mỗi lượt sau chờ 3 s đo 60 s.


### Đi qua bụi hoa, đất và gỗ

Ba lần đi từ hiên qua hàng hoa, quay lại đường đất, ra bến rồi lùi về hiên trong mỗi lượt. Cùng URL mưa thử, bản gốc chưa có hiệu ứng. Chạy độc quyền bằng [config](config.ts.txt) và [hành trình](trip.ts.txt), hai tệp đặt tại test-results/pb06 khi chạy, đuôi .ts. Đặt FARM_ROUTE=walk, FARM_SAMPLE_MS=60000, FOLDER=test-results/pb06/before hoặc after và chạy `node_modules/.bin/playwright.cmd test --config test-results/pb06/config.ts` trên dist tương ứng. CLIPS=yes chỉ dùng để lấy hình riêng. Dùng cùng helper [sample](../../../../tests/performance/sample.ts). [Gốc](before-walk.txt) và [mới](after-walk.txt) đều khoảng 3,3 phút. Từng file walkN.json và walkN-events.json trong [before](before/) và [after](after/) ghi delta khung và thời điểm lệnh theo performance.now. Các bảng dùng ms, heap JS MiB, đếm theo số thô trước làm tròn.

| Bản | Lượt | FPS TB | FPS giữa | p95 | p99 | max | >50 | >100 | Draw giữa | Đỉnh | Heap đầu | Cuối | Khung >100 ms @ cuối khung (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| before | 1 | 59.02 | 59.88 | 16.8 | 33.3 | 83.3 | 2 | 0 | 47 | 99 | 30.27 | 16.75 | – |
| before | 2 | 58.1 | 59.88 | 16.8 | 33.4 | 166.6 | 1 | 1 | 47 | 99 | 30.87 | 15.89 | 166.600@316.60 |
| before | 3 | 58.92 | 59.88 | 16.8 | 33.3 | 166.7 | 1 | 1 | 47 | 99 | 30.22 | 16.49 | 166.700@300.00 |
| after | 1 | 59.5 | 59.88 | 16.8 | 16.8 | 100 | 1 | 0 | 49 | 100 | 28.08 | 17.07 | – |
| after | 2 | 59.2 | 59.88 | 16.8 | 33.3 | 100 | 1 | 0 | 49 | 100 | 35.13 | 15.91 | – |
| after | 3 | 59.37 | 59.88 | 16.8 | 16.8 | 166.6 | 1 | 1 | 49 | 100 | 34.28 | 17.15 | 166.600@349.90 |

Trung vị FPS trung bình 58,92 → 59,37, FPS giữa 59,88 cả hai. Draw giữa 47 → 49, đỉnh 99 → 100. Tổng khung >50 ms 4 → 3, >100 ms 2 → 1. Cả ba khung >100 ms ở thao tác xoay nhìn xuống đầu tiên, trước khi qua tán lá. Hai khung mới đúng 100 ms vẫn được giữ trong log. Không quy nguyên nhân cho GPU hay coi đây là bằng chứng đã hết khựng. Heap chỉ có hai điểm mỗi lượt.


## Kiểm lại PB05B-02

[Plan đầu](plan.txt) và [collection](list.txt) chọn T2 Extended, P2 porch, 81 ca ở 16 spec gồm 7 ca độc quyền, một worker. Dự kiến 1.458 s cho 79 tên khớp PB-05A. Không có PASS tái dùng ban đầu. [T2 đầu](t2.txt) 1.185,72 s, selector 30/30, typecheck, lint, 314/314 unit, build Lake-CkNqaxna qua. Vite còn cảnh báo chunk trên 500 kB, Lake 1.061,16 kB gzip 300,26 so với 1.051,26 kB gzip 296,39 ở bản gốc. 73/74 ca thường qua, [sân vịt trượt](duck-first.png) ở x = 25 sau khi kiểm đúng 6 trứng. Dừng trước 7 ca độc quyền và P2.

- Tách hành trình gốc từ depth, thêm ghi nhận keydown, keyup và vị trí sau từng lần chỉnh kể cả lần thứ tư. [Mã đo](gate.ts.txt), [config](gate-config.ts.txt), fixture 60 ô chín, 16 con. Dùng checkout từ `git archive 1c1fd5d` trong test-results/pb06/base với Vite build riêng Lake-Dtx6ldu6, chỉ để tái hiện chức năng. [Gốc](gate-base.txt) và [mới](gate-after.txt) cùng trượt. [Gốc](gate-base.json) dừng ở 24,69670 và [mới](gate-after.json) ở 24,73153 sau lần chỉnh thứ tư. Giữ PB05B-02 mở.
- Hàm walk đã bù 0,19875 m khi nhả ở tốc độ đi bộ. Căn lệch 0,12 m nữa làm điều kiện nhả thỏa ngay cả khi còn cách tâm 0,24–0,31875 m. [Mô phỏng move](align.mjs.txt) tại z = −1,35, mười vị trí đầu, độ trễ 0/1/2 tick, [kết quả](align.json) còn ngoài ngưỡng 10/30 → 0/30. Đây là phép thử cô lập, không đo độ trễ máy thật. Chỉ chỉnh helper ở [depth](../../../../tests/browser/depth.spec.ts), ngắm tâm và đọc lại sau bước cuối. Giữ tối đa bốn lần chỉnh, ngưỡng <0,24 m, thao tác, fixture và timeout. Không chỉnh runtime để xử lý ca này.


[Plan sau sửa helper](plan2.txt) và [collection](list2.txt) vẫn chọn 81 ca, gồm 7 ca độc quyền. Chạy lại cùng cờ. Selector, typecheck và lint chạy mới, dùng lại 20 bộ unit và build đã đạt. 7 ca thường trong depth và 7 ca độc quyền đều qua, 67 ca còn lại dùng PASS từ run-Ijy4gr. Kết quả chức năng trên bản này đạt 81/81 Chromium qua hai lượt. Ca sân vịt qua 42,8 s, lần này vào ngay trong ngưỡng nên không thực hiện bước chỉnh bổ sung. Tiếp tục kiểm căn ngắn trên thiết bị đích. SAVE-01, FISH-05, G02/G05/G06, hồi quy đồng hồ, F12 và di chuyển trên cả hai input nằm trong bộ đã chạy.

Mẫu ngắn nhóm độc quyền ghi riêng khung 133,3 ms ở vườn đầy và 116,6 ms trong G05 chuột. Đỉnh draw tương ứng 141 và 83. Trong [log PB-05B](../PB-05B/t2.txt) cùng hai ca có đỉnh 141 và 83 draw, max 16,8 và 133,4 ms. Mẫu khác thời điểm, thiếu trace thao tác nên chưa quy nguyên nhân cho PB-06. Ghi kèm K11-03, kiểm lại bằng full-garden với 60 ô chín, 16 con và tại bến khi chọn cần, kéo cá lần đầu. Chưa nghiệm thu pacing.


### Hiên và ngân sách

[Kiểm lại T2 và P2](t2-recheck.txt) 784,62 s, 14 ca mới và 67 tái dùng. Tách riêng ước lượng 1.458 s ở trên. Mốc đối chiếu tự động **UNVERIFIED** do thay đổi depth.spec.ts trong khóa giao thức. Không thay cache, khóa hay ngưỡng. Đối chiếu riêng [tệp gốc](before/porch-P2.json) và [tệp mới](after/porch-P2.json) theo Budget. Xác nhận cùng mã điều kiện, thiết bị, driver, nguồn, Hz và tuyến porch không gọi depth. Dùng [validateSamples và assess](../../../../scripts/test-performance.mjs) trực tiếp trên sáu mẫu. Khớp Chromium 160.0.8195.19, ANGLE D3D11 Iris Xe, route, duration, kích thước, DPR, số khung, delta và đếm khung dài. Không dùng đối chiếu thủ công để tự nghiệm thu.

| Bản | Lượt | FPS TB | FPS giữa | p95 | p99 | max | >50 | >100 | Draw giữa | Đỉnh | Heap đầu | Cuối | Khung >100 ms @ cuối khung (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| before | 1 | 59.54 | 59.88 | 16.7 | 16.8 | 250 | 2 | 1 | 48 | 96 | 34.5 | 15.1 | 250@400.00 |
| before | 2 | 59.9 | 59.88 | 16.7 | 16.8 | 100.1 | 1 | 1 | 48 | 96 | 28.35 | 15.67 | 100.100@283.40 |
| before | 3 | 59.67 | 59.88 | 16.8 | 16.8 | 66.7 | 3 | 0 | 48 | 96 | 25.91 | 16.99 | – |
| after | 1 | 59.89 | 59.88 | 16.8 | 16.8 | 100 | 1 | 0 | 48 | 96 | 36.1 | 17.49 | – |
| after | 2 | 59.92 | 59.88 | 16.7 | 16.8 | 83.3 | 1 | 0 | 48 | 96 | 33.23 | 15.38 | – |
| after | 3 | 59.9 | 59.88 | 16.8 | 16.8 | 100 | 1 | 0 | 48 | 96 | 36.16 | 14.64 | – |

Trung vị FPS trung bình +0,39%, p95 +0,60%, p99 giữ 16,8 ms, draw giữa/đỉnh giữ 48/96. Tổng khung >50 ms 6 → 3, >100 ms 2 → 0. Gốc có hai khung dài ở đầu lần kéo, mới có hai khung đúng 100 ms. FPS giữa 59,88 ở cả hai, không quy tròn đạt 60. Chưa xác nhận máy đích, độ ổn định lâu dài hoặc đủ gate 06B.


### Chẩn đoán riêng và âm thanh

- `node tests/turns.mjs test-results/pb06/base/dist test-results/pb06/turns.json` luân phiên bản dựng lại từ gốc và bản mới trên cùng máy, ba cặp, 10 lần xoay mỗi lượt. [Log](turns.json) tách đoạn ngay sau HUD (gốc 233,4–266,7 ms, mới 233,3–249,9 ms) khỏi thao tác sau chờ 3 s. Lần xoay đầu có khoảng 100,1 / 83,3 / 99,9 ms ở gốc và 100 / 133,4 / 100 ms ở mới. Lượt giữa xoay ngay tại hiên, hai lượt kia đi rồi mới xoay. Không có khoảng trên 40 ms ở chín lần tiếp theo mỗi lượt. Có chờ getProgramInfoLog, chưa tách phần driver, trình duyệt, mở âm và shader. Giữ PB06-02, K11-03 / P06-02. Đo lại trên máy tham chiếu khi trace được từng hệ, không kết luận từ trung vị.
- [Trời khô](dry.webm) 14,28 s và [mưa rồi tạnh](shower.webm) 14,04 s ghi trong hai context riêng, từ đầu ra Web Audio của game qua MediaRecorder, không dùng mic. [Mã thu](sound.mjs.txt), [giải mã](sound.txt), [cue trời khô](dry.json), [cue mưa](shower.json). Hai tệp đều giải mã được và có tín hiệu. Chưa duyệt độ dễ chịu trên loa, tai nghe hoặc máy thật.
- **PASS trong phạm vi tự động** cho các kiểm tra W01–07 nêu trên. **PARTIAL** cho PB-06. Thiếu duyệt cảm giác, trải nghiệm Giảm rung, thiết bị đích, stress, soak và xác minh khung dài. Giữ các gate 06A/06B, không đóng issue hoặc mở 07.
