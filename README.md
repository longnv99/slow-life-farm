# SLOW LIFE — Lakeside Farm Retreat
A little farm. A quiet lake. A slower life.

Dự án greenfield, mô phỏng nông trại 3D góc nhìn thứ nhất trên web. Xây mới toàn bộ bằng React, TypeScript, Vite, Three.js và R3F. Không yêu cầu mã nguồn hoặc dữ liệu Fishing Retreat.
## Chạy tại máy

Dùng Node 22.14 và npm 11 như môi trường kiểm thử. Cần WebGL 2. Chạy `npm ci` rồi `npm run dev`. Dùng địa chỉ Vite in ra trong terminal.

Bản Phase 00 cho phép đi trong phạm vi bến thử bằng WASD hoặc cần cảm ứng, kéo chuột hoặc vuốt để nhìn. Nút mũi tên vòng đưa camera về điểm đầu. Esc hoặc nút tạm dừng mở điều chỉnh độ nhạy. Cảnh tự dừng khi mất focus. Chưa có bản đồ và hoạt động nông trại.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

Playwright tự mở bản build qua Vite preview tại 127.0.0.1:4173. Chạy lại build sau khi sửa code. Ảnh được ghi vào [docs/evidence/00](docs/evidence/00). Khi có Chrome và Edge trên máy, dùng thêm `npm run test:desktop`. Để xem bản build thủ công dùng `npm run preview`.

## Quy trình theo phase
1. Đọc AGENTS.md và docs/PROGRESS.md. Kiểm tra gate của phase được giao.
2. Prompt: “Đọc AGENTS.md, docs/PROGRESS.md và phases/00-audit.md. Triển khai đúng phase, chạy test, cập nhật hồ sơ, dừng tại gate.”
3. Mỗi phase một session hoặc chia task theo module. Duyệt gameplay và ảnh trước khi chuyển phase. Không chạy tất cả cùng lúc.
4. Khi cần sửa, giao ID acceptance và phạm vi file; không yêu cầu viết lại toàn bộ game.
## Tài liệu
- GAME_DESIGN: trải nghiệm, bản đồ, phạm vi; FARMING, ANIMALS, FISHING: luật gameplay; LIFE_ECONOMY: vật phẩm, nhà, tiến trình; TIME_WEATHER: hai đồng hồ; UX_ART: giao diện, đồ họa, âm thanh; TECHNICAL: kiến trúc, save, hiệu năng; ACCEPTANCE: ma trận nghiệm thu; ROADMAP: phase; PROGRESS, DECISIONS, ASSET_MANIFEST, KNOWN_ISSUES: hồ sơ sống.
- reference/fishing: bản sao nguyên văn tài liệu cũ để đối chiếu. Luật mới ưu tiên nếu xung đột, Phase 04 phát triển hệ thống câu cá mới.
- Mọi con số balance là giả định thiết kế để playtest, không phải số liệu sinh học. Xem kết quả theo phase trong PROGRESS.
