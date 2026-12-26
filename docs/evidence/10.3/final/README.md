# 10.3 · Kiểm tra cuối PR #28

[So ảnh và xem video](review.html) · [D108, chi phí và kiểm tra còn thiếu](qa.md) · [Ma trận Chromium](matrix.md) · [Hồ sơ D141](../README.md) · [Quyết định D142](../../../DECISIONS.md#d142)

**Development Acceptance · PARTIAL. Release Acceptance · PARTIAL.** Giữ các lỗi và nghĩa vụ máy thật theo D140 và D142. Chưa đủ bằng chứng để xác nhận toàn bộ UI-03 hay đề xuất merge. Không mở 10.4.

## Self Review & Final Refinement

Đối chiếu toàn diff từ `44a9291` sau #27 với [UI-03](../../../../phases/10.3-gameplay.md), [ma trận tương tác](../../../INTERACTION_MATRIX.md), [Cozy Soft Glass](../../../UI_DESIGN_SYSTEM.md), [Mobile V3.3 A](../../10.1/mobile-v33/final/README.md) và [Mouse Look](../../10.1A/final/README.md). Đối chứng sửa lỗi từ `66befa5`. Thay đổi runtime chỉ ở `src/ui`. Giữ nguyên `FarmSession`, giá, giới hạn chồng, phần thưởng, hai đồng hồ, điều kiện tương tác, dữ liệu world v6, Pointer Lock và ánh xạ phím.

| Phát hiện | Thay đổi và kiểm lại |
|---|---|
| I05/C12 · Đếm ô bỏ sót trường hợp gộp đúng loài. Khi cả hai ngăn đầy, gợi ý có thể không tìm ra phương án. | [canKeepCatch](../../../../src/ui/stock.ts) gọi `adjust` giống lệnh Giữ. Thử cất một cá cùng loài qua `trade` trước, sau đó mới thử phần lẻ hoặc một chồng khác. Kiểm đồng thời sức chứa kho và túi sau cất. Không dự đoán thêm một lần cất khi đã có thể quay lại. |
| I04–09 · Biên nhận làm mất dự báo lần tiếp theo. Lúc hết xu, nút bị khóa nhưng vẫn báo đã mua. | [Inventory](../../../../src/ui/Inventory.tsx) gắn kết quả với đúng bản đã ghi. Tính lại preview cho lệnh kế tiếp, ưu tiên lý do khóa tại chân bảng, giữ biên nhận trước ở phần chi tiết khi cần. Đổi hàng, lượng hoặc tab xóa biên nhận. Trạng thái chờ, lỗi ghi, chỉ xem và khóa câu vẫn có ưu tiên. |
| H09 · Trở lại bếp khi thiếu món thứ hai làm mất focus. | [Kitchen](../../../../src/ui/Kitchen.tsx) chọn nút xem kho nếu còn hàng cần lấy, nút nấu nếu đủ, hoặc món đang chọn. Không tự kích hoạt Thưởng thức. Kiểm Esc, nhận biên nhận, Tab → Enter, chạm, Tab sang Trứng chiên và trường hợp đủ đồ. |
| Tự phát hiện khi so ảnh · Hàng Bò khuất điều kiện mở chuồng ở 667×375. Nút nấu bị khóa vẫn xanh và nút Mua khó đọc. | Tăng chiều cao riêng khi mở rộng trong giới hạn vùng khả dụng và đặt nút xác nhận cùng phía với thao tác mua. Khôi phục kiểu khóa của theme ở các nút chính gameplay. Kiểm lưới 10 mục, màu chữ nút Mua, nền nút Nấu và so lại ảnh. |
| Tự phát hiện khi kiểm lại · Gửi Tab ngay sau nhấn Lấy có thể đến trước lúc IndexedDB ghi xong. | Test yêu cầu phần biên nhận thực sự có focus trước khi gửi Tab hoặc chạm Trở lại. Giữ nguyên thời hạn, không thêm sleep vào đường nghiệm thu. |

## Dữ liệu và thao tác

[Unit](../../../../tests/unit/inventory.test.ts) kiểm tính hợp lệ của world và chồng. [Ca Chromium](../../../../tests/browser/inventory.spec.ts) dùng context riêng, kho thật trong IndexedDB của trình duyệt thử nghiệm. Không sửa save của người chơi.

| Tình huống đã kiểm | Kết quả quan sát |
|---|---|
| Túi 24/24, kho 48/48, lần bắt 198 | 99 chép trong túi, 98 trong kho. Cất 2 bị chặn. Chọn Tất cả được 1. Đúp cất chỉ ghi revision 2, túi 98, kho 99, vẫn 24/24 và 48/48. Cá chờ và sổ không đổi. Trở lại với cá → Enter ghi revision 3, túi 99, kho 99, hết pending, giữ 198/198. Đọc lại túi sau reload. |
| Quầy và mở rộng | 108 → 104 xu, hạt 6 → 7. Dự báo 7 → 8 và còn 100 xu nếu mua tiếp. Chuyển Mở rộng, mua 12 ô, đất 24 → 36, còn 4 xu. Quay lại mua lần cuối, revision 4 có 8 hạt, 0 xu và lý do Chưa đủ tiền. |
| Bếp | Xem cà chua rồi Esc trả đúng nguồn. Lấy 1 quả rồi trở về, vẫn thiếu xà lách. Revision 5 còn 1 quả trong túi, 0 trong kho, 0 Salad. Ca riêng lấy trứng trả focus vào Nấu món này, đóng vẫn còn trứng và chưa có món mới. |
| Kệ và Creative | Có 12 vật, Sách cũ đã ở ô 01, 0°. Không được nhấc trực tiếp từ danh sách. Mở rồi bỏ bản nháp và đóng kệ, so toàn snapshot với revision 5. |

Fixture quầy, bếp và kệ dùng hook DevTools **chỉ trong test** để gọi `PlayRequest.panel` từ menu trên build production. Thao tác trong bảng qua chuột, phím hoặc chạm Playwright, dùng lệnh và lưu thật. Vì thế nền là cảnh menu. Chưa chứng minh đường đi tới quầy, bàn bếp, nhắm vật thể hoặc hoạt động tay trong cảnh. Các ca đi bộ và điều kiện khoảng cách vẫn nằm nguyên trong ma trận. Phụ thuộc vào cấu trúc React root của fixture cần kiểm lại khi thay phiên bản React.

## Rà lại toàn bộ UI-03

Giữ [cách đếm bước và ma trận trước](../README.md). J13 vẫn là bốn thao tác khi đề nghị hợp lệ, kể cả gộp chồng. J07 và J08 giữ đường xác nhận, hủy. Không thêm bước vào luồng đang đủ nguyên liệu.

| ID | Đối chiếu và giới hạn |
|---|---|
| I01–06, A14 | Cùng Inventory cho thùng và túi. Kiểm danh mục đầy, tổng hợp đàn, 0, Tất cả, giao dịch hai chiều và quyết định cá. Còn kiểm đi tới hai thùng, trang bị và đàn đủ 16 con qua tương tác thực. |
| I07–14 | Quầy, số dư và thêm đất có bằng chứng từ panel. Giữ kiểm domain bán cá, cấm bán hạt, trợ cấp, chuồng, đất, kính và mua đàn. Cần đi tới quầy và kiểm lặp suốt hành trình, kể cả sau lỗi ghi. |
| F10 | Cảnh báo nhổ có tên, ô, khu vực và kết quả. Kiểm lại quyền ghi và farm trước thực thi. Còn nhổ và hủy ngoài trời, nhà kính khi khóa chuột và chạm. |
| C11–14 | Giữ, thả, chờ ghi, quay lại và sổ dùng số đã ghi. Còn chuyến câu đầy đủ, chuyển cảnh và ghi chậm. |
| H09–11 | Đã kiểm đường tắt kho, không tự nấu hoặc ăn. Domain kiểm hủy, lặp và sát hạn. Còn thực hiện tại bếp, phím khi khóa chuột, ăn và bán rồi tải lại. |
| H12–16 | Đã kiểm kệ và bỏ nháp. Giữ luật xoay, đặt, vật cản và sổ bốn tab. Còn thao tác trong nhà, chuyển vật, cả hai cách nhập và sổ đầy. |
| S02–06 | Rà guard ghi và thay thế, preview nguồn, hủy, tải JSON, phục hồi, save cũ. Còn quota, quyền, trình chọn tệp và chuyển thẻ trên thiết bị đích. |

Xem [kết quả theo ca](matrix.md) để tách PASS khỏi phần chưa chạy. Mọi mục còn thiếu tiếp tục theo gate đã duyệt. Không lấy kết quả từ ảnh hay thời gian giả lập để đóng gate.
