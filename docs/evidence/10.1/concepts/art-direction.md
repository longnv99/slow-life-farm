# Ba cách nhìn cùng một nông trại

[Phòng duyệt](review.html) · [Nguồn](references.md) · [Đối chiếu](comparison.md)

**Tình huống chung.** Mở cửa nhà gỗ, dừng ở luống dâu số 05, chọn vật tư, cất đồ, quay về cảnh. Màn cá dùng góc bến riêng. Ảnh tĩnh cùng nguồn và cùng cách cắt giữa A/B/C ở mỗi kích thước. Ban ngày tại vườn và bến là 12:00, mưa 14:00, đêm 21:00. Cùng 300 xu, 3 dâu trong túi và 2 trong kho. Chọn sẵn dâu, lượng 1. Cá hồi vân 42,5 cm và 1,15 kg theo J05. Dữ liệu hiển thị là mẫu, không trích save của người chơi.

|Thiết kế|Hình khối, vật liệu và nhịp đọc|Đánh đổi|
|---|---|---|
|[A · Forest Whisper](concept-a/index.html)|Cửa vòm ngà bên trái, thông và mặt trời theo lớp, nút xanh tròn. Pause một cột giữa cảnh. Trong kho, nhìn từ lưới vào thẻ thông tin xanh nhạt. Nét tròn 1,9 trên ô 24.|Tập trung vào động từ. Ít chi tiết gợi cảm giác ghi chép.|
|[B · Lakeside Journal](concept-b/index.html)|Bìa khâu bên phải, gáy da, dây đánh dấu, cẩm tú cầu, tranh mái nhà và mép đôi. Pause mở như sổ hai trang. Kho và nhật ký chia qua gáy, dấu xác nhận nghiêng. Hình hơi lệch, nét 1,65.|Cần kiểm xem người dùng có hiểu đường phân trang. Bỏ gáy giữa và phép xoay phối cảnh khi thiếu chiều ngang.|
|[C · Mist & Timber](concept-c/index.html)|Logo đường núi, chữ serif và các đường mảnh trên vùng tối bên trái. Pause và kho mở sát phải, chi tiết đứng trước lưới ở desktop. Cá trình bày ngang. Viền thẳng và hình thoi, nét 1,45.|Đỡ chói ban đêm. Kiểm lại độ mảnh nét và cảm giác tối khi dùng lâu ban ngày.|

## Bảng màu đề xuất

|Hướng|Màu gốc theo vai trò|Màu chức năng bổ sung|
|---|---|---|
|A|Thông #28483D · Xô thơm #91A68B · Ngà #F6F1E5 · Mật #D9A45B · Than #283630|HUD #203E35 · Nguy hiểm #94392E|
|B|Giấy #F1E4C9 · Óc chó #714C35 · Rêu #64764C · Đất nung #BD7657 · Mực #453D32|Hành động #4B6034 · Nguy hiểm #923C27|
|C|Thông đậm #192E29 · Gỗ #3C3028 · Champagne #D6B67D · Kem #F4E9D6 · Sương #829A9A|HUD #172A25 · Nguy hiểm #F0B198|

Xem bộ biến chính xác ở [A](concept-a/theme.css), [B](concept-b/theme.css), [C](concept-c/theme.css) và [nhịp chung](shared/base.css). Có biến vai trò, mặt đỡ, đường viền, lớp phủ, độ mờ, bán kính, bóng, kích thước icon, easing và thứ tự panel → xác nhận → thông báo. Khoảng cách ngoài theo lưới 4, nhịp hàng A/B/C là 10/9/12 px. Đề xuất này chỉ dùng trong vòng duyệt. [Chuẩn hiện hành](../../../UI_DESIGN_SYSTEM.md) vẫn giữ nguyên.

## Chữ và thành phần

|Vai trò|A|B|C|
|---|---|---|---|
|Tựa game|Nunito 850, 38–64|Fraunces 620, 38–64|Lora 520, 41–77|
|Tên màn, tên mục|Nunito 26, 20|Fraunces 26, 20|Lora 26, 20|
|Nội dung, nút, số|Nunito 16/24, nút 16–18|Như A, nút bìa Fraunces|Như A, nút bìa 18|
|Nhãn, chú thích, tooltip, phím|14/20, phím phụ 12|Như A|Như A|

Số so sánh dùng tabular-nums khi font hỗ trợ. Ngang thấp hạ tựa 32. Cỡ cơ sở CSS px tại 100%, cho xuống dòng. A thử sans cả tiêu đề, là biến thể cần duyệt so với serif 24/30 hiện hành. Fallback Arial, sans-serif và Georgia, serif. Danh mục tương tác có trong màn **Thư viện UI** của mỗi mẫu.

|Thành phần|Cách kiểm và giới hạn|
|---|---|
|Nút chính, phụ, nguy hiểm, icon, tab, ô vật phẩm, thanh nhanh|Hover, giữ chuột, Tab, chọn và disabled. Bấm Ghi đè rồi hủy, chọn ô Dâu, đổi dụng cụ. Ô viền đứt biểu thị vị trí trống.|
|Switch, checkbox, slider, dropdown|Đổi bằng phím hoặc chạm. Đối chiếu Giảm rung camera và Theo hệ điều hành trong Cài đặt.|
|Tooltip, toast, progress, tải|Bấm Chú giải để đọc, Thông báo để thử toast, xem tiến độ mẫu. Menu đang tải không đặt phần trăm giả.|
|Panel, dialog, gợi ý|Hủy mặc định, Esc theo lớp. Kết quả cá có chờ, lỗi, thử lại, thành công và nhánh đầy túi.|

## Chuyển động

|ms|Hover|Nhấn|Mở|Trở lại|Đổi tab|Toast|Cách thực hiện|
|---|---:|---:|---:|---:|---:|---:|---|
|A|110|80|180|150|150|190|Dịch ngắn, nén nhẹ, mờ khi đổi lựa chọn|
|B|145|90|250|185|195|220|Mở từ gáy, nhãn hơi nâng, dấu xác nhận 180 ms. Màn nhỏ dùng dịch nhẹ|
|C|150|100|260|210|190|245|Trượt cạnh, viền sáng khi chọn, dịu một lần sau 3 giây với chuột|

Khi đóng, màn cha nhận focus ngay và hiện dần. Không giữ lớp cũ nhận input. Giá trị giảm chung có Theo hệ điều hành, Bật, Tắt. Nút chuyển động trong phòng duyệt chỉ điều khiển trình diễn. Giảm rung camera không đổi năm lựa chọn còn lại, FOV hoặc trạng thái UI. Không animate layout theo khung hay dựng thêm WebGL. Nền đặc dự phòng, chữ còn dùng được khi bỏ họa tiết. Độ trễ 420 ms chỉ mô phỏng ghi.
