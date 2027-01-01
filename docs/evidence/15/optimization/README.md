# Tối ưu Đà Lạt in Bloom · PR #61

[Quyết định D176](../../../DECISIONS.md#d176) · [Ảnh và QA lượt đầu](../README.md) · [Mẫu trước và sau](performance.json) · [Hình học](geometry.json) · [Các góc chụp](views.json)

Mốc so sánh là `d0d8b94` trên chính PR #61. Cùng mã mô phỏng, không thay vị trí, mật độ hoa, thiết lập chất lượng, tương tác hay world v8. Chủ dự án cho phép xét gộp riêng với QA có lọc trên Cloud. Phần cứng và phát hành còn UNVERIFIED.

Bản đo sau tối ưu là `d30ccc1`. Trên Low, bộ đệm của 12 cụm giảm 29,5%. Mỗi khung tại hiên bớt hai lệnh vẽ khi không cập nhật gương (35 → 33), ba lệnh khi có gương (62 → 59). PSS toàn trình duyệt cuối lượt thấp hơn 2,78 MiB. Thời điểm phát lệnh vẽ đầu sớm hơn 87 ms. Thời gian đến HUD dao động theo cách đo, chưa kết luận người chơi chờ ít hơn.

Ở mức Vừa, hai loại khung lần lượt giảm 37 → 35 và 67 → 64 lệnh. Tỷ lệ khung có gương vượt nửa mẫu (14/29 → 16/31) nên trung vị toàn lượt tăng. Low cũng có tỷ lệ cập nhật gương cao hơn (10/43 → 12/48). Đây là yếu tố làm tăng cả số tam giác trung bình. Ở mức Vừa, PSS cuối lượt tăng 6,39 MiB và p95 tăng 24,5 ms dù bộ nhớ ngoài heap giảm 1,50 MiB. Mỗi cấu hình chỉ có một cửa sổ lấy mẫu khung mỗi bản, chưa đủ để quy các chênh lệch nhỏ này cho mã mới.

## Cảnh thực ở cùng góc nhìn

| Trước | Sau |
|---|---|
| ![Cẩm tú cầu Low](before-mobile-V2-head.webp) | ![Cẩm tú cầu Low](mobile-V2-head.webp) |
| ![Hồng, păng xê và lồng đèn](../mobile-V2-porch.webp) | ![Hoa hiên Low](mobile-V2-porch.webp) |
| ![Dương xỉ](before-mobile-V2-ferns.webp) | ![Dương xỉ](mobile-V2-ferns.webp) |
| ![Mai anh đào dưới mưa](../desktop-V5-cherrywide.webp) | ![Mai anh đào dưới mưa](desktop-V5-cherrywide.webp) |

Đã xem 23 cặp ảnh V2 ban ngày ở Low và 18 cặp V5 mưa ở Vừa. Dùng cùng [tọa độ và tháng](../views.json), cố định ngày và đặt camera bằng Playwright route chỉ trong phiên chụp trên bản production. Cả 41 cặp trùng ma trận, FOV và tháng. Không thấy mất cụm, hở cánh, đen atlas hay che tầm nhìn từ hiên, cửa kính hoặc bến. Không có lỗi JavaScript hay WebGL trong các lượt chụp.

Trong `views.json`, `rgbMAE` và `p95` là trung bình và phân vị 95 của sai khác tuyệt đối từng kênh RGB trên ảnh WebP đã giải mã, thang 0–255. Chênh lệch trung bình cao nhất ở dương xỉ cạnh mặt hồ động (4,792 Low và 5,623 Vừa). Đã xem kỹ cả hai cặp. Gió, mặt nước, hoạt ảnh, nén ảnh và độ chính xác thuộc tính có thể làm khác pixel. Các cặp `draw` và `triangles` là ảnh chụp tức thời của lượt vẽ chính toàn cảnh, có vật thể động. Phép kiểm hình học bên dưới tách riêng phần cây.

## Chi phí trên toàn khung hình

| Chỉ số | Low trước | Low sau | Vừa trước | Vừa sau |
|---|---:|---:|---:|---:|
| Số khoảng khung | 43 | 48 | 29 | 31 |
| FPS phần mềm | 1,430 | 1,586 | 0,956 | 1,002 |
| p95 (ms) | 859,5 | 746,6 | 1.201,0 | 1.225,5 |
| Draw trung bình | 41,28 | 39,50 | 51,48 | 49,97 |
| Draw trung vị | 35,0 | 33,0 | 37,0 | 64,0 |
| Draw tối đa | 62 | 59 | 67 | 64 |
| Tam giác trung bình | 601.109 | 609.270 | 763.636 | 780.331 |
| PSS Chromium sau GC cuối (MiB) | 576,81 | 574,03 | 613,55 | 619,94 |
| JS dùng sau GC (MiB) | 21,26 | 21,28 | 22,27 | 22,23 |
| Bộ nhớ ngoài heap V8 sau GC (MiB) | 25,98 | 24,85 | 28,90 | 27,40 |
| JS heap trung vị trong lượt (MiB) | 47,68 | 46,49 | 51,39 | 49,73 |

### Lúc mở game

| Chỉ số | Low trước | Low sau | Vừa trước | Vừa sau |
|---|---:|---:|---:|---:|
| Đến thao tác vào game (ms) | 360,9 | 327,9 | 374,3 | 304,3 |
| Đến lệnh vẽ đầu tiên (ms) | 1.923,0 | 1.836,0 | 2.203,6 | 1.888,9 |
| Từ nhấn chơi đến lệnh vẽ đầu (ms) | 1.564,7 | 1.508,1 | 1.829,3 | 1.584,6 |
| Đến HUD (ms) | 11.308,5 | 11.492,7 | 18.547,1 | 12.000,4 |
| Số lần link chương trình đến HUD | 60 | 59 | 67 | 65 |
| Byte gửi qua bufferData đến HUD | 11.878.092 | 11.255.380 | 12.584.606 | 11.797.882 |
| Tài nguyên tới HUD (byte) | 5.560.668 | 5.563.446 | 5.536.486 | 5.538.628 |

So sánh Chromium 156 trên Cloud, ANGLE Vulkan SwiftShader, HTTP tĩnh cục bộ trên hai cổng riêng. V2 17/12, 10 giờ, DPR 1. Low 844 × 390 giả lập touch và Vừa 1152 × 648. Không so trực tiếp PSS với lần đầu tiên trên main vì lần này đã gọi GC.

- Mỗi bản có ba lượt mở Low bằng trình duyệt mới, lấy trung vị từng chỉ số. Vừa có một lượt mỗi bản. Không dùng service worker, chọn chơi, bỏ qua thức dậy và chờ thanh công cụ hiện ra. Lệnh vẽ đầu là thời điểm trình duyệt nhận draw đầu trên canvas đã gắn DOM. Lúc HUD xuất hiện có cả thời gian tự động hóa. Tài nguyên tính bằng tổng `encodedBodySize` các mục resource. Âm thanh tải theo nhu cầu.
- Lượt đầu ở từng cấu hình đi tiếp tới Đặt lại góc nhìn P07, đợi ít nhất 4,2 giây. Dùng CDP thu gom rác trước và sau cửa sổ đo ≥30 giây đứng yên tại hiên. Lượt hai và ba Low kết thúc sau khi HUD hiện và đã đo RAM sau GC ở thời điểm này. Không quay clip trong phép đo.
- Mỗi hàng `rows` lần lượt ghi ms, lệnh vẽ WebGL2, tam giác và byte JS heap. Đếm cả draw instanced và pass phụ. Tỷ lệ khung vẽ gương có thể khác giữa hai lượt, ảnh hưởng trung bình. FPS tính theo thời gian tổng và số khoảng khung. p95 dùng nearest rank. PSS cộng `smaps_rollup` của 8 tiến trình Chromium. Bộ nhớ ngoài heap lấy từ `Runtime.getHeapUsage.backingStorageSize`. Các cột RAM có thể trùng nhau, không cộng lại.
- Hai bản có 150 tệp. Tổng dist 73.880.820 → 73.883.280 byte, JS và CSS gzip mức 6 tăng 1.034 byte. Không có request tài nguyên mới. Vite vẫn cảnh báo chunk lớn hơn 500 kB.

### Đối chứng khi vào game trên Low

[Thêm sáu lượt mở](boot.json) theo thứ tự trước–sau, sau–trước, trước–sau, mỗi lượt dùng Chromium mới. Bỏ bộ đếm WebGL, dùng MutationObserver trong trang để nhấn bỏ qua ngay khi có nút và đánh dấu HUD khi thanh công cụ hiện. Cả sáu lần đều vào game, không có lỗi console hoặc ngoại lệ.

| Trung vị (ms) | Trước | Sau |
|---|---:|---:|
| Từ `farm:enter` đến `farm:frame` sau lượt vẽ chính đầu | 2.937,1 | 2.925,2 |
| Từ thao tác Chơi đến HUD trong trang | 6.710,3 | 6.528,2 |

Đồng hồ trong trang cho chênh lệch −182,1 ms tới HUD, trong khi Playwright ghi nhận +184,2 ms tính từ điều hướng ở bảng trên. Hai phép đo khác mốc đầu và thời điểm bấm bỏ qua. Trong lượt đối chứng, khoảng từ Chơi tới HUD hai bản chồng lấn (6.608–6.772 và 6.387–6.818 ms). Không dùng chênh lệch nhỏ này làm cam kết giảm thời gian tải.

## Kiểm hình học và tối ưu

- Ghép mai anh đào với phượng tím, hiên với dương xỉ, cúc cạnh kho với dã quỳ ở khúc cua, sao nhái với đồng tiền. Cắt theo từng vùng trước khi chọn dải chỉ số liền nhau cho camera chính hoặc gương. Không viết lại đỉnh hoặc chỉ số theo khung. Chuyển màu và thông số chuyển động sang FP16, pháp tuyến sang SNORM16. Dùng chung bộ đệm vị trí cho trục không hoạt động. Không lập UV tạm cho cây không dùng atlas.
- Trong Node, dựng lại 12 cụm từ bản trước và sau bằng cùng Three.js, giả lập Canvas 2D. So sánh lần lượt tất cả vị trí, UV, trục co của hoa theo mùa và chỉ số tam giác sau khi bù độ lệch giữa hai phần. Giữ nguyên 56.515 đỉnh và 51.341 tam giác Low, 75.079 đỉnh và 68.864 tam giác Vừa. Chênh lệch tuyệt đối tối đa sau giải nén dưới 0,000016 cho pháp tuyến, 0,00098 cho màu tuyến tính và 0,00049 cho thông số cánh.
- Số byte thuộc tính và chỉ số của riêng 12 cụm, chỉ đếm một lần khi dùng chung, giảm từ 4.032.710 xuống 2.842.566 ở Low và từ 5.349.264 xuống 3.770.344 ở Vừa. Chưa tính atlas, staging hay bản sao trên GPU.
- Dùng 35 pose V2 tại [lượt trước](../views.json), camera đứng yên FOV 70°, aspect riêng, near 0,03 m và far 300 m. Mỗi góc đều giữ nguyên số tam giác của 12 cụm sau cắt. Tổng draw riêng các cụm qua 35 góc giảm 122 → 90 ở Low và 115 → 85 ở Vừa. Tại hiên giảm 5 → 3. Số này tách khỏi bộ đếm toàn game.
- Ba lưới instanced dùng chung chương trình shader, phân biệt chế độ bằng uniform. Hai ảnh da vật nuôi và cá khởi tải cùng nhóm mô hình khi mở cảnh. Trì hoãn vẽ hai atlas đến khi đã xếp hàng biên dịch shader, hoàn thành trước khung đầu.

## Kiểm tra có lọc · bloomperf

- Lập kế hoạch bằng `npm run test:plan -- --session bloomperf --task fix --base d0d8b94 --scope landscape --perf P2 --route porch --conditions bloomperf --workers 1`. Bước A thêm `--baseline` (T2 Standard), D xem lại cùng lệnh không có cờ này (T2 Extended do diff renderer). Hai lượt chỉ lập kế hoạch. Theo yêu cầu kiểm phần ảnh hưởng và ngoại lệ trong AGENTS.md, không chạy changed, delta hay full regression.
- Dùng `npm run test:targeted -- --session bloomperf --workers 1` với từng bộ lọc sau. Tổng 27 ca unit riêng biệt và một ca Chromium đạt.
  - `--suite tests/unit/graphics.test.ts --name "VA-02"` đạt 14 ca, vẫn đạt 14 sau khi hợp nhất shader. Sau khi thêm kiểm bit NaN/Inf cho FP16, kiểm lại riêng `--name "VA-02 BLOOM-15"` đạt 3 ca.
  - `--suite tests/unit/butterflies.test.ts --name "13.3"` đạt 13 ca sau khi ghép lưới. Không thay dữ liệu chỗ đậu trong bước tinh chỉnh shader.
  - `--suite tests/browser/loading.spec.ts --name "spawn waits for Lake"` kiểm đợi Lake, khôi phục và khung chính trước HUD. Lần đầu FAIL trước khi chạy trình duyệt do khóa Vite preview của PID 14271 đã ngừng. Xác minh tiến trình zombie, cổng 4173 đã đóng, lưu riêng khóa cũ. Chạy lại với `--reason "Vite lock of defunct PID 14271 archived after checking port 4173 is closed. Verify actual HUD and loading flow."` đạt một ca trong 42,2 giây.
- `npm run test:report -- --session bloomperf` giữ 5 lượt PASS và 1 FAIL, 44 lần unit đạt tính cả kiểm lại, 1 ca browser đạt, tổng 62,049 giây. Các lượt chụp và đo thủ công ở trên tách khỏi runner.
- Lượt thử shader đầu bị timeout trước HUD. Thuộc tính floret thêm vào cả hoa trang trí tĩnh làm sai bố cục khi ghép với đồ nội thất. Giới hạn thuộc tính ở ba lưới instanced, bổ sung kiểm thử bộ đệm dùng chung và bố cục các vật trang trí. Đã vào game được trong các lượt đo cuối.
- `npm run build`, `npm run typecheck`, `npx eslint --max-warnings 0 $(git diff --name-only d0d8b94 -- src tests)` và `git diff --check` đạt. Đã rà diff, ảnh và dữ liệu của BL-01–07. Development PARTIAL và Release UNVERIFIED vẫn giữ riêng với quyết định gộp.

## Phạm vi còn lại

Số liệu SwiftShader và camera touch giả lập chỉ phục vụ đối chứng. Không suy ra FPS trên GPU đích, nhiệt độ, pin, VRAM hoặc độ trễ cảm ứng thật. Theo D176, bỏ qua P2 porch và kiểm Android/iOS trong quyết định gộp PR #61. Các kết quả đó vẫn cần cho phát hành. Hàng đợi cũ của lượt đầu chỉ áp dụng với nguồn cũ.
