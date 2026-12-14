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
