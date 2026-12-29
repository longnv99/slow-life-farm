# Giao diện Cozy · chuẩn Phase 10

**Đích**. Từ cảnh chơi luôn biết đang cầm gì, sẽ tác động vào đâu, đã ghi chưa và cách hủy. Kế thừa [UX_ART](UX_ART.md) và [ma trận](INTERACTION_MATRIX.md). [D131](DECISIONS.md#d131) chốt **Cozy Soft Glass**. [Sáu màn](evidence/10.1/soft-glass/README.md) · [Tất cả token và thành phần](evidence/10.1/soft-glass/system.md) · [Kiểm chứng](evidence/10.1/soft-glass/verification.md). Đã duyệt vòng 2 tại 1ac21a6. [D133](DECISIONS.md#d133) áp dụng giới hạn trong game. [Bản đồ thành phần và phép đo](evidence/10.1/implementation/README.md). Đây là phạm vi cũ. [D134](DECISIONS.md#d134) dùng [63 mẫu](evidence/10.1/refinement/matrix.md) cho toàn bộ bề mặt liên quan.

Ở 1366×768, Tạm dừng 496×538 lệch trái, 2 cột × 3 hàng, Tiếp tục riêng. Túi 902×532, hành động nằm ngoài vùng cuộn. Cài đặt 964×548 gồm Chung, Đồ họa, Âm thanh, Điều khiển, Chuyển động. Cửa sổ dọc được hỗ trợ dùng bộ chọn. Giới hạn cả hai chiều theo 100dvh và safe area, giữ focus khi lùi từng lớp.

| Nhóm | Quy ước | Kiểm thử |
|---|---|---|
| Màu | Kính kem rgba(255,243,218,.84), chữ #19351F, kem #FFF8DE, xanh rừng #283F26, sage #A3B18A, gỗ #BC9B78, champagne #FFCF77. Một lớp blur 16 px khu trú mỗi bảng. Fallback đặc #EDDFC6 và gợi ý #233F29. Cảnh báo có icon và câu hướng dẫn. | Đo trên nền sáng nhất, tối nhất, mưa, đủ 4,5:1 chữ thường và 3:1 chữ lớn và thành phần cần nhận diện. Không dựa vào màu. |
| Chữ | Be Vietnam Pro 500/700 cho toàn bộ chữ chức năng. Ở 1672×940, tiêu đề khoảng 57–64 px, nhãn 31–39, giải thích 18–26. Thu gọn theo màn. Số so lượng dùng ô 0,72 em. Logo Lobster Two 700 italic với huy hiệu hồ và thông. | Dấu tiếng Việt đủ, không cắt dòng, tên dài, số lớn, phóng chữ 200% vẫn thao tác và cuộn được. |
| Khoảng và cỡ | Đơn vị 4, khoảng 8/12/16/24/32, minh họa vật thể nổi theo tỷ lệ của slot, ký hiệu thao tác nét gọn, vùng bấm ≥44×44 CSS px. Tách hai thao tác trái nghĩa. | Đo rect gồm vùng bấm thực, mép safe area, bàn phím ảo, xoay ngang/dọc. |
| Thành phần | Nút chính, phụ, nguy hiểm, icon có tên, slot, item, tabs, bộ đếm, slider, progress, toast, tooltip, inspector, dialog. | Default, hover nếu có, điều hướng bằng phím, pressed, selected, disabled có lý do, pending, success, empty, error và retry an toàn. |
| Chuyển động | Phản hồi 145 ms, nhấn tức thì. Giảm rung camera độc lập với H17, môi trường, lò và tay. Giảm toàn cục theo OS/Bật/Tắt giữ lựa chọn riêng theo [10.2](../phases/10.2-shell.md#motion). | Nhiều thao tác nhanh chỉ gửi một lệnh. Đóng trả focus đúng vị trí. |

**Focus trong game.** Khi mở bảng hoặc dùng Tab, các điều khiển giữ bề mặt bình thường, không thêm viền hoặc bóng theo focus. Giữ phản hồi khi rê chuột, nhấn và chọn. Khi hệ điều hành yêu cầu tăng tương phản hoặc dùng bảng màu bắt buộc, hiển thị viền bàn phím bằng màu hệ thống. [Ảnh và kiểm tra](evidence/11.7d/focus.md).

## Bản đồ luồng và tiêu chí giảm thao tác

1. **Vào game**. [10.2](../phases/10.2-shell.md) cho Chơi mới (xác nhận khi thay thế) hoặc Tiếp tục (world hợp lệ). Settings và Credits dùng được bằng phím. Loading chỉ rõ cách xử lý lỗi. Phục hồi và quyết định cá ưu tiên trước H17. Sau đó mở mắt một lần hoặc đứng cạnh giường khi đã tắt. Nút Bỏ qua có nhãn, nhận Space hoặc chạm, không kích hoạt nút nằm dưới. Trả HUD trước tutorial.
2. **Chơi**. Tâm và một gợi ý ưu tiên. Chỉ mở bảng giống khi chọn hạt. Hiển thị giờ, nguồn thời tiết và cảnh báo lưu ở rìa. Khi câu dành hành lang giữa cho phao và bên cạnh cho tension. Ẩn HUD luôn có nút phục hồi. Tín hiệu quan trọng có chữ khi mute. Tutorial ngữ cảnh 3–5 phút, bỏ qua và phát lại.
3. **Đồ**. Túi từ cảnh bằng một lệnh, sang kho trong cùng panel. Xem tên, tồn hai bên, giá và lượng trước xác nhận. Chuyển, mua và bán có trạng thái chờ, không báo thưởng trước commit. Đang chờ cá chỉ cho cất bớt và quay lại. Sổ bốn tab có trạng thái chưa khám phá.
4. **Nhà**. Hiển thị thiếu nguyên liệu ngay ở công thức, preview vị trí trang trí cho biết vì sao không hợp lệ. Không che vật đang đặt. Hủy luôn trong tầm và không tốn đồ.
5. **Dừng**. [Mouse Look](../phases/10.1A-mouse-look.md) trả con trỏ khi mở UI. Escape nhả khóa trước. Sau đóng panel chỉ khóa lại bằng gesture mới. Resume không gọi H17. Menu dừng simulation, có điều khiển, đồ họa, âm, giờ, tiện nghi, lưu và khôi phục. Phân biệt backup luân phiên và trước thay thế. Hiển thị bản sẽ thay, ngày, nguồn và cảnh báo. Hủy mặc định an toàn, không xóa dữ liệu lỗi. Dialog giữ focus, Esc/back đóng lớp trên trước, không nuốt Tab trong panel.
6. **Chạm**. Joystick, vuốt và action ba ngón độc lập. Cho đổi vị trí, cỡ và reset. Điện thoại dọc chỉ hiện [hướng dẫn xoay](QUALITY_ASSURANCE.md#mobile-landscape) trên nền mờ. Không để cuộn menu tác động cảnh. Thử trên máy có cả chuột và cảm ứng.

10.0 ghi số lần nhấn, thời gian, lỗi và số bước quay lui của từng luồng trước khi sửa. Đếm từ cùng điểm đầu đến cùng kết quả đã lưu, tách thời gian chờ gameplay. Luồng có bước thừa phải ít hơn sau đổi, luồng còn lại không tăng nếu không có lý do an toàn được ghi nhận. Không bỏ xác nhận nhổ, nhập hay reset để giảm bước. Đo lại cùng kịch bản ở 10.5.
