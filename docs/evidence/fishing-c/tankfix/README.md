# PR #56 · Sau khi rà soát bể cá

So với [0b37f7c](https://github.com/longnv99/slow-life-farm/commit/0b37f7c15dab75da48d3e2c8b4627de4575cbafc), hai bản cùng dùng 90 biến thể Blender, [đàn 20 cá thuộc 10 loài](../school/geometry.json), 89,1/100 điểm, Cỡ dễ ngắm và đèn tự động. Ảnh chụp trong game từ hai bản production trên Chromium 156, cùng góc máy và giờ trong từng cặp. Cá vẫn bơi khi chụp.

| Cảnh | Trước | Sau |
|---|---|---|
| Mobile Low · 844 × 390 · V2 lúc 10 giờ | ![Đàn cá ban ngày trước sửa](before-day.webp) | ![Đàn cá ban ngày sau sửa](after-day.webp) |
| Desktop High · 1280 × 720 · V6 lúc 21 giờ | ![Đàn cá ban đêm trước sửa](before-night.webp) | ![Đàn cá ban đêm sau sửa](after-night.webp) |
| Quản lý · 568 × 320 | ![Thiếu số điểm](before-manage.webp) | ![Hiện tổng điểm, thanh sức chứa và số con](after-manage.webp) |

## Tám vấn đề đã xử lý

1. Chặn chạm lặp trong 400 ms khi chuyển cá có mã và cá cũ cùng loài giữa túi và kho. Nút tim ở túi và bể dùng mã cá để tránh bật rồi tắt ngay.
2. Đối chiếu từng biến thể trong 20 lượt gần nhất với số bán, nấu, thả ngay và thả sau khi giữ. Tách cá đang chờ. Chấp nhận lịch sử cũ nằm ngoài 20 lượt. Giữ world v7.
3. Báo đúng lý do khi túi đầy và lấy cá từ kho hoặc bể. Khi đang chờ cất cá, hiện cả cách thả cá nếu được phép.
4. Hiện tổng điểm, thanh sức chứa và số con ở 512 × 320 và 568 × 320, giữ nút quay lại 44 × 44 px và tên trợ năng đã dịch.
5. Auto đo khung hình đang ngắm, bỏ qua lúc quản lý, dừng và ẩn tab. Chọn lưới theo chiều dài hiển thị từng con để tránh tăng chi phí khi lấy bớt cá.
6. Ngừng vẽ và cập nhật bể khi cửa chớp sau che kín. Kiểm tra thêm khi cửa mở một phần, mở hết và khi nhìn từ trong phòng.
7. Tách cá theo vị trí thực sau nội suy, cho từng hàng quay đầu lệch nhịp để bớt chen nhau.
8. Giữ vị trí và pha bơi theo mã cá khi lấy cá ra. Khi thêm cá trong lúc quản lý, chỉ xếp lại cá mới.

## Chi phí ngắm bể đủ 20 con

[Dữ liệu từng khung](frames.json) · Linux, Chromium 156, SwiftShader trên CPU, DPR 1, giả lập cảm ứng 844 × 390. Với Low cố định, bỏ bốn khung đầu rồi lấy 12 khoảng liên tiếp. p95 là mẫu chậm nhất. Đây là chẩn đoán tại góc ngắm, mẫu quá ngắn để kết luận về mức tăng FPS trên thiết bị.

| Chỉ số | Trước | Sau |
|---|---:|---:|
| Tam giác của đàn ở Medium khi bắt đầu ngắm | 33.469 | 5.719 |
| Tam giác của đàn ở Low | 5.719 | 5.719 |
| Lượt vẽ cả đàn / cả bể ở Low | 1 / 3 | 1 / 3 |
| Trung vị lượt vẽ toàn cảnh ở Low | 50 | 50 |
| FPS trung bình ở Low trên CPU Cloud | 0,99 | 1,00 |
| p95 thời gian khung hình ở Low trên CPU Cloud | 1.142 ms | 1.039 ms |

Giảm 82,9% tam giác của **riêng đàn cá mẫu ở Medium**. Khi ngắm, lưới gọn áp dụng dưới 11 cm ở Medium và dưới 15 cm ở Low theo chiều dài hiển thị. High vẫn giữ lưới chi tiết. Cả đàn dùng chung một lượt vẽ kể cả khi trộn hai mức. Ca riêng với Oranda 6 cm ở Low khi giảm từ năm xuống bốn con từng tăng từ 1.560 lên 8.600 tam giác. Sau sửa còn 1.248. Lượt vẽ toàn cảnh Desktop High khi chụp giữ ở 53, chỉ ghi hai khung mỗi bản.

Với Auto, nếu chờ lâu trên Cloud thì cả hai bản đều đã hạ xuống Low trước khi vào bể. Để kiểm đúng chuyển mức, mô phỏng bộ nhớ 8 GB và vào ngắm ngay khi bắt đầu chơi. Trong 13 khung, bản cũ giữ Medium, bản mới chuyển từ Medium xuống Low ở khung thứ 9. Đồng hồ nông trại giữ nguyên ở cả hai bản. Trong tệp dữ liệu, mỗi mục Auto lưu số tam giác của tủ và thủy cảnh, sau đó là đàn cá trong mảng `meshes`. Trường `farm` ghi thời gian phiên chơi.

## Chuyển động

Kiểm 905 bước mô phỏng mỗi đàn, mỗi bước 1/30 giây. So khoảng cách giữa mọi cặp ở tư thế hiển thị bằng thể tích gần đúng. Kiểm riêng giao cắt tam giác phần thân lưới Low sau khi uốn cho hai cặp từng gặp lỗi. Lấy con đầu ra sau 30 bước trong phép thử tạm dừng riêng.

| Đàn 20 con | Số bước xuyên thân của cặp đã biết | Dịch chuyển lớn nhất của cá còn lại khi đang dừng | Bước đầu sau khi tiếp tục |
|---|---|---|---:|
| Neon · #13 và #17 | 14 → 0 | 35,18 cm → 0 | 8,56 mm |
| Hỗn hợp · #16 và #17 | 2 → 0 | 23,94 cm → 0 | 10,23 mm |

Hai trường hợp cũ không còn tái hiện. Phép đo không bao quát mọi tổ hợp, vây dài hoặc hiện tượng hai con ở các độ sâu khác nhau che nhau trong ảnh.

## Kiểm tra có lọc

Phiên `tankfix`, T1/P0, một worker. Lệnh chung `npm run test:targeted -- --session tankfix --workers 1 --suite <tệp> --name "<bộ lọc>"`. Mỗi bộ lọc chạy riêng, thêm `--project chromium` cho trình duyệt.

| Tệp | Bộ lọc đã chạy đạt | Số ca đạt |
|---|---|---:|
| `tests/unit/fishing.test.ts` | `checks recent outcomes`, `allows older outcomes`, `reports the right full bag`, `rejects unknown fields`, `migrates v2`, `FISH-05 preserves pending` | 6 |
| `tests/unit/swim.test.ts` | `aquarium swimming` | 4 |
| `tests/unit/graphics.test.ts` | `Fishing Overhaul meshes` | 8 |
| `tests/browser/fishing.spec.ts` | `FISH-05 mixed legacy`, `FISH-05 individual` | 2 |

- `npm run typecheck`, ESLint với `--max-warnings 0` trên các tệp TS/TSX thay đổi và build production đạt. Vite còn cảnh báo chunk trên 500 kB.
- `npm run test:report -- --session tankfix` ghi 13 lượt, 47,354 giây, 10 PASS và 3 FAIL trước khi chạy ca. Giữ kết quả gốc. `run-G2TEt7` dùng biểu thức ghép bị đọc như chuỗi nên không chọn được ca. Đã tách từng chuỗi. `run-GtCKnR` và `run-BjLu6W` vướng khóa Vite preview. Sau khi xác nhận PID 29708 và 56128 đã dừng và cổng 4173 trống, lưu riêng các khóa cũ. Chạy lại có `--reason` ghi nguyên nhân, hai lượt Chromium `run-vqjiFv` và `run-ihtWb9` đạt.
- Trên bản production kiểm thêm góc ngắm ngày và đêm, màn hình quản lý hai chiều rộng và chuyển mức Auto. Kiểm riêng bố cục hẹp với tiếng Việt, Đức và Pháp, chạm tim liên tiếp chỉ ghi một lần.
- Theo yêu cầu chỉ kiểm phần thay đổi và luồng trực tiếp. Không chạy changed, final, delta, full regression hoặc benchmark diện rộng. Development Acceptance và Release Acceptance giữ PARTIAL. Android, iOS và GPU thật vẫn UNVERIFIED. Trước phát hành cần kiểm độ mượt, nhiệt và chọn cá bằng tay trong bể đầy trên thiết bị thật.
