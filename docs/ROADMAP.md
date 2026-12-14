# Roadmap
Mỗi phase có gate; không tự chạy tiếp. Vertical slice sau 04, alpha sau 06, beta sau 10, release sau 12. Các AC hoãn phải được ghi rõ, không đánh dấu pass.

- 00 (phases/00-audit.md): **Project Initialization & Foundation** — Kiểm kê baseline greenfield, khởi tạo React/TS/Vite, Three.js/R3F, loop, input chung, config, interface persistence, scene kiểm tra WebGL2, unit và browser test. Không làm bản đồ hoặc gameplay các phase sau.
- 01-world: **Farm world & interaction** — Bố trí nhà, hồ, vườn, chuồng, kho, lối đi; collision, interaction raycast, hotbar, desktop/touch. Thiết kế hồ và bến mới theo yêu cầu câu cá.
- 02-farming: **Farming vertical slice** — 3 cây đầu, 12 ô thử nghiệm, stage mesh, tưới, thu hoạch; transaction kho tối thiểu, farm clock và save tối thiểu.
- 03-animals: **Chicken & animal foundation** — 3 gà, waypoint, needs, feed/water/pet, trứng, animation, save.
- 04-fishing: **Fishing System Development** — Xây mới FSM theo docs/FISHING.md và reference/fishing/, 4 cá, pendingCatch, keep/release, Assist, regression.
- 05-inventory: **Inventory, economy & persistence** — Kho, shop, transaction, cứu trợ, migration giữa phiên bản Farm Retreat, backup, export/import, multi-tab.
- 06-farm-depth: **Farm expansion & greenhouse** — 8 cây, 48 ô mở khóa, nhà kính 12 ô, vịt/dê/cừu/bò theo config và animation riêng.
- 07-homestead: **Homestead & daily life** — Nhà, ngồi, trà, lửa, nấu 4 recipe, trang trí 12 món, journal.
- 08-environment: **Weather, time & audio** — Mock trước live, hai clock, weather modes, API fallback, âm thanh spatial, light override.
- 09-visuals: **Art polish & immersion** — PBR, water, vegetation, stage meshes, animation, 6 screenshot, license; review người dùng.
- 10-ux: **UX & accessibility** — Menu, HUD, tutorial, journal, touch, settings, accessibility, save UX.
- 11-qa: **Optimization & QA** — Stress 48+12 ô, 16 con, mưa, câu cá, reload, mobile, context loss; đo budget, playtest.
- 12-release: **Release & deployment** — Build dist, preview smoke, credits, license, README, deploy Vercel chỉ khi được phép.
