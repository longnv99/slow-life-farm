# Thường xuân Shamrock ở cửa sổ

[IVY-01 và IVY-02](../../../../phases/13.4-cozy-lantern.md) · [D177](../../../DECISIONS.md#d177) · [Thư viện có thanh kéo](review.html) · [Góc chụp](views.json) · [Chi phí](cost.json) · [Ánh đèn](switches.json)

Đối chiếu `558d433` trên main sau #61 với `e836bd6`. Giữ cây trong chậu đất nung ở phía bàn trà, thân leo theo hai nút buộc rồi rẽ dọc khung gỗ. Năm nhánh chính uốn theo các hướng khác nhau. Các đoạn thân để lộ xen giữa cụm chồi. Không đổi va chạm, kính trượt, rèm, đồng hồ hoặc save.

Để xem ảnh ở kích thước gốc, chọn từng ảnh bên dưới. Để kéo vạch qua lại trên cùng góc, mở `review.html` cùng hai thư mục `before` và `after` từ bản checkout.

| Góc nhìn | Trước | Shamrock |
|---|---|---|
| Hiên lúc 21 giờ · Low | [![Đêm trước](before/mobile-V6-facade.webp)](before/mobile-V6-facade.webp) | [![Đêm sau](after/mobile-V6-facade.webp)](after/mobile-V6-facade.webp) |
| Hiên lúc 10 giờ · Low | [![Ngày trước](before/mobile-V2-facade.webp)](before/mobile-V2-facade.webp) | [![Ngày sau](after/mobile-V2-facade.webp)](after/mobile-V2-facade.webp) |
| Cận cảnh ban ngày · Cao | [![Lá trước](before/desktop-V2-cluster.webp)](before/desktop-V2-cluster.webp) | [![Lá sau](after/desktop-V2-cluster.webp)](after/desktop-V2-cluster.webp) |
| Ghế cạnh radio H05 · Low | [![Ngồi trước](before/mobile-V2-seat.webp)](before/mobile-V2-seat.webp) | [![Ngồi sau](after/mobile-V2-seat.webp)](after/mobile-V2-seat.webp) |
| Mưa lúc 14 giờ · Cao | [![Mưa trước](before/desktop-V5-detail.webp)](before/desktop-V5-detail.webp) | [![Mưa sau](after/desktop-V5-detail.webp)](after/desktop-V5-detail.webp) |

## Kết quả hình ảnh

- **IVY-01** · Đường bao qua năm ngọn từ 14,8% xuống 13,2% khung cửa, gồm khoảng trống giữa dây. Lá non ở ngọn ngả vàng lục, lá già xanh rêu với ba thùy, gân phân nhánh và nếp gấp. Cụm gần xà gỗ dày hơn, đoạn uốn cạnh ô kính có khoảng hở. Phần giữa cửa thoáng.
- **IVY-02, H05** · Ghế mặc định có đúng ba tâm lá ở góc trên trái trên Low và Cao. Mắt ở (−2,222, 1,84, 2,438) m, yaw −39,5°, pitch −0,155 rad. Bến, hồ và radio còn rõ. Kiểm cả hướng đi ngang bàn trà và qua cửa. Khi mưa, lá có hạt nước và vệt sáng. Kiểm biến thiên gió qua uniform chung và ca giảm chuyển động.
- **Đèn** · Trên bản sau ở V6, gọi công tắc phòng và hiên qua `fixtures.use`. Độ sáng truyền tới vật liệu lá từ 1 về 0,050 rồi 0,953 sau bốn khung mỗi lần đổi. Ảnh xác nhận sắc ấm dịu đi khi tắt và trở lại khi bật. Số chương trình shader tại góc này giữ ở 65 sau ba góc V6.
- **Cách chụp** · Chromium 156 trên Cloud, SwiftShader, DPR 1, cảm ứng giả lập 844 × 390 Low và desktop 1366 × 768 Cao. Bản production phục vụ HTTP cục bộ, service worker tắt. Dùng Playwright route trong phiên chụp để đặt pose, cố định tháng 6 và đọc canvas sau lượt vẽ chính. Góc H05 dùng thông số ghế trong layout, gọi hành động ngồi và đặt tiến trình tựa lưng ở cuối. Không đóng gói công cụ này vào game. Ảnh Low chụp sau lần tỉa cuối. Dùng lại ảnh Cao của `bff12f4` sau khi đối chiếu hình học, vì bước cuối chỉ tỉa lá trên Low. Cả 17 cặp ảnh trùng ma trận camera, tháng và FOV 70°. Chuyển động gió, mèo và côn trùng có thể lệch giữa hai lần chụp.
- **Phạm vi** · Đã rà 7 cặp V2 và 3 cặp V6 trên Low, 5 cặp V2 và 2 cặp V5 trên Cao. Giữ năm cặp vì mỗi góc kiểm một yếu tố riêng, kèm SHA-256 trong `views.json`. Không thấy lỗi JavaScript hoặc WebGL ở các lượt này. Nhánh mảnh có thể khó phân biệt với nền gỗ khi nhìn xiên từ xa trên Low.

## Chi phí riêng của cây và chậu

| Chỉ số | Trước | Sau |
|---|---:|---:|
| Lá instanced trên Low | 52 | 68 |
| Lá instanced trên Vừa và Cao | 52 | 102 |
| Lượt vẽ mỗi lần cây xuất hiện | 2 | 2 |
| Atlas sRGB, px | 256 × 256 | 256 × 256 |
| Tam giác Low | 3.052 | 2.626 |
| Tam giác Vừa | 6.260 | 6.208 |
| Tam giác Cao | 6.620 | 6.568 |
| Bộ đệm Low, byte | 107.704 | 95.516 |
| Bộ đệm Vừa, byte | 175.176 | 160.432 |
| Bộ đệm Cao, byte | 188.472 | 173.728 |

Tính đủ số bản sao lá. Bộ đệm gồm chỉ số, thuộc tính đỉnh, thuộc tính instance, ma trận và màu từng lá, chưa tính atlas, bản sao GPU hay bộ nhớ tạm. Đo trực tiếp trên hình học dựng theo từng mức, kiểm lại Low và Cao trong game. Atlas bốn ô giữ nguyên độ phân giải. Dùng đèn hiện hữu và ánh sáng chính cho mặt sau của lá. Khoảng cắt 18 m ở Low, 32 m ở Vừa và Cao giữ nguyên.

Lần đầu chia mỗi cuống thành một ống riêng, bộ đệm Low lên 116.136 byte. Đã chuyển sang dựng tất cả cuống thuôn trong một lưới rồi gộp với chậu và thân. Dùng khoảng cách có dấu từ gốc lá để gió không kéo rời cuống. Bổ sung kiểm tra vị trí, hệ số gió tại điểm nối và giao điểm của gân lá với hàng đỉnh trên cả ba mức.

Bản thử `bff12f4` giữ 102 lá ở cả ba mức. Trên Low, nhiều lá nhỏ che nhau cạnh khung gỗ. Khi dựng cây, ước lượng tâm lá trong mặt phẳng cửa, bỏ 34 lá bị chồng và tăng kích thước một số lá còn lại 13,5%. Giữ các ngọn rủ tự do và thứ tự lấy mẫu màu, độ nghiêng khi Auto đổi mức. So với main, Low giảm 14,0% tam giác và 11,3% dung lượng bộ đệm của cây và chậu.

Để tách chi phí riêng, dùng cùng camera Low và nguồn sáng, chỉ vẽ lớp chứa cây và chậu. Tắt cập nhật bóng trong phép đo, đọc một pixel sau mỗi lần vẽ để chờ hoàn tất. Làm nóng năm cặp rồi đo 24 cặp, luân phiên thứ tự hiện và ẩn. Trung vị chênh lệch mỗi cặp trên SwiftShader là 4,35 ms trên main, 6,25 ms ở bản thử và 4,60 ms sau khi tỉa. Mức tăng 0,25 ms so với main đi kèm tán lá lớn hơn và hiệu ứng ánh sáng mới. Đây là phép đo chẩn đoán riêng, gồm đồng bộ CPU và trình kết xuất. Xem các trường `isolated` và `lowPilot` trong `cost.json`.

## Chi phí tại cửa sổ trên Low

| Lượt | Khoảng khung | FPS | p50 ms | p95 ms | p99 ms | Draw | Tam giác | JS heap MiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Trước 1 | 25 | 0,829 | 1.180,7 | 1.394,3 | 1.408,0 | 80 | 680.168 | 45,55 |
| Trước 2 | 21 | 0,676 | 1.462,3 | 1.615,9 | 1.974,7 | 80 | 680.168 | 45,59 |
| Trước 3 | 24 | 0,783 | 1.254,8 | 1.394,4 | 1.430,9 | 80 | 680.168 | 45,64 |
| Sau 1 | 24 | 0,796 | 1.237,8 | 1.363,2 | 1.372,5 | 80 | 679.742 | 45,58 |
| Sau 2 | 23 | 0,759 | 1.314,4 | 1.346,0 | 1.378,9 | 80 | 679.742 | 45,64 |
| Sau 3 | 21 | 0,699 | 1.400,4 | 1.570,7 | 1.669,8 | 80 | 679.742 | 45,50 |
| **Trước, trung vị** | 24 | 0,783 | 1.254,8 | 1.394,4 | 1.430,9 | 80 | 680.168 | 45,59 |
| **Sau, trung vị** | 23 | 0,759 | 1.314,4 | 1.363,2 | 1.378,9 | 80 | 679.742 | 45,58 |

Ba lượt mỗi bản, so trung vị từng chỉ số. FPS giảm 3,0%, thời gian khung p95 giảm 2,2%. Dao động giữa các lượt lớn hơn cả hai chênh lệch này. Dùng lại cả ba lượt của main đã đo khi thử bản 102 lá. Đo mới ba lượt sau khi tỉa còn 68 lá trên Low. Cả sáu lượt đều có 105 geometry, 22 texture và 61 chương trình shader. Trong mỗi lượt, draw, tam giác và JS heap là trung vị các khung. Heap V8 sau GC cuối lượt 20,69 → 20,67 MiB. Mỗi mẫu có dưới 100 khoảng khung nên p99 là giá trị lớn nhất. Tất cả khoảng khung đều trên 100 ms với SwiftShader ở cả hai bản. Không dùng số đo này để kết luận FPS của điện thoại hay đóng P1 phần cứng.

Chỉ đối chứng góc từ hiên nhìn vào cửa sổ V2, camera (−1,06, 2,13, −0,81) m. Mỗi lượt mở Chromium mới, nhấn Chơi, bỏ qua thức dậy, đợi HUD và đặt góc nhìn. Đợi 4,8 giây rồi thu gom rác qua CDP. Ghi ít nhất 30 giây liên tục giữa các lần kết thúc vẽ khung hình, thu gom rác lần nữa khi xong. Không ghi hình trong cửa sổ đo. `rows` lần lượt ghi khoảng thời gian khung (ms), draw calls và tam giác của lượt vẽ chính từ Three.js, heap JS (byte). Thời gian gồm cả chi phí các lượt phụ. FPS tính theo tổng thời gian, phân vị dùng nearest rank.

Hai bản có 150 tệp dist. Tổng số byte 73.883.280 → 73.886.503. Tổng JS và CSS gzip mức 6 tăng 1.316 byte. Trung vị từ lúc bắt đầu tải trang tới khi HUD hiện là 15,446 → 15,499 giây. Mốc này gồm cả khởi tạo trò chơi, bấm Chơi, bỏ qua thức dậy và chờ giao diện trên SwiftShader. Không đại diện thời gian tải qua mạng. Không thêm request ảnh hay dependency. Vite vẫn cảnh báo chunk trên 500 kB.

## QA có lọc · shamrock

Dùng `npm run test:targeted -- --session shamrock --workers 1` với từng bộ lọc bên dưới. 10 ca riêng biệt đạt.

| Bộ lọc | Kết quả |
|---|---|
| `--suite tests/unit/graphics.test.ts --name "ivy"` | 5 ca khung cửa và chỗ ngồi. Đạt ở bản thử và kiểm lại sau tinh chỉnh |
| `--suite tests/unit/graphics.test.ts --name "tracks wind direction, reduced motion"` | 1 ca gió và giảm chuyển động |
| `--suite tests/unit/world.test.ts --name "13.4"` | 2 ca va chạm chậu và lối đi |
| `--suite tests/unit/fixtures.test.ts --name "H05 window-seat"` | 1 ca ngồi và đứng dậy |
| `--suite tests/unit/fixtures.test.ts --name "keeps the central ray between glazing bars"` | 1 ca tầm nhìn qua kính |

- `npm run test:report -- --session shamrock` ghi 7 lượt đạt, 20 lần unit đạt tính cả hai lượt kiểm lại 5 ca thường xuân, tổng 28,589 giây. Không có lượt browser trong runner. Các kiểm tra trực quan bằng Playwright tách riêng.
- `npm run build`, `npm run typecheck`, `npx eslint --max-warnings 0 $(git diff --name-only 558d433 -- src tests)` và `git diff --check` đạt.
- Lượt chụp mốc đầu không tìm được ghế cố định trong danh sách vật cản động. Đã sửa kịch bản chụp, giữ cửa sổ đo hoàn tất trước đó và chụp lại với đúng thông số ghế. Chromium chặn mở trực tiếp trang so sánh bằng `file://`. Phục vụ thư mục cục bộ qua HTTP, kiểm tải đủ mười WebP, chuyển góc, bật ba chế độ và điều chỉnh thanh kéo bằng phím ở chiều rộng 390 và 1.366 px. Không tràn ngang.
- Kế hoạch `npm run test:plan -- --session shamrock --task fix --base 558d433 --scope landscape --perf P1 --route porch --conditions shamrock --workers 1` thêm `--baseline` ở A (T2 Standard), bỏ cờ này ở D (T2 Extended). Theo yêu cầu chỉ QA phần ảnh hưởng, không chạy changed, delta, full regression hay benchmark toàn dự án.
- **Nghiệm thu** · Phạm vi sửa IVY-01/02 đủ để xét gộp với CI xanh. Giữ Development và Release của 13.4 ở mức PARTIAL. Đo phần mềm không xác nhận GPU, nhiệt, pin hay cảm ứng thật. Trước phát hành cần kiểm trên GPU đích và Android/iOS, nhất là độ rõ của lá mảnh ở xa khi trời mưa.
