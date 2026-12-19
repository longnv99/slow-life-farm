# Chi phí · VA-03A

## Cảnh đối chứng trên Medium

Cùng máy, Chromium 160.0.8195.19, 1366 × 768, DPR 1, Giảm rung, FOV 70°. Ảnh lấy từ dist, khuất HUD. Đối chiếu cùng tick, camera, phép chiếu, thời tiết, pha câu và hash nông trại. Số GL là pass chính tại khung ghi ảnh. Bộ đệm là số byte WebGL đã theo dõi ở thời điểm đó, chưa tính toàn bộ bộ nhớ GPU. [Dữ liệu gốc của các cặp](capture.json).

| Cảnh | Tick | Draw | Tam giác | Byte bộ đệm | Texture | Chương trình |
|---|---|---|---|---|---|---|
| Cửa nhà | 136 | 44 → 46 | 636217 → 645657 | 5402358 → 5483862 | 24 → 25 | 64 → 65 |
| Kho | 747 | 32 → 34 | 514181 → 523621 | 5550990 → 5632494 | 25 → 26 | 63 → 64 |
| Bình tưới | 758 | 50 → 50 | 753589 → 756501 | 7651698 → 7733202 | 25 → 26 | 63 → 64 |
| Guồng | 2079 | 72 → 72 | 461121 → 464033 | 5695018 → 5776522 | 24 → 25 | 64 → 65 |

## Lưới và CPU

Chunk Lake-2oFcpU3W.js → Lake-ClehdcYQ.js. Dung lượng 1141107 → 1147886 byte, gzip cục bộ 328406 → 331576 byte. Build vẫn cảnh báo chunk lớn. Không đổi tài nguyên đầu vào bên ngoài.

| Mỗi bên | Đỉnh | Tam giác |
|---|---|---|
| Bàn tay | 2812 → 3360 | 5216 → 6352 |
| Cẳng tay | 1920 → 1728 | 3712 → 3360 |
| Tay áo trên | 512 → 864 | 960 → 1632 |

Một bên tăng 1.456 tam giác. Mỗi bên vẫn có ba mesh. Hai bên dùng chung vân vải 64² với mip, thêm khoảng 21,3 KiB. Các mẫu tư thế lưu ở CPU.

Cách đo theo tests/hand-cost.mjs. Node chạy 1.200 cập nhật mỗi slot ở bước 1/60 s khi đi bộ, bỏ 200 mẫu đầu rồi tính p50 và p95. Không gồm draw, tải GPU hoặc thời gian browser. Chi phí dựng bộ tay trong một lần đo 127.2 → 186.82 ms. Đây là một mẫu khởi tạo, chưa tách ảnh hưởng JIT và tải nền.

| Slot | p50 CPU (ms) | p95 CPU (ms) |
|---|---|---|
| Tay không | 0.1291 → 0.1362 | 0.2339 → 0.1643 |
| Cuốc | 0.0919 → 0.0889 | 0.1385 → 0.1411 |
| Túi hạt | 0.0771 → 0.0849 | 0.1038 → 0.1246 |
| Bình | 0.0766 → 0.0857 | 0.1055 → 0.1023 |
| Giỏ | 0.0769 → 0.0846 | 0.1 → 0.1034 |
| Cần | 0.0915 → 0.1001 | 0.1316 → 0.125 |

## P2 · Iris Xe

Windows, Intel Iris Xe D3D11, driver 30.0.101.3111, RAM 16 GB, cắm nguồn, màn hình 59 Hz. Không khóa nhiệt. Chromium, Medium, DPR 1, 1366 × 768, một worker. Mỗi tuyến ba lượt độc lập 60 s cho mỗi bản. Không quay clip hoặc chạy render khác trong khi đo. Bảng lấy trung vị theo từng cột. FPS trung bình tính từ số khung và thời gian, FPS trung vị từ thời gian khung trung vị. Mức >100 ms là số khung mỗi lượt. [Từng lượt và delta](cost.json).

| Tuyến | FPS TB | FPS trung vị | p95 ms | p99 ms | Draw đỉnh | >100 ms |
|---|---|---|---|---|---|---|
| cabin | 5.69 → 5.99 | 6 → 6 | 216.7 → 183.3 | 299.9 → 183.4 | 83 → 83 | 338 → 358 |
| garden | 11.03 → 11.7 | 11.99 → 12 | 116.7 → 100 | 166.6 → 116.7 | 64 → 65 | 79 → 30 |
| dock | 11.46 → 11.48 | 11.99 → 11.99 | 116.7 → 116.7 | 116.8 → 116.8 | 67 → 66 | 97 → 111 |

- cabin · mean 5.2%, fps 0%, p95 -15.4%, p99 -38.8%. repeated >100ms frames, more long frames.
- garden · mean 6%, fps 0.1%, p95 -14.3%, p99 -30%. repeated >100ms frames, more long frames.
- dock · mean 0.2%, fps 0%, p95 0%, p99 0%. repeated >100ms frames.

Giữ nguyên chuẩn trong [Budget](../../PERFORMANCE_BUDGET.md). Dữ liệu của 09.3 đo trong phiên khác không dùng thay mốc A. Mẫu tuyến không tách chi phí từng thao tác. Không suy từ số draw ra ngân sách GPU còn trống. Giữ các lỗi khựng và yêu cầu kiểm máy đích ở 11.

Cảnh báo `more long frames` trong [hàm assess](../../../scripts/test-performance.mjs) dùng ngưỡng 50 ms. Trung vị số khung trên 50 ms ở nhà là 338 → 358, vườn 655 → 694 và bến 684 → 684. Vì vậy vườn vẫn có cảnh báo dù số khung trên 100 ms giảm. Cả ba tuyến bị gắn cờ khung trên 100 ms lặp lại. Không có tuyến đạt mục tiêu Medium 45 FPS.

Các mốc trước lấy từ CLI trên main sạch. Đo sau dùng cùng hàm `measure` và điều kiện đối chứng sau khi D dừng ở Chromium. Đây là số đo bổ sung, chưa có PASS nghiệm thu. Xem [cách chạy và giới hạn](README.md).
