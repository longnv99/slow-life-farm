# UI-05 · Đối chiếu 152 ID Chromium

[Phương pháp và gate](README.md) · [D146](../hotfix/matrix.md) · [Số liệu U03](controls.json) · [Queue D147](hardware-access105.json)

Đối chiếu theo project, tệp và tên trong results.json. 146 ca cùng tên. [Ca gộp của G9MNA9](../hotfix/controls.json) vẫn ghi FAIL ở D146. Sáu dòng mới có dấu — ở cột G9MNA9. Không chuyển PASS giữa hai bộ. Thời gian tính theo giây từ lần chạy trực tiếp gần nhất trong D147. Cột máy thật lấy từ queue, gồm cả mẫu đã chạy trên Cloud.

| Bộ | Ca | G9MNA9 | 00xjnR | oLnj3A | Giây | Máy thật |
|---|---|---|---|---|---:|---|
| [animals](../../../../tests/browser/animals.spec.ts) | coop › garden migration, joystick, gate, nap and waking up | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [animals](../../../../tests/browser/animals.spec.ts) | desktop › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [animals](../../../../tests/browser/animals.spec.ts) | mobile › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [audio](../../../../tests/browser/audio.spec.ts) | 08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [audio](../../../../tests/browser/audio.spec.ts) | touch › 08D W13 mute survives reload, touch resumes and zero master silences rain | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [camera](../../../../tests/browser/camera.spec.ts) | desktop › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [camera](../../../../tests/browser/camera.spec.ts) | touch › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [contact](../../../../tests/browser/contact.spec.ts) | mouse › PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL | FAIL | FAIL | 87,401 | Ưu tiên |
| [contact](../../../../tests/browser/contact.spec.ts) | touch › PB-02 harvest without audio or vibration, transaction outcome and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 desktop movement tap and sprint during captured mouse look | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 hybrid › run, stick, swipe, independent capture loss, swap, jump and rotate | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 hybrid › toggle watering starts once and stops without another use | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement P13 denial, retry, late permission, focus and touch | CACHED_PASS | PASS | CACHED_PASS | 97,878 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement P13 fishing activation, interrupted charge and deliberate cast | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement P13 native lock, P03 and Escape | CACHED_PASS | PASS | CACHED_PASS | 68,479 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag | CACHED_PASS | PASS | CACHED_PASS | 104,482 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement input to view and inventory | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-02 desktop movement P13 compact mouse tutorial and idle strip | CACHED_PASS | PASS | CACHED_PASS | 55,958 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-02 desktop movement P13 plot wheel and seed strip under native lock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 desktop settings keep Mouse Look and keyboard focus across sizes | CACHED_PASS | PASS | CACHED_PASS | 4,52 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 landscape cards › animal care stays clear of the raised run button | CACHED_PASS | PASS | CACHED_PASS | 328,348 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 landscape cards › field checks plot actions and details leave the thumb controls free | CACHED_PASS | PASS | CACHED_PASS | 298,896 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 landscape cards › field checks rod and cancel stay reachable with raised actions | CACHED_PASS | PASS | CACHED_PASS | 157,497 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › P01 P03 P08 three contacts, capture loss, rotation and mouse handoff | CACHED_PASS | PASS | CACHED_PASS | 97,943 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › P03 three finger event to camera and next paint opportunity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › U03 U04 stable thumb lanes, safe areas, scroll and numeric keyboard | PASS | FAIL | PASS | 144,721 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › U06 portrait layout, hand, size, reach, reload and local reset | CACHED_PASS | PASS | CACHED_PASS | 2,997 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 U03 U04 I01 S03 remapped Tab, inner back and repeated keys | — | PASS | CACHED_PASS | 36,042 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 U03 U04 responsive compact | — | PASS | CACHED_PASS | 28,436 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 U03 U04 responsive desktop | — | PASS | CACHED_PASS | 34,239 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 U03 U04 wide HUD and portrait handoff | — | PASS | CACHED_PASS | 31,375 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 U03 U04 zoom 200% compact | — | PASS | CACHED_PASS | 26,09 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 U03 U04 zoom 200% desktop | — | PASS | CACHED_PASS | 31,281 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 U06 U07 keyboard layers, remap, silent preferences and rollback | CACHED_PASS | PASS | CACHED_PASS | 3,743 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-05 touch zoom › U06 U07 switch motion, zoom, rotate and cancel | CACHED_PASS | PASS | CACHED_PASS | 4,136 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | desktop › UI-02 U01 U04 U08 H17 and H08 with system reduction overridden | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | touch › UI-02 U01 U04 U08 H17 and H08 with system reduction overridden | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [cooking](../../../../tests/browser/cooking.spec.ts) | 07C H09 H10 missing ingredients, pause, reload mid-action and aborted save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [cooking](../../../../tests/browser/cooking.spec.ts) | 07C H10 first and repeated cooking @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [cooking](../../../../tests/browser/cooking.spec.ts) | desktop › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [cooking](../../../../tests/browser/cooking.spec.ts) | touch › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [decor](../../../../tests/browser/decor.spec.ts) | 07D first and repeated preview @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [decor](../../../../tests/browser/decor.spec.ts) | desktop › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [decor](../../../../tests/browser/decor.spec.ts) | touch › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | buy land, greenhouse, barn, livestock and a new seed, reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | cow mouse › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | duck eggs and yard at capacity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | duck touch › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | full garden and greenhouse valve | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | full meadow with three herds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | mouse › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | touch › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | walk the four stages in a mixed field, select every seed on touch | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [environment](../../../../tests/browser/environment.spec.ts) | 08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › 1366x768 ripe crops, double pick and reload keep a single reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › full inventory preserves the plant, then explicit removal clears it | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › garden overview with all twelve beds at maturity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › rejects corrupt farm data without overwriting the old snapshot | CACHED_PASS | PASS | CACHED_PASS | 1,301 | — |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › stage growing | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › stage seeded | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › stage sprout | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm touch › touch tools and continuous watering over adjacent plots | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | live farm › touch lettuce from bare ground through all stages with the active 4x clock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | FISH-05 full bag retains the pending reward until explicit release | CACHED_PASS | PASS | CACHED_PASS | 2,116 | — |
| [fishing](../../../../tests/browser/fishing.spec.ts) | G02 locked movement, line break and slack escape at the dock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | G06 switch, cancel, pause via journal, timeout and reload while casting | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL | FAIL | FAIL | 85,498 | Ưu tiên |
| [fishing](../../../../tests/browser/fishing.spec.ts) | mouse › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | touch › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | desktop › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | desktop › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | mouse › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | mouse › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | P10 inspecting soil and crops is read-only with toolHelp=false | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | P10 inspecting soil and crops is read-only with toolHelp=true | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [hands](../../../../tests/browser/hands.spec.ts) | harvest basket › PA-04 a harvest survives a tool swap and leaves only inventory in the save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [hands](../../../../tests/browser/hands.spec.ts) | keyboard › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [hands](../../../../tests/browser/hands.spec.ts) | touch › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | CACHED_PASS | PASS | CACHED_PASS | 30,093 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-02 denied IndexedDB never starts a writable replacement | CACHED_PASS | PASS | CACHED_PASS | 1,197 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-02 recover missing current from v5 beforeReplace | CACHED_PASS | PASS | CACHED_PASS | 3,103 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-02 recover missing current from v5 previous | CACHED_PASS | PASS | CACHED_PASS | 2,323 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | CACHED_PASS | PASS | CACHED_PASS | 88,49 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 1366x768 › LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 667x375 › LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | LIFE-02 zero coins, claim once and reject full storage | CACHED_PASS | PASS | CACHED_PASS | 59,492 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mobile V3.3 › UI-01 compact home, settings and toolbar resize before entry | CACHED_PASS | PASS | CACHED_PASS | 1,182 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mobile V3.3 › UI-04 fixed HUD, nine stable supply targets, pause, bag and journal | CACHED_PASS | FAIL | PASS | 282,742 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mobile V3.3 › UI-04 small landscape keeps plot details, actions and seed strip reachable | CACHED_PASS | PASS | CACHED_PASS | 266,042 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mouse › UI-03 C12 I05 full bag, return and commit once | CACHED_PASS | PASS | CACHED_PASS | 2,157 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mouse › UI-03 panels I08 I11 H09 H12 next order, focus and draft | CACHED_PASS | PASS | CACHED_PASS | 3,946 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-01 deposit while pending, reload and keep one fish | CACHED_PASS | PASS | CACHED_PASS | 3,808 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | CACHED_PASS | PASS | CACHED_PASS | 44,131 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | CACHED_PASS | PASS | CACHED_PASS | 109,176 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-05 Web Locks blocks a second writer until the first closes | CACHED_PASS | PASS | CACHED_PASS | 78,946 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-05 no Web Locks, stale revision cannot overwrite another client | CACHED_PASS | PASS | CACHED_PASS | 41,275 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Touch › UI-03 C12 I05 full bag, return and commit once | CACHED_PASS | PASS | CACHED_PASS | 2,185 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Touch › UI-03 panels I08 I11 H09 H12 next order, focus and draft | CACHED_PASS | PASS | CACHED_PASS | 4,204 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-01 Pause focus, quantity and committed round trip | CACHED_PASS | PASS | CACHED_PASS | 34,902 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip | CACHED_PASS | PASS | CACHED_PASS | 59,443 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-02 S06 cancel, duplicate replacement and recovery from an unavailable scene | CACHED_PASS | PASS | CACHED_PASS | 3,517 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-02 menu reads without play and remembers independent motion choices | CACHED_PASS | PASS | CACHED_PASS | 2,133 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-03 C12 I05 one matching fish fits at 24/24 and remains pending until Keep | CACHED_PASS | PASS | CACHED_PASS | 3,728 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-03 H09 complete ingredients return focus to cooking without spending stock | CACHED_PASS | PASS | CACHED_PASS | 3,507 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-03 I01 I04 A14 full catalogue and summary keep focus and preview | CACHED_PASS | PASS | CACHED_PASS | 2,243 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-05 SaveAlert after aborted deposit, default journal and read-only bag | CACHED_PASS | PASS | CACHED_PASS | 38,741 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-05 SaveAlert remapped Tab on corrupt boot, recovery and native Back | CACHED_PASS | PASS | CACHED_PASS | 1,904 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-05 locked tab keeps Shift, arrows and Space local after remapping | CACHED_PASS | PASS | CACHED_PASS | 3,859 | — |
| [loading](../../../../tests/browser/loading.spec.ts) | VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | CACHED_PASS | PASS | CACHED_PASS | 138,945 | Có |
| [loading](../../../../tests/browser/loading.spec.ts) | spawn waits for Lake, restoration and the main frame before enabling the HUD | CACHED_PASS | PASS | CACHED_PASS | 108,145 | Có |
| [loading](../../../../tests/browser/loading.spec.ts) | touch H17 › VA-08C repeated taps, disabled audio and animation off | CACHED_PASS | PASS | CACHED_PASS | 104,515 | Có |
| [movement](../../../../tests/browser/movement.spec.ts) | keyboard › PA-01 stop, jump at dock, reset and interrupt movement | FAIL | FAIL | FAIL | 96,418 | Ưu tiên |
| [movement](../../../../tests/browser/movement.spec.ts) | stick › PA-01 stop, jump at dock, reset and interrupt movement | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 1024x768 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 1366x768 › renders WebGL2 without overflow | CACHED_PASS | PASS | CACHED_PASS | 105,141 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | 1920x1080 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 390x844 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 667x375 › renders WebGL2 without overflow | CACHED_PASS | PASS | CACHED_PASS | 63,163 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | 844x390 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | context loss stops the scene and allows a clean reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | desktop movement with hotbar, targeted light, mouse click and cancel | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | desktop movement, drag, reset, blur and settings survive reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | fullscreen toggles and visibility loss pauses the scene | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | invalid local settings are preserved with session-only fallback | CACHED_PASS | PASS | CACHED_PASS | 57,623 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | missing WebGL2 gives an actionable fallback | CACHED_PASS | PASS | CACHED_PASS | 3,567 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | touch action › select tool, aim, move and act with three pointers | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | touch controls › simultaneous stick and swipe, cancel releases both | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | 08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | VA-02 W01 vertical clearance under hanging flowers and over grass | CACHED_PASS | PASS | CACHED_PASS | 1,004 | — |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | keyboard › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | stick › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | mouse › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | mouse › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | touch › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | touch › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [weather](../../../../tests/browser/weather.spec.ts) | 08B W10 denied falls back without transmitting a local position | CACHED_PASS | PASS | CACHED_PASS | 59,728 | — |
| [weather](../../../../tests/browser/weather.spec.ts) | desktop › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [weather](../../../../tests/browser/weather.spec.ts) | touch › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
