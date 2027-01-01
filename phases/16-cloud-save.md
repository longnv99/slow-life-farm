# 16 · Một nông trại cho Safari và Màn hình chính

Tiếp nối D178 và SAVE-04. Người chơi có thể liên kết hai kho lưu mà không đăng ký tài khoản. Vẫn giữ cách chơi cục bộ, xuất và nhập JSON. [QA, clip và ảnh](../docs/evidence/16/README.md).

## Cách dùng trên iPhone

1. Ở Safari có nông trại, lưu rồi về menu chính. Mở **Chế độ chơi game → Liên kết nông trại → Tạo mã liên kết → Sao chép mã**.
2. Trong ứng dụng Màn hình chính, mở **Chế độ chơi game → Liên kết nông trại → Nhập mã liên kết**, dán mã và chạm **Liên kết**. Có thể vào từ **Cài đặt → Chung** trên máy tính. Mã dùng một lần trong 10 phút. Mã mới hủy mã cũ.
3. Nếu hai nơi có tiến trình khác nhau, đối chiếu ngày, xu, thời gian canh tác và đàn vật nuôi. Chọn bản cần giữ rồi xác nhận. Xem bản còn lại trong **Tạm dừng → Lưu & khôi phục → Sao lưu đồng bộ** trên máy vừa quyết định. Đây là một vị trí dự phòng, lần xử lý xung đột tiếp theo có thể thay thế bản này.
4. Sau đó chỉ chơi ở một nơi mỗi lần. Trước khi đổi máy, hãy chờ **Đã đồng bộ** hoặc chọn **Đồng bộ ngay**. Trở về menu chính ở máy nhận để áp dụng bản mới. iOS có thể dừng ứng dụng ngay khi chuyển cửa sổ.
5. Mở game khi có mạng lần đầu ở từng nơi để chuẩn bị bộ nhớ đệm. Khi mất mạng, tiếp tục chơi và lưu tại chỗ. Nếu cả hai cùng tiến lên, game sẽ yêu cầu chọn bản. Giữ tệp JSON riêng trước khi xóa dữ liệu trình duyệt hoặc gỡ ứng dụng.

## Tiêu chí

- **CLOUD-01** Chưa liên kết thì không gọi API. Liên kết thành công giữa hai kho IndexedDB độc lập, mã hết hạn hoặc đã dùng bị từ chối.
- **CLOUD-02** Chỉ gửi bản đã ghi lên máy, không phụ thuộc mạng để chơi. Sau khi mở lại hoặc có mạng, nhận tiến trình mới ở menu hoặc gửi phần đã lưu. Không thay thế một phiên đang chơi.
- **CLOUD-03** Kiểm tra phiên bản trên cả hai phía. Không chọn theo đồng hồ máy. Khi khác nhánh, xác nhận lựa chọn và giữ bản dự phòng. Ngắt liên kết giữ nông trại trên máy.
- **CLOUD-04** Giữ schema v8, SAVE-04, luồng JSON, PWA ngoại tuyến và menu desktop. Không gửi ảnh, tùy chọn hay mã thiết bị trong JSON xuất.

## Vận hành

- Vercel Function `api/cloud.mjs` dùng private Vercel Blob và `BLOB_READ_WRITE_TOKEN` phía máy chủ. Kho tách tiền tố `slow-life/v1/production/` và `slow-life/v1/preview/`. Không đưa token vào biến Vite. Bản host tĩnh vẫn chơi tại chỗ. API cần HTTPS cùng origin và trả `private, no-store`.
- Giữ một bản tiến trình hiện hành, số phiên bản, mã băm thông tin xác thực của tối đa 8 nơi và mã băm lời mời. Đây là dữ liệu riêng ở máy chủ, không mã hóa đầu cuối. Ai có mã còn hạn có thể liên kết và thay đổi nông trại. Không công khai mã. Khi ngắt liên kết cuối, tiến trình trên máy chủ được thay bằng bản ghi trống để chặn ghi muộn. Mất hết thông tin liên kết do xóa dữ liệu máy không tương đương ngắt liên kết, cũng không có tài khoản để lấy lại quyền.
- Khi có thay đổi, gom lần gửi định kỳ khoảng 30–35 giây và thử khi tạm dừng, ẩn trang hoặc có mạng trở lại. Không thăm dò liên tục khi đã đồng bộ. Máy chủ giới hạn tạo nông trại mới ở 6 lần/IP và 32 lần tổng mỗi ngày UTC, dùng bộ đếm kèm mã băm IP có salt thay đổi theo ngày. Giới hạn thêm theo phút trên mỗi phiên máy chủ. Kích thước tệp tối đa 4 MiB và phải vừa giới hạn JSON của Function. Khi hết hạn mức dịch vụ, bản cục bộ vẫn dùng được.
