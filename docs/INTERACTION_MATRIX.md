# Ma trận tương tác · Development Kit 1.1

## Kiểm lại 10.2 · [D140](DECISIONS.md#d140)

[Ca và kết quả](evidence/10.2/final/qa.md) · [Duyệt tương tác](evidence/10.2/final/review.html)

| ID | Tình huống | Kết quả cần giữ |
|---|---|---|
| U08, P13 | Desktop 740 × 416, F1 và phím 3 | Hướng dẫn theo phím đã gán. Thu sau 3,2 s ngoài hover/focus. Lăn mở lại, đổi công cụ đóng, giữ khóa. Chạm chọn lúc nhả, không thu theo hẹn giờ. |
| P10, P13 | Cây chín, hết điều kiện bón, tưới lại được | Cùng ô giữ mã thao tác hợp lệ, mất lệnh thì chọn dòng đầu. Đổi ô hoặc lệnh giữa nhấn và nhả không thực hiện nhầm. |
| P13 | Từ chối → Kéo → Thử lại, mở panel, blur/focus | Không nhận khóa muộn khi đã hủy. Không tự xin lại. Cú nhấn trùng lúc vừa mất quyền không thực hiện hành động. |
| U04, UI-04 | Pause → Enter hai lần, chạm từng ô | Trả focus ngay về Tạm dừng, Enter mở lại. Sáu nút không tràn ở 1366. Chín ô chạm không dịch khi chọn. |
| S02–06 | Đang đọc tệp, hủy, nhập lại và xem bản sao | Chặn thao tác trùng khi bận. Hủy không ghi, thay thế giữ bản trước đó, cài đặt trên máy không đổi. |

## Bổ sung 10.2 · [D139](DECISIONS.md#d139)

[Thao tác và giá trị hiệu lực](evidence/10.2/README.md) · [Bằng chứng và ngoại lệ](evidence/10.2/qa.md). Giữ phân loại gốc các ID bên dưới.

| ID | Desktop | Touch / kiểm chung |
|---|---|---|
| U01–02, S06, H17 | Đợi đọc → chọn chơi. Hủy và Esc trả focus. | Chạm để vào. Chờ quyết định cá và ghi xác nhận. Một lần H17 kể cả khi bấm đôi, không chạy ở menu. |
| U03–05, P07, P13 | H, Esc, nút, I hoặc Tab. Nhấp cảnh mới khóa lại. | Mắt, tiện ích, Pause. Resume và về hiên không gọi H17. |
| U06–07 | Cài đặt từ menu hoặc Pause. Chọn giảm toàn cục rồi từng nhóm. | Cùng giá trị máy, kiểm OS giảm, tắt cưỡng chế và tải lại. |
| U08 | Bắt đầu, F1 hoặc Pause → Hướng dẫn. | Sáu bước có thể bỏ qua, tạm ẩn khi có mục tiêu hoặc đang câu. |
| P13 · đất và cây | Bàn tay → nhắm → lăn → nhấp trái hoặc phím tương tác. Đổi ô bỏ lựa chọn cũ. | Chạm nút tương ứng. Xác minh điều kiện tại tick, không chuyển nhầm mục tiêu. |
| P13 · túi hạt | 3 → lăn hoặc 3 → nhấp trái hay phím tương tác. Ưu tiên danh sách hành động rồi hạt rồi hotbar. | Vuốt thanh ngang, chạm để chọn, tương tác riêng để dùng. Đổi giống không trừ kho. |

[D134](DECISIONS.md#d134) · Đường vào hiện tại bắt đầu ở Menu chính sau kiểm bản lưu. H17 sau chọn chơi và frame sẵn sàng. Esc lùi một lớp. I mở Túi. Khi có dialog, Tab đi qua điều khiển. Tạm dừng → Cài đặt tách năm nhóm, gồm giảm rung độc lập. [Đối chiếu S01–S44](evidence/10.1/refinement/matrix.md) bổ sung ma trận, chưa đóng ID.

Mỗi ID là một ca có thể chạy lại. Đọc hai bảng liền nhau theo ID. Bảng đầu giữ mốc `6cbf4ab` cho 116 ID gốc, bổ sung P13 và H17 theo [D118](DECISIONS.md#d118), ghi phase chịu trách nhiệm và đường vào đích. Bảng sau quy định phản hồi **đích** và cách nghiệm thu, kể cả phần chưa xây. **Có** giữ và hồi quy, **Nâng** đã có nền nhưng thiếu một phần, **Mới** chưa có hành vi đó. Phase là nơi hoàn thành hoặc kiểm lại, không phải tuyên bố PASS. Biến thể chung một ID phải thử riêng từng đối tượng trong tập. Tổng 118 ID gồm 45 Có, 41 Nâng và 32 Mới. Phân loại dựa trên hành vi chính, không khẳng định mọi cue đích đã có.

| Nhóm ID | Nguồn luật và gate liên quan |
|---|---|
| P01–P13 | [Người chơi](PLAYER_EXPERIENCE.md), PA-01–04, PB-01–02, WORLD-01–04, UI-01A |
| F01–F14 | [Vườn](FARMING.md), FARM-01–07, PB-04 |
| A01–A14 | [Đàn](ANIMALS.md), AN-01–06, PB-03, PB-05A |
| C01–C14 | [Cá](FISHING.md), FISH-01–05, PB-05B |
| I01–I14, H01–H17 | [Đời sống](LIFE_ECONOMY.md), LIFE-01–06, PB-03, VA-08A, VA-08B, VA-08C, UI-02 |
| W01–W13 | [Môi trường](TIME_WEATHER.md), ENV-01–07, PB-06, UX-05 |
| U01–U09, S01–S10 | [Giao diện](UI_DESIGN_SYSTEM.md), [save và QA](ACCEPTANCE.md), UX-01–03/06, SAVE-01–05, QA-01–05 |

**Quy ước**. A trên desktop là E hoặc nhấp trái, trên touch là nút hành động theo ngữ cảnh. X là chuột phải hoặc nút × tương ứng. “Chọn” trên desktop bao gồm click hoặc Enter khi có focus. “Tự” là sự kiện không cần nhấn. Dấu — là cố ý không có hiệu ứng hoặc đầu vào. “Gần” yêu cầu tầm và đường nhìn theo [hợp đồng](WORLD_INTERACTION.md). Mọi thay đổi bền cần quyền ghi, guard và xác nhận đúng revision. Hủy trước commit không tiêu hao, sau commit không hoàn tác bằng cách bỏ clip. Áp dụng [QA](QUALITY_ASSURANCE.md) cả khi cột chỉ ghi một ca biên.

**Chi phí**. Q dùng lưới và proxy gần, dùng chung truy vấn. K cập nhật khớp đang thấy, không cấp phát mỗi frame. E hiệu ứng cục bộ có trần và thu hồi. S một kết quả nguyên tử qua hàng ghi, không ghi từng frame. U UI theo thay đổi và HUD định kỳ. T theo tick hiện có. B dùng chung buffer và giới hạn giọng. R cache pass theo [RENDERING](RENDERING.md). Các mã có thể kết hợp.

## Đi lại, camera và chọn đích

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| P01 | Nâng | 06A | Người chơi | Đi/dừng/đổi hướng | Active | WASD | Stick |
| P02 | Nâng | 06A | Người chơi | Chạy | Không khóa | Shift | Nút chạy |
| P03 | Nâng | 06A → 10.1A | Mắt | Xoay | Được điều khiển | Kéo hoặc rê khi khóa | Vuốt |
| P04 | Nâng | 06A | Chân | Nhảy/đáp | Có nền | Space | ↑ |
| P05 | Mới | 06A | Dốc, bậc | Tiến | Nền đỡ | WASD | Stick |
| P06 | Nâng | 06A | Biên, hồ, dây, đá, cây, tường, cột, chậu, rào | Va | Trong tuyến | Đi | Stick |
| P07 | Có | 06A | Hiên | Reset | Cho phép | Nút vòng | Nút vòng |
| P08 | Nâng | 06A | Tay và 6 slot | Đổi | Không pending | 1–6 | Slot |
| P09 | Nâng | 06B | Vật gần | Nhắm | Có LOS | Kéo hoặc rê khi khóa | Vuốt |
| P10 | Mới | 06B | Gợi ý tool | Nhắm | Bật hỗ trợ | A | A |
| P11 | Có | 06B | Biển garden/barn/lake, bàn bench | Đọc | Gần | A | A |
| P12 | Nâng | 06B | Lệnh giữ | Ngắt | Đang giữ | X/nhả | ×/nhả |
| P13 | Mới | 10.1A | Con trỏ | Vào/thoát Mouse Look | Gameplay, có API | Chọn khóa/Escape | Giữ vuốt, không khóa |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| P01 | Đánh tay | Gia tốc, hãm | Mắt theo nền | Bước | Pose | Nhả | Đi chéo, kéo chuột | Không nhanh hơn đi thẳng, nhận WASD từ tick đầu theo [PA-03a](../phases/06a-player.md) | T K |
| P02 | Tăng nhịp | Nối vận tốc | FOV tùy chọn | Bước nhanh | Run | Nhả/bật lại | Blur | Không chạy khi trở lại | T |
| P03 | Sway | Chặn pitch | Tâm ổn định | — | Yaw/pitch | Nhả | Đa ngón | Dùng delta một lần | T R |
| P04 | Hạ tay | Trọng lực, trần | Nảy tùy chọn | Đáp | Lift | Pause | Mép bến | Một lần đáp, không vượt rào | T B |
| P05 | Bước lên | Kiểm dốc, đầu | Nâng mắt | Theo mặt | Cao độ | Lùi | Bậc cao | Chỉ lên bậc hợp lệ | Q |
| P06 | Thu tay | Trượt | Không xuyên | Dừng bước | Pose an toàn | Lùi | Góc hẹp | Đi vòng hai chiều không lọt | Q |
| P07 | Cắt pose | Về hiên, không chạy H17 | Góc gốc | — | Reset input | — | Đang giữ | Không tự dùng đồ | T |
| P08 | Hạ/nâng | Bám cán | Slot sáng | Cầm | Slot phiên | X | Đổi nhanh | Chỉ một tool hoạt động | K U |
| P09 | Tay hướng đích | Ray có dung sai | Viền, động từ | — | ID tạm | Nhìn đi | Đích sát | Nhãn trùng nơi nhận lệnh | Q |
| P10 | Đưa tool | Chưa chạm | Xem trước | Click | Chọn slot | X | Hai lệnh | Không tự nhổ/mua | Q U |
| P11 | — | Hộp chắn | Ghi chú | — | Tin tạm | Rời | Sau tường | Đúng nội dung, không giao dịch | Q U |
| P12 | Rút tay | Giải khóa | Dừng thanh | Tắt loop | Hủy intent | Ngay | Mất capture | Không tự tiếp tục | T |
| P13 | — | Delta tương đối | Tâm hoặc con trỏ | — | Khóa tạm | Esc/UI/blur | Từ chối, fullscreen, thiết bị lai | Không nuốt click hợp lệ, không tự khóa lại, có Kéo | T U |

## Vườn ngoài và nhà kính

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| F01 | Có | 06B | plot-1…48, glass-1…12 | Xem | Gần | Nhắm | Nhắm |
| F02 | Có | 10.3 | 8 hạt, phân | Đổi | Slot 3 | 3 lại/chọn | Chạm loại |
| F03 | Nâng | 06B | Đất | Cuốc | Chưa xới | 2+A | Cuốc+A |
| F04 | Nâng | 06B | Hạt | Gieo | Đã xới, trống | 3+A | Hạt+A |
| F05 | Mới | 06B | Dãy ô | Gieo liên tục | Còn hạt | Giữ A, rê | Giữ A, vuốt |
| F06 | Nâng | 06B | Bình | Tưới đơn/dãy | Đã xới | 4+giữ A | Bình+giữ A |
| F07 | Nâng | 06B | Phân | Bón | Chưa chín chưa bón | 3 phân+A | Phân+A |
| F08 | Nâng | 06B | 8 loại cây | Thu | Chín, đủ chỗ | 5+A | Giỏ+A |
| F09 | Mới | 06B | Dãy chín | Thu liên tục | Giỏ | Giữ A, rê | Giữ A, vuốt |
| F10 | Có | 10.3 | Cây sống | Nhổ | Tay trống | Nút, xác nhận | Chạm hai bước |
| F11 | Có | 06B | glass-door | Xem khóa | Chưa mua | A | A |
| F12 | Nâng | 06B | valve | Tưới kính | Kính mở | A | A |
| F13 | Có | 08 | Cây | Tick | Active | Tự | Tự |
| F14 | Có | 10.2 | Tốc độ | Đổi | Phiên ghi | Chọn 1/2/4× | Chạm |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| F01 | — | Đi qua | Ẩm, ETA, stage | — | Đích | Rời | Ô khóa | Chỉ đúng cách mở | Q U |
| F02 | Cầm gói | — | Tên, lượng | Chọn | Supply | Đổi slot | Tồn 0 | Không trừ khi chọn | U |
| F03 | Vung | Đất bật | Rãnh | Đất | Tilled | Trước chạm | Đã xới | Lần hai không đổi | K E S |
| F04 | Rắc | Hạt rơi | Hạt trên đất | Lạo xạo | −1 hạt, cây mới | Trước lệnh | Hết hạt | Đúng một cây | E S |
| F05 | Rắc theo ô | Rơi cụm | Đếm còn | Theo nhịp | Một lệnh/ô | Nhả | Quay lại | Không gieo chồng hay âm | Q E S |
| F06 | Nghiêng | Tia chạm đất, lá rung | Sẫm | Nước | +40 trần 100 | Nhả | Vừa mở van | Cooldown 1 s mỗi ô | Q E S |
| F07 | Rải | Hạt bám | Dấu phân | Rắc | −1 phân, đã bón | Trước lệnh | Tái sinh | Một lần suốt các lứa | E S |
| F08 | Hái/cắt/nhổ | Tách phần thu | Vào giỏ | Lá | Cộng yield, đổi lứa | Trước lệnh | Thiếu chỗ | Không nhận lẻ/mất cây | K S |
| F09 | Nối nhịp | Tới đúng ô | Tổng đã lưu | Theo ô | Thu từng ID | Nhả | Đầy giữa dãy | Giữ nguồn còn lại | Q S |
| F10 | Kéo | Rời đất | Cảnh báo | Đất | Xóa cây | Hủy dialog | Bấm đôi | Hủy giữ cây, nhổ không yield | U S |
| F11 | — | Chặn lối | Chỉ quầy | — | Tin tạm | Rời | Mua xong | Bỏ khóa đúng sau mua | Q |
| F12 | Xoay | Phun | Ẩm | Van, nước | +40 mỗi ô hợp lệ | Trước lệnh | Xen ô đầy | Tối đa 12, ngoài giữ nguyên | E S |
| F13 | Đổi mesh | Thoát ẩm | 4 stage | — | Growth, revision | Pause | Mưa | Đúng 25/55/100 và hai vùng | T R |
| F14 | — | — | Đánh dấu | — | Speed | Chọn lại | Lúc câu | Chỉ đổi tick farm tương lai | S U |

## Đàn và khu nuôi

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| A01 | Có | 06B | gate | Mở/đóng | Lối trống | A | A |
| A02 | Nâng | 06B | 5 loài | Đến gần | Trong vùng | Đi | Stick |
| A03 | Mới | 06B | Thấy thức ăn | Cầm phần châm | Đúng khu | A ở máng | A ở máng |
| A04 | Nâng | 06B | grain, *-food | Thêm thóc/cỏ | Có đàn, thiếu | A | A |
| A05 | Nâng | 06B | pond, *-water | Châm | Có đàn, thiếu | A | A |
| A06 | Có | 09.6 | Từng con | Tìm, ăn/uống | Đủ điều kiện AI | Tự | Tự |
| A07 | Nâng | 06B | Từng con | Vuốt | Thức, hết chờ | Tay+A | Tay+A |
| A08 | Nâng | 06B | broom, *-broom | Dọn | Có đàn | A | A |
| A09 | Có | 08 | Đàn | Trú/ngủ | Mưa, đêm, nap | Tự | Tự |
| A10 | Có | 11.5 | Sản phẩm | Đủ chu kỳ | Tick farm | Tự | Tự |
| A11 | Nâng | 06B | nest-1, nest1, nest-duck | Nhặt | Có trứng | A | A |
| A12 | Nâng | 06B | Dê/bò | Vắt | Thức, có lứa | 5+giữ A | Giỏ+giữ A |
| A13 | Nâng | 06B | Cừu | Xén | Thức, có lứa | 5+giữ A | Giỏ+giữ A |
| A14 | Có | 10.3 | Sổ đàn | Xem | Có túi | I, đàn | Túi, đàn |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| A01 | Trượt | Đổi proxy | Lối đi | Gỗ | Herd.open | Trước lệnh | Gà ngoài | Không đóng khi vướng | Q S |
| A02 | Quay đầu | Né | Tên, nhu cầu | Theo loài | Look/roam | Rời | Ngủ | Không đánh thức | T K |
| A03 | Nhìn tay | Hướng máng | Chú ý | Gọi | Tạm | Rời | Chưa đổ | Không tự cộng no | T K |
| A04 | Đổ | Máng đầy | N phần | Hạt/cỏ | Food = số con | Trước lệnh | Chưa mua | Miễn phí, không vượt trần | K S |
| A05 | Rót | Nước dâng | Mức | Nước | Water = số con | Trước lệnh | Đã đầy | Không cộng thêm | E S |
| A06 | Đi, cúi, nhai | Đến máng | Mức giảm | Mổ/uống | −1 phần, +40 | Ngắt trước xong | Tranh chỗ | Không trừ khi ngắt | T K |
| A07 | Chạm, nghiêng đầu | Giữ khoảng | Bond | Theo loài | +5 bond | Trước lệnh | Lặp dưới 60 s | Không tăng lần hai | K S |
| A08 | Quét | Thay rơm | Tin | Xào xạc | +30 comfort | Trước lệnh | Kề khu khác | Đúng đàn, tối đa 100 | E S |
| A09 | Đi, nằm | Đúng vùng | Hành vi | Dịu | Rest/sleep | Đổi mẫu | Kẹt | Không teleport trước mắt | T |
| A10 | Trứng hiện | — | Đếm | — | Produced tăng | Pause | Hai lượt | Không hỏng/vượt trần | T |
| A11 | Nhấc | Rời ổ | Đếm đã lưu | Rơm | Collected và túi | Trước lệnh | Đầy, đúp | Một lần cho cả ổ | S K |
| A12 | Tay, bình | Con dừng | Thanh 2 s | Sữa | +1/+2 mỗi lứa | Nhả/rời | Produced đổi | Kiểm lại mốc, giữ nguồn | Q S |
| A13 | Tay thu | Len tách | Thanh 3 s | Sột soạt | Collected, len | Nhả/rời | Đổi slot | 2,99 s không nhận | Q S |
| A14 | — | — | Tên, bond, sản lượng | — | Panel | Đóng | Mua khác thứ tự | Đúng ID, collected × yield | U |

## Bến, bờ và bốn loài cá

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| C01 | Có | 06B | Bến/bờ | Chọn nơi | Đứng đất | 6 | Cần |
| C02 | Nâng | 06B | Cần | Lấy lực | Đúng chỗ | Giữ A | Giữ Ném |
| C03 | Nâng | 06B | Phao | Quăng | Charging | Nhả A | Nhả Ném |
| C04 | Nâng | 09.4 | Mặt hồ | Phao chạm | Cast hợp lệ | Tự | Tự |
| C05 | Nâng | 06B | Cá | Cắn | Hết chờ | Tự | Tự |
| C06 | Có | 06B | Cần | Giật | Trong cửa sổ | A | Chạm kéo |
| C07 | Nâng | 06B | Guồng | Thu/nhả | Đang kéo | Giữ/nhả A | Giữ/nhả kéo |
| C08 | Nâng | 09.4 | Cá vùng | Chu kỳ | Đang kéo | Tự | Tự |
| C09 | Có | 06B | Dây | Đứt/tuột | Trên 80/dưới 20 liên tục | Tự | Tự |
| C10 | Có | 06B | Lượt dở | Thu cần | Chưa bắt | X/đổi tool | ×/slot |
| C11 | Nâng | 06B | Cá lên bờ | Thu hết | Distance 0 | Tự | Tự |
| C12 | Nâng | 06B | Cá chờ | Giữ | Đã lưu, đủ túi | Chọn Giữ | Chạm Giữ |
| C13 | Nâng | 06B | Cá chờ | Thả | Đã lưu | Chọn Thả | Chạm Thả |
| C14 | Có | 10.3 | Sổ cá | Xem | Ngoài kết quả | Tab | Nút sổ |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| C01 | Nâng | Kiểm dải 1,85 m | Gợi ý | — | Ready UI | X | Đang nhảy | Không ném ngoài vùng | Q |
| C02 | Vung sau | Khóa chân | Cung dự báo | Cần | Charging | X/blur | Giữ lâu | 1,5 s đạt 25 m | K T |
| C03 | Vẩy cổ tay | Bay theo arc | Dây, phao | Vút | Casting | X | Đá, bờ, dây | 3–25 m, vướng thì Failed | K Q |
| C04 | Phao nổi | Sóng, giọt | Vòng nước | Tõm | Waiting, loài, chờ | X | Đổi giờ | Điểm rơi trùng dự báo | R E |
| C05 | Phao chìm | Dây giật | Chữ, rung tùy | Báo cắn | Bite, chốt lực | X | Mute/steady | Không rung vẫn rõ | T B |
| C06 | Giật cần | Căng dây | Thanh căng | Dây | Reeling | X | Hết 4/7 s | Trễ thành hụt, không thưởng | T |
| C07 | Quay | Cong, võng | Độ căng, cự ly | Guồng | Tension, distance | X | Blur | Tiếp tục cần nhấn mới | K B |
| C08 | Nghiêng cần | Kéo ngang | Sóng, cảnh báo | Quẫy | Surge | X | Đổi thời tiết | Không đổi lực đã chốt | K E |
| C09 | Thu cần | Dây mất tải | Nêu lý do | Hụt | Failed | Trở lại | Sát ngưỡng | 2/3 s, Assist gấp đôi, về vùng an toàn reset | T |
| C10 | Rút | Bỏ khóa | Dọn HUD | Dừng | Idle | Ngay | Reload | Không tạo cá | T |
| C11 | Đỡ cá | Ra khỏi nước | Kỷ lục | Bắt | Pending và journal | Không hủy | Ghi chậm | Một catch ID, khóa lúc lưu | S K |
| C12 | Đưa vào giỏ | Rời tay | Tồn mới | Giỏ | Kept +1, hết pending | Trước chọn | Đầy, reload | Chờ hoặc cất bớt, không nhân đôi | S |
| C13 | Buông | Cá về hồ | Gợn | Nước | Hết pending | Trước chọn | Lỗi ghi | Giữ kỷ lục, túi không tăng | S E |
| C14 | — | Dừng | 4 loài, kỷ lục | Dừng | Panel | Đóng | Lúc Bite | Không trôi cửa sổ cắn | U |

## Túi, kho và quầy

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| I01 | Có | 10.3 | Túi | Mở | Phiên chơi | I | Nút túi |
| I02 | Có | 10.3 | crate-1, crate1, kho | Xem | Gần hoặc túi | A/chọn | A/chạm |
| I03 | Có | 10.3 | Hạt/phân | Trang bị | Có trong túi | Chọn | Chạm |
| I04 | Có | 10.3 | Stack | Chọn lượng | Món hợp lệ | ±/nhập/tất cả | Chạm/nhập |
| I05 | Có | 10.3 | Túi → kho | Cất | Đủ món và chỗ | Chọn | Chạm |
| I06 | Có | 10.3 | Kho → túi | Lấy | Còn chỗ, không pending | Chọn | Chạm |
| I07 | Có | 10.3 | stall | Mở quầy | Gần | A | A |
| I08 | Có | 10.3 | Vật tư | Mua | Đủ tiền, chỗ | Chọn mua | Chạm mua |
| I09 | Có | 10.3 | Sản phẩm | Bán | Hàng bán được trong túi | Chọn bán | Chạm bán |
| I10 | Có | 10.3 | Cứu trợ | Nhận hoặc sau act | Hết hạt hai ngăn, hết cây, dưới 4 xu | Chọn/tự | Chạm/tự |
| I11 | Có | 10.3 | Đất | Mở rộng | Đủ xu, dưới 48 | Chọn | Chạm |
| I12 | Có | 10.3 | Nhà kính | Mở khóa | Đủ xu, chưa mở | Chọn | Chạm |
| I13 | Có | 10.3 | Chuồng dê/cừu/bò | Mua | Đủ xu, chưa mở | Chọn | Chạm |
| I14 | Có | 10.3 | 5 loài | Mua con | Còn sức chứa, có nơi nuôi | Chọn | Chạm |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| I01 | — | Dừng | Ô, xu | — | Panel | Đóng | Nhiều stack | 24×99, gộp đúng | U |
| I02 | Mở nắp | Giữ lối | 48 ô | Gỗ | Panel | Đóng | 0 món | Cùng dữ liệu hai đường | U |
| I03 | Đổi tay | — | Slot 3 | Chọn | Supply | Đổi lại | Đang pending | Không nhân vật tư | U |
| I04 | — | — | Tổng | — | Preview | Đóng | 0, số quá lớn | Từ chối lượng sai | U |
| I05 | — | — | Hai số mới | Xác nhận | Chuyển lô | Trước gửi | Pending cá | Khi chờ cá chỉ cho cất, không mất pending | S |
| I06 | — | — | Hai số mới | Xác nhận | Chuyển lô | Trước gửi | Thiếu 1 chỗ | Giữ cả hai ngăn | S |
| I07 | — | Dừng | Ba nhóm | — | Panel | Đóng | Câu khóa | Không mua từ xa | Q U |
| I08 | — | — | Tổng xu | Xác nhận | −xu, +hàng | Trước gửi | Đúp | Một preview chỉ mua một lần | S |
| I09 | — | — | Tổng thu | Xác nhận | +xu, −hàng, sold nếu cá | Trước gửi | Hạt cứu trợ | Không bán hạt, không mất kỷ lục | S |
| I10 | — | — | Thông báo | — | +3 hạt xà lách | Trước chọn | Đầy | Chỉ nhận một gói khi đủ chỗ | S |
| I11 | Hiện luống | Mở đất | Số ô | Xác nhận | −100, +12 | Trước mua | Lần ba | Chặn trên 48 | S R |
| I12 | Bỏ khóa | Thông lối | 12 luống | Xác nhận | −200, unlock | Trước mua | Mua trước đất | Reload đi vào được | S R |
| I13 | Hiện mái | Vùng trú | Tên chuồng | Xác nhận | Trừ giá, mở | Trước mua | Mua lặp | Mỗi chuồng chỉ trừ một lần | S R |
| I14 | Con mới | Vị trí trống | Tên | Theo loài | −xu, ID mới | Trước mua | Lỗi ghi | Rollback tiền và agent, tối đa 16 | S K |

## Nhà, nghỉ ngơi và sáng tạo

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| H01 | Mới | 07 | Cửa nhà/kho | Mở/đóng | Gần, không vướng | A | A |
| H02 | Mới | 07 | Cửa sổ trượt sau nhà | Mở/khép | Gần | A | A |
| H03 | Mới | 07 | Ngăn tủ | Kéo/đẩy | Lối trống | A | A |
| H04 | Nâng | 07A → 08 | Đèn porch/dock/trail, công tắc | Bật/tắt/Auto, 08 nối trời | Gần | A/chọn | A/chạm |
| H05 | Nâng | 07 | Ghế north/east, hiên, ghế cửa sổ, bên lò, sofa, [ba ghế ăn riêng](evidence/09.8A/refinement/LAYOUT.md) và ghế dài | Ngồi/đứng | Có điểm ra | A | A |
| H06 | Nâng | 07 → 09.8C | bed | Nằm/dậy chủ động | Gần | A | A |
| H07 | Nâng | 07 → 09.8A | tea, coffee-table, dining | Pha trà/cà phê | Tại bàn | A, chọn | A, chạm |
| H08 | Mới | 07 | Lò sưởi | Bật/tắt | Gần | A | A |
| H09 | Nâng | 07 → 14 | kitchen | Chọn một trong 12 món | Tại bếp | A, chọn | A, chạm |
| H10 | Nâng | 07 → 14 | [12 công thức](LIFE_ECONOMY.md) | Nấu và bày món | Đủ đầu vào và chỗ sau nấu | Chọn nấu | Chạm nấu |
| H11 | Nâng | 07 → 14 | Món đã nấu | Ăn tại bếp, ngồi ăn ở bàn hoặc bán | Có món, bán tại quầy | Chọn | Chạm |
| H12 | Mới | 07 | 12 đồ trang trí | Cầm/nâng | Vật cho phép | A | A |
| H13 | Mới | 07 | Vật đang cầm | Xoay, di chuyển | Trong preview | Nút xoay, rê | Chạm, vuốt |
| H14 | Mới | 07 | Vật đang cầm | Đặt | Snap còn trống | Xác nhận | Chạm đặt |
| H15 | Nâng | 07 | Sổ cây/đàn/cá/món | Mở khóa, xem | Đạt mốc | Tự/Tab | Tự/nút sổ |
| H16 | Mới | 07 | Thử trang trí | Vào/thoát | Chế độ thử | Chọn | Chạm |
| H17 | Mới | 09.8C → 10.2 | bed | Mở phiên | Đã tải, qua phục hồi và pending | Tự, Space bỏ qua | Tự, chạm bỏ qua |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| H01 | Tay, bản lề | Quét cánh | Khe sáng | Gỗ | Open | X | Có người | Không kẹp, LOS đồng bộ | Q K |
| H02 | Đẩy | Giới hạn góc | Gió | Chốt | Open | X | Mưa | Không mở xuyên tường | K |
| H03 | Kéo tay | Ray giới hạn | Lộ ngăn | Trượt | Hành trình | X | Nhấn ngược | Không vượt chặn | Q K |
| H04 | Gạt | Nấc | Nguồn sáng | Tách | Override | Đổi lại | Hoàng hôn | Auto không đè manual | R |
| H05 | Hạ/nâng | Neo ghế | Góc ngồi | Gỗ | Seat | X | Lối ra vướng | Rời về nền an toàn | Q K |
| H06 | Hạ người | Neo giường | Góc nghỉ | Vải | Rest | X | Nghỉ lâu | Không skip giờ hoặc phạt | Q K |
| H07 | Rót, nhấp | Tách tựa bàn | Hơi | Rót | Hoạt động tạm | X | Pause | Không bắt buộc nguyên liệu mới | E K |
| H08 | Tay gạt | Lửa cục bộ | Ánh ấm | Lách tách | Lửa | Đổi lại | Rời phòng | Không chồng loop | E B |
| H09 | Chuẩn bị | Đặt bát | Nguyên liệu | Bát | Preview | Đóng | Thiếu món | Không trừ khi xem | U |
| H10 | Trộn/chiên/nướng/khuấy | Tiếp xúc bếp | Tiến độ | Bếp | Trừ, tạo, sổ | X trước hạn | Reload, cá đã bán | 2–5 s, đúng một món, save hợp lệ | S K |
| H11 | Nâng món | Rời tay | Tồn | Bát | −1, xu nếu bán | Trước gửi | Hết món | Không buff bắt buộc, không âm | S |
| H12 | Nắm | Neo tay | Preview | Chạm | Đích tạm | X | Ngoài tầm | Không lấy đồ kho tự do | Q K |
| H13 | Xoay tay | Snap | Hợp lệ/kèm lý do | Nấc | Pose tạm | X | Sát cửa | Từ chối footprint cắt lối | Q |
| H14 | Thả | Neo slot | Vị trí mới | Đặt | ID, slot, góc | Hủy | Reload | Một bản duy nhất hoặc giữ vị trí cũ | S |
| H15 | — | — | Mục mới | Nhẹ | Unlock theo ID | Đóng | Lặp thành tích | Không mở đôi hay ép checklist | S U |
| H16 | Preview | Snap | Nhãn thử | — | Bản nháp riêng | Thoát | Reload | Không ghi vật thử vào world chính | U |
| H17 | Mở mắt, đẩy chăn, ngồi, đứng | Neo H06, kiểm lối ra | Giờ hiện hành | Theo mixer | Chỉ trạng thái phiên | Bỏ qua/tắt | Mất focus, lối bị chặn | Một lần, không jump, lọt lệnh, tua giờ hoặc đổi thưởng | K T U |

[11.7 · H05 và H07](../phases/11.7-lakeside.md) bổ sung radio và trà tại ghế cửa sổ. Khi đứng, nhắm riêng từng vật. Khi ngồi, 1 mở bảng, 2 nhấp trà, E hoặc X đứng lên. Chạm dùng ba nút tương ứng. Giữ hành vi các ghế và bàn còn lại.

[VA-08A](../phases/09.8A-interior.md) kiểm H01–H16 gồm cả ghế đệm, bàn trong phòng, khay hoa và 12 snap. [VA-08B](../phases/09.8B-exterior.md) kiểm lại H01–H08, P05–P07 và W05–W08 hai phía ngưỡng cửa. H06 giữ lệnh nghỉ tự chọn, H17 dùng cùng vị trí giường. [VA-08C](evidence/09.8C/README.md) · H17 nhận yêu cầu phiên, kiểm S01–S10 và quyết định cá trước khi mở mắt. H05/H06/P07, đóng panel và trở lại tab không tạo yêu cầu. [Kết quả D108](evidence/09.8C/tests.md).

## Bề mặt, môi trường và âm thanh

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| W01 | Mới | 06B | Cỏ, bụi, lá | Đi qua | Gần | Đi | Stick |
| W02 | Mới | 06B | Đất ẩm | Bước | Đúng chất liệu | Đi | Stick |
| W03 | Nâng | 06B | Nước | Tiếp xúc | Điểm nước hợp lệ | Tự | Tự |
| W04 | Mới | 06B | Gỗ, cỏ, đất, đá | Bước chân | Có bước 06A | Tự | Tự |
| W05 | Mới | 09.2 | Thông, cỏ, lá, đồ nhẹ | Gió | Ngoài trời | Tự | Tự |
| W06 | Mới | 08 | Mái nhà, kính, chuồng | Vào/ra | Có mưa | Đi | Stick |
| W07 | Mới | 09.8 | Bề mặt ngoài | Mưa/tạnh | Lộ thiên | Tự | Tự |
| W08 | Mới | 08 | Trời, đèn, vùng âm | Qua giờ | Mẫu hợp lệ | Tự | Tự |
| W09 | Mới | 08 | Đà Lạt | Đồng bộ | Active, Reality | Chọn/tự | Chạm/tự |
| W10 | Mới | 08 | Local | Chọn vùng | Opt-in | Chọn, cho phép | Chạm, cho phép |
| W11 | Mới | 08 | Creative | Đổi giờ, mưa, gió | Chế độ chọn | Kéo/chọn | Vuốt/chạm |
| W12 | Mới | 08 | Dịch vụ | Offline/timeout/stale | Có yêu cầu | Tự | Tự |
| W13 | Nâng | 08 | Mixer | Gesture, mute, chỉnh nhóm | Có audio | Phím/click | Chạm |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| W01 | Cúi, bật lại | Đẩy cục bộ | Vệt uốn | Xào xạc | Tạm | Rời | Đông bụi | Không đổi collision | E |
| W02 | Dấu mờ | In nền | Dấu tạm | Đất ướt | Tạm | Hết tuổi | Đứng yên | Không sinh thêm, số dấu có trần | E |
| W03 | Bắn | Sóng lan | Gợn | Tõm | Tạm | Tự hết | Rìa bến | Gợn đúng chỗ, không mở lối xuống hồ | E R |
| W04 | Nhịp chân | Tiếp đất | Cue tùy | Theo mặt | Đổi mẫu | Dừng | Đi vào tường | Không phát bước ảo | B |
| W05 | Lay | Gốc neo | Cùng hướng | Gió | Pha tạm | Lặng | LOD xa | Không bật khi đi gần | K R |
| W06 | Giọt dừng ở mái | Vùng che | Nền khô bên trong | Mưa mái | Vùng âm | Rời | Mé cửa | Không mưa xuyên mái, kính không tăng ẩm | Q E |
| W07 | Giọt, khô dần | Ướt theo vùng | Roughness | Mưa | Wetness hình | Chuyển mẫu | Đang tưới | Không cộng thêm moisture | R E |
| W08 | Fade | Bóng đổi | Giờ, sáng tối | Chim/gió/nước | Giờ trời | Đổi mode | Đổi múi giờ | Không nhảy farmClock | R B |
| W09 | Chuyển êm | Mưa/gió | Nguồn, tuổi | Crossfade | Cache | Đổi mode | Quá hạn | Refresh 15 phút active, không gắn live giả | T |
| W10 | Chuyển êm | Theo vùng | Quyền/nguồn | Fade | Mẫu local | Từ chối | Không quyền | Có fallback, không lưu tọa độ chính xác | T |
| W11 | Blend | Theo mẫu | Nhãn Creative | Fade | Mẫu cục bộ | Rời | Đang fetch | Không request mới, bỏ phản hồi cũ | T R |
| W12 | Giữ chuyển êm | Theo fallback | Nhãn cache/mô phỏng | Liên tục | Đổi nguồn | Abort | Race | Không đưa mẫu cũ vào lượt mới | T |
| W13 | Thanh mức | Pan vùng | Mức, biểu tượng | Master/nhóm | Settings | Mute | Background | Không autoplay, dừng nền, mute còn cue | B U |

## Giao diện, tiện nghi và phục hồi

| ID | Mốc | Phase | Đối tượng | Kích hoạt | Điều kiện | Desktop | Mobile |
|---|---|---|---|---|---|---|---|
| U01 | Mới | 10.2 | Menu chính | Chơi mới/Tiếp tục | S06 hoặc save hợp lệ | Chọn | Chạm |
| U02 | Mới | 10.2 | Credits | Xem | Menu | Chọn | Chạm |
| U03 | Có | 10.2 | HUD | Ẩn/hiện | Đang chơi | H/mắt | Mắt |
| U04 | Có | 10.2 | Pause | Dừng/tiếp | Không pending | Esc/nút | Nút |
| U05 | Có | 10.4 | Fullscreen | Bật/tắt | Có API | Nút/Esc | Nút |
| U06 | Nâng | 10.5 | Settings | Độ nhạy, phím, giữ, bố trí | Có menu | Phím/kéo | Chạm/kéo |
| U07 | Nâng | 10.5 | Assist, steady, giảm chuyển động | Bật/tắt | Menu | Chọn | Chạm |
| U08 | Mới | 10.2 | Hướng dẫn, tooltip | Xem/bỏ qua/phát lại | Theo ngữ cảnh | Focus/chọn | Chạm |
| U09 | Mới | 11.4 | Đồ họa | Chọn preset/auto | Hỗ trợ | Chọn | Chạm |
| S01 | Có | 11.5 | World | Autosave | Dirty, writer | Tự | Tự |
| S02 | Có | 10.3 | World | Lưu tay | Writer | Chọn lưu | Chạm lưu |
| S03 | Có | 10.3 | JSON | Xuất | Đọc được hoặc bản lỗi | Chọn | Chạm |
| S04 | Có | 10.3 | JSON | Nhập | Đúng game và schema | Chọn tệp | Chạm tệp |
| S05 | Có | 10.3 | Backup | Phục hồi | Previous hoặc beforeReplace hợp lệ | Chọn, xác nhận | Chạm, xác nhận |
| S06 | Có | 10.2 | Nông trại | Tạo mới/reset | Có xác nhận | Chọn | Chạm |
| S07 | Có | 11.5 | Trang | Blur/ẩn/pagehide | Có phiên | Tự | Tự |
| S08 | Có | 11.5 | Thẻ khác | Mở đồng thời | Cùng origin | Tự | Tự |
| S09 | Có | 11.5 | WebGL2 | Thiếu/mất context | Khởi tạo/đang chơi | Tải lại | Chạm tải lại |
| S10 | Có | 11.5 | World | Load/migrate hoặc ghi lỗi | Mở, commit | Tự | Tự |

| ID | Hoạt ảnh | Vật lý | Hình | Âm | Thay đổi | Hủy | Ca biên | AC quan sát được | Chi phí |
|---|---|---|---|---|---|---|---|---|---|
| U01 | Chuyển cảnh | H17 sau pending | Tiến độ | Sau gesture | Mở world | Quay lại | Save lỗi | Đi tới phục hồi, không reset ngầm | U |
| U02 | Cuộn | — | Nguồn | — | Panel | Back | Màn nhỏ | Đọc hết attribution | U |
| U03 | Fade | — | Còn nút hiện | — | Hidden | Lặp | Đang câu | Lấy lại HUD được | U |
| U04 | Mở panel | Nhả P13, dừng tick | Tiếp tục | Suspend | Paused | Tiếp | Giữ lệnh | Không tự cast hay lặp H17 | T U |
| U05 | Resize | — | Khung mới | — | Fullscreen | Thoát | Từ chối | Thông báo, không kẹt | U |
| U06 | Preview | — | Giá trị | — | Cài đặt máy | Reset | Trùng phím | Khôi phục được, không mất world | U |
| U07 | Giảm rung | Không đổi lực | Nhãn | Cue thay thế | Cài đặt | Đổi lại | Reload | Hỗ trợ không giảm thưởng | U |
| U08 | Gợi ý | — | Bước ngắn | Tùy | Cờ hướng dẫn | Bỏ qua | Quay lại | 3–5 phút, không khóa game | U |
| U09 | Ổn định dần | — | Mức hiện tại | — | Cấu hình máy | Đổi lại | GPU yếu | Manual không bị ghi đè | R |
| S01 | — | — | Trạng thái | — | Current/previous | Không ngắt ghi | Ghi nối tiếp | Đúng revision mới báo | S |
| S02 | — | — | Đang lưu/xong | — | Flush | Trước gửi | Thiếu dung lượng | Không báo thành công sai | S |
| S03 | — | — | Tệp tải | — | Không đổi world | Đóng | Dữ liệu lỗi | Xuất riêng bản hỏng, không lẫn settings | S |
| S04 | — | — | Preview | — | Replace | Hủy | Quá 512 KiB | Chặn trước ghi | S |
| S05 | — | H17 sau phục hồi nếu mở phiên | Mốc khôi phục | — | Revision mới | Hủy | Current hỏng | Không ghi đè bản tốt bằng dữ liệu hỏng | S |
| S06 | Tải | H17 sau ghi | Cảnh báo | — | Farm mới | Hủy | Có save | Giữ settings và checkpoint hợp lệ | S |
| S07 | Dừng | Xóa input | Pause | Suspend | Flush cố gắng | Trở lại | Kill tab | Không cộng offline, chỉ cam kết bản đã ghi | T S |
| S08 | — | Chặn ghi | Báo khóa | — | Read-only hoặc từ chối revision cũ | Đóng thẻ | Thiếu Web Locks | Không ghi đè world mới | S |
| S09 | Dừng | Ngắt lệnh | Hướng xử lý | Dừng | Reload | — | Đang giữ | Không tự cấp thưởng khi trở lại | R S |
| S10 | — | Chặn khi lỗi | Báo phục hồi | — | Kiểm schema | Hủy thay thế | Bản tương lai | Giữ nguyên nguồn lỗi, đọc được v1–5 hợp lệ | S |
