# Technical Design · Development Kit 1.1

<a id="cabin"></a>

## Lakeside Cozy Cabin · Mặt bằng sau 09.8A

[Sơ đồ, bảng neo và tọa độ kiểm](evidence/09.8A/refinement/LAYOUT.md) là hợp đồng A → B → C tại [D120](DECISIONS.md#d120). Các phần kế hoạch mở phiên bên dưới vẫn theo D118. Giữ một scene liên tục, một FarmSession. Độ dài theo mét. Y tương đối so với sàn, world cộng 0.48.

| Vùng | Tọa độ và nguồn |
|---|---|
| Vỏ nhà | [Layout](../src/world/layout.ts) X −5…5, Z 2…10, cao 3.60. Đỉnh Y 6.20. Hiên (0, 0), hồ −Z, bên phải phòng +X thành bên trái khi nhìn từ bến. [Khung](../src/render/shell.ts) và [mái](../src/world/shelter.ts) chung độ dốc. |
| Cửa và kính | [Cabin](../src/world/cabin.ts) chia ô cố định X −3.58…0.82 và cửa X 1.18…3.18. [Panel](../src/world/fixtures.ts) bản lề (3.10, 2.15), công tắc (1, 2.18). Cửa sổ trượt H02 vẫn ở sau nhà. Proxy kính không có nhãn, chặn ray và người. |
| Đồ đạc | Bếp (−4.36, 5.36), lò (4.36, 4.04). [Nội thất](../src/render/interior.ts) dùng cùng body với cụm tương tác. [Decor](../src/world/decor.ts) giữ 2 ô hai bên bể C và 7 ô kệ sau từ D172. Bốn neo khay hoa độc lập. Ba ghế ăn dùng từng body riêng, giữ ID giữa `spindle`. |
| Góc ngủ | Tâm đệm (2.62, 8.64), 1.68 × 2.18. [Hình](../src/render/bedroom.ts) tách chăn. `bedside` định nghĩa gối, mép chăn, mắt nằm/ngồi, chân và hai điểm đứng. H06 kiểm chỗ trống ngay trước khi dậy. Không tự gọi luồng này khi tải. |
| Ánh và âm | [Batch](../src/render/batch.ts) nhận tọa độ kính, cửa, lò và hướng nắng. [Âm](../src/audio/soundscape.ts) theo độ mở và khoảng cách đến ngưỡng mới. Không đổi quy tắc thời tiết, vùng che hoặc tốc độ mô phỏng. |

[Ngoại thất D121](evidence/09.8B/README.md) giữ bảng trên. [Ground](../src/world/ground.ts) chia sẻ landing, treads và flags với hiên và shader nền. Từ Z −2,92 lên hai bậc 0,075 m rồi dốc về cao độ cũ tại Z −1,06. Đèn treo dùng envelope H04. H08 cấp độ ấm khi bật cho [ambient](../src/render/ambient.ts), hạt từ chimney.outlet theo windX/Z và dừng khi tắt lò.

### Mở phiên và phân quyền nhập

1. [main](../src/main.tsx) cấp một [PlayRequest](../src/ui/play.ts) ngoài React. Cùng đối tượng giữ session, promise load, bộ điều phối [Wake](../src/world/wake.ts) và pose hiện tại qua gắn lại. [10.2](../phases/10.2-shell.md) sau này cấp yêu cầu khi Tiếp tục hợp lệ hoặc tạo mới đã ghi xong. Không lưu mốc vào world.
2. [App](../src/ui/App.tsx) tải Lake song song với mở writer, đợi dữ liệu trước View. [Lake](../src/render/Lake.tsx) đọc môi trường, vẽ góc gối dưới lớp tối hoặc góc đứng nếu OFF hay giảm chuyển động. Chỉ nhận pass chính thành công sau rAF. OFF phải có quyền ghi và xác nhận lại cùng điểm đứng sau pass. Nếu vị trí thay đổi, không mở HUD từ khung đã cũ. Ưu tiên mất context, khóa, lỗi, thay thế và quyết định cá. Trong lúc ghi có thể pending tạm rỗng, vẫn chặn bằng savingCatch. [Saves](../src/ui/Saves.tsx) chỉ tải lại sau khi thay thế thành công. Xem [các nhánh phục hồi](evidence/09.8C/README.md).
3. Khi trình diễn chỉ tiến thời gian hình và âm. Không chạy loop.advance hay session.step đến sau chuyển giao. Blur, ẩn trang và pause đóng băng. Khi quay lại bỏ delta đầu. Với pageshow.persisted, chờ flush và kiểm lại quyền, revision, không reload. Thiếu quyền thì chờ, xung đột thì báo lỗi.
4. H17 tự điều khiển mắt, bỏ qua EyeMotion và Fixtures.view. Khi đứng kiểm lại lối đi, đặt hai mẫu pose, xóa vận tốc, reset tay và input rồi lắp HUD và binding bằng cùng commit đồng bộ. Ref trong App phân biệt Skip hợp lệ ngay sau khi gắn nút với Canvas còn giữ props chờ. [Trace D126](evidence/09.8C/refinement/timeline.md) tách lúc gắn DOM và rAF sau đó. Space được giữ đến keyup. Nút chạm dùng click lúc nhả. H06 dùng Fixtures.view, [P07](../src/core/preview.ts) dùng homePose và chỉ chạy khi số yêu cầu reset thay đổi.
5. [Vòng đời P13](evidence/10.1A/README.md) nằm trong [PointerLook](../src/input/pointerLock.ts), tồn tại cùng vùng chơi qua các lần tạm dừng. Chỉ adapter đang gắn mới nhận delta. `pointermove` dùng movement khi khóa hoặc khoảng kéo khi capture. Giải phóng chuột xóa lệnh chờ, ngắt giữ trước tick, giữ bố trí đang chỉnh cho HUD. [10.1A](../phases/10.1A-mouse-look.md) quản lý Pointer Lock tại [adapter trình duyệt](../src/input/browser.ts) cùng trạng thái UI. `Input.setLocked` hiện phục vụ câu, không dùng thay khóa con trỏ. Chỉ một nguồn delta qua [Input](../src/input/input.ts) tới preview và tick. Các tùy chọn hoạt cảnh và kiểu nhìn nếu lưu dùng [settings](../src/persistence/settings.ts) có kiểm kiểu, mặc định tương thích, revision và fallback khi storage lỗi. Không lưu pose, bước clip hoặc quyền API trong world v6. Giữ migration và fixture cũ. [Sau review](evidence/10.1A/final/input.md), request còn chờ lúc dispose tách callback khỏi scene. Hai listener tạm dọn sau tối đa 60 s, Promise vẫn có thể kết thúc muộn. Chỉ phím phát lệnh mới loại click đang chờ.

## 08D · Không gian âm thanh

[FarmAudio](../src/audio/farm.ts) giữ một context, chỉ nối đầu ra sau thao tác. [Mixer](../src/audio/mixer.ts) có hai nhóm qua master. Môi trường gồm gió, tán cây, nước, mưa, mái, lửa và tiếng tự nhiên. Hiệu ứng gồm bước theo vật liệu, tiếp xúc, đàn, bếp và câu. Dừng context khi tạm dừng hoặc mất focus, giải phóng khi unmount. Trong Tạm dừng → Âm lượng, ba mức nguyên 0–100 và nút Âm dùng trường `audio` tùy chọn của settings v1. Mặc định 80/75/70, không nhạc. Không ghi đè revision cũ. Nếu lưu thất bại vẫn cho chỉnh âm trong phiên.

[Soundscape](../src/audio/soundscape.ts) lấy vị trí và yaw vật lý, mưa/gió/ánh sáng nội suy, mái cao nhất đã mở, cover, cửa, draft và crackle. Khoảng cách tới bờ và ao quyết định mức nước. Hai lớp nước lệch nhau qua hướng bờ. Bảy nguồn nền dùng chung dữ liệu noise, lệch điểm bắt đầu, lọc và trôi tốc độ độc lập. Cập nhật đích tối đa 12,5 Hz, chuyển mức bằng AudioParam. Lập lịch sự kiện thưa trên currentTime, không phát bù. Giữ trần bốn bước/ngọn cỏ, giãn cách bước đàn, tiếng gọi và guồng. [Tiếp xúc](../src/render/contact.ts) chuyển tọa độ của từng mốc cho bộ phát. Không ghi audio vào world v6, không tăng tick hay thêm WebGL pass. [Minh chứng và giới hạn](evidence/08D/README.md).

## 08C · Trình diễn môi trường

[Lake](../src/render/Lake.tsx) lấy mẫu đầu để đặt cảnh rồi chuyển cùng snapshot của mỗi tick cho [Surroundings](../src/world/surroundings.ts) và FarmSession. [Ánh sáng](../src/render/lighting.ts) điều khiển HemisphereLight, DirectionalLight, FogExp2 và uniform dùng chung của [trời và hồ](../src/render/sky.ts). Bóng cập nhật theo góc nguồn sáng và bước cửa nhà, kho, cửa sổ, giữ cập nhật luống cũ. Gương đứng yên làm mới sau 160 ms, 320 ms khi pointer coarse. Giữ render target, không thêm pass hậu kỳ. Thêm một đèn trần không tạo shadow map.

[Traces](../src/render/traces.ts) dùng lại buffer 112/264 vệt, dịch theo tích phân gió, nới biên proxy theo độ nghiêng mỗi đoạn và cắt trước vẽ. [Nền](../src/render/terrain.ts) chia sẻ độ ướt cho gỗ và kính, giữ mặt nạ mái theo unlock. [Quy tắc](TIME_WEATHER.md) · [Đo và giới hạn](evidence/08C/README.md).

## 08B · Nguồn môi trường

[App](../src/ui/App.tsx) sở hữu một [WeatherService](../src/core/weather.ts) cho HUD, [panel](../src/ui/Weather.tsx) và Lake. Dịch vụ quản lý yêu cầu, trạng thái mạng, quyền Local và bộ hẹn giờ riêng. Mỗi giây kiểm thời hạn và phút vùng, chỉ xuất snapshot mới khi có thay đổi. Dọn listener và hủy request khi tháo. [Adapter](../src/core/meteo.ts) chỉ trả các trường đã kiểm. Cache Đà Lạt độc lập với IndexedDB v1, world v6 và settings. Lake chỉ đọc snapshot trong tick, giữ đường truyền 08A. [Hợp đồng và giới hạn](TIME_WEATHER.md) · [Kiểm chứng](evidence/08B/README.md).

## 08A · Hai đồng hồ ở mốc mock

- [Lake](../src/render/Lake.tsx) giữ một [EnvironmentClock](../src/core/environment.ts) cho View, đọc một lần trong mỗi bước [FixedLoop](../src/core/loop.ts). Không cấp delta môi trường cho loop. Chặn thêm khung ẩn bên cạnh pause và bỏ khung đầu khi trở lại. Vẫn chỉ [advance](../src/farm/farm.ts) ở xung 1 Hz mới tăng activeSeconds và farmClock theo luật cũ.
- [FarmSession.step](../src/farm/session.ts) nhận snapshot hoặc Weather cũ. AI dùng night/rain. Cây nhận weather ở xung farm. Water dùng cho angle được giữ từ đầu tick, kể cả khi chọn mẫu khác trước khi [Interaction](../src/world/interaction.ts) xử lý lệnh. Vẫn hỗ trợ đối số Water tường minh. Chốt loài và thời gian chờ tại điểm rơi, chốt mẫu và lực tại Bite theo [FISHING](FISHING.md). Giữ nguyên FSM, schema, hàng ghi và giao dịch.
- [Surroundings](../src/world/surroundings.ts) chỉ đọc cờ mưa. Không phát sinh thêm bộ hạt, nguồn âm, timer hay listener. [Quy ước mock](TIME_WEATHER.md) và [kiểm chứng](evidence/08A/README.md). 08B thay nguồn mặc định. Ánh sáng và mixer ở 08C–D.

<a id="world-v8"></a>

## Phase 14 · World v8 và món ăn

[Decoder](../src/persistence/world.ts) cố định danh sách hàng v6 và v7 độc lập với [12 công thức](LIFE_ECONOMY.md). Khi đọc v7, giải mã cá, kiểm danh sách món đã biết và đủ khóa cũ ở từng ngăn, rồi thêm tám mã món mới với số lượng 0. Giữ nguyên album, cá thể, tiến độ và revision. Cả hai món cá dùng cùng giao dịch xác nhận một cá thể và tăng `consumed` đúng một lần. Giữ bản xuất cũ để quay về bản game chỉ đọc đến v7.

[Phiên](../src/farm/session.ts) giữ ghế ăn trong bộ nhớ đến khi hoàn tất hoặc hủy. [Tương tác](../src/world/interaction.ts) kiểm ghế thay cho đích bếp khi ngồi ăn. [Cảnh bếp](../src/render/kitchen.ts) dùng cùng rig tay khi nấu và dùng bữa, gộp chi tiết từng món mới thành một mesh, đặt món bên cạnh khay trà và giữ nguyên vị trí ra ghế.

<a id="world-v7"></a>

## D172 · World v7 và bể C

- [Decoder](../src/persistence/world.ts) nối thêm bước v6 → v7. Kiểm đủ hai ngăn và bố cục cũ trước khi bổ sung 26 mã loài và hai danh sách rỗng. Giữ mã album, dữ liệu mèo, tiền, sổ, cá đang chờ và số lượng theo loài. Danh mục 12 món trang trí vẫn thuộc người chơi. Bỏ vị trí `snap-02` đến `snap-04`, giữ mã và tọa độ chín ô còn lại. Bản v6 gốc chỉ được xoay vào previous khi ghi thành công.
- [Dữ liệu cá](../src/persistence/fish.ts) dùng `catchUid`, `sizeTenthCm`, `weightHundredthGram` và `protected` trong IndexedDB và JSON, kể cả kết quả chờ và các bản ghi kỷ lục. Chỉ tính lại giá phiên bản 1 để kiểm dữ liệu. [Kiểm tồn](../src/fishing/specimens.ts) đối chiếu số dư, UID, trạng thái, kỷ lục, 20 lượt gần đây và tổng sức chứa bể (300 điểm, 20 con). Tăng trần nhập tệp từ 512 KiB lên 4 MiB cho 72 × 99 cá, 20 cá trong bể và sổ kỷ lục. Giữ IndexedDB v1 và cài đặt hiện có.
- [Bể](../src/render/aquatics/aquarium.ts) dùng neo cục bộ (4,59 m, 0,015 m, 6,65 m), xoay quanh Y một góc −π/2, kính hướng −X. Tách tủ giữa và hai kệ đầu. Khoảng trống tới sofa là 84,5 cm. Camera chỉ đổi góc quan sát, giữ vị trí người chơi. Cá, tủ và kính không tham gia lượt phản chiếu của hồ. Khung quản lý dùng chế độ vẽ theo yêu cầu.

## 07B · World v6 và các bước di trú

- [Decoder](../src/persistence/world.ts) chạy từng bước trong bộ nhớ cho cả IndexedDB và JSON. V1 nhận đàn gà và khóa trứng, v2 nhận sổ cá rỗng, khóa cá và pending rỗng, v3 nhận kho và 100 xu, v4 nhận nhóm máng, unlocks, ô 13–24 và khóa hàng v5. Bước v5 → v6 đối chiếu đủ khóa của **cả hai** ngăn theo danh sách cố định, không lấy danh mục hiện hành làm định nghĩa v5. Từ chối dữ liệu trộn phiên bản, kể cả khóa món bằng 0 hoặc consumed trong v5. Bổ sung giá trị mặc định bằng bản sao. Kiểm toàn bộ kết quả, khóa lồng nhau, giới hạn và số dư trước khi trả về.
- Mở hoặc xem trước không tự ghi. Giữ revision, savedAt và farmClock khi decode. Lần commit thành công kế tiếp tăng revision và xoay nguyên bản current vào previous, kể cả khi current là v5. Reset, nhập và khôi phục có xác nhận còn giữ current hợp lệ ở beforeReplace. Khi mất current, chặn ghi mới nếu còn một trong hai bản dự phòng. Khi phục hồi, xét cả revision của beforeReplace để không cấp lại số cũ. Nếu previous không đọc được, giữ checkpoint tốt. Lỗi ghi trong transaction hủy cả thay đổi bản sao và current.
- [Sổ cá](../src/fishing/journal.ts) bắt buộc consumed nguyên an toàn không âm ở mỗi entry v6, mặc định 0 khi di trú hoặc gặp loài mới. sold vắng được tính bằng 0. Giữ nguyên count, kept, kỷ lục cm/kg, pending và thứ tự catch ID. [validFarm](../src/farm/farm.ts) kiểm từng loài theo [LIFE_ECONOMY](LIFE_ECONOMY.md). debitFish chỉ tạo bản sao sổ, không ghi và không tự rút kho. 07C khóa pending, kiểm lại nguồn, chỗ trống sau trừ, thay đổi sổ, nguyên liệu, món và unlock trong cùng một snapshot qua FarmSession. Không persist thao tác đang nấu.
- [Homestead](../src/farm/homestead.ts) lưu homestead.crops và homestead.recipes dạng danh sách ID duy nhất, ban đầu rỗng. Không suy ngược từ hàng đang có, số vụ hay tiến độ. Đọc cá và đàn từ journal và herd. Bốn ID salad, friedEgg, grilledFish, vegetableSoup dùng chung cho công thức và thành phẩm. [Catalog](../src/inventory/items.ts) dùng lại trần stack và giới hạn túi/kho, mặc định 0. Từ 07C có thể bán món tại quầy. [D82](DECISIONS.md) dùng prepare cho preview và tạo lô. Chỉ FarmSession giữ serving trong bộ nhớ. Interaction kiểm ngắt và đích trước mỗi tick, kể cả tick cuối. commitExchange dùng chung khóa giao dịch với quầy và kho. Khi lỗi, phiên khôi phục snapshot trước lô, dừng ghi và báo lỗi.
- homestead.decorations chỉ nhận các bản ghi {id, slot, rotation}, mặc định []. Danh mục cố định 12 ID, slot snap-01…snap-12, góc 0/90/180/270 độ. Không lặp vật hoặc slot. [07D](../src/world/decor.ts) dùng 5 ô trên kệ trước và 7 ô trên kệ bên. Hộp bao ngang 0,40 m nằm trọn trên mặt kệ cao 0,94 m. Dùng chung kiểm hướng ngắm, khoảng cách, che khuất, chỗ trống, người đứng và biên kệ khi xem và đặt. Vật nằm trong footprint kệ nên chỉ thêm đích ngắm, không thêm collider trên sàn. Không ghi tọa độ tùy ý, nháp Creative hay trạng thái Fixtures của 07A. [Minh chứng](evidence/07B/README.md).

## 07A · Sinh hoạt trong phiên

- [Fixtures](../src/world/fixtures.ts) dùng các Panel PB-03 cùng proxy cho bước đi, tầm nhìn và kiểm quét cánh. Mỗi cánh kho có trục riêng. Góc nghỉ của fireside hướng về hearth. Hủy hoặc pause giải phóng hoạt động đang giữ. [D174](DECISIONS.md#d174) dùng chung `inCabin` cho HUD và mô phỏng. Input bỏ phím công cụ trong nhà, Interaction kiểm lại lệnh chờ sau khi di chuyển và giữ ô dụng cụ đến khi ra hiên. Mở cửa sổ làm giảm phần gió bị mái chặn gần cửa. Không đổi lượng mưa trong farm.
- Đèn dùng `fixtures.lights` theo ID room-light, nightstand, porch-light, dock-light và trail-light. Không có khóa nghĩa là Auto. `fixtures.lit(id, automatic)` chỉ nhận giá trị môi trường khi Auto, mặc định sáng đến 08. Công tắc và đèn hiên dùng chung một khóa. [Lò](../src/render/hearth.ts) có một nguồn sáng không đổ bóng, cường độ theo warmth. Crackle dùng cùng nguồn noise PB-06 qua gain riêng, giảm theo khoảng cách trong phòng, về 0 ngoài phòng. Mái vẫn dùng Shelter.
- [Bàn trà](../src/render/tea.ts) ở hiên và trong nhà có điểm tựa trên mặt bàn, neo tay theo quai ấm, thìa và tách. Hành động kéo dài 4,93 giây active. Dùng Contacts.local và ngắt đường âm khi hủy. TargetPicker xác nhận lại bàn trong lúc chọn và pha. Không tạo giao dịch, buff hay migration. [Giới hạn và bằng chứng](evidence/07A/README.md).

## PB-06 · Bước chân, thực vật và vùng mái

- [Surroundings.tick](../src/world/surroundings.ts) nhận pose sau move và unlocks, dùng cùng vòng 60 Hz. Đọc step PA-01 và landing một lần mỗi tick. [Ground](../src/world/ground.ts) dùng cùng kích thước ao, đá lát và lối gỗ với cảnh. Dấu chân chỉ sinh trên đường ẩm. Dùng `?pb06=rain` để thử mưa liên tục, `?pb06=shower` để tạnh sau 12 giây active hoặc `?pb06=calm` để lặng gió. Mặc định có gió nhẹ và một dải đường ẩm trước bến. Không gọi mạng, không ghi save, FarmSession vẫn nhận normal.
- [Shelter](../src/world/shelter.ts) trả cao độ mái theo land.level, lấy mặt cao nhất tại chỗ giao. Dùng cho điểm dừng mưa, âm và vật liệu nền. Tính cả mái kính khi cửa khóa và chỉ tính mái chuồng đã hiện. Giữ bóng tĩnh. Khi tích hợp 07 kiểm lại công trình, 08 thay nguồn mẫu bằng snapshot và 09 kiểm độ che, ánh sáng, chất liệu, gió và LOD.
- [Breeze](../src/render/breeze.ts) uốn cỏ, bụi, hoa và phần trên tán thông trên batch cũ, dùng vị trí hiện tại và vị trí trễ. Không thêm collider. Lưới thưa cho tiếng xào xạc, cách nhau ít nhất 0,66 s. [Traces](../src/render/traces.ts) tái dùng một batch dấu và vòng, một batch giọt ao và một bộ đoạn mưa, bỏ qua lượt gương. Con trỏ thô / thường có 8/16 dấu trong 5,2 s, 2/4 vòng trong 0,85 s, tối đa 5/9 giọt mỗi vòng và 112/264 đoạn mưa. Phao dùng lại 24 giọt, còn 8 khi Giảm rung. Giữ nguyên FSM và giới hạn bờ.
- Mốc PB-06 trước thay đổi nền 08D. [Footsteps](../src/audio/footsteps.ts) tổng hợp 7 buffer mono một lần sau mở âm, giới hạn 4 giọng ngắn, 1 khi chờ mở. Chung một nguồn noise lặp qua hai bộ lọc cho gió và mưa, chuyển dần theo độ che. Mute hạ gain, tạm dừng theo context của FarmAudio, bỏ context khi teardown. [Đối chiếu W01–07](evidence/06B/PB-06/README.md).

## PB-05B · Cần và cá

- [RodMotion](../src/render/fishingRig.ts) là dữ liệu trình diễn trong HandMotion, lấy pha, elapsed, cast, distance, tension, force, surge, side và winding từ [Fishing](../src/fishing/fishing.ts). [Hands](../src/render/hands.ts) đặt tay phải, cập nhật [cần và phao](../src/render/tackle.ts), đổi ma trận núm về tay trái, rồi mới giải khuỷu và cổ tay. Không thêm ray, input, FSM, collider hoặc tick khác. Một đường 37 điểm nối vòng máy, bốn khoen và 32 đoạn tự do. Dùng lại 24 giọt, hai uniform sóng và cung ném.
- [LandingRig](../src/render/landingRig.ts) tạo lưới khi cần, tối đa một lưới mỗi loài trong mỗi rig. Giỏ chỉ dùng chung hình học và vật liệu giỏ PA-04. [Lake](../src/render/Lake.tsx) yêu cầu vẽ thêm tối đa 1,2 giây trình diễn khi Caught, giữ nguyên thời gian active, pose, journal và hàng ghi. Khi lựa chọn đang ghi, `pendingCatch` trong farm tạm có thể đã rỗng. Rig chờ pha Idle, phiên ready, hết savingCatch và hết pending rồi so số kept với mốc lúc nâng. Lỗi ghi vẫn đỡ cá. Chỉ phát âm cất hoặc chạm nước khi động tác tương ứng tới đích. Không ghi pose, giữ world v5.
- 07 dùng cá đã giữ theo kho hiện hành. 08 giữ nguyên mốc chốt loài và lực khi truyền thời tiết. 09.4 cần kiểm lại neo, silhouette và vật liệu khi thay model. 10.3 giữ đường thoát túi đầy và sổ lúc Bite. Xem [kiểm chứng và giới hạn](evidence/06B/PB-05B/README.md).

## PB-05A · Chăm vật nuôi

- [Interaction](../src/world/interaction.ts) tái dùng đích, slot và lứa đang giữ. [Agent](../src/animals/ai.ts) ngừng đi khi vuốt hoặc thu, giữ vị trí khi xoay. [FarmSession.caring](../src/farm/session.ts) tham chiếu intent PB-02 cùng loại cử chỉ, loài, mức trước lệnh và thời lượng. Giữ một cử chỉ gần nhất, xóa khi ngắt trình diễn, lỗi ghi hoặc hết hạn. Không đổi API đầu vào, tick, kho, hàng ghi hoặc world v5.
- [Flock](../src/render/chickens.ts) lấy điểm tay từ khung trước để điều khiển hướng nhìn, tính khớp và chuyển đầu, thân hay chổi cho [tay](../src/render/careRig.ts) ở khung hiện tại. [Response](../src/render/response.ts) không phát sinh lệnh chăm hoặc cấp suất ăn. [Âm](../src/render/contact.ts) theo mốc và số nhịp đã phát. Không thêm query chọn đích hoặc proxy AI. Vật dụng chăm đàn được tạo một lần cho mỗi rig. [BatchJoint](../src/render/batch.ts) giữ chổi trong nhóm log và box của cảnh. Chỉ cập nhật ma trận các phần của chổi đang di chuyển và khi trả về chỗ cũ.
- Khi tích hợp 07 giữ hồi quy cổng và lối đi. 08 nối mưa và đêm vào đầu vào AI cũ. 09.6 cần đo lại điểm đầu, sườn, mỏ và chân theo model mới. [Kết quả và giới hạn](evidence/06B/PB-05A/README.md).

## PB-04 · Làm vườn

- [Input](../src/input/browser.ts) phân biệt nhấp, xoay và giữ rê. [Interaction](../src/world/interaction.ts) lưu loại lệnh, slot, vật tư, tập ID đã áp dụng và tổng sản lượng của lượt giữ. Mỗi bước dùng đích hiện tại đã kiểm tầm và vật cản. Gieo, tưới, hái đều gọi lại `FarmSession.perform`. Chỉ khi domain chấp nhận mới tính vào lượt. Nhả, mất capture, đổi slot, hết vật tư hoặc từ chối vì không chứa trọn lứa thì dừng theo [D73](DECISIONS.md). Tổng trên HUD dùng cùng điều kiện xác nhận túi như PB-02.
- `Effect.before` tham chiếu ô bất biến trước lệnh, `Effect.intent` xác định đúng lượt khi đã ghi. [Garden](../src/render/garden.ts) giữ mặt luống tới mốc chạm. [Rig](../src/render/gardenRig.ts) nhận ma trận cây, trả về điểm thả và điểm cầm, không thay đổi trạng thái nông trại. [Giỏ](../src/render/harvestBasket.ts) đặt lứa đã xác nhận vào các chỗ có sẵn. Lúc nhiều lệnh chung frame, tay ưu tiên lệnh cuối, giỏ vẫn đọc nhóm đã lưu. Tiếng lá và rung theo mốc tách, độc lập với độ trễ ghi.
- Không thêm truy vấn tia trong vòng tick, proxy vật nuôi, hàng ghi hay bản lưu. Tái dùng 7 × 100 mẫu nước, 288 giọt van và 28 hạt. Rung lá chỉ cập nhật ma trận instance của các luống bị tưới. 08 nối môi trường theo luật cũ. 09.5 đối chiếu điểm hái theo hình học cây khi thay mesh. 10.3 kiểm chiều cao bảng hạt và kích thước chữ khi thay HUD.

## PB-03 · Cánh trượt, bản lề và điểm tựa

- [FarmSession](../src/farm/session.ts) sở hữu [Fixtures](../src/world/fixtures.ts). `obstacles` chọn một trong hai danh sách tạo sẵn theo quyền mở kính. `targets(out)` dùng lại các Body của đàn và thêm cùng các vật cản. Navigation và ngắm đổi trục theo `yaw`, xét chân hộp `base` cho tia và viền. Quét trước khi cho chạy rồi kiểm lại đoạn sắp đi mỗi tick. Đàn dùng vùng hợp lệ cũ và kiểm cánh cổng hiện tại khi lái.
- A01 vẫn qua `care → tend`, lưu đích trượt ngay trong tick chấp nhận. Khi tải chỉ đọc điểm cuối đã ghi. Trình diễn dùng X hiện tại của cổng kể cả đang mở. F11 dùng trạng thái mở khóa nhà kính. Không có quyền mua qua tương tác cửa.
- H01–04 dùng hình học và chốt cục bộ. Auto dùng mức sáng mặc định hiện hành đến khi nối 08. H05–06 giữ vị trí đứng, hạ mắt và giới hạn nhìn khi nghỉ. Trước khi rời kiểm lại nền, thử các phía rồi mới dùng hiên dự phòng. Trong PB-03, H12–14 chỉ áp dụng cho khay hoa, giữ chỗ gốc, kiểm góc, khe cửa, tầm, người đứng và LOS tới ô snap trước khi đặt. Hủy hoặc mất focus bỏ preview.
- [Âm tiếp xúc](../src/world/contact.ts) cục bộ dùng cùng bộ đệm hữu hạn nhưng không vào snapshot. Không đổi schema, không nhân clock, không tạo hàng ghi thứ hai. 07 nối nội dung, quy tắc và migration nhà, 08 nối môi trường, 09 rà pivot và hình phát hành. [Bằng chứng](evidence/06B/PB-03/README.md).

## PB-02 · Lệnh, phản hồi và lưu

- [Input](../src/input/input.ts) đánh số cạnh nhấn tương tác theo vòng đời bộ điều khiển. [Interaction](../src/world/interaction.ts) loại cạnh cũ trước dispatch, dùng đích PB-01 và slot logic ở tick nhận. [Contacts](../src/world/contact.ts) cấp ID riêng theo phiên cho thao tác luống, van và đàn. Lệnh giữ lưu đích, slot, chỉ số con và sản lượng. Mỗi tick kiểm lại tầm, đường nhìn, trạng thái, quyền ghi, khả năng thu và lứa. Domain kiểm sức chứa và thực hiện thay đổi nguyên tử.
- [FarmSession](../src/farm/session.ts) chỉ nhận intent chưa tiêu thụ của chính phiên đó. Từ started có thể cancelled, denied hoặc applied. Sau applied, từng lần ghi lấy riêng nhóm phản hồi ngay trước `repository.commit`. Chỉ snapshot đó được gắn revision và chuyển saved. Khi lỗi chuyển failed cho cả nhóm đang ghi và nhóm đợi, dừng ghi, giữ đường xuất bộ nhớ. Không lưu intent, tay, giỏ tạm hay hiệu ứng. Giữ rollback của exchange và decide, catch ID và khóa preview của giao dịch.
- [Bộ phát](../src/render/contact.ts) đọc mốc theo thời gian active. Phản hồi có ID, loại, ô hoặc vật, tọa độ X/Z khi áp dụng, vật liệu, thời điểm và trạng thái. Mỗi hàng chờ mốc hoặc biên nhận giữ tối đa 32 bản ghi trình diễn, giỏ đợi 8 lượt hái mới nhất. Khi vượt trần bỏ phản hồi cũ nhất, dữ liệu vẫn nằm trong snapshot. Âm thanh lấy mỗi mốc đến hạn một lần, rung tối đa một lần mỗi frame khi chạm và không bật Giảm rung. Mỗi lúc chỉ có một tư thế tay và hiệu ứng luống chính. Hủy có thể bỏ phần trình diễn còn lại.
- Giữ [D40 và D70](DECISIONS.md). Inspector, danh sách vật tư và túi đọc dữ liệu đã ghi khi kho đồ đang thay đổi. Giỏ chỉ thêm nông sản từ nhóm đã lưu thành công. Việc tắt renderer không quyết định số lượng trong túi. Xem [kiểm tra và giới hạn](evidence/06B/PB-02/README.md).

## PB-01 · Chọn đích

- [TargetPicker](../src/world/target.ts) nhận pose logic, các proxy tĩnh từ lưới 5 m và [proxy động](../src/farm/session.ts) dùng lại. Tính từ mắt theo đơn vị mét. Tia chính lấy lần cắt hộp đầu tiên, vật chắn cùng khoảng cách thắng vật có nhãn. Chỉ khi hụt mới chiếu lên hộp trong tầm, tìm điểm có góc nhỏ nhất bằng chia đôi rồi kiểm lại tia đến điểm ấy. Hướng ngắm không bị kéo theo đích.
- [Interaction](../src/world/interaction.ts) phân hạng các lần hụt hợp lệ theo dụng cụ, góc, khoảng cách và ID. Giảm 0,35° khi so sánh với đích trước sau khi kiểm nón, tầm và đường nhìn. Thu sản phẩm giữ ID cũ hoặc dừng, tưới vẫn cho phép đi qua dãy ô. Giữ quyền ưu tiên cá chờ, FSM câu và modal.
- [Lake](../src/render/Lake.tsx) chuyển nguồn nhập và lệnh vào tick sau khi cập nhật thế giới. Một truy vấn mỗi tick thông thường. Khi đổi slot, vật tư, cổng hoặc pha câu, tính lại ngay nếu trạng thái thay đổi. HUD cập nhật khi đổi ID, có lệnh hoặc đến nhịp 125 ms. [Viền](../src/render/focus.ts) và điều kiện giữ bằng chuột đọc cùng đích. Lệnh tương tác mang ID đã thấy, bỏ lệnh nếu đích mới khác. Click chuột còn kiểm ID khi nhấn và nhả.
- Settings v1 chấp nhận controls cũ thiếu `toolHelp`, mặc định tắt. Với tay trống và gợi ý đang hiện, lần nhấn đầu chỉ đổi slot và phát âm ngắn nếu có thể. Chờ HUD nhận slot mới trước lần dùng kế tiếp. Không đổi schema world v5, hàng ghi hoặc thời điểm áp dụng lệnh domain. [Bằng chứng](evidence/06B/PB-01/README.md).

## PA-03 · Đường nhận điều khiển

- [controls.ts](../src/input/controls.ts) định nghĩa phím mặc định và cấu hình hợp lệ. [App](../src/ui/App.tsx) dùng cùng ánh xạ với [browser.ts](../src/input/browser.ts) cho túi, sổ, ẩn HUD và phím chơi. Mở modal tháo listener gameplay. Sau blur, xoay hoặc reset, trạng thái cũ không được dùng lại. Mất capture riêng chỉ hủy kênh tương ứng. Với thao tác giữ, kiểm lại `hasPointerCapture` trước khi xử lý ngắt mỗi tick vì trình duyệt có thể bỏ qua sự kiện khi nhả trước chuyển động đầu tiên.
- [Input](../src/input/input.ts) cộng từng delta đã nhân độ nhạy theo nguồn. Cả preview và tick dùng hệ số 1 ở Lake để giữ đúng 0,003 rad/px mặc định. Lần lấy mẫu đầu nhận cả cạnh nhấn WASD ngắn, trạng thái giữ và ý định nhảy. [Interaction](../src/world/interaction.ts) xử lý bật/tắt theo hành động. Lệnh dừng riêng không thể bắt đầu thao tác khác. Giữ nguyên đường yêu cầu xác nhận nhổ, giao dịch, quyết định cá và FSM.
- [settings.ts](../src/persistence/settings.ts) giữ khóa và schema cũ, thêm nhóm tùy chọn, kiểm giá trị và revision trước khi ghi. Lỗi ghi giữ nguyên cấu hình cuối đã áp dụng. Tách khỏi world v5. Xem [D54–56](DECISIONS.md) và [tiêu chí WASD](../phases/06a-player.md).
- Để giảm chặn phím và chuột đầu tiên, PA-03 chuẩn bị shader đàn ở cả hai đích và [AudioContext](../src/audio/farm.ts) tách khỏi luồng phát trong lúc tải. Khởi tạo sớm có thể bị từ chối. Chỉ sau thao tác mới mở phát âm. Xem [D57](DECISIONS.md).

## Kiến trúc thực ở 06

Ứng dụng web single-player chạy cục bộ với React/TypeScript, Vite, Three.js, R3F, WebGL2, Web Audio, Vitest và Playwright. Không backend riêng, tài khoản hoặc cloud save. Vercel static là đích dự kiến. [package.json](../package.json) không có engine vật lý hay store ngoài. Không thêm thư viện trước khi có lý do và đo đánh đổi.

| Đường dữ liệu | Ranh giới hiện tại | Hướng 1.1 |
|---|---|---|
| DOM, pointer → Input → InputFrame | browser.ts capture, App điều khiển modal, input.ts xếp lệnh và tích delta | 06A ánh xạ cấu hình thành cùng intent, không chia engine desktop/mobile |
| Lake.useFrame → FixedLoop → move → session.step → Interaction.update | 60 Hz, tối đa 5 bước, bỏ dư. Agent tự chia quyết định 4 Hz, steering 60 Hz. Farm pulse 1 Hz, câu theo bước active. | Tách tính vận tốc và camera ra hàm TS. Giữ thứ tự xử lý và điểm reset. Không thêm loop. |
| Interaction → FarmSession → domain | Tưới, chăm, thu, ném và quyết định qua guard. Mua bán, quyết định cá và nhổ có đường gọi trực tiếp từ UI. | [06B](WORLD_INTERACTION.md) chia sẻ resolve/cancel và cue, giữ một nơi commit cho từng lệnh. |
| FarmSession → SaveRepository | Snapshot bất biến, drain tuần tự, revision trong transaction, inspection chờ inventory ghi xong | 07 mở rộng schema có migration. Phản hồi sớm và biên nhận bền tách biệt. |
| Pose, trạng thái, cue → Lake, App, FarmAudio | Camera nội suy, HUD mỗi 0,125 s hoặc ngay khi đổi đích hay có lệnh, effect/careSound riêng. Một số khóa nhìn câu và rung nằm trong View. | Rút adapter từng phần, tách visual offset khỏi aim. 08 cấp mẫu chung cho domain/đèn/âm. 09–11 theo [rendering](RENDERING.md). |

Domain TS độc lập React/Three. Giữ config cân bằng, ID ổn định, test seed và clock giả. Tách hàm ngay nơi phát sinh nhu cầu, không dựng kiến trúc thứ hai. Mỗi thay đổi cần so [audit](PROJECT_AUDIT.md), [chuẩn điều khiển](PLAYER_EXPERIENCE.md) và [QA](QUALITY_ASSURANCE.md). Các mục Phase bên dưới là ghi nhận **theo thời điểm**. Thông số mới hơn thay giới hạn cũ, không áp dụng trạng thái thiếu module của 00–05 cho 06.

## Ranh giới triển khai Phase 00

| Đường dẫn | Trách nhiệm |
|---|---|
| src/config.ts | Tần số mô phỏng, giới hạn camera thử, DPR, namespace và phiên bản dữ liệu |
| src/core | FixedLoop nhận thời gian active, trả hệ số nội suy và số bước bỏ qua. Hàm move nhận InputFrame và Pose, không phụ thuộc DOM, React hoặc Three |
| src/input | browser.ts quản lý phím, pointer capture và đa chạm. input.ts gom trục, chuẩn hóa đường chéo và tiêu thụ delta nhìn một lần |
| src/persistence | SaveRepository<T> định nghĩa load, commit theo revision và đọc backup. decode kiểm tra metadata, chuỗi migration và dữ liệu. settings.ts lưu độ nhạy cục bộ |
| src/render | Lake.tsx kết nối useFrame với loop, nội suy pose và cập nhật camera. Deck, shore và sky dựng cảnh kiểm tra. Phản chiếu bờ tĩnh được vẽ lại khi góc nhìn thay đổi |
| src/ui, src/main.tsx | Kiểm tra WebGL 2 trước khi tải scene, giao diện điều khiển, pause, mất focus và fallback |
| tests/unit, tests/browser | Vitest cho logic độc lập, Playwright cho bản build và input thực trên trình duyệt |

Giới hạn camera trên bến thử chỉ áp dụng ở Phase 00. Tick 1 và 4 Hz là tín hiệu lập lịch, chưa chạy growth hay AI. Chưa có EnvironmentClock. Khi khôi phục từ pause bỏ delta khung đầu. Không lưu pose thử vào tiến trình.

## Phase 01 · World

- `world/layout.ts` chứa thông số theo mét, tọa độ mặt đất XZ, đường đất, bán kính hồ theo góc, công trình, vật cản, điểm tương tác có ID và seed. Gốc (0,0) là hiên, nhìn về −Z. Mặt nước Y = 0, nền đi bộ Y = 0,48. Biên ngoài ±75 m. Cấu hình camera và di chuyển ở `player`, cấu hình drag/stick/DPR giữ trong `config.ts`.
- `core/preview.ts` giữ entry homePose/move. `world/navigation.ts` lập lưới tĩnh 5 m, mở rộng vùng tra cứu theo tầm 2,5 m. Di chuyển bằng đĩa bán kính 0,32 m, chia bước ≤ 6 cm, thử riêng từng trục để trượt dọc vật cản. Bờ hồ dùng cùng hàm với renderer và có hành lang riêng cho bến. Nhảy có trọng lực, không bỏ va chạm ngang.
- `world/interaction.ts` tiêu thụ lệnh một lần trong fixed step, raycast từ mắt qua tâm màn hình, chọn hộp gần nhất kể cả vật che. Ô đất đi qua được, có ID plot-1 đến plot-24. Đèn và hotbar là trạng thái trong phiên. HUD đọc khoảng 8 Hz và cập nhật ngay khi có lệnh. Chưa thêm nghiệp vụ vật phẩm, canh tác hoặc câu cá.
- `render/Lake.tsx` điều phối camera, bóng tĩnh và phản chiếu khi đổi pose, FOV, near hoặc aspect. `terrain.ts` ghép các vành địa hình quanh hồ. `batch.ts`, `structures.ts`, `nature.ts` và `Deck.tsx` dựng đồ vật theo nhóm instance, texture nội bộ, bảng tên, dây và đèn. Thiết bị có con trỏ thô giảm mật độ cỏ, bóng và độ phân giải phản chiếu. Chưa triển khai auto quality.
- PA-02 giữ `move → guideAim → session.step → Interaction.update` ở 60 Hz. [EyeMotion](../src/core/camera.ts) lấy hai mẫu dịch chuyển để nội suy vị trí, dùng trực tiếp góc ngắm và đọc delta còn chờ khi không khóa. Chỉ `Input.sample()` tiêu thụ delta. Mắt hiển thị và FOV không truyền về ray, AI, âm thanh hay quỹ đạo phao. Khi khóa câu, bỏ hiệu ứng di chuyển, giữ góc theo phao và chỉ cho rung nếu không bật steady.

## Phase 02 · Farming

- `src/farm/config.ts` định nghĩa bảng giống, thời gian, sản lượng, số lứa, khí hậu, giá tham chiếu, kiểu hình, mật độ và tỷ lệ từng mesh. Giống mới dùng cùng cơ chế và kiểu hình có thể khai báo trong bảng. Cần migration khi bổ sung khóa kho vào bản lưu đã phát hành. Kiểu hình hoàn toàn mới cần thêm art trong renderer.
- `farm/farm.ts` không phụ thuộc React, Three hay trình duyệt. `act` kiểm tra lệnh, tạo bản mới của ô và túi, chỉ trả về cả hai khi thành công. `stage` suy ra trạng thái từ tiến độ. Thu hoạch là chuyển trạng thái tức thời, không tạo phần thưởng chờ. `advance` nhận 1 nhịp active và mẫu thời tiết. Tách tốc độ 2×/4× thành các giây mô phỏng để xét ngưỡng ẩm ở giữa nhịp. `Lake` truyền `normal` cho 12 luống ngoài trời. Chưa có dịch vụ thời tiết hoặc nhà kính.
- `farm/session.ts` điều phối đồng hồ active, ảnh chụp bất biến, hiệu ứng và hàng ghi tuần tự. `persistence/world.ts` triển khai SaveRepository bằng IndexedDB `slow-life-farm:world` v1, store `snapshots`. Trong cùng transaction, kiểm tra revision, chuyển `current` hợp lệ sang `previous` và ghi `current` mới. Ghi sau lệnh hợp lệ, đổi tốc độ, mỗi hai giây có tiến trình và cố ghi lúc dừng hoặc pagehide. Lỗi đọc, ghi hoặc tranh chấp revision dừng mô phỏng farm và báo lỗi. Không cộng chênh lệch savedAt. Tọa độ người chơi, thao tác và âm thanh đang chạy không được khôi phục.
- `world/interaction.ts` dùng raycast Phase 01, slot 3 chọn giống hoặc phân. Khi giữ bình tưới, nhắm lại ở mỗi fixed step và xét cooldown theo giây active trên từng ô. `render/garden.ts` dùng lại texture đất và gom cây theo giống, giai đoạn. `render/plants.ts` sinh BufferGeometry. `audio/farm.ts` mở Web Audio sau tương tác. HUD và menu dùng `ui/Garden.tsx`.

## Phase 03 · Vật nuôi

- `animals/config.ts` chứa thông số loài, ID cố định, tên, nhịp đi, phân ổ, các điểm đến và giới hạn sân. `animals/herd.ts` xử lý nhu cầu và sản lượng ở mỗi giây farm bên trong `advance`. `animals/actions.ts` kiểm tra chăm sóc và cập nhật túi cùng ổ. Mỗi con có dãy ID sản phẩm gồm ID con và số thứ tự. Các số từ `collected + 1` đến `produced` đang ở ổ. Hết chỗ thì giữ nguyên cả hai bộ đếm và túi.
- `animals/ai.ts` xử lý hành vi chạy trong phiên. Từ bước cố định 60 Hz, mỗi con quyết định 4 lần/giây, lệch pha theo thứ tự ID trong cấu hình. Đường thẳng khả dụng được ưu tiên, nếu bị chắn thì tìm theo chiều rộng qua các điểm quanh máng, cổng và cửa. Bước lái 60 Hz kiểm tra lưới vật cản chung, giới hạn sân và khoảng cách với đàn. Chỉ đặt lại sau ba lần kẹt nếu cả hai điểm đều ở phía sau người chơi đủ xa. Khi người chơi đứng nhìn, tiếp tục thử đường khác. `FarmSession.step` nhận tư thế người chơi, thời tiết và cờ đêm. Cảnh hiện tại là ngày thường. Gà có giấc ngủ ngắn độc lập với tốc độ farm.
- `world/interaction.ts` thêm hộp di động của vật nuôi và cổng vào cùng phép thử che khuất. `render/chickens.ts` ghép hình học theo khớp, chuyển động chân theo quãng đường, phối các tư thế với thời gian active. `audio/farm.ts` tổng hợp tiếng động từ cùng nhịp bước và mổ, giảm âm theo khoảng cách và chia kênh theo góc nhìn. Chỉ thao tác và thay đổi dữ liệu farm mới yêu cầu ghi, không ghi từng khung hình.
- Mở rộng bằng bảng loài và cấu hình đàn. Khi thêm khu nuôi, cần gán bộ điểm đến, bán kính va chạm, phân chỗ ăn/ngủ và giới hạn riêng cho khu đó. Cần model, âm thanh, thao tác thu đặc thù và migration khóa kho cho từng sản phẩm mới. Hiện chỉ kích hoạt một sân, ba chỗ ở mỗi máng và ba chỗ ngủ cho gà.
- World snapshot v2 dùng lại DB và store v1. Khi đọc v1 hợp lệ, giữ vườn, túi, đồng hồ, revision và thêm đàn mới cùng 0 trứng. Lần ghi kế tiếp sao lưu nguyên bản cũ vào `previous`. Cài đặt vẫn schema 1. Lưu cả tọa độ của gà trong vùng hợp lệ, tên, nhu cầu, lần vuốt ve, tiến độ, bộ đếm sản phẩm, cổng và hai máng. Khi tải, gà quyết định lại hành vi tại vị trí đã lưu. Không tiếp tục hoạt ảnh hay trừ suất ăn đang dang dở.

## Phase 04 · Câu cá

- `fishing/config.ts` cấu hình cần, loài, thời gian, hành vi và hệ số. `cast.ts` dùng lại đường bờ, đá, dây chắn và sàn bến. Tầm ném tính theo hướng ngang của camera. Cung bay lấy gia tốc 9,81 m/s², cùng hàm cho đường dự báo và phao khi bay. Phải có hành lang nước để thu dây. Đây là mô phỏng phục vụ gameplay, chưa tính va chạm từng đoạn dây.
- `fishing/fishing.ts` chạy 60 Hz. Interaction nhận lệnh qua Input, gọi FarmSession.angle với bước active. Khi phao chạm nước hợp lệ, chốt môi trường, loài, dạng và thời gian chờ. Khi cắn, chốt kích thước, cân nặng, sức kéo và pha vùng vẫy. Tần số, biên độ và mức mỏi chi phối sức giật ngang, tăng căng và chạy ngược. Hai bộ đếm nguy hiểm độc lập trở về 0 khi hết vượt ngưỡng. Độ dài còn phải thu bằng 0 mới bắt được cá. Farm Clock vẫn tiến khi chờ hoặc kéo, đứng yên khi mở menu hoặc xem kết quả.
- Đầu vào `Water` có light và weather. Cảnh đồng bộ giờ địa phương và ánh sáng tại từng bước. Xem [60 bối cảnh](FISHING.md). Để thêm loài cần khai báo bảng fish, hình minh họa, migration khóa kho và kiểm thử cân bằng. Thay bộ thông số cần tại rod, chưa có cửa hàng hay lựa chọn nhiều cần.
- `fishing/journal.ts` lưu thống kê gọn theo loài. Số lần bắt cộng dồn cũng là ID cuối trong world. Mỗi world chỉ có một pendingCatch. Snapshot v3 kiểm tra ID, kích thước, kỷ lục, số cá giữ và sức chứa. Từ v4 tách số từng giữ khỏi số còn trong túi. Xem [số dư v7](LIFE_ECONOMY.md). Nâng v1 qua v2 rồi v3, giữ DB và store cũ. Bản lưu chỉ chứa tiến trình bền vững. Không lưu FSM đang chơi.
- Ghi pending và journal trong cùng snapshot. Chưa hoàn tất ghi thì khóa cả hai lựa chọn. Chọn giữ/thả kiểm tra ID và ghi một lần nữa cùng túi. Nếu ghi lựa chọn thất bại, phục hồi snapshot trước quyết định trong bộ nhớ và dừng ghi. Giữ cơ chế so revision và previous của Phase 02. Cài đặt assist và steady tùy chọn trong schema settings 1.
- `render/tackle.ts` đọc FSM, cập nhật hình học cần, dây, phao và hạt nước. `sky.ts` đọc tọa độ phao và điểm bắn nước trong hệ XZ. Loại nhóm cần khỏi lượt phản chiếu để tránh bóng tay đứng yên trong hồ. HUD đọc định kỳ và khi đổi trạng thái. Web Audio hoạt động sau thao tác người chơi.

## Phase 05 · Vật phẩm và lưu dữ liệu

- `inventory/items.ts` đăng ký vật phẩm từ bảng giống, cá và cấu hình vật tư, sản phẩm. Mỗi ngăn lưu số lượng theo ID. Số ô dùng bằng tổng số chồng làm tròn lên theo giới hạn từng loại. `adjust` thử cả lô trên bản sao, dùng chung cho gieo, bón, hái, ổ trứng, giữ cá và giao dịch. Sáu công cụ là lựa chọn của Interaction.
- `inventory/trade.ts` tính trước kết quả cho cả UI và phiên chơi. `FarmSession.exchange` kiểm tra bản xem trước còn hiện hành, khóa lệnh lặp, chờ hàng ghi và báo kết quả. Lỗi giao dịch trả về bản trước trong bộ nhớ. Cá đang chờ chỉ cho cất bớt đồ. Số cá trong túi cộng kho phải bằng số từng giữ trừ số đã bán theo từng loài.
- World v4 đọc v1 → v2 → v3 → v4 trong bộ nhớ. V3 hợp lệ nhận kho rỗng và 100 xu. Giữ nguyên IndexedDB v1 và store snapshots. Trước khi ghi, kiểm tra revision ngay trong transaction, lưu current hợp lệ vào previous và lưu current mới. Thay thế chủ động còn giữ beforeReplace qua những lần tự lưu. Web Locks cấp quyền ghi cho một thẻ nếu có. Thẻ khác xem ảnh chụp lúc mở, tải lại để nhận quyền. LocalStorage settings v1 kiểm tra revision lúc ghi.
- Tệp JSON tối đa 512 KiB ở v4 và 4 MiB từ v7, gồm game bằng `slow-life-farm:world` và snapshot. Kiểm tra schema, khóa, kiểu, giới hạn và quan hệ sổ cá trước khi đề nghị thay thế. Khi nhập dùng revision cục bộ kế tiếp. Xác nhận thành công mới tải lại trang, trở về hiên và giải phóng thao tác cũ. Lỗi đọc dừng ghi, cho xuất dữ liệu lỗi, chọn bản sao, nhập hoặc tạo mới. Lỗi ghi cho xuất phiên còn trong bộ nhớ. Không có backend hoặc chữ ký chống chỉnh sửa tệp.

## Phase 06 · Vườn, nhà kính và đàn vật nuôi

- World v5 bổ sung unlocks, máng theo khu và khóa vật phẩm. Migration kiểm tra đúng tập khóa cũ trước khi cấp ô 13–24 và bổ sung số lượng bằng 0. Không thay phiên bản IndexedDB hay settings. Danh sách con vật theo thứ tự mua, mỗi loài có slot cố định. Kiểm tra ID, tên, vùng đi, giới hạn chuồng, phần ăn, khóa đất và nhà kính trước khi nhận snapshot.
- farm/expansion.ts dùng offers cho cả xem trước và xác nhận. FarmSession.exchange áp dụng cùng khóa giao dịch và hàng ghi với quầy vật tư. Chỉ thêm agent vừa mua, giữ nguyên các agent đang chạy. Nếu ghi thất bại, phục hồi cả đàn và tiền. Các ô chưa mua không có trong farm.plots.
- farm/farm.ts dùng chung act, advance và stage cho hai khu. ID glass-1 đến glass-12 có độ ẩm riêng. irrigate duyệt luống đủ điều kiện trong cùng lệnh. Renderer chia cây theo giống, stage và khoảng cách, giảm số mẫu trên bề mặt cong ở xa. Đất đổi màu theo độ ẩm mà không yêu cầu vẽ lại bóng tĩnh.
- animals/config.ts cung cấp loài, chu kỳ, giá, bán kính, chỗ ăn, uống và nghỉ. AI 4 Hz dùng chung Agent và các vùng regions. Agent.home lấy theo ID, khác với chỉ số phần tử trong mảng lưu. Interaction giữ ID con và mốc produced khi bắt đầu thu, cập nhật ở 60 Hz. Dừng khi rời đích. Kiểm tra lại mốc và sức chứa trước khi cập nhật collected và túi. Nhặt trứng qua ổ. Sổ đàn trong túi đọc lại tổng đã thu từ collected × yield.
- tests/browser/depth.spec.ts chạy trên dist với IndexedDB do test chuẩn bị. Khi cần ghi bằng chứng, đặt DEPTH_EVIDENCE=1 và DEPTH_MS=60000. Đếm bốn hàm draw WebGL2 và khoảng requestAnimationFrame. Runtime.getHeapUsage đo heap JavaScript ở hai đầu, không bao gồm toàn bộ tiến trình hoặc VRAM.

## Save và kế hoạch tương thích

Nguồn hiện hành là [world.ts](../src/persistence/world.ts), [farm.ts](../src/farm/farm.ts), [session.ts](../src/farm/session.ts) và [settings.ts](../src/persistence/settings.ts). World v7 bọc schemaVersion, revision, savedAt, data và albumId nếu có. Data gồm homestead, unlocks, herd, cat, journal cá, pendingCatch, specimens, fishHistory, plots, inventory, storage, money, farmClock, activeSeconds và speed. Settings v1 lưu riêng sensitivity, assist, steady, controls, audio, fov, dynamicFov và wake. Thiếu wake thì mặc định bật. Khi thiếu, dùng 70° và tắt FOV động. Khi thiếu steady, đọc prefers-reduced-motion lúc mở game. Chưa lưu safeSpawn hay vị trí người chơi. Từ 09.8C phục hồi cá chờ trước H17. P07 về hiên, không phát lại hành động dở.

Từ 13.1, [cat](../src/companion/bond.ts) lưu đúng ba trường `adopted`, `name` và `bond` (số nguyên 0–100). Khi đọc world v6 của v1.0.0 thiếu `cat`, hoặc di trú từ v1–5, tạo mèo hoang chưa có tên với mức thân thiết 0 trong bộ nhớ. Bản ghi có `cat` sai cấu trúc bị từ chối. Không lưu thời gian chờ, vị trí hay hành vi. Luồng mở, sao lưu, xuất và nhập dùng cùng bộ giải mã. Cần giữ bản xuất gốc nếu quay lại game v1.0.0 vì bộ đọc cũ từ chối trường bổ sung.

Giữ DB v1, previous, beforeReplace, chống ghi đè, giới hạn 4 MiB và kiểm schema. Khi mở rộng, thêm bước migration tường minh từ mỗi phiên bản hỗ trợ, kiểm tập khóa cũ **trước** khi thêm trường, cập nhật validFarm, validStock, validJournal và fields, kiểm import/export, reload và rollback. Không chấp nhận schema lạ hoặc save Fishing Retreat. [Ràng buộc cá khi nấu](LIFE_ECONOMY.md) là đầu vào bắt buộc của 07. Giữ cài đặt trình duyệt tách khỏi JSON và không ghi vị trí địa lý chính xác.

## Khung hình đầu sau PA-02

- [App](../src/ui/App.tsx) tải động Lake khi có WebGL2 và đồng thời mở world v6. Canvas có thể gắn vào DOM trước khi đọc xong. [Lake](../src/render/Lake.tsx) chỉ gắn View khi phiên đã rời trạng thái `loading`, kể cả khi cần thông báo lỗi hoặc xử lý bản lưu chỉ đọc. Trong lúc chờ, giữ lắng nghe mất context, blur và ẩn tab.
- Khởi động với mô phỏng tạm dừng. Lượt vẽ ra texture phản chiếu không mở khóa HUD. Sau `scene.onAfterRender` với đích màn hình, rAF tiếp theo kiểm tra context rồi mới cho phép gắn HUD và điều khiển. Dùng `useLayoutEffect` gắn phím tắt và input trong cùng lần React cập nhật DOM để không mất phím đầu. Vẫn tôn trọng các điều kiện dừng khác như mất focus hoặc cá chờ nhận. Không cộng thời gian tải vào tiến trình nông trại.
- Tạo một bộ vân gỗ, đất và tán thông cho mỗi cảnh, giữ các map bất biến và giải phóng chung khi bỏ cảnh. Canvas 2D nhiều nét dùng gợi ý `willReadFrequently` để tránh dồn việc lên GPU trước khi tải texture. Khi có `KHR_parallel_shader_compile`, xếp biên dịch vật liệu cảnh tĩnh cho màn hình và mặt hồ trước khi vẽ. Không chờ biên dịch toàn bộ công cụ và vật nuôi. [Phép đo](evidence/06A/initial-load/README.md).

## Hợp đồng đồ họa từ 09

Giữ Three.js, R3F, WebGL2, local-first và một đường mô phỏng, không backend. [09.0A](../phases/09.0A-graphics.md) tách Low/Medium/High khỏi loại con trỏ, rung, input, reset pose và session. Chất lượng chỉ thay trình bày. Cùng input, seed và tick phải cho cùng trạng thái, số con, collision, hitbox, kết quả câu và giao dịch. Tùy chọn máy tách khỏi world. 10.2 chỉ đưa ra control có tác dụng. [11.4](../phases/11.4-quality.md) hoàn thiện manual và Auto.

Theo [D86](DECISIONS.md), phối hợp procedural với GLB/glTF và PBR khi có lợi ích đã đối chiếu. Blender Python Automation chỉ là lựa chọn ở khâu sản xuất. Kiểm [vòng đời renderer](RENDERING.md), [nguồn và quyền](ASSET_MANIFEST.md), kích thước, nạp lười và đường dự phòng trước khi đưa model, texture hoặc decoder vào gói tĩnh. Không phụ thuộc CDN cho asset cốt lõi.

## Ngân sách và hồi quy

[PERFORMANCE_BUDGET](PERFORMANCE_BUDGET.md) là nguồn duy nhất về mức đồ họa, giới hạn, ngưỡng cảnh báo và đo trước/sau. [QUALITY_ASSURANCE](QUALITY_ASSURANCE.md) giữ ma trận browser và bằng chứng cần thiết. Không suy ra FPS thiết bị từ kiểu con trỏ hoặc rAF giả lập.

## Asset & privacy
Manifest URL/license/author/attribution/local path/size/LOD; Poly Haven, ambientCG, Sketchfab, Freesound chỉ là nguồn ứng viên, kiểm tra từng asset. Không mua nếu chưa duyệt. Không secret client, không analytics mặc định, HTTPS geolocation, weather API terms kiểm tra trước release. Không claim Vercel free phù hợp thương mại nếu chưa kiểm tra điều khoản.
