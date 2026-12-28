# D151 · Phase 11.6 · Final Refinement

[Ảnh kiểm tra](review.html) · [Bảng dịch](catalogues.json) · [Glyph](glyphs.json) · [Dung lượng và SHA-256](manifest.json) · [Kết quả từng ID](qa.json) · [Hàng đợi](hardware-mali116.json)

PR #32, nhánh `codex/phase-11-6-i18n`, phiên D108 `mali116`. Base tích lũy f4c58a8. Đối chiếu [D150](../README.md) tại 1d96056. Development và Release đều PARTIAL.

## Bản dịch và dữ liệu

- Kiểm cấu trúc đủ 895 mục gốc tiếng Việt và 10 bảng đích. Sửa 3.821 giá trị cũ trên chín bảng, giữ nguyên 895 giá trị English. Thêm 19 mẫu câu cho mỗi ngôn ngữ. Ưu tiên gieo, xới, tưới, thu hoạch, hạt giống, thao tác túi/kho, quầy hàng, chuồng, nội thất và cảnh báo mất dữ liệu. Ví dụ «ô» đặt vật không phải máy đánh bạc, «lưu» nông trại chỉ việc ghi dữ liệu. Chưa xác nhận từng câu trong mọi trạng thái bằng người bản ngữ.
- Mẫu có tham số định kiểu, kiểm tên trường, dùng Intl cho số, xu, đơn vị thời gian, giờ địa phương trong game và số nhiều. Giữ tên riêng và phím người chơi chọn. Một số sự kiện cũ của mô phỏng vẫn phát câu tiếng Việt. Lớp hiển thị nhận diện tiền tố, hậu tố và dấu phân đoạn để lấy tham số, không dùng regex dịch câu. Câu mới ngoài danh mục có thể còn nguyên văn. Không đổi giá, dữ liệu giao dịch hay schema save.
- Bảy unit i18n ở HBaDGk và trong T3 kiểm tên vật phẩm, biên nhận, mô tả mở rộng, cấu trúc, tham số, số nhiều và literal. So cmap Mali 500/600/700 kết hợp font theo locale với bộ chuỗi đã thu thập, không có ký tự thiếu. Cmap không xác nhận shaping hay mọi tên tùy nhập.

## Tải và ngoại tuyến

| Kích thước | main f4c58a8 | D150 | D151 |
|---|---:|---:|---:|
| WOFF2 gồm logo | 114.192 B | 495.596 B | 479.580 B |
| dist | 3.741.991 B | 4.626.165 B | 4.668.363 B |
| JS đầu vào gzip | 154,28 kB | 320,44 kB | 175,52 kB |
| Lake gzip | 372,47 kB | 372,60 kB | 372,60 kB |

Số byte từ tổng file, gzip do Vite báo. Entry giảm 45,2% so với D150. Vẫn có cảnh báo chunk lớn. Giữ tiếng Việt và English trong JS. Chín bảng JSON có tên theo nội dung, tải theo lựa chọn và nạp các bảng còn lại khi mở bảng chọn, dùng chung Promise và bộ nhớ. Service worker cài sau khi vào nông trại thành công, lưu HTML và tài nguyên tĩnh. Lần đầu cần mạng và cài cache thành công. Không lưu truy vấn thời tiết hay dữ liệu cá nhân. Trình duyệt có thể xóa cache. Chưa đo tốc độ trên GPU.

## Kiểm tra trực quan ở bước C

- LANG-03 · sRSM8U, 1280 × 720 và 390 × 844, thiết bị it-IT. Kiểm English dự phòng, chọn 11 tiếng, focus, clipping, tải lại và Chung. Xem ảnh menu, biển và thiết lập.
- LANG-04 · DKYxJb dọc 390 × 844, KQk5uG ngang 844 × 390, ZAM2Gq desktop 1280 × 720. Ba hành trình production, tổng 33 vòng. Mỗi vòng đổi tiếng trong game, kiểm nhãn trợ năng, kiểm kích thước nút trong túi, chuyển hạt xà lách vào kho rồi lấy lại, so hai kho và số dư đã lưu, trở về HUD. Ngắt mạng sau khi worker điều khiển trang, sau 11 vòng tải lại với Deutsch. Mỗi vòng có ảnh túi và HUD. Đã xem ảnh đại diện và trích khung hình video. Giả lập cảm ứng trên Chromium không thay được thiết bị thật.
- F4YaAV phát hiện biểu tượng thiếu khi offline. Bổ sung worker và kiểm ảnh. JpeQ0C phát hiện trang trắng khi tải lại vì Vary theo Origin. Đã tái hiện JS/CSS lỗi, chỉ bỏ qua Vary cho tài nguyên tĩnh trong danh sách cùng nguồn và kiểm lại đủ ba cỡ. Ảnh menu và mobile có trước đợt sửa thêm lời Creative, nhật ký, khôi phục save và subset lại font. Desktop sau đợt đó.
- Các ca review chạy xong trong Playwright nhưng D108 ghi UNVERIFIED ở lượt review. Không dùng để đóng gate. Chưa kiểm từng màn bếp, câu cá, mọi lỗi lưu, mọi biển và trình đọc màn hình cho từng locale. Không khẳng định toàn game hết tràn hoặc chuỗi cứng.

## D108 và REL-01

D150 P4MQdn hết 60 giây tại Esc thứ hai. AckTcY sát ngưỡng, VMc3VQ timeout, HgUeWb và NhqMuG không quan sát kịp cập nhật HUD. Đo được độ trễ lớn giữa các lượt đọc qua trình duyệt trên SwiftShader. Theo dõi trực tiếp chuyển trạng thái DOM sau sự kiện offline thật. 0xchcq qua targeted nhưng 7BNJPs vẫn hết giờ ở truy vấn sau Esc thứ hai. Chuyển đăng ký theo dõi tới trước khi vào game và kiểm ngay khi dialog đóng như UI-01. Vẫn kiểm một yêu cầu trả 503, HUD mô phỏng và lỗi, ngắt mạng, hai lần Esc thật, focus Tiếp tục, nút Tạm dừng hiện rõ, duy nhất, nhận focus và sử dụng được, không có pageerror. Giữ 60 giây và assertion 10 giây. C7K9xb qua targeted trong 45,325 giây.

Cả hai lượt D chạy một worker với bản production giống nhau. T3 do thay đổi vite.config.ts trên diff tích lũy, P1 garden chờ GPU. Plan không cấp reuse, không có ước lượng PB05A. Lượt 7BNJPs tại 62dbf7c mất 4.009,12 giây, 60 PASS và 4 FAIL. Sau sửa riêng test REL-01, lượt QE4tsL tại 4c1cd6c · T3/P1 garden, 93 strategy, 693 unit, typecheck, lint và build qua. Trên 192 ca có 61 PASS, 3 FAIL, 96 DEFERRED_HARDWARE và 32 UNVERIFIED. REL-01 thời tiết PASS (59834 ms). Thời gian 3880.93 giây. Hai lượt đều exit 1. REL-01 qua trong 59,834 giây, cách ngưỡng 166 ms trên SwiftShader. Đây là biên rất hẹp, cần đối chứng trên máy nhanh hơn. Không suy ra đã hết nguy cơ timeout. Không lấy targeted thay cho D.

Giữ PB-02, P08, PA-01 tại walk 12 giây, J03, PA02-01, REL-02 và Pending Hardware QA của D149. Cần kiểm các màn và câu động còn lại, font trên máy thật, trợ năng và P1. Development và Release PARTIAL. Các ca Chrome và Edge chưa xác minh. Hàng đợi sinh ra có 134 mục, gồm cả ca cần đối chứng. Giữ riêng [hàng đợi D149](../../11/hotfix/hardware-cloud11.json).

```sh
npm run test:plan -- --mode delta --session mali116 --workers 1
npm run test:delta -- --session mali116 --workers 1 --reason "Verify observed pause close after 7BNJPs under original REL-01 deadlines"
npm run test:report -- --session mali116
```

Trên Windows có phần cứng phù hợp, dùng đúng queue để tiếp tục.

```powershell
Copy-Item docs/evidence/11.6/refinement/hardware-mali116.json test-results/hardware-mali116.json
npm run test:hardware -- --queue test-results/hardware-mali116.json --workers 1
```
