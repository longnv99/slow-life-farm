# Tương tác thế giới · chuẩn 06B

Đây là thiết kế tích hợp, đối chiếu [mã hiện tại](PROJECT_AUDIT.md) và [danh mục](INTERACTION_MATRIX.md). Giữ Input, Interaction, FarmSession, các hàm domain và một hàng ghi. Mỗi loại tương tác chỉ cần dữ liệu và hàm nhỏ phù hợp. Không có yêu cầu tạo event bus toàn cục, engine vật lý hoặc bản sao world thứ hai.

## Chọn đúng mục tiêu

- Từ pose logic 06A, lấy ứng viên trong lưới 5 m và proxy động gần người chơi. Dùng khoảng cách tới điểm có thể chạm ≤2,5 m, loại vật khuất kể cả tường không nhãn. Tia chính ưu tiên bề mặt thấy trực tiếp. Nếu hụt, thử điểm gần nhất trên proxy trong nón hẹp, khởi đầu 2° chuột, 4° chạm. Kiểm đường nhìn tới **điểm đó**. Không nới tầm, không xuyên cạnh tường, không tự chuyển lệnh phá hủy.
- Ưu tiên modal hoặc cá chờ → FSM câu đang khóa → thao tác giữ đã khóa ID → mục tiêu hợp dụng cụ và tâm → độ lệch góc → khoảng cách → ID ổn định. Vật cản thật luôn chặn. Nếu chỉ có mục tiêu không hợp lệ, hiện điều kiện thiếu. Highlight mảnh và nhãn động từ cùng tên đích. Dùng hysteresis nhỏ giữa ứng viên hợp lệ, bỏ ngay khi mất tầm/LOS. Chế độ chọn dụng cụ tự động là tùy chọn tắt sẵn, phải thấy lựa chọn trước khi hành động.
- Cùng kết quả truy vấn cho nhãn, highlight và affordance trong một tick. Vô hiệu khi pose, vật động, trạng thái khóa hay vật cản thay đổi. Tại lệnh luôn kiểm lại bằng trạng thái hiện hành. Cửa và cổng dùng cùng danh sách proxy động cho đi lại, nhìn và AI. Hộp bao rộng chỉ để tìm ứng viên. Quét khoảng mở trước chuyển động để không kẹp người/vật nuôi.

## Thời điểm thay đổi dữ liệu

| Bước | Chủ sở hữu | Điều kiện và hiệu ứng |
|---|---|---|
| Nhận | Input → Interaction | Một cạnh nhấn tạo một intent với ID phiên/lần, loại, đích và slot. Tiêu thụ delta một lần. Mọi nguồn dùng chung đường xử lý. |
| Bắt đầu | Interaction | Resolve và kiểm quyền ghi, trạng thái, tầm, LOS. Lưu giá trị liên quan như crop/lứa, produced, catch ID hoặc preview. Chỉ mở cue dự báo, tư thế và tiến độ. |
| Tiếp xúc | Fixed step, guard domain | Lệnh tức thời hiện có giữ thời điểm hiện tại. Lệnh có thời lượng tới hạn theo thời gian active. Kiểm lại ID, điều kiện, sức chứa và số lượng ngay trước commit. Không khóa cả world theo từng tick tăng ẩm. |
| Áp dụng | FarmSession → act, tend, collect, decide, exchange hoặc lệnh nhà | Tính tất cả biến đổi trên bản sao, nhận toàn bộ hoặc từ chối. Tiêu thụ intent đúng một lần. Giữ khóa theo nghiệp vụ và hàng ghi tuần tự. Không dùng callback kết thúc clip để trừ đồ. |
| Phản hồi | Renderer, HUD, Web Audio | Sự kiện mang ID, loại, thời điểm, vị trí, vật liệu và kết quả. Cue chạm tức thì tách xác nhận. Chỉ báo đã nhận sau đúng snapshot được ghi theo D40, kể cả khi có lần ghi cũ. Bộ đệm hữu hạn, tiêu thụ một lần kể cả khi nhiều tick trong frame. Haptic tùy hỗ trợ, luôn có kênh nhìn. |
| Khép lại | Session và persistence | Khi chưa commit, hủy giải phóng tay, tiến độ, capture, khóa và âm đang lặp. Sau commit chỉ ngắt trình diễn. Nếu ghi lỗi, giữ nhánh khôi phục hiện hành, không báo thành công hoặc retry thưởng. Trade/decide có rollback riêng, lệnh farm lỗi dừng ghi và cho xuất bộ nhớ. |

**Các tình huống khó**

- Giữ kéo qua luống áp dụng từng ô hợp lệ. Gieo/hái dùng một lần mỗi ID mỗi lượt giữ, khóa giống và loại hành động, bỏ qua ô không hợp, dừng khi hết hạt/đầy túi. Tưới giữ cooldown mỗi ô 1 giây chung van. Khi nhả, hủy hoặc mất focus, giữ những ô đã commit. Không đổi mục tiêu vắt sữa, xén len hoặc nấu trong khi giữ.
- Câu cá có quy tắc riêng [FISHING](FISHING.md). Mở sổ dừng đồng hồ, ngắt lúc lấy lực hủy, lúc kéo phải nhấn lại. Không hủy pendingCatch. Không lưu pose, các pha chưa bắt, hiệu ứng, đồ đang nâng hay thanh giữ. Thử reload cả hai phía của commit, mở hai tab, chèn ghi chậm và ghi lỗi.
- Cửa dùng bản lề, cửa sổ và ngăn kéo dùng hành trình giới hạn. Ghế và giường có điểm vào, góc nhìn giới hạn và điểm ra hợp lệ dự phòng. Đồ được phép nâng dùng điểm nắm, kiểm footprint khi xoay và snap. Preview không thay đồ thật. Hủy khôi phục nguyên vị trí. Không thả vật phẩm tồn kho tự do. 06B kiểm bằng mẫu đại diện, 07 nối nội dung, quy tắc nhà và save.
- Gió, cỏ, bụi lá, dấu chân, giọt, gợn là phản hồi cục bộ có tuổi thọ và giới hạn theo preset, không lưu. Vùng mái là dữ liệu hình học chung cho mưa, âm và ánh sáng. Trạng thái ướt trang trí không đổi moisture. 06B thử bằng mẫu và proxy, 08 nối snapshot, 09 hoàn thiện hình.
- Mọi hành động có log thử từ input đến commit và cue. Thử nhấn đúp, giữ rồi đổi tool, chạm biên, vật đi khỏi tầm, nhả đúng ngưỡng, skip clip, 5 bước/frame, lost capture, pause, load, không âm/rung. Đối chiếu [QA](QUALITY_ASSURANCE.md).

## Đồng bộ nhà theo [D118](TECHNICAL.md#cabin)

A/B giữ điểm nắm theo cánh động, chặn ray qua kính và tường, kiểm footprint trước khi đặt đồ, cả khi khôi phục 12 snap cũ. H06 nghỉ tự chọn dùng điểm vào nếu còn trống. H17 mở phiên dùng điểm đứng cạnh `bed`. Cả hai kiểm lại lối dự phòng trước khi trả điều khiển. P07 vẫn về hiên. Trong H17, UI hoặc chuyển quyền P13, chặn lệnh lọt xuống đích sau và xóa hold cũ. Kiểm lại slot, tầm và LOS tại lệnh hợp lệ kế tiếp.
