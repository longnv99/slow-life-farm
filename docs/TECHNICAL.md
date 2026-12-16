# Technical Design · Development Kit 1.1

## 07A · Sinh hoạt trong phiên

- [Fixtures](../src/world/fixtures.ts) dùng các Panel PB-03 cùng proxy cho bước đi, tầm nhìn và kiểm quét cánh. Mỗi cánh kho có trục riêng. Góc nghỉ của fireside hướng về hearth. Hủy, đổi dụng cụ hoặc pause giải phóng hoạt động đang giữ. Mở cửa sổ làm giảm phần gió bị mái chặn gần cửa. Không đổi lượng mưa trong farm.
- Đèn dùng `fixtures.lights` theo ID porch-light, dock-light và trail-light. Không có khóa nghĩa là Auto. `fixtures.lit(id, automatic)` chỉ nhận giá trị môi trường khi Auto, mặc định sáng đến 08. Công tắc và đèn hiên dùng chung một khóa. [Lò](../src/render/hearth.ts) có một nguồn sáng không đổ bóng, cường độ theo warmth. Crackle dùng cùng nguồn noise PB-06 qua gain riêng, giảm theo khoảng cách trong phòng, về 0 ngoài phòng. Mái vẫn dùng Shelter.
- [Bàn trà](../src/render/tea.ts) ở hiên và trong nhà có điểm tựa trên mặt bàn, neo tay theo quai ấm, thìa và tách. Hành động kéo dài 4,93 giây active. Dùng Contacts.local và ngắt đường âm khi hủy. TargetPicker xác nhận lại bàn trong lúc chọn và pha. Không tạo giao dịch, buff hay migration. [Giới hạn và bằng chứng](evidence/07A/README.md).

## PB-06 · Bước chân, thực vật và vùng mái

- [Surroundings.tick](../src/world/surroundings.ts) nhận pose sau move và unlocks, dùng cùng vòng 60 Hz. Đọc step PA-01 và landing một lần mỗi tick. [Ground](../src/world/ground.ts) dùng cùng kích thước ao, đá lát và lối gỗ với cảnh. Dấu chân chỉ sinh trên đường ẩm. Dùng `?pb06=rain` để thử mưa liên tục, `?pb06=shower` để tạnh sau 12 giây active hoặc `?pb06=calm` để lặng gió. Mặc định có gió nhẹ và một dải đường ẩm trước bến. Không gọi mạng, không ghi save, FarmSession vẫn nhận normal.
- [Shelter](../src/world/shelter.ts) trả cao độ mái theo land.level, lấy mặt cao nhất tại chỗ giao. Dùng cho điểm dừng mưa, âm và vật liệu nền. Tính cả mái kính khi cửa khóa và chỉ tính mái chuồng đã hiện. Giữ bóng tĩnh. Khi tích hợp 07 kiểm lại công trình, 08 thay nguồn mẫu bằng snapshot và 09 kiểm độ che, ánh sáng, chất liệu, gió và LOD.
- [Breeze](../src/render/breeze.ts) uốn cỏ, bụi, hoa và phần trên tán thông trên batch cũ, dùng vị trí hiện tại và vị trí trễ. Không thêm collider. Lưới thưa cho tiếng xào xạc, cách nhau ít nhất 0,66 s. [Traces](../src/render/traces.ts) tái dùng một batch dấu và vòng, một batch giọt ao và một bộ đoạn mưa, bỏ qua lượt gương. Con trỏ thô / thường có 8/16 dấu trong 5,2 s, 2/4 vòng trong 0,85 s, tối đa 5/9 giọt mỗi vòng và 112/264 đoạn mưa. Phao dùng lại 24 giọt, còn 8 khi Giảm rung. Giữ nguyên FSM và giới hạn bờ.
- [Footsteps](../src/audio/footsteps.ts) tổng hợp 7 buffer mono một lần sau mở âm, giới hạn 4 giọng ngắn, 1 khi chờ mở. Chung một nguồn noise lặp qua hai bộ lọc cho gió và mưa, chuyển dần theo độ che. Mute hạ gain, tạm dừng theo context của FarmAudio, bỏ context khi teardown. [Đối chiếu W01–07](evidence/06B/PB-06/README.md).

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
- H01–04 dùng hình học và chốt cục bộ. Auto dùng mức sáng mặc định hiện hành đến khi nối 08. H05–06 giữ vị trí đứng, hạ mắt và giới hạn nhìn khi nghỉ. Trước khi rời kiểm lại nền, thử các phía rồi mới dùng hiên dự phòng. H12–14 chỉ áp dụng cho khay hoa, giữ chỗ gốc, kiểm góc, khe cửa, tầm, người đứng và LOS tới ô snap trước khi đặt. Hủy hoặc mất focus bỏ preview.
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
- `fishing/fishing.ts` chạy 60 Hz. Interaction nhận lệnh qua Input, gọi FarmSession.angle với bước active. Khi quăng thành công, chọn loài theo trọng số chuẩn hóa và đặt thời gian chờ trong khoảng riêng của loài. Khi cắn, chốt kích thước, sức kéo, pha vùng vẫy và mẫu môi trường. Tần số, biên độ và mức mỏi chi phối sức giật ngang, tăng căng và chạy ngược. Hai bộ đếm nguy hiểm độc lập trở về 0 khi hết vượt ngưỡng. Độ dài còn phải thu bằng 0 mới bắt được cá. Farm Clock vẫn tiến khi chờ hoặc kéo, đứng yên khi mở menu hoặc xem kết quả.
- Đầu vào `Water` có light và weather. Cảnh hiện dùng `daylight`. Phase 08 có thể truyền mẫu đồng bộ vào `angle`. Để thêm loài cần khai báo bảng fish, hình minh họa, migration khóa kho và kiểm thử cân bằng. Thay bộ thông số cần tại rod, chưa có cửa hàng hay lựa chọn nhiều cần.
- `fishing/journal.ts` lưu thống kê gọn theo loài. Số lần bắt cộng dồn cũng là ID cuối trong world. Mỗi world chỉ có một pendingCatch. Snapshot v3 kiểm tra ID, kích thước, kỷ lục, số cá giữ và sức chứa. Hiện chưa có tiêu thụ cá nên số trong túi bằng số đã giữ. Khi mở giao dịch phải tách hai giá trị này. Nâng v1 qua v2 rồi v3, giữ DB và store cũ. Bản lưu chỉ chứa tiến trình bền vững. Không lưu FSM đang chơi.
- Ghi pending và journal trong cùng snapshot. Chưa hoàn tất ghi thì khóa cả hai lựa chọn. Chọn giữ/thả kiểm tra ID và ghi một lần nữa cùng túi. Nếu ghi lựa chọn thất bại, phục hồi snapshot trước quyết định trong bộ nhớ và dừng ghi. Giữ cơ chế so revision và previous của Phase 02. Cài đặt assist và steady tùy chọn trong schema settings 1.
- `render/tackle.ts` đọc FSM, cập nhật hình học cần, dây, phao và hạt nước. `sky.ts` đọc tọa độ phao và điểm bắn nước trong hệ XZ. Loại nhóm cần khỏi lượt phản chiếu để tránh bóng tay đứng yên trong hồ. HUD đọc định kỳ và khi đổi trạng thái. Web Audio hoạt động sau thao tác người chơi.

## Phase 05 · Vật phẩm và lưu dữ liệu

- `inventory/items.ts` đăng ký vật phẩm từ bảng giống, cá và cấu hình vật tư, sản phẩm. Mỗi ngăn lưu số lượng theo ID. Số ô dùng bằng tổng số chồng làm tròn lên theo giới hạn từng loại. `adjust` thử cả lô trên bản sao, dùng chung cho gieo, bón, hái, ổ trứng, giữ cá và giao dịch. Sáu công cụ là lựa chọn của Interaction.
- `inventory/trade.ts` tính trước kết quả cho cả UI và phiên chơi. `FarmSession.exchange` kiểm tra bản xem trước còn hiện hành, khóa lệnh lặp, chờ hàng ghi và báo kết quả. Lỗi giao dịch trả về bản trước trong bộ nhớ. Cá đang chờ chỉ cho cất bớt đồ. Số cá trong túi cộng kho phải bằng số từng giữ trừ số đã bán theo từng loài.
- World v4 đọc v1 → v2 → v3 → v4 trong bộ nhớ. V3 hợp lệ nhận kho rỗng và 100 xu. Giữ nguyên IndexedDB v1 và store snapshots. Trước khi ghi, kiểm tra revision ngay trong transaction, lưu current hợp lệ vào previous và lưu current mới. Thay thế chủ động còn giữ beforeReplace qua những lần tự lưu. Web Locks cấp quyền ghi cho một thẻ nếu có. Thẻ khác xem ảnh chụp lúc mở, tải lại để nhận quyền. LocalStorage settings v1 kiểm tra revision lúc ghi.
- Tệp JSON tối đa 512 KiB gồm game bằng `slow-life-farm:world` và snapshot. Kiểm tra schema, khóa, kiểu, giới hạn và quan hệ sổ cá trước khi đề nghị thay thế. Khi nhập dùng revision cục bộ kế tiếp. Xác nhận thành công mới tải lại trang, trở về hiên và giải phóng thao tác cũ. Lỗi đọc dừng ghi, cho xuất dữ liệu lỗi, chọn bản sao, nhập hoặc tạo mới. Lỗi ghi cho xuất phiên còn trong bộ nhớ. Không có backend hoặc chữ ký chống chỉnh sửa tệp.

## Phase 06 · Vườn, nhà kính và đàn vật nuôi

- World v5 bổ sung unlocks, máng theo khu và khóa vật phẩm. Migration kiểm tra đúng tập khóa cũ trước khi cấp ô 13–24 và bổ sung số lượng bằng 0. Không thay phiên bản IndexedDB hay settings. Danh sách con vật theo thứ tự mua, mỗi loài có slot cố định. Kiểm tra ID, tên, vùng đi, giới hạn chuồng, phần ăn, khóa đất và nhà kính trước khi nhận snapshot.
- farm/expansion.ts dùng offers cho cả xem trước và xác nhận. FarmSession.exchange áp dụng cùng khóa giao dịch và hàng ghi với quầy vật tư. Chỉ thêm agent vừa mua, giữ nguyên các agent đang chạy. Nếu ghi thất bại, phục hồi cả đàn và tiền. Các ô chưa mua không có trong farm.plots.
- farm/farm.ts dùng chung act, advance và stage cho hai khu. ID glass-1 đến glass-12 có độ ẩm riêng. irrigate duyệt luống đủ điều kiện trong cùng lệnh. Renderer chia cây theo giống, stage và khoảng cách, giảm số mẫu trên bề mặt cong ở xa. Đất đổi màu theo độ ẩm mà không yêu cầu vẽ lại bóng tĩnh.
- animals/config.ts cung cấp loài, chu kỳ, giá, bán kính, chỗ ăn, uống và nghỉ. AI 4 Hz dùng chung Agent và các vùng regions. Agent.home lấy theo ID, khác với chỉ số phần tử trong mảng lưu. Interaction giữ ID con và mốc produced khi bắt đầu thu, cập nhật ở 60 Hz. Dừng khi rời đích. Kiểm tra lại mốc và sức chứa trước khi cập nhật collected và túi. Nhặt trứng qua ổ. Sổ đàn trong túi đọc lại tổng đã thu từ collected × yield.
- tests/browser/depth.spec.ts chạy trên dist với IndexedDB do test chuẩn bị. Khi cần ghi bằng chứng, đặt DEPTH_EVIDENCE=1 và DEPTH_MS=60000. Đếm bốn hàm draw WebGL2 và khoảng requestAnimationFrame. Runtime.getHeapUsage đo heap JavaScript ở hai đầu, không bao gồm toàn bộ tiến trình hoặc VRAM.

## Save và kế hoạch tương thích

Nguồn hiện hành là [world.ts](../src/persistence/world.ts), [farm.ts](../src/farm/farm.ts), [session.ts](../src/farm/session.ts) và [settings.ts](../src/persistence/settings.ts). World v5 bọc schemaVersion, revision, savedAt, data. Data chỉ có unlocks, herd, journal cá, pendingCatch, plots, inventory, storage, money, farmClock, activeSeconds và speed. Settings v1 tách riêng sensitivity, assist, steady và hai trường tùy chọn fov, dynamicFov. Khi thiếu, dùng 70° và tắt FOV động. Khi thiếu steady, đọc prefers-reduced-motion lúc mở game. Chưa có decorations, safeSpawn lưu riêng hay save vị trí người chơi. Về hiên, khôi phục cá đang chờ, không phát lại hành động dở.

Giữ DB v1, previous, beforeReplace, chống ghi đè, giới hạn 512 KiB và kiểm schema. Khi mở rộng, thêm bước migration tường minh từ mỗi phiên bản hỗ trợ, kiểm tập khóa cũ **trước** khi thêm trường, cập nhật validFarm, validStock, validJournal và fields, kiểm import/export, reload và rollback. Không chấp nhận schema lạ hoặc save Fishing Retreat. [Ràng buộc cá khi nấu](LIFE_ECONOMY.md) là đầu vào bắt buộc của 07. Giữ cài đặt trình duyệt tách khỏi JSON và không ghi vị trí địa lý chính xác.

## Khung hình đầu sau PA-02

- [App](../src/ui/App.tsx) tải động Lake khi có WebGL2 và đồng thời mở world v5. Canvas có thể gắn vào DOM trước khi đọc xong. [Lake](../src/render/Lake.tsx) chỉ gắn View khi phiên đã rời trạng thái `loading`, kể cả khi cần thông báo lỗi hoặc xử lý bản lưu chỉ đọc. Trong lúc chờ, giữ lắng nghe mất context, blur và ẩn tab.
- Khởi động với mô phỏng tạm dừng. Lượt vẽ ra texture phản chiếu không mở khóa HUD. Sau `scene.onAfterRender` với đích màn hình, rAF tiếp theo kiểm tra context rồi mới cho phép gắn HUD và điều khiển. Dùng `useLayoutEffect` gắn phím tắt và input trong cùng lần React cập nhật DOM để không mất phím đầu. Vẫn tôn trọng các điều kiện dừng khác như mất focus hoặc cá chờ nhận. Không cộng thời gian tải vào tiến trình nông trại.
- Tạo một bộ vân gỗ, đất và tán thông cho mỗi cảnh, giữ các map bất biến và giải phóng chung khi bỏ cảnh. Canvas 2D nhiều nét dùng gợi ý `willReadFrequently` để tránh dồn việc lên GPU trước khi tải texture. Khi có `KHR_parallel_shader_compile`, xếp biên dịch vật liệu cảnh tĩnh cho màn hình và mặt hồ trước khi vẽ. Không chờ biên dịch toàn bộ công cụ và vật nuôi. [Phép đo](evidence/06A/initial-load/README.md).

## Ngân sách và hồi quy

[PERFORMANCE_BUDGET](PERFORMANCE_BUDGET.md) là nguồn duy nhất về mức đồ họa, giới hạn, ngưỡng cảnh báo và đo trước/sau. [QUALITY_ASSURANCE](QUALITY_ASSURANCE.md) giữ ma trận browser và bằng chứng cần thiết. Không suy ra FPS thiết bị từ kiểu con trỏ hoặc rAF giả lập.

## Asset & privacy
Manifest URL/license/author/attribution/local path/size/LOD; Poly Haven, ambientCG, Sketchfab, Freesound chỉ là nguồn ứng viên, kiểm tra từng asset. Không mua nếu chưa duyệt. Không secret client, không analytics mặc định, HTTPS geolocation, weather API terms kiểm tra trước release. Không claim Vercel free phù hợp thương mại nếu chưa kiểm tra điều khoản.
