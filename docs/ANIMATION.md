# Chuẩn hoạt ảnh và tiếp xúc

## 09.6A · Chuyển hướng, tới máng và vuốt

- [Chân trụ](../src/render/animalMotion.ts) khóa tọa độ và hướng ngón trong không gian thế giới. Khi dừng, hạ chân đang đưa rồi thu các chân lệch theo thứ tự. Độ cao cung được chốt lúc nhấc. Giữ tốc độ và pha dựa trên quãng đường Agent.
- Giải cao độ mỏ/mõm cùng với chiều dài theo trục cổ, góc đến, hàng máng và khoảng dừng. Giữ đầu cứng và gốc tay. Râu dê gập trước ván. Kiểm thêm đỉnh lưới gần thành trong [VA-06](../tests/unit/bonding.test.ts).
- [Tay](../src/render/careRig.ts) vuốt phía trước chân sừng. [Response](../src/render/response.ts) tách tiếp xúc khỏi độ trễ nghiêng đầu. Mào lật sang bên, chỏm len nén dần theo cùng đường vuốt. Giữ Reduced Motion, mốc sự kiện và quyền quyết định giao dịch ở FarmSession. [Chẩn đoán](evidence/09.6A/README.md).

## 09.6 · Locomotion và chăm đàn

- [Chân](../src/render/animalMotion.ts) lấy bước theo quãng đường Agent đã đi trong không gian thế giới, chia tỷ lệ hiển thị một lần. Thêm quãng cung khi xoay. Trụ 55% chu kỳ ở chim, 62% ở thú. Điểm trụ khóa trong hệ sân, bàn chân di chuyển theo đường cong trơn khi nhấc. Hai đoạn giải bằng trung điểm và cực gập đối nhau ở cổ chân sau và gối trước. Có bước thu ngắn khi dừng. Khi mất mẫu lâu, dựng lại tại vị trí logic và pha hiện hành.
- Gà và vịt có khớp cánh riêng. Cổ và đầu quay độc lập khi nghỉ, mổ hoặc rỉa. Bò, dê và cừu có hàm và hai tai độc lập. Khi hướng đã gần máng, giải góc cổ theo độ cao đích và góc mỏ/mõm, giữ điểm xoay vai. Trạng thái rest và sleep thấp dần về nền. Dùng giờ chơi và slot cho chớp mắt, nhai, đuôi và nghỉ giữa các lần chuyển động.
- [Tay](../src/render/careRig.ts) giữ mốc và giới hạn VA-03A, cập nhật vị trí theo sườn khi xén, theo núm trước khi vắt. Độ dày lông đọc trạng thái đã ghi từ inspection. Không khóa gameplay vào pose hay nhịp render. Xem [giới hạn và phép thử](evidence/09.6/README.md).

## 09.4 · Cần và tác động lên nước

- [Cần](../src/render/rodModel.ts) dùng nguyên trục và hệ tọa độ của [rig](../src/render/fishingRig.ts). Truyền tiết diện dọc 18 đoạn lên một ống biến dạng. Bốn khoen theo tiếp tuyến, dây đi từ quai máy qua tâm khoen cuối rồi tới phao. Lấy độ võng theo tải, giới hạn theo chênh cao. Ba nét lệch trong không gian màn hình dùng chung bộ đỉnh, kiểm chiều sâu.
- [Phao và giọt](../src/render/tackle.ts) dùng arc và thời gian bay của mô phỏng. Phóng đại phao theo khoảng cách, bù phần chìm khi Bite. Waiting và HUD không dùng thời gian còn lại để báo trước. Chỉ tạo gợn tại lần vào Waiting, Bite hoặc đợt giật có cách quãng. Vệt kéo theo hướng thu/nhả, giảm rung bỏ nhấp nhô phụ và giới hạn 8 giọt thay vì 24.
- [Nâng và thả](../src/render/landingRig.ts) dùng chung bộ giọt. Bắt đầu nâng ở phao cuối, chỉ diễn quyết định sau khi ghi thành công, mốc âm thanh và chạm khi thả vẫn 0,74 s. Hủy, trượt, cất cần xóa hiệu ứng đang câu. [Hồ sơ VA-04](evidence/09.4/README.md).

## 09.3A · 20/12/2026 · [Hồ sơ VA-03A](evidence/09.3A/README.md)

- D103 chọn thay chung. [Tay](../src/render/hands.ts) dùng mét, +Y dọc cán, +Z về cổ tay. Mỗi ngón trộn độc lập giữa năm mẫu gập FK và các dáng nắm. Giải tam giác vai–khuỷu–cổ tay 305/270 mm sau khi đã chọn tư thế. Giữ thu đồng dạng mô hình góc nhìn gần chướng ngại cho dụng cụ. Không thay camera, va chạm, lựa chọn đích hoặc điều khiển.
- [Tiếp xúc trong nhà](../src/render/handContact.ts) bám mặt chuyển động của vật, khóa phía tiếp cận, mở ngón khi vượt tầm và thu tay. [Chăm đàn](../src/render/careRig.ts) giữ socket đích trên con vật đang chuyển động. Trong tầm, tâm bàn tay đến socket. Ngoài tầm, giới hạn bàn tay hiển thị ở khoảng 0,61 m tính từ vai rồi lệch nhẹ sang bên. Dùng vị trí bàn tay thực cho vật đang cầm. Quy tắc này thay cách kéo dài tay áo của PB-05A.
- [Vườn](../src/render/gardenRig.ts) rải từ điểm ở ngón, đỡ dưới bình theo trục quai và dùng điểm quả theo loại cây. [Cần](../src/render/fishingRig.ts) thêm điểm đỡ sau tay chính 193 mm. Nhả khi ném, tiếp cận núm từ dưới trong 380 ms khi cá cắn. Guồng chỉ quay khi đã khép tay và đang thu dây. Dùng thời gian active, giữ mốc gameplay và âm thanh dưới đây. Quay ảnh tách khỏi đo hiệu năng.


Tại [09.0](../phases/09.0-audit.md) đánh giá tay, điểm nắm và hai tay trên mẫu gần. Theo [09.3A](../phases/09.3A-hands.md), chỉ thay model/rig chung khi cần. Nếu phân bổ chỉnh cục bộ, lưu dấu kiểm cửa, cần, vườn và chăm đàn theo từng bước. 09.9 tổng hợp VA-03A ở cả hai nhánh. Không đổi mốc chạm, luật, đích hoặc giao dịch theo clip hay chất lượng.

### Trang trí 07D · 17/12/2026

- [Tay](../src/render/hands.ts) và đĩa gỗ cùng hệ tọa độ trước mắt, dùng lại khoảng hở tay. Nâng trong 0,25 s, xoay theo góc mới trong 0,20 s, hạ tay 0,22 s sau thả. Giảm rung bỏ nội suy phụ. Vật mẫu hiện theo đúng hướng dự kiến ở ô hợp lệ. Đích tương tác lấy từ domain, không từ tay.
- Tiếng nâng, nấc và đặt dùng hàng phản hồi hiện có. Không ghi pose, không thêm đèn cho đèn bão. [Clip và giới hạn](evidence/07D/README.md).

### Bếp 07C · 17/12/2026

- [H09–H11](INTERACTION_MATRIX.md) dùng đích Bàn bếp. [Cụm bếp](../src/render/kitchen.ts) lấy gốc từ mặt bàn. Mắt chuyển tới góc nhìn gần, pose di chuyển và kiểm tra khuất vẫn dùng vị trí thật. Giảm rung vào thẳng góc nhìn, giữ mốc thao tác, bỏ dao động lửa và luồng hơi phụ. Hủy trả điều khiển ngay.
- Thời gian chuẩn hóa lấy từ [FarmSession](../src/farm/session.ts). Đặt bát, chạm men, trộn rau bằng thìa, làm chín trứng, lật cá, khuấy súp. Cán dẫn tay phải, hai tay nâng thành phẩm. Món nóng có lửa và hơi theo tiến độ, salad không bật lửa. Âm nấu dùng cùng nhóm ngắt với pha trà. Sau khi ghi thành công mới nâng món, người chơi có thể ăn hoặc để trong túi.
- Cho 08, nguồn bếp nằm ở x bàn + 0,24 m, y mặt bàn, z giữa bàn dưới mái nhà gỗ. Lửa là vật liệu tự sáng cục bộ. Không tạo đèn mới, không sửa Auto hay thời gian môi trường. [Bằng chứng và giới hạn](evidence/07C/README.md).

### Chăm đàn PB-05A · 16/12/2026

- [Mốc chạm](../src/animals/gesture.ts) tính từ intent trong thời gian active. Vuốt và quét 320 ms, nhấc trứng 360 ms, châm máng 370 ms. Khi tới ổ, một quả đại diện đi theo tay. Số nhận vẫn theo toàn ổ. Mực máng tăng sau khi bắt đầu rót. Khi châm, con thức ở gần có thể dõi tay rồi nhìn máng. Không đánh thức con ngủ. Chỉ AI kết thúc bữa mới trừ phần.
- Gà khép mắt, nghiêng đầu và xòe cánh. Vịt lắc thân và hạ cổ. Dê ngẩng cằm, cừu tựa đầu, bò cúi chậm. [Điểm vuốt và điểm thu](../src/render/careRig.ts) theo khớp của từng con. Sau 360 ms chuẩn bị, ba nhịp bóp trong lượt 2 giây hoặc năm nhịp thu trong lượt 3 giây. Âm làm việc tách khỏi âm kết thúc. Khi nhả giữa chừng, thu tay khoảng 230 ms nếu còn cùng slot.
- Giảm rung dùng cùng mốc, không thêm rung camera. Vai dịch theo hướng với, tay áo trên nối về vị trí gốc. Tầm xa có thể thấy tay áo dài. Xem [video và giới hạn](evidence/06B/PB-05A/README.md).

### Vườn PB-04 · 16/12/2026

- [Hai tay](../src/render/gardenRig.ts) nhận đích qua phản hồi của phiên. Các mốc bên dưới dùng giây chơi thực theo [D70 và D73](DECISIONS.md), độc lập với tốc độ cây. Chuyển slot hoặc tạm dừng có thể cắt phần trình diễn còn lại.
- Cuốc xoay theo ô đã nhận. Tay trái bám cán, đất bật từ cạnh lưỡi. Khi gieo hoặc bón, tay phải nâng túi, tay trái lấy ở miệng, mở ngón và vung ra. Hạt rời tay từ 144 ms, từng hạt giữ riêng điểm thả. Bình có điểm đỡ dưới thân. Tia đã rời vòi giữ ID ô, khi chạm đất gây bắn giọt và nghiêng nhẹ từng cây rồi trở về ma trận gốc. [Van](../src/render/structures.ts) quay từ 210 ms, hồi về chặn. Chỉ các đầu phun có cùng mốc tưới thành công mới mở.
- Khi hái, lấy ma trận cây gần người nhất trong ô. Mỗi giống có điểm lấy, góc vặn, độ khép ngón, cỡ và độ nâng riêng. Xà lách xoay nhấc, bắp cải bẻ ngang dưới đầu, cà rốt kéo thẳng, khoai bật khỏi đất, cà chua xoắn cuống, dâu bấm nhẹ, hướng dương nghiêng tách đầu, bí vặn và nâng. Tách ở 240 ms, chuyển về tay phải, thả cạnh quai lúc 645–810 ms. Tay trái nâng giỏ. Tầm với tay giới hạn theo vai. Ở xa có đoạn chuyển từ cây đến tay. [Giỏ](../src/render/harvestBasket.ts) dùng một món đại diện trong chính lứa đã ghi, hiện phần còn lại khi thả. Nếu ghi trễ hơn động tác, hiện lứa đã lưu tại chỗ. Không ghi điểm nắm hay trạng thái hình vào save.

**Mẫu PB-03**. [Cánh và ray](../src/world/fixtures.ts) dùng nội suy 3t² − 2t³ theo giây active. Cổng 0,50 s, cửa nhà 0,72 s trên cung 90°, cửa sổ 0,52 s trên ray 1,64 m và ngăn kéo 0,44 s trên ray 0,56 m. [Mesh](../src/render/fixtures.ts) bám trực tiếp hộp đang di chuyển. Phát tiếng chốt hoặc trượt khi bắt đầu và tiếng gỗ khi tới chặn. Cử chỉ với tay giới hạn theo vai, không đổi tầm ngắm. Chuyển mắt khi nghỉ trong 0,46 s, Giảm rung chuyển trực tiếp. [Kiểm chứng](evidence/06B/PB-03/README.md) tách thời điểm phát lệnh khỏi độ trễ loa và cảm giác chạm thực tế.

**Mốc PA-04**. [Hai tay](../src/render/hands.ts) dùng chung [chuyển động](../src/render/handMotion.ts) cho cả hai nguồn input. [Tackle](../src/render/tackle.ts) cung cấp một cần, dây, phao và hạt nước. [Garden](../src/render/garden.ts) giữ hiệu ứng tại ô trong 0,8 s. Cuốc và bình nằm trong tay, chỉ có một mẫu mỗi dụng cụ. [Gà](../src/render/chickens.ts) và [đàn](../src/render/livestock.ts) giữ khớp và nhịp cũ.

### Bổ sung PB-02 · 16/12/2026

[Chuyển động](../src/render/handMotion.ts) và [phản hồi](../src/world/contact.ts) đọc tuổi thao tác theo giây active. Giữ thời điểm lệnh tức thời theo [D70](DECISIONS.md). Khi cầm sẵn dụng cụ, cuốc chạm ở 480 ms, cùng mốc đất bắn và âm trầm. Bỏ độ trễ âm cũ 160 ms. Mốc tiếng nước ở bước thứ 16 sau lệnh, khớp lúc nước bắt đầu rời vòi trong [phép thử](evidence/06B/PB-02/README.md). Đường rơi vẫn theo từng mẫu nước. Không dùng điểm rơi để cộng ẩm. Gieo và bón dùng mốc 144 ms. Nâng tay khi đang giữ giỏ thu, hạ khi ngắt. Hủy sau áp dụng có thể cắt phần còn lại của cử chỉ, giọt đã phóng tiếp tục rơi.

Các mô tả PA-04 bên dưới là mốc cũ. Từ PB-02, giỏ tạm nhận từng lượt hái sau khi lưu. Hẹn giờ mờ từ lúc ghi thành công. Còn kiểm chứng âm, rung và tiếp xúc lúc đổi slot rất nhanh trên máy thật. PB-04 và PB-05A/B vẫn phụ trách hoạt ảnh chi tiết theo từng loại.

### Ba tư thế

- **Nghỉ**. Tay trống xuôi bên thân, các ngón khép nhẹ với độ cong khác nhau. Ở góc nhìn ngang có thể cả hai tay đều nằm dưới khung hình. Cúi xuống để nhìn tay. Khi đi và chạy, hai bên lệch nửa chu kỳ theo bước thật.
- **Mang**. Giỏ ở hông trái, bình xách quai trên bên phải, túi giữ ở cổ túi. Cuốc và cần đặt thấp dọc bên phải. Bình và giỏ dao động tắt dần, dùng trục thẳng đứng của thế giới. Chuyển slot hạ trong 175 ms, đổi dưới khung hình rồi nâng về tư thế mang trong 235 ms. Đổi liên tiếp tiếp tục từ độ hạ đang có.
- **Sử dụng**. Tín hiệu từ hiệu ứng luống, chăm đàn hoặc pha câu đang hoạt động đưa tay lên. Trở về mang khi hiệu ứng kết thúc. Giảm rung giữ cử chỉ có nghĩa, bỏ thở, nảy, đung đưa và quán tính xoay. Chưa có động tác chạm chính xác từng đích.

### Xới đất và tưới

- **Cuốc**. [HoeStroke](../src/render/hoeRig.ts) đọc phản hồi xới thành công. Tay phải giữ gốc sau, tay trái khép vào `guide` cách 285 mm dọc +Y. Lưỡi theo −Z, bề rộng theo X. Nâng trong 240 ms, bổ trong 240 ms, giữ ở độ cao mặt luống trong 40 ms rồi thu tay trong khoảng 380 ms. Giải góc chạm từ độ cao mắt và độ dài cán trong hệ trục ngang của người chơi. Đất bắn lên từ mốc 480 ms theo thời gian hiệu ứng. Logic xới vẫn nhận lệnh tại tick cũ. Tư thế bị ngắt hoặc đổi slot sát lúc dùng có thể lệch nhịp với hiệu ứng ô.
- **Bình tưới**. [Pour](../src/render/wateringRig.ts) đọc ID luống từ phản hồi tưới. Tâm quai gỗ là trục xoay. Đầu vòi `water.outlet` dùng cùng hệ trục và tọa độ với tâm vòng cuối của bát sen. Khi bình nghiêng, góc của pháp tuyến đầu vòi so với phương ngang quyết định lưu lượng. Đặt khớp xong mới đọc ma trận thế giới và phát nước. Mẫu đã rời vòi giữ vị trí, vận tốc ban đầu và đích của chính nó, rơi theo gia tốc 9,81 m/s². Các mẫu mới đi theo vòi hiện tại. Khi thu tay, số giọt còn trên không tiếp tục rơi. Khi reset xóa toàn bộ mẫu. Tưới nhà kính giữ nguồn riêng.
- Cả hai động tác chỉ đọc `FarmSession.effect`. Không thay ray, thời hạn giữ nút, cooldown, nước trong đất hoặc thời điểm ghi. [PB-04](../phases/06b-interaction.md) còn phụ trách tích hợp vòng đời tương tác, kéo qua dãy luống và xử lý hủy.

### Nông sản tạm trong giỏ

[Giỏ thu hoạch](../src/render/harvestBasket.ts) nhận mỗi phản hồi `pick` thành công một lần. Số món theo sản lượng giống cây. Khi đầy, thay món cũ nhất. Nhặt hụt, túi đầy, nhổ bỏ và thu sản phẩm đàn không thêm nông sản. Các mẫu dùng lại lưới của từng giống cây và bám cùng điểm xoay với giỏ. Tính độ cao theo đáy và thành đan lúc đặt vào.

- Chỉnh `harvestDisplay` trong mô-đun trên. Mặc định `maxItems` là 8, tương ứng tám chỗ trong giỏ. Đặt 0 để tắt. Giá trị lớn hơn số chỗ được giới hạn theo sức chứa hình học.
- Sau `idleSeconds` = 60 giây không hái, chia đều `fadeSeconds` = 20 giây cho số món đang có. Mỗi món lần lượt hạ 11 mm và mờ dần, từ cũ tới mới. Ví dụ 5 món mất 4 giây mỗi món. Món đã biến mất không hiện lại. Hái tiếp đặt lại đồng hồ và đưa món đang mờ còn chỗ về độ rõ đầy đủ trong 380 ms.
- Chỉ đọc `FarmSession.time` theo nhịp chơi thực. Giữ thời gian khi tạm dừng, tiếp tục đếm khi đổi dụng cụ. Tốc độ cây 1×, 2×, 4× không thay nhịp. Chỉ tồn tại trong rig của phiên hiện tại. Mở lại save bắt đầu với giỏ trống. Số trong túi vẫn do hệ nông trại quản lý.

### Cách hai tay phối hợp khi câu

[Fishing Rig](../src/render/fishingRig.ts) đọc pha từ hệ câu hiện có. [Bàn tay](../src/render/handModel.ts) dùng cùng lưới cho các slot. Khi cầm cần, phần gốc bàn tay dịch theo đường chéo, cổ tay phải hạ dưới trục, bốn ngón khép quanh cán, ngón cái tựa lên phía trên. Vai và khuỷu tay giải theo cổ tay. Ở góc nhìn này thấy phía ngón tay và cạnh ngón cái rõ hơn mu tay.

1. Khi đi hoặc đứng ở Idle, cần ở thấp bên phải. Charging và Casting nâng cần. Trong Waiting, tay phải giữ cần, tay trái thả lỏng và trục máy đứng yên.
2. Bite bắt đầu đưa tay trái tới núm trong 380 ms. Đặt tay phải và trục máy trước, đổi tọa độ núm về hệ đối xứng của tay trái rồi nội suy vị trí, hướng, độ khép ngón và giải khuỷu. Trong Reeling, máy chỉ quay khi tay đã khép và `winding` bật. Khi nhả nút, tay trái vẫn giữ núm, trục dừng. Ở Caught, tay trái rời máy và đỡ cá bên cạnh hộp quyết định.
3. Đọc `rig.fishing.grip`, `reelSeat`, `crank`, `knob` theo thứ tự cha con. Cán và núm theo +Y cục bộ, trục quay theo X của máy. Mỗi frame chỉ có một cần, một dây và hai tay. Không lấy quỹ đạo tay làm tín hiệu thu dây.

[PB-05B](evidence/06B/PB-05B/README.md) kéo cổ tay về sau theo lực ném, duỗi khi nhả, để ngọn cần đi sau cú vẩy rồi hồi. Tải kéo tác động lên đường cong của 18 đốt, độ võng dây, góc phao, nhịp máy và vai. Khi cá vào gần, tay phải dịch ngang để nhường tầm nhìn. Giảm rung bỏ dao động phụ, giữ cú giật, báo cắn và cử chỉ có nghĩa. Cứ một phần tư vòng quay có một nhịp máy. Cá vùng theo surge, đuôi uốn khi lên khỏi nước. Nâng trong 650 ms, tự dừng vẽ sau 1,2 giây trình diễn ở hộp kết quả. Chỉ cất hoặc thả sau khi đã ghi. [09.4](../phases/09.4-water.md) nâng cấp hình học, vật liệu và hiệu ứng, giữ hợp đồng neo.

### Điểm nối dự kiến cho 06B

Sau `rig.update`, đọc `left.socket` và `right.socket` bằng `getWorldPosition` hoặc `updateWorldMatrix(true, false)` rồi lấy `matrixWorld`. Gốc ở tâm vùng nắm, +Y dọc cán, đơn vị mét. Tay trái dùng phép đối xứng X. Lấy công cụ đang hiện từ `motion.slot`, độc lập với slot logic đã chọn. Hệ trục trình diễn có thu độ sâu đồng đều quanh mắt ở gần vật cản, không dùng khoảng cách của nó để quyết định tầm với, đích, thời điểm phát thưởng hoặc điểm rơi. Khi bổ sung chạm thật cần đổi tọa độ vào hệ của cha và xử lý khoảng hở trước khi giải tay. Chưa tạo marker logic, proxy mới hay thay đổi save.

### Tiêu chí kiểm tra

| Lớp | Hợp đồng trình diễn | Kiểm tra tại tốc độ thật và phát chậm |
|---|---|---|
| Tay 06A | Gốc theo camera, hai cánh tay có vai/khuỷu/cổ tay hợp lý, điểm nắm trái/phải theo từng dụng cụ. Idle thở nhẹ, đi/chạy đổi biên độ, thu tay khi áp tường. Chuyển hạ → đổi grip → nâng, blend từ pose thực khi đổi liên tiếp. | 6 slot, FOV 65/70/90, pitch cực trị, đổi giữa bước/nhảy, không lộ gốc tay, xuyên cán, che tâm hoặc có hai cần. |
| Hành động 06B | Chuẩn bị → chạm → giữ/lặp nếu cần → rút hoặc hủy. Đích thế giới, điểm nắm và mốc hiệu ứng dùng cùng phép biến đổi. Khớp procedural cho nhìn, ngón và offset nhỏ. Rig xương cho động tác nhiều khớp khi chứng minh lợi ích. | Tắt clip vẫn cho cùng snapshot. Xem frame đặt tay lên tay nắm, cuốc chạm đất, dòng nước chạm đúng ô, lông và tay khi chăm. Cue chạm hình và âm yêu cầu cách mốc logic ≤1 frame trình bày ở tốc độ ổn định, đo riêng trễ thiết bị. |
| Câu 06B/09.4 | Pose theo Charging/Casting, đường bay chung arc, guồng theo winding, võng dây và cong cần theo tension/surge, phao và splash theo cùng điểm chạm. Khi bắt, trình diễn giữ/thả đồng bộ kết quả. | So đầu dây với khoen và phao ở 3/25 m, tay khi nhả, cú giật, cả hai lỗi dây, camera steady và reload pending. Không phát lại thưởng. |
| Nhà 07 | Cửa quay quanh bản lề, ray ngăn kéo giới hạn, tay theo núm. Ngồi/nằm đổi chiều cao mắt có lối thoát, chế độ giảm chuyển động chuyển trực tiếp. Rót, khuấy, nhấc tách theo điểm tựa. | Thử gián đoạn từng đoạn, ghế sát tường, xoay món kề cửa. Không khóa camera sau khi rời. |
| Đàn 09.6 | Đặt chân theo stride thực, giữ tiếp xúc chân trụ, trọng tâm theo dáng. Nhìn và tai/đuôi có giới hạn. Gà mổ, vịt mò nước, dê bứt lá, cừu gặm cỏ, bò nhai lại. Blend nghỉ, ngủ, ăn uống, chăm và trú. | Cho từng loài đi thẳng/quay/dừng, đầu tới máng, chân chạm sàn, không trượt rõ hoặc bật tư thế ở LOD. Kiểm 16 con, một cảnh cận và một cảnh xa. |

**Ngân sách**. Ưu tiên tái dùng khớp, vật liệu và clip. Chỉ cập nhật xương chi tiết trong tầm cần thấy, phục hồi theo thời gian active khi trở lại. Không giảm tần số AI để tiết kiệm hoạt ảnh. Lưu số xương/đỉnh, số bộ trộn, ms CPU, draw và chi phí bóng theo lớp. Giữ clip ngắn hoặc chuỗi frame có timestamp trước/sau cùng input, log marker và phản hồi playtest. Không coi một ảnh là bằng chứng blend.

## H17 · [Thức giấc đầu phiên](../phases/09.8C-wake.md)

Dùng lại rig tay 09.3A, ẩn dụng cụ và đồng bộ gối, vai, lòng bàn tay, mép chăn và sàn với `bed`. Mở mắt → chạm vải → đẩy chăn → ngồi nhìn cửa sổ → đứng. Nội suy khớp, cho mép chăn theo điểm chạm rồi hạ tự nhiên. Không dịch cả căn phòng theo mắt. Đối chiếu mốc trước/chạm/rời và clip desktop/touch. Dừng giữa động tác giữ mốc, skip bỏ cue tương lai, không phát bù. Giảm chuyển động bỏ lắc/đổi FOV, ưu tiên chuyển sáng nhẹ. Tắt vẫn trả cùng pose và không đổi trạng thái farm.

[Timeline 09.8C](evidence/09.8C/refinement/README.md) · [Clip kiểm nhịp](evidence/09.8C/refinement/review.html). H17 nội suy bậc năm trên từng khoảng chồng nhau của góc đầu, mắt, vai và cổ tay. Mắt dùng YXZ với yaw và pitch liên tục trong miền hẹp, không roll. Hai lòng bàn tay ép vải ở 2,31 s, lún tối đa 11 mm. Từ 2,38 đến 2,89 s tay và vải trượt cùng nhau 18 cm, đỉnh gấp thêm 5,2 cm. Tay rời từ 2,92 đến 3,47 s, mép vải hạ 14 mm sau khi đẩy. Khi frame trễ, có thể lấy thêm mẫu đẩy và ngồi trước khi bắt kịp đồng hồ trình diễn. H06 giữ 0,52 s mỗi chiều, có mốc ngồi giữa cạnh và gối. Reduced Motion cho H17 đứng yên và sáng trong 0,85 s. P07 trả về hiên.
