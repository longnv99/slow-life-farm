# Hợp đồng renderer · WebGL2 / R3F

## 15 · Đà Lạt in Bloom

[D176](evidence/15/optimization/README.md) ghép 12 cụm thành 8 lưới. Hai phần của mỗi cặp có khoảng chỉ số liền nhau, cắt riêng theo khoảng cách và frustum khi vẽ gương và camera chính. Mỗi phần giữ thông số độ ướt và tầm nhìn riêng. Vị trí, trục thu cánh và UV giữ float32. Ba lưới instanced dùng chung shader. Bắt đầu tải texture khi mở cảnh và vẽ atlas trong hàng đợi khởi tạo.

- [Bảy bụi](../src/render/terrainDetail.ts) chia sẻ dấu chân với bóng đất. Mỗi cành dùng một instance, cánh cận cảnh thu vào từng tâm và được lọc theo khoảng cách. Khi trái mùa chỉ vẽ thân lá, kể cả ở lượt bóng. Cúc dại dùng nhóm 1–5 cây, giữ vùng loại trừ của đường và bến.
- [Các cụm riêng](../src/render/bloom/beds.ts) dùng lưới gộp theo vị trí, frustum và khoảng cách, đổ màu theo Lambert hai mặt. Mặt sau cánh nhận một phần ánh sáng chính. Không thêm đèn hay lượt render. Chuyển động và độ ướt dùng uniform của cây trong cùng cảnh. Giảm chuyển động ngừng cánh rơi và giảm gió theo thiết lập hiện có.
- [Chuyển mùa](../src/render/bloom/seasons.ts) dùng UTC+7, nội suy trong khoảng nửa tháng hai phía ngày chuyển mùa. Từng bông co về gốc riêng. Dùng mốc môi trường, với Creative hoặc thời tiết quá cũ dùng ngày hiện tại. Bướm theo tâm hoa đang nở ngoài trời, rời chỗ khi sắp tàn. Không ghi gì vào nông trại.

## 14 · Cabin Overhaul

[Thường xuân Shamrock](evidence/13.4/shamrock/README.md) gộp chậu, dây, thân và cuống vào một lưới. Low lược bỏ lá chồng nhau sát khung khi tạo cây, giữ nguyên các ngọn. Một lưới instanced vẽ 68 lá trên Low và 102 lá trên Vừa và Cao, cắt theo alpha, dùng chung atlas 256 × 256. Ánh xuyên lá dùng hướng sáng của cảnh. Ánh đèn lấy từ đèn trần qua rèm và đèn hiên. Dùng chung gió và độ ướt, không thêm lượt bóng hay nguồn sáng.

- [Nội thất](../src/render/interior.ts) đổi màu, độ nhám và độ nổi trên các vật liệu dùng chung. [Rèm](../src/render/comfort.ts) giữ bóng nếp gấp trong màu đỉnh, tính lại pháp tuyến khi kéo. [Ánh sáng](../src/render/lighting.ts) tách đèn phòng, đầu giường và hiên. Đèn đầu giường dùng ánh hắt cục bộ trên đồ đạc và ván gỗ, không có bản đồ bóng riêng. [Than hồng](../src/render/hearth.ts) nguội dần sau khi tắt lửa.
- Ánh sáng cửa sổ theo hướng nắng, mây, mưa, giông và độ khép rèm. [Shader kính](../src/render/batch.ts) bỏ phần đang mở, vẽ giọt mưa và xấp xỉ ảnh phản chiếu của đèn theo góc nhìn. Không dựng lại cả căn phòng qua gương. Giọt trên kính đứng yên khi dùng Low, ngắm bằng cảm ứng hoặc giảm chuyển động thiên nhiên.
- [Low trong cabin](../src/render/Lake.tsx) ưu tiên vẽ mặt đặc của đồ đạc để ghi độ sâu sớm, giảm số hạt bụi và dùng [lưới thông ở mức xa](../src/render/pine.ts) cả khi nhìn qua cửa. [Gương hồ](../src/render/graphics.ts) có thể dùng lại ma trận lần vẽ trước khi thấy toàn bộ hồ, mắt chỉ dịch nhẹ theo chiều cao và giữ nguyên vị trí ngang. Đổi ống kính hoặc đánh dấu gương cần cập nhật sẽ bỏ qua ngưỡng này.
- [Tư thế nghỉ](../src/world/fixtures.ts) điều khiển góc tựa sofa và tầm mắt bên cửa sổ. Chăn sofa bám theo đệm đã chọn. Giường dùng lại nếp chăn của cảnh thức dậy. [Tách bên cửa sổ](../src/render/radio.ts) đổi màu nước theo loại đồ uống. [Bug](../src/render/cat/index.ts) nhận tư thế lắng nghe và đánh hơi từ [hành vi trong nhà](../src/companion/ai.ts).
- [Bếp](../src/render/kitchen.ts) gộp chi tiết theo món. Tay bám vào dụng cụ khi chế biến, bày và nâng món. Khi ngồi ăn hoặc [theo cá](../src/render/aquatics/aquarium.ts), camera đổi khung nhìn mà vẫn giữ vị trí người chơi. Hạt thức ăn và vòng gõ kính dùng chung lượt vẽ kính bể, bỏ khỏi vùng vẽ khi hết hiệu ứng.
- [Tường kỷ niệm](../src/render/photoLine.ts) lấy lại ảnh thu nhỏ đã giải mã cho dây ảnh cửa sổ. Khi đổi nội dung hoặc rời cảnh, hủy kết quả tải cũ và giải phóng tài nguyên của nhóm ảnh. HUD thu gọn và hiệu ứng nhắm mắt nằm ở lớp DOM, tách khỏi ảnh chụp trong game.

<a id="seat117"></a>
## 11.7 · Từ lối đi đến ghế cửa sổ

[Ngắm radio](evidence/11.7/seat.md) có thể đưa cả kính cửa, thảm và lò sưởi vào khung. Hàng đợi biên dịch khi khởi động chuẩn bị vật liệu của cảnh chính và biến thể phản chiếu. Lượt vẽ màn hình đầu tạm tắt loại bỏ theo vùng nhìn cho các vật liên quan, kể cả ống tay áo. Khung đánh dấu ẩn dùng số đỉnh vẽ bằng 0 để chuẩn bị bộ đệm. Khôi phục cờ và vùng vẽ cả khi xảy ra lỗi.

[Khi ngồi](../src/world/fixtures.ts), mắt di chuyển lên đệm rồi tựa về sau. [Vị trí mắt](../src/world/cabin.ts) là mốc chung cho khung cảnh, tách trà lúc nâng và âm thanh. Chỉ vẽ một lần ra màn hình bằng camera của người chơi với FOV đã chọn. Đổi chiều màn hình giữ nguyên góc đầu. Khi đứng, nội suy ngược từ góc cuối tới lối đi. Giảm chuyển động bỏ qua nội suy.

[Quần jeans và đệm](../src/render/windowSeat.ts) dùng lại mẫu vải trong nhà. Hai đùi và các đường chỉ gộp vào một mesh, ẩn ngoài lúc ngồi và khỏi lượt phản chiếu. Vùng nhìn quyết định khi nào thấy đầu gối. Độ lún tối đa 4,9 cm và bóng tiếp xúc dùng cùng tiến độ đặt trọng lượng lên đệm. Xem [ảnh và giới hạn](evidence/11.7b/README.md).

<a id="pan117"></a>
## 11.7 · Xoay camera tại chỗ

Khi gương đã bao trọn đĩa nước đệm bán kính 28 m ở y = 0, shader có thể lấy mẫu bằng ma trận chiếu cũ khi lia. Tính tổng độ lệch ngang và dọc từ lần vẽ thành công gần nhất. Tới 0,08 rad hoặc khi đổi vị trí, ống kính, ánh sáng, hoặc khi hồ trở lại khung, vẽ lại. Giữ quy tắc riêng khi câu và khi ảnh cũ cắt bờ.

Gương và cảnh chính dùng chung ma trận thế giới trong một khung. Three.js cập nhật toàn bộ cây ở lượt vẽ đầu, kể cả các vật đang ẩn. Từng camera vẫn cập nhật riêng. Khôi phục cờ tự cập nhật của cảnh trong `finally`.

## A/B/C · Kế hoạch sau 09.8

Theo [hợp đồng nhà](TECHNICAL.md#cabin), thay từng cụm cabin trong `structures` và `fixtures`, giữ Batch cho gỗ và chi tiết lặp, tách cánh, bàn tay và chăn. Giữ luồng RNG cảnh khác ổn định. Chỉ thử GLB/PBR cho vật cận sau khi kiểm nguồn, tỷ lệ, UV, tải, fallback và dispose. So gộp theo vật liệu với chi phí vẽ đồ trong nhà từ ngoài. Dùng lại kính, bóng, ánh hắt và gương 09.7A. Kiểm depth và thứ tự kính với hạt mưa, không vẽ tay hoặc lớp mở mắt vào gương. Không làm mất tối ưu khởi tạo D116. Đối chiếu [Budget](PERFORMANCE_BUDGET.md#cabin) trước khi nhân rộng.

## 09.8 · Mưa và môi trường

- [Vệt mưa](../src/render/traces.ts) dùng buffer vị trí và độ mờ động. Hai vùng 11 và 22 m cuốn theo gió tích lũy. Giới hạn 112/264/264 slot gồm cả tia bắn. Mỗi đoạn hỏi Shelter với biên bao độ xiên, không dùng trạng thái trong nhà của camera để ẩn toàn bộ mưa. Tia bắn kiểm mặt đỡ và cả quỹ đạo. [Gợn hồ](../src/render/water.ts) phát sinh tại điểm rơi, giảm theo khoảng cách và ngừng khi giảm chuyển động thiên nhiên.
- [Hạt môi trường](../src/render/ambient.ts) dùng một mặt phẳng instanced, tối đa 20/36/52. Vị trí lá dựa trên cây, xét lại danh sách theo ô 4 m. Bụi theo ánh sáng, côn trùng ở vườn hoặc gần bờ, đom đóm gần bờ lúc tối. Loại vùng mái, ngoài 7 m và toàn bộ batch khi giảm chuyển động. Không đổ bóng, không vào gương. Nhóm effects nằm cạnh world cùng cao độ, chỉ prewarm cho màn hình và được truyền riêng vào disposeScene. Gương vẫn ẩn cả nhóm khi vẽ.
- Wetness của Atmosphere đi vào [đất](../src/render/terrain.ts), [vật liệu](../src/render/batch.ts) và [luống](../src/render/garden.ts). Nền dùng biên mái động, chi tiết tĩnh lấy mẫu ở tâm instance khi dựng. Luống có cờ lộ thiên riêng, giữ nguyên kênh moisture. Giọt tĩnh trên mặt ngoài kính nhà vườn co lại khi khô. Chưa mô phỏng dòng chảy hay hình học vi giọt.
- [Khởi tạo D116](evidence/09.8/stabilization/TESTS.md) tạo geometry theo bucket đang dùng. Chia sẻ material gỗ và vật liệu mờ trong từng Batch, giữ một geometry cỏ cho các vùng. Không có bản đồ mái thì lặp một giá trị exposure cho cả nhóm đồng nhất. Có bản đồ mái thì giữ một giá trị mỗi instance.

- [Đối chứng AA, màu và chi phí](evidence/09.8/README.md). Giữ NoToneMapping, antialias của context và HUD DOM. Không thêm pass hay texture.

## 09.7A · Trời, đường núi và ánh sáng phản xạ

- [Bầu trời](../src/render/sky.ts) vẽ sau vật đục với depth test, trước vật trong suốt, không ghi depth. Hai mặt phẳng mây theo hướng nhìn nhận drift tích phân từ gió. Lớp cao kéo dài, lớp thấp có nhiễu xoay và mẫu lệch về phía nguồn sáng để tạo viền. Low dùng 7 mẫu noise2 cho mây, Medium thêm một octave, High thêm hai mẫu so với Medium. Biên độ chi tiết phụ thuộc preset khi dựng scene, không đổi shader theo giờ.
- [Lighting](../src/render/lighting.ts) giữ một hướng chính liên tục cho địa hình, PCF, đĩa sáng và [lấp lánh trên hồ](../src/render/water.ts). Mặt trăng là mô phỏng thị giác, không tính lịch thiên văn. Hai hệ số hiện mặt trời và trăng không chồng nhau. Mưa dày triệt cả hai, mây cục bộ che đĩa và sao, mặt nước dùng gương thật và kìm vệt sáng theo độ sáng còn lại. Gương dùng lại mảng loại trừ và trạng thái visible, ánh sáng dùng lại hai cờ invalidation.
- [Cảnh xa](../src/render/shore.ts) dùng ba dải liền mép ở bán kính danh nghĩa 120, 146, 188 m, một mesh và một lô thông hai tầng dùng chung atlas hiện có. Độ dày khí quyển theo khoảng cách đến mắt và cao độ trên dải. Chỉ đổi màu cỏ ngoài biên ±75 m. Các lớp cùng được vẽ trong gương Low. Tài nguyên được thu hồi qua disposeScene.
- [Gỗ](../src/render/batch.ts) nhận ánh hắt của đèn và lửa theo cường độ thực, ánh trời theo độ mở cửa và cửa sổ. Giới hạn theo mặt phẳng tường và cao độ, không theo vị trí người chơi. Giảm tầm đèn treo từ 5,45 xuống 3,98 m và lửa từ 3,35 xuống 1,52 m. Bổ sung AO chân đồ vào kênh G của map nền. Đây là xấp xỉ, chưa có bản đồ bóng cho đèn điểm. Kiểm lại mái, mép cửa và góc khuất trên thiết bị thật.
- [Đối chứng](evidence/09.7A/README.md) · Giữ resolution gương, bóng, preset và pipeline. Không thêm target, pass toàn màn hình, volumetric, bloom hoặc hiệu ứng 09.8.

## 09.7 · Ánh sáng theo snapshot và bóng tiếp xúc

- [Lighting](../src/render/lighting.ts) chỉ đọc Atmosphere đã chuyển tiếp ở 08 và brightness của Fixtures. Dùng cùng trục cho đĩa sáng trên [trời](../src/render/sky.ts), hướng chiếu và vệt phản chiếu trên hồ. Tính horizon bằng cách chuyển màu FogExp2 từ linear sang sRGB. Màu ấm phụ thuộc cao độ và phía đông/tây, giảm khi nhiều mây. [Thông](../src/render/pine.ts) điều chỉnh vFogDepth ở vertex theo cao độ, vẫn giữ sương khoảng cách. Không thêm pass thể tích, bloom hay chỉnh phơi sáng toàn màn hình khi qua cửa.
- Đèn có vùng ảnh hưởng trong không gian, không bật theo vị trí camera. Không tạo hoặc xóa light khi đổi mode. [Kính đèn](../src/render/Deck.tsx) có sắc hổ phách ở rìa, dùng UV và góc nhìn. Giữ khoảng chiếu đèn hiên nhỏ hơn khoảng cách tới tường trước. Đèn treo chiếu đến bàn bếp, lò theo warmth và Reduced Motion. Vẫn cập nhật ánh sáng trong nhà khi tay cầm món. Gương để ý cả ba đèn, vẫn theo frustum và chu kỳ nền.
- [Lake](../src/render/Lake.tsx) giữ PCF và độ phân giải ba mức. Bán kính lọc 0,95 / 1,45 / 2,45 texel, normalBias 0,039 / 0,024 / 0,014 m. So khoảng cách hai vector đơn vị với trục lần làm mới cuối, ngưỡng cơ sở 0,02 Low và 0,008 Medium/High, nới dần tới gấp đôi khi ánh trực tiếp yếu. Cửa nhà, cửa sổ và hai cánh kho có sáu khoảng theo quãng đường easing, cập nhật cả hai điểm dừng. Cây trồng giữ đường invalidation riêng.
- [Đất](../src/render/terrainDetail.ts) bổ sung khoảng tối mềm ở chân tường, cột, đèn và thông. Sàn [ván](../src/render/batch.ts) lấy lại kênh G theo tọa độ thế giới của map nền. Bóng gần người chơi mờ theo độ cao khi nhảy. Không đưa chân người, vật di động hoặc LOD vào bản đồ AO tĩnh. Giữ batch động sát chân đàn. [Chi phí và giới hạn](evidence/09.7/README.md).

## 09.6A · Chi tiết gần và cập nhật ngoài tầm nhìn

[Animal batch](../src/render/animalBatch.ts) lấy một mẫu R8 theo tọa độ nghỉ trong cùng shader, dùng roughness theo đỉnh để giới hạn ảnh hưởng lên phần lông. Một map chung có mipmap, giải phóng theo vật liệu của đàn. [Cập nhật](../src/render/chickens.ts) giữ ngưỡng LOD 09.6, pose đầy đủ trong 10 m. Ngoài 10 m và sau mặt phẳng mắt hơn 3 m, giới hạn 8 Hz, cập nhật ngay khi quay lại và giữ pose cho phản chiếu. Vẫn để Three.js cull theo từng camera và bỏ vẽ từ 39 m. [Số đo](evidence/09.6A/README.md) giữ một skin/con và cùng số tam giác.

## 09.6 · Đàn

[Batch](../src/render/animalBatch.ts) giữ một skin mỗi con. Ba dải chỉ số dùng chung vị trí và skeleton. LOD xa gộp vòng và đỉnh liền kề trên tiết diện, bỏ bớt chi tiết nhỏ. LOD giữa loại lớp phụ nếu có. Material chung nhận độ nhám qua UV. Chỉ chia sẻ các thuộc tính hoặc index khớp hoàn toàn trong cùng loài, cùng vòng đời. Bóng dưới thân và mỗi bàn chân gần dùng chung một InstancedMesh, texture radial có sẵn.

[Ngưỡng](../src/render/chickens.ts) gần và xa lần lượt là 4/10 m Low, 6/15 m Medium, 8/20 m High, có vùng trễ 0,65 và 1 m. Trong 10 m cập nhật mỗi khung. Ngoài 10 m lấy mẫu khoảng 30 hoặc 15 Hz theo LOD. Giữ cắt 39 m và frustum của Three cho từng pass. Không đổi tick AI, HUD, cue hoặc điểm neo khi đổi mức. [Chi phí](evidence/09.6/README.md).

## 09.4 · Mặt hồ và gương

- [Mặt hồ](../src/render/water.ts) khi lặng ở y = 0. Hai vòng 384 hướng theo bán kính bờ, vành rộng 8 m. Thuộc tính `shore` nội suy khoảng cách có dấu đến đường nước trên mái dốc 1:1. Dùng làm xấp xỉ độ sâu và độ đục. Tọa độ khúc xạ chỉ lấy mẫu nền đất và sỏi sinh theo vị trí thế giới. Giữ đất ẩm và đá của 09.1B, không thêm lưới va chạm, bản sao màu hay depth pass.
- Dùng gió đã chuyển tiếp của Atmosphere và độ trôi tích lũy. Gợn ngắn, hạt sỏi, mưa và viền chân cọc giảm theo kích thước điểm ảnh trên mặt hồ. Ánh phản xạ theo Fresnel và hướng mặt trời. Màu phối trong không gian sRGB như bầu trời, đổi về tuyến tính trước đầu ra Three. Màu ban đêm theo trời và đèn trong gương.
- [Reflection](../src/render/graphics.ts) lưu tích ma trận chiếu và nhìn sau lần vẽ thành công. Giữ FOV, aspect, cắt cảnh xa Low, nhịp làm mới bầu trời, đèn, bóng và cờ dirty khi quay đi. Loại mặt nước, rig, đánh dấu và hiệu ứng tiền cảnh. HUD nằm ngoài WebGL. Giảm lệch mẫu ở rìa ảnh và chân trời. Low, Medium, High lấy 1, 3, 5 mẫu tương ứng trên một gương sẵn có. Low bỏ lớp gợn mịn và lớp sỏi thứ hai. Chọn khi khởi tạo, không biên dịch lại theo thời tiết.
- [Gợn mưa cập nhật ở 13.3](evidence/13.3/rain/README.md) lấy điểm rơi từ vệt mưa, dừng theo độ dốc bờ, mặt bến hoặc mặt nước. Tối đa 112 vòng Low và 264 vòng Medium/High trong một InstancedMesh. Mỗi vòng giữ tâm cố định và mờ dần, cắt ở 11 m. Nhóm hiệu ứng nằm ngoài gương.
- [Lưới sóng](../src/render/waves.ts) theo biên độ từ tốc độ và hướng gió đang hiển thị. Dưới khoảng 6 mm dùng mặt phẳng sẵn có. Lưới thưa có bước 1,28 / 0,80 / 0,56 m theo Low / Medium / High. Khi biên độ đỉnh dự kiến tăng từ khoảng 5,5 đến 8,9 cm, các hàng và cột xen kẽ tách dần cho đến khi bước lưới giảm còn một nửa. [Chi phí theo gió](evidence/13.3/review/README.md). Bốn thành phần sóng dùng cùng pha giữa CPU và GPU. Trên CPU, nội suy đúng tam giác để đặt vòng mưa và dụng cụ câu. Gương vẫn chiếu từ mực nước trung bình. [Đối chiếu ở 20 m/s](evidence/13.3/rain/wind/README.md).

- [Chi phí và giới hạn](evidence/09.4/README.md) · Chưa kết luận E08-01 hoặc thời gian GPU.

## Gió và tiếp xúc từ 09.2D

- [Uniform chung](../src/render/foliage.ts) theo vector gió đã chuyển tiếp của 08. Vệt gió lan theo hướng gió, trễ theo kích thước, có dao động nhỏ ở ngọn. Giảm rung giữ hướng, hạ biên độ gió còn 28% và tiếp xúc còn 45%. Chậu trong kính nhận 18% gió ngoài. Bóng tĩnh, cây nền trên đồi xa và đồ trang trí ghép cứng vào khớp trong nhà giữ nguyên.
- [Tiếp xúc](../src/render/breeze.ts) trong hệ tọa độ nền. So khoảng từ chân đến đỉnh đầu với chiều cao thân hoa, lá cỏ hoặc điểm ngọn thông. Lực giảm dần về 0 tại biên, hai mẫu hiện tại và trễ có cao độ riêng. Gốc cố định, không ghi vào pose, proxy hay world. Đây là xấp xỉ theo nhánh, chưa xét va chạm từng cánh.
- Cỏ thu về chân từng lá. Cánh thu về tâm từng bông, cúc về gốc, từ 62% tầm riêng so le 92–100% mốc C. Chỉ tải dải instance hoa thay đổi, gộp cả phần chờ vẽ và tính lại sphere tập đang hoạt động cộng 1 m. Thông dùng chung vị trí người chơi cho ngưỡng chuyển và lựa chọn mesh cả khi phản chiếu. Chỉ nén và tính bounds lại khi danh sách đổi. Giữ gửi đều phần đầu buffer thông gần theo D95.

## Hoa và cây trang trí ở 09.2C trước điều chỉnh D

- [Cẩm tú cầu](../src/render/flowers.ts) dùng một nhánh cho mỗi instance, thân, lá và cụm hoa giản lược cùng đổ bóng. Lớp cánh gần dùng chung seed và biến đổi với nhánh. Hoa dại và chậu nhà kính dùng một lưới cúc. Hai lớp chi tiết nhận bóng, không đổ bóng. Cả ba dùng Lambert đặc hai mặt, ghi depth, không alpha. Dùng lại vị trí, gió, độ ẩm và vệt trễ từ [breeze](../src/render/breeze.ts). Tính độ uốn từ gốc cục bộ cả ở chậu cao. Bóng vẫn tĩnh.
- Low thu cánh vào đầu hoa ở 3,8 m và cúc về gốc ở 11 m. Medium và High dùng 4,6 m và 16 m, ở bản C tăng dần độ thu từ 69% tầm. Dùng khoảng cách XZ đến người chơi cả ở gương. Mỗi 0,5 m theo tổng hai trục, lọc lại instance với đệm 0,5 m. Giữ nguyên dung lượng, chép ma trận và màu khi danh sách đổi. Sphere của toàn tập cộng 1 m, culling theo frustum còn thô. [Số đo](evidence/09.2C/README.md).

## Cỏ và tầng sát đất từ 09.2B

- [Phân bố theo vùng](../src/render/nature.ts) lấy khoảng cách tới bờ và đường, khoảng trống quanh proxy, tán thông và khu vực chăm sóc. Hạt giống riêng từng ô gieo 10 m. Low bỏ một phần ứng viên và rút ngắn tầm chi tiết. Giữ lịch gieo hoa dại cũ.
- [Lá](../src/render/grass.ts) gồm ba đoạn cong, tám lá mỗi instance, vật liệu Lambert hai mặt đặc, không alpha, nhận bóng, không thêm lượt đổ bóng. [Mặt nạ nền](../src/render/terrainDetail.ts) tối kênh G dưới rễ một lần. Trời ẩm làm lá rũ và sẫm hơn. [W01/W05](../src/render/breeze.ts) dùng cùng gió, vị trí và vệt trễ. Lá khô trên đất đứng yên.
- Ô vẽ 12 m có matrix và màu cố định, cùng geometry và material. Khoảng xa thu dần chiều cao và bề ngang từng lá, cuối cùng còn vân đất. Tính theo vị trí người chơi cả khi vẽ gương. Loại nhóm ngoài tầm theo hộp bao XZ, đệm 0,5 m cho khoảng giữa hai lần cập nhật, nới sphere 1 m cho gió và tiếp xúc. [Hồ sơ chi phí](evidence/09.2B/README.md).

## Rừng thông từ 09.2A

- [PineForest](../src/render/pine.ts) giữ ba nhóm hình và hai mức chi tiết mỗi nhóm. Chia gần ở 24 m, Low 18 m, cộng 1 m khi đi ra. Xét lại sau 0,5 m. Chồi phụ thu về nhánh mẹ từ 10 đến 2 m trước ngưỡng. Bounds bao thêm 2 m trong không gian model cho gió, nghiêng và biến thiên bề rộng. Culling theo nhóm, chưa loại từng cây.
- Giữ cố định ba nhóm thông xa. Dùng chính ba nhóm này làm bóng tĩnh theo nhịp cập nhật ánh sáng. Trên màn hình và gương, mỗi cây có một bit trong closeTrees để ẩn bản xa khi bản gần đã thay thế. Loại thêm phần chắc chắn sau camera với biên 16 m. Vẫn gửi tam giác của nhóm qua vertex shader.
- Chỉ cập nhật đoạn chứa cây đang dùng trong buffer gần. Gửi đều khi nhóm hiện để tránh khựng khi ghi lại buffer sau nhiều khung tĩnh trên Iris Xe. Giới hạn một khoảng cập nhật mỗi thuộc tính kể cả khi mesh bị culling. Không tải lại atlas khi đi lại.
- [Breeze](../src/render/breeze.ts) truyền véc-tơ gió chung kể cả khi giảm chuyển động. Thân dưới neo tại gốc. Giữ hệ tiếp xúc W01 của cây thấp và chuỗi seed cảnh quan. Mật độ, hành lang và proxy trong world giữ nguyên.

## Phân trách nhiệm từ 09.0A

- [09.0](../phases/09.0-audit.md) ghi cấu hình thật và baseline. [09.0A](../phases/09.0A-graphics.md) đưa ra ba cấu hình thử có thể khóa độc lập với input. Tách khả năng chạm, rung, reset phiên và chất lượng. Không để đổi mức dựng lại luồng gameplay, hủy lệnh, mất rung hoặc đưa người chơi về hiên. 11.0–11.3 chốt chi phí trên cảnh hoàn chỉnh, 11.4 mới hoàn thiện Auto.
- Đếm tất cả pass trong cùng frame, tách main, shadow, mirror và hậu kỳ. Đánh dấu lần vẽ màn hình đầu và thời điểm nhận input, không tính gương là màn hình. Đo CPU và GPU riêng khi có thể. Không suy thời gian GPU từ rAF hoặc số draw. [E08-01](KNOWN_ISSUES.md) còn mở.
- Gương chỉ cập nhật khi cần và có khả năng thấy mặt hồ. Dùng bounds mặt nước với biên cho sóng. Khi chắc chắn khuất, bỏ pass nhưng ghi thay đổi. Cập nhật trước khung nhìn lại, kể cả khi đổi FOV, ánh sáng, thời tiết hoặc hình học. Không bỏ pass nếu chưa chắc khuất. Khôi phục render target và visibility cả khi lỗi. Kiểm cạnh màn hình và khi kéo cá.
- Tách hình khỏi AI, input, âm và mốc tương tác khi culling. Dùng chung geometry/material có chủ sở hữu rõ. Giới hạn cache, giải phóng sau người cuối kể cả ảnh, skeleton, instance và target. Warm-up biến thể shader có chi phí lần đầu đã xác định, theo dõi cả chi phí khởi động. Tránh thêm hệ streaming, occlusion hay pass phức tạp khi chưa có nhu cầu đo được.

## Cấu hình thử 09.0A

[Chuyển động trong bể](evidence/fishing-c/motion/README.md) · Mỗi cá có một bộ số giả ngẫu nhiên riêng theo mã cá và loài. Vận tốc tiến bám theo hướng đầu. Cứ tối thiểu 125 ms, xét một lần từng cặp gần nhau để hãm tốc, chọn hướng tránh và giữ đàn. Với 20 con đang bơi, mỗi bước xử lý tối đa ba vòng tách, dừng sớm khi hết tiếp xúc. Chỉ lúc xếp thêm cá mới dùng tối đa 12 vòng. Tính hệ số làm mượt một lần cho cả đàn mỗi bước. Đuôi chậm lại khi lướt, thân cong theo tốc độ quay. Dùng cùng phép uốn khi chọn cá bằng tia. Giảm chuyển động dừng bơi và uốn thân. Không ghi trạng thái bơi vào save.

[Bể C](evidence/fishing-c/tankfix/README.md) · Tính các khung ngắm bể đang chạy vào mẫu Auto. Bỏ thời gian quản lý, ẩn tab và khung vừa tiếp tục. Dùng độ dài hiển thị ở camera ngắm để chọn lưới gọn cho cá dưới 15 cm trên Low và 11 cm trên Medium. High giữ lưới chi tiết khi ngắm. Cửa chớp phía sau che bể theo vị trí thực của tấm gỗ trượt.

Sau PR #56, [mô phỏng đàn](../src/render/aquatics/swim.ts) tính tỉ lệ khi lập lại làn bơi. Giới hạn chiều dài hiển thị 22 cm theo khoảng quay ở giữa bể. Tổng diện tích các hình chữ nhật bao cá nhìn ngang tối đa 0,11 m². Bề ngang đĩa cá đuối bằng khoảng 54% chiều dài lưới. Khi có nhiều cá qua ngưỡng chi tiết, giữ lưới mịn cho tối đa một con lớn nhất trên Low, ba con lớn nhất trên Medium. Không đổi mức High khi ngắm, giới hạn 20 cá hoặc số lượt vẽ.

Khi chọn cá, [vật liệu đàn](../src/render/aquatics/shoal.ts) làm sáng viền theo góc nhìn. [Lớp kính](../src/render/aquatics/cove.ts) dùng lại mặt phẳng của dấu chọn để tạo quầng sáng theo kích thước cá và thu về 0 khi bỏ chọn. Cả hai dùng lượt vẽ có sẵn. Hiệu ứng lên cá chạy bằng CSS trên bảng kết quả.

[Lake](../src/render/Lake.tsx) · D148. Chất lượng trong Cài đặt → Đồ họa, lưu riêng máy. Manual ưu tiên. Auto khởi đầu Low nếu deviceMemory ≤4 GiB, còn lại Medium. Theo dõi cửa sổ một giây chơi hoạt động. Hạ một mức sau 5 giây liên tiếp dưới đích, chờ 15 giây giữa thay đổi, tăng khi đủ FPS của mức tiếp theo trong 30 giây liên tiếp. Ngắt chuỗi khi dừng, mất context, ẩn tab hoặc mở mắt. URL chẩn đoán ?env=V2&quality=medium khóa mức trong Auto, không lưu. Không suy khả năng từ touch. Không thêm Ultra. [Kiểm chứng](evidence/11/README.md).

| Mức | Trần DPR | Shadow | Gương · chu kỳ tĩnh | Nền · cạnh px | LOD cây · m | Mật độ cỏ và giới hạn mưa |
|---|---:|---:|---|---:|---:|---|
| Low | 1 | 512 | 384×256 · 0,32 s | 1024 | 8 | 12.998 cụm tới 8 m, 112 vệt |
| Medium | 1,5 | 1024 | 768×512 · 0,16 s | 1024 | 10 | 19.548 cụm tới 10,5 m, 264 vệt |
| High | 2 | 2048 | 960×640 · 0,16 s | 2048 | 12 | 19.548 cụm tới 10,5 m, 264 vệt |

- Va chạm, tick, HUD, AI đàn, âm thanh và điều khiển đi chung. Phản hồi rung khi cá cắn dựa trên nguồn nhập chạm và Giảm rung. Tách reset phiên khỏi reset phần trình bày. [FarmSession](../src/farm/session.ts) lấy một seed lúc tạo để chuỗi roll câu độc lập với UUID đồ họa và âm thanh. Không thay trọng số loài, lực hoặc thời lượng trong config. Không thay số con hoặc shader nước, vật liệu tay, luống, phao và dây theo mức.
- Ô camera 1 m. Đổi sang xa khi vượt mốc +1 m, về gần khi đến mốc −1 m. Đổi LOD làm mới bóng và đánh dấu gương. Giữ batch theo loài và giai đoạn. Nới sphere lá 1 m cho gió và tiếp xúc, cây trồng 0,2 m cho nghiêng. Bóng tiếp xúc đàn lấy ma trận từng con vào một batch động. Các phần sơn ghép theo từng con, giữ từng đỉnh ở tọa độ cục bộ của khớp gốc. Không lọc bỏ khớp khỏi pose, âm hoặc anchor khi giảm draw.
- Gương dùng frustum máy chính và hộp bao toàn mặt nước 56×56 m, đệm cao ±0,2 m. Chỉ bỏ nếu ngoài frustum, không đoán che khuất theo vật thể. Đánh dấu bẩn suốt đoạn khuất. So ma trận chiếu, pose, lệnh, hình học, trạng thái sáng và thời tiết. Cập nhật trước pass chính, khôi phục target và từng cờ visible cả khi lỗi. Giữ ngưỡng pitch khi câu và chu kỳ nền. Bóng vẫn có thể vẽ trong pass chính khi gương nghỉ. Trên Low và Medium, chiếu đĩa bán kính 28 m có đệm theo chiều cao lên trục camera gương để bỏ tiền cảnh trước điểm nước gần nhất. [Bờ](../src/world/layout.ts) xa nhất không quá 26,82 m, [terrain](../src/render/terrain.ts) phủ các góc còn lại. Khi đổi biên hồ phải kiểm lại giới hạn này. Ở góc xiên còn dùng cận dưới từ khoảng cách tới đĩa và nửa FOV chéo. Khi ở trên nước dùng near gốc. Trên Low, xa tâm hồ hơn 50 m thì gương chỉ lấy trời, đồi, cây lớn, nền, đá và các khối kiến trúc. Trở về đầy đủ từ 47 m. Layer 1 dành cho cảnh xa này, giữ layer 0 trên camera chính và cả hai layer cho camera bóng. Tất cả nguồn sáng tham gia cả hai mức.
- Vite tách chunk Lake. Theo [D89](DECISIONS.md), khi có KHR_parallel_shader_compile, xếp hàng shader màn hình và gương khi có pass, vẽ các canvas gỗ, đất và nền trong lúc chờ rồi upload biển và bóng đã mở. Một SkinnedMesh đang hoạt động trong đàn bỏ kiểm frustum CPU đúng khung đầu để dùng thực chương trình và texture xương, GPU vẫn cắt theo camera. Khôi phục trước khung kế. Khi chờ cá, chuẩn bị mẫu ẩn của đúng loài một lần. Thiếu extension thì vẽ canvas trước pass đầu và để Three biên dịch khi dùng. HUD vẫn đợi sau main, không thêm chờ GPU. Không lặp chuẩn bị toàn cảnh khi thay luống hoặc LOD. Không thêm nguồn tải bất đồng bộ, decoder hay asset ngoài. Khi mất context, dừng và tải lại theo App. [Vòng đời](ASSET_MANIFEST.md) và [đo trên build](evidence/09.0A/README.md).

**Mốc 06**. [Lake](../src/render/Lake.tsx) dựng cảnh theo nhóm, một useFrame theo dõi pose, bóng tĩnh và gương riêng 768×512 hay 384×256. `pointer: coarse` chọn mức cỏ, bóng 512 thay 2048 và DPR tối đa 1 thay 1,5. Chưa có ba preset hoàn chỉnh. [sky](../src/render/sky.ts) trộn mẫu phản chiếu theo hướng nhìn, gợn và wake. Biến depth tại đây phụ thuộc góc tia, chưa phải độ sâu đáy. [garden](../src/render/garden.ts) gom theo loài, giai đoạn và LOD dựa vào ô camera 4 m. Không gắn logic thưởng vào visibility.

## Thứ tự và chi phí

| Bước | Quy tắc đích | Kiểm tra |
|---|---|---|
| Simulation → view | Giữ một vòng R3F. Sau fixed steps nội suy mắt, lấy chung snapshot, cập nhật transform, vật liệu và instance thay đổi. HUD khoảng 8 Hz hoặc có lệnh. | Ghi thời gian step, sync, render riêng. Chạy lại cùng input, đổi preset không đổi world. |
| Địa hình và phủ xanh | Dùng cùng hàm nền và bờ với gameplay, texture nhiều tỉ lệ pha theo mép đường, độ dốc và ẩm. Batch theo vật liệu và vùng có bounds đúng. LOD có dải chuyển. Gió và tiếp xúc dùng biến dạng gần, giữ gốc. | Đo culling và tam giác từng vùng. Kiểm bờ, bậc, tuyến đi, tán chéo và mép chuyển. |
| Ánh sáng và bóng | Ánh sáng môi trường, mặt trời và đèn lấy từ cùng snapshot 08. Cập nhật bóng theo thay đổi hình học hoặc góc sáng đủ lớn. Tách bóng tiếp xúc gần. Thử AO, sương thể tích sau khi đo, có fallback nhẹ. | So bóng động dưới mái, đêm, góc sát chân. Không render lại shadow chỉ do độ ẩm. |
| Phản chiếu | Giữ gương phẳng, loại nước, tay và overlay khỏi pass. Cập nhật theo camera gồm FOV/aspect, thay đổi nguồn sáng, geometry và thời tiết. Thử ngưỡng sai số chiếu trên màn hình, cache khi hồ khuất. | Đếm lượt vẽ thật khi đứng, thở, quay và kéo cá. Kiểm ảnh cũ, viền gương, giữ trạng thái render target sau lỗi. |
| Nước, kính | Fresnel theo góc, độ sâu từ khoảng cách bờ hoặc đáy, khúc xạ giới hạn và mặt phản sáng. Low thử màu độ sâu và phản chiếu giảm cỡ. Kiểm thứ tự alpha, giảm chồng lớp. | Phải còn thấy dây, phao, sóng và phần khô trong kính. Không đổi phép kiểm cast theo shader. |
| VFX và trình bày | Pool giọt mưa, bắn nước, bụi, lá và côn trùng phù hợp. Loại phần dưới mái trước vẽ. Thử AA, tone mapping, grading riêng từng bước. Quản lý sRGB đầu vào màu, dữ liệu tuyến tính, một lần chuyển ở đầu ra. | So bật/tắt, kiểm shader tùy biến đang chuyển màu thủ công. Không double gamma, không blur HUD hay lạm dụng bloom. |
| UI và vòng đời | DOM overlay độc lập, pause dùng demand. Cache theo tài nguyên và mức, hủy tải lỗi thời. Chủ sở hữu dispose geometry, material, texture, instance và render target sau người dùng cuối. | Lặp load/reset, chuyển preset và context loss. Kiểm đếm sau hồi phục, fallback giải thích được. |

**Cách chọn**. Đo từng pass kể cả mirror, shadow và hậu kỳ, tổng draw, tam giác, thời gian CPU/GPU, tải ảnh và bộ nhớ theo [ngân sách](PERFORMANCE_BUDGET.md). Chỉ thêm pass nếu có cặp ảnh chứng minh lợi ích và còn dư trên thiết bị đích. Kiểm thử frustum trước occlusion phức tạp. Với asset nhập, thử GLB, mesh và texture nén có fallback tương thích, lazy theo khoảng cách với giới hạn cache. Tính cả decoder và thời gian warm shader. Không thêm dependency chỉ vì có kỹ thuật trong danh sách.

## PF-04 · Tự động sau D149

[Adaptive](../src/render/adaptive.ts) vẫn xét từng giây chơi hoạt động, 5 giây liên tục dưới đích để hạ, ít nhất 15 giây giữa hai lần đổi và 30 giây liên tục đạt đích mức trên trước khi nâng. Mỗi lần nâng tự động là một lần thử. Nếu mức mới duy trì được đích của chính nó 30 giây liên tiếp, xóa lịch sử thất bại của mức đó.

Khi phải quay xuống trước khi đạt điều kiện này, Auto ghi nhớ riêng Medium và High. Lần thử lại chờ 180 giây chơi hoạt động, tăng gấp đôi sau mỗi thất bại tới 900 giây. Chỉ thử sớm khi liên tục đủ 30 giây ở FPS cao hơn ít nhất 20% so với mốc lần nâng trước, đồng thời vẫn đạt đích mức trên. Mốc dựa trên FPS trung bình trong chuỗi đủ điều kiện, khi thử sớm lấy ít nhất ngưỡng đã vượt. Nhờ vậy một bước tăng 60 lên 72 không thể mở nhiều lần thử sớm liên tiếp. Khi hết thời gian chờ vẫn cần chuỗi 30 giây đạt đích. Cách này cho phép phục hồi cả trên màn hình khóa 60 Hz.

Đây là thông số điều khiển thử nghiệm theo [mô phỏng](evidence/11/hotfix/auto.json). Chúng không chặn hạ mức, không đổi DPR, preset, input hoặc đồng hồ game. Dừng hoặc dựng lại cảnh ngắt chuỗi liên tiếp, giữ lịch sử và không tính thời gian nghỉ. Bộ nhớ chỉ thuộc phiên Auto. Chọn tay hoặc khóa mức bằng URL dừng bộ điều chỉnh, quay lại Auto bình thường tạo bộ mới. Khi đổi cấu hình, tay bỏ bản sao vật dụng trước khi giải phóng cảnh cũ, dựng lại theo vật đang cầm, giữ trạng thái đặt đồ.
