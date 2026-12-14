# Known issues
## Phase 00 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P00-01 | Thấp | Vite cảnh báo chunk Lake vượt 500 kB minify. Đã tải riêng khi có WebGL2. Giữ cảnh báo, theo dõi kích thước và thời gian tải khi thêm world. | Render | OPEN |
| P00-02 | Thấp | R3F 9.8.2 khởi tạo THREE.Clock đã deprecated trong Three 0.187.0. Chưa ảnh hưởng smoke test. Theo dõi bản tương thích, không sửa node_modules. | Render | OPEN |
| P00-03 | Cần xác minh | Chưa có Android/iOS thật. Đã thử viewport và đa chạm bằng Chromium. Xác minh lại trên Chrome Android và Safari iOS trước nghiệm thu thiết bị. | QA | UNVERIFIED |
| P00-04 | Đã sửa | Chrome/Edge báo 404 khi tải biểu tượng tab. Thêm public/lake.svg và liên kết trong index.html. Chạy lại bốn test desktop thành công. | UI | CLOSED |

- Chưa có world save, farm clock gameplay, FSM hoặc reward để chạy regression. Theo dõi ở Phase 02/04/05. Cảnh thử chưa dùng để duyệt art, balance hoặc stress budget.
- Khi máy khởi tạo shader chậm, loop ghi cảnh báo và bỏ thời gian vượt quá 5 bước theo TECHNICAL. Thông báo mất WebGL cho phép tải lại, chưa có cơ chế phục hồi một phiên gameplay.

## Phase 01 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P01-01 | Đã sửa | Ở 667×375, CSS của footer giữ kích thước nút desktop, gây chồng lên vùng điều khiển. Chuyển về 44×44 px ở màn hình nhỏ. Playwright kiểm tra giao nhau ở ba viewport cảm ứng. | UI | CLOSED |
| P01-02 | Đã sửa | Đường phụ cắt tường nhà kính, góc kho và hàng rào. Nắn đường qua cổng, dời thông và kiểm tra di chuyển dọc từng đoạn đường. Sửa nhận diện khu ở lối vào sân gà và kho. | World | CLOSED |
| P01-03 | Đã sửa | Chỉ số 0 bị coi là không có lệnh khi chọn lại bàn tay. So sánh undefined và thêm test chuỗi phím 2–6 rồi 1. | Input | CLOSED |
| P01-04 | Trung bình | Chromium dùng SwiftShader trên bản đầu chụp được 6 viewport nhưng test desktop quá 60 giây. Dừng lượt chạy chậm, giảm tam giác mặt đất và bật GPU cho Playwright. Kết quả cuối dùng GPU Intel, chưa xác minh hiệu năng bản cuối trên renderer phần mềm. | QA | OPEN |
| P01-05 | Thấp | Nội thất kho tối, một số khe ván lọt sáng, tán thông gần máy có thể thấy các mặt phẳng giao nhau. Kiểm tra lại art và ánh sáng ở Phase 09. Cỏ, hoa và đất thấp là chi tiết có thể đi qua. | Art | OPEN |

P00-01 và P00-02 còn mở. Chunk Lake 944,45 kB minify. Có cảnh báo THREE.Clock và bỏ bước khi tải shader chậm. P00-03 vẫn UNVERIFIED trên điện thoại thật. Hiện mới đo Chrome trên hành trình ngắn, chưa có stress 60 giây theo QA-01. Không đánh dấu đạt regression world save, farm clock, fishing FSM hay thưởng cá trước khi có module tương ứng.
