# SLOW LIFE — Lakeside Farm Retreat
A little farm. A quiet lake. A slower life.

Dự án greenfield, mô phỏng nông trại 3D góc nhìn thứ nhất trên web. Xây mới toàn bộ bằng React, TypeScript, Vite, Three.js và R3F. Không yêu cầu mã nguồn hoặc dữ liệu Fishing Retreat.
## Chạy tại máy

Dùng Node 22.14 và npm 11 như môi trường kiểm thử. Cần WebGL 2. Chạy `npm ci` rồi `npm run dev`. Dùng địa chỉ Vite in ra trong terminal.

Phase 01 mở bản đồ 150 × 150 m. Từ hiên nhà đi thẳng ra bến, rẽ trái tới quầy và kho, rẽ phải tới vườn, nhà kính và sân gà. Đường mòn quanh hồ đi được cả hai chiều.

- Dùng WASD, Shift để chạy, Space để nhảy, kéo chuột để nhìn. Nhắm vào đèn, bảng chỉ dẫn, ô đất hoặc vật dụng trong tầm 2,5 m rồi nhấn E hoặc nhấp chuột trái. Phím 1–6 chọn dụng cụ, chuột phải về tay trống.
- Trên màn hình cảm ứng dùng cần trái, vuốt để nhìn, chạm bàn tay để tương tác, mũi tên để nhảy và dấu × để bỏ chọn. Chạm trực tiếp ô trên thanh dụng cụ.
- H hoặc nút mắt ẩn/hiện giao diện. Mũi tên vòng đưa người chơi về hiên. Esc mở tạm dừng và độ nhạy camera. Game tự dừng khi mất focus.
- Có thể bật/tắt đèn và xem thông tin. Chưa có vật nuôi, câu cá hoặc giao dịch.

## Phase 02 · Làm vườn

Từ hiên đi thẳng tới đường ngang, rẽ phải, qua biển Vườn rau rồi nhìn xuống hai hàng đầu (ô 01–12). Nhắm tâm vào luống trong tầm 2,5 m. Sau khi chọn dụng cụ, nhấn E, nhấp chuột trái hoặc chạm nút tương tác bên phải.

- Dùng cuốc (2) để xới đất. Chọn túi hạt (3), chạm tên giống hoặc nhấn tiếp 3 để đổi giữa xà lách, cà rốt, cà chua và phân bón. Sau khi gieo có thể bón một lần cho cả đời cây.
- Dùng bình tưới (4). Giữ E, chuột trái khi đang nhắm luống hoặc nút tương tác và di chuyển dọc luống để tưới liên tục. Đất khô dưới 20% làm cây lớn chậm. Mỗi lượt tưới thêm 40 điểm ẩm.
- Dùng giỏ (5) để hái. Xà lách và cà rốt để lại đất đã xới. Cà chua cho tối đa ba lứa. Chọn tay (1) nếu muốn nhổ cây, cần xác nhận trước khi mất cây.
- I hoặc Tạm dừng để xem túi, đổi tốc độ canh tác 1×, 2×, 4× hay bật tắt âm dụng cụ. Thời gian còn lại ước tính theo tốc độ và độ ẩm hiện tại. Tạm dừng, chuyển thẻ hoặc đóng trang đều dừng tiến trình.
- Cây và túi lưu chung trong IndexedDB theo địa chỉ web và hồ sơ trình duyệt. Khi quay lại, người chơi ở hiên nhà. Chơi trong một thẻ. Nếu không đọc hoặc ghi được dữ liệu, game báo lỗi và dừng làm vườn.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

Playwright tự mở bản build qua Vite preview tại 127.0.0.1:4173. Chạy lại build sau khi sửa code. Ảnh được ghi vào [docs/evidence/02](docs/evidence/02). Khi có Chrome và Edge trên máy, dùng thêm `npm run test:desktop`. Để xem bản build thủ công dùng `npm run preview`. Chạy riêng `npx playwright test tests/browser/farm.spec.ts --project=chromium` để xem các ca trồng trọt, gồm một vụ xà lách 4× theo thời gian chơi. Script `tests/capture.mjs` dùng riêng cho hành trình Phase 01 và ghi vào thư mục ảnh cũ.

## Quy trình theo phase
1. Đọc AGENTS.md và docs/PROGRESS.md. Kiểm tra gate của phase được giao.
2. Prompt: “Đọc AGENTS.md, docs/PROGRESS.md và phases/00-audit.md. Triển khai đúng phase, chạy test, cập nhật hồ sơ, dừng tại gate.”
3. Mỗi phase một session hoặc chia task theo module. Duyệt gameplay và ảnh trước khi chuyển phase. Không chạy tất cả cùng lúc.
4. Khi cần sửa, giao ID acceptance và phạm vi file; không yêu cầu viết lại toàn bộ game.
## Tài liệu
- GAME_DESIGN: trải nghiệm, bản đồ, phạm vi; FARMING, ANIMALS, FISHING: luật gameplay; LIFE_ECONOMY: vật phẩm, nhà, tiến trình; TIME_WEATHER: hai đồng hồ; UX_ART: giao diện, đồ họa, âm thanh; TECHNICAL: kiến trúc, save, hiệu năng; ACCEPTANCE: ma trận nghiệm thu; ROADMAP: phase; PROGRESS, DECISIONS, ASSET_MANIFEST, KNOWN_ISSUES: hồ sơ sống.
- reference/fishing: bản sao nguyên văn tài liệu cũ để đối chiếu. Luật mới ưu tiên nếu xung đột, Phase 04 phát triển hệ thống câu cá mới.
- Mọi con số balance là giả định thiết kế để playtest, không phải số liệu sinh học. Xem kết quả theo phase trong PROGRESS.
