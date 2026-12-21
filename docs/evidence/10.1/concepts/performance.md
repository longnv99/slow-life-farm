# Chi phí chẩn đoán của giao diện mẫu

[JSON gốc](measurements/performance.json) · [Cách đo](measurements/perf.mjs) · [Baseline 10.0](../../10.0/performance.md)

Chromium Linux 156.0.8078.79 headless trên Cloud, viewport 1366×768, DPR 1, từng mẫu riêng, một browser. Đo script tương tác trực tiếp ở c818d8c. Sau đó chỉ bổ sung phím chuyển focus ra ngoài iframe, cập nhật số byte cho tệp cuối. Không có renderer 3D, React hoặc ghi IndexedDB trong phép đo. P0, không suy ra FPS hoặc cải thiện latency của game.

## Dung lượng

Byte gốc / gzip, cộng từng tệp. JS dùng chung đã gồm 6.049 / 2.847 B vẽ SVG vật phẩm và phong cảnh. Sprite SVG nằm trong HTML. Font WOFF2 đã nén. Khi tính tổng không cộng lại phần nằm trong tệp khác.

|Mẫu|CSS|JS|HTML|Trong đó SVG ký hiệu|Font WOFF2|Gzip UI gồm font gốc|
|---|---:|---:|---:|---:|---:|---:|
|A|17.860 / 5.672|34.270 / 13.729|4.313 / 1.519|3.823 / 1.238|52.224|73.144|
|B|21.371 / 7.059|34.270 / 13.729|4.624 / 1.660|4.132 / 1.370|100.344|122.792|
|C|20.388 / 6.667|34.270 / 13.729|4.067 / 1.385|3.574 / 1.104|99.004|120.785|

11 nền WebP riêng **2.485.758 B** nếu đọc hết, có 3 ảnh tham chiếu 09.8B. Gallery, ảnh chụp, bản HTML đóng gói và công cụ kiểm độc lập. Mỗi concept tải một nền theo tình huống. Không tính ảnh chụp thay thế thế giới vào chi phí tích hợp.

## Túi đồ

Ba cặp mở và quay lại trong mỗi điều kiện. Tắt trước, bật sau. Số ms DOM, rAF và kết thúc dùng trung vị, cặp mở / đóng. DOM tính từ ngay trước gọi click tới khi hàm trả về. rAF là khung trình duyệt có nút tiếp theo, không đo lúc pixel thực sự xuất hiện. Layout và Paint là tổng thời lượng sự kiện X cùng tên trong trace CDP cho sáu chuyển tiếp, có thể gồm sự kiện lồng nhau. Không cộng hai số để suy ra CPU/GPU.

|Mẫu|DOM bật|rAF tắt|rAF bật|Layout tắt → bật|Paint tắt → bật|Δ Paint|
|---|---|---|---|---|---|---:|
|A|5,0 / 5,0|21,7 / 19,9|18,0 / 17,1|16,65 → 11,75|7,64 → 15,84|+8,20|
|B|7,3 / 6,3|51,8 / 17,1|16,9 / 16,4|46,73 → 25,04|9,11 → 25,13|+16,01|
|C|10,7 / 5,9|25,7 / 16,6|21,2 / 16,7|41,41 → 22,22|7,18 → 16,92|+9,74|

Cả ba có 134 phần tử DOM khi chơi và 207 khi mở túi, tính cả định nghĩa SVG. Mẫu hover, nhấn và nhả ngoài nút có 0 thay đổi cây con. Đổi panel dựng lại phần thân đang hiển thị. Không dựng mỗi khung.

- Khi đợi hết mọi animation, A 183,7 / 150,3 ms, B 308,1 / 200,2, C 289,8 / 3.466,3. C có hẹn giờ 3 giây trước khi HUD dịu, hiệu ứng 450 ms. Nút đã nhận input từ trước đó. Số 3.466,3 gồm cả hẹn giờ, không dùng làm độ trễ thoát túi.
- Thứ tự nóng cache, lịch CPU và thời gian trace khác nhau. n=3 không đủ gán thay đổi Layout cho animation. Số paint của B và rAF tắt 51,8 ms cần đối chứng trên máy thật. Ưu tiên thử bỏ họa tiết trước khi đổi nhịp bấm.
- Trước và sau, mã sản phẩm không đổi. Baseline 10.0 CSS 24,43 kB / 6,53 kB gzip, JS entry 400,39 / 135,03, Lake 1.239,94 / 371,48. Build lấy nền cho cùng kích thước, còn cảnh báo chunk lớn. Δ runtime từ diff bằng 0. Giữ [ngân sách gốc](../../../PERFORMANCE_BUDGET.md) và kiểm thiết bị ở 11.
