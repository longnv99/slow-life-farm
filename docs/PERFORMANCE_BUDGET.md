# Ngân sách hiệu năng và giao thức đo

## Mốc đã đo

[Phase 06](PROGRESS.md), Lake-BLVuEe29.js trước sửa thời điểm xác nhận lưu, Windows, Chromium headless 160.0.8195.19, ANGLE D3D11 Iris Xe, 1366×768, DPR 1. Fixture 48+12 ô chín và 16 con, camera cố định, chờ 3 s rồi đo 60 s. Mưa dùng để chuẩn bị cây, **chưa vẽ mưa**. Draw gồm các pass, đếm bốn hàm WebGL. Heap JS CDP là hai điểm, không có VRAM. Tổng transfer 377.231 B.

| Log | FPS trung bình / trung vị | p95 / max ms | >100 ms | Draw trung vị / đỉnh | Heap MiB đầu → cuối |
|---|---|---|---|---|---|
| [Vườn](evidence/06/garden.json) | 48,18 / 59,88 | 16,8 / 683,3 | 34 | 139 / 145 | 42,5 → 35,2 |
| [Kính](evidence/06/interior.json) | 56,34 / 59,88 | 16,8 / 383,3 | 18 | 30 / 30 | 15,5 → 18,1 |
| [Đồng](evidence/06/meadow.json) | 59,99 / 59,88 | 16,7 / 33,3 | 0 | 78 / 98 | 33,5 → 40,0 |

[Vườn trước tối ưu](evidence/06/garden-before.json) có đỉnh 329 draw và trung bình 43,02 FPS. Hai bản khác cả LOD lẫn cập nhật ẩm. Chưa tách nguyên nhân. rAF là khoảng giữa callback trình duyệt. Không quy mọi spike cho GPU. Không lấy trung vị hoặc heap cuối giảm làm bằng chứng đạt QA-01.

## Mục tiêu và cách chốt hạn mức

Giữ các trần thiết kế từ TECHNICAL. Low/Medium/High là đích **chưa được đo như preset**. Ultra là thử nghiệm nếu còn dư GPU và bộ nhớ, không thay High. Chưa xác nhận danh sách thiết bị hỗ trợ.

| Chỉ số | Low · mobile | Medium | High · desktop phù hợp |
|---|---:|---:|---:|
| FPS trung vị mục tiêu tối thiểu | 30 | 45 | 60 |
| Thời gian một frame tại mục tiêu | 33,33 ms | 22,22 ms | 16,67 ms |
| DPR tối đa | 1 | 1,5 | 2 |
| Draw tối đa mỗi frame gồm pass phụ | 120 | 220 | 350 |
| Cạnh shadow map | 512 | 1024 | 2048 |
| Texture thường | 512–1024 | 1024 | 2048 |

- Initial transfer ≤20 MB, tổng asset ≤100 MB. Ghi riêng JS nén, bytes thực, texture giải nén, nạp lạnh và cache, thời gian đến frame có thể điều khiển. Không che cảnh báo Vite bằng đổi ngưỡng.
- **Từ 06A** so sánh đối chứng cùng máy, cùng fixture và cùng tuyến. Vườn đã dùng 145 draw đỉnh ở mốc trên, chỉ còn 75 so với trần Medium nếu giả định cùng pass. Không suy ra dư GPU từ 75 lệnh. Mốc báo động trên cảnh 06 khi tái hiện đúng điều kiện là đỉnh draw 145/30/98 và số khung dài 34/18/0 tương ứng. Đây là mốc truy tìm regression, không phải mức giật cho phép. Đo lại trên commit cha trước khi thay đổi.
- So trung vị ba lượt trước/sau, lưu từng lượt. Nếu FPS trung bình giảm hoặc p95, đỉnh draw, thời gian tải tăng >5%, có thêm khoảng >100 ms hoặc hỏng đáp ứng thì phải điều tra, cô lập thay đổi và ghi cách xử lý ngay trong phase. Không chấp nhận hồi quy lặp lại chưa giải quyết. Khi baseline đã trượt đích, giữ issue mở và đo lại, không công nhận đạt gate đích.
- **Tiêu chí pacing bổ sung cho 11.5**. Mỗi cảnh warmed đạt mục tiêu FPS cả trung bình và trung vị, p95 ≤1,25 lần thời gian mục tiêu, p99 ≤2 lần, không có khoảng >100 ms lặp lại do thao tác. Chạy lại cùng thao tác 10 lần, hai spike cùng điểm là lỗi tái hiện. Kiểm mọi khoảng >100 ms và log bước bỏ. Không làm tròn 59,88 thành 60 để PASS. Đo tần số màn, ghi hạn chế đồng bộ hiển thị, kiểm lại trên máy tham chiếu phù hợp.
- **Chưa đo** CPU/GPU ms, tam giác thực, shader compile, VRAM, heap ổn định và thời gian tải theo thiết bị. 11.0 xác định chi phí nền và tải tăng dần cho từng preset. Tăng từng nhóm đến giới hạn frame/tải/ổn định, chọn mức cao nhất lặp lại đạt cả ba lượt, ghi phần dư và trần cho từng chỉ số. So CPU và GPU riêng vì chạy gối nhau. Thiếu bộ đếm ghi UNVERIFIED, không thay bằng 0. Chốt trước khi duyệt 11.1–11.4. Không nới mục tiêu để hợp số đo.

## Quy trình chung

1. Build production, tắt tác vụ nền gây tải, ghi commit, thiết bị, GPU/driver, OS, browser, Hz, nguồn/nhiệt, DPR thật, viewport, preset, cờ và fixture. Đo cold start riêng, sau đó chờ 3 s sau khi cảnh sẵn sàng. Mỗi tuyến 3 × 60 s độc lập. Không quay video hoặc mở profiler nặng trong lượt so FPS. Thu trace chẩn đoán riêng.
2. Tái dùng [depth](../tests/browser/depth.spec.ts), [support](../tests/browser/support.ts) và [fullFarm](../tests/fullFarm.ts). PowerShell đặt `$env:DEPTH_MS='60000'` trong tiến trình thử, chạy `node_modules/.bin/playwright.cmd test tests/browser/depth.spec.ts --project=chromium -g "full garden|full meadow" --output=test-results/perf-run`. Sao lưu log ignored sang thư mục khác giữa lượt. Không bật DEPTH_EVIDENCE. Mặc định chỉ khoảng 2 s, chưa đo p99 hoặc phân rã pass.
3. Đo đứng yên và đi–xoay ở hiên, vườn, trong kính, 16 con đi ăn, quầy và bến. Khi có 08 thêm mưa ở bến khi kéo cá, đi qua mái lúc đêm, cửa và đèn. Lặp gieo/tưới/thu, mở túi, giữ cá, reload và đổi preset. Ghi FPS trung bình, trung vị, p95/p99/max, số >50/>100 ms, độ trễ input, tick bỏ, CPU theo hệ, GPU theo pass nếu có, draw, triangles, React commits, heap, texture, chương trình shader, transfer.
4. Dùng trace CPU chia tick, query, JS GC, layout và submit. Đo GPU timer nếu khả dụng, loại mẫu disjoint. Đếm đầy đủ cả shadow/mirror, không chỉ lượt vẽ cuối. So A/B tắt riêng từng hiệu ứng trong thử nghiệm. Bỏ truy vấn trùng, giảm cấp phát, chia batch/culling, cache và dispose trước giảm chất lượng.
5. Kiểm bộ nhớ 60 phút, ít nhất 10 vòng vào/ra nhà, đổi preset, mở túi, mất và khôi phục cảnh theo đường hỗ trợ. Sau warm-up so retained heap và số tài nguyên ở cùng điểm nghỉ, cùng cách GC. Không tăng theo số vòng, không có listener, buffer hay target mồ côi. Phân biệt cache đạt trần với tăng không giới hạn. Nếu chưa đo được, ghi thiếu và giữ gate mở.
6. Auto đề xuất dùng tín hiệu khả năng thực và chi phí frame. Sau 5 s liên tiếp dưới đích hạ một nấc, cooldown 15 s, chỉ tăng sau 30 s ổn định. Giảm resolution có giới hạn, phản chiếu, bóng, cỏ, particles và hoạt ảnh xa. Manual luôn ưu tiên. Không đổi simulation, số con, LOS, hitbox, đồng hồ hoặc thưởng. Kiểm Low vẫn đọc phao, đường, loại cây và cue.
