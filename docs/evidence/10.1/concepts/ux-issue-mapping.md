# Từ 20 phát hiện tới mẫu thử

[Danh sách gốc](../../10.0/issues.md) · [Luồng và chi phí ban đầu](../../10.0/friction-matrix.md) · [Đo trên mẫu](accessibility.md)

Không đóng issue. “Đã thử” chỉ áp dụng cho đường mẫu. “Đề xuất” cần kiểm khi nối game. Các mã UX viết liền dưới đây là mã audit UI-00.

|ID|Phát hiện|Trong phòng duyệt|Bước kiểm game|
|---|---|---|---|
|UX01 P1|Kéo tới mép|Điều khiển có hai lựa chọn và độ nhạy. Chưa khóa chuột.|10.1A · P03/P13, blur và Esc thật|
|UX02|Esc và I bỏ qua cha|Đã thử Esc từ Lưu về Pause. I chỉ xử lý ở cảnh và túi.|10.2 · U04, phím khi đang soạn|
|UX03|Focus Lưu rơi về body|Đã thử Hủy → nút nguồn → Lưu tại Pause.|10.3 · S03–06, picker và reload|
|UX04|Giữ, Thả vượt mép|Đo vị trí hai nút trên màn thấp, quay về đủ chỗ focus Giữ.|10.3 · C11–13, lỗi ghi thật|
|UX05|Pause dài, Tiếp tục ở cuối|Tiếp tục đầu, chỉ bảy lối đi, tách nhóm thiết lập.|10.2 · tìm nút và thời gian J11|
|UX06|Nhãn Pause tràn khi gấp đôi|Đã đo cỡ 200%, cho xuống dòng, chiều cao tối thiểu.|10.1 · kiểm browser zoom thật|
|UX07|Hạt lấn vùng vuốt|Dải hạt trên ở ngang, dọc chừa hai tay. Đo cả inset.|10.4 · P01–04, F02, thử vuốt|
|UX08|Điểm tì đổi 90 px|Đã so rect trước sau, không dịch ở ba cỡ mobile.|10.4 · xoay và hủy từng ngón|
|UX09|Không rõ nguồn backup|Mốc hiện tại, bản trước thay thế và tệp nhập có nhãn, giờ và hậu quả riêng.|10.3 · phân biệt thêm previous, H17 và lỗi|
|UX10|Không thấy số dư sau chuyển|Biên nhận hai bên, giữ dòng khi còn món, khóa lặp đúng lệnh.|10.3 · I04–09, quầy chưa dựng|
|UX11|Đàn chỉ cao 22–26|Đã đo summary Đàn trong túi với các nút khác, tối thiểu 44.|10.1 · A14 với đủ đàn|
|UX12|Thiếu hướng dẫn đầu phiên|Mẹo ngắn sau Tiếp tục, có thể tắt ở Chung.|10.2 · U08 hướng dẫn riêng theo nguồn nhập|
|UX13|Túi không về Pause|Ngăn xếp lưu nguồn gọi và nút, thử cả vào trực tiếp.|10.2 · J06 từ mọi lối vào|
|UX14|Lỗi lưu chung chung|Tách không đọc được, ghi cá lỗi và trạng thái chờ. Xuất chỉ mô phỏng.|10.3 · chặn ghi, quota, xung đột và cứu dữ liệu|
|UX15|Âm bật nhưng không phát|Âm thanh → Thử tình huống bị chặn → Thử lại, chỉ hiển thị.|10.5 · W13 gesture và thiết bị âm|
|UX16|Tên sổ quá hẹp|Thống nhất Nhật ký ven hồ cho bốn trang.|10.5 · H15, tên đọc và báo trang mới|
|UX17|Reset làm đổi vị trí|Đề xuất “Về hiên nhà”, không thêm nút giả vào HUD này.|10.2 · P07, giữ khóa khi câu|
|UX18|Chọn chỉ rõ qua màu|Dấu tích + aria-pressed, kèm tên và số lượng. Vẫn là giả thuyết.|10.1 · thử giảm sắc và người chơi|
|UX19|Viền vàng chỉ 1,67|Viền kép sáng và tối, đã đo cặp màu, có focus-visible.|10.1 · kiểm liền kề trên game|
|UX20|steady tác động H17 và lửa|Đã thử năm switch, giảm chung ba giá trị riêng. Không ghi đè nhóm khi OS giảm.|10.2 · migration, H17/H06/H08, cây, nước, tay, rung thiết bị|

J13 có thể giảm từ 5 xuống 4 lệnh nhờ đề nghị chồng vừa đủ. Người chơi vẫn bấm Mở kho → Cất → Quay lại → Giữ cá. Đây là giả thuyết về thao tác, chưa đo thời gian người thật. Không tự cho ăn ở thân gà, không cho thu hoạch khi quả chưa chín, không cho đặt trước khi cầm.
