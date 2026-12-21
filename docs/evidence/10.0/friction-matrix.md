# 04 · Chi phí thao tác

Đếm từ khi đã tới vật đến kết quả ghi và đóng bảng theo [tuyến](user-journeys.md). Một phím, một lần giữ–nhả, một click/tap, một lần thay trường hoặc chọn tệp là một lệnh. Không tính đường đi, chỉnh aim, cuộn, thời gian mô phỏng, permission của OS, thao tác tự động của hệ thống. Riêng J01–02 tính phím đi vì đó là mục tiêu. Đếm thủ công từ lệnh script đối chiếu log, không đo click của người thật. Cột **Mã** là đường chính dùng phím nhanh nhất trong ví dụ, **Thử** gồm biến thể ghi bên dưới. Cột **MT** là số click/tap thực gửi trong Thử, không tính fill, chooser hay phím. **Lớp** đếm thay bề mặt chính kể cả vào/ra, không tính tab, HUD, reload, details. **Lùi** chỉ tính chủ động quay về cha/hủy. — là chưa đo.

|ID|Mã|Thử|MT|Lớp|Lùi|Đích ước tính từ Mã|Giảm|Thời gian tự động và phản hồi|Dễ nhầm, thiếu chỉ dẫn, nguy cơ dừng|
|---|---|---|---|---|---|---|---|---|---|
|J01|5|5|0|0|0|5|0|HUD 21,14 s live. Dựng handoff→mở 936 ms|Không thấy hướng dẫn kéo trước khi biết Pause, dễ tìm sai cửa|
|J02|4|4|0|2|0|2|2|Space→HUD ≤2 tick dựng, I cùng tick farm 0|Phải mở túi chỉ để đọc tổng, nhìn bị ngắt|
|J03|12|12|3|2|0|11|1|3.940 ms dựng tại luống, gồm tăng tốc mô phỏng. Biên nhận 126 ms|3 lặp đổi hạt, nhổ gần cây. Hết chỗ phải tìm kho|
|J04|4|4|0|0|0|4|0|—, thấy máng sau 18 tick|Gà di chuyển, không có hướng dẫn nối máng và ổ|
|J05|3+n|23|1|2|0|3+n|0|—, kiểm căng mỗi 12 tick|Kéo nhầm lúc chờ, bỏ lỡ Bite. Không tối ưu số nhịp câu|
|J06|8|8|8|2|0|7|1|—, cất 243 và lấy 153 ms|Tự chọn món đầu, đổi tab mất lượng, chọn sai lô|
|J07|5|8|5|2|0|5|0|—, mua 336 và bán 71 ms|Mua/Bán đổi danh sách, khó đối chiếu sau gửi|
|J08|3|5|4|2|0|3|0|—, served sau 190 tick và chờ ghi|Kho có đồ vẫn phải rời bếp, tìm lại công thức|
|J09|3|3|1|0|0|3|0|—, kiểm sau đặt 65 tick|Phân biệt thử và thật, X so với Cất|
|J10|7|7|0|0|0|7|0|—, kiểm sau 65 tick mỗi lần|Auto có thể bị hiểu là bật, khó nhận biết nấc tiếp|
|J11|6|10|6|2|1|6|0|—, xác nhận settings r3 sau thoát|Cuộn dài, lẫn giảm rung và chất lượng, chưa có preset UI|
|J12|11|17|12|10|2|11|0|—, lưu tay 143 ms|Hai loại backup có cùng lời xác nhận, dễ mất dấu nguồn|
|J13|5|8|7|5|1|4|1|—, cất 108 ms|Mất focus khi trở lại, Thả cạnh Giữ, có thể mất lựa chọn|
|J14|4|4|2|3|1|4|0|Thời tiết→Quay lại 990 ms, gồm đổi mạng giả lập|Online chưa đồng nghĩa Live, chưa biết khi nào thử lại|

**Biên đếm** · J01 bốn trục rồi E. J02 Space, I, Esc, W, không tính kéo đo riêng. J03 bốn cặp slot + A rồi I, món, cất, đóng. J05 n=20 theo bot. J07 hai fill và Mở rộng cộng 3. J08 cộng hai chọn món kiểm thiếu, nhật ký kiểm riêng. J09 chỉ tính khay, thử nháp thêm 5 lệnh. J11 Esc, mở nhóm, phím giảm, đổi Chạy, Giảm rung, Tiếp tục cộng bốn lệnh kiểm xung đột. J12 hai lượt Esc → Lưu, lưu tay, xuất, nhập + tệp + xác nhận, chọn backup + xác nhận. Thêm picker rỗng (1), sai (2), preview hủy (3). Lớp tính hai lần mở Pause và Lưu, ba lần vào preview, hủy về Lưu và hai lần về cảnh sau xác nhận. J13 cộng Esc bị chặn và vào/ra kho thử. J14 dừng tại Pause, đã đặt quyền từ chối trước.

## Bốn giả thuyết cho cùng kết quả

|Tuyến|Hiện tại → đề xuất|Lợi ích và điều kiện kiểm lại|
|---|---|---|
|J02|4 → 2. Space, I, Esc, W → Space, đọc hàng tóm tắt tùy chọn, W|Tiếp tục nhìn cảnh. Phải hiện đủ xu, ô và tồn được hỏi. Nếu phải mở chi tiết thì vẫn 4|
|J03|12 → 11. I, tìm rau, cất, đóng → I, dòng vừa thu có tên và lượng 1, cất, đóng|Bớt chọn lại. Chỉ gợi ý khi tồn còn khớp, không tự chuyển|
|J06|8 → 7. Đổi Kho rồi + → đề nghị lại lượng 2 cho đúng món vừa chuyển|Có preview trước khi lấy, không mặc định nếu tồn đổi. Lô 1 vẫn giữ 1|
|J13|5 → 4. Cất đồ, Tất cả, Cất, về, Giữ → gợi ý đúng chồng vừa đủ 1 ô, Cất, về, Giữ|Phải thấy tên, lượng, đích và có thể sửa. Vẫn chờ r2 trước Giữ, không tự quyết định|

Tổng cơ hội **5 lệnh** nếu dùng mỗi tình huống trên một lần. Không cộng nhánh kiểm lỗi, không suy tỷ lệ tiết kiệm thời gian. Biên nhận đo bằng đồng hồ Node từ trước click/tap đến khi thấy receipt, gồm giao tiếp và hai rAF, không phải thời gian IndexedDB. Thời gian trọn tuyến còn thiếu là UNVERIFIED. Chưa có playtest người thật.
