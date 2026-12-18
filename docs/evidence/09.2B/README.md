# 09.2B · Cỏ và thực vật tầng thấp · 18/12/2026

[So bốn cặp ảnh](review.html) · [Gió, mưa và tiếp xúc](wind.webm) · [Trạng thái ảnh](images.json) · [Số đo](cost.json) · [VA-02](../../../phases/09.2-vegetation.md)

**Development Acceptance · PARTIAL** — Theo [D96](../../DECISIONS.md), chủ dự án duyệt hình 09.2A và thấy ổn định, chưa cảm nhận khựng đáng kể khi chơi production. Đã so SHA-256 đủ 5 tệp dist tại main sạch `bc55507f3366e2ba7cc319d628cdd637ed9fe8d2` với [bản A](../09.2A/images.json), gồm Lake-D34zazfM. Chưa xác định được build trên máy trong chính lượt chơi đó. Phản hồi và benchmark là hai nguồn độc lập. Giữ [VA02A-01](../../KNOWN_ISSUES.md) và mọi kết quả cũ, chuyển tối ưu sâu rừng sang 11.0/11.2.

Đã triển khai B toàn bản đồ, bản làm việc Lake-Db9bK9RB. Chờ chủ dự án duyệt hình và xét giao riêng 09.2C. Không triển khai C hoặc D. Không thay mô phỏng, collision, điều khiển, save, đường, cây trồng hoặc thông.

**Release Acceptance · Chưa đạt** — VA-02 cần A–D tích lũy từ `5697073`. Giữ VA-01, VA-00A, 06A–08 PARTIAL, PA02-01 FAIL, mọi issue và ngưỡng cũ. Máy Android/iOS thật, High đích, WebKit, stress, soak, CPU/GPU toàn diện, tổng RAM/VRAM, duyệt hình B và playtest độc lập B còn UNVERIFIED. Chủ dự án và QA kiểm lại trên bản ứng viên tại 11 hoặc trước phát hành.

## Thử mẫu và nhân rộng

- **Mẫu hiên–bến** · Mở vùng x từ −10 tới 10 m, z từ −20 tới 0. Lần đầu lá khô quá sáng, xòe như nan quạt. Tách các gốc lá rụng, hạ sắc vàng, thêm biến thiên góc xoắn, mép và độ cong. Mẫu 10 lá Lake-VRM8ovao có hai khung 133,4 và 500 ms ở giây 0,50 và 6,22 khi xoay. Có cảnh báo bỏ 2 bước. Kiểm hẹp cùng chiều hai lần không tái hiện, đỉnh 83,4 ms. GPU trung vị trên các mẫu timer hợp lệ trong 550 khung cuối từ 15,76 lên 16,86 ms.
- **Quyết định nhân rộng** · Chuyển sang tám lá, chiếu sáng Lambert hai mặt và loại lá ngoài vùng trước biến dạng. Lake-BOvtUt6w khôi phục hoa dại, p95 hai vòng cùng chiều 33,4 / 33,4 ms so với 33,4 / 33,4 ở gốc, đỉnh 66,7 ms. GPU trung vị 15,35 ms. Tại bờ, 37 → 38 draw, 519.890 → 470.507 tam giác. Mẫu chỉ chi tiết trong hành lang, mức giảm tam giác chưa đại diện toàn bản đồ. Không suy PASS từ chẩn đoán.
- **Toàn cảnh** · Cây lá rộng sát đất, cỏ non, lá trưởng thành, cỏ khô, kim thông rụng và rơm cùng dùng [một hình học](../../../src/render/grass.ts). Dải ẩm gần đá cao, xanh lạnh. Dưới thông thưa hơn, xen lá khô. Vạt cỏ cao thấp xen nhau ở đồng, thấp dần về chuồng và máng. Cỏ sân, vườn cắt thấp, tránh các ô trồng. Giảm xác suất và chiều cao về tim đường. Giữ màu và seed hoa dại, thêm cuống khi cỏ xa thu lại. Cẩm tú cầu không đổi. Kiểm riêng V1 sương thấy đường và biển bến, V3 cùng nhịp mổ thấy chân gà và máng.
- **Giới hạn hình** · Ba đoạn cong mỗi lá còn lộ góc khi cúi sát. Có thể nhận ra cùng dáng quạt ở bụi thưa, mép mảnh có thể nhấp nháy. Màu nền và bóng gốc giữ liên tục ở xa nhưng tầng dựng nổi mỏng đi rõ ở đồng. Bóng tiếp xúc tĩnh, không đổ bóng từng lá. Cần xem thêm các góc xiên khi chạy, kết hợp toàn thảm cây với gió và phản chiếu ở D.

## Kiểm hình, chuyển động và mật độ

Windows, Intel Iris Xe D3D11 30.0.101.3111, 59 Hz, Chromium headless 160.0.8195.19 có GPU, Medium 1366×768 DPR 1, FOV dọc 70°, mắt cao 2,13 m, Giảm rung. Máy cắm nguồn khi bắt đầu, pin 92%, chưa có log nhiệt, xung và tải nền liên tục. Cùng [save](../09.0/farm.json), seed cảnh 900, trời 808, ngày 15/06/2026 UTC+7. Dùng [replay](../09.0/replay.mjs) với chặng sau tùy biến, bước tối đa 5 tick/khung. Đối chiếu cả ma trận, thời tiết, tick, HUD và hash farm. Gốc PNG tạm ở test-results, tám ảnh lossless đã so RGB và hash. Dùng lại V1/V3 từ run forest của A sau khi đối chiếu hash build, fixture và trạng thái.

| Ảnh | Mắt X,Z | Nhìn tới X,Z và độ cao tương đối | Tick |
|---|---|---|---:|
| Bờ, 10:00 | 0 / −9,982 | 2,5 / −12,3 / 0,08 | 652 |
| Gốc thông, 10:00 | −4,903 / −4,991 | −5,6 / −6,55 / 0,04 | 376 |
| Đồng, 10:00 | −29,017 / 16,386 | −32 / 19 / 0,26 | 1422 |
| V3, 08:00 | 23,806 / 5,3 | 22 / 7 / 0,25 | 1565 |

- **W01/W05** · Đi ngang ở z ≈ −9,98 từ x ≈ 0 tới 2,49 rồi về. Gió 0, 1 và 3 m/s, lượt cuối mưa, chờ 19 s mô phỏng mỗi lần đổi trời. Gió X thực truyền vào shader 0 / 0,10583 / 0,18330. Độ ẩm 0 / 0 / 1. Tại x ≈ 1,97 m đuôi trễ 0,41 m, sau khi về sai lệch dưới 1 mm. Gốc lá neo theo t, ngọn lệch pha theo vị trí, hướng và lá. Khi rời vùng, hai tín hiệu tiếp xúc tắt, kim rụng và rơm đứng yên. Clip 1024×576 tua theo tick, không dùng đo FPS. Bàn phím và stick giả lập có tiếng xào xạc, giữ mô phỏng và độ ẩm ô trồng.
- **LOD** · Low 12.998 cụm, Medium/High 19.548 theo dữ liệu sinh. Ô 12 m dùng chung 56 đỉnh, 40 tam giác mỗi cụm. Tối đa 8 / 10,5 m, ngọn xa thu theo từng lá từ 55% ngưỡng riêng. Kiểm hộp bao mỗi khi tổng dịch chuyển hai trục đạt 0,5 m, có đệm 0,5 m. Nới sphere 1 m. Không sửa buffer khi đi. Kiểm hai chiều 0 ↔ 30 m bước 0,5 m trên hai cấu hình, tối đa 9 ô trên đoạn kiểm. Chưa thấy trôi gốc hoặc đổi vùng đột ngột ở góc đã xem. Mọi góc và vận tốc chưa xác minh.
- **Alpha** · Cả hai bản cỏ 0 mặt alpha, không blend, không alpha test. Bản B có hai mặt lá cùng nhận sáng, depth write bật. Số fragment đặc vẽ chồng thật và overdraw thông chưa đo. Giữ kiểm tích lũy tại D.

## Chi phí 09.2A → 09.2B

| Góc Medium | Draw chính | Tam giác gửi | Buffer WebGL đã cấp (B) |
|---|---:|---:|---:|
| Bờ | 37 → 38 | 519.890 → 480.907 | 6.621.508 → 4.820.678 |
| Gốc thông | 36 → 39 | 527.812 → 510.469 | 6.619.848 → 4.818.030 |
| Đồng | 18 → 24 | 382.736 → 419.117 | 6.239.768 → 4.591.622 |
| V3 | 63 → 64 | 659.582 → 610.399 | 9.429.928 → 7.665.502 |
| V1 | 43 → 42 | 510.776 → 464.913 | 6.239.208 → 4.375.450 |

- Đếm cả mặt bị loại trong vertex shader. Đồng tăng 33,3% draw chính do nhiều ô gần cùng lọt frustum, tăng 9,5% tam giác. 9 ô, 1.764 cụm trước frustum tại (−29 m, 16,4 m), hiên 4 ô, 635 cụm. Kiểm riêng 16 con trên Low sau đổi ô 12 m, 110 → 111/120 draw gồm pass phụ (bản trước tối ưu khởi tạo Lake-CtkBpJBY). Các đổi khởi tạo giữ số cụm, số ô và bố trí. Không suy từ đó mọi góc đạt trần.
- Tại bờ, 24 texture không đổi, 57 → 59 chương trình. Ma trận và RGB của toàn bộ cỏ 987.848 / 1.485.648 B Low / Medium nếu nạp hết. Buffer theo góc chỉ tính phần đã cấp tại thời điểm đo. GPU pass chính từ EXT_disjoint_timer_query_webgl2, số mẫu hợp lệ 1–5 mỗi góc. Bờ trung vị 13,51 → 13,49 ms, đồng 14,97 → 12,84 ms. V1 và V3 dùng ảnh gốc ở phiên khác, GPU 8,06 → 16,47 và 7,90 → 15,61 ms chỉ tham khảo do khác điều kiện vận hành và ít mẫu. Không suy tăng gấp đôi từ cặp này.
- **Xoay tại bến** · 360° mỗi chiều 8 s. Medium p95 49,9 / 33,4 → 33,4 / 33,4 ms, FPS trung bình 36,93 / 37,80 → 37,30 / 35,18. Low p95 đều 33,4 ms, trung bình 43,66 / 43,16 → 40,29 / 39,71. Giảm 7–8% trên Low, cảnh báo. Không có khung >100 ms trên cặp cuối. Chưa đạt mục tiêu Medium 45 FPS trên đoạn xoay. Theo dõi trong 11.
- **Tải** · V2 lạnh main gửi 2.513 → 2.248,8 ms, nhận phím 2.528,6 → 2.352,5 ms. Reload nhận phím 2.095,3 → 1.496 ms. Transfer 454.106 → 456.507 B, JS mã hóa 446.004 → 448.405 B. Đỉnh rAF khi chọn 4/2/6 từ tay trống lần đầu 66,7 / 33,4 / 49,9 → 66,7 / 33,4 / 50 ms, lặp 50 / 33,4 / 50,1 → 33,5 / 33,4 / 50 ms. Đồng hồ rAF không đo trực tiếp input-to-photon.
- **Thử trước khi chốt** · Lake-CtkBpJBY từng tải lạnh 2.887,5 và 4.074,8 ms, gốc kiểm lại 2.481,9 ms. Bản chẩn đoán tách riêng có lần đợi footer quá 10 s, lần sau đo phần đặt cỏ 283,3 ms, sơn nền 199,4 ms. Giới hạn đoạn đường theo ô, gộp tất cả điểm tối gốc vào kênh G trên CPU. Hai lần thử đặt cỏ 191,4 / 171,6 ms, sơn nền 296,1 / khoảng 70 ms. Dao động đáng kể. Một cặp tải cuối không xác nhận xu hướng. Giữ cảnh báo bundle Vite trên 500 kB.

### P2 · Hiên Medium · xe092b

Cùng tuyến, máy, browser, độ phân giải và DPR như trên, 3 × 60 s mỗi bản. Bảng lấy trung vị của ba kết quả từng lượt, cộng số khung dài, đỉnh lấy lớn nhất. [Dữ liệu từng khung trên 50 ms, heap đầu và cuối](cost.json) ở `p2.rows`. Không dùng lại phép đo khác điều kiện của A thay baseline tại máy.

| Chỉ số | bc55507 | Lake-Db9bK9RB |
|---|---:|---:|
| FPS trung bình từng lượt | 35,19 / 37,48 / 37,44 | 41,29 / 39,66 / 41,22 |
| FPS trung bình / trung vị | 37,44 / 30,03 | 41,22 / 59,88 |
| p95 / p99 / đỉnh (ms) | 33,4 / 50 / 100,1 | 33,4 / 33,4 / 100,1 |
| Khung >50 / >100 ms | 28 / 1 | 24 / 1 |
| Draw mọi pass trung vị / đỉnh | 43 / 89 | 42 / 89 |

Hai khung 100,1 ms kết thúc ở 533,3 ms lượt 2 bản A và 416,6 ms lượt 1 bản B, trong lúc lia đầu tuyến. Không lặp trong hai lượt còn lại ở mỗi bản. CLI cảnh báo từng bản, so theo trung vị số khung >100 ms là 0 → 0. Nhịp màn hình 16,7 / 33,3 ms khiến FPS trung vị nhảy bậc. Chưa có bằng chứng tăng chi phí nghiêm trọng do cỏ trên tuyến này. Không quy mức tăng 10,1% FPS trung bình cho riêng cỏ, không đạt mục tiêu 45 FPS trung bình Medium. Không dùng kết quả này để gỡ cảnh báo [lượt trước của A](../09.2A/README.md). Độ trễ đầu vào chính xác, bước bỏ trong P2 và rò rỉ dài hạn chưa xác minh.

## Nhật ký kiểm thử

PowerShell, `npm.cmd run`, session `grass092b-xe`, một worker cho cả plan, collection và thực thi. Base sạch, không đổi test để chữa lỗi. Các mã run là log cục bộ dưới test-results. Giữ bộ số đo, ảnh và clip tại đây để tra khi log tạm hết hạn.

- **A** · `test:plan` đối chiếu VA-02 một phần, W01/W05, WORLD-01–04, P01/P03/P08, V1/V3, SAVE, FISH và đồng hồ nông trại. `test:plan` và `test:changed -- --baseline --session grass092b-xe --workers 1 --perf P2 --route porch --conditions xe092b` trên bc55507. run-CQsG9e 209,97 s, dùng lại build run-Ujil57, đo mới ba lượt.
- **C** · `test:targeted -- --session grass092b-xe --workers 1 --suite tests/unit/graphics.test.ts --name "grass"` 3 ca và cùng cờ với `--suite tests/browser/surroundings.spec.ts --name "PB-06 W01"` 2 ca. T1/P0, run-ajIR5k / run-AB9bk2 4,67 / 51,09 s, sau tối ưu khởi tạo run-ejgUBY / run-gRxKvL 4,54 / 49,41 s. Đều qua. Kiểm tay production bằng replay và Chromium ở trên.
- **D** · `test:plan`, `test:final --list` và `test:changed` dùng `--session grass092b-xe --workers 1 --perf P2 --route porch --conditions xe092b --task sub-phase --base bc55507 --scope landscape`. T2 Extended/P2 do cảnh dùng chung và Lake.tsx. PB-05A ước lượng 1.458 s từ 79 ca khớp, discovery 105 Chromium gồm 9 độc quyền. run-6RIXds 1.777,55 s, 46 strategy, 271 unit trong 19 tệp, typecheck, lint, build và static qua. 94/96 ca thường qua. PB-03 touch không hiện lời nhắc sau 10 s dù thấy công tắc, PA-04 nhắm ô 03 thay vì 02 sau kéo theo tọa độ cố định. Không thấy cỏ che qua ảnh lỗi.
- **Kiểm lỗi** · T1/P0 `test:targeted` cùng session và workers với `--suite tests/browser/fixtures.spec.ts --name "touch PB-03 H01"` run-BPI1GA 38,99 s và `--suite tests/browser/hands.spec.ts --name "PA-04 a harvest"` run-OXWMOC 25,29 s. Cả hai qua độc lập. Giữ VA02B-02, chưa rõ nguyên nhân.
- **D tiếp** · Chưa có snapshot thành công, lập lại plan và list toàn diff. Cùng cờ và `--reason` ghi hai lỗi, kết quả chẩn đoán và phần còn thiếu. run-ISAD27 688,39 s. Dùng lại 94 ca độc lập và đầu vào hợp lệ, chạy mới 2 ca từng lỗi và 9 ca độc quyền. 105/105 Chromium qua khi tổng hợp. Không coi chẩn đoán là PASS nghiệm thu. Đo mới P2 trên bản B.
- **Kiểm khung dài sau D** · T1/P0, `test:targeted` cùng session, workers và `--fresh --reason` cho hai trường hợp sau. Kết quả chẩn đoán giữ riêng.
  - `--suite tests/browser/cooking.spec.ts --name "07C H10 first"` · Nấu súp lần đầu tại D có 2 khung >100 ms, đỉnh 2.116,6 ms, lặp 66,6 ms. Trang mới run-8V1BL2 34,33 s, đỉnh đầu / lặp 83,4 / 50,1 ms, không tái hiện. Nhận món đúng cả hai lượt.
  - `--suite tests/browser/depth.spec.ts --name "full garden and greenhouse"` · Góc 60 ô chín, 16 con, D p95 83,4 ms, 2 khung >100 ms, đỉnh 133,3 ms, 20,16 FPS trung bình, đỉnh 209 draw dưới trần Medium 220. Trang mới run-Mv9jOY 55,60 s p95 50,1 ms bằng số lịch sử của A, đỉnh 66,7 ms, 22,13 FPS, 95 draw. Góc dừng sau khi đi có thể khác. Đều qua tưới, thu và reload.
  - Chăm gà máy bàn và mobile giả lập tại D mỗi bên một khung >100 ms, đỉnh 116,7 và 166,5 ms. Lịch sử A cũng có một khung mỗi bên. Không thấy mất thao tác. Các ca độc quyền này chỉ có thống kê tổng, chưa tách được thời điểm từng khung hoặc quy nguyên nhân cho cỏ. Giữ theo dõi VA02B-01/02 và H07C-01.
- **E** · Kiểm hash dist, ảnh, clip và review ngoại tuyến. `test:plan -- --mode delta --session grass092b-xe --workers 1`, `test:delta -- --session grass092b-xe --workers 1` cho hồ sơ, `test:report -- --session grass092b-xe`. Không gia hạn PASS.

## Điểm dừng

**VA-02 PARTIAL.** Đủ hình và số đo để chủ dự án duyệt mỹ thuật B. Bờ có cỏ uốn và lớp lá sát nền, tông lạnh tách khỏi đồng cỏ ấm. Dưới thông có khoảng đất hở, kim rụng xen cây nhỏ. Nên xem thêm độ lặp bụi và độ mỏng ở xa khi tự đi qua đồng. Nếu được giao riêng, 09.2C có thể thử một cụm cẩm tú cầu gần đường, kiểm khoảng trống trước biển và đích tương tác, draw, bóng và lớp alpha trước khi tăng số lượng. Không tự mở bước tiếp theo.
