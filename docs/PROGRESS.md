# Progress — Lakeside Farm Retreat
| Phase | Status | Evidence |
|---|---|---|
| 00 Project Initialization & Foundation | DONE | 14/12/2026 · INIT-01–05 PASS · 16 unit, 16 browser · [Ảnh](evidence/00/) |
| 01 Farm World & Interaction | DONE | 14/12/2026 · WORLD-01–03 PASS, WORLD-04 UNVERIFIED đến Phase 04 · 34 unit, 20 browser · [Ảnh](evidence/01/) |
| 02 Farming System | DONE | 14/12/2026 · FARM-01–07 PASS trong phạm vi 12 ô ngoài trời, nhà kính hoãn tới 06 · 51 unit, 34 browser · [Ảnh](evidence/02/) |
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

## Phase 02 · Farming System · 14/12/2026

Baseline Git `fa40809` trên main, cây làm việc sạch trước triển khai. Windows, Node 22.14.0, npm 11.6.4. Đã chạy lại Phase 01, typecheck, lint, 34/34 unit, build và 20/20 Playwright đều PASS. Không thay đổi package, lockfile, tọa độ, collision, camera, Player Controller hay ảnh 00/01. Sau báo cáo, chủ dự án yêu cầu commit Phase 02 và push lên `origin/main`. Không deploy hoặc thực hiện Phase 03.

| AC | Kết quả | Bước kiểm tra và thực tế |
|---|---|---|
| FARM-01 | PASS | Dùng cuốc → chọn giống → gieo → tưới và bón → giỏ. Kiểm tra gieo trước xới, gieo chồng, thiếu hạt, bón lặp, hái non, ô 13 và hủy nhổ. Lệnh sai giữ nguyên kho và cây. Nhổ chỉ sau xác nhận. |
| FARM-02 | PASS | So sánh tick 30/60/144 FPS, tốc độ 1×/2×/4×, ngưỡng ẩm 20, đất khô 0,25× và bón +20%. Kiểm tra pause, nạp snapshot cũ và reload không cộng thời gian offline. Xà lách hoàn thành một vụ trong browser. |
| FARM-03 | PASS ngoài trời | Test đầu vào mưa +8, chuyển sang nóng −1,5 và thường −1 điểm/phút, clamp 100. Chỉ 12 ô ngoài trời có mô phỏng. Test đối chứng nhà kính UNVERIFIED, hoãn đúng gate tới Phase 06. Chưa nối thời tiết live. |
| FARM-04 | PASS | Nhấn E hai lần trên xà lách chín rồi reload. Kho +2 và ô về đất đã xới. Chạm đúp trên vụ thật cũng chỉ nhận 2. Kiểm tra snapshot trước và sau giao dịch. |
| FARM-05 | PASS | Xà lách 8 phút cho 2, cà rốt 12 phút cho 3 rồi về đất đã xới. Cà chua 18 phút, hai lần tái sinh 8 phút ở tốc độ chuẩn, mỗi lượt 3 quả, tổng 9. Kiểm tra trước hạn 1 giây và kết thúc lượt 3. |
| FARM-06 | PASS chức năng trên desktop và giả lập | 4 mesh mỗi giống, đổi ở 25/55/100%, cây chín không hỏng. Có phản hồi đất, dụng cụ, hạt, giọt, thu hoạch, HUD và Web Audio. Chọn, giữ tưới và dịch joystick qua hai luống, pointercancel dừng tưới. Độ thoải mái khi chơi dài và điện thoại thật UNVERIFIED. |
| FARM-07 | PASS | 4 ô túi giữ vật tư, 20 ô còn lại có 1.979 xà lách. Thử thêm 2 khi chỉ còn chỗ cho 1, từ chối toàn bộ và giữ cây. Tại 1.978, nhận đủ 2. [Ảnh cảnh báo](evidence/02/full.png). |

### Ảnh và số đo

- **Một vụ liên tục**, Chromium giả lập cảm ứng 844×390. Đi tới vườn qua phím di chuyển, vuốt để nhắm, chạm để xới, gieo xà lách, bón và tưới. Bật 4× qua menu. Tính từ khi tiếp tục, [vừa gieo](evidence/02/live-seeded.png), [nảy mầm sau 24,889 s](evidence/02/live-sprout.png), [đang lớn sau 54,778 s](evidence/02/live-growing.png), [hái được sau 99,505 s](evidence/02/live-mature.png). Độ ẩm từ 40% còn 33%. Dùng Farm Clock thật, không chỉnh đồng hồ hệ thống hay can thiệp thời gian trong game.
- **So sánh ba giống** ở 1366×768. [Đã gieo](evidence/02/seeded.png), [nảy mầm](evidence/02/sprout.png), [đang lớn](evidence/02/growing.png), [chín](evidence/02/mature.png). Playwright nạp các ô do `act` và `advance` tạo trước vào IndexedDB kiểm thử để ba giống ở cùng giai đoạn. Ảnh WebGL từ dist, không chỉnh renderer hay dịch chuyển nội bộ. [Xới đất](evidence/02/till.png), [tưới](evidence/02/water.png), [túi và tốc độ](evidence/02/bag.png), [chọn giống cảm ứng 667×375](evidence/02/touch-seeds.png).
- `npx vitest run tests/unit/plants.test.ts --reporter=verbose --disableConsoleIntercept` PASS 3/3. Số tam giác cây chín mỗi luống theo hình học nguồn lần lượt 40.320 xà lách, 74.144 cà rốt và 37.096 cà chua. Chưa đo stress hoặc FPS thiết bị thật.
- `npx playwright test --project=chromium -g "garden overview" --reporter=list` PASS 1/1. [Toàn cảnh 12 ô chín](evidence/02/garden.png) dùng snapshot tạo từ tick. Đứng yên ở lối vào trên Chromium 1366×768, DPR 1. Sau 2,5 giây làm nóng, 601 khoảng requestAnimationFrame trong 10.016,3 ms, FPS trung vị 59,88, trung bình 60,00, p95 16,8 ms. Đây là nhịp trình duyệt desktop trong cảnh này, chưa phải QA-01.

### Kiểm thử và tệp

- `npm run typecheck`, `npm run lint`, `npm test` PASS 51/51 trong 7 file. `npm run build` PASS, `Lake-DJA34bWQ.js` 953,44 kB minify, 257,14 kB gzip, còn cảnh báo chunk trên 500 kB. `git diff --check` không lỗi, Git có cảnh báo chuyển LF sang CRLF trên Windows.
- `npx playwright test --project=chromium -g "live farm" --reporter=list` PASS 1/1 trong 2 phút. Kiểm tra nguồn âm được khởi chạy trên AudioContext đang chạy, chưa duyệt âm bằng nghe thử.
- `npx playwright test --grep-invert "live farm" --reporter=list` lần đầu 30/32. Toàn bộ 20 ca hồi quy Phase 01 qua. Hai ca Chrome và Edge đã nhận đúng thưởng nhưng phát hiện 404 từ trang chuẩn bị dữ liệu. Đã xác định URL bằng log Chrome và sửa P02-07. Chạy `npx playwright test tests/browser/farm.spec.ts -g "ripe crops|stage |full inventory|touch tools|corrupt farm" --reporter=list` PASS 9/9, gồm cả hai ca lỗi. Dùng Chromium 160.0.8195.19, Chrome 158.0.8127.108 và Edge 159.0.4402.55 headless, WebGL2 ANGLE D3D11 Intel Iris Xe.
- Mã mới gồm `src/farm/{config,farm,session}.ts`, `audio/farm.ts`, `persistence/world.ts`, `render/{garden,plants}.ts`, `ui/Garden.tsx`. Tích hợp vào `src/input/{browser,input}.ts`, `world/{interaction,layout}.ts`, `render/{Lake.tsx,batch.ts}`, `ui/{App.tsx,style.css}`.
- Kiểm thử gồm [logic](../tests/unit/farm.test.ts), [lưu phiên](../tests/unit/farm-session.test.ts), [mesh](../tests/unit/plants.test.ts), [trình duyệt](../tests/browser/farm.spec.ts) và đổi đích ghi ảnh ở `tests/browser/scene.spec.ts`. Tài liệu gồm README, TECHNICAL, PROGRESS, [D16–20](DECISIONS.md), [KNOWN_ISSUES](KNOWN_ISSUES.md), [ASSET_MANIFEST](ASSET_MANIFEST.md) và ảnh trong `docs/evidence/02/`.

Tổng hợp các lượt trên cùng bản build, cả 34 ca Playwright riêng biệt đều đã PASS, gồm 24 Chromium, 5 Chrome và 5 Edge. Không có blocker trong gate 02. SAVE-01–05 đầy đủ hoãn tới Phase 05. Regression câu cá và thưởng cá UNVERIFIED vì chưa có FSM. Tiếp theo là duyệt ảnh, cân bằng và thao tác trên điện thoại thật. Dừng sau Phase 02, chờ giao việc mới.
