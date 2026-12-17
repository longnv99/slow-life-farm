# 09.0A · Ổn định bổ sung · 17/12/2026

[VA-00A gốc](../09.0A/README.md) · [D89](../../DECISIONS.md) · [Ngân sách](../../PERFORMANCE_BUDGET.md) · [Issue](../../KNOWN_ISSUES.md)

**VA-00A PARTIAL** · Từ `bff7a97fb16df2b5ab5ad03938e8aca7c855ead7` trên main sạch. Bản production mới là diff chưa commit, Lake-Brg6l4ob. Trường commit trong [manifest và số đo pass](passes.json) là HEAD khi build. Dùng SHA-256 từng file để phân biệt với Lake-C0lo_B-5. Cùng máy Windows, Iris Xe D3D11, màn hình báo 59 Hz, Chromium 160.0.8195.19, viewport 1366×768 DPR 1, Medium trừ khi ghi khác. Không khóa nhiệt, xung, cache driver hay lịch nền. Không dùng clip làm nguồn FPS.

## So sánh

| Phép thử | bff7a97 | Bản ổn định |
|---|---:|---:|
| Hiên, rAF dài nhất lần lia đầu / chín lần kế, ms | 166,6 / 16,8 | 33,3 / 16,8 |
| Hiên P2, FPS trung bình / trung vị¹ | 59,67 / 59,88 | 59,99 / 59,88 |
| Hiên, p95 / p99 ms, max ms, tổng >50 / >100 ms | 16,7 / 16,8 · 133,3 · 3 / 3 | 16,7 / 16,8 · 33,5 · 0 / 0 |
| Hiên, trung vị đỉnh draw / đỉnh cả ba | 100 / 101 | 78 / 78 |
| Mở lạnh → HUD / đã nhận phím 6, trung vị ms | 2.427 / 2.668 | 2.212 / 2.327 |
| Reload → HUD / đã nhận phím 6, trung vị ms | 1.564 / 1.640 | 1.541 / 1.605 |
| Từ phím 6 lạnh → rodSelected, trung vị / max ms | 304,7 / 331 | 83 / 424 |
| Bến mưa P2, FPS trung bình / trung vị¹ | 59,59 / 59,88 | 59,85 / 59,88 |
| Bến, p95 / p99 ms, max ms, tổng >50 / >100 ms | 16,8 / 16,8 · 183,3 · 6 / 4 | 16,8 / 16,8 · 133,3 · 6 / 2 |
| Đỉnh draw đàn → hồ Low / Medium | 118 / 209 | 106 / 175 |
| Dư so trần 120 / 220 ở mẫu trên | 2 / 11 | 14 / 45 |
| Gương khi khuất Low / Medium | 0 / 0 | 0 / 0 |

¹ P2 lấy trung vị ba giá trị mean và ba giá trị fps, p95/p99 theo trung vị ba lượt, max lấy đỉnh cả ba. Mỗi cửa sổ 60 s, sau 3 s ổn định, một worker, không profiler hoặc video. [Đối chứng P2](../09.0A/performance.json) dùng nhóm after của 09.0A. Đỉnh và số khung dài vẫn tính kể cả khi FPS cao.

## VA00A-03 · Lần lia đầu

- [Trace chọn lọc](diagnostics.json) có các mốc ms tính từ điều hướng. ready là số draw, cấp texture và bufferData tích lũy tới HUD. long ghi thời điểm cuối, khoảng rAF, draw, số texture và buffer tích lũy, trạng thái câu. overOrEqual5ms ghi lúc bắt đầu, hàm, thời lượng JS, ID chương trình theo probe, draw trước và chương trình trước. textureSize ghi thời điểm cấp và kích thước. Không cộng thời gian JS với thời gian GPU.
- Trước sửa, hai chương trình SKINNING đã link ở 1.102 và 1.196 ms nhưng tới 5.925 và 5.865 ms mới dùng lần đầu. Cấp texture 8×8 rồi hai lần getProgramInfoLog chờ 51,7 và 51,9 ms sát draw. Có dấu hiệu đồng bộ phía driver. Chưa tách riêng thời gian upload, tạo pipeline và biên dịch. Không gán toàn bộ khựng cho một API.
- Với KHR_parallel_shader_compile, [Lake](../../../src/render/Lake.tsx) đưa đúng một SkinnedMesh đã mở vào lượt vẽ đầu, dùng lại pass màn hình và gương sẵn có. GPU cắt ngoài khung. Khôi phục frustum CPU trước khung sau. Không mở cả đàn hoặc thêm pass. Trên [đường lia gốc](../09.0A/porch.json), kéo (520,320) ↔ (820,320), 14 bước mỗi chiều, nghỉ 400 ms, CDP lần đầu. Probe mới vẫn có cấp texture khi lia nhưng không còn hai chờ lớn. Còn cảnh báo bỏ 8 bước trong toàn hành trình, chưa định vị vào tick lia.
- [P2 hiên](porch.json) đỉnh từng lượt 133,3 / 116,6 / 116,6 → 33,4 / 33,3 / 33,5 ms. Không tái hiện khựng đầu ở cả ba mẫu sau. Runner ghi measured, không cờ cảnh báo. Giữ VA00A-03 mở để kiểm lại khi tăng tải hoặc đổi driver. Không suy lần đầu sau mọi kiểu spawn đều ổn.

## VA00A-02 · Tải và chọn dụng cụ

- [Batch](../../../src/render/batch.ts) và [terrain](../../../src/render/terrain.ts) giữ nguyên canvas, sampler, seed. Xếp trước các biến thể shader, kể cả trời, nước và vật liệu chuẩn của dây bến trong gương. Tận dụng thời gian chờ để vẽ canvas trước lần dùng đầu rồi upload chọn lọc. Không đợi thêm trước khi mở input. Thử 1 và 2 vẫn thấy khung 216,7–300 ms ngay sau HUD. Thử 3 chờ fence không chặn JS vẫn có 316,6 ms nên đã bỏ fence.
- [Log tải](loading.json) ghi ba cặp trình duyệt mới theo thứ tự cũ–mới, mới–cũ, cũ–mới. Kiểm SHA-256 trước mỗi lượt. V2, mở lạnh rồi reload cùng trang, quan sát footer, gửi 6 ngay, sau đó 1, 6, 1, 6 cách 350 ms sau khi nhận. Đo keydown đến rAF đầu thấy input.rodSelected đúng qua React, chưa đo tới pixel. Thời gian từ điều hướng gồm chờ HUD và gửi phím. Không mất lệnh. Độ trễ phím đầu lạnh 331 / 39,3 / 304,7 → 68,7 / 424 / 83 ms. Sau reload 69,3 / 68,9 / 85,9 → 70,3 / 58,7 / 78,2 ms. Đỉnh lặp lạnh 28,1 → 36,6 ms. Biến động lịch rAF sau HUD còn lớn. Mẫu nhỏ, chưa thể đảm bảo cải thiện mọi lần.
- Trung vị tạo shader đầu lạnh 1.021 → 708 ms. Phép đo riêng [như 09.0A](../09.0A/load.json), một cặp Medium, draw màn hình đầu / nộp xong main / Shift đã nhận từ điều hướng, ms. Lạnh 3.002 / 3.197 / 3.210 → 1.952 / 1.978 / 1.988. Reload 1.610 / 1.633 / 1.664 → 1.459 / 1.503 / 1.550. Transfer lạnh 447.813 → 448.111 B, reload đều 1.200 B. Sau warm, hai vòng 4, 2, 6 xen kẽ 1 đạt đỉnh draw 94 / 94 / 119 → 73 / 73 / 98. Khung 33,3 ms khi chọn 2 lần lặp, các lượt còn lại tối đa 16,8 ms. Không dùng một cặp khác thời điểm để thay cho phép đo xen kẽ.

## E08-01 · Bến mưa

- Trong trace V5, expanded, seed 900, bản cũ link shader cá ở 37.499,7 ms rồi getProgramInfoLog mất 135,5 ms, khung dài 183,4 ms. [Rig](../../../src/render/landingRig.ts) chuẩn bị riêng mẫu ẩn theo loài đã chọn lúc Waiting khi có extension. Không đổi roll, cue, luật giật hoặc trạng thái cá. Trên diff cuối, link ở 14.839,4 ms, draw đầu 37.800,6 ms, không còn chờ JS WebGL ≥5 ms gần giật. Đỉnh khi Reeling 83,4 ms. Đầu hành trình vẫn có 249,9 và 183,3 ms. Các bản thử có khung 166,7 và 100,1 ms. Trace chỉ để chẩn đoán.
- [Ba mẫu bến](dock.json) dùng cùng hành trình 08, V5, expanded, đi tới z −18,2, chọn cần, giữ chuột 640 ms, giật khi Bite, kéo 1,8 s. RNG cắn tự nhiên. Tất cả tới Reeling và nhả trong cửa sổ, không lỗi trang hoặc gọi forecast. Đỉnh 183,3 / 116,7 / 33,4 → 133,3 / 116,6 / 83,4 ms, draw tối đa vẫn 88. Mẫu 1 có spike ở 15.499 ms sát mốc Reeling 15.422 ms. Mẫu 2 ở 19.733 ms sau nhả 18.138 ms. Mốc hành động tính từ máy chạy test và mốc rAF từ trang có sai số. Cảnh báo bỏ 6 / 5 / 5 bước trên hành trình. Chưa loại hết khựng. Giữ E08-01, tách chờ GPU lần dùng thực, âm và tick ở 11.0/11.2. Không thay logic thu dây hoặc tự giảm chất lượng để xử lý phần chưa rõ.

## VA00A-01 · Dư địa và chất lượng

- [Đèn](../../../src/render/Deck.tsx) gộp sáu phần kim loại cố định thành hai mesh theo vật liệu trên từng đèn, giữ nguyên đỉnh, hình học, nguồn sáng, trụ và bóng. [Gương](../../../src/render/graphics.ts) dùng cả trên Medium cận gần tính theo đĩa hồ có đệm 28 m và FOV chéo. Camera chính giữ nguyên. Layer xa 50/47 m vẫn chỉ cho Low. Không giảm DPR, độ phân giải gương, mật độ, số con hay tần suất mô phỏng.
- Cùng expanded V2, 16 con ăn, 14 s nhìn về máng rồi quay ra tâm hồ và về. [Gốc](../09.0A/turn.json) và [mới](passes.json) có 841/840 → 837/841 khung hồ khuất Low/Medium, không có gương thừa. Khi quay lại, gương trước main, đỉnh Low 13 + 105 → 13 + 93, Medium 104 + 105 → 82 + 93. Mẫu này chưa bao phủ toàn vùng chuyển, đèn đêm hoặc mọi góc camera. Giữ trần Low/Medium/High 120/220/350 và 30/45/60 FPS. High 59,88 của lần đo trước chưa đạt 60. Chưa chứng nhận High trên máy khác.
- Đối chiếu [pass gốc](../09.0A/passes.json) với [pass mới](passes.json). Sáu cặp góc–cấu hình gồm Medium V2–4, Low V3–4, High V3 giả lập mất KHR_parallel_shader_compile bằng getExtension trả null. Cùng fixture, hash farm đầu/cuối và cả sáu ảnh chính trùng SHA-256. Trong sáu ảnh quay lại, bốn trùng. [V2 Medium](medium-V2-one-back.png) lệch 37 pixel, [V3 Medium](medium-V3-one-back.png) lệch 19 pixel trên 1.049.088, chênh tối đa 7 và 8 trên kênh RGB 8 bit. Mỗi ảnh chỉ một pixel lệch quá 5. [V3 Low](low-V3-one-back.png) và [V4 Medium](medium-V4-one-back.png) trùng. V4 đang khóa góc câu, không dùng làm bằng chứng hồ khuất. [Clip đi qua các góc](route.webm) tách khỏi phép đo.
- Khi quay về hồ ở V3 Medium, draw gương + main 67 + 71 → 33 + 59. Ở bốn vòng V3 Medium số buffer sau warm 464 → 416, cùng 7.957.950 B, 24 texture và 57 chương trình. V4 Medium có chi phí chuẩn bị sớm, 4.286.674 → 5.001.554 B, 22 → 23 texture và 57 → 58 chương trình. Đây là bộ đếm cấp phát của probe, chưa đo đỉnh VRAM hoặc chứng minh hết leak. Không quy toàn bộ chênh lệch cho cá. Không thêm dependency, schema hay asset ngoài. Xem [quyền sở hữu](../../ASSET_MANIFEST.md).

## Kiểm thử theo tác động

- A · `--session stab09a-1217 --workers 1`, base bước `bff7a97`, base toàn 09 vẫn `aca5bf1`. AC VA-00A. Giữ P01–12, A01–14, F01–14, C01–14, H01–16, W01–13 theo tác động, save, FISH và farm clock. Xem test:plan trước sửa. `test:changed` trên HEAD sạch với `--baseline --perf P2 --route porch --conditions xe09a1217`, T0/P2 run-gWDCZZ 0,90 s dùng ba mẫu run-nudc5B và build run-Mw7dtP. Không gia hạn PASS. Đối chứng bến cùng mã và điều kiện dùng [ba mẫu after](../09.0A/performance.json).
- B/C · T1/P0, `npm.cmd run test:targeted` cho tests/browser/loading.spec.ts theo tên spawn ở các cụm sửa, run-9kUrQk, run-togZ7i, run-rw9WVm và run-Vjx0No. Suite tests/unit/graphics.test.ts lọc VA-00A qua 17 ca ở run-wrMSPX. `npm.cmd run test:dev` qua typecheck và lint ở run-9nvr2J. Probe Chromium production và trace tách khỏi PASS. P2 bến thủ công qua ba hành trình trong 222 s tính cả chuẩn bị, một worker. Giữ số cũ của kính và V2 tĩnh làm bối cảnh vì không sửa đường vào kính, tick hay upload màu luống. Kiểm lại V2 bằng replay và góc đàn bằng lượt quay, không suy PASS hiệu năng các tuyến chưa đo lại.
- D · `npm.cmd run test:plan`, `test:final --list`, `test:changed` cùng cờ bên dưới. Diff chạm scene, loading, shell, rod và đồ thị import. T2 Extended/P2, 105 ca browser mới gồm 9 độc quyền, 0 dùng lại, PB05A ước lượng 1.458 s cho 79 ca khớp. Không chạy T3/P3 hoặc nhân bộ test theo preset. Không thêm suite, các ca mới thuộc graphics.test.ts đã đăng ký và được collection chọn.

```text
--session stab09a-1217 --workers 1 --base bff7a97 --task sub-phase --scope scene,loading --perf P2 --route porch --conditions xe09a1217
```

- D · run-hVWCAM hoàn tất 2.091,96 s. Tự động PASS 46 kiểm tra chiến lược, 299 unit trong 20 file, 96 Chromium thường và 9 độc quyền, gồm SAVE-01, FISH-05, farm clock, chuột và touch mô phỏng, W13, reload và thao tác ngay sau chọn cần. Dùng lại typecheck và lint từ run-9nvr2J, build run-Vjx0No. P2 hiên ba mẫu mới đối chiếu run-nudc5B. Không sửa code sau D.
- E · `npm.cmd run test:report -- --session stab09a-1217` trước delta có 8 lượt, 0 trượt, một lượt hồi quy, tổng 2.159,251 s, 109 lượt browser gồm 4 chẩn đoán, 316 lượt unit gồm 17 chẩn đoán, ba mẫu mới và ba mẫu dùng lại. Ngoài CLI, ba mẫu bến tính riêng, không cộng thời gian chỉnh sửa, discovery, ảnh, clip và probe vào số CLI. Kiểm hồ sơ bằng `test:plan -- --mode delta`, `test:delta` cùng session và một worker, đọc lại report và kiểm link. Không gia hạn bằng chứng cũ.

## Hai cấp nghiệm thu

**Development Acceptance** · D89 dừng tại đây. Hồi quy tự động PASS. Đạt trên các mẫu về hình chính, tải đúng canvas, giữ trạng thái, không mất lệnh, culling và ngân sách draw góc đàn. Khựng lần lia đầu không tái hiện trên Iris Xe trong ba mẫu P2. VA-00A vẫn PARTIAL do còn khựng khi chọn dụng cụ và bến mưa, thiếu bao phủ phần cứng và còn kết quả High dưới 60. Không tự đóng VA00A-01/02/03, VA00-01/02, E08-01/02, PA02-01 FAIL hoặc các issue khác.

**Đề xuất cho chủ dự án** · Có thể xét giao riêng mẫu địa hình 09.1 ở V1–V2 theo D85 nếu giữ ngân sách hiện tại. Trước tăng tải, kiểm lại VA00-01 quanh tick 1560–1561 ở ô 05, lần lia đầu, lần chọn dụng cụ, ảnh mép nước và trần Low/Medium. Dừng tại mẫu để xét lại trước nhân rộng. Chặn phần khiến khựng lặp nặng hơn, mất điều khiển, giảm độ rõ hoặc vượt trần. Chưa có quyết định mở 09.1.

**Release Acceptance** · Chưa đạt. Giữ 06A–08 PARTIAL. Android/iOS thật, độ trễ tới pixel, nhiệt, stress, soak và các bộ đếm thiếu còn UNVERIFIED. Chuyển profiling driver, tải và bến sang 11.0/11.2, Auto sang 11.4 và xác minh trên thiết bị ở 11.5 hoặc trước phát hành. Cần playtest và duyệt hình theo QA. Không triển khai bước kế, không commit, push hoặc deploy.
