# PB-02 và P08 · Cùng giới hạn di chuyển trên main và PR

Ngày 22/12/2026 · [Quan sát từng frame](observations.json). **FAIL** cả bốn lượt. Chưa đánh giá được thu hoạch, giao dịch, tải lại hoặc nhấn chuột khi vừa chọn cần ở hai hành trình này.

## Phương pháp

Hai thư mục Git tách biệt, cùng package lock và bộ cài đã có. Chạy lần lượt hai ca trên HEAD đã review `aa1285d3928a92305d20eb9d16eb3292470c9fc1`, sau đó trên `a4fa9a367133cfa17d689bfe52744c2a74cc7c47` (main và merge-base). Giữ nguyên nội dung hai spec, build Vite production, Chromium 156.0.8078.79, ANGLE Vulkan SwiftShader trên Linux, một worker, chuột, bàn phím, cấu hình mặc định từng ca. Cùng test helper và ngưỡng di chuyển 12.000 ms, hạn toàn ca 180 giây. Mỗi ca gọi riêng với mã phiên mv33final.

```sh
npm run test:targeted -- --session mv33final --suite tests/browser/contact.spec.ts --name "mouse PB-02 harvest" --workers 1 --diagnostic --reason "Compare original PR 25 and merge base via live view, input, tick and frame observations at the unmodified walk limit"
npm run test:targeted -- --session mv33final --suite tests/browser/fishing.spec.ts --name "P08 C01" --workers 1 --diagnostic --reason "Compare original PR 25 and merge base via live view, input, tick and frame observations at the unmodified walk limit"
```

Trong hai bản chẩn đoán, thêm cùng phép quan sát tạm vào trackScene của support.ts. Lấy vị trí mắt từ viewMatrix của cảnh chính, đọc tick và trạng thái phiên theo cách của scripts/test-probe.mjs. Ghi phím, focus, capture, sự kiện resize, trạng thái compact và thời gian từ keydown qua requestAnimationFrame đến keyup. Không thay đổi nguồn game, đầu vào, cách tăng tick, điểm đặt hay điều kiện dừng. Bốn lệnh đều exit 1. Các lượt này chỉ phục vụ điều tra. Kết quả D dùng helper gốc.

## Kết quả

Z ban đầu xấp xỉ 0 sau P07, X giữ ở 0. Điểm đích PB-02 là −4,83 m, P08 là −18,20 m. Bù quãng phanh 0,19875 m nên ngưỡng nhả W lần lượt là −4,63125 và −18,00125 m. Bảng dùng lần lấy mẫu cuối trước hoặc đúng hạn 12 giây, tính từ sự kiện nhấn phím trong trang. Callback và keyup có thể được xử lý sau hạn nên giữ riêng trong JSON.

| Ca | Bản | Khung CSS | Mẫu cuối (ms) | Tick | Giây mô phỏng | Z (m) | Còn tới đích (m) | Khoảng giữa frame (ms) |
|---|---|---|---:|---:|---:|---:|---:|---|
| PB-02 | PR | 1366 × 768 | 11.426 | 30 | 0,50 | −1,055 | 3,775 | 2.191–2.366 |
| PB-02 | main | 1366 × 768 | 11.838 | 30 | 0,50 | −1,069 | 3,761 | 2.304–2.392 |
| P08 | PR | 1280 × 720 | 10.472 | 30 | 0,50 | −1,081 | 17,119 | 1.895–2.500 |
| P08 | main | 1280 × 720 | 11.794 | 35 | 0,58 | −1,290 | 16,910 | 1.656–2.134 |

## Kết luận

Cả bốn lượt dừng ở page.waitForFunction trong walk tại tests/browser/support.ts:174. Trạng thái ready. Nút vẫn có focus, nhưng KeyW có trong tập phím của game khi đi và Z giảm mỗi frame. Không có modal, không có pointer bị giữ, không phát sinh resize hoặc mất focus trong lúc đi. Không bật compact ở cả hai cỡ. Keyup giải phóng phím. Thao tác đóng menu và P07 đã thực hiện xong.

Vòng lặp ở src/core/loop.ts giới hạn 5 bước mỗi khung, tần số 60 Hz. Tốc độ đi tối đa 2,65 m/s. Với 35 tick, kể cả bỏ qua tăng tốc, chỉ đi được khoảng 1,55 m. Cả hai đích đều xa hơn giới hạn này. Hai bản cùng tái hiện nên chưa có bằng chứng quy lỗi timeout cho PR. Cũng chưa chứng minh được ca chính chạy đúng sau khi tới đích. Không tăng timeout, sửa walk, nhảy cóc hay chuyển kết quả sang PASS hoặc BLOCKED_ENVIRONMENT. Chạy lại trên GPU thật theo hàng đợi, giữ nguyên ngưỡng. Đừng dùng số đo này làm benchmark FPS.
