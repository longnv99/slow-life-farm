# Hiệu năng và dung lượng sau tinh chỉnh

[Hồ sơ](README.md) · [Số đo từng tệp](bundle.json) · [Cách đo và mốc cũ](../performance.md)

Ba bản cùng Node 24.22.3, Vite production, Linux x64. Tái dùng dist sạch của main và dist đã kiểm ở HEAD review trước khi chạy tiếp. Cộng kích thước index JS, Lake JS và CSS. Gzip từng tệp với `node:zlib.gzipSync` mặc định rồi cộng. Đơn vị byte.

| Bản | Gốc | Gzip | Δ gốc so với main | Δ gzip so với main |
|---|---:|---:|---:|---:|
| 07e4f9b | 1.784.853 | 533.114 | 0 | 0 |
| 4ef29b4 | 1.790.849 | 534.780 | +5.996 | +1.666 |
| Sau tinh chỉnh | 1.792.786 | 535.336 | +7.933 | +2.222 |

**Riêng lượt sửa** tăng 1.937 B gốc và 556 B gzip so với bản review. Index JS tăng 963 B gốc và 345 B gzip. CSS tăng 974 B gốc và 211 B gzip. Lake giữ dung lượng. Cảnh báo chunk lớn đã có ở main. Không thêm thư viện hay asset runtime.

- Không đổi đường xử lý movementX/Y, độ nhạy, motion, camera hoặc renderer so với bản review. Không thêm lọc, setState, polling hay đọc layout vào đường rê. Mỗi lần nhấn phím mới dùng kết quả của Input.key.
- Chi phí mới tập trung ở lần xin khóa và trường hợp tháo cảnh còn quyền chờ. Đếm listener, số lệnh và điều kiện dọn trong [kiểm thử input](input.md).
- Các mẫu thời gian [chẩn đoán](trace.json) lấy trên WebGL2 ANGLE Vulkan SwiftShader, chỉ để định vị timeout. Không dùng làm bằng chứng FPS, độ trễ vật lý hay so độ mượt.
- P1 porch, điều kiện `iris101a`, 1 × 30 s mỗi bản còn DEFERRED_HARDWARE. Trên Windows xác minh renderer Chromium với Iris Xe. Đo Kéo và Nhìn tự do cùng độ nhạy, các mức tốc độ rê và polling, input đến thay đổi view và màn hình, p95/p99 frame, khung >50/100 ms, I đến dialog và đóng đến frame tiếp theo. Kiểm thêm Chrome và Edge riêng.
