# Đối chiếu hàng đợi · Phase 11

[Bản trước](../hardware-look101a.json) · [Bản tinh chỉnh](hardware-look101a.json) · [Hồ sơ](README.md)

| Phạm vi | ID | Ưu tiên |
|---|---:|---:|
| 7771c2a | 98 | 14 |
| e16035b | 111 | 30 |
| Chung | 98 | 14 |
| Chỉ ở bản trước | 0 | 0 |
| Chỉ ở bản tinh chỉnh | 13 | 16 |
| Hợp theo ID | 111 | 30 |

Cùng 121 ID trong hai plan. So theo ID gốc Playwright và kiểm tên. Hai source hash khác nhau nên không gộp tệp để chạy. Số hợp chỉ phục vụ đối chiếu, chưa gồm nghĩa vụ các phase cũ. Giữ bản cũ nguyên trạng. Trong bảng, — là ngoài hàng đợi của mốc đó, ★ là ưu tiên từ tệp, không tự hạ ưu tiên cũ khi đổi revision.

Trên Windows lấy đúng mã và test của bản cần kiểm. Với e16035b, dùng bản sao mới ở thư mục kết quả riêng, giữ cả hai tệp gốc. Lệnh sau chạy từ gốc checkout bằng PowerShell.

```powershell
New-Item -ItemType Directory -Force -Path test-results
Copy-Item docs/evidence/10.1A/final/hardware-look101a.json test-results/hardware-look101a-final.json
npm run test:hardware -- --queue test-results/hardware-look101a-final.json --workers 1
```

Runner tạo mã phiên bù từ nội dung queue. Giữ remaining.json của từng lượt nếu có. Kiểm Chromium trên Iris Xe cho P1, cùng main sạch, tuyến porch, điều kiện iris101a. Đánh giá quyền, Esc ở cấp OS và cảm giác điều khiển trên Chrome và Edge Windows riêng với chuột thường và polling cao. Đối chứng laptop lai, đa chạm, Safari iPhone và Chrome Android. Đo latency, FPS, frame pacing và mở/đóng panel. Đối chiếu mọi FAIL và mục ưu tiên trước quyết định, dừng khi có rủi ro mất dữ liệu, sai đích hoặc thưởng.

| ID | Ca | 7771c2a | e16035b |
|---|---|---|---|
| `c37ec27874a4649dbe8b-c1842624d145e210a330` | touch › PB-02 harvest without audio or vibration, transaction outcome and reload | ★ DEFERRED_HARDWARE | ★ DEFERRED_HARDWARE |
| `c37ec27874a4649dbe8b-d16004c80de74a24b4a2` | mouse › PB-02 harvest without audio or vibration, transaction outcome and reload | ★ FAIL | ★ FAIL |
| `b018fb422dd9cd1fd1e5-158c6126729906402459` | UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag | — | ★ FAIL |
| `b018fb422dd9cd1fd1e5-9ee54d1d54f039eb5ad6` | UI-01A desktop movement P13 denial, retry, late permission, focus and touch | — | ★ FAIL |
| `b018fb422dd9cd1fd1e5-ededa0967764a60ef8ce` | UI-01A desktop movement P13 native lock, P03 and Escape | — | ★ FAIL |
| `18395cc24aced0df51e8-d8cc23af1365f10d0c4c` | farm desktop › 1366x768 ripe crops, double pick and reload keep a single reward | ★ DEFERRED_HARDWARE | ★ DEFERRED_HARDWARE |
| `288f69d3561a89deb9b1-b74afbe6c14d5225c5d6` | P08 C01–03 mouse hold immediately after choosing the rod between frames | ★ FAIL | ★ FAIL |
| `aca1a2e85919c7363803-1a0df71a176af5fb9b4e` | mouse › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | ★ DEFERRED_HARDWARE | ★ DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-9e21a141849a35e8ad35` | touch › PB-04 F01 F09 locked extension to ripe bed and back without a second reward | ★ DEFERRED_HARDWARE | ★ DEFERRED_HARDWARE |
| `491382254a121adeeb47-0ff299dfde4dcf2aa066` | LIFE-02 zero coins, claim once and reject full storage | — | ★ FAIL |
| `491382254a121adeeb47-1149015562d22649dba4` | Mobile V3.3 › UI-04 fixed HUD, nine stable supply targets, pause, bag and journal | ★ FAIL | ★ FAIL |
| `491382254a121adeeb47-14616a3d5fa0fa1dcbf1` | SAVE-05 Web Locks blocks a second writer until the first closes | — | ★ FAIL |
| `491382254a121adeeb47-1d29abe0646674317c93` | Mobile V3.3 › UI-04 small landscape keeps plot details, actions and seed strip reachable | ★ FAIL | ★ FAIL |
| `491382254a121adeeb47-3c84eafa04cd8d4240f9` | 07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once | — | ★ FAIL |
| `491382254a121adeeb47-5546219c136fe38b97a1` | 07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint | — | ★ FAIL |
| `491382254a121adeeb47-560557697609547f97dd` | SAVE-05 no Web Locks, stale revision cannot overwrite another client | — | ★ FAIL |
| `491382254a121adeeb47-5898d583b43b028f8270` | SAVE-02 corrupted current preserved, exported and explicitly repaired from previous | — | ★ FAIL |
| `491382254a121adeeb47-590579b196323d6e1bb8` | UI-01 desktop 1366 × 768 Pause focus, quantity and committed round trip | — | ★ FAIL |
| `491382254a121adeeb47-60facfabdd4ae4d5598b` | SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport | — | ★ FAIL |
| `491382254a121adeeb47-a5ccc40cad693880e226` | UI-01 Pause focus, quantity and committed round trip | — | ★ FAIL |
| `491382254a121adeeb47-b43052a4b36cb2422930` | 1366x768 › LIFE-01 sell each product, buy once, transfer, equip and reload | ★ DEFERRED_HARDWARE | ★ DEFERRED_HARDWARE |
| `491382254a121adeeb47-c059cb9cb1371a59a07a` | 667x375 › LIFE-01 sell each product, buy once, transfer, equip and reload | ★ DEFERRED_HARDWARE | ★ DEFERRED_HARDWARE |
| `1be41964e0574414b0cd-aea7e009101f621886ff` | touch H17 › VA-08C repeated taps, disabled audio and animation off | PASS | ★ FAIL |
| `1be41964e0574414b0cd-d4702e6ae3d47bfb1f10` | VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload | PASS | ★ FAIL |
| `1be41964e0574414b0cd-ea758d8b75da22c4a2a1` | spawn waits for Lake, restoration and the main frame before enabling the HUD | PASS | ★ FAIL |
| `4f4644ce1bc9a9704a33-3ca666cbe8322586fbf4` | keyboard › PA-01 stop, jump at dock, reset and interrupt movement | ★ FAIL | ★ FAIL |
| `3aa4c5b91f4bbc99f382-2e608bf62311f11698a6` | 1366x768 › renders WebGL2 without overflow | ★ FAIL | ★ FAIL |
| `3aa4c5b91f4bbc99f382-390059565067d97c543a` | invalid local settings are preserved with session-only fallback | ★ FAIL | ★ FAIL |
| `3aa4c5b91f4bbc99f382-a012443b5e64ad79789c` | 667x375 › renders WebGL2 without overflow | — | ★ FAIL |
| `d5f1906f292cab0ebdcd-b5ea1aeb297daa2a86e6` | 08B W10 denied falls back without transmitting a local position | ★ FAIL | ★ FAIL |
| `6ead1a02399a42553f57-0779de82d4ec50f36867` | desktop › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `6ead1a02399a42553f57-38c167ec7c17b31ea163` | coop › garden migration, joystick, gate, nap and waking up | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `6ead1a02399a42553f57-e4f1dc339392aeb016ca` | mobile › chicken care, feed, water, pet and collect across reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `87be2dcdb54c25970a35-f36ab0a1e4ed26daa31f` | touch › 08D W13 mute survives reload, touch resumes and zero master silences rain | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `87be2dcdb54c25970a35-ff60550ef951cb7db5a9` | 08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `46b3768d175a3aa7b8eb-8da21a622e9421d84644` | desktop › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `46b3768d175a3aa7b8eb-fa11ff04fcde5ce95549` | touch › PA-02 camera rest, projection, motion controls and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `b018fb422dd9cd1fd1e5-0302f8d6121ecb678ad7` | PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `b018fb422dd9cd1fd1e5-317b4dbdc32c3aeeaa5c` | PA-03 desktop movement tap and sprint during captured mouse look | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `b018fb422dd9cd1fd1e5-94e723e7645a4344b813` | UI-01A desktop movement P13 fishing activation, interrupted charge and deliberate cast | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `b018fb422dd9cd1fd1e5-d217e3ee742072f4f118` | PA-03 hybrid › run, stick, swipe, independent capture loss, swap, jump and rotate | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `b018fb422dd9cd1fd1e5-dfd40b4017e0fe125196` | PA-03 hybrid › toggle watering starts once and stops without another use | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `b018fb422dd9cd1fd1e5-fb02495921a891836ae0` | UI-01A desktop movement input to view and inventory | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `66862dbb792a0ea49e37-4d605f30a34a8b59b728` | touch › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `66862dbb792a0ea49e37-bff4adcfcd032c3a9db2` | 07C H09 H10 missing ingredients, pause, reload mid-action and aborted save | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `66862dbb792a0ea49e37-ebeaa49441ad1e3bd30f` | 07C H10 first and repeated cooking @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `66862dbb792a0ea49e37-ed894f16bb7e58239122` | desktop › 07C LIFE-03 LIFE-05 H09 H10 H11 four dishes, cancel, taste and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `cddab33864c56a94b9c3-53fcdf2ff361bc5af21e` | 07D first and repeated preview @performance | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `cddab33864c56a94b9c3-9c8a658c976d96ad2eed` | touch › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `cddab33864c56a94b9c3-e6c3b075464efa0638b5` | desktop › 07D H12–16 shelf, journal, cancel, move, Creative and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-0230b17a09bf9f361c39` | full meadow with three herds | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-109f95b5bab5172660a4` | touch › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-2f0520be984fe501a0aa` | full garden and greenhouse valve | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-381efd66b2f6a166ffc2` | buy land, greenhouse, barn, livestock and a new seed, reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-47a0421ac7f8acb93bcd` | duck touch › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-4b04b8fcac3047eaa695` | mouse › care, interrupt and hold a basket, reload the product | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-ab3e89b70b03c9d6b20f` | cow mouse › PB-05A feed, interrupt eating, pet once and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-b382ca7be3272b42cec6` | duck eggs and yard at capacity | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a73a5b0bd4945be4633-f65c2683100806bdd857` | walk the four stages in a mixed field, select every seed on touch | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `2a84b67ca6571daf27b7-4812566e4e529d91d013` | 08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-45b4dc97873ce85532ea` | farm desktop › stage sprout | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-75a44c46f91c2f4a4c9b` | farm desktop › stage growing | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-82b231e5521aab1fd379` | farm desktop › 1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-8357f11baed23525e508` | farm desktop › full inventory preserves the plant, then explicit removal clears it | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-87c29826313dca9eef79` | farm desktop › garden overview with all twelve beds at maturity | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-9343c45c64b53d6f5c1f` | farm touch › touch tools and continuous watering over adjacent plots | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-9d029e093abff426510c` | live farm › touch lettuce from bare ground through all stages with the active 4x clock | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `18395cc24aced0df51e8-d96f3a1387ff5c78fb1e` | farm desktop › stage seeded | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `288f69d3561a89deb9b1-15d4926efeb2f640d49e` | G06 switch, cancel, pause via journal, timeout and reload while casting | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `288f69d3561a89deb9b1-a130d8622bf39c57ad77` | G02 locked movement, line break and slack escape at the dock | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `288f69d3561a89deb9b1-a83bcaa8220af3009702` | touch › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `288f69d3561a89deb9b1-ced3fdd1adac654347de` | mouse › G05 complete fishing cycle, reload, journal and decision | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-15c28c7d1696ecd8982c` | touch › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-183d7c2b383e2e191da1` | touch › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-548132da1dbea8615ee1` | touch › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-6b9969cfc66c7a632119` | desktop › 07A H01 H04 switch back to auto and walk through the open store leaf | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-7490df563616a442937b` | desktop › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-8a086c2e459b8b2bd3eb` | mouse › PB-03 H01–06 H12–14 cabin, rest, rotate and place | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-9f00d48144569bb667c8` | touch › 07A LIFE-05 H05 H07 H08 hearth, rest, two drinks and interruption | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4a2f45dc9867f1ead803-f738194968929d179a98` | mouse › PB-03 F11 locked greenhouse explains the shop and blocks passage | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-2ee208b674686b200b4e` | mouse › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-435a541b9bec3bcf6218` | mouse › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-515ca98880cb045faf48` | touch › PB-04 F09 full mid-row drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-5224b0366e5a4ff7536a` | P10 inspecting soil and crops is read-only with toolHelp=true | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-655bba39ab685a30a901` | touch › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-b8de48a3f545eb6803a3` | P10 inspecting soil and crops is read-only with toolHelp=false | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-c13899a42870a0f92e93` | mouse › PB-04 F05 last seeds drag, revisit, release and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `aca1a2e85919c7363803-f5c6c0de3460711ffc63` | touch › PB-04 F12 only sprays eligible greenhouse beds | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `20adaccf75ca89e9194d-0b925453d831a1957661` | keyboard › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `20adaccf75ca89e9194d-730ed7eee30423cb6fc0` | harvest basket › PA-04 a harvest survives a tool swap and leaves only inventory in the save | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `20adaccf75ca89e9194d-7451ef0c1009f09bd021` | touch › PA-04 two arms, six slots, FOV, look, jump and reset | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `4f4644ce1bc9a9704a33-fd92480cd23a0a4d3b70` | stick › PA-01 stop, jump at dock, reset and interrupt movement | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-0397d4d31ba1d0762a48` | 1920x1080 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-2ef714ea74f69c682096` | context loss stops the scene and allows a clean reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-5c6fed41c8434612e942` | fullscreen toggles and visibility loss pauses the scene | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-78af37d8de8a98fb22cb` | touch controls › simultaneous stick and swipe, cancel releases both | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-7c10e75b52cd1d2b8ab0` | desktop movement with hotbar, targeted light, mouse click and cancel | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-91a6bef71608650701dd` | 390x844 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-c42edd3a985de2eea052` | 844x390 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-cf399c815d8723b165ed` | desktop movement, drag, reset, blur and settings survive reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-e051613c8413dbeeb1bf` | 1024x768 › renders WebGL2 without overflow | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `3aa4c5b91f4bbc99f382-ff9adbbb00d0e5555438` | touch action › select tool, aim, move and act with three pointers | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `c929bad72bb94527dbef-3883481953142f9fca45` | stick › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `c929bad72bb94527dbef-be24ceeeb5b6b34b75f0` | keyboard › PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `c929bad72bb94527dbef-d492425e7c0e9701932f` | 08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `0ff1946d855ac8cd33e1-2c10a2fc33b8ed45268c` | mouse › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `0ff1946d855ac8cd33e1-5004d46eeaccdd9e7394` | mouse › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `0ff1946d855ac8cd33e1-5761e014f37ed58621b4` | touch › PB-01 P09 P11 near miss at the porch, read the lake sign and turn away | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `0ff1946d855ac8cd33e1-707f92313f8737188cf4` | touch › PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `d5f1906f292cab0ebdcd-4c375fcb3fd392f1ecc2` | desktop › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
| `d5f1906f292cab0ebdcd-ab7d158797b0223f6bed` | touch › 08B ENV-02–05 W09–12 consent, rain, creative, offline and reload | DEFERRED_HARDWARE | DEFERRED_HARDWARE |
