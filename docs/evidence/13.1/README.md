# 13.1 · Black Cat Companion · Mèo tam thể

[Phạm vi và cách chơi](../../../phases/13.1-black-cat-companion.md) · [Quyết định D164](../../DECISIONS.md#d164) · [Xem clip có tiếng](bug.mp4) · [Xem ngoại tuyến](review.html)

## Trong game

[Calico Cat của AaronRydning](../../ASSET_MANIFEST.md#131--calico-cat) theo CC BY 4.0, giữ nguyên họa tiết lông trắng, cam và đen theo lựa chọn của chủ dự án. Dùng lưới đã tối ưu với bộ xương và chuyển động tạo riêng. [Ảnh khi chạy tới](walk.webp).

| Nhận nuôi trên máy tính | Mèo cạnh gối, cảm ứng ngang 844 × 390 |
|---|---|
| ![Đặt tên Mực](adopt.webp) | ![Ghế khi trời mưa](mobile.webp) |

| Nhảy lên đệm | Quay lại nhìn | Vuốt đầu |
|---|---|---|
| ![Bật lên](jump.webp) | ![Gặp mắt](sit.webp) | ![Chạm đầu](pet.webp) |

![Mèo ngủ khi radio đang phát](radio.webp)

Hai ảnh đầu từ bài Playwright trên bản production. Cảnh mưa còn lại từ bản Vite production có bộ ghi tạm, cùng cảnh, ánh sáng, vật liệu và chuyển động trong game. Bản ghi chuẩn bị quan hệ đã nhận nuôi, đặt người chơi trước ghế, dùng lệnh ngồi, phát radio, mô phỏng xoay nhìn rồi vuốt. Góc nhìn thay đổi theo thao tác ghi hình, game không tự quay. Không thêm mã quay phim hay tài sản QA vào bản phân phối.

Dựng clip ở 18 hình/giây theo thời gian mô phỏng, không phải số FPS của máy. Ghép tiếng lấy từ Web Audio trong game vì đồng hồ radio chạy theo thời gian thực. Đoạn cuối giữ ảnh bảng điều khiển khi radio đang phát. Bài [Peace của HoliznaCC0, CC0 1.0](../../ASSET_MANIFEST.md) lấy từ thư viện radio có sẵn trong repo. Bản ghi có mưa và tiếng rừ rừ. Không thay playlist.

Bộ ghi thử yêu cầu `playing` đúng trong cả 203 khung chuyển động. Chỉ 201 khung đạt điều kiện này. Hai khung 248–249 sau khi vuốt trả về `false`, từ khung 250 lại phát và kết thúc với bài Peace. Trong lúc vuốt không có mẫu nào báo ngừng. Thời gian ghi thật dài hơn bài nhạc 172 giây, chế độ lặp một bài. Trạng thái này phù hợp với [lúc phát lại](../../../src/audio/radio.ts) chờ `media.play()`. Không có mẫu `pending` để xác nhận nguyên nhân. Giữ đủ khung và [ghi lại số đo](cost.json), không tính phép kiểm liên tục này là PASS. Âm thanh đã đồng bộ riêng trong video không dùng để đánh giá khoảng ngắt khi lặp bài.

Ảnh mẫu đặt đầu mèo sát quần jeans, đuôi ôm hông và khay ở bên phải. Bản dựng dời khay 49 cm dọc đệm, giữ góc tự do, kính và điểm mắt 11.7B. Từ góc nhìn dọc ghế, khay ở sau mèo, thấy thêm nội thất và mèo chiếm ít khung hình hơn ảnh mẫu. Bug trên trang GitHub của chủ dự án gợi ý tên, đuôi dựng và thói quen theo dõi phao. [Góc cũ từ 11.7B](../11.7b/README.md).

## Phạm vi chạy

Base `bfc2f5ff99b546a724701427442c97744683ba20`, nhánh `feature/13.1-black-cat-companion`. Phiên `cat131`, Node 24.22.3, Chromium 156.0.8078.79, WebGL 2 phần mềm Mesa llvmpipe qua ANGLE trên Cloud. Dùng wrapper cục bộ giống [ghi hình 11.7](../11.7/README.md) cho cả phát hiện renderer và bài trình duyệt. Runner báo `hardware:false`.

Theo yêu cầu chỉ kiểm thay đổi, mỗi dòng dùng `npm run test:targeted -- --session cat131 --workers 1 --suite <tệp> --name '<bộ lọc>' --reason '<lý do>'`. 36 ca unit và 2 ca Chromium đạt ở các lượt hợp lệ. T1/P0 cho từng lượt, một worker, không tự retry. Đối chiếu chi phí riêng bên dưới. Mã sau `run-` giúp đối chiếu nhật ký cục bộ trong `test-results/`. Không cộng trùng ca chạy lại.

| Tệp trong tests/unit | Bộ lọc | Số ca | Lượt |
|---|---|---:|---|
| cat-bond.test.ts | 13.1 cat | 4 | PV3KRQ |
| migration.test.ts | upgrades exactly once without changing | 5 | 28YMBH |
| i18n.test.ts | every catalogue has the same nonempty entries | 1 | jQXOjV, EqsFJB |
| lakeside.test.ts | 11.7 standing targets | 2 | vMGTj2 |
| lakeside.test.ts | 11.7 window lens | 8 | 9iwtHs |
| lakeside.test.ts | 11.7 tea | 2 | JDK1l8 |
| cat-model.test.ts | cat model | 3 | Pr7ldB trên mẫu cũ, G0S9uo trên mẫu tam thể |
| cat-navigation.test.ts | 13.1 cat | 6 ban đầu | 1Z9Yto, 4 đạt và 2 lỗi đã kiểm lại |
| cat-navigation.test.ts | 13.1 cat yields, 13.1 cat runs, 13.1 cat waits before joining | 3 đã tính ở trên | DL0qHM, 3yKyzO, Nt3Gks |
| cat-navigation.test.ts | 13.1 cat keeps the flower | 1 | IEzpMV |
| cat-interaction.test.ts | 13.1 cat | 4 ban đầu | TNmg2c, 3 đạt và 1 lỗi đã kiểm lại |
| cat-interaction.test.ts | 13.1 cat purr, 13.1 cat reserves, 13.1 cat responds | 3 đã tính ở trên | pxmqOO, 7aBCbX, YpryWY |

### Lỗi phát hiện và kiểm lại

- Cửa dừng khi mèo lùi vào đường quét. Tính lối thoát trên cả cung cửa. Thêm kiểm tra đặt khay hoa lên vị trí mèo và đặt lại sau khi mèo đi.
- Phép đo khoảng dừng lấy mẫu khi mèo còn giảm tốc. Đo tại trạng thái quan sát sau khi chạy đón. Lượt `lKMVIx` sau đó cho thấy mèo chậm tránh mưa. Giảm thời gian chào khi mưa hoặc đêm, tính đường tránh người ngay từ đầu.
- Kiểm tra nhảy ở `kvHEvb` bắt được sai số quay khoảng 4 × 10⁻¹⁶ radian khi bay. Khóa hướng sau khi căn chân, `zkHLlB` qua. Kiểm lại sau khi chỉnh chỗ tiếp đất gần gối hơn.
- Đỉnh tín hiệu rừ rừ trước mixer vượt 1. Giảm biên độ nguồn và kiểm lại đầu, cuối, đỉnh chu kỳ. Typecheck phát hiện thiếu đối số nhấn trong fixture ghế, đã bổ sung.
- Các lượt kiểm góc ghế và model ban đầu cho kết quả xanh trong Vitest nhưng bị runner loại vì đầu vào thay đổi. Không tính các lượt `qf5400` và `8gGO4K`.
- `tests/browser/companion.spec.ts` với bộ lọc `13.1 desktop` kiểm world v6 cũ qua IndexedDB thật, ăn, vuốt, tên gợi ý, đổi tên, bản trước và gọi. Lần `xHqVR3` bấm khi hộp thoại vừa đóng, mã mục tiêu chưa khôi phục. Chờ xác nhận của game sau mỗi thao tác. `EEMCcj` đạt.
- Cùng tệp với `13.1 landscape Low` ở 844 × 390, bật cảm ứng. Dùng phím và chuột để đến ghế, chạm để ngồi, mở/phát/đóng radio, vuốt đổi hướng, vuốt mèo, uống trà và đứng lên. Kiểm trạng thái ẩn, khóa thao tác dùng tay, tình trạng phát của phần tử media, hướng nhìn và độ thân thiết lưu. Lượt `bK3X65` dừng ở kiểm liên kết tài liệu đang viết, `A2pHK3` dừng ở khóa preview của tiến trình đã thoát. Playwright `x2VR9Q` qua nhưng runner loại kết quả vì đầu vào thay đổi. Lượt ổn định `fHEv1o` đạt, 210,9 giây cả runner.

### Đổi sang mẫu tam thể sau `130ffed`

- Giữ cùng phiên và bộ lọc. Chỉ chạy 3 ca model, 1 ca bảng dịch và 2 luồng trình duyệt trực tiếp dùng mẫu mới. Các ca còn lại ở trên là kết quả ban đầu của 13.1. Không đổi thuật toán tìm đường hoặc dữ liệu lưu khi thay model.
- Khi xem tư thế, phát hiện đuôi xoắn khi dựng thẳng, chân bị kéo lệch lúc cuộn. Giữ hướng xoay liên tục dọc đuôi, căn lại khớp chân và hông. Kiểm lại điểm chạm tay, thở và dụi đầu. Ca mới kiểm UV, tổng trọng số, chỉ số xương và biên biến dạng của lưới thực ở năm tư thế. ESLint phát hiện bốn giá trị khởi tạo dư, đã bỏ và kiểm lại riêng tệp.
- `tests/browser/companion.spec.ts`, `13.1 desktop` đạt ở `2ctzxf` trong 62,1 giây. `13.1 landscape Low` đạt ở `IuXSLh` trong 200,8 giây. Cả hai dùng bản dựng mới và một worker.

## Chi phí tăng thêm

Hai bản Vite production cùng cấu hình, không tính ảnh và clip review. Nén từng tệp bằng gzip mức 6. JSON là tổng chín bảng tải riêng, mỗi người chơi chỉ tải ngôn ngữ cần dùng. So sánh khi dựng một khung hình đứng yên ở ghế, Low 960 × 540, sau khi tài nguyên đã nạp. Trong cùng tick, render cảnh chính một lần ẩn và một lần hiện nhóm mèo, giữ nguyên vật thể khác. Dùng bộ đếm Three.js, không tính các lượt phản chiếu.

| Hạng mục | Trước | Sau | Chênh lệch |
|---|---:|---:|---:|
| JS + CSS (B) | 1.981.949 | 2.016.150 | +34.201 |
| JS + CSS gzip (B) | 596.444 | 609.061 | +12.617 |
| Bảng ngôn ngữ gzip (B) | 164.547 | 168.078 | +3.531 |
| Phông chữ (B) | 497.504 | 501.568 | +4.064 |
| Lưới + màu lông (B) | 0 | 207.214 | +207.214 |
| Lưới + màu lông gzip (B) | 0 | 184.150 | +184.150 |
| Lượt vẽ cảnh chính | 73 | 75 | +2 |
| Tam giác cảnh chính | 676.427 | 688.359 | +11.932 |

Mèo dùng một lưới hoạt ảnh 45 xương với 11.732, 5.576 hoặc 1.100 tam giác, gồm chi tiết mắt, ria và phụ kiện ở gần. Bóng tiếp xúc 200 tam giác ẩn ở mức xa. Thuộc tính và chỉ mục gồm 472.512 byte, giảm 26.704 byte so với mẫu đen ở `130ffed`. Lưới trên đĩa 157.352 byte và texture sRGB 768 × 768 WebP 49.862 byte. Nếu giải mã RGBA8, riêng ảnh gốc cần 2.359.296 byte trước mipmap, cao hơn vân R8 128 × 128 trước đó. Vite đưa hai tài nguyên vào manifest ngoại tuyến. Số texture đã nạp giữ nguyên khi bật và tắt hiển thị trong cùng khung. Mức xa cập nhật xương tối đa 5 lần/giây, mức giữa 20 lần/giây. Bỏ cập nhật xương ngoài khung trừ khi bàn tay cần tọa độ đầu.

Số liệu tách riêng trong Chrome Cloud cho 900 bước 1/60 s khi mèo ngủ ở ghế, gồm cập nhật AI và pose ở gần, 90 lần xét hành vi. Tổng 32,6 ms trên CPU cho đoạn mã thêm, chưa gồm vẽ, trộn âm, React hay các luồng khác. Đây là một mẫu trong một trạng thái. Không dùng để suy FPS, VRAM hay hiệu năng GPU thật.

[Chi tiết bộ đếm và dung lượng](cost.json). Nguồn rừ rừ khi phát có 36.000 mẫu Float32 mono (144.000 byte), ngắt và tháo node khi dừng. Không tạo bóng thời gian thực riêng trên Mobile Low.

### Phạm vi xác nhận

- CAT-01 đến CAT-06 đã có bằng chứng cục bộ. Development Acceptance chờ review theo phạm vi hẹp. Ngoại hình dùng mẫu tam thể đã chọn, tư thế và tiếp xúc tay chờ review mỹ thuật. Release Acceptance PARTIAL, giữ các nghĩa vụ còn mở của 11 và v1.0.0.
- `npm run typecheck`, ESLint `--max-warnings 0` trên từng .ts, .tsx và .mjs thay đổi, `npm run build`, `git diff --check`. Vite vẫn cảnh báo các chunk JS vượt 500 kB như ở base. [Đối chiếu tập ký tự](fonts.json) giữ nguyên ký tự cũ, bổ sung 35 ký tự Nhật, Hàn, Trung. Chưa kiểm thủ công mọi tổ hợp ngôn ngữ và bàn phím nhập tên.
- Tập trung vào thay đổi theo chỉ định. Không chạy D108 diện rộng, changed, final, delta, toàn unit, toàn E2E, regression hoặc benchmark. Bộ chọn có thêm ca trong `scripts/test-strategy.test.mjs`, nằm ngoài các suite mà `test:targeted` nhận.
- Chưa đo trên Android Low hay iPhone, chưa kiểm Safari iOS, GPU, độ trễ cảm ứng, chạy dài, bàn phím ảo hoặc độ cân bằng tiếng rừ rừ trên loa thật. Trước phát hành, kiểm lại các tương tác trên tại thiết bị, mức âm của radio và thao tác mở cửa khi mèo ở ngoài. Lượt targeted không sinh hàng đợi phần cứng D108.
