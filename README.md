# SLOW LIFE — Lakeside Farm Retreat
A little farm. A quiet lake. A slower life.

**Development Kit 1.1** · [Bàn giao](PROJECT_HANDOVER.md) · [Audit 15 nhóm](docs/PROJECT_AUDIT.md) · [Roadmap](docs/ROADMAP.md) · [Nghiệm thu](docs/ACCEPTANCE.md) · [Tiến độ](docs/PROGRESS.md)

**Ứng viên cá nhân 12A · PARTIAL** · [Hotfix và QA](docs/evidence/11/hotfix/README.md) · [Báo cáo tối ưu](docs/evidence/11/README.md) · [Ghi chú bản dựng và checklist](docs/evidence/12A/README.md). Mô phỏng nông trại 3D góc nhìn thứ nhất. Tiến trình nằm trong trình duyệt. Chưa phát hành công khai, chưa nghiệm thu phần cứng. Phiên bản 1.1 thuộc bộ tài liệu.

## Chạy tại máy

Dùng Node.js 22.13 trở lên (Cloud dùng 24.22.3), npm 11, trình duyệt có WebGL 2 và cho phép lưu IndexedDB. Từ thư mục dự án chạy

```sh
npm ci
npm run build
node docs/evidence/12A/package.mjs
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Mở http://127.0.0.1:4173/ và giữ terminal mở. Dùng `npm run dev` khi phát triển. Nếu chỉ có gói dist, giải nén rồi chạy `python3 -m http.server 4173 --bind 127.0.0.1 --directory dist` tại thư mục chứa dist. Không mở index.html trực tiếp. Dùng Ctrl+C để dừng sau khi lưu. Game không cần tài khoản. Khi mở lại vẫn cần máy chủ trả tệp. Mặc định game hỏi Open-Meteo về Đà Lạt. Vị trí địa phương cần bạn cấp quyền. Nếu không cấp vị trí hoặc mất mạng, dùng lựa chọn thời tiết trong game.

## Chơi lần đầu

Trên điện thoại, xoay ngang để mở menu và chơi. Khi xoay dọc, game tạm dừng và giữ nguyên cảnh. Xoay ngang để tiếp tục. Nếu bạn đã chọn Tạm dừng, hãy nhấn Tiếp tục khi sẵn sàng.

Chọn **Chơi mới** khi chưa có dữ liệu hoặc **Tiếp tục** để mở nông trại. Bắt đầu bên giường, ra hiên hoặc dùng **Đặt lại góc nhìn**. Thử cuốc → hạt → nước → giỏ rồi mang rau đến quầy. Có thể làm bếp, trang trí nhà và xem thành quả trong nhật ký. Trong Cài đặt chọn đồ họa **Tự động** hoặc cố định **Thấp / Vừa / Cao**. Nếu không có WebGL 2, kiểm tra tăng tốc đồ họa hoặc dùng máy hỗ trợ trước khi mở lại.

Bản đồ 150 × 150 m. Từ hiên nhà đi thẳng ra bến, rẽ trái tới quầy và kho, rẽ phải tới vườn, nhà kính và sân gà. Đường mòn quanh hồ đi được cả hai chiều.

- Dùng WASD, Shift để chạy, Space để nhảy, kéo chuột để nhìn. Để dùng Mouse Look, chọn **Nhìn tự do** trong **Góc nhìn bằng chuột**, nhấp vào cảnh để khóa con trỏ, Esc để thả. Nhắm vào đèn, bảng chỉ dẫn, ô đất hoặc vật dụng trong tầm 2,5 m rồi nhấn E hoặc nhấp chuột trái. Phím 1–6 chọn dụng cụ, chuột phải về tay trống.
- Trên màn hình cảm ứng (Mobile V3.3) mở **Tiện ích** để xem các nút phụ, dùng cần trái, vuốt để nhìn, giữ **Chạy** để tăng tốc, chạm bàn tay để tương tác, mũi tên để nhảy và dấu × để bỏ chọn. Chạm trực tiếp ô trên thanh dụng cụ.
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
- Cây và túi lưu chung trong IndexedDB theo địa chỉ web và hồ sơ trình duyệt. Chơi trong một thẻ. Nếu không đọc hoặc ghi được dữ liệu, game báo lỗi và dừng làm vườn.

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

## Sao lưu, phục hồi và quay lại bản cũ

1. Chỉ mở một thẻ. Trước khi cập nhật, đổi máy, địa chỉ, cổng, giao thức hoặc hồ sơ, vào **Tạm dừng → Lưu & khôi phục → Lưu ngay**. Chờ “Đã lưu nông trại”, **Xuất bản lưu** và giữ hai bản JSON có ngày ở nơi riêng. Giữ cả gói game đã dùng. Không xóa dữ liệu trang. localhost và 127.0.0.1 có kho riêng.
2. Ở hồ sơ thử riêng, vào game, mở **Nhập bản lưu**, chọn JSON, kiểm tra thời gian và tiền trước **Xác nhận thay thế**. Nếu khác, **Hủy**. Sau khi tải lại chọn **Tiếp tục**, kiểm tra vườn, đàn, xu, túi, kho và nhật ký. Cài đặt v1 lưu riêng máy. Không có đồng bộ hay gộp tiến trình.
3. Khi lỗi, xuất dữ liệu lỗi trước. Đóng thẻ trùng, kiểm tra quyền và dung lượng. **Bản lưu liền trước** là bản luân phiên. **Bản trước khi thay thế** dùng để hoàn tác lần thay gần nhất, có thể bị thay ở lần nhập tiếp. Giữ JSON ngoài trình duyệt.
4. Khi quay lại, xuất cả tiến trình mới nhất trước, dừng máy chủ, giữ nguyên kho gốc. Phục vụ trọn gói cũ trên cổng hoặc hồ sơ khác. Chỉ nhập bản tương thích đã sao lưu trước cập nhật. Ứng viên này đọc Farm Retreat v1–6 và ghi world v6. Bản cũ có thể từ chối schema mới. Không sửa số phiên bản trong JSON. Nếu kiểm tra thất bại, dừng và mở lại gói mới ở địa chỉ ban đầu.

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
