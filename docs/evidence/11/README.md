# Cloud11 · Checkpoint và nghiệm thu

**Mới nhất · [D149 · Hotfix PF-04 và báo cáo tích lũy](hotfix/README.md)** · 833eced, 686 unit, 61 Chromium PASS, 3 FAIL. Đủ điều kiện review phát triển cá nhân. [Queue hiện tại](hotfix/hardware-cloud11.json). Giữ kết quả D148 dưới đây làm lịch sử.

[D148](../../DECISIONS.md#d148) · 688d6c3 · Phase 11 và 12A · Development/Release PARTIAL. Resume theo commit cuối, cùng base, session cloud11 và workers 1. Xem test:report, khóa và hash trước khi resume runner.

## Bàn giao tích hợp 11 + 12A · 27/12/2026

**Có thể thử riêng trên hồ sơ mới sau khi backup.** Build, đồ họa, mở game, lưu và phục hồi đã có kiểm chứng trên Cloud. Ba hành trình đi bộ còn FAIL. Không dùng save duy nhất để thử. Development Acceptance PARTIAL theo D85 và D148. Release Acceptance PARTIAL, chưa đủ căn cứ Ready for Review hoặc merge. 12B hoãn.

[Ghi chú bản dựng, cách kiểm và checklist](../12A/README.md) · [Hướng dẫn chơi, backup, rollback](../../../README.md) · [Ma trận 187 ID](matrix.md) · [Ba lỗi](failures.json) · [Queue](hardware-cloud11.json)

| Phạm vi | Trước → ứng viên | Giới hạn kết luận |
|---|---|---|
| PF-01 · Node 3.600 tick | 709.002 → 131.758 hypot, trung vị tổng AI 47,00 → 36,26 ms | 5 hash trạng thái khớp. Lịch chạy và tải nền khác nhau, ưu tiên đếm phép tính |
| PF-02 · Draw đầu Low / Medium / High | 122 / 140 / 176 → 116 / 131 / 167 | Tam giác khớp, chưa đo GPU hoặc đỉnh toàn tuyến |
| PF-03 · 10 vòng fixture | Bỏ 20.328 bản tạm mỗi vòng, giảm 7.362.128 B heap còn giữ ở vòng cuối | Sau GC rời cảnh gần nhau. Không suy leak hoặc mức tiết kiệm trên thiết bị |
| Tải | 3.716.704 → 3.741.123 B thô, Low lạnh đến HUD 6.686 → 7.108 ms | Dưới 20/100 MB. Một cặp chậm hơn, chưa chứng minh cải thiện thời gian mở |
| PF-04 · Auto và manual | Từ mức khóa khi vào game sang bộ chọn bền qua reload, đổi khi chạy | Kiểm cửa sổ 5/15/30 s, canvas và context. Cần đo phí chuyển, máy lai và nhiệt |
| QA-02 · J03 | Trung vị 687,6 ms tại D146 → 482,55 ms lượt chẩn đoán này | Lần đầu 1.612 ms, giữ UI05-02, cần máy và điều kiện khớp |

### D và tự rà soát

Một nhánh `phase/11-cloud-optimization`, [PR #31 vào main](https://github.com/longnv99/slow-life-farm/pull/31). Base 688d6c3. Chốt runtime và đầu vào D ở b39f0dc. Các checkpoint push lần lượt 5b6a54d, 9bde11c, aaf7497, 5ac41ff, fe77c68, 3247a38, 8c113eb và b39f0dc. Chỉ bổ sung hồ sơ sau D. Giữ nguyên checksum queue, không gộp với các hàng đợi cũ.

```sh
opts="--session cloud11 --workers 1 --base 688d6c3 --task phase --scope shell,clock,animals,session,scene,landscape,water,farm,world,ui,input,settings,save,fishing,inventory,audio,infra,environment,loading --tier T3 --perf P3"
npm run test:plan -- $opts
npm run test:changed -- $opts
npm run test:report -- --session cloud11
```

Cloud Linux, Node 24.22.3, Chromium 156.0.8078.79 SwiftShader, workers 1. Dùng [slow_life_cloud_run](../../CLOUD_DEVELOPMENT.md) cho browser. Một lượt D theo 11.5 Full Playwright và P3 toàn diện, bao gồm 12A để tránh lặp. PB05A không có ước lượng, D107 chỉ khớp 23 ca với 873 s, dự trù 40–60 phút. T3 yêu cầu fresh, 64 mới, 0 dùng lại. Trước D dùng lại một tệp unit và hai bước trong các lượt hẹp. Không gia hạn PASS.

- veDSuB · 2.538,669 s, exit 1. Static, strategy 92/92, typecheck, lint, Vitest 678/678 trong 29 tệp và build PASS. So manifest sau D khớp mọi byte. Chromium 155 ID có 61 PASS, 3 FAIL và 91 DEFERRED_HARDWARE. Chrome và Edge mỗi loại 16 UNVERIFIED vì không mở được probe. P3 DEFERRED_HARDWARE. 58 ca qua trước đây đều qua lại, không phát hiện PASS → FAIL khi khớp theo project, spec, tên. Ba mới PF-04 và hai REL-01 qua. Ba lỗi cũ không thay đổi.
- PB-02 / P08 / PA-01 · 69.827 / 68.781 / 72.473 ms toàn ca. Đều hết đúng 12 s tại walk W, trước các assertion thu, chọn cần hoặc nhảy. PA-01 có khoảng khung 1.423–1.754 ms, z từ 0 đến −1,507. Control chuẩn 15 s chưa lấy được mẫu, stopWalk false. Không thay đổi assertion, thời hạn hay phân loại.
- Giả thuyết khởi động che mất dữ liệu được kiểm riêng bằng `node docs/evidence/11/walk.mjs --diagnostic`. [Log](walk.json) cùng dist, 1366×768, V2, P07. HUD xuất hiện sau 18.872 ms, W sau khi trở về hiên. Sau 11.103,5 ms có 7 callback, tick 65 → 100, z 0 → −1,289. Mỗi callback chạm giới hạn 5 bước, slowTicks true. Thiếu tick hoạt động trong thời gian đi trên Cloud. Log riêng không thay control D hoặc khẳng định kết quả sau bước đi. Không tăng catch-up, đổi tốc độ, dịch chuyển hoặc giảm hình để vượt hạn.
- QA-03/04 có bằng chứng H17 mất context, reload, mất focus, P13, từ chối vị trí, mất dự báo, disconnect, SAVE-01–05, import sai, rollback giao dịch và bản sao khác hồ sơ. Mô phỏng chuột và touch có UI-04, zoom 200%, chín nút và dải hạt. Hồi quy hai ca UI-04 cũ qua cùng lô. Thử nghiệm mất mạng trong phiên không đảm bảo mở lại offline. Chưa khẳng định mọi đường kết hợp trên thiết bị.
- Đã đọc lại diff tích lũy, kiểm vòng đời tay, nước, shadow, target, texture lỗi, setting cũ và quyền ghi. Đã tách phần cần giữ qua đổi mức, sửa điểm vào P07 cho chẩn đoán, selector hạ tầng/Auto, link checklist, dòng CRLF notice và thu hồi tiến trình preview. Giữ cảnh báo chunk, [lịch sử issue](../../KNOWN_ISSUES.md), [nguồn và quyền](../../ASSET_MANIFEST.md). Không sửa world, giá, điều khiển, thời gian offline hoặc ngưỡng QA.

### Pending Hardware QA

129 ID gồm Chromium 97 (91 hoãn, ba walk FAIL và ba startup đã qua cần đối chứng), Chrome 16 và Edge 16. Có 13 ưu tiên. Không cộng chồng 6 ca chạy ở cả hai nơi. Chuyển [queue gốc](hardware-cloud11.json) về test-results trên Windows cùng nguồn b39f0dc, giữ nguyên byte public/*.txt. Nếu khác nguồn lập plan mới, không chép PASS. Lệnh khi được phép kiểm phần cứng

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/11/hardware-cloud11.json test-results/hardware-cloud11.json
npm run test:hardware -- --queue test-results/hardware-cloud11.json --workers 1
```

- Ưu tiên Iris Xe Chromium 1366×768, kiểm lại W và các bước sau, J03 đầu/lặp, PA02-01, P13, H17, quyền, âm thanh, cảm ứng và máy lai. Giữ P2 từng nguồn, P3 từng tuyến 3×60 s, p95/p99/max, CPU, GPU, heap, VRAM và độ trễ. Xem [backlog đầy đủ từ 06A](../../../phases/11-qa.md) và [Budget](../../PERFORMANCE_BUDGET.md). Không suy GPU Chrome/Edge từ Chromium.
- Low–High và Auto khi thu, câu, mưa, trong nhà, quay cảnh và trên máy nóng. Kiểm stress fullFarm và 60 phút thực, ít nhất 10 vòng ra vào, reset, đổi preset và phục hồi context. Chạy đủ trồng, nuôi, câu, bán, bếp, đặt đồ, đổi trời, thưởng và reload trên chính ứng viên. Đối chiếu V1–V6, font lớn, vùng an toàn, haptic, mute, focus, điều khiển và âm trên Android Chrome, Safari iOS. QA-05 cần 3×20 phút với người chơi.
- Chủ dự án xem xét lại trước khi đóng PF-00–05, AN-05, QA-01–05, REL-02/03 và trước mọi quyết định public. Chỉ dùng giới hạn cá nhân D148. Không merge, không deploy, không publish. Đề xuất tiêu đề PR “Phase 11 · Cloud optimization & QA + 12A personal preparation”. Dùng phần tổng kết này làm mô tả kèm tình trạng PARTIAL.

## Nhật ký triển khai

- 11.0A · Fixture ripeFarm dùng chung depth và replay 600 tick × 4, 60 ô chín, 16 con, mưa, đi bến, giữ cần, hủy và so snapshot. Unit qua 251 ms lượt đầu nhưng runner loại do fingerprint đổi khi tạo cache Vite. Kiểm lại T1/P0 sau khi cache ổn định qua 2,05 s toàn CLI. Typecheck qua. Giữ riêng ba FAIL walk 12 s và J03 tại [D147](../10.5/final/README.md). Không suy PASS browser từ replay.
- 11.0A · 91/91 strategy sau khi chuyển ra khỏi sandbox (lượt sandbox báo lỗi cấp file). test:simulate phase 152 Chromium, tối đa 61 Cloud, 97 hardware, giao 6. Không cắt 91 ca chuyển máy. Hash spec tính một lần theo projectKey thay vì từng ID, hash unit một lần thay vì tới ba lượt. Không ước tính tiết kiệm wall time từ số này.
- 11.0B · PF-00 PARTIAL. Build Lake-DcrYR4_a, 3.716.704 B thô, cảnh báo chunk >500 kB. Chạy từ gốc sau build với `node docs/evidence/11/browser.mjs --diagnostic` trên dist nhàn rỗi, Chromium 156.0.8078.79, 667×375 DPR1, V2, OFF, fixture mặc định, một tab, WebGL2 SwiftShader. Log theo viewport render, mốc rAF, shader, readPixels, React commits, heap JS, transfer và footer. Callback đầu có lệnh vẽ, không phải GPU timer. Cold Low 28 bóng + 15 gương + 79 chính = 122, vượt 120. HUD lạnh 6685,5 ms, ấm 8100,6 ms dù transfer giảm 1.854.171 → 10.800 B. Một cặp không đủ kết luận. Tách lệnh gương thừa và bốn dây bến cùng vật liệu, tiếp đến vòng đời texture/target. Không cắt cây, cỏ, bóng hay nhịp mô phỏng.
- CPU · `node docs/evidence/11/profile.mjs --diagnostic`, [log](before.json). Node/Vite, không so với thời gian browser. 5 × 3600 tick mưa, W 420 tick, HUD mỗi 8. Lượt 0 đếm 709.002 hypot, bỏ khỏi timing. Các bộ ba là tổng, p95 và max ms từng hệ, agentMs nằm trong simulation. Tổng AI 45,82–62,39 ms, ưu tiên kiểm lọc khoảng cách trước khi thay đổi query hay HUD. Hai lần chạy cùng hash world, pose và agents. Quét 360 hướng, gương xét tới 247 hướng ở hiên dù mặt hồ dạng đĩa.

## Đối chứng lịch sử

Giữ các cặp và lịch kiểm riêng theo [gate 11](../../../phases/11-qa.md). [06](../../PERFORMANCE_BUDGET.md) vườn đỉnh 145 draw, 34 khoảng >100 ms. 06A–08 K11-03, P06-02, PB03/04/05, H07, E08-01/02 cần trace xoay, chọn cần, kính, bếp và mưa lần đầu + 9 lần lặp. [09.0A](../09.0A/README.md) nền preset, [09.9 C](../09.9/performance.md) 2.078.540 B, Low 62–106 draw trong 30 khung, V6 touch riêng 113. [10.5](../10.5/gate.md) giữ PA02-01, ba walk và J03. Các fixture, góc, build và máy khác nhau. Không suy cải thiện hoặc trần máy từ so chéo. Cần P2 từng nguồn, P3 ứng viên, trace CPU/GPU độc lập, cold/warm, p99/max, >100 ms và đầu vào trên máy đích.
- 11.1 · PF-01 [CPU](cpu.json). Lọc theo hai trục trước hypot, giữ so chính xác khi sát nhau, dùng lại độ dài tới đích và bỏ tạo điểm khi đứng. 709.002 → 131.758 hypot (-81,4%), trung vị tổng agentMs của 4 lượt 47,00 → 36,26 ms. Hash 03118733… trùng cả 5/5. Không đổi 60/4/1, RNG, bước bỏ, thứ tự hay cache đích động. T1/P0 targeted replay, animals, contact, target, fishing 94/94. GC, React khi chơi dài, P2 và mức lợi trên thiết bị UNVERIFIED.
- 11.2 · PF-02 PARTIAL. Quét theo profile, số hướng phải xét gương ở hiên 247 → 201, bến 360 → 360, vườn 268 → 207, phòng 221 → 179, bờ đông 281 → 215. Bao trụ 28 m rộng hơn bán kính tối đa 26,82 m. Giữ kiểm lens, cache dirty khi trở lại và mọi lớp gió. Bốn dây bến dùng cùng vật liệu, một bounds chung có thể gửi thêm tam giác ở rìa. [Trước](base/low-cold.jpg) và [sau](gpu/low-cold.jpg) không thấy mất chi tiết ở khung mở đầu. [Log](gpu/low-cold.json) Low lạnh 25 + 15 + 76 = 116 thay vì 122, số tam giác từng pass bằng nhau. Không suy ra thời gian GPU. 50 kiểm graphics qua, V1–V6 toàn tuyến, mưa, cận dây và phần cứng còn mở.
- 11.3 · PF-03 PARTIAL. `node --expose-gc docs/evidence/11/memory.mjs --diagnostic` so [trước](memory-before.json) / [sau](memory-after.json). Batch → buckets → Matrix4 + Color tồn tại sau sao chép, nay xóa sau bind. Mỗi vòng 20.328 instance → 0 bản tạm, 192/192 mesh được dispose × 10. Heap vòng 10 lúc giữ Batch 27.726.368 → 20.364.240 B, sau GC rời cảnh 19.755.600 → 19.735.392 B. Đây là fixture cỏ và hoa Node, không chứng minh leak trong game hoặc VRAM. Hai WebP gỗ giữ nén và sampler, trả muộn sau dispose không upload, lỗi dùng màu sẵn trên model. 51 graphics qua gồm giả lập mất asset, typecheck qua. Giữ lazy Lake, không thêm decoder. Còn kiểm rời cảnh thực, ảnh hỏng, reset, context và soak 60 phút trên thiết bị.
- 11.4 · PF-04 PARTIAL. [Đồ họa](../../RENDERING.md), [desktop](quality/desktop.webp), [667×375](quality/compact.webp). Low/Medium/High lần lượt DPR tối đa 1/1,5/2, bóng 512/1024/2048, gương 384×256 / 768×512 / 960×640. Không đổi preset đã duyệt. 66 graphics/camera qua gồm chuỗi giả 5/15/30 giây, ngắt, giới hạn và settings cũ. Review fnp70R 44,624 s, đổi Auto → Vừa, reload, khởi động, Cao → Thấp, giữ canvas và context, quay lại HUD. Playwright qua, CLI review exit 2 UNVERIFIED. Xem lại clip và hình. Self-review tách vòng đời tay, thời gian nước và khí quyển khỏi đổi preset, typecheck, lint liên quan và 18 surroundings/replay qua. Đổi mức vẫn có chi phí dựng lại model, kiểm nhiệt, giật, mưa, cue khi thu và máy lai trên phần cứng.

## 11.5 · Báo cáo Cloud trước đóng gói

Lake-BqtH10Jf, index-BQgkmvna, runtime 3247a38. Development PARTIAL, đủ đi tiếp 12A theo D148. Release PARTIAL. Bảo toàn gate [10](../10.5/gate.md), [11](../../../phases/11-qa.md), mọi queue cũ và các issue theo [sổ gốc](../../KNOWN_ISSUES.md). D tích lũy gồm cả 12A ở cuối để không chạy T3 hai lần trên cùng runtime.

- PF-00–04 có đối chứng hẹp bên trên. PF-05, QA-01, AN-05 PARTIAL. [stress](stress.json) qua 216.000 tick trong Node với `node docs/evidence/11/stress.mjs --diagnostic`, 60 ô chín ban đầu, 16 con, 30 lần mưa, 60 lần export/import và nạp lại, revision 3601, thu và bán 660 → 664. Đồng hồ mô phỏng, repo trong bộ nhớ. Chưa chứng nhận soak thực.
- QA-02 · [J03](j03.json) qua 5 hành trình D146, làm đất, gieo, tưới, hái, cất, đóng. `node docs/evidence/10.5/hotfix/j03.mjs C --diagnostic`. Từng lần tăng một revision, túi 2 → 1, kho 0 → 1, biên nhận sau complete. Trung vị tổng 482,55 ms, lần đầu 1.612 ms gồm 1.423 ms tới click, 59,4 ms click → receipt. Giữ UI05-02, cần mốc pixel thật và máy đối chứng. D108 từng lấy W từ trong phòng sau H17. Sửa control độc lập về đúng P07 1366×768. Giữ 15 s mặc định, 12 s walk, tiêu chí slowTicks. Ghi thêm z từ ma trận sẵn có khi gap >250 ms ở traceOpening. Chưa xóa FAIL PA-01, PB-02, P08.
- [V1](views/V1-low-d91-hud.webp) · [V2](views/V2-low-d91-hud.webp) · [V3](views/V3-low-d91-hud.webp) · [V4](views/V4-low-d91-hud.webp) · [V5](views/V5-low-d91-hud.webp) · [V6](views/V6-low-d91-hud.webp). `node docs/evidence/11/views.mjs C low 123456 --diagnostic` dùng lại studio 09.9. Khớp tick, lệch tối đa 0,021 m, không lỗi trang. Không thấy mất cây, tay, phao, gương hoặc tín hiệu HUD. 96/92/82/78/61/74 draw trong frame được chọn. Trong JSON kèm ảnh, hash clean/hud chỉ PNG gốc tại test-results. Studio điều khiển thời gian, ẩn lượt vẽ trung gian, khóa khoảng quăng V4 cho D91, không nghiệm thu timing hoặc gameplay.
- QA-03/04 · Chờ đối chiếu loading, focus, save, fallback trên build tích hợp. QA-05 UNVERIFIED. Pending Hardware QA cần Iris Xe Windows Chromium, Chrome/Edge, máy lai, Android Chrome, iOS Safari, Low–High, 3×20 phút người thật, stress và soak 60 phút. Không chuyển lỗi chức năng thành giới hạn máy.
