# 11.7 · Lần đầu ngắm radio và tư thế ngồi

[So ảnh](review.html#seat) · [Điều khiển](../../../phases/11.7-lakeside.md) · [D156](../../DECISIONS.md#d156)

Từ `0a4568c8e39d7dc897aa72f4c18d5337245d29ec` trên main sau PR #37. Phiên `pose117`, nhánh `fix/11-7-radio-seat-view`. Chromium, WebGL 2 qua ANGLE và Mesa phần mềm. Mô phỏng cảm ứng, không có điện thoại thật.

## Tư thế và bố cục

- [Trước](seat-old-down.webp) · [Sau](seat-down.webp). Nhìn xuống hết biên tại cửa sổ. Điểm mắt cũ ở z = 3,64 m, tức 68 cm sau mép ghế z = 2,96 m. Nay mắt ở x = −0,65 m, z = 2,84 m, cao 1,32 m so với sàn. Tâm ảnh khi cúi rơi vào đệm. Cơ thể vẫn dùng góc nhìn thứ nhất của game.
- [Ngồi](seat-front.webp) · [Ngắm hồ](seat-lake.webp) · [Dọc](seat-tall.webp). Theo góc 02, giữ radio và trà bên phải. Mặc định nhìn qua mái hiên như trước 11.7. Nút hình núi và sóng chuyển sang góc gần mặt nước. Lớp gần vẫn ở trên ghế. Tùy chọn chỉ áp dụng cho lần ngồi hiện tại.
- Ảnh V5 Low. Loạt 844 × 390 dùng Vite production với điểm đầu cố định trên lối đi. Chọn ghế bằng phím tương tác, kéo tới giới hạn cúi rồi trở về chính diện. Xem lại video chuyển động khi vào và rời ghế. Hai ảnh Ngắm hồ do ca cảm ứng chụp ở 720 × 400 và 390 × 844 sau khi xoay. Không ghép ảnh prototype vào cảnh.

## Lần đầu đưa tâm ngắm tới radio

Trong cùng cảnh mưa, từ x = −0,84, z = 4,15, yaw = 0, pitch = −0,06, kéo 171 px ngang và 101 px dọc tới [nhãn Mở](seat-focus.webp), quay về rồi kéo lại. Đếm lời gọi WebGL 2 khi đã có thể chơi. Thao tác này chưa mở bảng nhạc.

| Công việc | Trước, lần đầu | Sau, lần đầu | Sau, lặp lại |
|---|---:|---:|---:|
| Biên dịch shader | 4 | 0 | 0 |
| Tạo chương trình | 2 | 0 | 0 |
| Tạo bộ đệm | 12 | 0 | 0 |
| Tạo texture | 1 | 0 | 0 |
| Tạo VAO | 8 | 5 | 0 |
| Yêu cầu playlist | 0 | 0 | 0 |

Lượt vẽ chính đầu tiên dưới màn chờ chuẩn bị khung đánh dấu, mặt số radio, thảm, kính cửa, mặt đá lò sưởi và ống tay áo. Khi trình duyệt hỗ trợ biên dịch song song, game cũng chuẩn bị vật liệu liên quan cho phản chiếu. Vẫn còn thao tác gắn thuộc tính đỉnh lần đầu. Khi cúi sát sàn ở một góc khác, lớp phản chiếu còn phát sinh vật liệu nội thất ngoài phạm vi cú lia tới radio. Đây là số lần gọi trong một cú lia, chưa đo thời gian GPU hoặc độ mượt trên máy người chơi.

## Kiểm thử

Lệnh từng hàng là `npm run test:targeted -- --session pose117 --workers 1 --suite <tệp> --name "<lọc>" --reason "<mục tiêu>"`. Chỉ kiểm thay đổi trực tiếp kể cả nghiệm thu theo yêu cầu chủ dự án. Giữ nguyên ngưỡng và timeout.

| Tệp | Lọc | Lượt cuối | Số ca đạt | Thời gian CLI |
|---|---|---|---:|---:|
| `tests/unit/lakeside.test.ts` | 11.7 window lens | 3shn3Z · PASS | 6 | 3.57 s |
| `tests/browser/lakeside.spec.ts` | 11.7 first radio focus | egRuH6 · PASS | 1 | 72.16 s |
| `tests/browser/lakeside.spec.ts` | 11.7 window seat touch | QGpHf9 · PASS | 1 | 105.51 s |
| `tests/unit/lakeside.test.ts` | 11.7 first radio focus | I6bYPL · PASS | 1 | 2.82 s |
| `tests/unit/lakeside.test.ts` | 11.7 standing targets | QviC6H · PASS | 1 | 2.40 s |
| `tests/unit/fixtures.test.ts` | VA-08A H05 window-seat | REdq2K · PASS | 1 | 2.08 s |
| `tests/unit/fixtures.test.ts` | VA-08A H05 H06 keeps the central ray | nxmjOp · PASS | 1 | 2.42 s |
| `tests/unit/lakeside.test.ts` | 11.7 tea follows | 8cEZmd · PASS | 1 | 3.35 s |
| `tests/unit/i18n.test.ts` | every catalogue | UPRQC2 · PASS | 1 | 2.11 s |
| `tests/browser/lakeside.spec.ts` | remapped Space | 8HMiJA · PASS | 1 | 9.67 s |
| `tests/browser/lakeside.spec.ts` | 11.7 rainy | xlu6DR · PASS | 1 | 115.98 s |
| `tests/browser/loading.spec.ts` | spawn waits for Lake | oQqRVz · PASS | 1 | 39.52 s |

Tổng theo bộ lọc không trùng nhau, 17 ca đạt. Không cộng lại các lượt chạy trước của cùng một ca.

### Tự rà soát và kiểm lại

- Lượt h9aFux có 5 ca đạt. Ca mới so toàn trạng thái sau khi rời ghế thất bại vì dữ liệu khởi tạo đặt chân trong nhà nhưng dùng mặt đất ngoài sân. Lấy đúng `groundAt(x,4.1)` cho điểm đầu, giữ phép so bằng và kiểm lại cả hai hướng tiếp cận ở j04vwn.
- Lượt 5DY6by đi từ giường đến đầu trái ghế còn 2 lần biên dịch khi ngắm. Kiểm thêm kính cửa và vật liệu ở lượt phản chiếu, chuẩn bị cả biến thể đó. Lượt egRuH6 ngắm hai lần, không biên dịch shader, tạo texture hay tải playlist mới. Sau đó mở và đóng được bảng nhạc.
- Lượt YVpzba đạt trên màn hình ngang. Khi xem ảnh dọc, phát hiện radio bị cắt cạnh. Điều chỉnh tâm chiếu lớp gần, thêm kiểm góc phải vỏ máy ở ba cỡ trong 3shn3Z và xoay thiết bị ngay khi đang ngắm hồ.
- QGpHf9 giữ ngón qua lúc nút bàn tay bị gỡ. Thả ngón, đảo chiều kéo, chuyển góc hai lần, cúi hết biên, mở radio với danh sách trống, đứng dậy và ngồi lại. Ma trận camera giữ cùng x, z sau khi cúi. 8HMiJA kiểm phím Space và Tab đã gán lại.
- [11.7 rainy](seat-rain.webp) xlu6DR đạt sau 109,311 giây trên giới hạn 360 giây. Đã đi từ giường đến ghế, kiểm phát mẫu, tua, hẹn giờ, ẩn HUD, nhấp trà, đứng dậy và ra hiên.
- oQqRVz kiểm lớp chờ ở cả Bắt đầu và Tiếp tục. Dòng trạng thái cùng thanh tiến trình nằm trên lớp che trước khung chính. Khoảng cách giữa các khung vẫn lớn trên máy dựng hình bằng CPU. Ca này kiểm thứ tự hiển thị, chưa xác nhận tốc độ khởi động trên thiết bị thật.

### Phạm vi bàn giao

Đủ bằng chứng để review bản sửa trong phạm vi targeted. Release PARTIAL. Không chạy D108 diện rộng, toàn bộ unit hoặc E2E, changed, final, delta hay benchmark theo yêu cầu. Không thay đổi schema save, playlist chính thức hoặc các hạn chế thiết bị đã ghi ở D155. Cần kiểm trên điện thoại thật từ lúc vào game đến lần lia đầu và khi đổi hướng màn hình.
