# 10.2 · Menu, HUD, cài đặt và Mouse Look

[So trước và sau](review.html) · [Phạm vi UI-02](../../../phases/10.2-shell.md) · [Ma trận](../../INTERACTION_MATRIX.md) · [Quyết định](../../DECISIONS.md#d139) · [Kết quả kiểm](qa.md)

**Cập nhật PR #27 · D140** · [QA và giới hạn](final/qa.md) · [Ma trận](final/matrix.md) · [Ảnh và video](final/review.html). Phần D139 bên dưới giữ nguyên.

## Từ menu tới nông trại

| ID | Các bước trên bản này | Điều kiện kiểm |
|---|---|---|
| U01, S06 | Tiếp tục hoặc Chơi mới trên máy trống mất một lần chọn. Thay nông trại đã có cần hai lần chọn. | Đọc xong mới cho vào. Hủy quay về đúng nút, không ghi. Không thể thay khi chờ cá. Chỉ đi tiếp sau khi đã ghi thay thế cùng bản trước, giữ cài đặt máy. |
| S01–06, SAVE-01–05, FISH-05 | Gặp lỗi đọc hoặc mất quyền ghi thì xử lý cảnh báo trước. Với cá chờ, kiểm lại chỗ trống rồi quyết định. | Giữ world v6, revision và khóa ghi. Không âm thầm reset. Lỗi tải chunk hiện Tải lại về menu, không kích hoạt H17. |
| H17, P07 | Đợi khung cảnh đầu tiên và hết pending. Xem hết, bỏ qua lần này hoặc tắt trong cài đặt. | Một yêu cầu mở, một lần chuyển sang điều khiển. Pause, cài đặt, đặt lại góc nhìn và phát lại hướng dẫn không tạo yêu cầu mở mới. |
| U02–05 | Giới thiệu ở menu. H hoặc mắt để ẩn/hiện. Esc lùi một lớp. Mở Pause bằng nút. | Giữ đường hiện HUD, thông báo lỗi toàn màn hình riêng. Đang khóa chuột thì Esc thả chuột trước. Kiểm nhả, lấy lại focus và tick ngừng trong Pause. |
| U06–07 | Cài đặt từ menu hoặc Pause, chọn nhóm, thay lựa chọn, quay lại. | Nguồn giờ, âm, phím, độ nhạy và các khả năng đồ họa hiện có. Preset tự động thuộc 11.4. |
| U08 | Sau Chơi mới có lời mời 18 giây. Bắt đầu, Tiếp theo hoặc Bỏ qua. Mở lại bằng Tạm dừng → Hướng dẫn hoặc F1. | Sáu bước, mỗi bước 40 giây nếu không bấm, tổng 4 phút hiển thị. Không chặn di chuyển. Tạm ẩn khi câu, nhắm luống, chọn hạt, mở panel hoặc có tương tác ưu tiên. Khi khóa chuột dùng F1 để bỏ qua. |

## Chọn bằng con lăn

1. Chọn Nhìn tự do, vào game, nhấp cảnh để xin khóa. Nhắm luống với bàn tay. Danh sách thay theo điều kiện tại ô. Một nấc đổi dòng, không phát lệnh canh tác. Phím tương tác theo cấu hình hoặc nhấp trái xác nhận. Nhổ cây vẫn cần xác nhận riêng.
2. Chọn hạt hoặc phím 3 cầm túi. Nhấn lại 3 hoặc lăn hai chiều qua tám giống và phân bón. Kiểm số lượng, nhãn, giống đã hết và trạng thái thu gọn sau 3,2 giây. Chỉ gieo/bón khi nhấn tương tác hay nhấp trái. Đổi công cụ để đóng. Không cần nhả chuột.
3. Ưu tiên danh sách hiện hành, túi hạt, rồi thanh công cụ. Không đổi qua lệnh đang chờ, không chiếm cuộn panel hay thu phóng. Đổi mục tiêu hủy lựa chọn cũ. Tick xác minh lại ID ô và điều kiện trước khi đổi dụng cụ hoặc trừ vật phẩm. Kiểm thêm đồ uống, đèn thủ công và đặt đồ.
4. Kiểm I, Nhật ký, Tạm dừng, blur, Esc, đóng panel và lần nhấp đầu tiên trở lại. Không tự khóa. Chế độ Kéo giữ các nút trên màn hình. Cảm ứng dùng thanh cuộn và nút tương tác Mobile V3.3 A.

## Giá trị đã lưu và hiệu lực

| Toàn cục đã lưu | Hệ điều hành | Camera | H17 bật / tắt | Môi trường, lò, tay |
|---|---|---|---|---|
| Theo hệ điều hành | Bình thường | Theo Giảm rung | Đủ / đứng ngay | Từng nhóm |
| Theo hệ điều hành | Giảm | Giảm | Tĩnh / đứng ngay | Giảm |
| Bật | Bất kỳ | Giảm | Tĩnh / đứng ngay | Giảm |
| Tắt | Bất kỳ | Theo Giảm rung | Đủ / đứng ngay | Từng nhóm |

Máy mới theo hệ điều hành, Giảm rung tắt, các hoạt ảnh bật. Thiếu toàn cục nhưng có `steady` cũ thì true → Bật, false → Tắt. Hiện hướng dẫn chuyển, ghi theo revision ở lần chỉnh thành công. Chỉ chế độ Theo hệ điều hành theo dõi thay đổi của máy. Toàn cục không ghi đè các lựa chọn nhóm. Giảm rung giữ FOV động, rung thiết bị, H06 và H17. Đổi Lửa và khói giữ trạng thái lò. Các nhóm chỉ thay chuyển động trang trí, giữ phản hồi cần thiết, mixer và luật chơi.
