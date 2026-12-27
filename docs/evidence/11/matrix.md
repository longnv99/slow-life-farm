# QA tích lũy · 11 + 12A · veDSuB

[Báo cáo](README.md) · [D147](../10.5/final/matrix.md) · [Hàng đợi nguyên gốc](hardware-cloud11.json)

Đối chiếu theo trình duyệt, spec và tên. Cột D147 chỉ có Chromium. Giữ kết quả theo từng ca. Thời gian gồm cả mở game, tính bằng ms. Cột máy thật gồm cả ca cần đối chứng sau khi chạy trên Cloud.

| Trình duyệt | Spec | Ca | D147 | D148 | ms | Máy thật |
|---|---|---|---|---|---:|---|
| chromium | animals | coop › garden migration, joystick, gate, nap and waking up | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | animals | desktop › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | animals | mobile › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | audio | 08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | audio | touch › 08D W13 mute survives reload, touch resumes and zero master silences rain | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | camera | desktop › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | camera | touch › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | contact | mouse › PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL | FAIL | 69827 | Ưu tiên |
| chromium | contact | touch › PB-02 harvest without audio or vibration, transaction outcome and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| chromium | controls | PA-03 desktop movement tap and sprint during captured mouse look | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | PA-03 hybrid › toggle watering starts once and stops without another use | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | PA-03 hybrid › run, stick, swipe, independent capture loss, swap, jump and rotate | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | UI-01A desktop movement P13 native lock, P03 and Escape | CACHED_PASS | PASS | 41608 | — |
| chromium | controls | UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag | CACHED_PASS | PASS | 55272 | — |
| chromium | controls | UI-01A desktop movement P13 denial, retry, late permission, focus and touch | CACHED_PASS | PASS | 69610 | — |
| chromium | controls | UI-01A desktop movement input to view and inventory | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | UI-01A desktop movement P13 fishing activation, interrupted charge and deliberate cast | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | UI-02 desktop movement P13 compact mouse tutorial and idle strip | CACHED_PASS | PASS | 45267 | — |
| chromium | controls | UI-02 desktop movement P13 plot wheel and seed strip under native lock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | desktop › UI-02 U01 U04 U08 H17 and H08 with system reduction overridden | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | touch › UI-02 U01 U04 U08 H17 and H08 with system reduction overridden | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | UI-04 mobile › P03 three finger event to camera and next paint opportunity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | controls | UI-04 mobile › U06 portrait layout, hand, size, reach, reload and local reset | CACHED_PASS | PASS | 2787 | — |
| chromium | controls | UI-04 mobile › P01 P03 P08 three contacts, capture loss, rotation and mouse handoff | CACHED_PASS | PASS | 58308 | — |
| chromium | controls | UI-04 mobile › U03 U04 stable thumb lanes, safe areas, scroll and numeric keyboard | PASS | PASS | 97547 | — |
| chromium | controls | UI-04 desktop settings keep Mouse Look and keyboard focus across sizes | CACHED_PASS | PASS | 2224 | — |
| chromium | controls | UI-04 landscape cards › animal care stays clear of the raised run button | CACHED_PASS | PASS | 165256 | — |
| chromium | controls | UI-04 landscape cards › field checks plot actions and details leave the thumb controls free | CACHED_PASS | PASS | 166061 | — |
| chromium | controls | UI-04 landscape cards › field checks rod and cancel stay reachable with raised actions | CACHED_PASS | PASS | 96788 | — |
| chromium | controls | UI-05 U06 U07 keyboard layers, remap, silent preferences and rollback | CACHED_PASS | PASS | 2672 | — |
| chromium | controls | UI-05 U03 U04 wide HUD and portrait handoff | CACHED_PASS | PASS | 22029 | — |
| chromium | controls | UI-05 U03 U04 responsive desktop | CACHED_PASS | PASS | 21454 | — |
| chromium | controls | UI-05 U03 U04 zoom 200% desktop | CACHED_PASS | PASS | 24012 | — |
| chromium | controls | UI-05 U03 U04 responsive compact | CACHED_PASS | PASS | 17107 | — |
| chromium | controls | UI-05 U03 U04 zoom 200% compact | CACHED_PASS | PASS | 15457 | — |
| chromium | controls | UI-05 U03 U04 I01 S03 remapped Tab, inner back and repeated keys | CACHED_PASS | PASS | 20083 | — |
| chromium | controls | UI-05 touch zoom › U06 U07 switch motion, zoom, rotate and cancel | CACHED_PASS | PASS | 2326 | — |
| chromium | controls | PF-04 desktop movement quality survives reload and live change without resetting the canvas | mới | PASS | 37702 | — |
| chromium | cooking | desktop › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | cooking | touch › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | cooking | 07C H09 H10 missing ingredients, pause, reload mid-action and aborted save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | cooking | 07C H10 first and repeated cooking @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | decor | desktop › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | decor | touch › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | decor | 07D first and repeated preview @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | full garden and greenhouse valve | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | full meadow with three herds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | duck eggs and yard at capacity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | buy land, greenhouse, barn, livestock and a new seed, reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | mouse › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | touch › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | cow mouse › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | duck touch › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | depth | walk the four stages in a mixed field, select every seed on touch | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | environment | 08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | farm desktop › garden overview with all twelve beds at maturity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | farm desktop › 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | farm desktop › rejects corrupt farm data without overwriting the old snapshot | CACHED_PASS | PASS | 1123 | Ưu tiên |
| chromium | farm | farm desktop › 1366x768 ripe crops, double pick and reload keep a single reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| chromium | farm | farm desktop › full inventory preserves the plant, then explicit removal clears it | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | farm desktop › stage seeded | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | farm desktop › stage sprout | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | farm desktop › stage growing | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | farm touch › touch tools and continuous watering over adjacent plots | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | farm | live farm › touch lettuce from bare ground through all stages with the active 4x clock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fishing | mouse › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fishing | touch › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fishing | FISH-05 full bag retains the pending reward until explicit release | CACHED_PASS | PASS | 1485 | Ưu tiên |
| chromium | fishing | G02 locked movement, line break and slack escape at the dock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fishing | P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL | FAIL | 68781 | Có |
| chromium | fishing | G06 switch, cancel, pause via journal, timeout and reload while casting | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | mouse › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | mouse › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | touch › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | touch › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | desktop › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | desktop › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | touch › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | fixtures | touch › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | mouse › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | mouse › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | mouse › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| chromium | gardening | mouse › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | touch › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | touch › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | touch › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| chromium | gardening | touch › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | P10 inspecting soil and crops is read-only with toolHelp=false | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | gardening | P10 inspecting soil and crops is read-only with toolHelp=true | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | hands | keyboard › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | hands | touch › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | hands | harvest basket › PA-04 a harvest survives a tool swap and leaves only inventory in the save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | inventory | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | CACHED_PASS | PASS | 25728 | Ưu tiên |
| chromium | inventory | 07B SAVE-02 recover missing current from v5 previous | CACHED_PASS | PASS | 1298 | Ưu tiên |
| chromium | inventory | 07B SAVE-02 recover missing current from v5 beforeReplace | CACHED_PASS | PASS | 1350 | Ưu tiên |
| chromium | inventory | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | CACHED_PASS | PASS | 71883 | Ưu tiên |
| chromium | inventory | 07B SAVE-02 denied IndexedDB never starts a writable replacement | CACHED_PASS | PASS | 920 | Ưu tiên |
| chromium | inventory | 1366x768 › LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| chromium | inventory | 667x375 › LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên |
| chromium | inventory | LIFE-02 zero coins, claim once and reject full storage | CACHED_PASS | PASS | 38097 | Ưu tiên |
| chromium | inventory | SAVE-01 deposit while pending, reload and keep one fish | CACHED_PASS | PASS | 1755 | Ưu tiên |
| chromium | inventory | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | CACHED_PASS | PASS | 28410 | Ưu tiên |
| chromium | inventory | REL-01 SAVE-04 export and restore in an isolated profile | mới | PASS | 26001 | Ưu tiên |
| chromium | inventory | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | CACHED_PASS | PASS | 70235 | Ưu tiên |
| chromium | inventory | SAVE-05 Web Locks blocks a second writer until the first closes | CACHED_PASS | PASS | 49652 | Ưu tiên |
| chromium | inventory | SAVE-05 no Web Locks, stale revision cannot overwrite another client | CACHED_PASS | PASS | 25916 | Ưu tiên |
| chromium | inventory | UI-01 Pause focus, quantity and committed round trip | CACHED_PASS | PASS | 23134 | — |
| chromium | inventory | UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip | CACHED_PASS | PASS | 42785 | — |
| chromium | inventory | UI-02 menu reads without play and remembers independent motion choices | CACHED_PASS | PASS | 1794 | — |
| chromium | inventory | Mobile V3.3 › UI-01 compact home, settings and toolbar resize before entry | CACHED_PASS | PASS | 946 | — |
| chromium | inventory | Mobile V3.3 › UI-04 small landscape keeps plot details, actions and seed strip reachable | CACHED_PASS | PASS | 179664 | — |
| chromium | inventory | Mobile V3.3 › UI-04 fixed HUD, nine stable supply targets, pause, bag and journal | PASS | PASS | 204253 | — |
| chromium | inventory | UI-02 S06 cancel, duplicate replacement and recovery from an unavailable scene | CACHED_PASS | PASS | 2391 | — |
| chromium | inventory | Mouse › UI-03 C12 I05 full bag, return and commit once | CACHED_PASS | PASS | 1322 | — |
| chromium | inventory | Touch › UI-03 C12 I05 full bag, return and commit once | CACHED_PASS | PASS | 1032 | — |
| chromium | inventory | UI-03 I01 I04 A14 full catalogue and summary keep focus and preview | CACHED_PASS | PASS | 1452 | — |
| chromium | inventory | UI-03 C12 I05 one matching fish fits at 24/24 and remains pending until Keep | CACHED_PASS | PASS | 1535 | — |
| chromium | inventory | Mouse › UI-03 panels I08 I11 H09 H12 next order, focus and draft | CACHED_PASS | PASS | 1822 | — |
| chromium | inventory | Touch › UI-03 panels I08 I11 H09 H12 next order, focus and draft | CACHED_PASS | PASS | 1596 | — |
| chromium | inventory | UI-03 H09 complete ingredients return focus to cooking without spending stock | CACHED_PASS | PASS | 1346 | — |
| chromium | inventory | UI-05 SaveAlert remapped Tab on corrupt boot, recovery and native Back | CACHED_PASS | PASS | 1122 | Ưu tiên |
| chromium | inventory | UI-05 SaveAlert after aborted deposit, default journal and read-only bag | CACHED_PASS | PASS | 25464 | — |
| chromium | inventory | UI-05 locked tab keeps Shift, arrows and Space local after remapping | CACHED_PASS | PASS | 2247 | — |
| chromium | loading | spawn waits for Lake, restoration and the main frame before enabling the HUD | CACHED_PASS | PASS | 67341 | Có |
| chromium | loading | VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | CACHED_PASS | PASS | 91100 | Có |
| chromium | loading | touch H17 › VA-08C repeated taps, disabled audio and animation off | CACHED_PASS | PASS | 68594 | Có |
| chromium | movement | keyboard › PA-01 stop, jump at dock, reset and interrupt movement | FAIL | FAIL | 72473 | Có |
| chromium | movement | stick › PA-01 stop, jump at dock, reset and interrupt movement | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | 1366x768 › renders WebGL2 without overflow | CACHED_PASS | PASS | 59516 | — |
| chromium | scene | 390x844 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | 844x390 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | 667x375 › renders WebGL2 without overflow | CACHED_PASS | PASS | 34371 | — |
| chromium | scene | 1024x768 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | 1920x1080 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | desktop movement, drag, reset, blur and settings survive reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | touch controls › simultaneous stick and swipe, cancel releases both | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | desktop movement with hotbar, targeted light, mouse click and cancel | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | touch action › select tool, aim, move and act with three pointers | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | missing WebGL2 gives an actionable fallback | CACHED_PASS | PASS | 595 | — |
| chromium | scene | context loss stops the scene and allows a clean reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | scene | invalid local settings are preserved with session-only fallback | CACHED_PASS | PASS | 28407 | — |
| chromium | scene | fullscreen toggles and visibility loss pauses the scene | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | surroundings | VA-02 W01 vertical clearance under hanging flowers and over grass | CACHED_PASS | PASS | 201 | — |
| chromium | surroundings | keyboard › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | surroundings | stick › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | surroundings | 08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | target | mouse › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | target | mouse › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | target | touch › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | target | touch › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | weather | desktop › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | weather | touch › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| chromium | weather | 08B W10 denied falls back without transmitting a local position | CACHED_PASS | PASS | 37430 | — |
| chromium | weather | REL-01 cold forecast outage and disconnect keep local play available | mới | PASS | 49596 | — |
| chrome | controls | PA-03 desktop movement tap and sprint during captured mouse look | — | UNVERIFIED | — | Có |
| chrome | controls | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | — | UNVERIFIED | — | Có |
| chrome | controls | UI-01A desktop movement P13 native lock, P03 and Escape | — | UNVERIFIED | — | Có |
| chrome | controls | UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag | — | UNVERIFIED | — | Có |
| chrome | controls | UI-01A desktop movement P13 denial, retry, late permission, focus and touch | — | UNVERIFIED | — | Có |
| chrome | controls | UI-01A desktop movement input to view and inventory | — | UNVERIFIED | — | Có |
| chrome | controls | UI-01A desktop movement P13 fishing activation, interrupted charge and deliberate cast | — | UNVERIFIED | — | Có |
| chrome | controls | UI-02 desktop movement P13 compact mouse tutorial and idle strip | — | UNVERIFIED | — | Có |
| chrome | controls | UI-02 desktop movement P13 plot wheel and seed strip under native lock | — | UNVERIFIED | — | Có |
| chrome | controls | PF-04 desktop movement quality survives reload and live change without resetting the canvas | — | UNVERIFIED | — | Có |
| chrome | farm | farm desktop › 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | — | UNVERIFIED | — | Có |
| chrome | farm | farm desktop › 1366x768 ripe crops, double pick and reload keep a single reward | — | UNVERIFIED | — | Ưu tiên |
| chrome | inventory | 1366x768 › LIFE-01 sell each product, buy once, transfer, equip and reload | — | UNVERIFIED | — | Ưu tiên |
| chrome | scene | 1366x768 › renders WebGL2 without overflow | — | UNVERIFIED | — | Có |
| chrome | scene | desktop movement, drag, reset, blur and settings survive reload | — | UNVERIFIED | — | Có |
| chrome | scene | desktop movement with hotbar, targeted light, mouse click and cancel | — | UNVERIFIED | — | Có |
| edge | controls | PA-03 desktop movement tap and sprint during captured mouse look | — | UNVERIFIED | — | Có |
| edge | controls | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | — | UNVERIFIED | — | Có |
| edge | controls | UI-01A desktop movement P13 native lock, P03 and Escape | — | UNVERIFIED | — | Có |
| edge | controls | UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag | — | UNVERIFIED | — | Có |
| edge | controls | UI-01A desktop movement P13 denial, retry, late permission, focus and touch | — | UNVERIFIED | — | Có |
| edge | controls | UI-01A desktop movement input to view and inventory | — | UNVERIFIED | — | Có |
| edge | controls | UI-01A desktop movement P13 fishing activation, interrupted charge and deliberate cast | — | UNVERIFIED | — | Có |
| edge | controls | UI-02 desktop movement P13 compact mouse tutorial and idle strip | — | UNVERIFIED | — | Có |
| edge | controls | UI-02 desktop movement P13 plot wheel and seed strip under native lock | — | UNVERIFIED | — | Có |
| edge | controls | PF-04 desktop movement quality survives reload and live change without resetting the canvas | — | UNVERIFIED | — | Có |
| edge | farm | farm desktop › 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | — | UNVERIFIED | — | Có |
| edge | farm | farm desktop › 1366x768 ripe crops, double pick and reload keep a single reward | — | UNVERIFIED | — | Ưu tiên |
| edge | inventory | 1366x768 › LIFE-01 sell each product, buy once, transfer, equip and reload | — | UNVERIFIED | — | Ưu tiên |
| edge | scene | 1366x768 › renders WebGL2 without overflow | — | UNVERIFIED | — | Có |
| edge | scene | desktop movement, drag, reset, blur and settings survive reload | — | UNVERIFIED | — | Có |
| edge | scene | desktop movement with hotbar, targeted light, mouse click and cancel | — | UNVERIFIED | — | Có |
