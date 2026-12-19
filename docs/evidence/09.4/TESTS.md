# Chromium · 09.4 · T2 Extended tách lượt

Đã chạy đủ 106 ca. **8 đạt, 98 trượt.** Chromium 156, WebGL2 SwiftShader, một worker, không retry. [Chi tiết phương pháp](README.md).

So ID trong cases.json của từng nhóm đã kết thúc với discovery run-vfI8Jl. Giữ tên gốc để tra log. Thời gian gồm tải và thao tác, không dùng làm mốc GPU. Lượt P08 trên main trượt ở walk ghi riêng trong hồ sơ chính.

| # | Suite | Ca | Run | Giây | Kết quả |
|---:|---|---|---|---:|---|
| 1 | animals | coop · garden migration, joystick, gate, nap and waking up | run-T6QIgm | 42.3 | **FAIL** · Error: Timeout 10000ms exceeded while waiting on the predicate · L26 |
| 2 | animals | desktop · chicken care, feed, water, pet and collect across reload | run-zg6Cw9 | 61.9 | **FAIL** · walk · support.ts:84 · 12 s |
| 3 | animals | mobile · chicken care, feed, water, pet and collect across reload | run-zg6Cw9 | 53.2 | **FAIL** · walk · support.ts:84 · 12 s |
| 4 | audio | 08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background | run-uGbxpN | 63.9 | **FAIL** · walk · support.ts:84 · 12 s |
| 5 | audio | touch · 08D W13 mute survives reload, touch resumes and zero master silences rain | run-uGbxpN | 70.1 | **FAIL** · timeout 60000 ms · locator.tap · L97 |
| 6 | camera | desktop · PA-02 camera rest, projection, motion controls and reload | run-uGbxpN | 67.3 | **FAIL** · timeout 60000 ms · locator.click · L39 |
| 7 | camera | touch · PA-02 camera rest, projection, motion controls and reload | run-uGbxpN | 67.0 | **FAIL** · timeout 60000 ms · page.screenshot · L55 |
| 8 | contact | mouse · PB-02 harvest without audio or vibration, transaction outcome and reload | run-T6QIgm | 70.6 | **FAIL** · timeout 60000 ms · L84 |
| 9 | contact | touch · PB-02 harvest without audio or vibration, transaction outcome and reload | run-T6QIgm | 69.8 | **FAIL** · timeout 60000 ms |
| 10 | controls | PA-03 desktop movement tap and sprint during captured mouse look | run-uGbxpN | 58.2 | **FAIL** · Error: expect(received).toBeLessThan(expected) · L33 |
| 11 | controls | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | run-uGbxpN | 37.3 | **FAIL** · Error: expect(locator).toBeVisible() failed · locator('footer') · L85 |
| 12 | controls | PA-03 hybrid · toggle watering starts once and stops without another use | run-uGbxpN | 67.1 | **FAIL** · timeout 60000 ms · L84 |
| 13 | controls | PA-03 hybrid · run, stick, swipe, independent capture loss, swap, jump and rotate | run-uGbxpN | 66.8 | **FAIL** · timeout 60000 ms · locator.boundingBox · L161 |
| 14 | cooking | desktop · 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | run-T6QIgm | 120.8 | **FAIL** · timeout 110000 ms · mouse.move · L258 |
| 15 | cooking | touch · 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | run-T6QIgm | 120.4 | **FAIL** · timeout 110000 ms · L254 |
| 16 | cooking | 07C H09 H10 missing ingredients, pause, reload mid-action and aborted save | run-T6QIgm | 100.7 | **FAIL** · timeout 90000 ms · mouse.move · L256 |
| 17 | cooking | 07C H10 first and repeated cooking @performance | run-UUq22x | 70.7 | **FAIL** · timeout 60000 ms · mouse.move · L258 |
| 18 | decor | desktop · 07D H12–16 shelf, journal, cancel, move, Creative and reload | run-T6QIgm | 70.7 | **FAIL** · timeout 60000 ms · mouse.move · L258 |
| 19 | decor | touch · 07D H12–16 shelf, journal, cancel, move, Creative and reload | run-T6QIgm | 70.7 | **FAIL** · timeout 60000 ms · L253 |
| 20 | decor | 07D first and repeated preview @performance | run-vYZQdh | 70.7 | **FAIL** · timeout 60000 ms · mouse.move · L258 |
| 21 | depth | full garden and greenhouse valve | run-Dd4AdT | 60.5 | **FAIL** · walk · support.ts:84 · 12 s |
| 22 | depth | full meadow with three herds | run-705I8k | 60.7 | **FAIL** · walk · support.ts:84 · 12 s |
| 23 | depth | duck eggs and yard at capacity | run-T6QIgm | 60.0 | **FAIL** · walk · support.ts:84 · 12 s |
| 24 | depth | buy land, greenhouse, barn, livestock and a new seed, reload | run-T6QIgm | 56.5 | **FAIL** · walk · support.ts:84 · 12 s |
| 25 | depth | mouse · care, interrupt and hold a basket, reload the product | run-T6QIgm | 63.0 | **FAIL** · walk · support.ts:84 · 12 s |
| 26 | depth | touch · care, interrupt and hold a basket, reload the product | run-T6QIgm | 54.4 | **FAIL** · walk · support.ts:84 · 12 s |
| 27 | depth | cow mouse · PB-05A feed, interrupt eating, pet once and reload | run-T6QIgm | 60.3 | **FAIL** · walk · support.ts:84 · 12 s |
| 28 | depth | duck touch · PB-05A feed, interrupt eating, pet once and reload | run-T6QIgm | 50.5 | **FAIL** · walk · support.ts:84 · 12 s |
| 29 | depth | walk the four stages in a mixed field, select every seed on touch | run-T6QIgm | 47.4 | **FAIL** · walk · support.ts:84 · 12 s |
| 30 | environment | 08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour | run-PKQPRu | 37.7 | **FAIL** · Error: Timeout 10000ms exceeded while waiting on the predicate · L13 |
| 31 | farm | farm desktop · garden overview with all twelve beds at maturity | run-5Fdttg | 54.7 | **FAIL** · walk · support.ts:84 · 12 s |
| 32 | farm | farm desktop · 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | run-T6QIgm | 54.1 | **FAIL** · walk · support.ts:84 · 12 s |
| 33 | farm | farm desktop · rejects corrupt farm data without overwriting the old snapshot | run-T6QIgm | 38.7 | PASS |
| 34 | farm | farm desktop · 1366x768 ripe crops, double pick and reload keep a single reward | run-T6QIgm | 55.6 | **FAIL** · walk · support.ts:84 · 12 s |
| 35 | farm | farm desktop · full inventory preserves the plant, then explicit removal clears it | run-T6QIgm | 55.1 | **FAIL** · walk · support.ts:84 · 12 s |
| 36 | farm | farm desktop · stage seeded | run-T6QIgm | 53.2 | **FAIL** · walk · support.ts:84 · 12 s |
| 37 | farm | farm desktop · stage sprout | run-T6QIgm | 55.8 | **FAIL** · walk · support.ts:84 · 12 s |
| 38 | farm | farm desktop · stage growing | run-T6QIgm | 54.9 | **FAIL** · walk · support.ts:84 · 12 s |
| 39 | farm | farm touch · touch tools and continuous watering over adjacent plots | run-T6QIgm | 43.3 | **FAIL** · walk · support.ts:84 · 12 s |
| 40 | farm | live farm · touch lettuce from bare ground through all stages with the active 4x clock | run-T6QIgm | 48.8 | **FAIL** · walk · support.ts:84 · 12 s |
| 41 | fishing | mouse · G05 complete fishing cycle, reload, journal and decision | run-V61BlA | 56.3 | **FAIL** · walk · support.ts:84 · 12 s |
| 42 | fishing | touch · G05 complete fishing cycle, reload, journal and decision | run-V61BlA | 135.6 | **FAIL** · walk · support.ts:84 · 12 s |
| 43 | fishing | FISH-05 full bag retains the pending reward until explicit release | run-P7l51q | 51.9 | PASS |
| 44 | fishing | G02 locked movement, line break and slack escape at the dock | run-P7l51q | 59.9 | **FAIL** · walk · support.ts:84 · 12 s |
| 45 | fishing | P08 C01–03 mouse hold immediately after choosing the rod between frames | run-P7l51q | 54.0 | **FAIL** · walk · support.ts:84 · 12 s |
| 46 | fishing | G06 switch, cancel, pause via journal, timeout and reload while casting | run-P7l51q | 54.7 | **FAIL** · walk · support.ts:84 · 12 s |
| 47 | fixtures | mouse · PB-03 F11 locked greenhouse explains the shop and blocks passage | run-T6QIgm | 60.0 | **FAIL** · walk · support.ts:84 · 12 s |
| 48 | fixtures | mouse · PB-03 H01–06 H12–14 cabin, rest, rotate and place | run-T6QIgm | 59.4 | **FAIL** · walk · support.ts:84 · 12 s |
| 49 | fixtures | touch · PB-03 F11 locked greenhouse explains the shop and blocks passage | run-T6QIgm | 68.7 | **FAIL** · timeout 60000 ms · L105 |
| 50 | fixtures | touch · PB-03 H01–06 H12–14 cabin, rest, rotate and place | run-T6QIgm | 68.2 | **FAIL** · timeout 60000 ms · L105 |
| 51 | fixtures | desktop · 07A H01 H04 switch back to auto and walk through the open store leaf | run-T6QIgm | 70.8 | **FAIL** · timeout 60000 ms · mouse.move · L258 |
| 52 | fixtures | desktop · 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | run-T6QIgm | 70.7 | **FAIL** · timeout 60000 ms · mouse.move · L258 |
| 53 | fixtures | touch · 07A H01 H04 switch back to auto and walk through the open store leaf | run-T6QIgm | 68.3 | **FAIL** · timeout 60000 ms · locator.tap · L124 |
| 54 | fixtures | touch · 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | run-T6QIgm | 70.8 | **FAIL** · timeout 60000 ms · L253 |
| 55 | gardening | mouse · PB-04 F05 last seeds drag, revisit, release and reload | run-T6QIgm | 56.6 | **FAIL** · walk · support.ts:84 · 12 s |
| 56 | gardening | mouse · PB-04 F09 full mid-row drag, revisit, release and reload | run-T6QIgm | 56.1 | **FAIL** · walk · support.ts:84 · 12 s |
| 57 | gardening | mouse · PB-04 F01 F09 locked extension to ripe bed and back without a second reward | run-T6QIgm | 55.5 | **FAIL** · walk · support.ts:84 · 12 s |
| 58 | gardening | mouse · PB-04 F12 only sprays eligible greenhouse beds | run-T6QIgm | 57.6 | **FAIL** · walk · support.ts:84 · 12 s |
| 59 | gardening | touch · PB-04 F05 last seeds drag, revisit, release and reload | run-T6QIgm | 66.8 | **FAIL** · timeout 60000 ms |
| 60 | gardening | touch · PB-04 F09 full mid-row drag, revisit, release and reload | run-T6QIgm | 66.8 | **FAIL** · timeout 60000 ms · L105 |
| 61 | gardening | touch · PB-04 F01 F09 locked extension to ripe bed and back without a second reward | run-T6QIgm | 69.2 | **FAIL** · timeout 60000 ms · L105 |
| 62 | gardening | touch · PB-04 F12 only sprays eligible greenhouse beds | run-T6QIgm | 67.6 | **FAIL** · timeout 60000 ms · L105 |
| 63 | hands | keyboard · PA-04 two arms, six slots, FOV, look, jump and reset | run-YmvRgk | 70.8 | **FAIL** · timeout 60000 ms · mouse.move · L46 |
| 64 | hands | touch · PA-04 two arms, six slots, FOV, look, jump and reset | run-YmvRgk | 67.0 | **FAIL** · timeout 60000 ms · locator.tap · L31 |
| 65 | hands | harvest basket · PA-04 a harvest survives a tool swap and leaves only inventory in the save | run-YmvRgk | 54.8 | **FAIL** · walk · support.ts:84 · 12 s |
| 66 | inventory | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | run-Jlr4AT | 17.1 | **FAIL** · open · support.ts:59 · 15 s |
| 67 | inventory | 07B SAVE-02 recover missing current from v5 previous | run-ACB7Kq | 28.8 | **FAIL** · open · support.ts:59 · 15 s |
| 68 | inventory | 07B SAVE-02 recover missing current from v5 beforeReplace | run-ACB7Kq | 27.5 | **FAIL** · open · support.ts:59 · 15 s |
| 69 | inventory | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | run-cssmIT | 36.3 | **FAIL** · open · support.ts:59 · 15 s |
| 70 | inventory | 07B SAVE-02 denied IndexedDB never starts a writable replacement | run-ACB7Kq | 41.3 | **FAIL** · TimeoutError: locator.click: Timeout 15000ms exceeded. · L145 |
| 71 | inventory | 1366x768 · LIFE-01 sell each product, buy once, transfer, equip and reload | run-G8PdPg | 35.7 | **FAIL** · open · support.ts:59 · 15 s |
| 72 | inventory | 667x375 · LIFE-01 sell each product, buy once, transfer, equip and reload | run-G8PdPg | 29.1 | **FAIL** · open · support.ts:59 · 15 s |
| 73 | inventory | LIFE-02 zero coins, claim once and reject full storage | run-LyGKhd | 33.7 | **FAIL** · open · support.ts:59 · 15 s |
| 74 | inventory | SAVE-01 deposit while pending, reload and keep one fish | run-Jlr4AT | 29.2 | **FAIL** · Error: expect(locator).toBeEnabled() failed · getByRole('button', { name: 'Giữ cá', exact: true }) · L281 |
| 75 | inventory | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | run-ACB7Kq | 66.4 | **FAIL** · TimeoutError: locator.click: Timeout 15000ms exceeded. · L301 |
| 76 | inventory | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | run-LufukT | 33.6 | **FAIL** · open · support.ts:59 · 15 s |
| 77 | inventory | SAVE-05 Web Locks blocks a second writer until the first closes | run-IATDIv | 37.3 | **FAIL** · open · support.ts:59 · 15 s |
| 78 | inventory | SAVE-05 no Web Locks, stale revision cannot overwrite another client | run-IATDIv | 35.1 | **FAIL** · open · support.ts:59 · 15 s |
| 79 | loading | spawn waits for Lake, restoration and the main frame before enabling the HUD | run-PKQPRu | 17.2 | **FAIL** · Error: expect(locator).toBeVisible() failed · locator('footer') · L46 |
| 80 | movement | keyboard · PA-01 stop, jump at dock, reset and interrupt movement | run-uGbxpN | 58.1 | **FAIL** · walk · support.ts:84 · 12 s |
| 81 | movement | stick · PA-01 stop, jump at dock, reset and interrupt movement | run-uGbxpN | 68.1 | **FAIL** · timeout 60000 ms · L105 |
| 82 | scene | 1366x768 · renders WebGL2 without overflow | run-Dv8LB5 | 69.3 | **FAIL** · timeout 60000 ms · locator.evaluate · L44 |
| 83 | scene | 390x844 · renders WebGL2 without overflow | run-Dv8LB5 | 47.4 | PASS |
| 84 | scene | 844x390 · renders WebGL2 without overflow | run-Dv8LB5 | 74.5 | **FAIL** · timeout 60000 ms |
| 85 | scene | 667x375 · renders WebGL2 without overflow | run-Dv8LB5 | 63.3 | PASS |
| 86 | scene | 1024x768 · renders WebGL2 without overflow | run-Dv8LB5 | 66.8 | **FAIL** · timeout 60000 ms · page.screenshot · L50 |
| 87 | scene | 1920x1080 · renders WebGL2 without overflow | run-Dv8LB5 | 70.3 | **FAIL** · timeout 60000 ms · locator.evaluate · L44 |
| 88 | scene | desktop movement, drag, reset, blur and settings survive reload | run-Dv8LB5 | 67.6 | **FAIL** · Error: timeout 60000ms exceeded · L77 |
| 89 | scene | touch controls · simultaneous stick and swipe, cancel releases both | run-Dv8LB5 | 65.7 | **FAIL** · timeout 60000 ms · L111 |
| 90 | scene | desktop movement with hotbar, targeted light, mouse click and cancel | run-Dv8LB5 | 67.2 | **FAIL** · timeout 60000 ms · L135 |
| 91 | scene | touch action · select tool, aim, move and act with three pointers | run-Dv8LB5 | 66.4 | **FAIL** · timeout 60000 ms · locator.boundingBox · L156 |
| 92 | scene | missing WebGL2 gives an actionable fallback | run-Dv8LB5 | 1.1 | PASS |
| 93 | scene | context loss stops the scene and allows a clean reload | run-Dv8LB5 | 65.6 | **FAIL** · timeout 60000 ms · L200 |
| 94 | scene | invalid local settings are preserved with session-only fallback | run-Dv8LB5 | 34.5 | PASS |
| 95 | scene | fullscreen toggles and visibility loss pauses the scene | run-Dv8LB5 | 70.4 | **FAIL** · timeout 60000 ms · L215 |
| 96 | surroundings | VA-02 W01 vertical clearance under hanging flowers and over grass | run-PKQPRu | 0.8 | PASS |
| 97 | surroundings | keyboard · PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | run-PKQPRu | 54.8 | **FAIL** · walk · support.ts:84 · 12 s |
| 98 | surroundings | stick · PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | run-PKQPRu | 69.5 | **FAIL** · timeout 60000 ms · L105 |
| 99 | surroundings | 08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night | run-PKQPRu | 70.7 | **FAIL** · timeout 60000 ms · mouse.move · L258 |
| 100 | target | mouse · PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | run-uGbxpN | 70.7 | **FAIL** · timeout 60000 ms · L14 |
| 101 | target | mouse · PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | run-uGbxpN | 70.8 | **FAIL** · timeout 60000 ms · mouse.move · L258 |
| 102 | target | touch · PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | run-uGbxpN | 70.7 | **FAIL** · timeout 60000 ms · locator.tap · L14 |
| 103 | target | touch · PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | run-uGbxpN | 70.9 | **FAIL** · timeout 60000 ms · L82 |
| 104 | weather | desktop · 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | run-PKQPRu | 32.8 | **FAIL** · Error: Timeout 10000ms exceeded while waiting on the predicate · L51 |
| 105 | weather | touch · 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | run-PKQPRu | 33.0 | **FAIL** · Error: expect(received).toBeGreaterThan(expected) · L51 |
| 106 | weather | 08B W10 denied falls back without transmitting a local position | run-PKQPRu | 26.8 | PASS |
