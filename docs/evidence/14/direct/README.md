# Cabin · Tương tác trực tiếp

[D174](../../../DECISIONS.md#d174) điều chỉnh [CAB-01, 02, 08 và 11](../../../../phases/14-cabin-overhaul.md) sau khi PR #59 vào main tại `7014d0f`. Development PARTIAL, Release UNVERIFIED. Chỉ kiểm các thay đổi và luồng trực tiếp theo yêu cầu chủ dự án.

## Tự đánh giá

- Bỏ nút Nội thất và bảng màu. Lựa chọn gỗ, vải và màu đã lưu vẫn hiển thị. Bố cục bể cá vẫn dùng khóa cũ. Không thay schema, kho hay dữ liệu người chơi.
- Đèn phòng dùng công tắc hổ phách, đèn hiên dùng công tắc xanh. Gợi ý cho đèn phòng và đèn đầu giường diễn đạt hành động sắp làm trong 11 ngôn ngữ. Chỉ chọn phần đèn và dây đồng phía trên mặt tủ. Thu khung chọn để tránh cắt qua gỗ.
- Hai vạt rèm dùng chính độ mở và độ thắt của vải để kiểm tia ngắm. Tâm sáng và gợi ý đủ để nhận ra rèm. Khung cứng từng xuyên qua vải và lấn sang kính nên đã bỏ. Cánh kính giữ khung chọn và dịch sang phải khi mở. Ghế cửa sổ chỉ còn một danh sách đồ uống.
- Giữ bàn tay, di chuyển, máy ảnh và các tiện ích chung. Dấu ba chấm trên cùng vẫn cho phép ẩn HUD, đặt lại góc nhìn và vào toàn màn hình. Bỏ lối mở công cụ nông trại ở thanh dưới. Không chọn hạt giống từ túi khi trong nhà. Nút hủy chỉ hiện trong nhà khi đang đặt khay hoa. Khi ra hiên, nhân vật cầm lại dụng cụ đã chọn trước khi vào nhà.

## Giao diện

[Video mobile ngang](mobile.mp4) · [Video desktop](desktop.mp4) · [Thư viện ảnh](../review.html)

| Trước yêu cầu mới | Sau khi sửa |
|---|---|
| ![Thanh có cả cuốc và cần câu](../mobile-V2-expanded.webp) | ![Trong nhà, thanh dưới chỉ có máy ảnh](mobile-room.webp) |
| ![Menu phối màu và công tắc](../mobile-V6-palette.webp) | ![Đèn phòng và hiên cạnh cửa](night-switch.webp) |
| ![Hàng cũ có menu cửa sổ](../refinement/mobile-drinks.webp) | ![Chỉ còn bốn thao tác ở ghế](seat-drinks.webp) |

| Khi đứng bên cửa sổ | Sau khi khép rèm |
|---|---|
| ![Rèm mở buổi tối](night-curtain.webp) | ![Rèm kín ban ngày](mobile-fabric.webp) |

[Đèn đầu giường](night-bedside.webp) · [Trả lại bình tưới](mobile-restored.webp) · [Desktop](desktop-room.webp) · [Đồ uống trên máy tính](desktop-drinks.webp)

Ảnh trước và sau so thao tác, khác thời điểm hoặc góc máy. Clip ghép từ các khung hình Chromium thật, không có tiếng. Các góc kiểm lần lượt đặt lại vị trí camera. Đoạn qua cửa dùng phím di chuyển và va chạm trong game. Video dùng 7 ảnh nguồn mỗi giây, bỏ thời gian chờ và giữ lâu hơn ở điểm cần đọc. Không suy tốc độ game từ video.

## Phương pháp và luồng đã kiểm

Chạy bản production ở `?env=V2&quality=low` và `?env=V6&quality=low` bằng Chromium SwiftShader. Dùng hồ sơ trình duyệt tạm, không ghi dữ liệu mẫu vào game. Kiểm chạm Playwright ở 844 × 390, sau đó đặt lại vị trí và gửi lệnh nút tay hoặc sự kiện bàn phím trong trang để đối chiếu chuyển động và tầm chọn. Giữ bản quay đầu của ghế khi sửa khung ngắm ở các vật khác.

- Hai công tắc ở (1, 3.60), hướng ngang 0 rad, nhìn lên 0.085 và xuống 0.20 rad. Đèn phòng tắt rồi bật, gợi ý đổi trạng thái. Đèn bên giường ở góc nhìn (3.95, 8.20), hướng −2.92, dốc −0.44. Bấm đèn này giữ nguyên đèn phòng.
- Rèm trái từ (−1.85, 4.10), rèm phải từ (0.66, 4.04). Trước kính ở (−2.15, 4.40), cùng một hướng lần lượt cho mở rèm khi vải che và mở cửa sổ sau khi vén. Kiểm lại cả lúc nếp rèm vừa kéo qua trục giữa. Trên ghế có thể mở danh sách 3 đồ uống, các nút khác giữ vị trí. Sau khi không thao tác, HUD ghế tự ẩn.
- Đứng trong cung quét tại (2.18, 3.60) thì cửa yêu cầu lùi. Từ (2.05, 4.16) mở được cửa. Đi ra hiên bằng W, chọn bình tưới. Lùi vào cabin bằng S, thử phím 3, đi ra bằng W. Số nút trên thanh dưới lần lượt là 7, 1 và 7. Ô đang cầm trở về Bình tưới. Ở lượt chạm riêng đã thử cả cuộn chuột và phím số. Đổi nhanh vị trí trong lượt đó chỉ để kiểm chuyển trạng thái.

## QA theo thay đổi

Phiên `direct14`, base `7014d0f`. Dùng `npm run test:plan -- --session direct14 --base 7014d0f --task fix --scope cabin,input --workers 1` để xem phạm vi. Theo ngoại lệ được chủ dự án yêu cầu, chỉ dùng `npm run test:targeted -- --session direct14 --workers 1 --suite <tệp> --name "<tên>"` cho từng bộ lọc. [Nhật trình kiểm tra](checks.json) giữ kết quả trước khi sửa và lý do chạy lại.

| Tệp | Tên lọc | Số ca khác nhau đạt |
|---|---|---:|
| tests/unit/input.test.ts | Cabin direct | 1 |
| tests/unit/fixtures.test.ts | Cabin direct, 07A H07 tool, VA-08A picture glass, VA-08A sight lines, H04 requires, Cabin 14, VA-08A H06 H03 | 16 |
| tests/unit/lakeside.test.ts | Cabin direct, walk from bed | 2 |
| tests/unit/cooking.test.ts | ignore farm keys | 1 |
| tests/unit/i18n.test.ts | Cabin direct | 1 |
| tests/browser/lakeside.spec.ts | 14 seat, 14 bed | 3 |
| tests/browser/inventory.spec.ts | UI-04 fixed HUD | 1 |

Các kiểm tra ghế gồm 568 × 320, 667 × 375, 844 × 390, 932 × 430, 1024 × 512, mỗi nút ít nhất 44 px mỗi chiều. Đã kiểm Tab, Shift+Tab, Escape và trả focus khi báo thức. Lần kiểm input đầu có thay đổi tệp trong lúc chạy. Runner giữ FAIL dù Vitest đã qua. Sau khi cố định đầu vào và lập lại kế hoạch, cùng ca đã qua. Lần đầu chọn UI-04 dừng trước Playwright do thiếu đích liên kết từ tài liệu bàn giao. Đã tạo tài liệu và kiểm lại liên kết.

Kết quả cuối cho các ca đã chọn là **21 unit và 4 Playwright Chromium**. UI-04 thử ở 926 × 345, gồm xem hạt từ túi trong nhà, kiểm không có Trang bị, thu và hiện HUD, ra hiên bằng Đặt lại góc nhìn, bấm 9 vị trí trên thanh vật tư và kiểm nút Trang bị ở ngoài. `npm run test:report -- --session direct14` ghi 20 lượt, 18 thành công và 2 lỗi quy trình trên. Số 29 unit trong nhật trình gồm cả các ca kiểm lại.

`npm run typecheck`, ESLint trên tệp TypeScript thay đổi với `--max-warnings 0`, `git diff --check` và `npm run build` đều đạt. Vite còn cảnh báo gói JavaScript lớn hơn 500 kB. Đã kiểm lại khung chọn bằng `Cabin direct H04` sau khi đặt mép dưới khung cao hơn mặt tủ 3,5 cm.

## Chi phí trên Low

[30 khung hình mỗi mẫu và kích thước gói](cost.json). Dùng hướng nhìn từ cuối phòng ở V2, 10 giờ, x 1,35 và z 8,51, yaw 0,29 và pitch −0,27 rad. Chờ 9 khung trước khi ghi. Đối chiếu bản sau review của #59 và bản sửa, cùng Chromium Cloud, DPR 1. FPS tính từ thời gian trung bình giữa các khung hình requestAnimationFrame. Đếm lệnh vẽ và tam giác của cả bốn hàm vẽ WebGL2, kể cả lượt phản chiếu. Bộ nhớ là JS heap, chưa gồm VRAM. Không ghi hình trong mẫu. Các số đo chẩn đoán này độc lập với runner. Không dùng chúng để duyệt ngân sách GPU.

| Khung hình | FPS | ms p50 | ms p95 | Lệnh vẽ | Tam giác | Heap JS p50 MiB |
|---|---:|---:|---:|---:|---:|---:|
| mobile | 0.798 → 0.848 | 1,233.2 → 1,150.0 | 1,449.9 → 1,366.7 | 76.2 → 77.2 | 783,645 → 783,806 | 47.5 → 51.86 |
| desktop | 0.465 → 0.461 | 2,116.6 → 2,141.6 | 2,416.5 → 2,383.1 | 73.2 → 74.2 | 774,950 → 775,109 | 55.29 → 61.85 |

Thay đổi hình học chủ yếu là đế, cần gạt, dây kéo và đầu dây. Dùng chung vật liệu, không thêm nguồn sáng hay texture. Tổng JS và CSS sau gzip giảm từ 794.458 còn 793.253 byte. Hai khung nhìn đều tăng một lệnh vẽ và xấp xỉ 160 tam giác. Heap JS trung vị tăng 4,36 MiB trên mobile và 6,56 MiB trên desktop. Số lần phản chiếu và thời điểm gom rác có thể làm dao động kết quả ở mẫu ngắn. Lượt desktop đầu trùng lúc chạy UI-04, chỉ đạt 0,306 FPS với p50 3.424,8 ms. Giữ mẫu đó riêng trong JSON và chỉ dùng lượt chạy độc lập để đối chiếu. Lượt quay V2 và đo mobile thực hiện trước lần dịch khung chọn đèn lên trên mặt tủ, góc toàn phòng không hiện khung này. Kiểm lại đèn trên bản sau cùng ở V6.

## Giới hạn

Đã mở thư viện ảnh qua máy chủ cục bộ, kiểm cả hai thẻ, phát và tua hai clip. Trình duyệt Cloud chặn mở trực tiếp tệp qua file://. Chưa xác minh GPU, bộ nhớ toàn tiến trình, nhiệt, pin, thao tác đa điểm, độ trễ thật trên Android và iOS hoặc Safari. Chưa có người bản ngữ duyệt tất cả lời nhắc. Các ca phụ thuộc camera, thời tiết, tải game và phím tắt được cập nhật theo cách truy cập dụng cụ mới, chưa chạy hết các tệp này. Không chạy hồi quy rộng, `changed`, `final`, `delta` hoặc benchmark toàn tuyến. Giữ các tồn đọng [Phase 14](../README.md). Không nâng cấp trạng thái nghiệm thu phát hành.
