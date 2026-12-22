# Kết quả test:changed · mv33final

[Phạm vi và ảnh](README.md) · [Hàng đợi máy thật](hardware-mv33final.json) · [So sánh trước sửa](comparison.md)

Bước D ngày 22/12/2026, Chromium 156.0.8078.79 trên Linux Cloud, WebGL2 ANGLE Vulkan SwiftShader, bản production `0a47674a9e5c23f6af1825d2e5319bb6936a1647`, main `a4fa9a3`. Một worker, không tái dùng. Đầu vào và viewport theo spec tại SHA trên, ví dụ PB-02 chuột 1366 × 768, P08 1280 × 720 và UI-04 qua nhiều kích thước trong [bảng đo lại](geometry-recheck.jsonl). Số giây là thời lượng ca do runner ghi, dấu gạch là chưa có số đo. Hàng đợi và kết quả Cloud có thể giao nhau.

**PASS** 28 · **FAIL** 2 · **BLOCKED_ENVIRONMENT** 44 · **DEFERRED_HARDWARE** 42 · **UNVERIFIED** 0 · **CACHED_PASS** 0

| Suite | Ca Chromium | Kết quả | Giây | Máy thật |
|---|---|---|---:|---|
| animals.spec.ts | coop · garden migration, joystick, gate, nap and waking up | DEFERRED_HARDWARE | — | Có |
| animals.spec.ts | desktop · chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | — | Có |
| animals.spec.ts | mobile · chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | — | Có |
| audio.spec.ts | 08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background | BLOCKED_ENVIRONMENT | — | Có |
| audio.spec.ts | touch · 08D W13 mute survives reload, touch resumes and zero master silences rain | DEFERRED_HARDWARE | — | Có |
| camera.spec.ts | desktop · PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | — | Có |
| camera.spec.ts | touch · PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | — | Có |
| contact.spec.ts | mouse · PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL | 117.63 | Ưu tiên |
| contact.spec.ts | touch · PB-02 harvest without audio or vibration, transaction outcome and reload | BLOCKED_ENVIRONMENT | — | Ưu tiên |
| controls.spec.ts | PA-03 desktop movement tap and sprint during captured mouse look | DEFERRED_HARDWARE | — | Có |
| controls.spec.ts | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | DEFERRED_HARDWARE | — | Có |
| controls.spec.ts | PA-03 hybrid · toggle watering starts once and stops without another use | DEFERRED_HARDWARE | — | Có |
| controls.spec.ts | PA-03 hybrid · run, stick, swipe, independent capture loss, swap, jump and rotate | DEFERRED_HARDWARE | — | Có |
| cooking.spec.ts | desktop · 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | — | Có |
| cooking.spec.ts | touch · 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | — | Có |
| cooking.spec.ts | 07C H09 H10 missing ingredients, pause, reload mid-action and aborted save | DEFERRED_HARDWARE | — | Có |
| cooking.spec.ts | 07C H10 first and repeated cooking @performance | DEFERRED_HARDWARE | — | Có |
| decor.spec.ts | desktop · 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | — | Có |
| decor.spec.ts | touch · 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | — | Có |
| decor.spec.ts | 07D first and repeated preview @performance | DEFERRED_HARDWARE | — | Có |
| depth.spec.ts | full garden and greenhouse valve | DEFERRED_HARDWARE | — | Có |
| depth.spec.ts | full meadow with three herds | DEFERRED_HARDWARE | — | Có |
| depth.spec.ts | duck eggs and yard at capacity | BLOCKED_ENVIRONMENT | — | Có |
| depth.spec.ts | buy land, greenhouse, barn, livestock and a new seed, reload | BLOCKED_ENVIRONMENT | — | Có |
| depth.spec.ts | mouse · care, interrupt and hold a basket, reload the product | BLOCKED_ENVIRONMENT | — | Có |
| depth.spec.ts | touch · care, interrupt and hold a basket, reload the product | BLOCKED_ENVIRONMENT | — | Có |
| depth.spec.ts | cow mouse · PB-05A feed, interrupt eating, pet once and reload | BLOCKED_ENVIRONMENT | — | Có |
| depth.spec.ts | duck touch · PB-05A feed, interrupt eating, pet once and reload | BLOCKED_ENVIRONMENT | — | Có |
| depth.spec.ts | walk the four stages in a mixed field, select every seed on touch | BLOCKED_ENVIRONMENT | — | Có |
| environment.spec.ts | 08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour | DEFERRED_HARDWARE | — | Có |
| farm.spec.ts | farm desktop · garden overview with all twelve beds at maturity | DEFERRED_HARDWARE | — | Có |
| farm.spec.ts | farm desktop · 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | BLOCKED_ENVIRONMENT | — | Có |
| farm.spec.ts | farm desktop · rejects corrupt farm data without overwriting the old snapshot | PASS | 1.18 | — |
| farm.spec.ts | farm desktop · 1366x768 ripe crops, double pick and reload keep a single reward | BLOCKED_ENVIRONMENT | — | Ưu tiên |
| farm.spec.ts | farm desktop · full inventory preserves the plant, then explicit removal clears it | BLOCKED_ENVIRONMENT | — | Có |
| farm.spec.ts | farm desktop · stage seeded | BLOCKED_ENVIRONMENT | — | Có |
| farm.spec.ts | farm desktop · stage sprout | BLOCKED_ENVIRONMENT | — | Có |
| farm.spec.ts | farm desktop · stage growing | BLOCKED_ENVIRONMENT | — | Có |
| farm.spec.ts | farm touch · touch tools and continuous watering over adjacent plots | BLOCKED_ENVIRONMENT | — | Có |
| farm.spec.ts | live farm · touch lettuce from bare ground through all stages with the active 4x clock | BLOCKED_ENVIRONMENT | — | Có |
| fishing.spec.ts | mouse · G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | — | Có |
| fishing.spec.ts | touch · G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | — | Có |
| fishing.spec.ts | FISH-05 full bag retains the pending reward until explicit release | PASS | 1.6 | — |
| fishing.spec.ts | G02 locked movement, line break and slack escape at the dock | BLOCKED_ENVIRONMENT | — | Có |
| fishing.spec.ts | P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL | 103.51 | Ưu tiên |
| fishing.spec.ts | G06 switch, cancel, pause via journal, timeout and reload while casting | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | mouse · PB-03 F11 locked greenhouse explains the shop and blocks passage | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | mouse · PB-03 H01–06 H12–14 cabin, rest, rotate and place | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | touch · PB-03 F11 locked greenhouse explains the shop and blocks passage | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | touch · PB-03 H01–06 H12–14 cabin, rest, rotate and place | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | desktop · 07A H01 H04 switch back to auto and walk through the open store leaf | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | desktop · 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | touch · 07A H01 H04 switch back to auto and walk through the open store leaf | BLOCKED_ENVIRONMENT | — | Có |
| fixtures.spec.ts | touch · 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | mouse · PB-04 F05 last seeds drag, revisit, release and reload | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | mouse · PB-04 F09 full mid-row drag, revisit, release and reload | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | mouse · PB-04 F01 F09 locked extension to ripe bed and back without a second reward | BLOCKED_ENVIRONMENT | — | Ưu tiên |
| gardening.spec.ts | mouse · PB-04 F12 only sprays eligible greenhouse beds | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | touch · PB-04 F05 last seeds drag, revisit, release and reload | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | touch · PB-04 F09 full mid-row drag, revisit, release and reload | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | touch · PB-04 F01 F09 locked extension to ripe bed and back without a second reward | BLOCKED_ENVIRONMENT | — | Ưu tiên |
| gardening.spec.ts | touch · PB-04 F12 only sprays eligible greenhouse beds | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | P10 inspecting soil and crops is read-only with toolHelp=false | BLOCKED_ENVIRONMENT | — | Có |
| gardening.spec.ts | P10 inspecting soil and crops is read-only with toolHelp=true | BLOCKED_ENVIRONMENT | — | Có |
| hands.spec.ts | keyboard · PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | — | Có |
| hands.spec.ts | touch · PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | — | Có |
| hands.spec.ts | harvest basket · PA-04 a harvest survives a tool swap and leaves only inventory in the save | BLOCKED_ENVIRONMENT | — | Có |
| inventory.spec.ts | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | PASS | 32.77 | — |
| inventory.spec.ts | 07B SAVE-02 recover missing current from v5 previous | PASS | 1.57 | — |
| inventory.spec.ts | 07B SAVE-02 recover missing current from v5 beforeReplace | PASS | 1.59 | — |
| inventory.spec.ts | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | PASS | 98.07 | — |
| inventory.spec.ts | 07B SAVE-02 denied IndexedDB never starts a writable replacement | PASS | 1.24 | — |
| inventory.spec.ts | 1366x768 · LIFE-01 sell each product, buy once, transfer, equip and reload | BLOCKED_ENVIRONMENT | — | Ưu tiên |
| inventory.spec.ts | 667x375 · LIFE-01 sell each product, buy once, transfer, equip and reload | BLOCKED_ENVIRONMENT | — | Ưu tiên |
| inventory.spec.ts | LIFE-02 zero coins, claim once and reject full storage | PASS | 53.23 | — |
| inventory.spec.ts | SAVE-01 deposit while pending, reload and keep one fish | PASS | 2.31 | — |
| inventory.spec.ts | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | PASS | 43.29 | — |
| inventory.spec.ts | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | PASS | 121.51 | — |
| inventory.spec.ts | SAVE-05 Web Locks blocks a second writer until the first closes | PASS | 71.7 | — |
| inventory.spec.ts | SAVE-05 no Web Locks, stale revision cannot overwrite another client | PASS | 38.62 | — |
| inventory.spec.ts | UI-01 Pause focus, quantity and committed round trip | PASS | 34.69 | — |
| inventory.spec.ts | UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip | PASS | 44.48 | — |
| inventory.spec.ts | UI-02 menu reads without play and remembers independent motion choices | PASS | 1.51 | — |
| inventory.spec.ts | Mobile V3.3 · UI-01 compact home, settings and toolbar resize before entry | PASS | 0.92 | — |
| inventory.spec.ts | Mobile V3.3 · UI-04 small landscape keeps plot details, actions and seed strip reachable | PASS | 274.96 | — |
| inventory.spec.ts | Mobile V3.3 · UI-04 fixed HUD, nine stable supply targets, pause, bag and journal | PASS | 290.52 | — |
| loading.spec.ts | spawn waits for Lake, restoration and the main frame before enabling the HUD | PASS | 76.09 | Có |
| loading.spec.ts | VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | PASS | 103.84 | Có |
| loading.spec.ts | touch H17 · VA-08C repeated taps, disabled audio and animation off | PASS | 76.92 | Có |
| movement.spec.ts | keyboard · PA-01 stop, jump at dock, reset and interrupt movement | BLOCKED_ENVIRONMENT | — | Có |
| movement.spec.ts | stick · PA-01 stop, jump at dock, reset and interrupt movement | BLOCKED_ENVIRONMENT | — | Có |
| scene.spec.ts | 1366x768 · renders WebGL2 without overflow | PASS | 65.44 | — |
| scene.spec.ts | 390x844 · renders WebGL2 without overflow | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | 844x390 · renders WebGL2 without overflow | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | 667x375 · renders WebGL2 without overflow | PASS | 39.37 | — |
| scene.spec.ts | 1024x768 · renders WebGL2 without overflow | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | 1920x1080 · renders WebGL2 without overflow | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | desktop movement, drag, reset, blur and settings survive reload | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | touch controls · simultaneous stick and swipe, cancel releases both | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | desktop movement with hotbar, targeted light, mouse click and cancel | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | touch action · select tool, aim, move and act with three pointers | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | missing WebGL2 gives an actionable fallback | PASS | 0.88 | — |
| scene.spec.ts | context loss stops the scene and allows a clean reload | DEFERRED_HARDWARE | — | Có |
| scene.spec.ts | invalid local settings are preserved with session-only fallback | PASS | 37.51 | — |
| scene.spec.ts | fullscreen toggles and visibility loss pauses the scene | DEFERRED_HARDWARE | — | Có |
| surroundings.spec.ts | VA-02 W01 vertical clearance under hanging flowers and over grass | PASS | 0.3 | — |
| surroundings.spec.ts | keyboard · PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | BLOCKED_ENVIRONMENT | — | Có |
| surroundings.spec.ts | stick · PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | BLOCKED_ENVIRONMENT | — | Có |
| surroundings.spec.ts | 08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night | DEFERRED_HARDWARE | — | Có |
| target.spec.ts | mouse · PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | — | Có |
| target.spec.ts | mouse · PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | — | Có |
| target.spec.ts | touch · PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | — | Có |
| target.spec.ts | touch · PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | — | Có |
| weather.spec.ts | desktop · 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | — | Có |
| weather.spec.ts | touch · 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | — | Có |
| weather.spec.ts | 08B W10 denied falls back without transmitting a local position | PASS | 40.72 | — |

## Theo dõi các ca ưu tiên

Đối chiếu theo project, file, tên nhóm và tên ca, tránh coi thay đổi số dòng là mất ca. Giữ nguyên [hàng đợi gốc](../plot/hardware-mv33plot.json) làm lịch sử. Không sửa checksum hoặc chuyển PASS giữa các phiên bản.

| Suite | Ca | mv33plot | mv33final |
|---|---|---|---|
| contact.spec.ts | mouse · PB-02 harvest without audio or vibration, transaction outcome and reload | Ưu tiên · FAIL | Ưu tiên · FAIL |
| contact.spec.ts | touch · PB-02 harvest without audio or vibration, transaction outcome and reload | Ưu tiên · BLOCKED_ENVIRONMENT | Ưu tiên · BLOCKED_ENVIRONMENT |
| farm.spec.ts | farm desktop · 1366x768 ripe crops, double pick and reload keep a single reward | Ưu tiên · BLOCKED_ENVIRONMENT | Ưu tiên · BLOCKED_ENVIRONMENT |
| fishing.spec.ts | P08 C01–03 mouse hold immediately after choosing the rod between frames | Ưu tiên · FAIL | Ưu tiên · FAIL |
| gardening.spec.ts | mouse · PB-04 F01 F09 locked extension to ripe bed and back without a second reward | Ưu tiên · BLOCKED_ENVIRONMENT | Ưu tiên · BLOCKED_ENVIRONMENT |
| gardening.spec.ts | touch · PB-04 F01 F09 locked extension to ripe bed and back without a second reward | Ưu tiên · BLOCKED_ENVIRONMENT | Ưu tiên · BLOCKED_ENVIRONMENT |
| inventory.spec.ts | 1366x768 · LIFE-01 sell each product, buy once, transfer, equip and reload | Ưu tiên · BLOCKED_ENVIRONMENT | Ưu tiên · BLOCKED_ENVIRONMENT |
| inventory.spec.ts | 667x375 · LIFE-01 sell each product, buy once, transfer, equip and reload | Ưu tiên · BLOCKED_ENVIRONMENT | Ưu tiên · BLOCKED_ENVIRONMENT |
