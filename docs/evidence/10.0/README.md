# 10.0 · Kiểm tra luồng giao diện trước thiết kế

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

## Đo tiếp trên cùng build

- Theo [QA](../../QUALITY_ASSURANCE.md), kiểm 1920×1080, 1366×768, 1024×768, 844×390, 667×375 và 390×844. Ghi riêng chuột/phím, chỉ bàn phím và chạm. Phân biệt giả lập với thiết bị thật.
- Mỗi dòng bằng chứng cần ID, trạng thái đầu, đường hoàn tất/hủy/lỗi, số nhấn, số lần quay lui, focus trước/sau, vùng chạm, ảnh gốc và kết quả. Kiểm vùng 44×44 CSS px, chữ dài, góc nhìn phao, tâm và vùng ngón cái theo [hệ giao diện](../../UI_DESIGN_SYSTEM.md).
- Đo từ sự kiện mở đến panel hiển thị và nhận được thao tác. So đứng yên với đang giữ. Tách số lần render, chờ tải thế giới và chờ ghi. Không tính timeout trước HUD là lỗi mở panel.
- Chưa đo thời gian, chưa thu ảnh UI-00 và chưa nghiệm thu. Giữ [D128](../09.9/tests.md) riêng. P13 là yêu cầu tương lai sau 10.1. Chỉ ghi nhận vấn đề trong 10.0, chưa sửa UI.
