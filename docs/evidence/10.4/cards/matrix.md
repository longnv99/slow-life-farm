# UI-04 · Đối chiếu Chromium sau sửa thẻ chăm sóc trên #29

[Nhật ký](qa.md) · [D143](../matrix.md) · [Queue riêng](hardware-mobile104.json)

Ghép theo tệp và tiêu đề đầy đủ. Thời gian theo giây từ `run-khdLf9`. Dấu — trong D143 chỉ ca mới. Cột đối chứng gồm cả ca thăm dò đã chạy trên Cloud.

- DEFERRED_HARDWARE → DEFERRED_HARDWARE · 91 ca
- FAIL → FAIL · 3 ca
- PASS → PASS · 44 ca
- — → PASS · 3 ca

| Suite | Ca | D143 | D144 | Giây | Máy thật |
|---|---|---|---|---:|---|
| [animals](../../../../tests/browser/animals.spec.ts) | coop › garden migration, joystick, gate, nap and waking up | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [animals](../../../../tests/browser/animals.spec.ts) | desktop › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [animals](../../../../tests/browser/animals.spec.ts) | mobile › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [audio](../../../../tests/browser/audio.spec.ts) | 08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [audio](../../../../tests/browser/audio.spec.ts) | touch › 08D W13 mute survives reload, touch resumes and zero master silences rain | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [camera](../../../../tests/browser/camera.spec.ts) | desktop › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [camera](../../../../tests/browser/camera.spec.ts) | touch › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [contact](../../../../tests/browser/contact.spec.ts) | mouse › PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL | FAIL | 76.695 | Ưu tiên |
| [contact](../../../../tests/browser/contact.spec.ts) | touch › PB-02 harvest without audio or vibration, transaction outcome and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 desktop movement tap and sprint during captured mouse look | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 hybrid › toggle watering starts once and stops without another use | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | PA-03 hybrid › run, stick, swipe, independent capture loss, swap, jump and rotate | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement P13 native lock, P03 and Escape | PASS | PASS | 51.421 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag | PASS | PASS | 63.411 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement P13 denial, retry, late permission, focus and touch | PASS | PASS | 74.100 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement input to view and inventory | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-01A desktop movement P13 fishing activation, interrupted charge and deliberate cast | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-02 desktop movement P13 compact mouse tutorial and idle strip | PASS | PASS | 47.856 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-02 desktop movement P13 plot wheel and seed strip under native lock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | desktop › UI-02 U01 U04 U08 H17 and H08 with system reduction overridden | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | touch › UI-02 U01 U04 U08 H17 and H08 with system reduction overridden | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › P03 three finger event to camera and next paint opportunity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › U06 portrait layout, hand, size, reach, reload and local reset | PASS | PASS | 3.399 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › P01 P03 P08 three contacts, capture loss, rotation and mouse handoff | PASS | PASS | 71.754 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 mobile › U03 U04 stable thumb lanes, safe areas, scroll and numeric keyboard | PASS | PASS | 117.747 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 desktop settings keep Mouse Look and keyboard focus across sizes | PASS | PASS | 2.577 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 landscape cards › animal care stays clear of the raised run button | — | PASS | 214.612 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 landscape cards › field checks plot actions and details leave the thumb controls free | — | PASS | 218.539 | — |
| [controls](../../../../tests/browser/controls.spec.ts) | UI-04 landscape cards › field checks rod and cancel stay reachable with raised actions | — | PASS | 118.576 | — |
| [cooking](../../../../tests/browser/cooking.spec.ts) | desktop › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [cooking](../../../../tests/browser/cooking.spec.ts) | touch › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [cooking](../../../../tests/browser/cooking.spec.ts) | 07C H09 H10 missing ingredients, pause, reload mid-action and aborted save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [cooking](../../../../tests/browser/cooking.spec.ts) | 07C H10 first and repeated cooking @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [decor](../../../../tests/browser/decor.spec.ts) | desktop › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [decor](../../../../tests/browser/decor.spec.ts) | touch › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [decor](../../../../tests/browser/decor.spec.ts) | 07D first and repeated preview @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | full garden and greenhouse valve | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | full meadow with three herds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | duck eggs and yard at capacity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | buy land, greenhouse, barn, livestock and a new seed, reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | mouse › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | touch › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | cow mouse › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | duck touch › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [depth](../../../../tests/browser/depth.spec.ts) | walk the four stages in a mixed field, select every seed on touch | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [environment](../../../../tests/browser/environment.spec.ts) | 08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › garden overview with all twelve beds at maturity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › rejects corrupt farm data without overwriting the old snapshot | PASS | PASS | 1.293 | Ưu tiên |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › 1366x768 ripe crops, double pick and reload keep a single reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › full inventory preserves the plant, then explicit removal clears it | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › stage seeded | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › stage sprout | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm desktop › stage growing | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | farm touch › touch tools and continuous watering over adjacent plots | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [farm](../../../../tests/browser/farm.spec.ts) | live farm › touch lettuce from bare ground through all stages with the active 4x clock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | mouse › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | touch › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | FISH-05 full bag retains the pending reward until explicit release | PASS | PASS | 1.849 | Ưu tiên |
| [fishing](../../../../tests/browser/fishing.spec.ts) | G02 locked movement, line break and slack escape at the dock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL | FAIL | 79.057 | Có |
| [fishing](../../../../tests/browser/fishing.spec.ts) | G06 switch, cancel, pause via journal, timeout and reload while casting | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | mouse › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | mouse › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | desktop › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | desktop › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [fixtures](../../../../tests/browser/fixtures.spec.ts) | touch › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [gardening](../../../../tests/browser/gardening.spec.ts) | mouse › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [gardening](../../../../tests/browser/gardening.spec.ts) | touch › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | P10 inspecting soil and crops is read-only with toolHelp=false | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [gardening](../../../../tests/browser/gardening.spec.ts) | P10 inspecting soil and crops is read-only with toolHelp=true | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [hands](../../../../tests/browser/hands.spec.ts) | keyboard › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [hands](../../../../tests/browser/hands.spec.ts) | touch › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [hands](../../../../tests/browser/hands.spec.ts) | harvest basket › PA-04 a harvest survives a tool swap and leaves only inventory in the save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | PASS | PASS | 29.799 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-02 recover missing current from v5 previous | PASS | PASS | 1.450 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-02 recover missing current from v5 beforeReplace | PASS | PASS | 2.138 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | PASS | PASS | 86.574 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 07B SAVE-02 denied IndexedDB never starts a writable replacement | PASS | PASS | 1.012 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 1366x768 › LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | 667x375 › LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | LIFE-02 zero coins, claim once and reject full storage | PASS | PASS | 52.946 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-01 deposit while pending, reload and keep one fish | PASS | PASS | 2.042 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | PASS | PASS | 31.986 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | PASS | PASS | 88.128 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-05 Web Locks blocks a second writer until the first closes | PASS | PASS | 63.145 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | SAVE-05 no Web Locks, stale revision cannot overwrite another client | PASS | PASS | 29.179 | Ưu tiên |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-01 Pause focus, quantity and committed round trip | PASS | PASS | 27.229 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip | PASS | PASS | 49.592 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-02 menu reads without play and remembers independent motion choices | PASS | PASS | 1.812 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mobile V3.3 › UI-01 compact home, settings and toolbar resize before entry | PASS | PASS | 0.941 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mobile V3.3 › UI-04 small landscape keeps plot details, actions and seed strip reachable | PASS | PASS | 199.533 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mobile V3.3 › UI-04 fixed HUD, nine stable supply targets, pause, bag and journal | PASS | PASS | 229.614 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-02 S06 cancel, duplicate replacement and recovery from an unavailable scene | PASS | PASS | 2.150 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mouse › UI-03 C12 I05 full bag, return and commit once | PASS | PASS | 1.446 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Touch › UI-03 C12 I05 full bag, return and commit once | PASS | PASS | 1.183 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-03 I01 I04 A14 full catalogue and summary keep focus and preview | PASS | PASS | 1.719 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-03 C12 I05 one matching fish fits at 24/24 and remains pending until Keep | PASS | PASS | 1.937 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Mouse › UI-03 panels I08 I11 H09 H12 next order, focus and draft | PASS | PASS | 1.912 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | Touch › UI-03 panels I08 I11 H09 H12 next order, focus and draft | PASS | PASS | 1.553 | — |
| [inventory](../../../../tests/browser/inventory.spec.ts) | UI-03 H09 complete ingredients return focus to cooking without spending stock | PASS | PASS | 1.257 | — |
| [loading](../../../../tests/browser/loading.spec.ts) | spawn waits for Lake, restoration and the main frame before enabling the HUD | PASS | PASS | 81.286 | Có |
| [loading](../../../../tests/browser/loading.spec.ts) | VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | PASS | PASS | 112.264 | Có |
| [loading](../../../../tests/browser/loading.spec.ts) | touch H17 › VA-08C repeated taps, disabled audio and animation off | PASS | PASS | 82.195 | Có |
| [movement](../../../../tests/browser/movement.spec.ts) | keyboard › PA-01 stop, jump at dock, reset and interrupt movement | FAIL | FAIL | 89.009 | Có |
| [movement](../../../../tests/browser/movement.spec.ts) | stick › PA-01 stop, jump at dock, reset and interrupt movement | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 1366x768 › renders WebGL2 without overflow | PASS | PASS | 64.708 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | 390x844 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 844x390 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 667x375 › renders WebGL2 without overflow | PASS | PASS | 37.983 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | 1024x768 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | 1920x1080 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | desktop movement, drag, reset, blur and settings survive reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | touch controls › simultaneous stick and swipe, cancel releases both | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | desktop movement with hotbar, targeted light, mouse click and cancel | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | touch action › select tool, aim, move and act with three pointers | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | missing WebGL2 gives an actionable fallback | PASS | PASS | 0.959 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | context loss stops the scene and allows a clean reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [scene](../../../../tests/browser/scene.spec.ts) | invalid local settings are preserved with session-only fallback | PASS | PASS | 32.885 | — |
| [scene](../../../../tests/browser/scene.spec.ts) | fullscreen toggles and visibility loss pauses the scene | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | VA-02 W01 vertical clearance under hanging flowers and over grass | PASS | PASS | 0.399 | — |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | keyboard › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | stick › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [surroundings](../../../../tests/browser/surroundings.spec.ts) | 08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | mouse › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | mouse › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | touch › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [target](../../../../tests/browser/target.spec.ts) | touch › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [weather](../../../../tests/browser/weather.spec.ts) | desktop › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [weather](../../../../tests/browser/weather.spec.ts) | touch › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| [weather](../../../../tests/browser/weather.spec.ts) | 08B W10 denied falls back without transmitting a local position | PASS | PASS | 42.478 | — |
