# Technical Design
Greenfield React/TS/Vite/R3F/Three.js, WebGL2, Vitest/Playwright. Thêm Drei, Zustand UI, Web Audio, Rapier theo nhu cầu thực tế. Không backend/auth. Vercel static dist, không deploy nếu chưa được phép. Tách module theo nhu cầu từng phase.
## Modules
core loop/events/clock; input adapters; world terrain/collision/interactables; render lighting/water/quality; environment weather/time; gameplay farming/animals/fishing/inventory/economy/homestead; audio; persistence; UI; configs; tests. Domain pure TS không import React/Three; renderer đọc snapshot/refs; commands validate guard, transaction commit, emit event sau commit. Entity stable ID, seeded RNG tests. Fixed step 60Hz player/fishing, farm tick 1Hz, animal AI 4Hz, render interpolation; max 5 catch-up steps, bỏ excess và log, không tăng growth theo frame. Không set React state mỗi frame; HUD snapshot 5–10Hz. Spatial grid cho interaction/AI, instancing cây/cỏ, LOD, frustum culling, lazy load GLB, compressed textures khi tương thích, dispose resources. Không tải asset runtime từ nguồn không kiểm soát.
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
- `render/Lake.tsx` điều phối camera nội suy, bóng tĩnh và phản chiếu khi đổi góc. `terrain.ts` ghép các vành địa hình quanh hồ. `batch.ts`, `structures.ts`, `nature.ts` và `Deck.tsx` dựng đồ vật theo nhóm instance, texture nội bộ, bảng tên, dây và đèn. Thiết bị có con trỏ thô giảm mật độ cỏ, bóng và độ phân giải phản chiếu. Chưa triển khai auto quality.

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

## Save
Versioned snapshot: schemaVersion, revision, savedAt, farmClock, plots, animals, inventory/storage, money, unlocks, decorations, journal, pendingCatch, settings, safeSpawn. IndexedDB cho world, LocalStorage cho settings. Interface tách khỏi gameplay để sau này có thể thêm cloud adapter. Atomic transaction, backup previous valid revision, autosave dirty debounce 2s và mỗi 30s active, save sau harvest/trade/catch; visibilitychange best effort, không hứa save khi kill tab. Namespace riêng slow-life-farm. Chỉ migrate phiên bản Farm Retreat, từ chối schema lạ và không nhập save Fishing Retreat. Corrupt: offer backup/export/reset, không tự xóa. Export/import JSON validate size/schema, không thực thi nội dung. Multi-tab writer lock nếu hỗ trợ, tab khác read-only hoặc cảnh báo; không last-write-wins âm thầm. New Game confirm, giữ settings. Restore safe spawn, reset input/active action, pending catch riêng. Không lưu tọa độ chính xác.
## Performance targets (chưa đo)
| Metric | Low mobile | Medium | High desktop |
|---|---:|---:|---:|
| FPS median | 30 | 45 | 60 |
| DPR cap | 1 | 1.5 | 2 |
| Draw calls | 120 | 220 | 350 |
| Shadow map | 512 | 1024 | 2048 |
| Texture thường | 512–1024 | 1024 | 2048 |
Initial transfer <=20MB mục tiêu, lazy load phần còn lại; tổng asset mục tiêu <=100MB, đo thực tế. Low giảm reflection, shadows, vegetation, particles, animal animation distance trước gameplay. Auto quality giảm sau 5s dưới mục tiêu, cooldown 15s, tăng sau 30s ổn định; manual không bị ghi đè. Test 60s warm scene tại vườn đầy, 16 vật nuôi, bến mưa; ghi median FPS/p95 frame time/draw calls/transfer/device/browser. Context loss recover hoặc thông báo reload an toàn. Test 1920×1080,1366×768,1024×768,844×390,667×375, portrait; Chrome/Edge desktop, Chrome Android, Safari iOS. Emulation không thay thế máy thật.
## Asset & privacy
Manifest URL/license/author/attribution/local path/size/LOD; Poly Haven, ambientCG, Sketchfab, Freesound chỉ là nguồn ứng viên, kiểm tra từng asset. Không mua nếu chưa duyệt. Không secret client, không analytics mặc định, HTTPS geolocation, weather API terms kiểm tra trước release. Không claim Vercel free phù hợp thương mại nếu chưa kiểm tra điều khoản.
