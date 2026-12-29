# 11.7 · Ghế cửa sổ, màn chờ và xoay camera

[So ảnh trước và sau](review.html#hotfix) · [Quyết định D155](../../DECISIONS.md#d155) · [Điều khiển](../../../phases/11.7-lakeside.md)

Nhánh `fix/11-7-window-seat-touch` từ main `2615e33ab2bc9eeae4c69700cf9d86585611f005` sau khi PR #36 được hợp nhất. Phiên `seat117`, Chromium 156, WebGL 2 phần mềm ANGLE Mesa llvmpipe. Thiết bị chạm được mô phỏng trong Chromium.

## Kết quả tự rà soát

- **Ghế cửa sổ** · [Trước](touch-before.webp) · [Sau](touch-after.webp). Khi ngồi, HUD gỡ nút bàn tay. Mất quyền giữ con trỏ ở nút đã biến mất từng gửi lệnh ngắt và làm người chơi đứng lên. Bản sửa kết thúc lần giữ đó, vẫn hủy thao tác chưa được nhận và giữ cách hủy dùng công cụ. Ở 720 × 400 V5 Low, giữ ngón tay qua 8 khung, thả, chờ 6 khung, kéo đổi hướng, mở radio trống, đóng, đứng lên rồi chạm ngồi lại. Ảnh từ PaNj3v và PFqwAo. Playlist không quyết định việc ngồi.
- **Vào game** · [Trước](load-before.webp) · [Chơi mới](load-after.webp) · [Tiếp tục](load-continue.webp). Lớp nền tối xếp trên thông báo chờ dựng WebGL. Nay dùng một ảnh nền liên tục và thanh tải không báo phần trăm giả. Trạng thái đọc bản lưu riêng. Khi có khung hình chính, thông báo biến mất và ảnh mờ theo hoạt cảnh thức giấc. Giữ phím bỏ qua, khóa HUD trước khi sẵn sàng và đường báo lỗi. Dùng lại bản dịch 11 ngôn ngữ.
- **Xoay camera** · Kiểm tra trên ma trận camera thật khi đang ngồi. Kéo chạm 30, 60, 30, 0 px so với điểm đầu, góc quay khớp từng vị trí và không lệch sau thả. [Điều kiện dùng lại phản chiếu](../../RENDERING.md#pan117) chỉ áp dụng khi gương đủ vùng và không đổi điểm nhìn. Không làm trễ đầu vào, đổi độ nhạy hay giảm độ phân giải.

| Công việc trong tình huống kiểm soát | Trước | Sau |
|---|---|---|
| Lượt vẽ lại gương sau mẫu gốc ở sáu góc nhỏ khi đứng yên, ánh sáng ổn định, Low ngang 844 × 390, thấy trọn hồ | 6 theo điều kiện cũ, mỗi bước đều đổi góc | 0 theo VA-04 pan. Đổi góc lớn, dịch chuyển, đổi ống kính, cờ làm mới, hồ khuất rồi trở lại và khung hẹp đều vẽ lại khi cần |
| Lượt duyệt ma trận thế giới khi ngồi và có gương | 3 lượt theo mặc định Three.js | 1 lượt. Cập nhật riêng từng camera, trả trạng thái cả khi mất lượt vẽ phòng |

Đây là số lần thực hiện công việc theo mã và kiểm thử logic. Chưa đo nhịp khung trên GPU thật. Trong fK4IuA, lượt Tiếp tục đọc xong bản lưu trước khi bấm, ghi nhận yêu cầu vào game sau khoảng 1 ms và báo khung hình chính sau 2,591 giây tính từ `farm:enter`. Lượt Chơi mới có chủ động chặn gói cảnh để kiểm UX. Không suy thời gian tải thông thường từ lượt đó. Cảnh thức giấc do game dựng trực tiếp bằng WebGL.

## QA targeted · T1/P0

Lệnh cho từng hàng là `npm run test:targeted -- --session seat117 --workers 1 --suite <tệp> --name "<lọc>" --reason "<lý do kiểm>"`. Giữ nguyên runner, ngưỡng và timeout. Các ảnh lấy từ production qua runner, lưu WebP riêng trong tài liệu.

| Tệp | Lọc | Lượt cuối | Số ca đạt | Thời gian CLI |
|---|---|---|---:|---:|
| `tests/browser/lakeside.spec.ts` | 11.7 window seat touch | PFqwAo · PASS | 1 | 51.36 s |
| `tests/unit/lakeside.test.ts` | 11.7 touch seat | YFhFbl · PASS | 2 | 1.70 s |
| `tests/unit/contact.test.ts` | PB-02 stops a hold | O8II36 · PASS | 1 | 1.85 s |
| `tests/unit/controls.test.ts` | UI-04 one pointer per action | cePJBq · PASS | 1 | 1.97 s |
| `tests/browser/loading.spec.ts` | spawn waits for Lake | fK4IuA · PASS | 1 | 28.85 s |
| `tests/unit/graphics.test.ts` | VA-04 pan | 0lJypg · PASS | 1 | 2.68 s |
| `tests/unit/lakeside.test.ts` | 11.7 window lens | KN4s4V · PASS | 5 | 1.98 s |
| `tests/browser/lakeside.spec.ts` | 11.7 rainy | fdzarh · PASS | 1 | 78.98 s |
| `tests/unit/graphics.test.ts` | VA-04 projects | K9Enlf · PASS | 1 | 2.87 s |
| `tests/unit/graphics.test.ts` | PF-02 retains | pj6TWm · PASS | 1 | 2.75 s |
| `tests/unit/graphics.test.ts` | skips only outside the lake | 2avAWv · PASS | 1 | 2.29 s |
| `tests/browser/loading.spec.ts` | VA-08C repeated taps | vhKehg · PASS | 1 | 31.66 s |

**17 ca đạt** gồm 13 unit và 4 ca trình duyệt, mỗi ca chỉ tính một lần. Ca mưa fdzarh hoàn thành trong 73,389 giây với khoảng cách 2,507 m tới bản lề. Đã xem lại ảnh mưa 1366 × 768 so với [góc trước khi sửa](02-runner.webp). Hồ vẫn thoáng, tách trà và radio ở bên phải. Ở lượt cảm ứng H17, ba lần chạm Bỏ qua không tạo lần vào game thứ hai. Khi tắt hoạt cảnh, H17 kết thúc ngay khung đầu.

### Lịch sử lỗi và kiểm lại

- PaNj3v FAIL trên main với ca mới. Tư thế bị ngắt trước cả lúc thả tay. P7mUwk PASS sau khi sửa mất capture. PFqwAo kiểm lại kèm kéo camera trên bản dựng mới.
- lrWn90 FAIL ở [màn đen](load-before.webp). ITCpgy có [ảnh sau sửa](load-continue.webp) nhưng FAIL 240 s vì kiểm phần tử sau khi trạng thái đã kết thúc ở lượt Tiếp tục. fK4IuA ghi nhận phần tử trên cùng ngay ở khung chờ đầu của cả hai lượt, kiểm thanh tải, ảnh nền khi chuyển cảnh, bàn phím và khôi phục bản lưu. Giữ quyền dùng cache của trình duyệt.
- WZJAL5 FAIL vì mặt cắt gần tiếp xúc với biên trụ đệm và ngăn dùng lại gương. 0lJypg PASS khi kiểm đĩa phẳng y = 0 như mesh thật, vẫn có biên ngang 28 m lớn hơn bán kính tối đa 26,82 m.
- 3OK6Gf FAIL khi đi qua cửa còn đóng, chờ 90 s. JJd5qE FAIL ở kiểm tra mới sau khi bấm mở, ghi được “Lùi một bước để chừa lối” tại x = 1,836 và z = 3,917. Người chơi đứng cách bản lề 2,17 m. Ca cập nhật kiểm khoảng cách trên 2,19 m trước khi mở, kiểm lời nhắc và đi chéo từ phía tay nắm tới đúng hiên. Vẫn đi bằng phím thật, hạn mức 360 s cho ca và 90 s cho bước đi. Giữ điều kiện z < 1, đúng một nguồn phát, đồng hồ chạy và không có lỗi trang. Không thay va chạm trong game.

### Giới hạn nghiệm thu

**Development** · Chỉ kết luận cho các ca được chọn của hotfix. Bản dựng production do runner tạo, không sửa runner, save, playlist hay cấu hình chất lượng. Không chạy full QA, full D108, changed, final, delta, toàn bộ unit/E2E hoặc benchmark theo yêu cầu chủ dự án.

**Release** · PARTIAL. Chưa xác minh Android/iOS thật, GPU, loa và các tồn đọng trước PR #36. Khi có thiết bị, kiểm lại cả khởi động nguội và vào lại, lia đầu và đổi hướng nhiều lần từ giường, ghế và hiên. Cần đối chiếu khung giật với dữ liệu CPU/GPU đúng thiết bị trước khi kết luận nguyên nhân duy nhất.
