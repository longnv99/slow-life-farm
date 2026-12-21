# 02 · Điều hướng và phục hồi

## Các lớp đang chạy

```text
Trang → PlayRequest → đọc snapshot + dựng cảnh
  ├─ thiếu WebGL2 / mất context → hướng dẫn, khôi phục hoặc tải lại
  ├─ writer khác → chỉ xem → đóng thẻ ghi rồi tải lại
  ├─ lỗi → xuất dữ liệu lỗi → chọn bản hợp lệ → xác nhận → reload
  ├─ pending → Giữ / Thả → chờ ghi thành công ─┐
  │     └─ đầy → cất → Quay lại → quyết định  │
  └─ sẵn sàng ────────────────────────────────┘
      H17 một lần → hết cảnh / Space / Bỏ qua / OFF → điều khiển
        ├─ Tâm + A → đất, đàn, nhà, quầy, bếp, thùng, kệ
        ├─ 6 → Ném → Chờ → Cắn → Kéo → Kết quả → HUD
        ├─ I / túi → Túi ⇄ Kho → Tiếp tục → HUD
        ├─ Tab / sách → Cá ⇄ Vườn ⇄ Đàn ⇄ Bếp → HUD
        └─ Esc / pause / blur → Tạm dừng
             ├─ Thời tiết → Quay lại (đúng focus) / Tiếp tục
             ├─ Túi & kho nhà → Tiếp tục → HUD
             ├─ Lưu & khôi phục → chọn bản → Hủy / Thay thế
             └─ Tốc độ, âm, tiện nghi, phím, FOV → Tiếp tục
  Rời trang → đóng băng, xóa input, thử flush. Không có nút kết phiên riêng.
```

Mở lại từ Pause không chạy lại H17. Pending khi đang chơi về HUD sau quyết định. Pending lúc boot mới chuyển H17. Đổi thời tiết Creative và thử đồ Creative có hai chủ state khác nhau. Xem [App](../../../src/ui/App.tsx), [PlayRequest](../../../src/ui/play.ts), [Result](../../../src/ui/Fishing.tsx) và [FS](../../../src/farm/session.ts).

**Focus thực đo** · Esc → Thời tiết, Enter → Đà Lạt, Quay lại → Thời tiết, Tab → Túi, Tab → Lưu, Enter → body, Tab → Lưu ngay, Quay lại → body, Tab → Thời tiết. Từ Lưu, Esc → HUD. I ở Thời tiết cũng đóng dialog. Khi đổi phím, Esc chỉ hủy gán. Trong Result, Esc giữ quyết định. Nhập tệp rỗng qua automation vẫn ở Nhập. Focus hộp chọn tệp gốc của OS chưa đo. [live](measurements/live.json) · [input](measurements/input.json) · [pending](measurements/pending.json).

## Khi có lỗi

**D** = quan sát chẩn đoán, **M** = đọc mã, chưa xác nhận hành vi thực. “Lặp” đánh giá hàng rào gửi hai lần, không suy an toàn tổng quát từ một mẫu. Kiểm lại cả double-click, back khi đang ghi, reload giữa chừng và mất writer cho các giao dịch ở 10.3/11.5.

|Tình huống · nguồn|Người chơi thấy và hiểu gì|Lối an toàn, phần còn thiếu|Dữ liệu · lặp · xác nhận|
|---|---|---|---|
|Túi đầy D, S27|Nêu cá vẫn chờ, khóa Giữ|Cất đồ rồi Quay lại, hoặc Thả|Pending giữ qua Esc. Guard ID, saving. Thả là quyết định trực tiếp|
|Kho đầy D, S20|“Kho đầy · Đồ vẫn ở trong túi”|Đổi món/lấy bớt nếu có thể, đóng|Preview chặn, r1 không đổi. Không cần xác nhận|
|Hai ngăn đầy M|Kho không nhận thêm loại mới, chỉ cho cất khi pending|Thử gộp vào chồng còn chỗ hoặc Thả. Không hứa luôn có cách Giữ|Không mở bán từ xa. Kiểm lại trạng thái cực hạn|
|Thiếu xu D, S22|999 hạt, Chưa đủ tiền|Giảm lượng, xem lại giá|Mua bị khóa. FS kiểm preview và trading, không xác nhận riêng|
|Thiếu nguyên liệu D, S29|Nêu “Thiếu 1”, Nấu mờ|Đổi món, đóng lấy từ kho|Không trừ. Hủy trước saving, FS kiểm đơn|
|Bản hỏng D, S04|Thông báo chung lỗi ghi/xung đột, khó biết bản nào|Lưu → Xuất dữ liệu lỗi, kiểm backup. Không có bản thì báo thiếu|r77 còn sau xem. Không tự tạo mới. Xác nhận trước thay|
|Ghi thất bại D, S39|Abort hiện “Không thể lưu”, hướng dẫn xuất|Xuất trước, kiểm thẻ/dung lượng. Khi lỗi đang chơi có thể không còn nút thay|r1 giữ. Dừng ghi, không retry tự động. Xác minh khả năng cứu trên reload|
|Nhập lỗi D, S40|JSON lỗi báo dữ liệu còn nguyên|Chọn lại, hủy hoặc quay lại|r2 giữ. Kiểm kích thước, game, schema. Chỉ xác nhận sau preview hợp lệ|
|Cá chờ D, S28|Quay lại sau cất, mất focus|Chọn Giữ khi đủ chỗ. Lỗi ghi dùng Lưu|r1→2→3, reload vẫn 1 cá. Không tự giữ|
|Writer locked D, S05|Chỉ rõ đóng thẻ giữ quyền rồi tải lại|Reload sau đóng, không chuyển quyền tự động|Read-only. Không có lệnh ghi để lặp|
|Nhiều thẻ D/M|Hai thẻ cùng origin tái hiện cảnh báo|Không buộc tắt thẻ đang ghi. Thiếu Web Locks chưa thử|Web Locks và so revision trong transaction. Tranh chấp CAS chỉ đọc mã|
|Mất WebGL D, S03|Cảnh dừng, nút tải lại rõ|Chờ phục hồi hoặc reload|Xóa input, pause âm. Chưa xác minh ghi đồng thời, rủi ro phần dirty. Không tự gửi lại|
|Offline D, S42|Ngoại tuyến + Mô phỏng|Online bỏ cảnh báo, đồng bộ khi chơi nếu đến hạn|Không đổi farm clock, request có generation. Không chứng minh mở trang từ cache khi mất mạng|
|Từ chối vị trí D|Nêu đã chọn Đà Lạt|Có thể chọn lại hoặc Creative|Opt-in trước hỏi, không cấp tọa độ thật. Không ghi world|
|Audio bị chặn D/M|Giả lập constructor từ chối, vẫn vào Pause, không báo nguyên nhân|Thử gesture, mute còn đường điều khiển. Chưa nghe âm thật|Không có giao dịch. resume bị reject được bỏ qua trong FarmAudio|
|Settings sai D|“Cài đặt mặc định chỉ áp dụng cho phiên này”|Chơi được. Thiếu cách sửa bản hỏng tại chỗ|Load mặc định, kiểm revision riêng. Không ghi world. Thử nhấn lặp chưa đo|

Đối chiếu [recovery](measurements/recovery.json), [faults](measurements/faults.json), [garden](measurements/garden.json), [kitchen](measurements/kitchen.json), [world](../../../src/persistence/world.ts), [Saves](../../../src/ui/Saves.tsx), [trade](../../../src/inventory/trade.ts), [settings](../../../src/persistence/settings.ts) và [audio](../../../src/audio/farm.ts). Không có bằng chứng mất dữ liệu hay nhân thưởng trong mẫu đã chụp. Giữ mọi guard, không coi đó là PASS SAVE-01–05.
