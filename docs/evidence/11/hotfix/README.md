# 11 + 12A · Hotfix Auto Graphics · D149

27/12/2026 · [PR #31](https://github.com/longnv99/slow-life-farm/pull/31) · `phase/11-cloud-optimization` → `main` · Base 688d6c3 · Code kiểm nghiệm 833eced · [Quyết định](../../../DECISIONS.md#d149) · [Đối chứng 11.0–12A](../README.md)

**Đủ điều kiện gửi review cho phát triển cá nhân theo D85 và REL-03.** Development Acceptance và Release Acceptance vẫn PARTIAL. Có thể thử ở hồ sơ riêng sau khi [sao lưu](../../../../README.md). Ba hành trình đi bộ còn FAIL. Chưa xác nhận trải nghiệm trên máy thật, chưa đề nghị merge hoặc phát hành. 12B hoãn.

## PF-04 · Mô phỏng theo preset

Bản trước chỉ thấy Vừa đủ 60 FPS để nâng và Cao không đạt 60 để giữ. Sau khi hạ, chuỗi 30 giây bắt đầu lại trong cùng điều kiện. [Bộ điều chỉnh](../../../../src/render/adaptive.ts) nay ghi nhận lần nâng thất bại nếu phải quay xuống trước khi giữ được 30 giây liên tục ở đích mới. Thời gian chờ thử lại riêng cho Vừa và Cao là 180, 360, 720 rồi tối đa 900 giây chơi. Cho phép thử sớm nếu FPS ở mức dưới cải thiện ít nhất 20% so với mốc lần nâng trước trong suốt 30 giây. Hết thời gian chờ vẫn cần đủ chuỗi ổn định. Thử thành công xóa lịch sử của mức đó.

Giữ 5 giây dưới đích để hạ, khoảng cách ít nhất 15 giây giữa hai lần đổi, 30 giây đạt đích trên để nâng. Không kéo dài thời gian hạ. Ngừng chơi hay chuẩn bị cảnh ngắt chuỗi và giữ lịch sử. Chọn tay tắt Auto, vẫn lưu lựa chọn riêng máy. Không đưa lịch sử thử vào save. [Thông số và vòng đời](../../../RENDERING.md) cần đánh giá trên máy thật. Khi giới hạn tần số che khuất thay đổi tải, Auto vẫn thử định kỳ. Sau nhiều lần thất bại có thể phải đợi tới 15 phút để nhận ra tải đã giảm, lâu hơn nếu chưa đủ 30 giây ổn định.

| Đầu vào giả lập | Đổi mức trước → sau | Sau sửa, tính bằng giây chơi |
|---|---:|---|
| Vừa 60, Cao 50 trong 180 s | 8 → 2 | 30 lên Cao, 45 về Vừa |
| Thấp 90, Vừa 40 trong 180 s | 8 → 2 | 30 lên Vừa, 45 về Thấp |
| Vừa và Cao đều 60 | 1 → 1 | 30 lên Cao và giữ |
| Vừa 40, Thấp 30 | 1 → 1 | 5 về Thấp và giữ |
| Vừa 60 → 38 → 60, Cao vẫn chậm | 8 → 4 | 30 Cao, 45 Vừa, 60 Thấp, 90 Vừa |
| Vừa 60 → 72, Cao 50 → 60 từ giây 45 | 3 → 3 | 75 lên Cao và giữ |
| Vừa khóa 60, Cao hồi lên 60 từ giây 180 | 9 → 3 | 225 lên Cao và giữ |
| Vừa 60, Cao 50 trong 2.280 s | 101 → 10 | Thử ở 30, 225, 600, 1.335, 2.250 rồi hạ sau 15 s |

[Chuỗi đầy đủ](auto.json) dùng Node 24.22.3, hai phiên bản của Adaptive ở f153c44 và 833eced. Mỗi kịch bản có bộ điều chỉnh riêng. Mỗi frame lấy dt bằng nghịch đảo FPS theo mức **đang chọn**, gọi sample, khi đổi mức gửi thêm mẫu 0 như lúc chờ cảnh. [Kiểm thử](../../../../tests/unit/graphics.test.ts) bao gồm ngắt sau 29 giây, thiếu một FPS, thất bại lặp và phục hồi hai hướng. Đây là kiểm chứng logic với dữ liệu giả lập. Thời gian trên không đo tốc độ GPU.

## Tự rà soát tích lũy

- Đọc diff từ 688d6c3 gồm runner, fixture, CPU, culling, bộ nhớ, Auto, điều khiển, persistence, smoke và gói cá nhân. Phát hiện thêm tay giữ bản sao khay hoa và vật trang trí mượn geometry/material của phòng đã thay. Đã tái hiện thay nguồn mà bản sao cũ còn trong tay. [Lake](../../../../src/render/Lake.tsx) nay tháo chúng trước khi hủy cảnh, dựng lại theo vật đang cầm. [Hai ca](../../../../tests/unit/hands.test.ts) kiểm việc giữ trạng thái đặt đồ, đổi nguồn, không hủy sớm và để chủ sở hữu giải phóng đúng một lần.
- C · Phiên cloud11, workers 1. Trước sửa pUCHWR có năm ca mới thất bại. Sau sửa bWSLkQ qua 72 ca graphics, camera và replay. D9TQs8 qua 7 ca PF-04 của graphics. dVHfoP qua 198 ca liên quan. Sau chỉnh kiểu của test, cw211e qua hai ca tay. Giữ nguyên assertion và ngưỡng cũ.
- Không đổi preset, hình nguồn, DPR, hitbox, luật game, economy, schema hoặc tùy chọn lưu. Dùng lại [ảnh và đánh giá D148](../README.md), [đối chứng tick](../walk.json) và [J03](../j03.json) làm lịch sử. Không gia hạn PASS hoặc tính chúng thành lượt nghiệm thu build mới.

## D108 · Kết quả tích lũy

Cloud Linux, Node 24.22.3, Chromium 156.0.8078.79 SwiftShader. Kế thừa checkpoint D mở của veDSuB. Đổi renderer và dist nên T3/P3 của 11.5 buộc chạy mới 64 ca Cloud, 0 cache. Không chạy lại ma trận ngoài phân bổ. PB05A thiếu ước lượng, D107 khớp 23 ca 873 s. Dự trù 40–60 phút. Dùng [wrapper](../../../CLOUD_DEVELOPMENT.md) cho Chromium.

```sh
npm run test:plan -- --mode delta --session cloud11 --workers 1
npm run test:delta -- --session cloud11 --workers 1 --reason "PF-04 reproduced 8 preset changes in 180 seconds. Backoff and disposal of borrowed room meshes change the renderer and dist after veDSuB (64 browser, 678 unit), so targeted checks cannot validate interactions and T3 has no reusable receipts. Keep historical walk failures, J03 and hardware pending."
npm run test:report -- --session cloud11
```

- [ddN8nc](delta.json) · 2.439,687 s, **exit 1**. Static, strategy 92/92, typecheck, lint, Vitest 686/686 trong 29 tệp, production build PASS. Đối chiếu ID, project, spec và tên của [187 ca D148](../matrix.md). Không có ca nào đổi trạng thái. Chromium 61 PASS, 3 FAIL, 91 DEFERRED_HARDWARE. Chrome và Edge mỗi loại 16 UNVERIFIED. P3 DEFERRED_HARDWARE.
- PF-04 trên Chromium qua 37.217 ms, gồm chọn tay, reload và đổi trực tiếp giữ canvas. REL-01 khôi phục sang hồ sơ khác qua 22.691 ms, mất dự báo và ngắt mạng qua 49.508 ms. SAVE-01–05, Mouse Look, zoom, UI-04 và H17 có ca qua. Chưa xác nhận toàn bộ hành trình.
- PB-02 / P08 / PA-01 tiếp tục FAIL, toàn ca 69.281 / 66.297 / 68.224 ms. Cả ba dừng ở walk W 12 s trước các bước sau. PA-01 có khoảng khung 1.394–1.712 ms, z từ 0 đến −1,295. Control 15 s hết hạn, chỉ ghi HUD ở 16.234 ms, chưa lấy mẫu W. D148 từng ghi 35 tick trong 11,1 s. Không kết luận nguyên nhân trên thiết bị từ dữ liệu này. Giữ J03 mở, cần kiểm lần đầu và lặp trên cùng máy với mốc pixel thật.

## 12A · Gói cá nhân đã cập nhật

- [Manifest](../../12A/hotfix/manifest.json) · `node docs/evidence/12A/package.mjs --preview` qua 65/65 HTTP 200 và SHA-256, 18 gói, 13 biểu tượng, notice và cấu hình cache tĩnh. Vite 218 module, 3.741.991 B thô, tăng 868 B so D148. Chỉ HTML và hai JS khác. Còn cảnh báo Lake-DOxqElCI 1.242.460 B, gzip 368.994 B. index-CtLcRSdD gzip 152.952 B. [Giới hạn license và checklist](../../12A/README.md) giữ nguyên.
- `node docs/evidence/11/browser.mjs --diagnostic` đo trên localhost, Chromium SwiftShader, V2, 667×375, DPR 1, bỏ chuyển cảnh thức dậy, khóa mức. Không có lỗi trang hay HTTP ≥400 trong mẫu. Tổng số lượt vẽ và tam giác khung đầu từng mức khớp D148. Thời gian gồm thao tác menu tự động. Một lượt mỗi cấu hình không đủ kết luận nhanh hơn hay chậm hơn. Pacing, chi phí chuyển và GPU thật chưa đo.

| Mẫu | Transfer B | HUD D148 → D149 (ms) | Draw đầu 11.0B → D149 |
|---|---:|---:|---:|
| [Thấp lạnh](../../12A/hotfix/low-cold.json) | 1.856.092 | 7.108 → 6.628 | 122 → 116 |
| [Thấp ấm](../../12A/hotfix/low-warm.json) | 10.800 | 7.465 → 7.325 | 122 → 116 |
| [Vừa lạnh](../../12A/hotfix/medium-cold.json) | 1.856.092 | 7.503 → 7.901 | 140 → 131 |
| [Cao lạnh](../../12A/hotfix/high-cold.json) | 1.856.092 | 9.893 → 9.115 | 176 → 167 |

Bản riêng `slow-life-12A-PF04.zip` ngoài Git, 2.439.423 B, SHA-256 `50d8b6a2ca4cf307736ec640b5be23ee042fa079cd2e7409bbc2fcfa5cc6fedd`. Đã đọc lại CRC, manifest và 65 SHA-256 của dist trong gói. Giải nén, mở README.txt, dùng hồ sơ mới. Giữ cả bản game cũ và JSON trước cập nhật. Không hạ version save.

## Pending Hardware QA

[Queue D149](hardware-cloud11.json) giữ 129 ID, 13 ưu tiên. Kiểm checksum nguồn bằng test-handoff. Chromium 97 gồm 91 hoãn, 3 walk và 3 startup đã chạy nhưng cần đối chứng. Chrome và Edge 16 mỗi loại. Không cộng trùng ca hoặc gộp queue khác nguồn. Dùng Windows cùng đầu vào 833eced, giữ byte public/*.txt, sau khi được phép chạy phần cứng.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/11/hotfix/hardware-cloud11.json test-results/hardware-cloud11.json
npm run test:hardware -- --queue test-results/hardware-cloud11.json --workers 1
```

- Kiểm lại PB-02, P08, PA-01 từ bước W và J03 đầu/lặp trên Iris Xe 1366×768. Đối chứng Chromium, Chrome và Edge riêng. Giữ PA02-01 và [tồn đọng trước](../../../KNOWN_ISSUES.md).
- Kiểm Auto, thủ công và reload trên máy lai, máy nóng, khi đi qua vườn, nhà, bến, thu hoạch, câu, đặt đồ và mưa. Đo chi phí chuyển, nhấp nháy, cue, bóng, bộ nhớ và các mốc thử lại. Kiểm Android Chrome, iOS Safari, cảm ứng, âm, haptic, P3, stress, soak 60 phút, 3×20 phút playtest. Giữ [danh sách đầy đủ](../../../../phases/11-qa.md) trước khi đóng gate.
- **PR_PENDING_EXTERNAL** · Git HTTPS cập nhật nhánh và xác minh được ref PR. Phiên Cloud thiếu công cụ đổi Draft và không có đường GitHub API được phép. Chưa chuyển hoặc xác minh Ready. Tiêu đề đề xuất “Phase 11 + 12A · Cloud optimization, personal build and Auto Graphics hotfix”. Mô tả đề xuất “Giảm chuyển mức 8 → 2 trong mô phỏng 180 s và sửa vòng đời đồ cầm tay. 686 unit và 61 Chromium qua. Giữ 3 FAIL walk, J03, P3 và thiết bị chờ kiểm. Chỉ review phát triển cá nhân.” Không tạo PR khác, merge, deploy hay publish.
