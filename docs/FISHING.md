# Câu cá và bể thủy sinh trong cabin

## Lượt câu

[Danh mục](../src/fishing/balance.json) ghép các bảng đã duyệt SL-FISH 03, 04 và 05–07 theo `speciesId` và `formId`, gồm 30 loài và 90 dạng. Bốn khóa kho cũ `tilapia`, `carp`, `grass` và `trout` lần lượt ứng với loài 8, 9, 22 và 27. Các loài mới có khóa `fish` ghép với số loài.

1. Giữ để nạp lực trong 1,5 giây, thả để quăng từ 3 đến 25 m. Khi phao chạm nước hợp lệ, [mô phỏng](../src/fishing/fishing.ts) chốt bối cảnh, loài, dạng và thời gian chờ. Mỗi lượt lấy hai mẫu độc lập theo `p[j]` của loài rồi `conditionalAtSpecies[j]` của dạng. Mỗi loài có khoảng chờ riêng với phân bố đều.
2. Khi cá cắn mới sinh chiều dài tới 0,1 cm và khối lượng tới 0,01 g. Loài 28 đo bề ngang đĩa. [Điểm cá thể](../src/fishing/catalog.ts) kết hợp 40% kích thước và 60% căn bậc hai của khối lượng sau khi chuẩn hóa từng thành phần trong loài. Điểm chưa làm tròn chi phối lực, chu kỳ, biên độ và thời gian xuống sức.
3. Bấm trong 4 giây để móc cá. Giữ để kéo, nhả để giảm căng. Mỗi bước 1/60 giây cập nhật lực theo một trong năm kiểu vùng vẫy. Dây đứt sau 120 bước liên tục trên 80%, cá tuột sau 180 bước liên tục dưới 20%. Trở về ngưỡng an toàn xóa bộ đếm tương ứng. Xét thua trước khi thu dây. Assist cho 7 giây để móc và gấp đôi thời hạn nguy hiểm, giữ nguyên thưởng.
4. Khi lên bờ, chốt giá bằng `floor(baseCoins × (0,75 + 0,50 × u) + 0,5 + 1e-9)` và ghi sổ một lần trước quyết định giữ hoặc thả. Lượt đang quăng hay kéo kết thúc khi tải lại. Cá đã lên bờ vẫn chờ quyết định. Khi đầy túi, người chơi có thể chuyển đồ vào kho hoặc thả cá.

Tốc độ nông trại, FPS và thay đổi môi trường sau khi phao chạm nước không đổi kết quả đã chốt. Giữ thao tác hủy trước khi đổi dụng cụ, phao, dây, phản hồi cần, âm thanh và tùy chọn giảm rung. Câu cá không bắt buộc có mồi.

## Sáu mươi bối cảnh

Mỗi giờ sáng, trưa, chiều chỉ áp dụng khi ánh sáng trong game là ban ngày. Bình minh, hoàng hôn và đêm lấy trực tiếp từ môi trường, kể cả khi giờ mặt trời thực khác giờ mô phỏng.

| Thành phần | Thứ tự tính từ 0 |
|---|---|
| t | Bình minh, sáng trước 10 giờ, trưa từ 10 giờ đến trước 15 giờ, xế chiều, hoàng hôn, đêm |
| w | Khô, mưa, sương, nóng, vừa tạnh |
| d | Gần dưới 13 m, xa từ 13 m |
| j | `10 × t + 2 × w + d` |

Ưu tiên mưa, sương rồi nóng. Vừa tạnh chỉ áp dụng khi trời quang trong 1.800 giây chơi sau khi quan sát thấy mưa dứt. Mưa mới, chuyển chế độ môi trường hoặc tải lại sẽ xóa mốc này.

## Sổ cá và quyền sở hữu

[Sổ cá](../src/fishing/journal.ts) dùng tổng lượt đã lên bờ làm số thứ tự tăng trong từng thế giới. Mỗi cá thể mới có mã `catch-<số thứ tự>`. `landedAt` tính bằng giây chơi tích lũy. Kỷ lục kích thước và khối lượng lưu hai bản ghi độc lập theo loài và dạng. Bằng điểm thì giữ lần đầu. Nhật ký gần đây chỉ giữ 20 lần lên bờ mới nhất, cập nhật theo mã khi chuyển, yêu thích, bán, nấu hay thả. Những lần chuyển sau đó không đưa cá cũ trở lại danh sách.

Trong [trang Cá](evidence/fishing-c/journal/README.md), chọn một loài đã bắt để xem biến thể và kỷ lục của loài. Chọn dấu hỏi để xem gợi ý về một biến thể chưa bắt. Mở **Chi tiết** để xem thống kê hoặc **Gần đây** để tra từng lượt câu. Quay lại hoặc Escape đưa bạn về ô vừa chọn.

- Số thả tại bến bằng tổng lượt lên bờ trừ số từng giữ và cá đang chờ quyết định.
- Số cá hiện có trong túi, kho và bể bằng số từng giữ trừ số đã bán, nấu và thả sau khi giữ. [Giao dịch](../src/fishing/specimens.ts) và [sức chứa bể](../src/fishing/aquarium.ts) cùng kiểm trạng thái đề xuất trước khi ghi.
- Cá từ bản cũ chưa rõ dạng vẫn giữ số lượng, giá bán cũ, lựa chọn đang chờ và kỷ lục. Chỉ cá có hồ sơ cá thể đầy đủ mới vào bể.

## Ngắm và quản lý bể

Khi ngắm, đồng hồ nông trại dừng nhưng cá vẫn bơi và Auto vẫn đo thời gian khung hình. Mở Quản lý cá để xem điểm và số con, kể cả khi chơi trên màn hình ngang nhỏ. Các cá thể còn lại giữ vị trí khi lấy cá ra. Cỡ hiển thị chỉ đổi cách nhìn, giữ nguyên số đo và điểm nuôi.

Túi và kho chặn lần chạm lặp trong 400 ms cho cùng chiều chuyển và loài, kể cả khi chuyển từ cá có mã sang lô cũ. Nút tim ở túi và bể dùng mã cá để chặn lần chạm lặp. Khi tải save, số lượt bán, nấu và thả trong lịch sử gần đây phải nằm trong tổng đã ghi cho từng biến thể.

## Đối chiếu

Giữ [G01–G06](../reference/fishing/ACCEPTANCE.md), [C01–C14](INTERACTION_MATRIX.md), [luồng dùng cá](LIFE_ECONOMY.md) và các điều kiện FISH-01–05. Các bảng SL-FISH thay cho tỷ lệ, lực kéo và giá cá mới trước đây. Xem [kiểm thử câu cá](../tests/unit/fishing.test.ts) và [kiểm thử môi trường](../tests/unit/environment.test.ts) cho biên thời gian, năm kiểu vùng vẫy, Assist, giữ/thả, kỷ lục và tải lại.
