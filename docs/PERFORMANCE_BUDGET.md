# Ngân sách hiệu năng và giao thức đo

## D180 · Nhật ký cá và Cài đặt

[Đối chiếu với d238097](evidence/mobile-ui-fit/README.md) tăng 3.257 B tài nguyên menu, không có tệp ảnh tải thêm khi chơi.

## D179 · Cloud Save

[So build](evidence/16/README.md) tăng 19.539 B tài nguyên menu, chưa liên kết không gọi API. SDK Blob chỉ chạy ở máy chủ. P1 phần cứng còn thiếu.

## D178 · Chi phí PWA và Game Mode

[Đối chứng menu và bộ nhớ đệm](evidence/mobile-game-mode/README.md) từ `c0ea279` sang `f3331fa`. Tài nguyên tải ở menu tăng 9.891 B trên máy chủ tĩnh cục bộ. JS và CSS toàn build nén gzip tăng 3.097 B. Bộ nhớ đệm thêm năm mục. Không tạo canvas để chuyển bản lưu ở menu, vẫn chỉ đăng ký worker sau khi cảnh sẵn sàng. Không suy ra FPS hoặc RAM máy thật từ số byte.

## 15 · Chi phí cảnh quan Đà Lạt

[Hiên tháng 12 và tháng 6](evidence/15/README.md) trên SwiftShader. Ở tháng 12, số tam giác trung bình giảm nhưng draw tăng và RAM cuối lượt Vừa tăng 78 MiB. [Đo lại sau tối ưu](evidence/15/optimization/README.md) so với đầu PR #61, tách bộ đệm và PSS sau thu gom rác. P2 porch trên GPU đích còn thiếu. Giữ nguyên ngân sách.

## 13.6 · Chi phí ở biển, bến và công trình

[Bảng và dữ liệu từng góc](evidence/13.6/refinement/README.md) chỉ lấy bộ đếm lượt vẽ màn hình khi chụp QA trên SwiftShader. Có thêm hình học đai, chốt và dây, giảm số texture nhờ gộp biển. [Phần tăng riêng ở trụ đèn](evidence/13.6/dock-lamp/README.md) tính từ bản f407828, tách khỏi số so với main. Giữ nguyên ngân sách và nghĩa vụ đo trên máy thật.

## 13.4 · Chi phí ở các góc đèn và cửa sổ

[Shamrock so với 558d433](evidence/13.4/shamrock/README.md) giữ hai lượt vẽ, 2.626 tam giác Low, 6.208 Vừa và 6.568 Cao cho cây và chậu. Giữ ngân sách và yêu cầu xác minh trên GPU thật.

[So sánh trước và sau](evidence/13.4/README.md) trên Chromium llvmpipe với cùng điểm nhìn. Mẫu ngắn dùng để rà chi phí theo thay đổi, không thay thế số đo phần cứng hoặc điều chỉnh các ngưỡng nghiệm thu.

## Mốc đã đo

[Phase 06](PROGRESS.md), Lake-BLVuEe29.js trước sửa thời điểm xác nhận lưu, Windows, Chromium headless 160.0.8195.19, ANGLE D3D11 Iris Xe, 1366×768, DPR 1. Fixture 48+12 ô chín và 16 con, camera cố định, chờ 3 s rồi đo 60 s. Mưa dùng để chuẩn bị cây, **chưa vẽ mưa**. Draw gồm các pass, đếm bốn hàm WebGL. Heap JS CDP là hai điểm, không có VRAM. Tổng transfer 377.231 B.

| Log | FPS trung bình / trung vị | p95 / max ms | >100 ms | Draw trung vị / đỉnh | Heap MiB đầu → cuối |
|---|---|---|---|---|---|
| [Vườn](evidence/06/garden.json) | 48,18 / 59,88 | 16,8 / 683,3 | 34 | 139 / 145 | 42,5 → 35,2 |
| [Kính](evidence/06/interior.json) | 56,34 / 59,88 | 16,8 / 383,3 | 18 | 30 / 30 | 15,5 → 18,1 |
| [Đồng](evidence/06/meadow.json) | 59,99 / 59,88 | 16,7 / 33,3 | 0 | 78 / 98 | 33,5 → 40,0 |

[Vườn trước tối ưu](evidence/06/garden-before.json) có đỉnh 329 draw và trung bình 43,02 FPS. Hai bản khác cả LOD lẫn cập nhật ẩm. Chưa tách nguyên nhân. rAF là khoảng giữa callback trình duyệt. Không quy mọi spike cho GPU. Không lấy trung vị hoặc heap cuối giảm làm bằng chứng đạt QA-01.

[11.6 · D151](evidence/11.6/refinement/README.md) · So với D150, WOFF2 495.596 → 479.580 B, dist 4.626.165 → 4.668.363 B, JS đầu vào gzip 320,44 → 175,52 kB, Lake giữ 372,60 kB. Không suy FPS từ byte. P1 garden chờ GPU.

[11.6 · D150](evidence/11.6/README.md) · f4c58a8 → e1799e2. WOFF2 114.192 → 495.596 B, dist 3.741.991 → 4.626.165 B, JS đầu vào gzip 154,28 → 320,44 kB. Dung lượng trên đĩa gồm mọi font. Lượng tải theo locale còn phải đo. P1 garden DEFERRED_HARDWARE.

## Mục tiêu và cách chốt hạn mức

Bảng này giữ các trần thiết kế của dự án. Low/Medium/High có [cấu hình thử](RENDERING.md) và [mẫu cục bộ 09.0A](evidence/09.0A/README.md). Chưa chốt trần thực tế từng thiết bị. Ultra là thử nghiệm nếu còn dư GPU và bộ nhớ, không thay High. Chưa xác nhận danh sách thiết bị hỗ trợ.

| Chỉ số | Low · mobile | Medium | High · desktop phù hợp |
|---|---:|---:|---:|
| FPS trung vị mục tiêu tối thiểu | 30 | 45 | 60 |
| Thời gian một frame tại mục tiêu | 33,33 ms | 22,22 ms | 16,67 ms |
| DPR tối đa | 1 | 1,5 | 2 |
| Draw tối đa mỗi frame gồm pass phụ | 120 | 220 | 350 |
| Cạnh shadow map | 512 | 1024 | 2048 |
| Texture thường | 512–1024 | 1024 | 2048 |

- Initial transfer ≤20 MB, tổng asset ≤100 MB. Ghi riêng JS nén, bytes thực, texture giải nén, nạp lạnh và cache, thời gian đến frame có thể điều khiển. Không che cảnh báo Vite bằng đổi ngưỡng.
- [11.7D · 29/12/2026](evidence/11.7d/compression.md) · Tổng kích thước tệp trong `dist` giảm từ 105.498.070 xuống **68.715.397 byte**, gồm 63.279.984 byte MP3 tải theo yêu cầu. Dư 31.284.603 byte so với mốc 100 MB thập phân. Chưa đo dung lượng truyền khi khởi động ở lượt này.
- **Mục tiêu thử nghiệm D86** — Khoảng 5 MB truyền trước khi có thể điều khiển, không phải hard gate và không thay trần 20/100 MB. Cùng điểm bắt đầu điều hướng, ghi thời gian và bytes đến khung màn hình chính đầu tiên, đến lúc nhận lệnh chơi, tách tải lạnh/ấm, khựng khi dùng lần đầu so với lần lặp. Tính decoder, parse, upload, warm-up và đỉnh bộ nhớ khi đổi tài nguyên.
- **Mốc phát triển** — Iris Xe thực, Medium trước ở 1366×768 DPR 1, hướng tới gần 60 FPS. Low ưu tiên máy yếu, High trên máy đủ dư. Không gán mức theo touch hoặc coi kết quả Iris Xe là chứng nhận mobile. Khi quan sát Low, giảm chi tiết xa, hiệu ứng phụ, độ phân giải phản chiếu và bóng trước chi tiết cận. Giữ [độ rõ](ART_DIRECTION.md), gameplay, simulation, collision, hitbox, giao dịch, input và đủ vật nuôi.
- **09.0A** — Lập ngân sách làm việc theo cấu hình và pass dựa trên bảng trên. Ghi draw, tam giác và byte geometry, texture sau giải mã và mip, RAM/heap, shader, target và phần dư khi có số đo. Tách CPU/GPU, ghi UNVERIFIED nếu thiếu. Đỉnh 222 draw ở góc đàn [08](evidence/integration-08/README.md) cảnh báo rủi ro, chưa đo bằng preset Medium. 11.0 xác định trần thực tế từng máy, 11.4 hoàn chỉnh Auto. Không đặt trần mới từ số giả lập.
- **Từ 06A** so sánh đối chứng cùng máy, cùng fixture và cùng tuyến. Vườn đã dùng 145 draw đỉnh ở mốc trên, chỉ còn 75 so với trần Medium nếu giả định cùng pass. Không suy ra dư GPU từ 75 lệnh. Mốc báo động trên cảnh 06 khi tái hiện đúng điều kiện là đỉnh draw 145/30/98 và số khung dài 34/18/0 tương ứng. Đây là mốc truy tìm regression, không phải mức giật cho phép. Dùng mốc hợp lệ tại base hoặc đo phần thiếu trước khi sửa.
- Dùng [D75](DECISIONS.md) khi phát triển. Giữ nguyên mục tiêu và các điều kiện nghiệm thu cuối. Khi baseline đã trượt đích, giữ issue mở và đo lại trên thiết bị phù hợp.
- **Tiêu chí pacing bổ sung cho 11.5**. Mỗi cảnh warmed đạt mục tiêu FPS cả trung bình và trung vị, p95 ≤1,25 lần thời gian mục tiêu, p99 ≤2 lần, không có khoảng >100 ms lặp lại do thao tác. Chạy lại cùng thao tác 10 lần, hai spike cùng điểm là lỗi tái hiện. Kiểm mọi khoảng >100 ms và log bước bỏ. Không làm tròn 59,88 thành 60 để PASS. Đo tần số màn, ghi hạn chế đồng bộ hiển thị, kiểm lại trên máy tham chiếu phù hợp.
- **Còn thiếu** CPU/GPU đầy đủ, tam giác toàn cảnh, shader compile, VRAM, heap ổn định và thời gian tải theo thiết bị. 11.0 xác định chi phí nền và tải tăng dần cho từng preset. Tăng từng nhóm đến giới hạn frame/tải/ổn định, chọn mức cao nhất lặp lại đạt cả ba lượt, ghi phần dư và trần cho từng chỉ số. So CPU và GPU riêng vì chạy gối nhau. Thiếu bộ đếm ghi UNVERIFIED, không thay bằng 0. Chốt trước khi duyệt 11.1–11.4. Không nới mục tiêu để hợp số đo.

## Trục hiệu năng V2

Chọn độc lập với T. Đọc `performance.reasons`, `route`, `seconds` và `runs` trong plan. Chỉ gộp lượt khi điều kiện thực sự trùng nhau.

| Mức | Tác động | Phép đo |
|---|---|---|
| P0 | Tài liệu, QA, cấu hình tĩnh, logic độc lập ngoài render và vòng lặp | Bỏ benchmark. Giữ mọi assertion của E2E cần thiết. |
| P1 · 1–3 phút | Animation, UI, công cụ, phản hồi nhỏ hoặc render cục bộ | Một lượt 30–60 s tại khu vực liên quan, CLI dùng 30 s. FPS, frame time, p95/p99, long frames và draw. Không tự bật profiler. |
| P2 · 5–12 phút một tuyến | Đổi đáng kể model, shader, camera, lighting, AI, hệ animation, render, loop hoặc cần xác minh bất thường P1 | Ba lượt 60 s độc lập mỗi bản cùng tuyến, lưu từng lượt và so trung vị. Tách CPU/GPU, memory hoặc input khi cần. Không nhân ra vùng độc lập. |
| P3 | Nghiệm thu toàn diện 11, chuẩn bị release, kiến trúc render lớn hoặc chủ dự án yêu cầu | Báo lý do. Chạy các tuyến cùng kiểm toàn cảnh, stress, leak, ổn định dài hạn, preset, thao tác và thiết bị đích quy định dưới đây. |

### Điều kiện máy đo

Trước cả baseline và sau sửa, kiểm [máy và renderer](CLOUD_DEVELOPMENT.md). Trên Cloud không đại diện, SwiftShader hoặc renderer chưa xác minh, giữ mức P cần đo và chuyển lệnh benchmark sang máy thật, kể cả P1 có thể tự lên P2. Không so FPS hay frame time phần mềm với Iris Xe để kết luận regression. Vẫn đối chiếu draw gồm pass phụ, geometry, texture, shader, transfer và bộ nhớ quan sát được trong cùng điều kiện. Ghi UNVERIFIED cho chi phí phần cứng chưa đo. Giữ nguyên trần, số mẫu và giao thức dưới đây.

### Chạy và đối chiếu

[D108](TEST_STRATEGY.md) chỉ cho chạy đo tự động khi Chromium ở Local đã xác minh GPU phần cứng. Chrome và Edge được xét riêng cho E2E. Lưu chuỗi GPU Chromium cùng khóa đo và đối chiếu cả khi đọc mẫu từ cache. Nếu canvas thực khác probe, dừng trước lấy mẫu. Phần chưa đo nằm trong danh sách bàn giao. Không ghép kết quả khác tuyến, bộ điều kiện hoặc base. P1, P2 và P3 giữ giới hạn hiện hành. Xác nhận lại thiết bị đại diện trước xét nghiệm thu.

- Chọn tuyến sát thay đổi. `porch` xoay ở hiên, `garden` xới gieo tưới 02, `dock` chọn cần, `cabin` mở cửa, `inventory` mở túi, `full-garden`, `interior` và `meadow` tại các điểm đầy tải của depth. Đây là các tuyến mẫu. Nếu không mô tả đúng hành động, bổ sung tuyến chuyên biệt và bằng chứng theo AC. Một tuyến không đại diện mọi thay đổi liên thông.
- Trước sửa khi cần, trên HEAD sạch dùng `npm run test:plan -- --baseline --perf P1 --route garden --conditions <mã>` rồi `npm run test:changed` cùng cờ để tạo hoặc dùng lại đối chứng. Sau sửa dùng task và base như [chiến lược](TEST_STRATEGY.md), giữ cùng tuyến, mức và mã, bỏ `--baseline`. Truyền `--perf P2` cho thay đổi lớn nếu CLI chưa nhận ra. Cờ hiệu năng chỉ nâng sàn. P1 có tín hiệu điều tra tự chuyển sang P2 cùng tuyến. Khi thiếu ba lượt gốc P2, ghi UNVERIFIED cho so sánh và bổ sung trên bản gốc. Không coi exit 0 là nghiệm thu.
- `--conditions` là mã do người chạy ghi kèm hồ sơ thiết bị, driver, Hz, nguồn/nhiệt, cờ, preset, tải nền, fixture và cách đo. Chỉ dùng cùng mã khi xác nhận khớp. Thiếu mã thì không tái dùng giữa phiên. [Runner](../scripts/test-performance.mjs) tách khóa tuyến, browser, máy, môi trường, phiên bản công cụ, helper, thời lượng và mã. Kết quả hiện tại khớp cả build và dist, đối chứng khớp commit base. Hạn 24 giờ, không dùng cache khi CI hoặc `--fresh`. Lưu JSON trong thư mục chạy dưới test-results. Thay điều kiện, thiếu log gốc hoặc nghi ngờ sai lệch thì đo mới.
- Khi ca depth độc quyền chạy đúng điểm đo, [sample](../tests/performance/sample.ts) ghi cửa sổ đủ dài trong chính lượt đó. Dùng làm một mẫu sau khi kiểm kết quả nhóm, chỉ bù số còn thiếu. Mẫu 2 s, 10 s, clip, kết quả lỗi hoặc số đo khác fixture không thay thế được. Không chạy video trong lượt so. Không đổi nhịp gameplay.
- `--task phase --base <ref> --scope <modules> --perf P3` cho gate 11 tổng hợp. `--task release`, `--task render-architecture` hoặc `--perf P3` theo lý do tương ứng. CLI đo các tuyến tự động và báo PARTIAL với exit khác 0 để chuyển sang đối chiếu stress, leak, soak và máy thật. Ghi kết quả từng phần theo QA. Không dùng P3 cho bước con thông thường.

### Ngưỡng điều tra khi phát triển

Theo [D80](TEST_STRATEGY.md), A lấy mốc cần thiết, B/C dùng chẩn đoán ngắn ở đúng thao tác, ưu tiên lần dùng đầu và đối chiếu lần lặp. D đo chính thức trên bản cuối, chỉ đo lại tuyến bị ảnh hưởng khi chứng minh được tính tương đương ở phần khác. Ghi cả lần P1 tự nâng P2 và các mẫu dùng chung. Không dùng chẩn đoán thay mẫu chuẩn hoặc quay clip khi đo.

Giới hạn mềm **hai vòng sửa và kiểm lại cho cùng vấn đề nhẹ trong một task**. Sau đó nếu trong ngân sách và không ảnh hưởng đáng kể, ghi số đo, điều kiện, ID và cách tái hiện vào backlog 11. Nếu thiếu bằng chứng ghi UNVERIFIED hoặc PARTIAL. Tiếp tục xử lý và giải thích khi có crash, treo, mất dữ liệu, leak, mất điều khiển, regression gameplay nghiêm trọng hoặc vượt trần bắt buộc. Giới hạn này không áp dụng cho số mẫu, AC hoặc lượt xác minh tái hiện. Giữ P2 ba lượt 60 s mỗi bản, P3 và quy định 10 lần của 11.5. Trong phát triển chỉ lặp nhiều khi AC, độ ổn định hoặc dấu hiệu bất thường đòi hỏi.

- FPS trung bình **và** trung vị giảm dưới 5% ghi nhận, 5–10% cảnh báo và cân nhắc kiểm lại, trên 10% điều tra. Draw tăng dưới 10% chỉ ghi nhận khi còn ngân sách và frame time ổn, 10–20% đánh giá tác động, trên 20% điều tra. So cùng preset, áp dụng trần bắt buộc kể cả khi delta nhỏ.
- Xem từng khung >100 ms. Một khung rời rạc cần ghi lại thao tác và khả năng tái hiện. Lặp lại hoặc ảnh hưởng thao tác phải điều tra ngay. Đọc p95, p99, số >50/100 ms, input latency, tick bỏ và thời gian tải riêng. Tăng p95/p99, input hoặc tải trên 5% cần kiểm nguyên nhân. Thiếu bộ đếm ghi UNVERIFIED. Heap hai đầu không chứng minh hết leak.
- Ưu tiên ngay crash, treo, mất dữ liệu/input/quyền điều khiển, leak, regression gameplay tái hiện và vượt trần bắt buộc. Cô lập đúng chỉ số và khu vực. Phần nhỏ trong ngân sách chưa ảnh hưởng trải nghiệm ghi số đo, baseline, nguyên nhân nếu biết, điều kiện tái kiểm và ID trong [backlog 11](../phases/11-qa.md). Tách vấn đề có sẵn khỏi regression mới, không tự đóng issue. Không lặp tối ưu vi mô khi đang triển khai gameplay.

<a id="cabin"></a>

## Chi phí nhà và mở phiên · D118–D120

[Đối chiếu 09.8B](evidence/09.8B/README.md) · Bến Medium 210 → 208 draw, cận hiên 102 → 101 draw. Tăng 29.740 byte buffer mỗi góc, texture giữ nguyên. P2 porch theo [D122](DECISIONS.md#d122). Giữ trần từng preset và tính cả pass phụ.

[Đối chiếu D120](evidence/09.8A/refinement/README.md) · Phòng Medium tại tick 185 giảm 9.301.845 → 6.848.481 byte buffer, 143 → 141 draw, tăng 1.676 tam giác. Low 109 draw và High 178 ở hai khung khác giờ. Giữ tất cả trần. [Phase 11](../phases/11-qa.md#va08a) tiếp nhận đo P2 cabin đúng cặp bản và máy. Không suy ra hiệu năng GPU từ các ảnh SwiftShader.

[Chi phí 09.8A](evidence/09.8A/README.md) · Ảnh phòng Medium 131 → 143 draw, giường 127 → 144, V6 72 → 77, bến nhìn vào 125 → 124. Hai texture mip thêm 436.904 byte. Low phòng 111 draw tại 17:49. Chưa có đỉnh tuyến hay bằng chứng P2 trên GPU thật.

Giữ trần trên cho cả cảnh, không cấp thêm draw hoặc MB riêng. [Tuyến CLI](../tests/performance/route.ts) `cabin` tại 09.8A dịch ngang tới X 2.18 trước khi ngắm (2.18, 2.15, 1.25) và mở cửa. Base `9807d7a` mở tại X 0. Kiểm khoảng cách, hướng, trạng thái và warm-up trước khi so. `porch` xoay bằng kéo chuột. [interior](../tests/browser/depth.spec.ts) đo trong **nhà kính**. Khi dời cửa hoặc đổi điểm xuất phát, cập nhật setup của test ở bước triển khai, xác nhận cùng tư thế, hành động và warm-up rồi mới so. Nếu tuyến mất tương đương, ghi UNVERIFIED và lập mốc mới. Không dùng số ở hiên để kết luận chi phí trong phòng.

- **A/B** — P2 `cabin` cho cửa, `porch` cho mặt ngoài khi chịu tác động. Bổ sung đối chứng cùng pose tại giường, qua kính từ bến và đi qua mái theo AC. Đếm draw cả bóng và gương, triangle, bộ nhớ geometry/texture/mip, chương trình, overdraw kính/khói, thời gian compile và tài nguyên còn lại sau rời scene. Giảm trang trí xa, lớp trong suốt và bóng phụ trước khi giảm chi tiết tương tác.
- **09.8C** · [Đo tải, hình và bộ nhớ](evidence/09.8C/performance.md) trên SwiftShader. Còn P2 cabin và cold/warm thực trên GPU. Không lấy nhịp clip làm FPS.
- **C và 10.2** — Ngoài phép đo ổn định, trace lạnh/ấm từ điều hướng qua frame chính, dữ liệu sẵn sàng, menu hoặc kết quả cá, bắt đầu/kết thúc H17, HUD chơi và lệnh đầu. Ghi bytes và thời gian tổng, tách chờ người dùng, thời lượng hoạt cảnh chủ ý, khựng lần đầu và lặp. So đủ, skip và tắt, kiểm heap và listener sau lặp H06/đổi UI. [D116](evidence/09.8/stabilization/TESTS.md) là rủi ro tải nền cần đối chứng.
- **10.1A** — Đối chứng cùng quãng quay, cùng độ nhạy với Kéo và Pointer Lock thực. Ghi input p95, frame p95/p99, khung >50/100 ms, mất lệnh và chi phí mở túi. Phép kéo tự động không chứng minh quyền Pointer Lock. [Kết quả 10.1A](evidence/10.1A/performance.md) · Cùng 80 px cho −0,24 rad trong cả hai chế độ, tăng 1.666 B gzip. P1 porch còn chờ máy thật.
- **10.1A sau review** — [Bundle e16035b](evidence/10.1A/final/performance.md) tăng 1.937 B gốc và 556 B gzip so với 4ef29b4, tăng 7.933 B gốc và 2.222 B gzip so với main 07e4f9b. P1 porch còn chờ GPU thật.

Theo [D108](TEST_STRATEGY.md#cabin), P1 một lượt 30 s, P2 ba lượt 60 s mỗi bản trên tuyến liên quan khi đủ điều kiện. Ghi riêng trace bổ sung và số đo máy thật. P0 chỉ áp dụng PR kế hoạch D118. A dùng P2 cabin. Không đổi ngưỡng, không dùng SwiftShader để kết luận GPU.

## Quy trình chung

1. Build production, tắt tác vụ nền gây tải, ghi commit, thiết bị, GPU/driver, OS, browser, Hz, nguồn/nhiệt, DPR thật, viewport, preset, cờ và fixture. Đo cold start riêng, sau đó chờ 3 s sau khi cảnh sẵn sàng. P2 và P3 dùng 3 × 60 s độc lập mỗi tuyến. P1 theo bảng trên. Không quay video hoặc mở profiler nặng trong lượt so FPS. Thu trace chẩn đoán riêng.
2. Tái dùng [depth](../tests/browser/depth.spec.ts), [support](../tests/browser/support.ts) và [fullFarm](../tests/fullFarm.ts). PowerShell đặt `$env:DEPTH_MS='60000'` trong tiến trình thử, chạy `node_modules/.bin/playwright.cmd test tests/browser/depth.spec.ts --project=chromium -g "full garden|full meadow" --output=test-results/perf-run`. Sao lưu log ignored sang thư mục khác giữa lượt. Không bật DEPTH_EVIDENCE. Mặc định chỉ khoảng 2 s, chưa đo p99 hoặc phân rã pass.
3. Đo đứng yên và đi–xoay ở hiên, vườn, trong kính, 16 con đi ăn, quầy và bến. Khi có 08 thêm mưa ở bến khi kéo cá, đi qua mái lúc đêm, cửa và đèn. Lặp gieo/tưới/thu, mở túi, giữ cá, reload và đổi preset. Ghi FPS trung bình, trung vị, p95/p99/max, số >50/>100 ms, độ trễ input, tick bỏ, CPU theo hệ, GPU theo pass nếu có, draw, triangles, React commits, heap, texture, chương trình shader, transfer.
4. Dùng trace CPU chia tick, query, JS GC, layout và submit. Đo GPU timer nếu khả dụng, loại mẫu disjoint. Đếm đầy đủ cả shadow/mirror, không chỉ lượt vẽ cuối. So A/B tắt riêng từng hiệu ứng trong thử nghiệm. Bỏ truy vấn trùng, giảm cấp phát, chia batch/culling, cache và dispose trước giảm chất lượng.
5. Kiểm bộ nhớ 60 phút, ít nhất 10 vòng vào/ra nhà, đổi preset, mở túi, mất và khôi phục cảnh theo đường hỗ trợ. Sau warm-up so retained heap và số tài nguyên ở cùng điểm nghỉ, cùng cách GC. Không tăng theo số vòng, không có listener, buffer hay target mồ côi. Phân biệt cache đạt trần với tăng không giới hạn. Nếu chưa đo được, ghi thiếu và giữ gate mở.
6. Auto đề xuất dùng tín hiệu khả năng thực và chi phí frame. Sau 5 s liên tiếp dưới đích hạ một nấc, cooldown 15 s, chỉ tăng sau 30 s ổn định. Giảm resolution có giới hạn, phản chiếu, bóng, cỏ, particles và hoạt ảnh xa. Manual luôn ưu tiên. Không đổi simulation, số con, LOS, hitbox, đồng hồ hoặc thưởng. Kiểm Low vẫn đọc phao, đường, loại cây và cue.

### UI-02 · D140 · 10.2

[Chi phí PR #27](evidence/10.2/final/qa.md) từ f65cb83. Tổng JS/CSS 1806187 → 1806883 byte, gzip mức 6 tăng 242 byte. Không đổi shader, loop hay preset. P1 inventory 30 s điều kiện shell102 vẫn DEFERRED_HARDWARE. Khoảng khung SwiftShader nhiều giây, đối chứng W chưa kết luận. Kiểm lại GPU thật ở 11.

### UI-02 · D139 · 10.2

[Chi phí](evidence/10.2/qa.md) từ main 975ae53. Tổng JS/CSS sau minify 1793983 → 1806187 byte, gzip mức 6 tăng 4363 byte. P1 inventory 30 giây điều kiện shell102 DEFERRED_HARDWARE. Không có đối chứng GPU hoặc kết luận đạt ngân sách từ SwiftShader. Kiểm lại thời gian khung đầu, độ trễ phản hồi, H17 và chuyển panel trên máy đích ở 11.

### Phase 11 · D148

[Baseline và log Cloud](evidence/11/README.md) dùng đếm submission và replay tick để chọn tối ưu. Giữ nguyên trần và đầy đủ ma trận P3, chưa xác nhận trần thiết bị.
