# Game Design Document | v2.0

## Tầm nhìn và phạm vi

Game trình duyệt single-player, thư giãn, góc nhìn thứ nhất; một hồ, một cabin, một bến chính, bốn loài cá, ba trạng thái thời tiết, trải nghiệm 5–10 phút. Không backend, NPC phức tạp, kinh tế, multiplayer, xây dựng, trồng trọt hay nấu ăn. Art direction tự do trong giới hạn semi-realistic/realistic, cảm hứng Đà Lạt. Không dùng ảnh tĩnh giả lập thế giới 3D.

Các yêu cầu dưới đây được kế thừa từ tài liệu gốc; RULES.md và TECHNICAL.md làm rõ các trường hợp chưa xác định.

## 3. Thiết kế môi trường

Xây dựng một bản đồ nhỏ khoảng 100 × 100 mét, lấy cảm hứng từ vùng cao nguyên Đà Lạt.

Các thành phần chính:
- Hồ nước tự nhiên.
- Một cabin gỗ nhỏ có thể đi vào.
- Bến câu cá bằng gỗ.
- Ghế ngồi thư giãn.
- Đường mòn lát đá.
- Rừng thông bao quanh hồ.
- Đồi núi phía xa.
- Bụi hoa cẩm tú cầu.
- Cỏ, đá, cây dại và các chi tiết thiên nhiên.
- Đèn vàng ở hiên nhà.
- Một số vật dụng câu cá trên bến gỗ.

Tạo cảm giác thế giới rộng lớn thông qua cảnh quan phía xa, nhưng chỉ cần xây dựng một khu vực nhỏ thực sự có thể khám phá.

## 4. Đồ họa 3D

Đây là tiêu chí đặc biệt quan trọng.

Phong cách semi-realistic hoặc realistic, màu sắc tự nhiên, ánh sáng nhẹ nhàng và có chiều sâu.

Cần triển khai:
- Vật liệu PBR.
- Texture gỗ, đá, đất và cỏ.
- Bóng đổ mềm.
- Ánh sáng tự nhiên.
- Ambient occlusion nếu phù hợp.
- Tone mapping điện ảnh.
- Sương mù theo khoảng cách.
- Cây cỏ chuyển động nhẹ theo gió.
- Mặt đất có địa hình tự nhiên.
- Các chi tiết môi trường được bố trí hợp lý.
- Hiệu ứng hạt bụi hoặc côn trùng nhỏ trong ánh nắng.

Không lạm dụng bloom, saturation hoặc hiệu ứng khiến hình ảnh thiếu chân thực.

## 5. Mô phỏng mặt hồ

Mặt nước là yếu tố trung tâm của trò chơi.

Cần đầu tư chất lượng cho:
- Phản chiếu bầu trời và cảnh vật.
- Sóng nhỏ chuyển động liên tục.
- Hiệu ứng Fresnel.
- Màu nước thay đổi theo độ sâu.
- Gợn nước khi phao rơi xuống.
- Gợn nước khi cá cắn câu.
- Hiệu ứng nước bắn khi cá vùng vẫy.
- Vòng tròn nước khi trời mưa.
- Chuyển động mặt nước thay đổi theo sức gió.
- Phản chiếu ánh sáng mặt trời vào buổi chiều.

Ưu tiên shader và kỹ thuật rendering phù hợp với hiệu năng trình duyệt.

## 6. Điều khiển người chơi

Sử dụng góc nhìn thứ nhất để giảm độ phức tạp của animation nhân vật và tăng tính nhập vai.

- WASD: Di chuyển.
- Mouse: Quan sát.
- Shift: Chạy nhẹ.
- Space: Nhảy.
- E: Tương tác.
- Chuột trái: Quăng cần hoặc kéo cá.
- Chuột phải: Thu dây hoặc hủy thao tác.
- Tab: Mở sổ cá.
- H: Ẩn/hiện HUD.
- ESC: Tạm dừng.

Camera phải chuyển động mượt mà, không rung lắc quá mức, không xuyên tường hoặc vật thể.
Có thể nhìn thấy bàn tay và cần câu ở góc nhìn thứ nhất khi thực hiện hoạt động câu cá.

## 7. Cơ chế câu cá chi tiết

Đây là gameplay quan trọng nhất của toàn bộ dự án.
Xây dựng quy trình câu cá hoàn chỉnh:

### Giai đoạn 1 – Chuẩn bị
- Người chơi trang bị cần câu.
- Chọn vị trí đứng gần mặt hồ.
- Hiển thị hướng và khoảng cách quăng câu.
- Giữ chuột để tích lực quăng.

### Giai đoạn 2 – Quăng câu
- Cần câu chuyển động.
- Phao bay theo quỹ đạo parabol.
- Dây câu nối từ đầu cần đến phao.
- Phao rơi xuống nước tạo hiệu ứng nước bắn và gợn sóng.

### Giai đoạn 3 – Chờ cá
- Phao nổi và chuyển động theo sóng.
- Thời gian cá cắn câu thay đổi ngẫu nhiên.
- Loài cá xuất hiện phụ thuộc vào thời tiết, thời gian và vị trí câu.
- Khi cá tiếp cận, phao có thể rung nhẹ.
- Khi cá cắn mồi, phao chìm rõ ràng và phát âm thanh.

### Giai đoạn 4 – Kéo cá

Xây dựng minigame kiểm soát độ căng dây câu.
- Cá có sức kéo và hành vi khác nhau.
- Giữ chuột để thu dây.
- Thả chuột để giảm độ căng.
- Cần câu uốn cong theo lực kéo.
- Cá có thể vùng vẫy và đổi hướng.
- Nếu dây quá căng trong thời gian dài, dây sẽ đứt.
- Nếu dây quá chùng, cá có thể thoát.
- Khi hoàn thành quá trình kéo, người chơi bắt được cá.

Không sử dụng kết quả ngẫu nhiên để giả lập toàn bộ minigame. Kỹ năng người chơi phải ảnh hưởng đến kết quả.

### Giai đoạn 5 – Thành quả

Hiển thị:
- Tên loài cá.
- Chiều dài.
- Cân nặng.
- Độ hiếm.
- Kỷ lục cá lớn nhất của người chơi.

Cho phép giữ cá hoặc thả cá về hồ.

## 8. Hệ thống cá

Chỉ triển khai bốn loài cá để giới hạn phạm vi:
- Cá rô phi.
- Cá chép.
- Cá trắm cỏ.
- Cá hồi vân.

Mỗi loài có thông số riêng:
- Tỷ lệ xuất hiện.
- Khoảng kích thước.
- Sức kéo.
- Mức độ vùng vẫy.
- Độ khó khi thu dây.
- Thời điểm hoạt động.

Đây là các thông số mô phỏng phục vụ gameplay, không cần mô phỏng sinh học tuyệt đối chính xác.

## 9. Thời gian và thời tiết

Triển khai chu kỳ ngày đêm có thể chuyển đổi mượt mà.

Các thời điểm:
- Bình minh.
- Ban ngày.
- Hoàng hôn.
- Ban đêm.

Các trạng thái thời tiết cốt lõi:
- Trời trong.
- Sương mù.
- Mưa nhẹ.

Thời tiết và thời gian phải ảnh hưởng đến:
- Màu sắc bầu trời.
- Cường độ ánh sáng.
- Hướng bóng đổ.
- Mật độ sương.
- Chuyển động của cây cỏ.
- Sóng trên mặt hồ.
- Âm thanh thiên nhiên.
- Xác suất xuất hiện của các loài cá.

Thêm bảng điều khiển cho phép người chơi chủ động thay đổi thời tiết và thời gian để trải nghiệm toàn bộ hiệu ứng mà không phải chờ lâu (chế độ Creative Mode tại mục 17).
Các trạng thái phải chuyển đổi mượt mà, không thay đổi đột ngột.

## 10. Các tương tác phụ

Chỉ triển khai một số hoạt động đơn giản:
- Mở và đóng cửa cabin.
- Bật hoặc tắt đèn.
- Ngồi trên ghế bên hồ.
- Nghỉ ngơi trong cabin.
- Chế độ ngắm cảnh ẩn toàn bộ HUD.

Không triển khai trồng trọt, nấu ăn, kinh tế, NPC phức tạp hoặc hệ thống xây dựng nhà.

## 11. Thiết kế UI/UX

Giao diện phải thanh lịch, tối giản, phù hợp với phong cách cozy simulation cao cấp.

Bảng màu:
- Cream: #F5F1E8
- Sage Green: #A3B18A
- Forest Green: #344E41
- Wood Brown: #BC9B78
- Warm Gold: #DDAE72

Thiết kế các màn hình:

### Main Menu
- Background sử dụng cảnh 3D đang chuyển động thực tế.
- Logo Slow Life.
- New Game.
- Continue.
- Settings.
- Credits.

### Gameplay HUD
- Đồng hồ thời gian.
- Biểu tượng thời tiết.
- Trạng thái câu cá.
- Gợi ý tương tác theo ngữ cảnh.
- Thanh lực quăng.
- Thanh độ căng dây khi kéo cá.

HUD chỉ hiển thị thông tin cần thiết tại từng thời điểm.

### Fishing Journal

Thiết kế theo dạng sổ tay thiên nhiên với:
- Hình minh họa các loài cá.
- Loài đã phát hiện.
- Số lượng cá đã bắt.
- Kỷ lục kích thước.
- Thông tin cơ bản từng loài.

### Settings
- Chất lượng đồ họa.
- Âm lượng.
- Độ nhạy chuột.
- Tùy chọn thời tiết.
- Tùy chọn thời gian.
- Bật/tắt HUD.

Sử dụng animation nhẹ nhàng, typography thanh lịch và hệ thống icon nhất quán.

## 12. Âm thanh

Xây dựng âm thanh môi trường đa lớp:
- Tiếng chim hót.
- Tiếng gió qua rừng thông.
- Tiếng nước vỗ bờ.
- Tiếng mưa rơi.
- Tiếng mưa trên mái cabin.
- Tiếng bước chân trên cỏ, đá và gỗ.
- Tiếng quăng dây câu.
- Tiếng guồng cần câu.
- Tiếng cá vùng vẫy.
- Tiếng lửa trong cabin.

Âm thanh cần thay đổi theo thời tiết và vị trí người chơi nếu có thể.
Không sử dụng nhạc nền dồn dập. Nếu có nhạc, ưu tiên piano hoặc ambient nhẹ nhàng có giấy phép phù hợp.

## 16. Cross-platform – Desktop & Mobile

Game phải hoạt động tốt trên cả Desktop, Tablet và Mobile, sử dụng chung source code, môi trường 3D và gameplay.

### Điều khiển trên Desktop
- WASD để di chuyển.
- Chuột để điều khiển camera.
- Bàn phím và chuột để tương tác, quăng cần và kéo cá.

### Điều khiển trên Mobile
- Virtual joystick ở góc dưới bên trái để di chuyển.
- Vuốt vùng trống bên phải màn hình để xoay camera.
- Nút tương tác xuất hiện theo ngữ cảnh.
- Giữ nút Cast để tích lực, thả tay để quăng cần.
- Giữ nút Reel để thu dây, thả tay để giảm độ căng dây.
- Hỗ trợ multi-touch để di chuyển và điều khiển camera đồng thời.
- Phản hồi rung nhẹ khi cá cắn câu nếu thiết bị hỗ trợ.
- Tự động ẩn các nút không cần thiết trong từng trạng thái gameplay.

### Responsive UI/UX
- Ưu tiên Landscape trên Mobile.
- Hiển thị hướng dẫn xoay ngang khi thiết bị đang ở Portrait.
- Thiết kế riêng vị trí HUD và các nút điều khiển cho màn hình cảm ứng.
- Không đơn thuần thu nhỏ giao diện Desktop.
- Đảm bảo các nút đủ lớn, dễ thao tác bằng ngón tay.
- Không để joystick hoặc nút bấm che khuất phao câu và khung cảnh quan trọng.
- Hỗ trợ safe area trên iPhone và các thiết bị có tai thỏ.
- Main Menu, Settings và Fishing Journal phải responsive.
- Ngăn cuộn trang, zoom ngoài ý muốn và các thao tác trình duyệt gây gián đoạn gameplay.
- Tự động phát hiện phương thức điều khiển phù hợp.

### Tối ưu đồ họa trên Mobile

Tự động lựa chọn cấu hình đồ họa dựa trên khả năng thiết bị, đồng thời cho phép người chơi thay đổi thủ công.
- Giới hạn Device Pixel Ratio.
- Giảm độ phân giải texture nếu cần.
- Giảm mật độ cây cỏ và particle.
- Giảm chất lượng bóng đổ và phản chiếu mặt nước.
- Tắt các post-processing nặng trên thiết bị yếu.
- Sử dụng shader nước nhẹ hơn khi cần.
- Giới hạn draw calls và bộ nhớ GPU.
- Tạm dừng rendering khi ứng dụng chạy nền.
- Hướng tới 30 FPS ổn định trên điện thoại phổ thông và 60 FPS trên thiết bị mạnh.

Vẫn phải giữ được phong cách hình ảnh thư giãn, ánh sáng đẹp và hiệu ứng môi trường trên Mobile. Giảm chất lượng rendering khi cần, không cắt bỏ gameplay cốt lõi.

### Kiến trúc
- Sử dụng chung game engine và gameplay logic.
- Tách Input Manager khỏi hệ thống gameplay.
- Hỗ trợ Keyboard/Mouse và Touch Controller.
- Không xây dựng hai phiên bản game riêng biệt.
- Không nhân đôi source code không cần thiết.

### Kiểm thử

Kiểm tra giao diện và gameplay ở các kích thước màn hình:
- Desktop: 1920 × 1080.
- Laptop: 1366 × 768.
- Tablet: 1024 × 768.
- Mobile: 844 × 390.
- Mobile: 667 × 375.

Đảm bảo người chơi có thể hoàn thành toàn bộ quy trình câu cá trên cả Desktop và Mobile.
Không mở rộng thêm gameplay ngoài phạm vi ban đầu. Chỉ bổ sung khả năng tương thích đa thiết bị và tối ưu trải nghiệm người dùng.
