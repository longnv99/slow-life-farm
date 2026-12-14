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

## Phase 02 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P02-01 | Đã sửa | Tích lũy phân số phút khiến ba giống chuyển mầm muộn một nhịp. Làm tròn tỷ lệ khi so sánh và kiểm tra lại mốc 25/55/100%. | Farm | CLOSED |
| P02-02 | Đã sửa | Sau vuốt trên Chromium 667×375 có pointerdown/up ở cuốc nhưng thiếu click. Chọn công cụ và vật tư ngay khi nhấn, giữ click từ bàn phím. Test lại chọn cuốc, gieo, giữ tưới, di chuyển sang ô bên và pointercancel. | Input | CLOSED |
| P02-03 | Trung bình | Bản lưu tối thiểu chỉ giữ một revision trước. Thông báo lỗi và dừng canh tác nếu dữ liệu hỏng hoặc thẻ khác đã ghi. Có thể mất thay đổi chưa ghi xong khi kill tab. Chưa có trình khôi phục, khóa chủ động, nhập/xuất hoặc reset world. Tiếp tục ở Phase 05. | Save | OPEN |
| P02-04 | Thấp | ETA dùng tốc độ hiện tại, sẽ đổi khi độ ẩm qua ngưỡng 20%. Không có dịch vụ mưa trực tiếp hoặc nhà kính đang chơi. Kiểm tra trong nhà kính ở Phase 06 và nối môi trường ở Phase 08. | Farm | DEFERRED |
| P02-05 | Cần xác minh | Playwright giả lập cảm ứng, đã kiểm tra phát nguồn Web Audio trong context đang chạy. Chưa nghe và đánh giá cảm giác chơi trên Android/iOS thật. Chưa đo stress vườn đầy, chưa duyệt art cuối. | QA / Art | UNVERIFIED |
| P02-06 | Thấp | Chưa có giao dịch hoặc kho nhà để giải phóng chỗ khi túi đầy. Thu hoạch bị chặn an toàn, tiếp tục khi có chỗ ở Phase 05. Gói hạt tạm chỉ gồm xà lách, phân khởi đầu hữu hạn. | Farm | OPEN |
| P02-07 | Đã sửa | Mở SVG trực tiếp khi chuẩn bị IndexedDB khiến Chrome/Edge yêu cầu favicon.ico và báo 404. Dùng trang HTML cùng origin có khai báo biểu tượng trước khi mở game. Giữ kiểm tra console, chạy lại 9/9 ca liên quan thành công. | QA | CLOSED |

P00-01 vẫn mở với chunk Lake 953,44 kB minify. Không thay đổi renderer nền, driver hay phiên bản R3F để xử lý P00-02, P01-04, P01-05. Save farm và Farm Clock đã có regression riêng. FSM và thưởng câu cá vẫn UNVERIFIED.

## Phase 03 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P03-01 | Đã sửa | Sau khi né nhau ở cửa chuồng, điểm phía trước có thể trống nhưng đường tới đó cắt qua con bên cạnh hoặc cột cửa. Kiểm tra hướng tiến ở cự ly gần và tìm lại đường sau 0,5 s nếu đoạn bị chắn. Giữ timeout 8 s và yêu cầu cả hai điểm khuất camera khi đặt lại. Test mưa ngay sau vuốt ve, hai lượt 524 s và test cố tình chặn chỗ ngủ. | AI | CLOSED |
| P03-02 | Đã sửa | Shader vẽ bóng tiếp xúc cuối khung hình có thể thiếu viewMatrix. Test đọc thêm ma trận lúc WebGL nhận dữ liệu, theo dõi góc quay qua delta vuốt và tránh bắt đầu vuốt trên nút hủy. Ảnh cận cảnh cũng giúp sửa lông cánh chìa ngang và mỏ cúi sâu vào máng. | QA / Render | CLOSED |
| P03-03 | Thấp | Cảnh đang chơi dùng điều kiện ngày thường và giấc ngủ ngắn. Mưa, đêm và chuyển về ngày đã kiểm tra bằng mẫu trong mô phỏng. Đợi nguồn thời tiết và ánh sáng đồng bộ ở Phase 08. | Environment | DEFERRED |
| P03-04 | Cần xác minh | Chromium cảm ứng chạy trên GPU desktop. Chưa đo Android/iOS thật, chưa nghe duyệt âm, chưa duyệt art, chưa thử 16 con hoặc QA-01. Bóng dưới chân là texture tiếp xúc. | QA / Art | UNVERIFIED |
| P03-05 | Thấp | Mở lại game sẽ tính lại hành vi ở vị trí lưu. Thời gian chờ vuốt có thể lệch dưới một giây vì đồng hồ active lưu theo giây nguyên. Cần bản game hỗ trợ world v2 sau khi đã nâng bản lưu. Giữ giới hạn ghi và khả năng phục hồi của P02-03. | Save | OPEN |
| P03-06 | Đã sửa | Test ba ngón phát hiện một phần tử ma trận thay đổi khoảng 7 × 10⁻¹⁸ sau khi thả tay. Tính nội suy từ hiệu hai giá trị để giữ nguyên chính xác góc đứng yên. Giữ nguyên kiểm tra bằng nhau của Phase 01. | Render | CLOSED |

P00-01 tiếp tục theo dõi kích thước chunk Lake. Không can thiệp phiên bản R3F hoặc GPU. Khi túi đầy, P02-06 cũng áp dụng với trứng. Chưa có module câu cá để xác minh regression.
