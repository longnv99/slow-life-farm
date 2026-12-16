# Chọn test theo thay đổi và rủi ro

Áp dụng cho toàn repo từ 15/12/2026, sau PA-03. [AGENTS](../AGENTS.md) quy định thao tác mỗi phiên. [QA](QUALITY_ASSURANCE.md), [AC](ACCEPTANCE.md), [ma trận](INTERACTION_MATRIX.md) và phase vẫn quyết định bằng chứng bắt buộc.

## Cách dùng

1. Ghi HEAD, trạng thái Git và thay đổi sẵn có. Đọc phase, xác định task và module. Trước sửa chỉ lấy số đo cần so sánh hoặc tái hiện lỗi trên đúng ca. Xem kế hoạch với `npm run test:plan`. Khi chưa có diff, thêm scope để dự kiến tác động.
2. Lúc debug chỉ chạy ca trượt hoặc module vừa sửa. Ví dụ `npm test -- tests/unit/fishing.test.ts -t "cast"`. Với browser, build lại khi sửa game, chạy Playwright với tên spec và `-g` từ thư mục tạm riêng theo [QA](QUALITY_ASSURANCE.md). Giữ log lỗi và kết quả thử lại.
3. Sau sửa, tính lại trên toàn diff. So danh sách với AC, đường đi dữ liệu, ID tương tác và thiết bị. Thêm scope hoặc nâng tier khi cần. Dùng cùng tham số cho plan và chạy thật. Không chạy Full E2E lặp trước/sau mỗi task. Khi chỉ sửa tài liệu sau lần xác minh cuối, kiểm lại phần tĩnh và phạm vi diff.
4. Ghi tier, lý do, base, lệnh, build, số qua/trượt/bỏ qua, worker, giới hạn và bằng chứng. Lệnh lỗi dừng chuỗi với exit khác 0. Thiếu browser hoặc chưa chạy không được tính PASS. Không tự đóng issue PA-02/03 bằng kết quả tự động.

```sh
npm run test:plan
npm run test:changed
npm run test:plan -- --task fix --scope fishing
npm run test:changed -- --task fix --scope fishing
npm run test:plan -- --task sub-phase --scope camera,input --base main
npm run test:changed -- --task sub-phase --scope camera,input --base main --list
npm run test:changed -- --task sub-phase --scope camera,input --base main
npm run test:t3 -- --list
npm run test:t3
```

Chọn cặp lệnh phù hợp, không chạy lần lượt cả khối. `--plan` chỉ in JSON. `--list` chỉ thu thập ca Playwright. Hai thao tác này không chứng minh test đã qua. Dùng `npm run test:strategy` để thử bộ chọn. Các lệnh cũ `npm test`, `test:e2e`, `test:desktop` vẫn giữ phạm vi ban đầu.

## Bốn mức

| Mức | Khi dùng | Kiểm tra |
|---|---|---|
| T0 Static · `test:t0` | docs/, phases/, Markdown ở gốc, .gitignore, .editorconfig | Diff whitespace, văn bản mới, JSON, đích file trong link Markdown nội bộ đơn giản của tài liệu thay đổi. Đối chiếu thủ công anchor, AC, dependency, phạm vi và nguồn bị xóa. |
| T1 Quick · `test:t1` | Sửa nhỏ một module ít rủi ro với `--task fix`, hoặc chỉ đổi test | T0 và unit trực tiếp theo module, import trực tiếp ở tests/unit và tệp test đã đổi. Khi đổi UI, render, audio hoặc spec browser, build và chạy spec liên quan. |
| T2 Targeted Regression · `test:t2` | Mặc định cho mã game, sub-phase, hạ tầng selector hoặc sửa nhiều module | T0, test bộ chọn, typecheck, lint, toàn bộ Vitest, build một lần rồi Chromium theo module và luồng phụ thuộc. Luôn có loading, FISH-05, SAVE-01 và unit save, fishing, loop, farm, farm-session. |
| T3 Full Regression · `test:t3` | Đóng phase **chính**, milestone quan trọng, release, kiến trúc rủi ro cao, đường dẫn chưa ánh xạ | Các bước T2 với Playwright không lọc thêm, tất cả project cấu hình. Vẫn cần phép đo, stress, máy thật, playtest và duyệt thủ công theo phase. |

## Cách quyết định

Từ PA-04, scope `hands` bao gồm rig, lưới, chuyển động, dụng cụ cầm tay và các script chụp/đo. T2 chạy cả hành trình bàn tay, cảnh, camera, di chuyển, làm vườn và câu. Thay `Lake.tsx` vẫn lên T3. [Cách chụp riêng tư thế, xới và tưới](evidence/06A/PA-04/README.md).

Từ PB-01, scope `world` gồm [unit chọn đích](../tests/unit/target.test.ts) và [hành trình P09–P12](../tests/browser/target.spec.ts). Ở T2, thay đổi input, settings, camera, movement, scene, UI hoặc farm cũng kéo theo hành trình này. Giữ T3 cho Lake và FarmSession. [Hướng dẫn tái hiện và đo](evidence/06B/PB-01/README.md).

Từ PB-02, T2 cho world, input, farm, inventory, hands, scene, audio và UI bổ sung [ca thu hoạch](../tests/browser/contact.spec.ts). [Unit PB-02](../tests/unit/contact.test.ts) kiểm replay, ngắt, mốc tay và xác nhận theo snapshot. [Hướng dẫn đo và quay riêng](evidence/06B/PB-02/README.md).

- [CLI](../scripts/test-changes.mjs) hợp nhất Git diff từ HEAD đến cây làm việc với staged, unstaged và file mới chưa bị ignore. NUL phân cách tên, giữ cả đường dẫn cũ và mới khi rename. Với task nhiều commit, đặt `--base` là ref trước task hoặc nhánh đích để dùng merge-base. Mặc định không đoán commit cuối là task hiện tại. Cây sạch cần scope, base thích hợp hoặc gate T3. Test chạy trên cây làm việc hiện tại, không phải bản sao index.
- Codex lấy ý định từ đề bài. CLI không đọc hội thoại. `--task` nhận `auto`, `fix`, `sub-phase`, `phase` (đóng cha), `milestone`, `release`, `architecture`. Bốn giá trị cuối bắt buộc T3 dù diff nhỏ. Các alias T0–T3 đặt mức tối thiểu, T1 còn khai báo fix. `--scope` nhận nhiều tên cách nhau bằng dấu phẩy hoặc lặp cờ. Scope cộng vào diff. Sai tên phải sửa trước khi chạy.
- [Bảng phụ thuộc](../scripts/test-strategy.mjs) ánh xạ module sang unit, spec trực tiếp, spec phụ thuộc và một số ca cụ thể. Scope hiện có gồm `animals`, `farm`, `fishing`, `inventory`, `camera`, `movement`, `input`, `world`, `settings`, `audio`, `scene`, `ui`, `loading`, `infra`, `save`, `clock`, `architecture`. Ví dụ thay đổi câu kéo theo kiểm túi, camera, di chuyển. Input kéo theo thao tác giữ, tưới, giao dịch và khóa câu. Đổi test mới vẫn chọn chính tệp đó. Phụ thuộc gián tiếp qua DOM, WebGL và IndexedDB phải duy trì trong bảng khi thêm luồng. Cập nhật [test bộ chọn](../scripts/test-strategy.test.mjs) và chạy `--list` để kiểm tên.
- Save/world, loop, FarmSession, cấu hình game chung, entry, App và Lake nâng thẳng T3. Lockfile, thay package ngoài thêm lệnh `test:*`, config build và helper chung chưa ánh xạ cũng lên T3. Đổi hợp đồng, migration, timing hoặc kiến trúc trong file khác phải khai báo `--task architecture`. Không dùng số dòng để suy ra an toàn. Một thay đổi lan rộng có thể cần mọi spec Chromium.
- Bộ chọn không phân tích ngữ nghĩa hay thay được review. Bất kỳ ca bắt buộc còn thiếu phải chạy bổ sung. Không nới timeout, bỏ ca cũ, lọc lỗi hay đánh đồng smoke với gate toàn phase. T3 gồm tất cả test Vitest và Playwright đã đăng ký cùng test bộ chọn. Script đo riêng trong tests/*.mjs chạy theo giao thức của phase, một số ghi vào evidence cũ nên không tự gọi.

## Audit và workers tại edaffcb

Trước thay đổi, Vitest chạy 172 ca trong 14 tệp, 4,00 s. Playwright có 56 ca Chromium trong 10 spec, Chrome và Edge mỗi bên 8 ca theo bộ lọc 1366x768 hoặc desktop movement. Vite preview phục vụ dist ở cổng 4173. Lựa chọn bằng tay dễ bỏ sót phụ thuộc, QA cũ yêu cầu lặp cả chuỗi trước và sau. Vì Vitest rẻ, T2 giữ toàn bộ unit để bắt hồi quy xuyên module. Playwright là phần chọn lọc.

[Config](../playwright.config.ts) giữ 1 worker, timeout 60 s, expect 10 s và bộ lọc desktop. Không bật retry. Cấm test.only. CLI tạo test-results/run-* riêng cho cả ảnh theo cwd và artifacts, chặn biến ghi bằng chứng lịch sử. T3 chạy tuần tự, một số ảnh phụ do spec tự đặt tên vẫn có thể trùng giữa project trong cùng lượt. Lưu riêng theo project khi cần ảnh làm bằng chứng.

Thử trên Windows, 8 luồng logic, RAM khoảng 16 GB, Intel Iris Xe, Chromium headless 160.0.8195.19, Lake-DsCKoUVp. Cùng build và bộ lọc `--project=chromium -g "spawn waits|1366x768 .*renders WebGL2|PA-03 desktop movement tap|desktop .*PA-02"`, thư mục riêng mỗi lượt.

| Thứ tự | Workers | Kết quả | Thời gian Playwright |
|---|---:|---:|---:|
| 1 | 1 | 4/4 | 45,2 s |
| 2 | 2 | 4/4 | 23,7 s |
| 3 | 2 | 4/4 | 23,4 s |
| 4 | 1 | 4/4 | 31,3 s |

Hai lượt mỗi cấu hình chưa tách cache nóng, tải GPU hay độ ổn định dài hạn. Có thể dùng `--workers 2` ở T1/T2 Chromium với spec độc lập. Dùng 1 cho đo FPS/latency, kiểm timeout, tái hiện lỗi và T3. Không chạy đồng thời hai CLI dùng chung dist và cổng preview. Không suy ra cải thiện hiệu năng game từ thời gian chạy test.
