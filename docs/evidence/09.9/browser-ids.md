# Kiểm thử trình duyệt theo ID · D128

[Nhật ký nghiệm thu](tests.md) · [124 ID và phân bổ](results.json) · [Lỗi tại điểm dừng](failures.json) · [Hàng đợi riêng](hardware.json) · [D126](../09.8C/refinement/results.json)

Cùng ID chỉ để đối chiếu đường đi của ca kiểm. Hai lượt có nguồn, build và phạm vi riêng. Dấu gạch ngang ở D126 nghĩa là ngoài danh sách kiểm khi ấy. Cột ms là thời lượng ca theo Playwright, gồm cả thời gian chờ. Dấu * ở cột 11 chỉ ID ưu tiên trong hàng đợi.

## chromium

| ID | Tệp và ca | D126 | D128 | ms | 11 |
|---|---|---|---|---:|---|
| `6ead1a02399a42553f57-38c167ec7c17b31ea163` | animals.spec.ts · coop / garden migration, joystick, gate, nap and waking up | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `6ead1a02399a42553f57-0779de82d4ec50f36867` | animals.spec.ts · desktop / chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `6ead1a02399a42553f57-e4f1dc339392aeb016ca` | animals.spec.ts · mobile / chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `87be2dcdb54c25970a35-ff60550ef951cb7db5a9` | audio.spec.ts · 08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `87be2dcdb54c25970a35-f36ab0a1e4ed26daa31f` | audio.spec.ts · touch / 08D W13 mute survives reload, touch resumes and zero master silences rain | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `46b3768d175a3aa7b8eb-8da21a622e9421d84644` | camera.spec.ts · desktop / PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `46b3768d175a3aa7b8eb-fa11ff04fcde5ce95549` | camera.spec.ts · touch / PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `c37ec27874a4649dbe8b-d16004c80de74a24b4a2` | contact.spec.ts · mouse / PB-02 harvest without audio or vibration, transaction outcome and reload | FAIL | FAIL | 70843 | Ưu tiên * |
| `c37ec27874a4649dbe8b-c1842624d145e210a330` | contact.spec.ts · touch / PB-02 harvest without audio or vibration, transaction outcome and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên * |
| `b018fb422dd9cd1fd1e5-317b4dbdc32c3aeeaa5c` | controls.spec.ts · PA-03 desktop movement tap and sprint during captured mouse look | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `b018fb422dd9cd1fd1e5-0302f8d6121ecb678ad7` | controls.spec.ts · PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `b018fb422dd9cd1fd1e5-dfd40b4017e0fe125196` | controls.spec.ts · PA-03 hybrid / toggle watering starts once and stops without another use | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `b018fb422dd9cd1fd1e5-d217e3ee742072f4f118` | controls.spec.ts · PA-03 hybrid / run, stick, swipe, independent capture loss, swap, jump and rotate | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `66862dbb792a0ea49e37-ed894f16bb7e58239122` | cooking.spec.ts · desktop / 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `66862dbb792a0ea49e37-4d605f30a34a8b59b728` | cooking.spec.ts · touch / 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `66862dbb792a0ea49e37-bff4adcfcd032c3a9db2` | cooking.spec.ts · 07C H09 H10 missing ingredients, pause, reload mid-action and aborted save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `66862dbb792a0ea49e37-ebeaa49441ad1e3bd30f` | cooking.spec.ts · 07C H10 first and repeated cooking @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `cddab33864c56a94b9c3-e6c3b075464efa0638b5` | decor.spec.ts · desktop / 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `cddab33864c56a94b9c3-9c8a658c976d96ad2eed` | decor.spec.ts · touch / 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `cddab33864c56a94b9c3-53fcdf2ff361bc5af21e` | decor.spec.ts · 07D first and repeated preview @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-2f0520be984fe501a0aa` | depth.spec.ts · full garden and greenhouse valve | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-0230b17a09bf9f361c39` | depth.spec.ts · full meadow with three herds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-b382ca7be3272b42cec6` | depth.spec.ts · duck eggs and yard at capacity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-381efd66b2f6a166ffc2` | depth.spec.ts · buy land, greenhouse, barn, livestock and a new seed, reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-4b04b8fcac3047eaa695` | depth.spec.ts · mouse / care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-109f95b5bab5172660a4` | depth.spec.ts · touch / care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-ab3e89b70b03c9d6b20f` | depth.spec.ts · cow mouse / PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-47a0421ac7f8acb93bcd` | depth.spec.ts · duck touch / PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a73a5b0bd4945be4633-f65c2683100806bdd857` | depth.spec.ts · walk the four stages in a mixed field, select every seed on touch | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `2a84b67ca6571daf27b7-4812566e4e529d91d013` | environment.spec.ts · 08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-87c29826313dca9eef79` | farm.spec.ts · farm desktop / garden overview with all twelve beds at maturity | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-82b231e5521aab1fd379` | farm.spec.ts · farm desktop / 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-0d7c6f1ccb1f74b25d7e` | farm.spec.ts · farm desktop / rejects corrupt farm data without overwriting the old snapshot | PASS | FAIL | 67215 | Ưu tiên * |
| `18395cc24aced0df51e8-d8cc23af1365f10d0c4c` | farm.spec.ts · farm desktop / 1366x768 ripe crops, double pick and reload keep a single reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên * |
| `18395cc24aced0df51e8-8357f11baed23525e508` | farm.spec.ts · farm desktop / full inventory preserves the plant, then explicit removal clears it | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-d96f3a1387ff5c78fb1e` | farm.spec.ts · farm desktop / stage seeded | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-45b4dc97873ce85532ea` | farm.spec.ts · farm desktop / stage sprout | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-75a44c46f91c2f4a4c9b` | farm.spec.ts · farm desktop / stage growing | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-9343c45c64b53d6f5c1f` | farm.spec.ts · farm touch / touch tools and continuous watering over adjacent plots | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `18395cc24aced0df51e8-9d029e093abff426510c` | farm.spec.ts · live farm / touch lettuce from bare ground through all stages with the active 4x clock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `288f69d3561a89deb9b1-ced3fdd1adac654347de` | fishing.spec.ts · mouse / G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `288f69d3561a89deb9b1-a83bcaa8220af3009702` | fishing.spec.ts · touch / G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `288f69d3561a89deb9b1-94bab275e50ddb5f5ad7` | fishing.spec.ts · FISH-05 full bag retains the pending reward until explicit release | PASS | FAIL | 61824 | Ưu tiên * |
| `288f69d3561a89deb9b1-a130d8622bf39c57ad77` | fishing.spec.ts · G02 locked movement, line break and slack escape at the dock | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `288f69d3561a89deb9b1-b74afbe6c14d5225c5d6` | fishing.spec.ts · P08 C01–03 mouse hold immediately after choosing the rod between frames | FAIL | FAIL | 70822 | Ưu tiên * |
| `288f69d3561a89deb9b1-15d4926efeb2f640d49e` | fishing.spec.ts · G06 switch, cancel, pause via journal, timeout and reload while casting | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-f738194968929d179a98` | fixtures.spec.ts · mouse / PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-8a086c2e459b8b2bd3eb` | fixtures.spec.ts · mouse / PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-548132da1dbea8615ee1` | fixtures.spec.ts · touch / PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-183d7c2b383e2e191da1` | fixtures.spec.ts · touch / PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-6b9969cfc66c7a632119` | fixtures.spec.ts · desktop / 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-7490df563616a442937b` | fixtures.spec.ts · desktop / 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-15c28c7d1696ecd8982c` | fixtures.spec.ts · touch / 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `4a2f45dc9867f1ead803-9f00d48144569bb667c8` | fixtures.spec.ts · touch / 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `aca1a2e85919c7363803-c13899a42870a0f92e93` | gardening.spec.ts · mouse / PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `aca1a2e85919c7363803-2ee208b674686b200b4e` | gardening.spec.ts · mouse / PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `aca1a2e85919c7363803-1a0df71a176af5fb9b4e` | gardening.spec.ts · mouse / PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên * |
| `aca1a2e85919c7363803-435a541b9bec3bcf6218` | gardening.spec.ts · mouse / PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `aca1a2e85919c7363803-655bba39ab685a30a901` | gardening.spec.ts · touch / PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `aca1a2e85919c7363803-515ca98880cb045faf48` | gardening.spec.ts · touch / PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `aca1a2e85919c7363803-9e21a141849a35e8ad35` | gardening.spec.ts · touch / PB-04 F01 F09 locked extension to ripe bed and back without a second reward | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên * |
| `aca1a2e85919c7363803-f5c6c0de3460711ffc63` | gardening.spec.ts · touch / PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `20adaccf75ca89e9194d-0b925453d831a1957661` | hands.spec.ts · keyboard / PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `20adaccf75ca89e9194d-7451ef0c1009f09bd021` | hands.spec.ts · touch / PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `20adaccf75ca89e9194d-730ed7eee30423cb6fc0` | hands.spec.ts · harvest basket / PA-04 a harvest survives a tool swap and leaves only inventory in the save | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `491382254a121adeeb47-3c84eafa04cd8d4240f9` | inventory.spec.ts · 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | FAIL | FAIL | 63636 | Ưu tiên * |
| `491382254a121adeeb47-b6453a32bb2eef27f9ab` | inventory.spec.ts · 07B SAVE-02 recover missing current from v5 previous | FAIL | FAIL | 57864 | Ưu tiên * |
| `491382254a121adeeb47-bce425ca3cb530242b88` | inventory.spec.ts · 07B SAVE-02 recover missing current from v5 beforeReplace | PASS | FAIL | 55938 | Ưu tiên * |
| `491382254a121adeeb47-5546219c136fe38b97a1` | inventory.spec.ts · 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | FAIL | FAIL | 66863 | Ưu tiên * |
| `491382254a121adeeb47-2290dccb28236cad1762` | inventory.spec.ts · 07B SAVE-02 denied IndexedDB never starts a writable replacement | FAIL | FAIL | 59524 | Ưu tiên * |
| `491382254a121adeeb47-b43052a4b36cb2422930` | inventory.spec.ts · 1366x768 / LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên * |
| `491382254a121adeeb47-c059cb9cb1371a59a07a` | inventory.spec.ts · 667x375 / LIFE-01 sell each product, buy once, transfer, equip and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Ưu tiên * |
| `491382254a121adeeb47-0ff299dfde4dcf2aa066` | inventory.spec.ts · LIFE-02 zero coins, claim once and reject full storage | FAIL | FAIL | 66182 | Ưu tiên * |
| `491382254a121adeeb47-f1c94f3f17ef9d840ef1` | inventory.spec.ts · SAVE-01 deposit while pending, reload and keep one fish | FAIL | FAIL | 54746 | Ưu tiên * |
| `491382254a121adeeb47-5898d583b43b028f8270` | inventory.spec.ts · SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | FAIL | FAIL | 56492 | Ưu tiên * |
| `491382254a121adeeb47-60facfabdd4ae4d5598b` | inventory.spec.ts · SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | FAIL | FAIL | 68329 | Ưu tiên * |
| `491382254a121adeeb47-14616a3d5fa0fa1dcbf1` | inventory.spec.ts · SAVE-05 Web Locks blocks a second writer until the first closes | FAIL | FAIL | 66869 | Ưu tiên * |
| `491382254a121adeeb47-560557697609547f97dd` | inventory.spec.ts · SAVE-05 no Web Locks, stale revision cannot overwrite another client | FAIL | FAIL | 67083 | Ưu tiên * |
| `1be41964e0574414b0cd-ea758d8b75da22c4a2a1` | loading.spec.ts · spawn waits for Lake, restoration and the main frame before enabling the HUD | FAIL | FAIL | 19675 | Ưu tiên * |
| `1be41964e0574414b0cd-d4702e6ae3d47bfb1f10` | loading.spec.ts · VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | FAIL | FAIL | 71034 | Ưu tiên * |
| `1be41964e0574414b0cd-aea7e009101f621886ff` | loading.spec.ts · touch H17 / VA-08C repeated taps, disabled audio and animation off | FAIL | FAIL | 71189 | Ưu tiên * |
| `4f4644ce1bc9a9704a33-3ca666cbe8322586fbf4` | movement.spec.ts · keyboard / PA-01 stop, jump at dock, reset and interrupt movement | FAIL | FAIL | 71519 | Ưu tiên * |
| `4f4644ce1bc9a9704a33-fd92480cd23a0a4d3b70` | movement.spec.ts · stick / PA-01 stop, jump at dock, reset and interrupt movement | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-2e608bf62311f11698a6` | scene.spec.ts · 1366x768 / renders WebGL2 without overflow | FAIL | FAIL | 70945 | Ưu tiên * |
| `3aa4c5b91f4bbc99f382-91a6bef71608650701dd` | scene.spec.ts · 390x844 / renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-c42edd3a985de2eea052` | scene.spec.ts · 844x390 / renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-a012443b5e64ad79789c` | scene.spec.ts · 667x375 / renders WebGL2 without overflow | FAIL | FAIL | 71495 | Ưu tiên * |
| `3aa4c5b91f4bbc99f382-e051613c8413dbeeb1bf` | scene.spec.ts · 1024x768 / renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-0397d4d31ba1d0762a48` | scene.spec.ts · 1920x1080 / renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-cf399c815d8723b165ed` | scene.spec.ts · desktop movement, drag, reset, blur and settings survive reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-78af37d8de8a98fb22cb` | scene.spec.ts · touch controls / simultaneous stick and swipe, cancel releases both | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-7c10e75b52cd1d2b8ab0` | scene.spec.ts · desktop movement with hotbar, targeted light, mouse click and cancel | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-ff9adbbb00d0e5555438` | scene.spec.ts · touch action / select tool, aim, move and act with three pointers | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-44377fed90bdeb299a76` | scene.spec.ts · missing WebGL2 gives an actionable fallback | PASS | PASS | 3423 | — |
| `3aa4c5b91f4bbc99f382-2ef714ea74f69c682096` | scene.spec.ts · context loss stops the scene and allows a clean reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `3aa4c5b91f4bbc99f382-390059565067d97c543a` | scene.spec.ts · invalid local settings are preserved with session-only fallback | FAIL | FAIL | 71194 | Ưu tiên * |
| `3aa4c5b91f4bbc99f382-5c6fed41c8434612e942` | scene.spec.ts · fullscreen toggles and visibility loss pauses the scene | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `c929bad72bb94527dbef-ec73a763d345ca3d4b08` | surroundings.spec.ts · VA-02 W01 vertical clearance under hanging flowers and over grass | PASS | PASS | 2596 | — |
| `c929bad72bb94527dbef-be24ceeeb5b6b34b75f0` | surroundings.spec.ts · keyboard / PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `c929bad72bb94527dbef-3883481953142f9fca45` | surroundings.spec.ts · stick / PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `c929bad72bb94527dbef-d492425e7c0e9701932f` | surroundings.spec.ts · 08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `0ff1946d855ac8cd33e1-2c10a2fc33b8ed45268c` | target.spec.ts · mouse / PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `0ff1946d855ac8cd33e1-5004d46eeaccdd9e7394` | target.spec.ts · mouse / PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `0ff1946d855ac8cd33e1-707f92313f8737188cf4` | target.spec.ts · touch / PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `0ff1946d855ac8cd33e1-5761e014f37ed58621b4` | target.spec.ts · touch / PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `d5f1906f292cab0ebdcd-4c375fcb3fd392f1ecc2` | weather.spec.ts · desktop / 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `d5f1906f292cab0ebdcd-ab7d158797b0223f6bed` | weather.spec.ts · touch / 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE | — | Có |
| `d5f1906f292cab0ebdcd-b5ea1aeb297daa2a86e6` | weather.spec.ts · 08B W10 denied falls back without transmitting a local position | PASS | FAIL | 71176 | Ưu tiên * |

## chrome

| ID | Tệp và ca | D126 | D128 | ms | 11 |
|---|---|---|---|---:|---|
| `b018fb422dd9cd1fd1e5-484c2a0cc95b84debaab` | controls.spec.ts · PA-03 desktop movement tap and sprint during captured mouse look | — | UNVERIFIED | — | Có |
| `b018fb422dd9cd1fd1e5-cf0a7a7bd26a5fbec44e` | controls.spec.ts · PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | — | UNVERIFIED | — | Có |
| `18395cc24aced0df51e8-f228aeb2d88853e4713a` | farm.spec.ts · farm desktop / 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | — | UNVERIFIED | — | Có |
| `18395cc24aced0df51e8-4db401d212a33e7182bc` | farm.spec.ts · farm desktop / 1366x768 ripe crops, double pick and reload keep a single reward | — | UNVERIFIED | — | Ưu tiên * |
| `491382254a121adeeb47-2befe2b738df09c828b9` | inventory.spec.ts · 1366x768 / LIFE-01 sell each product, buy once, transfer, equip and reload | — | UNVERIFIED | — | Ưu tiên * |
| `3aa4c5b91f4bbc99f382-48fb8c68b795cdb63607` | scene.spec.ts · 1366x768 / renders WebGL2 without overflow | — | UNVERIFIED | — | Có |
| `3aa4c5b91f4bbc99f382-b19a50b71749c2a0a223` | scene.spec.ts · desktop movement, drag, reset, blur and settings survive reload | — | UNVERIFIED | — | Có |
| `3aa4c5b91f4bbc99f382-0e3cafbd259b465c0601` | scene.spec.ts · desktop movement with hotbar, targeted light, mouse click and cancel | — | UNVERIFIED | — | Có |

## edge

| ID | Tệp và ca | D126 | D128 | ms | 11 |
|---|---|---|---|---:|---|
| `b018fb422dd9cd1fd1e5-7e031f1b56f8e0605778` | controls.spec.ts · PA-03 desktop movement tap and sprint during captured mouse look | — | UNVERIFIED | — | Có |
| `b018fb422dd9cd1fd1e5-4608cb15e78b495302fe` | controls.spec.ts · PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | — | UNVERIFIED | — | Có |
| `18395cc24aced0df51e8-11b392c63dd869e04fea` | farm.spec.ts · farm desktop / 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | — | UNVERIFIED | — | Có |
| `18395cc24aced0df51e8-2bf645bfaae599e988fb` | farm.spec.ts · farm desktop / 1366x768 ripe crops, double pick and reload keep a single reward | — | UNVERIFIED | — | Ưu tiên * |
| `491382254a121adeeb47-9de222dae1c04cdc825c` | inventory.spec.ts · 1366x768 / LIFE-01 sell each product, buy once, transfer, equip and reload | — | UNVERIFIED | — | Ưu tiên * |
| `3aa4c5b91f4bbc99f382-ca4d29aebcfd6018f40d` | scene.spec.ts · 1366x768 / renders WebGL2 without overflow | — | UNVERIFIED | — | Có |
| `3aa4c5b91f4bbc99f382-06c58c2fa5285cde71c4` | scene.spec.ts · desktop movement, drag, reset, blur and settings survive reload | — | UNVERIFIED | — | Có |
| `3aa4c5b91f4bbc99f382-4b5fe0f16744e6cc4f66` | scene.spec.ts · desktop movement with hotbar, targeted light, mouse click and cancel | — | UNVERIFIED | — | Có |
