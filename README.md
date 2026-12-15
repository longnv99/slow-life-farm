# SLOW LIFE — Lakeside Farm Retreat
A little farm. A quiet lake. A slower life.

Dự án greenfield, mô phỏng nông trại 3D góc nhìn thứ nhất trên web. Xây mới toàn bộ bằng React, TypeScript, Vite, Three.js và R3F. Không yêu cầu mã nguồn hoặc dữ liệu Fishing Retreat.
## Chạy tại máy

Dùng Node 22.14 và npm 11 như môi trường kiểm thử. Cần WebGL 2. Chạy `npm ci` rồi `npm run dev`. Dùng địa chỉ Vite in ra trong terminal.

Phase 01 mở bản đồ 150 × 150 m. Từ hiên nhà đi thẳng ra bến, rẽ trái tới quầy và kho, rẽ phải tới vườn, nhà kính và sân gà. Đường mòn quanh hồ đi được cả hai chiều.

- Dùng WASD, Shift để chạy, Space để nhảy, kéo chuột để nhìn. Nhắm vào đèn, bảng chỉ dẫn, ô đất hoặc vật dụng trong tầm 2,5 m rồi nhấn E hoặc nhấp chuột trái. Phím 1–6 chọn dụng cụ, chuột phải về tay trống.
- Trên màn hình cảm ứng dùng cần trái, vuốt để nhìn, chạm bàn tay để tương tác, mũi tên để nhảy và dấu × để bỏ chọn. Chạm trực tiếp ô trên thanh dụng cụ.
- H hoặc nút mắt ẩn/hiện giao diện. Mũi tên vòng đưa người chơi về hiên. Esc mở tạm dừng và độ nhạy camera. Game tự dừng khi mất focus.
- Có thể bật/tắt đèn và xem thông tin. Chưa mở giao dịch.

## Phase 02 · Làm vườn

Từ hiên đi thẳng tới đường ngang, rẽ phải, qua biển Vườn rau rồi nhìn xuống hai hàng đầu (ô 01–12). Nhắm tâm vào luống trong tầm 2,5 m. Sau khi chọn dụng cụ, nhấn E, nhấp chuột trái hoặc chạm nút tương tác bên phải.

- Dùng cuốc (2) để xới đất. Chọn túi hạt (3), chạm tên giống hoặc nhấn tiếp 3 để đổi giữa xà lách, cà rốt, cà chua và phân bón. Sau khi gieo có thể bón một lần cho cả đời cây.
- Dùng bình tưới (4). Giữ E, chuột trái khi đang nhắm luống hoặc nút tương tác và di chuyển dọc luống để tưới liên tục. Đất khô dưới 20% làm cây lớn chậm. Mỗi lượt tưới thêm 40 điểm ẩm.
- Dùng giỏ (5) để hái. Xà lách và cà rốt để lại đất đã xới. Cà chua cho tối đa ba lứa. Chọn tay (1) nếu muốn nhổ cây, cần xác nhận trước khi mất cây.
- I hoặc Tạm dừng để xem túi, đổi tốc độ canh tác 1×, 2×, 4× hay bật tắt âm dụng cụ. Thời gian còn lại ước tính theo tốc độ và độ ẩm hiện tại. Tạm dừng, chuyển thẻ hoặc đóng trang đều dừng tiến trình.
- Cây và túi lưu chung trong IndexedDB theo địa chỉ web và hồ sơ trình duyệt. Khi quay lại, người chơi ở hiên nhà. Chơi trong một thẻ. Nếu không đọc hoặc ghi được dữ liệu, game báo lỗi và dừng làm vườn.

## Phase 03 · Sân gà

Đi tiếp theo đường ngang qua vườn rau, rẽ vào lối có biển Nhà gà. Dùng tâm ngắm và E, nhấp chuột trái hoặc chạm nút bàn tay. Các thao tác chăm gà dùng được với mọi ô dụng cụ.

- Cổng gỗ trượt sang bên khi mở. Khi gà đang ra bãi cỏ, hãy đợi cả đàn vào sân rồi mới khép cổng.
- Nhìn xuống máng có biển Thóc hoặc Nước để châm thêm. Mỗi máng chứa ba phần miễn phí. Đàn gà sẽ tự đến khi cần.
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
- Nếu túi đầy khi bắt cá, chọn **Cất đồ vào kho** rồi quay lại giữ cá. Nếu hết hạt trong cả hai ngăn, hết cây và còn dưới 4 xu, có thể nhận 3 hạt xà lách miễn phí trong túi hoặc tại quầy. Hạt không bán lại được.
- Vào **Tạm dừng → Lưu & khôi phục** để lưu ngay, xuất hoặc nhập JSON, khôi phục hoặc tạo nông trại mới. Bản trước khi thay thế được giữ riêng qua các lần tự lưu. Tệp xuất chỉ chứa nông trại. Cài đặt ở lại trên máy. Khi báo lỗi, xuất dữ liệu trước khi thay thế. Nếu thẻ khác đang quản lý nông trại, đóng thẻ đó và tải lại. Chờ xác nhận lưu trước khi đóng trang.

## Phase 06 · Vườn mở rộng, nhà kính và đồng cỏ

- Bắt đầu với 24 ô ngoài trời và ba giống có sẵn. Ở quầy ven đường, chọn **Mua vật tư** để xem giá, số lứa và thời gian của tám giống. Cà chua và dâu tây ra thêm hai lứa. Bí đỏ cần hơn 20 phút, nên hãy tưới thêm nếu muốn giữ tốc độ tối đa.
- Chọn **Mở rộng** để mua hai khu đất cạnh sân gà, mỗi khu 12 ô. Nhà kính phía sau vườn mở riêng với 200 xu. Có thể dùng bình tưới từng ô hoặc nhắm van màu cam ở cuối lối gỗ để tưới cả 12 ô đã xới. Nhà kính khô chậm hơn và không nhận nước mưa.
- Vịt ở ao nhỏ cạnh sân gà. Để nuôi dê, cừu hoặc bò, mở chuồng trước khi mua con giống. Theo đường vòng bên trái kho đến đồng cỏ. Nhắm máng để thêm thức ăn hoặc nước, dùng chổi dưới mái để thay rơm. Xem tên, mức gắn bó và sản phẩm đã thu ở **I → Đàn vật nuôi**.
- Trứng nằm trong ổ rơm. Để vắt sữa hoặc xén len, chọn **Giỏ tre (5)** rồi nhắm vào con vật. Giữ E, chuột trái hoặc nút tương tác trong 2 giây với dê và bò, 3 giây với cừu. Nhả sớm hay rời mục tiêu sẽ dừng thao tác. Khi túi đầy, sản phẩm vẫn ở nguồn. Mỗi con giữ được hai lứa.
- Game nâng bản lưu Farm Retreat cũ lên world v5 ngay trong trình duyệt. Bản game cũ không đọc được v5.

## Kiểm tra

Chạy `npx playwright test tests/browser/inventory.spec.ts --project=chromium` sau khi build để kiểm tra giao dịch, cứu trợ và lưu dữ liệu. [Ảnh Phase 05](docs/evidence/05/).

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

Playwright tự mở bản build qua Vite preview tại 127.0.0.1:4173. Chạy lại build sau khi sửa code. Ảnh hồi quy bản đồ, vườn, sân gà và hồ ghi vào `test-results/`. Chạy riêng `npx playwright test tests/browser/fishing.spec.ts --project=chromium` để kiểm tra vòng đời câu cá. Xem [ảnh và số đo Phase 04](docs/evidence/04). Khi có Chrome và Edge trên máy, dùng thêm `npm run test:desktop`. Để xem bản build thủ công dùng `npm run preview`. Chạy riêng `npx playwright test tests/browser/farm.spec.ts --project=chromium` để xem các ca trồng trọt, gồm một vụ xà lách 4× theo thời gian chơi. Script `tests/capture.mjs` dùng riêng cho hành trình Phase 01 và ghi vào thư mục ảnh cũ.

## Quy trình theo phase
1. Đọc AGENTS.md và docs/PROGRESS.md. Kiểm tra gate của phase được giao.
2. Prompt: “Đọc AGENTS.md, docs/PROGRESS.md và phases/00-audit.md. Triển khai đúng phase, chạy test, cập nhật hồ sơ, dừng tại gate.”
3. Mỗi phase một session hoặc chia task theo module. Duyệt gameplay và ảnh trước khi chuyển phase. Không chạy tất cả cùng lúc.
4. Khi cần sửa, giao ID acceptance và phạm vi file; không yêu cầu viết lại toàn bộ game.
## Tài liệu
- GAME_DESIGN: trải nghiệm, bản đồ, phạm vi; FARMING, ANIMALS, FISHING: luật gameplay; LIFE_ECONOMY: vật phẩm, nhà, tiến trình; TIME_WEATHER: hai đồng hồ; UX_ART: giao diện, đồ họa, âm thanh; TECHNICAL: kiến trúc, save, hiệu năng; ACCEPTANCE: ma trận nghiệm thu; ROADMAP: phase; PROGRESS, DECISIONS, ASSET_MANIFEST, KNOWN_ISSUES: hồ sơ sống.
- reference/fishing: bản sao nguyên văn tài liệu cũ để đối chiếu. Luật mới ưu tiên nếu xung đột, Phase 04 phát triển hệ thống câu cá mới.
- Mọi con số balance là giả định thiết kế để playtest, không phải số liệu sinh học. Xem kết quả theo phase trong PROGRESS.
