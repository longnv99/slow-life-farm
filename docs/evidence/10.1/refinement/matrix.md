# 63 ảnh đối chiếu · 10.1 Refinement

[Mở trình so sánh](review.html) · [Quy trình và giới hạn](README.md) · [Đo hình học](geometry.json)

Ảnh trái là bản được duyệt. Ảnh phải chụp bản production Chromium với WebGL 2. Mỗi hàng ghi màn hình hoặc trạng thái, đường mở và khác biệt. Xem ở tỉ lệ 1:1 để kiểm chữ, viền và icon. Khác biệt nền 3D, chất lượng máy, dữ liệu, trạng thái focus và thời điểm chuyển động không tính vào sai số khung. Chưa nghiệm thu.

Đối chiếu lại trên 63 cặp theo từng màn hình. Có 560 vùng mẫu và 573 vùng trong game. Ghép được 245 cặp có nhãn duy nhất giống hệt nhau. Còn 315 vùng mẫu và 328 vùng trong game chưa ghép theo cách này. Sai lệch lớn nhất trong 245 cặp giảm từ 66 xuống 4 CSS px. Riêng 11 vùng đã sửa còn lệch tối đa 2 px. Kết quả này chỉ áp dụng cho các cặp đã đo. [Chi tiết sửa và giới hạn](stabilization.md) · [Xem cây](inspection.webp) · [Đo 8 viewport](responsive.json)

| Prototype | Màn hình · mã | Tái hiện | Actual | Sai khác và dữ liệu thử |
|---|---|---|---|---|
| [01-main-menu.webp](prototype/01-main-menu.webp) | Menu chính · Có bản lưu · S01 | Mở lại khi có bản lưu | [1366×768](actual/01-main-menu.webp) | Nền tĩnh D132 kết xuất từ game. Cây, ánh sáng và nét logo khác mẫu. |
| [02-hud.webp](prototype/02-hud.webp) | HUD trên hiên nhà · S08 S09 S10 S11 S12 S31 | Đặt lại góc nhìn về hiên | [1366×768](actual/02-hud.webp) | Đứng thay vì ngồi nên không hiện lệnh Đứng lên. Sáu nút nhanh và sáu ô dụng cụ. |
| [03-inventory.webp](prototype/03-inventory.webp) | Túi đồ · Chọn hạt xà lách · S18 S20 | I → Hạt xà lách | [1366×768](actual/03-inventory.webp) | 100 xu, ba loại hạt và phân bón đều ×6. Ví mở tổng hợp và đàn. |
| [04-pause.webp](prototype/04-pause.webp) | Tạm dừng · 2 cột, 3 hàng · S37 | Esc lúc chơi | [1366×768](actual/04-pause.webp) | Bảng 2 × 3. Nút Tiếp tục có viền focus bàn phím. |
| [05-settings-motion.webp](prototype/05-settings-motion.webp) | Cài đặt · Chuyển động và trợ năng · S44 | Cài đặt → Chuyển động | [1366×768](actual/05-settings-motion.webp) | Sáu lựa chọn. Giá trị theo thiết bị, không ép khớp ảnh. |
| [06-action.webp](prototype/06-action.webp) | Thao tác · Luống dâu tây · S09 S10 S15 | Nhắm luống dâu đang lớn, tay trống | [1366×768](actual/06-action.webp) | Xem cây mở thông tin ngay trong thẻ. Bàn tay vẫn được chọn khi bật hoặc tắt gợi ý. Nút Nhổ cây dùng xác nhận riêng. |
| [07-new.webp](prototype/07-new.webp) | Menu chính · Chưa có bản lưu · S01 | Mở trang với IndexedDB trống | [1366×768](actual/07-new.webp) | Chơi mới là nút chính. Tiếp tục bị khóa. |
| [08-loading.webp](prototype/08-loading.webp) | Đọc dữ liệu và mở cảnh · S01 S02 | Chơi mới, chờ tải Lake | [1366×768](actual/08-loading.webp) | Làm chậm tải chunk để bắt đúng trạng thái. Thanh chờ vô định. |
| [09-wake.webp](prototype/09-wake.webp) | Thức giấc · Giữ cảnh H17 gốc · S06 | Tiếp tục, bật thức giấc | [1366×768](actual/09-wake.webp) | Khác thời điểm chuyển động tay và chăn. H17 gốc. |
| [10-wake-pause.webp](prototype/10-wake-pause.webp) | Tạm dừng trong hoạt cảnh · S07 | Esc khi đang thức giấc | [1366×768](actual/10-wake-pause.webp) | Ẩn Bỏ qua khi dừng. Tiếp tục đúng cảnh. |
| [11-settings-general.webp](prototype/11-settings-general.webp) | Cài đặt · Chung · S37 S42 | Tạm dừng → Cài đặt → Chung | [1366×768](actual/11-settings-general.webp) | Tốc độ dùng danh sách mức thật. Đồng hồ phụ thuộc bản lưu. |
| [12-settings-graphics.webp](prototype/12-settings-graphics.webp) | Cài đặt · Đồ họa · S44 | Chọn Đồ họa | [1366×768](actual/12-settings-graphics.webp) | Thanh góc nhìn dọc có vùng bấm 130 × 44. Cấu hình chất lượng thực chỉ đọc. Δmax · Góc nhìn dọc 52 → 2 px |
| [13-settings-sound.webp](prototype/13-settings-sound.webp) | Cài đặt · Âm thanh · S38 | Chọn Âm thanh | [1366×768](actual/13-settings-sound.webp) | Âm lượng theo thiết bị. Giữ ba kênh và tắt tiếng. |
| [14-settings-controls.webp](prototype/14-settings-controls.webp) | Cài đặt · Điều khiển · S43 | Chọn Điều khiển | [1366×768](actual/14-settings-controls.webp) | Hai thanh độ nhạy có vùng bấm 130 × 44 và giá trị căn giữa. Giữ bước và giới hạn thật. Δmax · Độ nhạy camera chuột 52 → 2 px · Độ nhạy vuốt 52 → 2 px |
| [15-keyboard.webp](prototype/15-keyboard.webp) | Cài đặt · Đổi phím · S43 | Điều khiển → Đổi phím | [1366×768](actual/15-keyboard.webp) | Tên phím thực, giữ phản hồi trùng phím và khôi phục. |
| [16-weather.webp](prototype/16-weather.webp) | Thời tiết & giờ · Đà Lạt · S42 | Tạm dừng → Thời tiết & giờ | [1366×768](actual/16-weather.webp) | Căn lại vị trí và Tiếp tục. Trạng thái quyền, dữ liệu thời tiết và giấy phép phụ thuộc nguồn. Δmax · Dùng vị trí của tôi 5.1094 → 0.1094 px · Tiếp tục 5 → 2 px |
| [17-saves.webp](prototype/17-saves.webp) | Lưu & khôi phục · S39 S40 | Tạm dừng → Lưu & khôi phục | [1366×768](actual/17-saves.webp) | Có đủ tệp, bản trước, checkpoint và tạo mới. Nút lưu dùng nhãn chữ. |
| [18-confirm.webp](prototype/18-confirm.webp) | Xác nhận thay thế nông trại · S41 | Lưu & khôi phục → Tạo nông trại mới | [1366×768](actual/18-confirm.webp) | Focus Hủy. Menu chính cũng dùng xác nhận riêng trước khi thay. |
| [19-storage.webp](prototype/19-storage.webp) | Kho nhà · Lấy ra túi · S19 S20 | Cất 2 hạt rồi chọn Kho nhà | [1366×768](actual/19-storage.webp) | Lấy ngược về túi. Tên truy cập tab chứa số ô đã dùng. |
| [20-receipt.webp](prototype/20-receipt.webp) | Túi đồ · Biên nhận · S20 | Cất 2 hạt xà lách | [1366×768](actual/20-receipt.webp) | Biên nhận trong chân bảng sau khi ghi, giữ món và đưa số lượng về 1. |
| [21-buy.webp](prototype/21-buy.webp) | Quầy nông sản · Mua vật tư · S22 | Mở quầy → Mua vật tư | [1366×768](actual/21-buy.webp) | Danh mục và giá từ game, số dư 100 xu. |
| [22-sell.webp](prototype/22-sell.webp) | Quầy nông sản · Bán từ túi · S23 | Quầy → Bán từ túi → Dâu tây | [1366×768](actual/22-sell.webp) | Thứ tự theo danh mục. Chỉ liệt kê món bán được. |
| [23-expand.webp](prototype/23-expand.webp) | Quầy nông sản · Mở rộng · S24 | Quầy → Mở rộng | [1366×768](actual/23-expand.webp) | Ưu tiên lời giải thích điều kiện và giá của đề nghị thật. |
| [24-journal-garden.webp](prototype/24-journal-garden.webp) | Nhật ký · Vườn · S36 | Nhật ký → Vườn | [1366×768](actual/24-journal-garden.webp) | Ba cây đã biết. Ghi chú thời gian và sản lượng liền dòng. |
| [25-journal-animals.webp](prototype/25-journal-animals.webp) | Nhật ký · Đàn · S21 S36 | Nhật ký → Đàn | [1366×768](actual/25-journal-animals.webp) | Dữ liệu Bơ, gắn bó 3. Có tổng số con và sản phẩm. |
| [26-journal-fish.webp](prototype/26-journal-fish.webp) | Nhật ký · Cá · S36 | Nhật ký → Cá | [1366×768](actual/26-journal-fish.webp) | Minh họa riêng theo loài. Thêm độ hiếm, nơi sống và kỷ lục trên cùng thẻ. |
| [27-journal-kitchen.webp](prototype/27-journal-kitchen.webp) | Nhật ký · Bếp · S36 | Nhật ký → Bếp | [1366×768](actual/27-journal-kitchen.webp) | Ba công thức. Giữ tranh món ăn vector nội bộ. |
| [28-supplies.webp](prototype/28-supplies.webp) | Chọn hạt giống và phân bón · S14 S15 | Nhắm luống → phím 3 | [1366×768](actual/28-supplies.webp) | Số lượng theo túi. Ô cuối là phân bón. |
| [29-remove.webp](prototype/29-remove.webp) | Nhổ cây · Xác nhận · S16 | Nhổ cây khi tay trống | [1366×768](actual/29-remove.webp) | Focus Giữ cây, chưa nhổ cho tới khi xác nhận. |
| [30-animals.webp](prototype/30-animals.webp) | Chăm gà · Thông tin và tương tác · S17 | Nhắm gà ở sân | [1366×768](actual/30-animals.webp) | Thêm no, nước, thoải mái và tiến độ. Giữ tên con trong lệnh. |
| [31-wait.webp](prototype/31-wait.webp) | Câu cá · Chờ cá cắn · S25 | Ra bến → cần câu → ném | [1366×768](actual/31-wait.webp) | Tải và cự ly thực. Khóa đổi công cụ trong khi câu. |
| [32-bite.webp](prototype/32-bite.webp) | Câu cá · Cá cắn · S26 | Chờ cá cắn | [1366×768](actual/32-bite.webp) | Đếm ngược theo trạng thái thực, không cố định số giây. |
| [33-reel.webp](prototype/33-reel.webp) | Câu cá · Độ căng dây · S26 | Giật cần và giữ | [1366×768](actual/33-reel.webp) | Chỉ dẫn thay theo lực và nguy cơ đứt dây. |
| [34-result.webp](prototype/34-result.webp) | Kết quả câu · Giữ hoặc thả · S27 | Kéo cá lên khi còn ô | [1366×768](actual/34-result.webp) | Cá hồi vân, thêm kỷ lục và số lần bắt. Focus Giữ cá. |
| [35-catch-full.webp](prototype/35-catch-full.webp) | Cá chờ · Túi đầy · S27 S28 | Kéo cá lên khi đủ 24 ô | [1366×768](actual/35-catch-full.webp) | Không cho giữ khi hết ô. Ưu tiên cất đồ. |
| [36-pending.webp](prototype/36-pending.webp) | Cá chờ · Chỉ cất vào kho · S28 | Cá chờ → Cất đồ vào kho | [1366×768](actual/36-pending.webp) | Chỉ được cất, kho bị khóa chiều lấy. Lưới gộp theo loại. |
| [37-kitchen.webp](prototype/37-kitchen.webp) | Bếp nhà · Chọn món · S29 | Tương tác tại bếp, chọn Salad | [1366×768](actual/37-kitchen.webp) | Hai nguyên liệu ×2. Tranh vector món ăn của game. |
| [38-cook.webp](prototype/38-cook.webp) | Bếp · Đang trộn salad · S30 | Nấu món này | [1366×768](actual/38-cook.webp) | Tiến độ thực. Nút Hủy chỉ hiện lúc đang làm. |
| [39-served.webp](prototype/39-served.webp) | Bếp · Thưởng thức · S30 | Đợi lưu món chín | [1366×768](actual/39-served.webp) | Đã cộng món vào túi. Tư thế tay khác thời điểm mẫu. |
| [40-drinks.webp](prototype/40-drinks.webp) | Bàn trà · Chọn đồ uống · S32 | Tương tác bàn trà | [1366×768](actual/40-drinks.webp) | Giữ thêm nút Thôi để hủy trên cảm ứng. |
| [41-shelf.webp](prototype/41-shelf.webp) | Kệ · Góc nhỏ của mình · S33 | Nhìn kệ → mở danh mục | [1366×768](actual/41-shelf.webp) | 12 món, mở kệ bằng phiên thử. Nút Thử trong Creative ở x = 804, cỡ 260 × 48. Δmax · Thử trong Creative 66 → 0 px |
| [42-move.webp](prototype/42-move.webp) | Kệ · Xoay và đặt vật trang trí · S34 | Chọn Vịt gỗ và nhắm ô trống | [1366×768](actual/42-move.webp) | Vị trí theo raycast. Có thêm Cất nếu nhấc món đã đặt. |
| [43-creative.webp](prototype/43-creative.webp) | Trang trí · Bản nháp Creative · S35 | Kệ → Thử trong Creative | [1366×768](actual/43-creative.webp) | Bỏ bản nháp ở x = 804, cỡ 260 × 48. Kiểm tra quay về kệ. Δmax · Bỏ bản nháp 66 → 2 px |
| [44-save-error.webp](prototype/44-save-error.webp) | Lỗi ghi · Ưu tiên bảo toàn dữ liệu · S04 | Hủy giao dịch IndexedDB khi cất đồ rồi đóng túi | [1366×768](actual/44-save-error.webp) | Dừng ghi. Xuất dữ liệu từ Lưu & khôi phục. Không tự thử lại. |
| [45-locked.webp](prototype/45-locked.webp) | Nông trại đang mở ở thẻ khác · S05 | Mở thẻ thứ hai khi thẻ đầu giữ Web Lock | [1366×768](actual/45-locked.webp) | Nền menu. Xem túi đồ thay nhãn Quay lại để nói rõ tác dụng. |
| [46-webgl.webp](prototype/46-webgl.webp) | Thiếu WebGL 2 · Trạng thái dự phòng · S03 | Tắt WebGL 2 trước khi mở | [1366×768](actual/46-webgl.webp) | Căn lại khoảng cách trước Tải lại. Dùng trình duyệt chặn tạo context WebGL. Δmax · Tải lại 5.4062 → 0.4062 px |
| [47-return.webp](prototype/47-return.webp) | Về menu chính · Đợi lưu xong · S37 | Tạm dừng → Về menu chính | [1366×768](actual/47-return.webp) | Focus Ở lại. Chỉ tải lại khi lưu thành công. |
| [48-about.webp](prototype/48-about.webp) | Giới thiệu · Thông tin trò chơi · S01 | Menu chính → Giới thiệu | [1366×768](actual/48-about.webp) | Thêm liên kết giấy phép font và ghi nguồn. |
| [49-portrait-main.webp](prototype/49-portrait-main.webp) | Menu chính · Dọc · S01 | Mở menu có bản lưu ở màn dọc | [390×844](actual/49-portrait-main.webp) | Nền dọc D132 kết xuất riêng. Logo và cây khác nhẹ. |
| [50-portrait-hud.webp](prototype/50-portrait-hud.webp) | HUD cảm ứng · Dọc · S13 | HUD cảm ứng, về hiên | [390×844](actual/50-portrait-hud.webp) | Giữ Tiện ích để mở lệnh phụ. Đang đứng nên không có Đứng lên. |
| [51-portrait-bag.webp](prototype/51-portrait-bag.webp) | Túi đồ · Dọc · S18 S20 | I ở màn dọc | [390×844](actual/51-portrait-bag.webp) | Cùng túi 03. Chi tiết nằm dưới lưới, chân bảng cố định. |
| [52-portrait-pause.webp](prototype/52-portrait-pause.webp) | Tạm dừng · Dọc · S37 | Tạm dừng ở màn dọc | [390×844](actual/52-portrait-pause.webp) | Giữ hai cột, có thể cuộn nhóm khi chữ lớn. |
| [53-portrait-settings.webp](prototype/53-portrait-settings.webp) | Cài đặt · Dọc · S44 | Cài đặt ở màn dọc | [390×844](actual/53-portrait-settings.webp) | Bộ chọn nhóm thay cột trái. Hỗ trợ phím và chạm. |
| [54-landscape-pause.webp](prototype/54-landscape-pause.webp) | Tạm dừng · Ngang hẹp · S37 | Tạm dừng ở màn ngang thấp | [667×375](actual/54-landscape-pause.webp) | Icon nằm cạnh chữ, Tiếp tục tách khỏi lưới. |
| [55-landscape-bag.webp](prototype/55-landscape-bag.webp) | Túi đồ · Ngang hẹp · S18 S20 | Túi ở màn ngang thấp | [667×375](actual/55-landscape-bag.webp) | Cuộn riêng lưới và chi tiết, giữ mọi lệnh dưới chân. |
| [56-landscape-settings.webp](prototype/56-landscape-settings.webp) | Cài đặt · Ngang hẹp · S44 | Chuyển động ở màn ngang thấp | [667×375](actual/56-landscape-settings.webp) | Cột nội dung cuộn. Nhóm đang chọn theo phiên. |
| [57-hidden.webp](prototype/57-hidden.webp) | Ẩn HUD · Nút hiện lại · S11 | H rồi dùng nút mắt | [1366×768](actual/57-hidden.webp) | Căn lại vị trí nút mắt duy nhất khi ẩn HUD. Δmax · Hiện giao diện 6.0469 → 0.0469 px |
| [58-recovery.webp](prototype/58-recovery.webp) | Khôi phục · Xác nhận bản sao · S39 S41 | Lưu ngay → Bản lưu liền trước | [1366×768](actual/58-recovery.webp) | Thêm ngày, xu và thời gian từ bản sao, làm thay đổi chiều cao nhẹ. |
| [59-relief.webp](prototype/59-relief.webp) | Quầy · Hỗ trợ khi đủ điều kiện · S24 | Quầy khi không còn tiền, cây hoặc hạt → Hỗ trợ | [1366×768](actual/59-relief.webp) | Căn hai nút cuối bảng. Kiểm tra nhận đúng 3 hạt khi đủ điều kiện. Δmax · Quay lại 7.2031 → 1 px · Nhận 3 hạt xà lách 7.2031 → 1 px |
| [60-weather-creative.webp](prototype/60-weather-creative.webp) | Thời tiết & giờ · Creative · S42 | Thời tiết & giờ → Creative | [1366×768](actual/60-weather-creative.webp) | Giữ hai slider đủ miền và bước. Mưa là công tắc. |
| [61-bag-window.webp](prototype/61-bag-window.webp) | Túi đồ · Khung đối chiếu 1335 × 807 · S18 S20 | Mở lại Túi ở 1335 × 807 | [1335×807](actual/61-bag-window.webp) | Cùng component và dữ liệu 03, tọa độ nửa pixel khi căn giữa. |
| [62-pause-window.webp](prototype/62-pause-window.webp) | Tạm dừng · Khung đối chiếu 1335 × 807 · S37 | Esc ở 1335 × 807 | [1335×807](actual/62-pause-window.webp) | Giữ điểm neo trái của 04. Focus theo nút đã mở khi quay lại. |
| [63-settings-window.webp](prototype/63-settings-window.webp) | Cài đặt · Khung đối chiếu 1335 × 807 · S44 | Cài đặt ở 1335 × 807 | [1335×807](actual/63-settings-window.webp) | Cùng bảng 05, giữ nhóm vừa chọn. |
