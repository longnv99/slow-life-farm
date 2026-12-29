# Kiểm thử theo rủi ro và tác động thay đổi

**Áp dụng mọi phiên theo [D85](DECISIONS.md).** Tách Development Acceptance và Release Acceptance theo [QA](QUALITY_ASSURANCE.md). Giữ D71/D75/D80. Chọn AC, ID, tuyến, browser, viewport và preset theo tác động thực tế. Không nhân mọi ca với mọi cấu hình. Không đo tuyến không bị tác động trừ khi AC hoặc điều kiện nghiệm thu yêu cầu. Kết thúc phase không tự kích hoạt T3/P3. Ưu tiên Iris Xe thực và Chromium. Giả lập theo rủi ro, WebKit chỉ với ca tương thích khi có sẵn, throttling chỉ chẩn đoán. Giữ phần cần máy thật UNVERIFIED tới 11 hoặc trước release.

**Từ 11.7C**, chọn [viewport theo thiết bị](QUALITY_ASSURANCE.md#mobile-landscape). Trên điện thoại chỉ kiểm gameplay khi ngang. Khi dọc, kiểm lớp chờ và việc phục hồi sau xoay. Màn hình dọc ở các ca giao diện còn lại dùng tablet đủ lớn hoặc cửa sổ desktop.

**Giữ khóa tái sử dụng.** Trên Iris Xe ưu tiên truyền cùng `--workers 1` cho plan, discovery (`--list`) và thực thi khi phù hợp. Nếu chọn hai worker chức năng, giữ nhất quán các bước và giữ một cho ca độc quyền. Đổi số worker khi điều kiện máy buộc phải đổi thì xem lại plan, lý do, khóa PASS và số ca phải chạy mới. Không bỏ lỗi chỉ xảy ra dưới tải. [Tích hợp 08](evidence/integration-08/README.md) từng mất khả năng dùng lại 105 ca dự kiến do đổi từ một sang hai worker. D108 giữ một worker trong chế độ thận trọng. Trên máy thật, dùng cùng số worker đã chốt cho cả phiên.

Áp dụng [D71 và D75 · V2](DECISIONS.md) từ 16/12/2026 cho mọi nhiệm vụ, phase, bước con và test mới. [AGENTS](../AGENTS.md) quy định thao tác. [QA](QUALITY_ASSURANCE.md), [AC](ACCEPTANCE.md), [ma trận](INTERACTION_MATRIX.md) và phase quyết định các bằng chứng phải có.

## D108 · Tự động phân bổ Cloud và máy thật

**11.0A** · Kiểm nhanh bằng `npm run test:targeted -- --session cloud11 --suite tests/unit/replay.test.ts --workers 1`. Dùng cùng fixture chín như depth, sao chép riêng cho từng lịch khung. So world, vị trí, đàn và snapshot. Không thay ID Playwright. Trong một lượt dùng lại hash của cùng spec + projectKey và cùng unit. Giữ receipt theo ID và kiểm toàn bộ đầu vào trước khi lưu.

Áp dụng cho mọi phiên, từ bước sửa nhỏ tới release. Giữ D71, D75, D80, D85, D91 và các sàn bên dưới. [Chính sách chọn](../scripts/test-strategy.mjs) xác định nghĩa vụ tích lũy trước. [Phân bổ](../scripts/test-hybrid.mjs) chỉ quyết định nơi chạy. D107 là [đối chứng](evidence/09.4/stabilization/README.md). Xem [kết quả kiểm chứng runner](evidence/testing/hybrid.md).

**Cô lập chẩn đoán từ [09.5A](evidence/09.5A/README.md)** · Probe context theo project và đối chứng walk chạy trong tiến trình Node riêng. Chỉ dùng báo cáo khi tiến trình kết thúc thành công. Lỗi hoặc ngắt đối chứng không chứng minh blocker chung. CLI Playwright và build vẫn chạy ở tiến trình con. Giữ `NODE_ENV` trong fingerprint, so lại input và dist sau lượt. Nếu hash đổi, giữ UNVERIFIED, xác định thành phần đổi mà không ghi giá trị môi trường. Lượt `--diagnostic` dùng cache tạm, không đọc, ghi hay loại PASS bền vững và không thay checkpoint. Áp dụng cho mọi phase, không sửa hồi tố lịch sử.

### Đọc plan

- Dùng cùng mã phiên, base, worker, scope, điều kiện và tuyến từ plan đến chạy. `functional`, `performance`, `projects`, `smoke`, `exclude`, `steps` là yêu cầu. `machine` ghi host, dấu hiệu nhận diện, phiên bản và renderer WebGL2 thực của browser. `allocation.required` đếm ID Playwright duy nhất. `now` là trần lượt hiện tại, gồm `new` và `reusable`. `hardware` gồm cả mẫu điều khiển cần xác nhận lại trên GPU. Hai cột này có giao nhau. Thêm vào danh sách máy thật những ca Cloud chưa đạt. Đọc cả `measurement`, nhóm và tên các mẫu trước khi chạy.
- `estimateFromPB05A` ghi chi phí lịch sử một worker của phần khớp. `allocation.estimateFromD107` cộng giây các tiêu đề trùng chính xác trong [106 ca](evidence/09.4/TESTS.md) khi render phần mềm. Chưa cộng startup, probe riêng, build, benchmark và tên mới, chưa trừ cache. Không so hai số như hai GPU. `npm run test:simulate` chỉ thu danh sách Chromium và mô phỏng các diff mẫu. Không chạy game hoặc ghi PASS.
- [Nhận diện](../scripts/test-environment.mjs) dùng dấu hiệu Codex Cloud/CI và desktop tách khỏi renderer. Dùng `--environment auto|cloud|local|unknown` để sửa nhận diện host, ví dụ Linux không màn hình trên máy đại diện. `--renderer auto|hardware|software|unknown` đặt kỳ vọng hoặc hạn chế phạm vi. Khai hardware vẫn phải có bằng chứng từ context. Không đủ bằng chứng thì giữ chế độ thận trọng. T0, unit, typecheck, lint và report riêng không mở browser. Plan có E2E hoặc đo mới cần probe. Danh sách browser trong plan đến từ Playwright discovery, chưa phải kết quả.
- Chỉ máy local nhận GPU phần cứng mới tự chạy E2E theo thời gian thực và P1–P3. Đối chiếu máy đích theo [QA](QUALITY_ASSURANCE.md). Preset, pin/nguồn, thiết bị di động, input vật lý và duyệt thẩm mỹ không thể xác minh tự động. Không dùng `--perf P0` hoặc cờ thủ công để né sàn. Runner cũ ở commit baseline trước D108 chưa có lớp bảo vệ. Kiểm GPU thật trước khi dùng lệnh cũ.

### Xác minh từng project Playwright

`test:targeted` nhận `--project chromium`, `--project chrome`, `--project edge`, danh sách cách nhau bằng dấu phẩy hoặc nhiều cờ. Mặc định là Chromium. Ví dụ thu đúng hai ID đã đăng ký cho Chrome và Edge trong [cấu hình](../playwright.config.ts).

```sh
npm run test:targeted -- --session desktop01 --workers 1 --suite tests/browser/scene.spec.ts --name "1366x768 renders WebGL2" --project chrome,edge --list
```

- Bỏ `--list` để chạy các project đủ điều kiện trong phạm vi C. Giữ bộ lọc desktop của Playwright. Cờ chọn project chỉ dành cho targeted. D và delta giữ sàn theo diff, còn `test:hardware -- --queue` lấy project từ ID đã đối chiếu.
- Mỗi project được thăm dò một lần, dùng Chromium đi kèm, kênh `chrome` hoặc `msedge` theo tên tương ứng. Không thay kênh bị thiếu bằng Chromium. P0 không thêm browser. P1–P3 bổ sung Chromium nếu cần vì [lệnh đo](../scripts/test-performance.mjs) thực thi ở project này. Chỉ dùng mẫu có renderer khớp với Chromium đã xác minh, kể cả mẫu trong cache.
- Đọc `machine.browsers.<project>.hardware` cùng `allocation.projects.<project>`. `machine.hardware` chỉ tóm tắt có ít nhất một project đủ điều kiện. `renderer: mixed` báo nhiều loại renderer. Ví dụ Chrome có GPU và Chromium chạy SwiftShader thì Chrome chạy phần của mình, Chromium vẫn theo quy tắc lấy mẫu Cloud với một worker. Chế độ chỉ phần cứng giữ lại toàn bộ ID của Chromium. Không đo P1–P3 trong trường hợp đó.
- Browser thiếu, lỗi probe hoặc renderer chưa biết không cấp quyền nghiệm thu phần cứng. ID chưa thể kiểm chứng giữ UNVERIFIED. Browser phần mềm vẫn có thể kiểm chức năng Chromium theo danh sách bên dưới. Chỉ phần cần máy thật mới được tính vào cột `hardware` của plan. Lỗi mới khi thực thi vẫn ghi FAIL. Xem [ma trận và kết quả kiểm tra](evidence/testing/gpu-projects/README.md).

### Mẫu, điều kiện dừng và nhóm độc lập

1. Cloud, máy render phần mềm và máy chưa rõ giữ static, công cụ, unit, integration theo diff và build của plan. Khi có trong selection, chạy loading, hai hành trình đi bộ đại diện, tối đa một hành trình bổ sung, kiểm lưu, kho, giao dịch, FISH-05, shader, WebGL2, fallback và smoke độc lập. Ưu tiên P08 và PB-02 nếu có. Ca mới chưa rõ đặc tính vẫn nằm trong nghĩa vụ máy thật. Chỉ gắn `@cloud` cho ca độc lập đã kiểm rõ. Gắn `@performance` cho phép đo. Không giảm assertion của ca hỗn hợp.
2. Chỉ hai ID khác nhau cùng timeout 12 s tại `walk` mới kích hoạt đối chứng riêng trên SwiftShader hoặc renderer phần mềm đã biết. Giữ nguyên build và hình học, gửi W, quan sát HUD, renderer, vị trí, tick và thời gian giữa khung. Đòi cùng renderer, không lỗi console, chờ walk thật sự trượt, ít nhất hai mẫu sau W, khoảng đo ≥10 s, trung bình ≥500 ms/khung, có tiến nhưng dưới 5 m, tối đa 5 tick/khung và dưới 12 tick/s. Mất trường quan sát, tốc độ bình thường, sai dữ liệu hay timeout chỗ khác không đủ bằng chứng. Đây là điều kiện phân loại cho helper hiện tại, không phải ngưỡng FPS hay AC. Khi hợp lệ, dừng các ca chưa chạy cùng điều kiện đi bộ. Giữ nguyên các ca đã trượt và tiếp tục nhóm độc lập. Các ca ngoài mẫu phụ thuộc tốc độ vẫn cần GPU dù đối chứng chưa kết luận.
3. Giữ riêng lỗi công cụ, lỗi collection, skip và crash. Kiểm đủ ID và báo cáo từng nhóm. Lỗi ca được báo đầy đủ không chặn ca độc lập. Lỗi preview hay giao thức chung có thể chặn cả browser. Kiểm `results.json`, `control.json` nếu có, từng `cases.json` và `progress.json` của nhóm. Bản ghi dở không cấp PASS. Xử lý ngay lỗi mất dữ liệu, sai thưởng, mất điều khiển hoặc kẹt luồng. Các mục `urgent` phải kiểm trước khi tiếp tục phần phụ thuộc.
4. Với chẩn đoán, `test:targeted -- --suite ... --name "..."` chọn tối đa hai ca để thử trực tiếp cả hành trình phụ thuộc thời gian. Nếu khớp nhiều hơn, runner áp dụng phân bổ thông thường. Thêm `--review` để quay video và chụp cuối ca, lưu trong thư mục artifacts riêng, hoặc `--diagnostic` cho thí nghiệm. Hai cờ này không cấp receipt, snapshot hay benchmark. Việc tắt geometry, giả lập, thay clock, bỏ render hoặc dùng profiler phải khai chẩn đoán và lưu ngoài lượt nghiệm thu. Không sửa build chuẩn để tạo chứng cứ.

### Chống lặp và tiếp tục công việc

- Không tự retry. Trong 24 giờ, [nhật ký](../scripts/test-handoff.mjs) theo bước hoặc ID và khóa đầu vào chặn chạy lại lỗi cũ. Một giả thuyết điều tra mới dùng `--reason "mô tả thay đổi điều kiện và cách kiểm"`, tối đa hai lần thử thủ công sau lỗi đầu với khóa đó. Đổi session hoặc `--fresh` không thay thế giả thuyết. Không đổi cách viết lý do để lách giới hạn. Chạy hẹp trước, giữ log gốc kể cả khi đã sửa.
- Một lượt D ghi `test-results/checkpoint-<mã>.json` theo nhóm, kèm trạng thái và dấu kiểm toàn vẹn. Gián đoạn thì kiểm tiến trình, preview và khóa theo [Cloud](CLOUD_DEVELOPMENT.md), đọc `test:report`, chạy lại đúng lệnh D với `--resume`. Giữ đúng máy, build, dữ liệu vào và worker. Chỉ dùng receipt hợp lệ đã hoàn thành, nhóm chưa có receipt phải kiểm lại. CI, T3 và `--fresh` không resume từ PASS. Khi đầu vào không còn khớp, lập plan mới từ base tích lũy, dùng mã mới nếu checkpoint đang dở và giữ hồ sơ trước. Không tự khởi động lại cả suite.
- `test:delta` ưu tiên checkpoint D chưa hoàn tất khi có. Delta tài liệu hợp lệ chỉ xác minh tĩnh, giữ nghĩa vụ cũ và exit 2. Delta có sửa code chọn lại từ base tích lũy và chỉ dùng receipt đủ điều kiện. Checkpoint không phải snapshot đã đạt. `test:report` phân biệt lượt lệnh với lượt ID, không dùng tổng lượt làm số test duy nhất. Xem cả lịch sử FAIL và `pending`.
- Exit 0 cho phần được kiểm thành công, có thể còn review thủ công. Exit 1 khi có lỗi, exit 2 khi còn thiếu điều kiện hoặc chỉ quan sát. Sáu trạng thái và quyền duyệt theo [QA](QUALITY_ASSURANCE.md). Không đóng D khi thiếu phần bắt buộc.

### Windows và gom các bước con

Sau D, chuyển tệp `test-results/hardware-<mã>.json` có nghĩa vụ còn lại sang cùng đường dẫn trong checkout Windows cùng nguồn. Giữ mã phiên riêng để các bước không ghi đè lên nhau. Có thể lưu bản bàn giao vào hồ sơ bước. Không chuyển thư mục PASS hoặc dist giữa máy. Cần Node/npm, dependency và browser đúng phiên bản. Ví dụ ở gốc dự án trong PowerShell hoặc cmd, dòng đầu để kiểm danh sách, dòng sau để chạy một hoặc nhiều tệp.

```powershell
npm run test:hardware -- --queue test-results/hardware-water01.json --workers 1 --list
npm run test:hardware -- --queue test-results/hardware-water01.json --workers 1
npm run test:hardware -- --queue test-results/hardware-water01.json --queue test-results/hardware-rod01.json --workers 1
```

Chỉ gộp khi nguồn, công cụ và test cùng nội dung. Chấp nhận khác CRLF ở tệp văn bản. Kiểm checksum, thu lại ID, project, file và tên ca bằng Playwright trên máy nhận. Giữ một bản mỗi ID, ưu tiên lỗi và luồng dữ liệu. Khi có đo, phải khớp base, P, tuyến và điều kiện. Tệp khác nguồn phải lập lại plan tổng trên revision cần xét hoặc chạy ở checkout tương ứng. Không suy PASS xuyên bản. Có thể thêm `--conditions` khi tệp chưa khai điều kiện. Lấy baseline riêng trên base sạch theo [Budget](PERFORMANCE_BUDGET.md). Không tự checkout mốc cũ hoặc tạo đối chứng từ build mới.

Hàng đợi có checkpoint riêng. Runner mặc định sinh mã từ nội dung hàng đợi. Nếu chỉ định `--session`, dùng mã khác lượt D. Khi thiếu một số browser, runner vẫn thực thi nhóm đủ điều kiện. Kết quả ghi trong `test-results/run-*/results.json`. Lệnh bù cho những ID hoặc phép đo còn thiếu trỏ tới `remaining.json` cùng thư mục. Tệp đầu vào được giữ nguyên. Khi không có project nào đủ điều kiện, không build hay khởi động nhóm E2E chỉ để ghi lại phần còn thiếu. Lượt bù thiếu điều kiện trả exit 2 nếu không có lỗi khác.

Sau gián đoạn, kiểm checkpoint rồi thêm `--resume` vào **lệnh gốc** với cùng tệp, mã, nguồn, máy, tập project, renderer, số worker và dist đã ghi. Chỉ dùng receipt còn hiệu lực. Thay đổi điều kiện hoặc chuyển máy thì lập lượt bù mới từ tệp còn thiếu. Không dùng `test:delta` để nối hàng đợi. Giữ quy tắc chạy mới cho T3, CI và `--fresh`.

Lệnh trên chỉ bù danh sách còn thiếu. Để tạo snapshot D trọn vẹn trên laptop, dùng lại `test:final` với base và ý định gốc. Chỉ dùng receipt do chính máy đó tạo. Không dùng lệnh bù để mở phase, bỏ qua lỗi, xác nhận thẩm mỹ hay thay stress, soak và playtest.

## D80 · Thứ tự thực thi A–E

Áp dụng [D91](DECISIONS.md) cho mọi phase. Tại A kiểm ảnh baseline và chốt góc theo [VISUAL_QUALITY](VISUAL_QUALITY.md). Tại C chỉ chụp bổ sung theo tác động, tách clip khỏi lượt đo. Tại E lọc bản tạm và trùng của phiên, giữ đủ AC, kiểm liên kết review, nguồn, bảng chi phí và danh sách file trong dist. Không thay đổi bằng chứng lịch sử.

Giữ phân tầng và sàn D71/D75. Mỗi task hoặc bước con dùng một mã riêng xuyên phiên, gồm 1–64 chữ hoặc số ASCII, dấu gạch dưới hoặc gạch ngang, bắt đầu bằng chữ hoặc số. Lệnh cũ không truyền mã dùng 12 ký tự đầu của base, có thể gộp nhiều nhiệm vụ. Ví dụ sau minh họa một bước chạm camera. Chỉ chạy các lệnh cần cho tình huống thực tế.

```sh
npm run test:plan -- --session camera01 --task sub-phase --scope camera
npm run test:dev -- --session camera01
npm run test:targeted -- --session camera01 --suite tests/unit/loop.test.ts --name "retains interpolation"
npm run test:targeted -- --session camera01 --suite tests/browser/loading.spec.ts --name "spawn waits"
npm run test:plan -- --session camera01 --task sub-phase --scope camera --route porch --conditions device01
npm run test:final -- --session camera01 --task sub-phase --scope camera --route porch --conditions device01 --list
npm run test:changed -- --session camera01 --task sub-phase --scope camera --route porch --conditions device01
npm run test:plan -- --mode delta --session camera01
npm run test:delta -- --session camera01 --reason "Cập nhật hồ sơ"
npm run test:report -- --session camera01
```

1. **A · Phân tích.** Kiểm Git, dependency, AC, ID, plan, điều kiện thiết bị và PASS hiện có. Chọn tuyến trước sửa. Thiếu mốc cần thiết thì lấy riêng theo [Budget](PERFORMANCE_BUDGET.md) với cùng mã phiên. Không lấy hồi quy diện rộng làm baseline.
2. **B · Triển khai.** Gom sửa liên quan. `test:dev` kiểm tĩnh, typecheck và lint, có thể thêm suite cụ thể. Không tự chọn E2E rộng hay benchmark.
3. **C · Kiểm và sửa cục bộ.** `test:targeted` bắt buộc có `--suite`, lặp cờ để thêm file trong catalog. `--name` lọc theo chuỗi trong tên của một file, có thể khớp nhiều ca. Không khớp là lỗi. Dùng `--plan` để xem trước, `--list` để kiểm collection browser. Chromium chạy dist đã xác minh và cách ly ca đo. Kiểm lần đầu trên trang mới và lần lặp, thay trạng thái, clipping, animation, phản hồi và frame time khi liên quan. Chụp hoặc quay riêng theo [QA](QUALITY_ASSURANCE.md). Chỉ lặp ca lỗi và đường chịu tác động. Nếu cần tái hiện mới, thêm `--fresh`.
4. **D · Nghiệm thu.** Khi đã hoàn thiện phạm vi, xử lý lỗi có thể sửa, kiểm cục bộ xong và không dự kiến sửa code, chạy lại plan trên toàn diff. Đối chiếu bằng tay rồi chạy `test:changed` hoặc alias `test:final` cùng cờ. Hướng tới một lượt rộng thành công. T3/P3 giữ nguyên điều kiện và nghĩa vụ báo trước. Khi trượt, giữ log, quay lại C. Không có snapshot hoặc checkpoint hợp lệ thì trở lại D với base cũ. Không tự retry.
5. **E · Bàn giao.** Cập nhật bằng chứng và hồ sơ. Sau D, dùng plan delta rồi `test:delta`. Nếu chỉ đổi tài liệu và hash khớp, runner kiểm T0/P0 kể cả khi code của task chưa commit. T0 không chứng nhận lại runtime. Task thuần tài liệu dùng plan và `test:changed` thông thường. Ghi kết quả theo mục tiếp theo.

### Sau nghiệm thu và chi phí

- [Runner](../scripts/test-changes.mjs) và [lifecycle](../scripts/test-lifecycle.mjs) ghi `test-results/run-*/snapshot.json` cho lượt tự động hoàn tất có kiểm runtime hoặc test. Gồm HEAD, base, ý định, hash file đầu vào và diff, môi trường đã băm, build, dist khi cần, kế hoạch, quan hệ import, ID browser, nguồn tái dùng và thư mục log. Không lưu giá trị biến môi trường. Lệnh local, baseline, plan/list, lỗi và T0 không tạo snapshot nghiệm thu. `automated` chỉ mô tả kết quả CLI. `review-open` còn cần xem phép đo. AC, playtest, thiết bị và các vấn đề còn mở vẫn phải xét riêng.
- Khi không có checkpoint dở theo D108, delta dùng snapshot đã kiểm checksum gần nhất của đúng session. So file thêm, sửa, xóa và hoàn tác, kể cả chưa commit. Nếu đầu vào thay đổi, có lần trượt ngoài T0 sau mốc hoặc yêu cầu `--fresh`, lập lại lựa chọn từ base tích lũy cùng các đường delta, kể cả phụ thuộc bắc cầu. Không truyền lại task, scope hoặc base cho delta. Khi cần mở rộng scope, đổi tuyến, điều kiện hoặc nâng rủi ro, lập plan mới rồi chạy final với đủ cờ. Không dùng snapshot thay base khi đóng phase. Thiếu mốc hoặc không rõ ảnh hưởng xử lý theo D71.
- Chỉ tái dùng PASS qua khóa hợp lệ. Tên lọc và chế độ chẩn đoán nằm trong khóa unit/browser. Build, typecheck và lint đầy đủ dùng lại được khi khớp. Sửa một suite làm mất hiệu lực suite đó. Helper, fixture chung, script hoặc build thay đổi vẫn có thể làm mất hiệu lực nhiều suite. Giữ hash chung khi chưa chứng minh tương đương xuyên build. Tách chi phí bằng cách chuyển kiểm tra rộng về D. Không suy PASS từ snapshot hay dùng kết quả lọc cho toàn file.
- `test:report` đọc `test-results/lifecycle-<mã>.jsonl`. Báo tổng ms các lệnh thực thi, lần thử T2/T3, đợt đo mới và số mẫu, ca browser chạy/dùng lại, unit qua mới và **file** unit dùng lại, bước công cụ dùng lại. Một mẫu E2E ghép vào phép đo chỉ tính thời gian một lần. Thiếu báo cáo con có thể thiếu số ca, xem log gốc. Plan/list, lệnh thủ công và tiến trình bị hủy trước khi ghi nhật ký cần ghi riêng. Tách số đo thật khỏi dự báo. Trước lượt rộng tiếp theo, xem `previousRegression`, ghi số đã chạy, nguyên nhân mất hiệu lực, phần thu hẹp được và lý do kiểm cục bộ chưa đủ qua `--reason`.
- Mục tiêu giảm 30–50% tổng thời gian kiểm thử ở nhiệm vụ nhiều vòng sửa có log tương đương. So cùng AC, thiết bị, worker, điều kiện và phạm vi, cộng cả thời gian debug. Không dùng tỷ lệ này để cắt gate hoặc tuyên bố hiệu quả khi thiếu dữ liệu.

<a id="cabin"></a>

## D118 · Kế hoạch kiểm cabin

[D120](DECISIONS.md#d120) · [Lượt tinh chỉnh](evidence/09.8A/refinement/TESTS.md) lấy `7c11db4` làm base riêng và kiểm đúng delta sau D. Không thay base toàn A. [Phase 11](../phases/11-qa.md#va08a) giữ danh sách, điều kiện, bằng chứng, trạng thái và hàng đợi riêng của mỗi bản. Các lỗi chức năng xác nhận phải xử lý tại phạm vi gây lỗi.

[D119](DECISIONS.md#d119) áp dụng dòng A tại [phiên cabin098a](evidence/09.8A/TESTS.md). Chọn T2 Extended/P2 cabin với sàn hồi quy cũ. Khi tái hiện, đọc bảng neo mới và giữ ngưỡng cũ. Chỉ dùng [hàng đợi A](evidence/09.8A/hardware.json) cho các ca còn thiếu của A.

Giữ nguyên D108 và quy trình A–E. Chọn lại theo diff, các mức dưới là dự kiến. Giữ sàn T2, kể cả unit session/save/farm/loop/fishing, loading, SAVE-01 và FISH-05. Bổ sung selector, kiểm collection và ghi ca tay nếu harness không tái hiện được. Không nhân browser × preset. Không đổi kỳ vọng cũ chỉ để qua.

| Bước | Rủi ro và kiểm trọng tâm | T/P dự kiến |
|---|---|---|
| A · VA-08A | Unit khoảng mở, LOS, socket, snap và exit. [fixtures](../tests/browser/fixtures.spec.ts), [cooking](../tests/browser/cooking.spec.ts), [decor](../tests/browser/decor.spec.ts) trên save cũ và Creative. | T2 Extended, P2 cabin |
| B · VA-08B | H01–08, P07, [surroundings](../tests/browser/surroundings.spec.ts), môi trường, âm, mép mái hai chiều và đối chiếu A. | T2 Extended, P2 porch |
| C · VA-08C | Đồng hồ giả, state theo từng pha, so snapshot trước tick đầu khi đủ/bỏ qua/tắt. Cùng save và seed, có/không pending, hết chỗ, lỗi ghi, reload giữa quyết định, mất focus và mất context. Giữ H06/P07 riêng. | T2 Extended, P2 cabin và trace đầu phiên |
| 10.1A · UI-01A | [controls](../tests/browser/controls.spec.ts), [camera](../tests/browser/camera.spec.ts), movement, target, giữ tưới, cần, UI và đa ngón. Kiểm trình duyệt thực nhận rồi nhả khóa và trường hợp không hỗ trợ. | T2 Standard/Extended, P1 porch hoặc P2 theo rủi ro camera |
| 10.2 · UI-02 | Chơi mới xác nhận/hủy, Tiếp tục, backup, import, thẻ khác, pending, menu, U04 và P13. Kiểm cả đường bàn phím và touch. | T2 Extended, P1 inventory và trace mở phiên, xét P2 nếu đổi loop |

### Kiểm điểm xuất phát từ 09.8C

[Hồ sơ VA-08C](evidence/09.8C/tests.md) giữ riêng trace đầu phiên, snapshot trước tick, ca mất context và chạm liên tiếp. So ID và bước lỗi với D123, luôn giữ kết quả gốc.

- [loading.spec.ts](../tests/browser/loading.spec.ts) trì hoãn chunk Lake và IndexedDB, kiểm main frame và phím Shift đầu lúc footer xuất hiện. Giữ các assertion đó cho HUD chơi. Bổ sung mốc riêng cho loading → phục hồi/kết quả → H17 → điều khiển. Trong H17 chỉ nhận lệnh hợp lệ, không dùng chờ cố định 5 giây.
- [support.open/waitForWorld](../tests/browser/support.ts) phân biệt scene WebGL và nhánh giao diện đầu tiên. waitForCatch đợi panel kết quả, waitForControls đợi HUD, openAtPorch đi qua P07. Kiểm luồng mặc định từ giường **trước** khi cố định fixture khác. Chỉ tuyến cần hiên mới dùng P07 và xác minh pose (0,0) nhìn −Z. Không tự reset hoặc skip toàn suite.
- Rà [scene](../tests/browser/scene.spec.ts), [target](../tests/browser/target.spec.ts), fixtures, movement, surroundings, các lệnh `walk/aim` tuyệt đối, [inventory](../tests/browser/inventory.spec.ts), [fishing](../tests/browser/fishing.spec.ts) và đo tuyến. Hiệu chỉnh đích theo sơ đồ mới, giữ kiểm LOS, pending, timeout gốc và hành trình thật. Tách ca drag cũ khỏi Mouse Look. Kiểm click xin khóa không gửi lệnh gameplay.
- 09.9 xét lại từng AC trên diff tích lũy. [D117](../phases/11-qa.md#va08) giữ nguyên hai hàng đợi và FAIL của đúng source. Không dùng sửa fixture mới để đổi kết quả lịch sử. PR chỉ tài liệu và PNG tham chiếu dùng T0/P0, kiểm thêm link, anchor, dependency, ID và phạm vi.

## Mỗi phiên

1. Ghi HEAD, trạng thái Git, base, task, module, AC và ID liên quan. Đọc [tiến độ](PROGRESS.md) và [roadmap](ROADMAP.md). Trước sửa xem plan, dùng lại PASS hợp lệ, chỉ tái hiện lỗi hoặc đo baseline cần so sánh.
2. Chọn lệnh theo ý định. CLI không đọc hội thoại. Chạy plan lần nữa trên **toàn diff cuối**, đối chiếu luồng dữ liệu, các ID, thiết bị và AC, thêm scope nếu thiếu. Dùng cùng cờ khi thực thi. Ví dụ dưới đây dành cho bước con.

```sh
npm run test:plan -- --task sub-phase --scope camera,input
npm run test:changed -- --task sub-phase --scope camera,input
```

3. Với sửa nhỏ dùng `--task fix`. Khi có commit trong nhiệm vụ, thêm `--base <ref>`. Khi đóng phase hoặc milestone bắt buộc `--task phase --base <commit trước bước đầu> --scope <modules>` hoặc thay phase bằng milestone. Có thể chạy `npm run test:phase -- --base <ref> --scope <modules>` và `test:milestone`. Ghi mốc này ngay khi mở phase. Gộp toàn bộ bước con, kiểm lại AC dù bước riêng đã PASS. Mốc cho cả 06A là `a9f7402`, cho 06B là `0e30cba`. Không lấy riêng commit cuối hoặc dùng HEAD hiện tại để thay mốc đã mất. Nếu không xác định được phạm vi, báo rõ và chọn `--task unknown`.
4. Debug chạy riêng tên ca trượt và phần vừa thay, ví dụ `npm test -- tests/unit/fishing.test.ts -t "cast"`. Với browser chạy từ thư mục riêng trong test-results theo [QA](QUALITY_ASSURANCE.md), chọn spec, project và `-g`, build lại nếu game đổi. Lưu log đầu, lý do, sửa và kết quả thử lại. Lần cuối chạy selector với diff đầy đủ. Không lặp lại cả bộ sau mỗi lần thử.
5. Trước khi thực thi, báo hai mức, phạm vi, lý do và ước lượng nếu có, kể cả lý do cụ thể T3/P3. Đọc `functional`, `performance`, `reuse` và `estimateFromPB05A`. Xem `npm run test:changed -- --list` với cùng cờ để kiểm collection khi cần. `reuse` là dự kiến, các ID browser chỉ chốt sau discovery. Ước lượng cộng thời gian Chromium một worker của các tên khớp trong [log PB-05A](evidence/06B/PB-05A/t2.txt), chưa trừ cache, chưa có build, khởi động, benchmark riêng hoặc ca mới. Không áp dụng hệ số tăng tốc cố định. CLI in thời gian thực `[elapsed]` cả khi trượt.
6. Ghi tier, lý do, base, lệnh, build, worker, PASS mới và tái dùng, FAIL, bỏ qua, UNVERIFIED. `--plan` và `--list` chỉ kiểm lựa chọn. Lỗi giữ exit khác 0. D108 vẫn chạy các nhóm độc lập đủ điều kiện. Thiếu thiết bị hoặc bằng chứng vẫn phải báo.

## Mức tối thiểu

| Mức | Phạm vi | Kiểm tra |
|---|---|---|
| T0 · <15 s | Tài liệu, phase, .gitignore, .editorconfig | Whitespace, JSON, đường dẫn liên kết Markdown đơn giản. Soát thủ công anchor, AC, dependency và file xóa. |
| T1 · <2 phút | Sửa nhỏ ít rủi ro, chỉ đổi test | T0, unit theo module và chuỗi import, suite sửa trực tiếp, build và browser khi chạm hành trình tương ứng. |
| T2 Fast · 3–7 phút | Hành vi cục bộ, dụng cụ, UI hoặc animation riêng | Unit, ca trực tiếp, smoke cần thiết và sàn T2. |
| T2 Standard · 7–15 phút | Bước con vừa, hạ tầng QA | Sàn T2 và module cùng các phụ thuộc liên quan. |
| T2 Extended · 15–30 phút | Nhiều module hoặc session, shell, clock, save | Sàn T2 và đường liên thông, có thể hết Chromium. |
| T3 | Chỉ bốn trường hợp dưới đây | Chạy mới toàn bộ Vitest, selector, static, typecheck, lint, build và mọi project Playwright theo cấu hình. Không thay phép đo, stress, máy thật hay playtest. |

Mọi nhánh T2 giữ T0, test bộ chọn, typecheck, lint, unit liên quan gồm save, farm-session, farm, loop và fishing, build production, Chromium loading, SAVE-01 (giao dịch, pending và reload) và FISH-05. Các khoảng là mục tiêu theo độ rộng, không giới hạn số ca. Thêm kiểm tra theo AC. [Trục P0–P3](PERFORMANCE_BUDGET.md) độc lập, dùng `--perf` làm sàn, `--route` để chỉ tuyến. Không suy mức P từ T.

**Trước khi chạy Full Test phải báo người dùng lý do cụ thể.** CLI in `fullReasons` trong plan và in lại lý do trước thực thi. Chỉ dùng trong bốn trường hợp sau.

- Kiến trúc cốt lõi thay đổi với rủi ro cao, khai báo `--task architecture`. Đánh giá hợp đồng, migration, nhịp tick, vòng đời và nguy cơ mất dữ liệu.
- Không khoanh được ảnh hưởng, dùng `--task unknown`. Đường dẫn chưa ánh xạ, dependency chưa phân tích, thay lockfile hoặc config build chưa rõ tác động cũng thuộc nhóm này.
- Chuẩn bị phát hành chính thức, dùng `--task release` hoặc `npm run test:release`.
- Người dùng yêu cầu Full Test, dùng `npm run test:t3`.

Các alias `test:t0` đến `test:t3` đặt mức sàn. T1 khai báo fix. Tên phase, số file, việc dùng chung code hoặc milestone không tự kích hoạt T3. Không hạ tier khi có lỗi. `npm test`, `test:e2e` và `test:desktop` giữ phạm vi thủ công cũ, không dùng làm mặc định.

## Phân tích tác động

- [CLI](../scripts/test-changes.mjs) dùng merge-base của HEAD và ref, hoặc HEAD nếu không có ref. Hợp nhất diff tới cây hiện tại, staged, unstaged và file chưa track không bị ignore, giữ hai phía rename. Test trên cây làm việc. Kiểm tra scope từ đề bài ngay cả khi cây sạch.
- [Đồ thị import](../scripts/test-impact.mjs) duyệt ngược các import tương đối TS/TSX trực tiếp và bắc cầu, kể cả barrel, fixture, vòng lặp và import động chuỗi cố định. [Bảng module](../scripts/test-strategy.mjs) bổ sung quan hệ qua DOM, WebGL, IndexedDB và hành trình. Tên scope gồm environment, decor, cooking, animals, farm, fishing, inventory, camera, movement, input, world, settings, audio, hands, scene, ui, loading, infra, save, clock, session, shell và architecture (rủi ro lõi cao). Lặp cờ hoặc phân cách bằng dấu phẩy để **cộng** vào diff.
- Lake, App, entry và config chung theo shell. FarmSession theo session. Save và loop có bảng riêng. Có thể cần hết Chromium khi luồng dùng chung ảnh hưởng rộng. Các hành trình [PA-04](evidence/06A/PA-04/README.md), [PB-01](evidence/06B/PB-01/README.md) và [PB-02](evidence/06B/PB-02/README.md) giữ mapping bàn tay, chọn đích và lưu sau thu. Phụ thuộc runtime, alias, nội dung import tính động và quy tắc nghiệp vụ cần review thủ công.
- [Chính sách V2](../scripts/test-policy.mjs) nhận cả dòng thêm và xóa. Loại cạnh chỉ có `import type` hoặc `export type`, giữ các import thực thi. Đăng ký `depth` riêng thay vì luôn coi là suite mới. Scope bổ sung gồm `gardenTool`, `rod`, `landscape`, `bagView`, `water` và `artwork`. Ảnh WebP, PNG, JPEG, AVIF hoặc KTX2 riêng trong src/render, src/assets và public giữ T2, graphics, surroundings, scene và sàn hồi quy. Thêm module sử dụng theo AC. Không hạ sàn khi kèm logic, shader hay config. Ví dụ khi chỉ thay cuốc, kiểm rig sáu slot, nhắm, luống, contact, tưới, thu, vườn đầy và sàn T2. Sửa rig dùng chung vẫn giữ camera, di chuyển và cần. Đừng khai thêm cả shell nếu không có tác động tương ứng.
- Với phụ thuộc gián tiếp, `exclude` chỉ lọc tên hành trình đã biết. Luôn đối chiếu trực tiếp với AC trước khi chạy. Spec sửa, helper liên quan, thay đổi timing hoặc lưu trữ không rõ, đóng phase và milestone giữ phạm vi bảo thủ. Nếu thiếu ca, cộng scope hoặc chạy riêng. Nếu không xác định được ảnh hưởng dùng `--task unknown`. Dùng `node scripts/test-history.mjs` để đối chiếu PB-02–04 bằng cây Git và log tương ứng. [Kiểm toán V2](evidence/testing/v2.md).
- [08D](evidence/08D/README.md) thêm hai suite audio cho âm, settings, môi trường, mái, input, di chuyển, clock, UI và shell. Kiểm PCM trong Chromium, giữ PB-06, tiếp xúc và hành trình bếp. Quay canvas và đầu ra master riêng ngoài đo, kiểm lại từng tệp. Chưa thay nghe thử thực tế.
- [08C](evidence/08C/README.md) nối environment với hai suite surroundings ở T2. Kiểm W05–08, W11, H04 từ snapshot tới shader, mái, lamp và giao diện. V2 Auto tắt ban ngày. Hai ca thao tác đèn scene và H04 dùng V6 giữ kỳ vọng bật ban đêm. Giữ helper chung và giao thức P2.
- [08B](evidence/08B/README.md) đăng ký `environment` cho clock môi trường, adapter, dịch vụ và UI. Hai suite weather đi cùng environment khi T2 chạm clock, session, shell, farm, đàn, câu, save hoặc world. [open](../tests/browser/support.ts) mặc định V2 khô 10:00, 08A dùng V5 rồi V6. Chọn `reality` và route API với fixture riêng cho ca mạng. ENV-07 chạy riêng ngoài CI bằng Đà Lạt mặc định, lọc tọa độ và tách khỏi phép đo.
- [PB-03](evidence/06B/PB-03/README.md) đăng ký `fixtures` trong world. Kiểm hành trình nhà và kính khi đổi proxy, đàn, bước đi, camera, input, tay, âm, UI, cảnh và phiên. Giữ cả hành trình cổng của animals và mua kính của depth.
- [PB-04](evidence/06B/PB-04/README.md) đăng ký `gardening` trong farm. T2 nối đường giữ qua luống với camera, di chuyển, input, world, tay, UI, scene, âm, phiên, shell, túi, save và clock. Giữ hồi quy lỗi ghi PB-02 và cửa kính PB-03.
- [PB-05A](evidence/06B/PB-05A/README.md) đăng ký `bonding` trong animals, kiểm các hành trình liên quan trong `animals` và `depth` trên T2 khi ảnh hưởng chăm đàn, giữ thu, âm, lưu, AI hoặc đồng hồ. Ca mới dùng fixture và context riêng.
- [PB-06](evidence/06B/PB-06/README.md) đăng ký surroundings trong world. Chọn cả unit và hành trình đi từ hiên qua bụi cây tới nhà kính ở T2 khi sửa cảnh, landscape, di chuyển, âm, shell, input, clock hoặc settings. Kiểm gợn khi câu qua hands và G02/G05 khi thay phao.
- [PB-05B](evidence/06B/PB-05B/README.md) đăng ký landingRig cùng fishingRig trong rod. Giữ G02 và G05, unit hands và fishing, FISH-05 và SAVE-01 khi đổi động tác câu. Chọn dock cho đối chứng khi thay riêng rig. G05 có phép đo nên vẫn chạy độc quyền.
- Đặt unit dưới `tests/unit/**/*.test.ts`, browser dưới `tests/browser/**/*.spec.ts`. Không import suite từ suite, đặt helper và fixture riêng. Suite mới/đổi được chọn trực tiếp. Suite chưa đăng ký đi kèm thay đổi module game đến khi có mapping. Khi thêm luồng, cập nhật cả module, consumer, smoke và [kiểm thử selector](../scripts/test-strategy.test.mjs). Chạy `npm run test:strategy` và kiểm `--list`. Suite bị xóa hoặc không thu thập được phải điều tra. Khi thêm project, kiểm cả inventory T3 và điều kiện riêng của project.

## Chạy, tái sử dụng và cách ly

07B đăng ký [migration](../tests/unit/migration.test.ts) cho save và các đường farm, fishing, inventory, session ở T2. Thay đổi validFarm giữ cả hành trình câu và inventory. Giữ fixture [v5](../tests/worldV5.ts) cố định, dùng worldVersion cho fixture hiện hành. [Hồ sơ](evidence/07B/README.md) tách đo khi đang chơi khỏi kiểm túi khi pause.

07A mở rộng hai suite fixtures của world. Đổi world, hands, scene, camera, input, movement, ui, audio, shell, session hoặc clock ở T2 cần cả unit và browser fixtures. Giữ ca PB-03. Tuyến cabin mở cửa từ hiên, bổ sung [góc lò](evidence/07A/README.md) khi thay chi phí trong phòng.

- [Runtime](../scripts/test-runtime.mjs) lưu PASS cục bộ tối đa 24 giờ trong `test-results/pass.json`. Khóa SHA-256 gồm mã nguồn, public, cấu hình, lockfile, môi trường, Node, máy, script, helper và nội dung suite. Với unit, [đồ thị](../scripts/test-impact.mjs) lấy bao đóng import của từng suite, giữ chung tài nguyên ngoài TS, công cụ và helper. Đọc động hoặc dependency không rõ trở về hash chung. Với browser, tra theo ID ca và khóa chứa build, dist, project, phiên bản, host, kết quả probe và giới hạn worker của project. Khóa Chromium còn xét đường dẫn và mốc sửa bản thực thi. Đổi phiên bản Edge không cấp hoặc làm mất receipt Chrome khi các đầu vào chung vẫn khớp. Luôn kiểm tĩnh và thu thập lại danh sách khi có browser. Không tính mã phiên, mã lệnh Codex và biến điều phối npm vào khóa. Build cần khớp đầu vào và hash dist. Chỉ dùng lại khi thư mục gốc còn tồn tại. Vô hiệu hóa kết quả trước khi thử lại. Chỉ ghi PASS mới nếu đầu vào và dist vẫn khớp lúc kết thúc. Lỗi ở một ca Playwright vẫn làm lệnh thất bại. Chỉ tái dùng các ca độc lập qua đúng một lần và có kết quả rõ. CI, T3 hoặc `--fresh` chạy mới. Dùng `--fresh` khi đổi driver, thiết bị, cài đặt ngoài lockfile, cần tái hiện lỗi, thu bằng chứng mới hay đo trước/sau. Không nhập log T3 cũ vào cache.
- Playwright tái dùng browser trong worker, mỗi ca một context và trang riêng. Các file độc lập có thể chạy song song, các ca trong file chạy tuần tự. D108 chia lô trước khi mở worker, tối đa 12 ca thường hoặc 4 ca độc quyền mỗi lô trên máy thật. Mỗi ca độc quyền vẫn chạy riêng với một worker. Dùng bản sao fixture đã xác thực. Dùng `test.info().outputPath()` cho artifact mới. Tách cwd theo lượt, project và nhóm trong `test-results/run-*`. Không bật biến ghi evidence cũ. Dùng dist và preview 4173 độc quyền, không sửa đầu vào trong lúc chạy. Nếu bị dừng cưỡng bức, kiểm PID và tiến trình con trước khi gỡ khóa `test-results/runner.lock` bị bỏ lại.
- Gắn `{ tag: '@performance' }` hoặc dùng `*.perf.spec.ts` cho phép đo. Chạy sau các ca chức năng, một worker. G05, chicken care và garden overview cũ cũng chạy riêng. Các script đo thủ công tests/*.mjs vẫn theo giao thức phase, không chạy đồng thời với suite. Không tự chạy script ghi đè bằng chứng.
- Mặc định tối đa 2 worker chức năng khi ≥8 luồng, ≥12 GiB RAM và ≥3 GiB trống, tải CPU <65% và GPU 3D <50%. Thiếu số đo thì chọn 1. Đây là ngưỡng bảo thủ dựa trên benchmark phía dưới và tình trạng thiếu RAM PB-03/04. Ghi đè bằng `--workers 1` hoặc `--workers 2`, ca đo luôn 1. Cấu hình thô giữ 1. Không tự retry hoặc nới timeout. [Reporter](../scripts/test-reporter.mjs) báo bắt đầu, ca đang chạy mỗi 15 giây, thời gian, ba ca chậm nhất và cases.json theo nhóm. Báo thời gian mỗi bước sau mỗi 30 giây. Giữ timeout từng ca của Playwright. Giới hạn ngoài cho mỗi bước công cụ là 5 phút, cho mỗi nhóm browser là 2 phút khởi động cộng 7 phút mỗi ca. Discovery thiếu ca, skip, lỗi hoặc kết quả không khớp chặn PASS.

## Benchmark ngày 16/12/2026

Windows, Core i5-1135G7, 8 luồng, 15,70 GiB, Chromium 160.0.8195.19. [T3 PB-02](evidence/06B/PB-02/t3.txt) tại `0fc56e1`, Lake-DzMYcON5, 240 unit trong 5,37 giây và 81 ca Playwright trong 21,3 phút. Lâu nhất là live farm 4× khoảng 114 giây, gate/nap 90 giây và chăm gà 60–66 giây. Giữ nhịp mô phỏng, cửa sổ đo và kiểm tra bất biến.

Cùng build và bộ lọc Chromium ở bảng lịch sử dưới đây, thứ tự 1–2–2–1 worker. Cả bốn lượt qua 4/4. Lần lượt 31,0 / 24,8 / 23,1 / 31,5 giây. Trung bình 31,25 → 23,95 giây, giảm 23,4% trên mẫu này. Đây là số đo nhóm chức năng, không suy ra tốc độ T3 hoặc FPS game. Xem [hồ sơ thực thi](PROGRESS.md) để phân biệt kiểm mới và cache.

## Lịch sử tại edaffcb, đã được D71 cập nhật

Tại edaffcb, Vitest chạy 172 ca trong 14 tệp, 4,00 s. Playwright có 56 ca Chromium trong 10 spec, Chrome và Edge mỗi bên 8 ca theo bộ lọc 1366x768 hoặc desktop movement. Vite preview phục vụ dist ở cổng 4173. Lựa chọn bằng tay dễ bỏ sót phụ thuộc, QA cũ yêu cầu lặp cả chuỗi trước và sau.

Thử trên Windows, 8 luồng logic, RAM khoảng 16 GB, Intel Iris Xe, Chromium headless 160.0.8195.19, Lake-DsCKoUVp. Cùng build và bộ lọc `--project=chromium -g "spawn waits|1366x768 .*renders WebGL2|PA-03 desktop movement tap|desktop .*PA-02"`, thư mục riêng mỗi lượt.

| Thứ tự | Workers | Kết quả | Thời gian Playwright |
|---|---:|---:|---:|
| 1 | 1 | 4/4 | 45,2 s |
| 2 | 2 | 4/4 | 23,7 s |
| 3 | 2 | 4/4 | 23,4 s |
| 4 | 1 | 4/4 | 31,3 s |

Hai lượt mỗi cấu hình chưa tách cache nóng, tải GPU hay độ ổn định dài hạn.
