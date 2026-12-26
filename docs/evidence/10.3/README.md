# Gameplay UI · 10.3 · UI-03

[Ảnh và clip trước/sau](review.html) · [Kết quả D108](qa.md) · [Ca Chromium](matrix.md) · [Phạm vi](../../../phases/10.3-gameplay.md) · [Quyết định D141](../../DECISIONS.md#d141)

**Development Acceptance · PARTIAL.** Chủ dự án duyệt tích hợp 10.2 và mở riêng 10.3 theo D85 trên `main` sau [PR #27](https://github.com/longnv99/slow-life-farm/pull/27), `44a9291bfc8f58ae10ffc19198a93c83753621ac`. Nhánh `phase/10.3-gameplay-ui`. Thay đổi ứng dụng nằm trong `src/ui`. Giữ world v6, hai đồng hồ, giá, giới hạn, quyền ghi, điều kiện nhận thưởng, camera và cách lấy Pointer Lock. Không đổi engine, phụ thuộc, dữ liệu lưu hay ánh xạ phím.

**Release Acceptance · PARTIAL.** Chưa đóng UI-03. Giữ nguyên [FAIL, PARTIAL và các nghĩa vụ D140](../10.2/final/qa.md) ở Phase 11. Hàng đợi thuộc từng phiên và từng bộ mã nguồn. Không chuyển PASS giữa hai bản. Dừng tại 10.3.

## Một chỗ trống cho cá

Cùng một fixture world v6 trên Chromium production. Cá chép 40 cm, 2 kg, ID 1 đang chờ. Trong túi có 1.980 xà lách (20 chồng), ba loại hạt và phân bón. Hết cả 24 ô dù chỉ có 5 loại. Trước đây còn nhiều ô minh họa trông như có chỗ trống, lượng mặc định là 1. Chuyển một hạt trong chồng sáu hạt vẫn không đủ chỗ.

| Thời điểm | Túi | Kho | Quyết định |
|---|---|---|---|
| Mở kết quả, thử vào kho rồi quay lại | 24/24, 6 hạt xà lách | 0/48 | Giữ nguyên cá đang chờ |
| Xem đề nghị | 6 → 0 hạt | 0 → 6 hạt | Có thể sửa lượng hoặc hủy. Chỉ cho cất |
| Sau khi ghi thành công | 23/24, 0 hạt | 1/48, 6 hạt | Biên nhận được focus. Cá vẫn chờ |
| Trở lại với cá | 23/24 | 1/48 | Focus ở Giữ cá. Vẫn có thể thả |
| Giữ, đọc lại sau reload | 24/24, 1 chép | 1/48 | Không còn pending. Sổ ghi bắt 1, giữ 1 |

[Đề nghị chồng](../../../src/ui/stock.ts) thử phần lẻ hoặc một chồng trọn theo thứ tự danh mục. Cả kho lẫn khả năng thêm đúng loài vào túi phải hợp lệ. Kho 48/48 vẫn có thể nhận thêm vào chồng cùng loại. Khi không có phương án một lệnh, người chơi vẫn có thể tự chọn lượng và xem lý do từ domain. Không tự cất, tự bán hoặc tự quyết định cá.

## Đối chiếu hành trình 10.0

Giữ biên đếm của [ma trận ma sát](../10.0/friction-matrix.md) và [danh sách vấn đề](../10.0/issues.md). Cột số bước mô tả đường thành công ngắn nhất với cùng tiền điều kiện. Không tính các lần quay lại cố ý để kiểm hủy. Chỉ J13 có clip thực hiện trọn luồng trước và sau trong bộ này. J06 đã thử từ panel với dữ liệu dựng, còn bước mở từ trong cảnh và J03 cần đối chứng hành trình trực tiếp.

| Hành trình | Trước → sau | Hành động và đường hủy |
|---|---|---|
| J03 · thu và cất | 12 → 11 | Sau bốn cặp chọn dụng cụ và thao tác, mở Túi → Cất → đóng. Chỉ gợi ý rau từ lần hái đã lưu, còn tồn và không có ghi tồn kho đang chờ. Có thể chọn lại. |
| J06 · chuyển hai chiều | 8 → 7 | Mở Túi → hạt cà rốt → tăng → cất → Xem lô vừa cất ×2 → lấy → đóng. Lối tắt dùng đúng loại, lượng và đối tượng farm vừa lưu. Đổi tab thông thường vẫn về 1. |
| J07 · quầy | Giữ các bước | Chỉ mở tại quầy. Mua vật tư, Bán từ túi, Mở rộng hiện giá, tồn, số dư hoặc lý do chặn. Hủy trước gửi bằng đóng bảng. |
| J08 · bếp | Giữ nếu đủ đồ | Chọn món → nấu → thưởng thức. Nếu thiếu nhưng có hàng trong kho, xem đúng nguyên liệu → lấy → trở lại món đang chọn. Bếp vẫn chỉ tiêu nguyên liệu từ túi. Hủy trước hạn giữ nguyên đồ. |
| J09 · trang trí | Giữ các bước | Chọn đồ, xem điểm đặt và hướng, xoay, đặt hoặc hủy. Đồ đã đặt có ô và góc. Nhãn Creative đi cùng bản nháp. Nút bỏ bản nháp và reload giữ bố trí thật. |
| J12 · lưu | Giữ xác nhận | Xem nguồn, ngày khi có, xu, thời gian, đất, đàn và cá chờ trước thay thế. Hủy về đúng nút. Nhập cùng tệp lần nữa được. Phân biệt bản luân phiên với mốc trước thay thế, lưu lỗi với không đọc được và chỉ xem. |
| J13 · túi đầy | 5 → 4 | Cất đồ vào kho → Cất vào kho → Trở lại với cá → Giữ cá. Bớt chọn “Tất cả”. Thử quay lại trước khi cất không làm mất quyết định. |

UX03/09/14 nằm ở [Lưu & khôi phục](../../../src/ui/Saves.tsx). UX04 nằm ở [kết quả cá](../../../src/ui/Fishing.tsx). UX10 nằm ở [túi và quầy](../../../src/ui/Inventory.tsx). Các mốc nghiệm thu bên dưới giữ riêng phần đã thử và phần cần kiểm thêm.

## Ma trận UI-03

Các kiểm tra unit nêu dưới đây thuộc lượt D. Xem [từng ca browser, thời gian, lỗi và phần hoãn](matrix.md) để phân biệt kiểm domain với thử toàn hành trình.

| ID | Đường lệnh, guard và bằng chứng | Phần còn cần đối chứng |
|---|---|---|
| I01–03, A14 | Túi và thùng dùng chung Inventory, tổng hợp đàn dùng ID, tên, gắn bó và số lần thu × sản lượng. Trang bị qua ô 3. [Unit túi](../../../tests/unit/inventory.test.ts), [đàn](../../../tests/unit/animals.test.ts), ca UI-03 danh mục đầy. | Đi tới cả hai thùng, đổi dụng cụ khi đang nhắm, mua đàn khác thứ tự và kiểm sau reload. |
| I04–06 | Nhập, ±, Tất cả dùng giới hạn thực của chồng, tiền và ngăn đích. Xem hai số trước/sau. Thử 0, thiếu 1 chỗ, kho đầy còn gộp được, chuyển hai chiều, bấm đúp và cá chờ trong [inventory.spec](../../../tests/browser/inventory.spec.ts). | Đối chứng bàn phím ảo và quay lại bằng cử chỉ trên máy thật. |
| I07–10 | Dùng trade và relief. Hạt không bán, bán cá kiểm sổ, trợ cấp chỉ khi đủ điều kiện. Unit kiểm tràn số, thiếu xu, 99/100, rollback, bán và nhập lại. LIFE-02 kiểm 0 xu. | Hai lượt LIFE-01 qua quầy thật, trang bị, mua bán, kiểm tổng sau tải lại. |
| I11–14 | offers và purchase giữ nguyên điều kiện đất, nhà kính, từng chuồng và trần 16 con. [Unit mở rộng](../../../tests/unit/expansion.test.ts) và session kiểm điều kiện, chi phí và lỗi ghi. | Chạy qua lối đi mới, mua lặp, kiểm lại vật nuôi sau ghi lỗi trên cảnh thật. |
| F10 | Cảnh báo hiện tên cây, vị trí, kết quả đất đã xới và không có thu hoạch. Giữ cây là đường an toàn. Kiểm lại farm, quyền ghi và tồn đang chờ trước perform. [Unit vườn](../../../tests/unit/farm.test.ts). | Nhổ/hủy trong vườn và nhà kính, đúp, chuột khóa và chạm. |
| C11–14 | Chờ ghi sổ mới cho quyết định. Thả giữ kỷ lục. Sổ hiện bắt, giữ, thả, bán, nấu và kỷ lục. [Unit cá](../../../tests/unit/fishing.test.ts), [migration](../../../tests/unit/migration.test.ts), ca SAVE-01 và UI-03 C12. | Đi câu → lên bờ, journal khi Bite và ghi chậm trên thiết bị đích. |
| H09–11 | [Bếp](../../../src/ui/Kitchen.tsx) dùng prepare, kiểm loài, thiếu đồ, chỗ sau trừ, tiếp tục qua startMeal. [Unit bếp](../../../tests/unit/cooking.test.ts) có hủy sát hạn, đúp, preview cũ và chờ lưu. | Toàn luồng ở bàn, hủy rồi nấu lại, ăn ngay bằng phím khi khóa chuột, bán món và tải lại. |
| H12–16 | Kệ 12 món, vị trí và hướng, danh sách thao tác chung. Nhật ký Vườn/Đàn/Cá/Bếp đọc journalFarm. [Unit trang trí](../../../tests/unit/decor.test.ts) kiểm cản đường, lỗi ghi, di chuyển, nháp tách biệt và mở sổ lần đầu. | Chơi trọn vòng trong nhà, hai kiểu input, đọc cả bốn tab với dữ liệu đầy. |
| S02–06 | Giữ khóa đồng bộ và aria-busy, preview và hủy khi nhập, phục hồi và tạo mới. Cài đặt nằm ngoài world. Giữ hạn 512 KiB. [Unit lưu](../../../tests/unit/save.test.ts), migration và các ca SAVE trong inventory.spec. | Đối chứng quota và chọn tệp thật, nhiều tab, cử chỉ hệ điều hành và quyền lưu. |

## Input và giao dịch

- Dùng Cozy Soft Glass và Mobile V3.3 A. Cụm số lượng và lệnh chính nằm ngoài vùng cuộn vật phẩm. Tên, số, mũi tên, trạng thái và dấu chọn bổ sung cho màu. Sáu kích thước chẩn đoán được ghi trong [QA](qa.md).
- Giữ Mouse Look và P13. Mở dialog trả chuột, dùng Tab, Enter và Esc. Trở về cảnh cần cử chỉ mới để lấy khóa. Khi khóa, gợi ý thu sản phẩm hiện phím đang gán. Dùng lăn/chọn cho luống và trang trí, phím hủy cho bếp, phím hành động cho món đã dọn. Thao tác chạm và phím cùng đi tới lệnh hiện có.
- D40 dùng dữ liệu đã ghi khi đang chuyển. Bản xem trước giữ tham chiếu tới farm. Trong lúc gửi, chặn đổi panel, gửi lặp và đóng bằng Esc. Sau await, chỉ đưa biên nhận thành công khi session xác nhận. Khi ghi lỗi, giữ đường xuất/khôi phục. Không cộng hàng, trừ tiền hoặc thay sổ trong component.
