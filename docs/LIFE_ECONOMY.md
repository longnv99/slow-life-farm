# Inventory, economy, homestead
Inventory stack theo itemId, 24 slot × 99; kho nhà 48 slot × 99; hotbar 6 dụng cụ riêng không chiếm slot. Item config: id, category, icon, stackLimit, buy/sell, recipe tags. Transfer, harvest, buy/sell, cook dùng transaction validate toàn bộ rồi commit một lần; không âm tiền/đồ; double tap không duplicate. Không spoil, không drop vật phẩm xuống đất. Kho đầy thông báo và giữ nguồn. Mua bán tại quầy tự phục vụ, không NPC bắt buộc. Tiền khởi tạo 100, giá cố định, bán không vượt giá mua cùng item; không lãi vô hạn từ mua bán. Starter kit 6 hạt xà lách, 6 cà rốt, 6 cà chua, dụng cụ, 3 gà; cứu trợ hạt cơ bản nếu softlock. Mở rộng vườn 12 ô/100 tiền, nhà kính 200, chuồng dê 150, cừu 180, bò 250 (balance thử nghiệm). Không nợ, phí duy trì hoặc giới hạn ngày. Mua vật nuôi theo sức chứa, giá config; không bán trong v1.
## Nhà và hoạt động
Mở cửa/cửa sổ, bật đèn Auto/On/Off, ngồi ghế, nằm nghỉ, pha trà/cà phê, lò sưởi, nấu ăn. Không hunger/stamina người chơi. Nghỉ chỉ là lựa chọn; không skip giờ thực. Nấu 4 recipe: salad (xà lách+cà chua), trứng chiên (trứng), cá nướng (cá), súp rau (cà rốt+khoai); 2–5s tương tác, cancel trước commit không mất đồ. Thức ăn dùng để thưởng thức hoặc bán, không buff bắt buộc. Trang trí 12 vật phẩm ban đầu, vị trí snap cố định, preview, rotate, confirm/cancel, không chặn cửa/lối đi. Journal cây, cá, vật nuôi, recipe; mở khóa khi lần đầu tương tác/thu hoạch. Không checklist ép buộc.
AC LIFE-01 giao dịch atomic, kho đầy/thiếu tiền không thay đổi; LIFE-02 cứu trợ không tạo vòng lặp bán vô hạn (hạt cứu trợ không bán); LIFE-03 nấu cancel/reload không duplicate; LIFE-04 trang trí không chặn lối, save đúng; LIFE-05 mọi hoạt động tùy chọn, không penalty; LIFE-06 journal và unlock đúng.

## Trang trí và nhật ký 07D

- Nhìn vào mặt kệ bên phải cửa trong nhà. Dùng E, nhấp hoặc chạm Tương tác để chọn món. Rê hoặc vuốt để ngắm, tiến gần khi cần. Ô sáng kèm số và góc cho biết có thể đặt. Nếu vướng, xem lý do ở tâm nhìn. Xoay từng 90°, xác nhận bằng Tương tác. Nhắm món đã đặt để nhấc, chuyển, xoay hoặc cất. Hủy bằng nút, chuột phải hoặc phím hủy. Cất một món để đổi chỗ khi kệ đầy.
- Thử trong Creative từ bảng chọn. Bỏ bản nháp, thoát Creative hay tải lại đều về bố trí thật. Không dùng kho hoặc xu và không bù giờ. Chỉnh môi trường vẫn thuộc 08.
- Tab hoặc nút hình sách mở nhật ký. Vườn ghi ID ở lần thu thành công đầu, Bếp ghi khi nấu thành công. Đàn hiện từng con đã vuốt ve hoặc thu sản phẩm theo bond, petAt và collected, kèm loài, sản phẩm và gắn bó. Cá hiện loài đã bắt, kể cả thả, cùng kỷ lục. Không suy từ tồn kho hoặc yêu cầu hoàn tất trang. Dấu vàng trên sách báo mục vừa ghi trong phiên.

## Bếp 07C

Mở Bàn bếp bằng E, nhấp hoặc chạm Tương tác. Chọn món để xem số có trong túi và số cần, đổi loài cá nếu muốn. Lấy hàng từ kho qua Túi & kho nhà trước khi nấu. Đóng bảng hoặc hủy trước khi gửi không tốn nguyên liệu. Dùng nút Hủy, chuột phải, phím hủy, đổi dụng cụ hoặc rời đích. Mở menu tạm dừng cũng ngắt việc nấu. Không cần giữ nút hoặc bấm theo nhịp.

| Món | Nguyên liệu mỗi phần | Giây active | Xu bán thử nghiệm |
|---|---|---:|---:|
| Salad | 1 xà lách, 1 cà chua | 3 | 12 |
| Trứng chiên | 1 trứng gà | 3,5 | 8 |
| Cá nướng | 1 cá đúng loài đã chọn | 4 | 18 |
| Súp rau | 1 cà rốt, 1 khoai tây | 4,5 | 11 |

Món đã lưu ở trong túi. Thưởng thức ngay hoặc chọn lại món ở bếp để ăn một phần trong 2,4 giây. Bán từ túi tại quầy theo số lượng đã chọn. Thưởng thức và bán không tăng consumed lần nữa. Không thêm giá mua, chỉ số đói, thể lực hay thưởng bắt buộc. [Quyết định D82](DECISIONS.md) và [cấu hình](../src/farm/homestead.ts).

## Ranh giới tích hợp 07

- 06 đã nhận vật phẩm vào **túi**, kho nhà là ngăn khác. Mọi chuyển, bán, mở rộng và cứu trợ dùng đúng [cấu hình và quyết định D31–38](DECISIONS.md). Sản phẩm thu từ nguồn chỉ qua một giao dịch. Ở 07 nấu từ nguyên liệu được chỉ rõ, preview đầu vào/đầu ra và kiểm chỗ trên **kết quả sau trừ**. Không tiêu thụ cá đang chờ quyết định.
- V5 kiểm từng loài với `inventory + storage = kept − sold`. [World v6 của 07B](TECHNICAL.md) thêm bộ đếm consumed theo loài mặc định 0, kiểm số nguyên an toàn không âm, `sold + consumed ≤ kept ≤ count` và `inventory + storage = kept − sold − consumed`. Ở 07C, nấu dùng đúng loài chọn, tăng consumed cùng giao dịch tạo món, giữ count, kept, kỷ lục và ID. Bán món không tăng sold của cá. Không nhận consumed khi tệp tự khai là v5. [D81](DECISIONS.md) chỉ mở dữ liệu ở 07B.
- Kiểm thử một cá đã giữ chuyển qua kho về túi, nấu, bán món và reload. Thử lại khi còn một cá khác cùng loài chờ quyết định, không cho nấu qua modal. Kiểm fixture v1–5, v5 có sold, import sai tổng, lỗi ghi và hủy ngay trước hạn. Cập nhật validators theo [TECHNICAL](TECHNICAL.md).
- Sổ tổng đọc sổ cá và đàn đã có. Các mở khóa cây và món cần mốc rõ theo ID, lưu một lần, không suy ngược giao dịch cũ khi thiếu bằng chứng. [H01–H16](INTERACTION_MATRIX.md) mô tả từng luồng nhà. Hành vi nháp Creative không ghi thay thế save thật.

## Nghỉ và mở phiên

Giữ LIFE-05 và H06 tự nguyện trên cùng `bed` theo [09.8C](../phases/09.8C-wake.md). H17 là trình diễn đầu phiên, không phải giao dịch nghỉ, không thêm món, buff, ngày mới hay thưởng. Ưu tiên khôi phục cá chờ và chờ commit trước H17. Giữ ID và góc xoay đồ trang trí của world v6 khi thay mặt bằng.
