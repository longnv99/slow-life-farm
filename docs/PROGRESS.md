# Progress — Lakeside Farm Retreat
| Phase | Status | Evidence |
|---|---|---|
| 00 Project Initialization & Foundation | DONE | 14/12/2026 · INIT-01–05 PASS · 16 unit, 16 browser · [Ảnh](evidence/00/) |
| 01-world | NOT STARTED | — |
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
