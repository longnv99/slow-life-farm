# 10.0 · Kiểm tra luồng giao diện trước thiết kế

**UI-00 · PARTIAL** · [Review tương tác](review.html) · [Nghiệm thu và cách tái lập](acceptance.md) · [20 vấn đề theo ưu tiên](issues.md)

Bản chạy giữ nguyên game tại `57d690f`. Khảo sát 44 màn, bảng và trạng thái, 14 hành trình, sáu kích thước, 83 ảnh trước sửa. Phát hiện đáng chú ý nhất là camera cần kéo lại khi tới mép. Khi Esc ở Lưu, người chơi ra thẳng cảnh. Khi quay lại bằng nút, focus rơi về body. Khi túi đầy, cất rồi Giữ và tải lại cho đúng một cá. [Giảm rung](motion.md) cũng rút H17 từ 5 xuống 0,85 giây và làm lửa tĩnh.

|Cần xem|Tài liệu và dữ liệu|
|---|---|
|Đi đâu và làm gì|[Kiểm kê](screen-inventory.md) · [Điều hướng và lỗi](navigation-flow.md) · [J01–J14](user-journeys.md) · [Ma sát](friction-matrix.md)|
|Điều khiển|[Desktop và P13](desktop-controls.md) · [Mobile](mobile-audit.md) · [Trợ năng](accessibility.md) · [Thử riêng steady](motion.md)|
|Thiết kế|[Thị giác và Astra](visual-audit.md) · [Hai phương án menu và thứ tự 10.1–11](recommendations.md)|
|Đo lường|[Chi phí](performance.md) · [Ảnh](screenshots/) · [JSON](measurements/) · [Kiểm trang review](check-review.mjs)|

Mở review.html cùng thư mục screenshots và các tệp đi kèm. Nếu trình duyệt chặn file cục bộ, phục vụ thư mục này trên localhost. Không cần dịch vụ bên ngoài. Các đoạn “chưa đo” dưới đây thuộc bản khởi tạo được giữ nguyên để đối chiếu.

---

## Hồ sơ ban đầu trước đo

**UI-00 đang thực hiện.** Mốc đọc mã [57d690f](https://github.com/longnv99/slow-life-farm/commit/57d690f217fc6209f76749235619d5f2e6bce54b) sau PR #20. Đây là khảo sát mã ban đầu. Các bước dưới đây chưa được đo trên trình duyệt. Không dùng làm kết quả playtest.

## Ba điểm cần thử trước

1. **Trở về từ Lưu & khôi phục.** Trong [App.tsx](../../../src/ui/App.tsx#L710-L716), bảng thời tiết trả focus về nút mở ở frame tiếp theo. Bảng lưu chỉ xóa panel. Mở từng bảng bằng bàn phím, quay lại, ghi `document.activeElement` và đích của Tab tiếp theo. Kiểm tra thêm khi hủy nhập tệp. Nếu focus mất, chuyển lỗi cho 10.2/10.3.
2. **Phân biệt Quay lại và Escape.** [Điều phối phím](../../../src/ui/App.tsx#L275-L300) đặt panel về null và đảo trạng thái pause khi Escape hợp lệ. Nút quay lại của bảng lưu về danh sách tạm dừng. Kiểm tra người chơi có quay lại gameplay ngoài ý muốn khi đang xem bảng con hay không. Tách Escape toàn màn hình, đổi phím, giao dịch đang chạy và cá chờ. Chưa áp dụng Pointer Lock.
3. **Túi đầy khi cá chờ.** [Result](../../../src/ui/Fishing.tsx#L161-L216) khóa Giữ khi đầy và khóa quyết định trong lúc ghi. Khi mở kho từ kết quả, thử hủy trước và sau khi cất một vật, sau đó chọn Giữ. Kiểm tra chuỗi focus, số lượng cá và revision sau reload. Không đóng kết quả bằng Escape hoặc chạy H17 trước khi ghi thành công.

## Bản đồ luồng theo mã

Đối chiếu với [ma trận](../../INTERACTION_MATRIX.md). Số nhấn dưới đây là đường dự kiến từ gameplay đang hoạt động, chưa bao gồm nhả phím, chờ hay đi bộ.

| Tuyến | Đường vào và ra | Chủ trạng thái và nhánh cần thử | Nơi xử lý |
|---|---|---|---|
| H17, S07–10 | Tải → phục hồi nếu cần → thức giấc → HUD. Space hoặc chạm Bỏ qua | PlayRequest, Wake, FarmSession. Thử lỗi đọc, khóa ghi, mất context, blur, OFF và phím đầu sau Skip | 10.2 |
| P01–P12, H01–06 | Đi, nhìn, tương tác cửa, ngồi, nằm, P07 về hiên | App, input, Fixtures. Tách kẹt phím khỏi nút bị che. Kiểm tra mất focus khi giữ | 10.1A, 10.2 |
| I01–06 | Mở túi trực tiếp 1 lần hoặc Tạm dừng → Túi & kho nhà 2 lần. Cất, lấy, đóng | App.panel, Inventory, session. So kho rỗng, túi đầy, lượng vượt tồn và quay lại khi đã chọn | 10.3 |
| I07–14 | Quầy → mua hoặc bán → đóng | Inventory, session. Kiểm thiếu tiền, bấm lặp, chưa mở khóa, không đổi tồn khi ghi lỗi | 10.3 |
| F01–14, A01–14 | Chọn vật tư → trồng, tưới, hái → chăm vật nuôi → thu sản phẩm | Inspector, Supplies, HUD. Kiểm hết vật tư, sai đích, ngắt giữ và thông báo ngoài khung | 10.3 |
| C01–14 | Ném → kéo → kết quả → Giữ hoặc Thả → HUD | LineHud, Result, session. Kiểm phao bị che, túi đầy, ghi lỗi và cá chờ sau reload | 10.3 |
| H07–16 | Chọn món → nấu → dùng hoặc bán. Chọn đồ → xoay → đặt hoặc hủy. Mở sổ → đóng | Kitchen, Cabinet, Journal. Kiểm thiếu nguyên liệu, vị trí cấm, sổ trống và thao tác hủy | 10.3 |
| W09–13 | Tạm dừng → thời tiết → quay lại hoặc chơi tiếp | WeatherPanel, mixer. Từ chối vị trí, offline, dữ liệu cũ, mute và focus | 10.2 |
| S01–06 | Tạm dừng → Lưu & khôi phục → thao tác → quay lại | Saves và session. Kiểm hủy tệp, tệp sai, backup, lỗi ghi, xác nhận trước thay thế. Dùng dữ liệu thử tách biệt | 10.2, 10.3 |

<a id="motion"></a>

## UI-00 · Giảm rung đang tác động ngoài camera

**Đã xác định từ mã, chưa đo trên trình duyệt.** [App](../../../src/ui/App.tsx) mô tả bước chân, tiếp đất, câu cá và góc mở. [Settings](../../../src/persistence/settings.ts) lấy `steady` đã lưu hoặc đọc `prefers-reduced-motion` khi thiếu. [Lake](../../../src/render/Lake.tsx) chuyển cùng cờ tới camera, H17, H06, tay, đàn vật nuôi, cây cỏ, hiệu ứng nước và cả phản hồi rung khi cá cắn. Vì vậy người chơi muốn giảm lắc khi đi bộ có thể mất chuyển động khác dù chưa tắt chúng.

| Kiểm tra trên bản hiện tại | Dữ liệu cần ghi |
|---|---|
| Chưa có settings, thử cả hai giá trị của hệ điều hành. Sau đó chọn trong game ngược với hệ điều hành và tải lại | Nhãn, giá trị lưu, nguồn mặc định và giá trị áp dụng |
| Giữ Thức giấc bật, chỉ đổi Giảm rung rồi mở phiên mới | [H17](../../../src/world/wake.ts) có đẩy chăn, ngồi và đứng hay chỉ chuyển sáng tĩnh 0,85 giây. Kiểm thêm Skip và OFF |
| Nhóm lửa H08 rồi so cùng góc và giờ khi đổi Giảm rung | [Lò](../../../src/render/hearth.ts) có thay đổi hình ngọn lửa, ánh hắt và khói theo thời gian hay không. Phân biệt lò tắt với hiệu ứng tĩnh |
| Đi bộ, tiếp đất, câu, dùng dụng cụ, nghỉ H06 và quan sát cây, mưa, vật nuôi | Ghi riêng lắc hình, FOV, hoạt ảnh, rung thiết bị, âm và tín hiệu gameplay. Giữ cùng preset và điều kiện |

**Đích 10.2** · [Tiêu chí tách cài đặt](../../../phases/10.2-shell.md#motion). Người chơi có thể giữ camera ổn định, xem trọn cảnh thức giấc và thấy lửa chuyển động mà không cần đổi cài đặt của máy.

## Đo tiếp trên cùng build

- Theo [QA](../../QUALITY_ASSURANCE.md), kiểm 1920×1080, 1366×768, 1024×768, 844×390, 667×375 và 390×844. Ghi riêng chuột/phím, chỉ bàn phím và chạm. Phân biệt giả lập với thiết bị thật.
- Mỗi dòng bằng chứng cần ID, trạng thái đầu, đường hoàn tất/hủy/lỗi, số nhấn, số lần quay lui, focus trước/sau, vùng chạm, ảnh gốc và kết quả. Kiểm vùng 44×44 CSS px, chữ dài, góc nhìn phao, tâm và vùng ngón cái theo [hệ giao diện](../../UI_DESIGN_SYSTEM.md).
- Đo từ sự kiện mở đến panel hiển thị và nhận được thao tác. So đứng yên với đang giữ. Tách số lần render, chờ tải thế giới và chờ ghi. Không tính timeout trước HUD là lỗi mở panel.
- Chưa đo thời gian, chưa thu ảnh UI-00 và chưa nghiệm thu. Giữ [D128](../09.9/tests.md) riêng. P13 là yêu cầu tương lai sau 10.1. Chỉ ghi nhận vấn đề trong 10.0, chưa sửa UI.
