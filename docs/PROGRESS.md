# Progress — Lakeside Farm Retreat
| Phase | Status | Evidence |
|---|---|---|
| 00 Project Initialization & Foundation | DONE | 14/12/2026 · INIT-01–05 PASS · 16 unit, 16 browser · [Ảnh](evidence/00/) |
| 01 Farm World & Interaction | DONE | 14/12/2026 · WORLD-01–03 PASS, WORLD-04 UNVERIFIED đến Phase 04 · 34 unit, 20 browser · [Ảnh](evidence/01/) |
| 02-farming | NOT STARTED | — |
| 03-animals | NOT STARTED | — |
| 04 Fishing System Development | NOT STARTED | — |
| 05-inventory | NOT STARTED | — |
| 06-farm-depth | NOT STARTED | — |
| 07-homestead | NOT STARTED | — |
| 08-environment | NOT STARTED | — |
| 09-visuals | NOT STARTED | — |
| 10-ux | NOT STARTED | — |
| 11-qa | NOT STARTED | — |
| 12-release | NOT STARTED | — |

Mỗi lần cập nhật ghi ngày, commit, AC, lệnh, kết quả, blocker, next task. Không đánh dấu DONE khi chưa có evidence.

## Phase 00 · Project Initialization & Foundation · 14/12/2026

Baseline trước triển khai gồm 33 tệp Markdown, trong đó có 4 tệp reference/fishing được giữ nguyên. Không có source, asset, lockfile, script, build hoặc screenshot để chạy so sánh. `git status --short --branch` trả về `not a git repository`. Không tạo commit, không deploy. Dùng Node 22.14.0, npm 11.6.4 và Windows.

| AC | Kết quả | Minh chứng |
|---|---|---|
| INIT-01 | PASS | [Kiến trúc](TECHNICAL.md), [quyết định](DECISIONS.md), [manifest](ASSET_MANIFEST.md) và baseline trên |
| INIT-02 | PASS | Typecheck, lint, Vitest, Vite build, Vite dev và preview chạy được |
| INIT-03 | PASS | Kiểm tra 30/60/90/144 FPS bằng thời gian giả lập, tick 60/4/1 Hz, giới hạn 5 bước, drag, WASD, stick và swipe đồng thời, pointercancel, reset, blur và visibilitychange |
| INIT-04 | PASS | Kiểm tra namespace, snapshot, revision, lỗi schema, migration, reload cài đặt camera và giữ nguyên dữ liệu hỏng |
| INIT-05 | PASS | WebGL2 hiển thị trong 6 viewport, kiểm tra ma trận camera, fallback thiếu WebGL2, mất context và tải lại, fullscreen |

### Kết quả lệnh

| Lệnh | Kết quả |
|---|---|
| `npm run typecheck`, `npm run lint` | PASS, exit 0, không có lỗi hay cảnh báo ESLint |
| `npm test` | PASS 16/16, 3 file Vitest |
| `npm audit --audit-level=high` | 0 lỗ hổng do npm báo tại thời điểm chạy |
| `npm run build` | PASS, dist tĩnh. Chunk Lake 928,40 kB minify / 246,63 kB gzip (`Lake-Dakd4vcf.js`), cảnh báo vượt ngưỡng 500 kB |
| `npm run test:e2e`, `npm run test:desktop` | 12/12 Chromium và 4/4 Chrome/Edge sau khi sửa favicon |
| `npx playwright test` | PASS 16/16 trên build cuối sau khi chuyển shadow map sang PCF |
| Vite createServer và preview qua Node + Playwright Chrome | PASS cả hai, WebGL 2 có chương trình shader hoạt động, không lỗi console. Cảnh báo THREE.Clock và bỏ bước khi khởi tạo ở dev được ghi trong KNOWN_ISSUES |

### Môi trường và ảnh từ dist

- Chromium 160.0.8195.19 headless dùng ANGLE SwiftShader. [1920×1080](evidence/00/1920x1080.png), [1366×768](evidence/00/1366x768.png), [1024×768](evidence/00/1024x768.png). Giả lập cảm ứng [844×390](evidence/00/844x390.png), [667×375](evidence/00/667x375.png), [390×844](evidence/00/390x844.png).
- [Chrome 158.0.8127.108](evidence/00/chrome-1366x768.png) và [Edge 159.0.4402.55](evidence/00/edge-1366x768.png) headless dùng ANGLE D3D11 trên Intel Iris Xe. Mỗi trình duyệt kiểm tra cảnh ở 1366×768 và luồng camera, pause, cài đặt rồi reload.
- Đo nhanh Chrome preview, 1366×768, DPR 1, đứng yên ở vị trí đầu. Sau 1,5 giây làm nóng, 569 khoảng requestAnimationFrame trong 10 giây cho trung vị 59,9 FPS và p95 16,8 ms. Tổng transferSize trang và tài nguyên 320.278 B. Đây là nhịp trình duyệt của cảnh thử, chưa phải benchmark QA-01.
- UNVERIFIED trên Android/iOS thật, performance stress, farm clock gameplay, save world và FSM câu cá. Các mục này chưa có trong Phase 00. [Vấn đề còn theo dõi](KNOWN_ISSUES.md).

### Tệp được tạo hoặc thay đổi

- Công cụ và entry gồm `.gitignore`, `package.json`, `package-lock.json`, `index.html`, `public/lake.svg`, `tsconfig.json`, `eslint.config.js`, `vite.config.ts`, `playwright.config.ts`.
- Mã trong `src/` gồm `config.ts`, `main.tsx`, `core/{loop,preview}.ts`, `input/{browser,input}.ts`, `persistence/{save,settings}.ts`, `render/{Lake,Deck}.tsx`, `render/{shore,sky}.ts`, `ui/App.tsx` và `ui/style.css`.
- Kiểm thử trong `tests/unit/{input,loop,save}.test.ts`, `tests/browser/scene.spec.ts` và 8 ảnh trong `docs/evidence/00/`.
- Tài liệu gồm AGENTS.md, README.md, phases/{00-audit,01-world,04-fishing}.md và docs/{GAME_DESIGN,TECHNICAL,ROADMAP,ACCEPTANCE,FISHING,PROGRESS,DECISIONS,KNOWN_ISSUES,ASSET_MANIFEST}.md.

Dừng tại gate 00, chờ xác nhận trước Phase 01. Đề xuất kiểm tra tỷ lệ và tuyến đi bộ trên mặt bằng 150×150 m, sau đó nối collision, raycast và hotbar vào input chung. Chưa triển khai các phần này.

## Phase 01 · Farm World & Interaction · 14/12/2026

Trạng thái DONE theo gate hiện tại. Baseline Git `d0246ab`, cây làm việc sạch khi bắt đầu. Đã chạy lại Phase 00 trên Node 22.14.0, npm 11.6.4, Windows. Typecheck, lint, 16/16 unit, build và 16/16 Playwright đều PASS. Giữ nguyên ảnh Phase 00, persistence, loop, reference và lockfile. Sau báo cáo, chủ dự án cho phép commit Phase 01 và push lên `origin/main`. Không deploy.

| AC | Kết quả | Cách kiểm tra và kết quả |
|---|---|---|
| WORLD-01 | PASS | Dùng travel với mặt bằng thật, đi từ hiên đến 9 đích, dọc mọi nhánh đường và quanh hồ hai chiều. Kiểm tra mép bến, đi từ đường vòng vào bờ, bốn biên, trượt theo tường và nhảy. Không xuyên hoặc rơi trong các ca này. [Test](../tests/unit/world.test.ts) |
| WORLD-02 | PASS trên giả lập | Chromium CDP giữ joystick, vuốt và chạm nút thứ ba để tắt đèn. Kiểm tra đổi dụng cụ, cancel, dừng sau pointercancel và reset. Kiểm tra ma trận camera trong WebGL, không dùng API dịch chuyển nội bộ. [Test](../tests/browser/scene.spec.ts) |
| WORLD-03 | PASS | Đường nối được các khu trong mục tiêu 60 giây, xoay tự do, giới hạn pitch, chỉnh độ nhạy, dừng và reset. Nhắm đúng cả 24 ô trong tầm 2,5 m, kiểm tra che khuất và đặt lại slot. Khoảng nước thẳng trước bến liên tục từ 3 đến 25 m. [Ảnh](evidence/01/) |
| WORLD-04 | UNVERIFIED | Đặc tả 01 hoãn regression đến khi có FSM ở Phase 04. Kiểm tra hành lang mặt nước chỉ xác nhận hình học. |

### Lệnh và evidence

| Lệnh | Kết quả thực |
|---|---|
| `npm run typecheck`, `npm run lint` | PASS, exit 0. Đã khai báo đúng môi trường Node và trình duyệt của script chụp ảnh sau lỗi no-undef |
| `npm test` | PASS 34/34 trong 4 file, gồm hợp đồng save và hồi quy input, fixed loop |
| `npm run build` | PASS. Vite tạo `Lake-AjfcDK1d.js` 944,45 kB / gzip 253,68 kB. Cảnh báo chunk >500 kB |
| `npx playwright test` | PASS 20/20 trên dist. Chromium 160.0.8195.19 có 14 ca, Chrome 158.0.8127.108 và Edge 159.0.4402.55 mỗi trình duyệt 3 ca. WebGL2 ANGLE D3D11 Intel Iris Xe. Giữ kiểm tra WebGL fallback, context loss/reload, fullscreen, focus, settings. Lần đầu với GPU 19/20, sửa lỗi 667×375 rồi kiểm tra lại |
| `node tests/capture.mjs` | Chrome headless qua Vite preview, chụp hành trình từ input, đo bằng requestAnimationFrame và đếm bốn lệnh draw WebGL2. [Số đo gốc](evidence/01/metrics.json) |

Thời gian đi ước tính từ độ dài tuyến đã kiểm tra chia cho 2,65 m/s, không chạy, không cộng thời gian quay hoặc dừng xem. Nhà 2,26 s, quầy 6,19 s, bến 6,42 s, vườn 9,06 s, kho 12,11 s, nhà kính 14,34 s, sân và chuồng 16,64 s, đồng cỏ 19,76 s, ghế phía bắc 38,34 s. Có thể in lại bằng `npx vitest run tests/unit/world.test.ts --reporter=verbose --disableConsoleIntercept`.

- Cảnh chơi ở 1366×768 trên Chrome gồm [bến](evidence/01/dock.png), [nhìn về nhà](evidence/01/cabin.png), [tắt đèn](evidence/01/lantern.png), [vườn](evidence/01/garden.png), [nhắm ô đất](evidence/01/plot.png), [kho](evidence/01/storage.png), [bàn dụng cụ](evidence/01/workbench.png), [sân gà](evidence/01/yard.png).
- Ảnh viewport Chromium gồm [1920×1080](evidence/01/1920x1080.png), [1366×768](evidence/01/1366x768.png), [1024×768](evidence/01/1024x768.png), [844×390](evidence/01/844x390.png), [667×375](evidence/01/667x375.png), [390×844](evidence/01/390x844.png). Đối chiếu [Chrome](evidence/01/chrome-1366x768.png) và [Edge](evidence/01/edge-1366x768.png).

### Số đo Chrome, 1366×768, DPR 1

Sau khi có draw call, đợi thêm 2,5 s trước khi đo. Tổng transferSize cho navigation và resource là 331.336 B. Khoảng frame tính theo requestAnimationFrame của trình duyệt. Draw call tính cả lượt phản chiếu nếu có.

| Cảnh | Khoảng frame | FPS trung vị / trung bình | p95 ms | Draw trung vị / cao nhất |
|---|---|---|---|---|
| Hiên, 10 s | 600 | 59,9 / 60,0 | 16,8 | 47 / 85 |
| Đi ra bến, 6 s | 360 | 59,9 / 60,0 | 16,9 | 68 / 85 |
| Trên bến, 10 s | 586 | 59,9 / 58,6 | 17,0 | 27 / 44 |

### Thay đổi và giới hạn

- Mã gồm `src/config.ts`, `core/preview.ts`, `input/{browser,input}.ts`, `world/{layout,navigation,interaction}.ts`, `render/{Lake,Deck}.tsx`, `render/{batch,structures,terrain,nature,shore}.ts`, `ui/{App.tsx,style.css}` dưới src.
- Công cụ và kiểm thử gồm `playwright.config.ts`, `tests/unit/{input,world}.test.ts`, `tests/browser/scene.spec.ts`, `tests/capture.mjs`, `docs/evidence/01/`.
- Hồ sơ gồm README, TECHNICAL, PROGRESS, [DECISIONS D12–15](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md).
- Không có blocker của WORLD-01–03. Android/iOS thật, stress QA-01, save world, farm clock gameplay và câu cá còn UNVERIFIED. Đồ họa hiện tại cần duyệt, đặc biệt tán thông gần và độ sáng kho. Chưa triển khai trồng, nuôi hay giao dịch. Dừng sau Phase 01, chờ đánh giá trước khi nhận Phase 02.
