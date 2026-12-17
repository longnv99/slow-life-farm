# Chi phí trên Iris Xe · VA-00

17/12/2026 · [Build và hash](build.json) · [Kịch bản](replay.mjs) · [Ngân sách](../../PERFORMANCE_BUDGET.md). Windows 11 Home Single Language 10.0.22631, Intel Iris Xe 30.0.101.3111, 59 Hz báo bởi Windows, nguồn ngoài (pin 98% lúc khảo sát), nhiệt và tải nền không khóa. Chromium 160.0.8195.19 headless, ANGLE D3D11 Intel xác nhận từng V, một worker, cờ GPU trong build.json. Không đo đồng thời, không video khi đo.

## Một lượt nền mỗi góc

Mỗi link là log rAF thô kèm heap hai đầu. Cột thứ hai dẫn tới trạng thái xuất phát. Mẫu riêng dùng [sample](../../../tests/performance/sample.ts) như depth, [trackScene](../../../tests/browser/support.ts) đếm lệnh WebGL kể cả pass phụ. Dừng đúng tick để chuẩn bị 3 s rồi trả đồng hồ về tốc độ thực trong 30 s. Gà tiếp tục ăn, cây đổi ẩm, phao có thể cắn và tuột. Không cố định hoạt ảnh trong phép đo. Giảm rung bật, DPR 1, 1366×768. Tuyến xoay dùng [CLI chuẩn](../../../tests/performance/route.ts), save mới, V2 mặc định của 08, 3 s làm ấm và kéo chuột 300 px đi về ở hiên. Điều kiện riêng `va00xe1217`. Không thay thế V1.

| P1 | Tick đầu | Frame | FPS TB / trung vị | p95 / p99 ms | Max ms | >50 / >100 ms | Draw trung vị / đỉnh |
|---|---:|---:|---:|---:|---:|---:|---:|
| [V1](perf/V1.json) | [100](perf/V1-start.json) | 1796 | 59,84 / 59,88 | 16,8 / 16,8 | 50 | 0 / 0 | 48 / 87 |
| [V2](perf/V2.json) | [750](perf/V2-start.json) | 1781 | 59,34 / 59,88 | 16,8 / 16,8 | 216,6 | 1 / 1 | 65 / 146 |
| [V3](perf/V3.json) | [1565](perf/V3-start.json) | 1794 | 59,77 / 59,88 | 16,8 / 16,8 | 50 | 0 / 0 | 63 / 145 |
| [V4](perf/V4.json) | [653](perf/V4-start.json) | 1797 | 59,87 / 59,88 | 16,8 / 16,8 | 50 | 0 / 0 | 50 / 85 |
| [V5](perf/V5.json) | [846](perf/V5-start.json) | 1790 | 59,64 / 59,88 | 16,8 / 16,8 | 50 | 0 / 0 | 26 / 51 |
| [V6](perf/V6.json) | [195](perf/V6-start.json) | 1798 | 59,90 / 59,88 | 16,7 / 16,8 | 33,4 | 0 / 0 | 35 / 62 |
| [Hiên xoay](perf/porch.json) | CLI | 1790 | 59,64 / 59,88 | 16,7 / 16,8 | 50 | 0 / 0 | 48 / 96 |

V2 tại +13,749 s không có lệnh, log FixedLoop bỏ 9 bước. Cảnh báo một khung riêng theo [runner](../../../scripts/test-performance.mjs). Không gán nguyên nhân cho GPU. Đây là baseline, không có bản sau, không xác nhận regression hay cấp PASS QA-01. Giữ E08-01 (kính và bến) dù V4/V5 lần này không vượt 100 ms. [E08-02](../integration-08/README.md) 222 draw với đàn đầy tải khác fixture và thao tác. Không suy chi phí riêng của gương từ hiệu đỉnh và trung vị.

## Điều hướng đến điều khiển

Production Vite preview localhost, context mới rồi reload cùng trang, không route interception, không chỉnh đồng hồ, save mặc định, ?env=V2. Mốc 0 là navigation start. Bắt lệnh vẽ đầu vào framebuffer chính, lấy microtask sau chuỗi vẽ làm mốc nộp frame, thử Shift có preventDefault lúc footer xuất hiện như [loading](../../../tests/browser/loading.spec.ts). Thời điểm hiển thị vật lý và chậm đầu vào thật UNVERIFIED.

| Một mẫu | Draw đầu | Nộp frame | Điều khiển | transferSize lúc nộp / điều khiển |
|---|---:|---:|---:|---:|
| [Lạnh](perf/cold.json) | 2.153,4 ms | 2.309,1 ms | 2.324,8 ms | 446.321 / 446.321 B |
| [Reload ấm](perf/warm.json) | 1.463,7 ms | 1.479,4 ms | 1.534,9 ms | 1.200 / 1.200 B |

Resource Timing gồm document và tài nguyên đã hoàn tất, header do trình duyệt ước lượng. Bốn mục ấm mỗi mục báo 300 B. JS encodedBodySize lạnh 438.219 B. Dist 1.505.063 B, gồm favicon 318 B. Lake 1.091.744 B chưa nén, Vite vẫn cảnh báo chunk trên 500 kB. So mốc thử 5 MB và trần 20 MB đầu / 100 MB tổng, đường tải hiện tại còn nhỏ nhưng đã tốn hơn 2 giây lạnh. Không coi số byte dư là quyền tăng chi phí khởi tạo. Không có model hay decoder tải riêng. Chưa tách parse, compile, upload, CPU/GPU ms, tam giác thực, VRAM, đỉnh RAM hay leak.

[Chọn dụng cụ](perf/equip.json) sau reload, slot 1 một giây giữa lượt. Cửa sổ chẩn đoán 1,3 s cho từng slot 4, 2, 6 rồi lặp. Max 16,8 ms cả sáu cửa sổ, draw đỉnh bình 90, cuốc 90, cần 115 ở cả hai vòng. Chỉ tính đổi dụng cụ tại hiên. Chưa đại diện lần tưới hoặc ném đầu, shader lạnh hoặc máy khác.

## Chọn việc để thử khi được giao

- Hiện tại [Lake](../../../src/render/Lake.tsx) dùng NoToneMapping, antialias, bóng tĩnh cập nhật theo ngưỡng. Desktop DPR trần 1,5, shadow 2048, gương 768×512, chu kỳ 0,16 s khi tĩnh. Coarse trần 1, shadow 512, gương 384×256, 0,32 s. Góc, vị trí và lệnh có thể làm mới sớm. Không có ba preset để đối chứng. Chưa đo P1 trên touch.
- Low 30 FPS / 33,33 ms / 120 draw. V2 và V3 desktop vượt mốc tham chiếu này 26 và 25 draw. Ưu tiên đo riêng pass, bỏ vẽ gương lúc chắc chắn hồ khuất, kiểm quay lại, mái, thay giờ, phao và mất context. Hạ độ phân giải gương giảm số pixel, không tự giảm draw. Gom atlas, instance cây và bóng chân. Giữ nét phao, dây, bàn tay, điểm chạm, ẩm và dấu thời tiết.
- Medium 45 / 22,22 / 220, Iris Xe làm mốc. Thử shadow 1024, giữ AO cục bộ bake và thớ gỗ, cành gần. Cần kiểm lại đàn đủ tải trước thêm vật liệu. High 60 / 16,67 / 350, chỉ tăng mật độ xa, độ phân giải và cập nhật phản chiếu khi đo đủ. Không cam kết 60 từ màn hình này. Giữ DPR, texture và shadow theo [bảng gốc](../../PERFORMANCE_BUDGET.md).
- Đề xuất thử từng cụm, đo lại đúng V trước/sau cùng điều kiện. P2 nếu đổi model, shader, ánh sáng đáng kể. Giữ nguyên ngưỡng. Đổi chất lượng không đổi số con, tầm với, collision, timing, phần thưởng, HUD, rung, input hay save. 09.0A chưa được mở, Auto đầy đủ thuộc 11.4.

## VA00-01 · Khựng lặp khi đứng nhìn dâu

[Chẩn đoán có đổi slot](perf/V2-check.json) từ giây 13, đỉnh 150 ms ở +13,666 s, bỏ 4 bước. Mẫu gốc không bấm cũng khựng nên nâng riêng V2 lên P2. Ba context mới, cùng vị trí, trạng thái, không bấm, 60 s mỗi lượt. 18:58:31–19:02:00 giờ máy, 209 s gồm dựng lại. Log trạng thái đầu giữ cùng thư mục, hậu tố -start.

| Lượt | Frame | FPS TB / trung vị | p95 / p99 ms | >50 / >100 ms | Đỉnh ms · kết thúc ở giây | Bước bỏ | Draw trung vị / đỉnh |
|---|---:|---:|---:|---:|---|---:|---:|
| [1](perf/V2-r1.json) | 3581 | 59,67 / 59,88 | 16,8 / 16,8 | 2 / 1 | 166,7 · 13,683 | 5 | 75 / 146 |
| [2](perf/V2-r2.json) | 3575 | 59,57 / 59,88 | 16,8 / 16,8 | 3 / 1 | 216,6 · 13,716 | 9 | 75 / 146 |
| [3](perf/V2-r3.json) | 3582 | 59,69 / 59,88 | 16,7 / 16,8 | 2 / 1 | 200,0 · 13,716 | 7 | 75 / 146 |

**Tái hiện 3/3**, trung vị đỉnh 200 ms. Khung >50 còn lại đều 50,1 ms. [Probe riêng 17 s](perf/trace.json) ghi 200 ms ở +13,716 s, 65 draw, tick 1566, hen-1 idle. Long Animation Frame 203 ms, callback được liệt kê 5,1 ms. Không thấy hàm WebGL được bọc nào trên 5 ms. Chưa tách được compositor, GC, driver, tiến trình khác hoặc mã chưa đo. Không quy nguyên nhân cho shader, gà hoặc đổi slot. Khi được giao, lấy trace CPU/GPU và IndexedDB từ giây 12–15, so camera và tick cùng fixture, kiểm lệnh trong cửa sổ đó. Không thêm tải ở góc này trước khi xem xét. Giữ số gốc và issue mở.
