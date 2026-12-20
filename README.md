# SLOW LIFE — Lakeside Farm Retreat
A little farm. A quiet lake. A slower life.

**Development Kit 1.1** · [Bàn giao](PROJECT_HANDOVER.md) · [Audit 15 nhóm](docs/PROJECT_AUDIT.md) · [Roadmap](docs/ROADMAP.md) · [Nghiệm thu](docs/ACCEPTANCE.md) · [Tiến độ](docs/PROGRESS.md)

Mốc hiện hành là alpha sau 06. Game chạy local-first trên WebGL2, không tài khoản, backend riêng hay cloud save. 06A còn kiểm chứng sau PA-04. Đã triển khai chọn đích PB-01 và phản hồi PB-02 theo [D67 và D69](docs/DECISIONS.md). Phiên bản 1.1 là phiên bản tài liệu.

Game mô phỏng nông trại 3D góc nhìn thứ nhất trên web, khởi đầu greenfield với React, TypeScript, Vite, Three.js và R3F. Không yêu cầu mã nguồn hoặc dữ liệu Fishing Retreat.
## Chạy tại máy

Dùng Node 22.14 và npm 11 như môi trường kiểm thử. Cần WebGL 2. Chạy `npm ci` rồi `npm run dev`. Dùng địa chỉ Vite in ra trong terminal.

Phase 01 mở bản đồ 150 × 150 m. Từ hiên nhà đi thẳng ra bến, rẽ trái tới quầy và kho, rẽ phải tới vườn, nhà kính và sân gà. Đường mòn quanh hồ đi được cả hai chiều.

- Dùng WASD, Shift để chạy, Space để nhảy, kéo chuột để nhìn. Nhắm vào đèn, bảng chỉ dẫn, ô đất hoặc vật dụng trong tầm 2,5 m rồi nhấn E hoặc nhấp chuột trái. Phím 1–6 chọn dụng cụ, chuột phải về tay trống.
- Trên màn hình cảm ứng dùng cần trái, vuốt để nhìn, giữ **Chạy** để tăng tốc, chạm bàn tay để tương tác, mũi tên để nhảy và dấu × để bỏ chọn. Chạm trực tiếp ô trên thanh dụng cụ.
- Trong **Tạm dừng**, chỉnh riêng độ nhạy chuột và vuốt, đổi bên cần và cụm nút, rút ngắn hành trình cần hoặc chọn **Đổi phím**. Esc hủy đổi phím. Phím X cũng hủy thao tác. Khi chọn bật/tắt cho chạy hoặc tưới và thu, nhấn một lần để bắt đầu, nhấn lần nữa để dừng. Khi câu vẫn giữ và thả trực tiếp.
- H hoặc nút mắt ẩn/hiện giao diện. Mũi tên vòng đưa người chơi về hiên. Esc mở tạm dừng. Game tự dừng khi mất focus.
- Trong **Tạm dừng**, chỉnh độ nhạy và góc nhìn dọc 65–90° (mặc định 70°). Có thể bật mở rộng thêm tối đa 2° khi chạy. **Giảm rung** giữ nguyên góc mở khi chạy, tắt nhịp bước và độ lắc của camera, nhịp thở ở tay cầm cần, độ nảy khi đáp và rung khi cá cắn. Hỗ trợ câu hoạt động độc lập.
- Viền vàng và nhãn cho biết vật sẽ nhận thao tác. Nếu tâm vừa lệch khỏi vật, game hỗ trợ ngắm trong 2° với chuột hoặc 4° khi chạm, vẫn trong tầm 2,5 m. Nhìn đi chỗ khác để đóng ghi chú trên biển.
- **Tạm dừng → Gợi ý dụng cụ** mặc định tắt. Bật rồi chọn bàn tay, nhìn vào luống hoặc vật nuôi đã đến lượt thu. Khi thấy “Cầm cuốc”, nhấn tương tác để cầm cuốc, nhấn lần nữa để xới. Bỏ dụng cụ bằng X hoặc ×. Bạn vẫn tự chọn giống, xác nhận nhổ và mua bán.
- Khi thu sữa hoặc len, giữ giỏ trên cùng con vật đến khi thanh tiến độ đầy. Nhả sớm hoặc nhìn đi để ngắt khi đang giữ. Nếu bật chế độ bật/tắt, nhấn lần nữa để dừng. Giỏ thêm rau sau khi lưu thành công.
- Có thể bật/tắt đèn và xem thông tin. Từ 05 đã mở giao dịch tại quầy.

## Phase 02 · Làm vườn

Từ hiên đi thẳng tới đường ngang, rẽ phải, qua biển Vườn rau rồi nhìn xuống hai hàng đầu (ô 01–12). Nhắm tâm vào luống trong tầm 2,5 m. Sau khi chọn dụng cụ, nhấn E, nhấp chuột trái hoặc chạm nút tương tác bên phải.

- Dùng cuốc (2) để xới đất. Chọn túi hạt (3), chạm tên giống hoặc nhấn tiếp 3 để đổi giống hoặc phân bón, từ 06 có đủ tám giống. Sau khi gieo có thể bón một lần cho cả đời cây.
- Dùng bình tưới (4). Giữ E, chuột trái khi đang nhắm luống hoặc nút tương tác và di chuyển dọc luống để tưới liên tục. Đất khô dưới 20% làm cây lớn chậm. Mỗi lượt tưới thêm 40 điểm ẩm.
- Dùng giỏ (5) để hái. Xà lách và cà rốt để lại đất đã xới. Cà chua cho tối đa ba lứa. Chọn tay (1) nếu muốn nhổ cây, cần xác nhận trước khi mất cây.
- I hoặc Tạm dừng để xem túi, đổi tốc độ canh tác 1×, 2×, 4× hay bật tắt âm dụng cụ. Thời gian còn lại ước tính theo tốc độ và độ ẩm hiện tại. Tạm dừng, chuyển thẻ hoặc đóng trang đều dừng tiến trình.
- Cây và túi lưu chung trong IndexedDB theo địa chỉ web và hồ sơ trình duyệt. Bản hiện tại trở về hiên khi tải lại. [Kế hoạch D118](docs/DECISIONS.md#d118) chuyển đầu phiên sang giường từ 09.8C và giữ nút về hiên. Chơi trong một thẻ. Nếu không đọc hoặc ghi được dữ liệu, game báo lỗi và dừng làm vườn.

## Phase 03 · Sân gà

Đi tiếp theo đường ngang qua vườn rau, rẽ vào lối có biển Nhà gà. Dùng tâm ngắm và E, nhấp chuột trái hoặc chạm nút bàn tay. Các thao tác chăm gà dùng được với mọi ô dụng cụ.

- Cổng gỗ trượt sang bên khi mở. Khi gà đang ra bãi cỏ, hãy đợi cả đàn vào sân rồi mới khép cổng.
- Nhìn xuống máng có biển Thóc hoặc Nước để châm thêm. Mỗi máng có số phần miễn phí bằng số con đang nuôi của loài đó. Đàn gà sẽ tự đến khi cần.
- Nhìn gần Bơ, Mơ hoặc Mè để xem tên, hành vi, nhu cầu và số trứng. Vuốt ve tăng 5 điểm gắn bó, cách nhau 60 giây chơi cho mỗi con. Gà đang ngủ cần yên tĩnh.
- Trong nhà gà, nhắm vào chổi rơm cuối phòng để dọn chuồng. Nhặt trứng ở hai ổ rơm. Mỗi con thường đẻ một quả sau 8 phút nông trại và giữ được hai quả. Túi đầy thì trứng ở lại trong ổ. Mở túi bằng I hoặc Tạm dừng.
- Nhu cầu và sản lượng dùng cùng tốc độ 1×, 2× hoặc 4× với vườn. Gà không mất gắn bó, không ốm hay chết khi thiếu chăm sóc. Lúc đóng game không có thay đổi nào theo thời gian offline.

## Phase 04 · Câu cá

Từ hiên nhà đi thẳng tới đầu bến hoặc chọn một khoảng trống sát bờ. Chọn cần bằng phím 6 hoặc chạm biểu tượng cần câu.

- Nhìn về hồ. Giữ chuột trái, E hoặc nút **Ném** tối đa 1,5 giây để lấy lực. Kéo chuột hoặc vuốt vùng trống để chỉnh hướng. Thả khi đường chấm và khoảng cách phù hợp. Cảnh báo vướng bờ nghĩa là cần đổi hướng hoặc chọn điểm khác.
- Chờ phao chìm và tín hiệu **Cá cắn** rồi nhấn lại trong 4 giây. Giữ để kéo, nhả khi cá giật mạnh. Giữ độ căng trong khoảng 20–80%. Dây quá căng 2 giây sẽ đứt, quá chùng 3 giây cá sẽ tuột. Chuột phải hoặc × thu cần. Đổi dụng cụ sẽ hủy lượt đang câu.
- Mở tạm dừng để bật hỗ trợ câu hoặc giảm rung. Hỗ trợ cho 7 giây giật cần, gấp đôi thời gian cứu dây và giữ nguyên thành tích. Tốc độ canh tác không ảnh hưởng câu cá.
- Mỗi lần bắt ghi kỷ lục ngay. Chọn **Giữ cá** để đưa vào túi hoặc **Thả cá** để trả về hồ. Túi đầy vẫn giữ cá chờ quyết định. Tab hoặc nút sổ mở nhật ký. Tải lại giữ kết quả đã ghi, kết thúc lượt chưa bắt được cá.

## Phase 05 · Túi, kho và quầy

- Nhấn **I**, chạm biểu tượng túi hoặc tương tác với thùng gỗ trong kho. Chọn ngăn nguồn, món và số lượng rồi cất hoặc lấy. Mỗi thẻ gộp các chồng cùng loại. Túi có 24 ô, kho có 48 ô, mỗi ô chứa 99 đơn vị. Chọn hạt hoặc phân trong túi rồi **Trang bị** để dùng ô 3. Sáu dụng cụ luôn có sẵn.
- Từ hiên đi về phía hồ, rẽ trái tới mái bạt sọc. Nhắm quầy rồi nhấn **E** hoặc chạm nút tương tác. Chọn **Mua vật tư** hoặc **Bán từ túi**. Xem tổng tiền trước khi nhấn mua hoặc bán. Chuyển đồ trong kho về túi trước khi bán. Sổ cá vẫn giữ kỷ lục sau khi bán.
- Nếu túi đầy khi bắt cá, chọn **Cất đồ vào kho** rồi quay lại giữ cá. Nếu hết hạt trong cả hai ngăn, hết cây và còn dưới 4 xu, có thể nhận 3 hạt xà lách miễn phí trong túi hoặc tại quầy khi túi còn chỗ. Hạt không bán lại được.
- Vào **Tạm dừng → Lưu & khôi phục** để lưu ngay, xuất hoặc nhập JSON, khôi phục hoặc tạo nông trại mới. Bản trước khi thay thế được giữ riêng qua các lần tự lưu. Tệp xuất chỉ chứa nông trại. Cài đặt ở lại trên máy. Khi báo lỗi, xuất dữ liệu trước khi thay thế. Nếu thẻ khác đang quản lý nông trại, đóng thẻ đó và tải lại. Chờ xác nhận lưu trước khi đóng trang.

## Phase 06 · Vườn mở rộng, nhà kính và đồng cỏ

- Bắt đầu với 24 ô ngoài trời và ba giống có sẵn. Ở quầy ven đường, chọn **Mua vật tư** để xem giá, số lứa và thời gian của tám giống. Cà chua và dâu tây ra thêm hai lứa. Bí đỏ cần hơn 20 phút, nên hãy tưới thêm nếu muốn giữ tốc độ tối đa.
- Chọn **Mở rộng** để mua hai khu đất cạnh sân gà, mỗi khu 12 ô. Nhà kính phía sau vườn mở riêng với 200 xu. Có thể dùng bình tưới từng ô hoặc nhắm van màu cam ở cuối lối gỗ để tưới cả 12 ô đã xới. Nhà kính khô chậm hơn và không nhận nước mưa.
- Vịt ở ao nhỏ cạnh sân gà. Để nuôi dê, cừu hoặc bò, mở chuồng trước khi mua con giống. Theo đường vòng bên trái kho đến đồng cỏ. Nhắm máng để thêm thức ăn hoặc nước, dùng chổi dưới mái để thay rơm. Xem tên, mức gắn bó và sản phẩm đã thu ở **I → Đàn vật nuôi**.
- Trứng nằm trong ổ rơm. Để vắt sữa hoặc xén len, chọn **Giỏ tre (5)** rồi nhắm vào con vật. Giữ E, chuột trái hoặc nút tương tác trong 2 giây với dê và bò, 3 giây với cừu. Nhả sớm hay rời mục tiêu sẽ dừng thao tác. Khi túi đầy, sản phẩm vẫn ở nguồn. Mỗi con giữ được hai lứa.
- Game nâng bản lưu Farm Retreat cũ lên world v5 ngay trong trình duyệt. Bản game cũ không đọc được v5.

## Kiểm tra

Runner phân bổ kiểm thử giữa [Cloud và máy thật](docs/CLOUD_DEVELOPMENT.md). Xem `machine`, `allocation` và lệnh bàn giao trong `test:report`. Kiểm danh sách mẫu bằng `npm run test:simulate`. Trên Windows cùng nguồn dùng `npm run test:hardware -- --queue test-results/hardware-water01.json --workers 1`, thay tên tệp theo hồ sơ. Không dùng Playwright thô để bỏ qua cơ chế bảo vệ.

Theo [D80 và D108](docs/TEST_STRATEGY.md), dùng cùng `--session <mã>` trong nhiệm vụ. Khi phát triển dùng `test:dev` hoặc `test:targeted`. Đến nghiệm thu mới chạy cặp lệnh dưới đây. Sau sửa tiếp xem plan delta và dùng `test:delta`. Tổng hợp bằng `test:report`.

Áp dụng [chiến lược kiểm thử T0–T3](docs/TEST_STRATEGY.md) và [QA](docs/QUALITY_ASSURANCE.md). Xem phạm vi theo Git trước khi chạy. Dùng `-- --task fix` cho sửa nhỏ, `-- --task sub-phase --scope <module>` cho bước con. Khi đóng phase hoặc milestone, chọn `-- --task phase --base <commit trước phase> --scope <modules>` hoặc thay `phase` bằng `milestone`. Tính tác động tích lũy và tái dùng PASS hợp lệ. Chỉ T3 khi thay đổi kiến trúc lõi rủi ro cao, không xác định đủ ảnh hưởng, chuẩn bị phát hành chính thức hoặc người dùng yêu cầu. Báo lý do trước khi chạy.

```sh
npm run test:plan
npm run test:changed
```

Playwright tự mở Vite preview tại 127.0.0.1:4173 sau build. Lệnh theo tier lưu ảnh riêng trong `test-results/run-*`. Khi cần chạy thủ công, `npm test` chạy toàn bộ Vitest, `npm run test:e2e` chạy Chromium và `npm run test:desktop` chạy phần Chrome/Edge đã cấu hình trên dist. Cần cài browser tương ứng. `tests/capture.mjs` ghi vào ảnh cũ, không dùng cho hồi quy thường lệ. Xem [ảnh Phase 04](docs/evidence/04/) và [Phase 05](docs/evidence/05/).

## Quy trình theo phase

1. Đọc [AGENTS](AGENTS.md), [PROGRESS](docs/PROGRESS.md), [bàn giao](PROJECT_HANDOVER.md) và đúng file được giao trong [danh mục](docs/ROADMAP.md). Xác minh gate trước, baseline và thay đổi cục bộ.
2. Dùng prompt trong file phase. Xem [06A](phases/06a-player.md), [06B](phases/06b-interaction.md) và chờ giao bước tiếp theo. Không tự chạy phase khác.
3. Kiểm [QA chung](docs/QUALITY_ASSURANCE.md), [ngân sách](docs/PERFORMANCE_BUDGET.md) và bằng chứng theo AC. Cập nhật hồ sơ và dừng.

## Đọc theo nhu cầu

- [Thiết kế](docs/GAME_DESIGN.md) và [kỹ thuật](docs/TECHNICAL.md) tách định hướng khỏi hệ thống đã xây. Luật chi tiết nằm tại [vườn](docs/FARMING.md), [đàn](docs/ANIMALS.md), [câu](docs/FISHING.md), [đời sống](docs/LIFE_ECONOMY.md), [hai đồng hồ](docs/TIME_WEATHER.md). Balance cần playtest, reference/fishing chỉ để đối chiếu.
- [Người chơi](docs/PLAYER_EXPERIENCE.md), [tương tác](docs/WORLD_INTERACTION.md), [ma trận](docs/INTERACTION_MATRIX.md) và [animation](docs/ANIMATION.md) quy định hành vi đích.
- [UX và âm](docs/UX_ART.md), [art](docs/ART_DIRECTION.md), [góc chụp](docs/VISUAL_QUALITY.md), [rendering](docs/RENDERING.md) và [UI](docs/UI_DESIGN_SYSTEM.md) quy định chất lượng.
- [Quyết định](docs/DECISIONS.md), [vấn đề mở](docs/KNOWN_ISSUES.md) và [asset](docs/ASSET_MANIFEST.md) ghi lịch sử, nguồn và giới hạn.
