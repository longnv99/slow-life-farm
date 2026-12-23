# Chi phí 10.1A

Cùng checkout và bộ công cụ. Node 24.22.3, Vite production, Linux x64. Mốc `07e4f9b` là HEAD sạch đã kiểm bằng `git ls-remote origin refs/heads/main`. Build trước khi sửa và so trên cùng máy. Đơn vị byte, gzip bằng `node:zlib.gzipSync` mặc định từng tệp rồi cộng, có thể khác số làm tròn của Vite.

| Tệp | Trước | Sau | Δ | Gzip trước | Gzip sau | Δ gzip |
|---|---:|---:|---:|---:|---:|---:|
| index JS | 425337 | 430233 | +4896 | 141466 | 142843 | +1377 |
| Lake JS | 1240976 | 1241009 | +33 | 368518 | 368537 | +19 |
| CSS | 118540 | 119607 | +1067 | 23130 | 23400 | +270 |
| Tổng | 1784853 | 1790849 | +5996 | 533114 | 534780 | +1666 |

Tên tệp trước → sau là `index-CSfnQ2f-` → `index-DBZVhyOT`, `Lake-BGMPz7jp` → `Lake-CUOGUP07` và `index-C5FclRVf` → `index-Bd9Za-wD`. Cảnh báo chunk lớn của Lake đã có ở base. Thay đổi trong Lake chỉ phân loại ngắt input trước tick. Không đổi cấu hình Three.js, shader, tài nguyên cảnh, âm thanh hay dependency.

## Góc nhìn và lệnh

| Kiểm tra | Kéo | Nhìn tự do |
|---|---|---|
| Xoay 80 px ngang, nhạy 1× | Δyaw −0,24 rad qua clientX | Δyaw −0,24 rad qua movementX |
| Cùng một chuyển động phát pointermove và mousemove | Chỉ pointermove | Chỉ pointermove |
| Lệnh từ nhấp trái | 1 act nếu đúng đích | 0 khi xin khóa, 1 khi nhấp hợp lệ tiếp theo |
| Giữ chuột khi mất khóa | Mất capture ngắt giữ | Hủy giữ, không cast, không phát act mới |

Góc quan sát từ ma trận view WebGL chính. Số lệnh từ unit trên hàng đợi Input, gồm click, giữ quét, hủy, đổi đích và cấp quyền trễ. Kiểm 8 lần gắn/tháo lại trước một yêu cầu, dọn timer và listener khi tháo. Không có setState, truy vấn layout hoặc cấp phát vector trong nhánh rê tương đối. Chưa định lượng heap hay số commit React.

## Việc cần đo trên máy đích

P1 porch 1 × 30 s mỗi bản, `iris101a`. Chromium 156.0.8078.79 trên Cloud dùng ANGLE Vulkan SwiftShader. D108 chuyển P1 sang GPU thật. Không có số FPS phần cứng, p95/p99, số frame >50/100 ms hay độ trễ vật lý được nghiệm thu. Video đã tăng tốc chỉ dùng để đọc thứ tự thao tác.

Ca `UI-01A desktop movement input to view and inventory` có tag `@performance`, chờ hàng đợi phần cứng. Ghi 30 mẫu mỗi chế độ, mỗi lần 4 px cùng chiều, nhạy 1× ở P07. Mốc đầu là handler pointermove, mốc sau là lần tải viewMatrix thay đổi của pass chính. Ghi các khoảng rAF và thời gian từ I tới thuộc tính open của dialog. Khi kiểm lại trên Windows, ghi riêng lần đầu và lặp, đóng Túi đến frame game tiếp theo, tần số hiển thị, giới hạn 2 chu kỳ, input vật lý đến màn hình, cảm giác ở tốc độ rê khác nhau và các lần khựng. Giữ cùng cấu hình khi so base. Nếu có bất thường mới, điều tra và nâng P2 đúng tuyến.
