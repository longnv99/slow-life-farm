# Agent Instructions · Development Kit 1.1

Đầu phiên đọc [PROGRESS](docs/PROGRESS.md), file phase hoặc bước được giao và [PROJECT_HANDOVER](PROJECT_HANDOVER.md). Xác nhận dependency theo [ROADMAP](docs/ROADMAP.md). Gate cha của 09–11 chỉ tổng hợp, mỗi file con là một phiên độc lập. Nếu được giao kiểm toán/tài liệu, chỉ làm phần đó, không sửa mã nguồn game.
Bạn là coding agent triển khai Slow Life. Đọc PROGRESS và phase được giao trước; chỉ đọc tài liệu/module liên quan. Không chạy phase khác khi chưa được giao. Không tự mở rộng scope hoặc chi phí. Nếu repo có code, khảo sát và bảo toàn thay đổi của người dùng, không reset/overwrite tùy tiện.

## Đầu phiên Cloud

- Theo [quy trình Cloud](docs/CLOUD_DEVELOPMENT.md). Kiểm tra kho, nhánh được giao, HEAD so với remote, Git status, diff, base tích lũy, checkpoint và issue mở. Dùng lại checkout, dependency và công cụ hợp lệ. Kích hoạt cache Playwright của môi trường trong từng shell. Không tự cài lại, chạy full hay lặp regression chỉ vì mở phiên.
- Áp dụng [D108 · Cloud và Local](docs/TEST_STRATEGY.md) mặc định cho mọi phiên và phase. Chọn T/P theo diff và AC, sau đó đọc `machine`, `allocation`, `reuse` và thời gian dự kiến. Giữ cờ từ plan tới chạy. Không chạy hàng loạt E2E thủ công để bù danh sách trên Cloud. Runner tự nhận diện renderer, chạy mẫu trước, giữ nhóm độc lập và bàn giao nhiệm vụ còn thiếu. Không dùng FPS phần mềm làm số đo GPU hoặc ép cờ phần cứng khi chưa xác minh.
- Xét từng project trong `machine.browsers` và `allocation.projects`. Một GPU đạt trên Chrome hoặc Edge chỉ đủ cho chính project đó. P1–P3 cần Chromium đã xác minh riêng. Khi bù một phần, giữ tệp nguồn, xem `remaining.json` và tiếp tục đúng hàng đợi bằng mã phiên riêng.
- Giữ sáu trạng thái [QA](docs/QUALITY_ASSURANCE.md), FAIL gốc và các blocker. Không retry tự động. Sau lỗi chỉ sửa hoặc thử giả thuyết mới có `--reason`, tối đa hai lần với cùng đầu vào trong 24 giờ. Sau gián đoạn kiểm log, khóa và checkpoint trước `--resume`. Dùng `--diagnostic` cho thí nghiệm, `--review` cho ảnh và clip targeted. Không dùng những lượt này nghiệm thu.
- Tại E bàn giao `test-results/hardware-<mã>.json` nếu có mục cần máy thật, lệnh Windows `npm run test:hardware -- --queue test-results/hardware-<mã>.json --workers 1`, phần bắt buộc kiểm tay và mốc xét lại. Chỉ gộp hàng đợi còn khớp. Exit 1 hoặc 2 chưa hoàn thành phạm vi. Chặn ngay phần có nguy cơ mất dữ liệu hoặc sai thưởng. Không tự chuyển FAIL thành lỗi môi trường.

## Quyền triển khai và nghiệm thu

- Đọc [D85–D87](docs/DECISIONS.md) và [hai cấp QA](docs/QUALITY_ASSURANCE.md). Đối chiếu quyết định mới nhất với PROGRESS và nhiệm vụ hiện tại. Giữ các gate PARTIAL và điểm dừng của từng bước cho tới khi có quyết định mới.
- Mọi phase hiện tại và tương lai ghi riêng Development Acceptance (phạm vi được phép đi tiếp, rủi ro, điểm dừng) và Release Acceptance (bằng chứng theo AC, build và máy). Thiếu Android/iOS thật có thể hoãn phần phụ thuộc thiết bị tới 11 hoặc trước release. Giữ UNVERIFIED, không tự chặn việc độc lập, không tự cấp quyền hoặc đóng gate. Giữ FAIL, chặn phần bị lỗi nghiêm trọng, không đổi ngưỡng. Không cần mua máy hay thuê cloud.
- Ưu tiên Chromium trên Cloud và Iris Xe thật khi đối chứng phần cứng, touch/viewport theo tác động, WebKit tương thích khi có sẵn. Không suy PASS máy thật từ giả lập hay throttling. Giữ cùng số worker khi plan, discovery và chạy, ưu tiên `--workers 1` nếu phù hợp. Không nhân browser × preset, không đo lại tuyến ngoài tác động trừ khi AC hoặc điều kiện nghiệm thu yêu cầu.
- Giữ [Semi-realistic Cozy Đà Lạt](docs/ART_DIRECTION.md), Three.js/R3F, local-first, không backend. Theo [manifest](docs/ASSET_MANIFEST.md), [renderer](docs/RENDERING.md) và [ngân sách](docs/PERFORMANCE_BUDGET.md), thử mẫu trước khi nhân rộng. 09.0A đặt nền ba mức, 09.3A có điều kiện, Auto hoàn chỉnh ở 11.4.

Khi được giao triển khai, thực thi code thật, không chỉ viết kế hoạch. Chọn giải pháp đơn giản đáp ứng yêu cầu. Tách gameplay khỏi renderer/input; không duplicate desktop/mobile. Không thêm dependency nếu không có lý do. Dùng config cho balance. Không claim đã test khi chưa chạy. Không bỏ test hoặc hạ AC để pass.

## Kiểm thử bắt buộc cho mọi phiên

Áp dụng [D80](docs/DECISIONS.md) cùng D71 và D75. Các bước A–E chỉ quy định thời điểm chạy. Dùng một `--session <mã-riêng>` xuyên suốt nhiệm vụ theo [hướng dẫn CLI](docs/TEST_STRATEGY.md).

- **A · Lập kế hoạch.** Ghi base, AC, ID, rủi ro và xem plan. Chỉ lấy baseline cần đối chứng trước sửa.
- **B · Triển khai.** Gom chỉnh sửa liên quan. Dùng `npm run test:dev` khi cần kiểm nhanh.
- **C · Kiểm cục bộ.** Dùng `npm run test:targeted -- --session <mã> --suite <đường-dẫn> --name "<tên>"`. Nếu đổi trải nghiệm, kiểm bản production, thao tác đầu và lặp lại, chuyển trạng thái, hình, animation, input và khựng liên quan. Sửa xong kiểm đúng ca lỗi và phần bị tác động. Không dùng kết quả chẩn đoán để đóng gate.
- **D · Nghiệm thu.** Khi đã kiểm cục bộ, xử lý lỗi trong phạm vi và không còn dự kiến sửa code, chạy plan rồi `test:changed` (tương đương `test:final`) trên toàn diff. Hướng tới một lượt diện rộng thành công. Sau sửa tiếp dùng `test:plan -- --mode delta --session <mã>` rồi `test:delta -- --session <mã>`. Checkpoint D đang mở giữ nghĩa vụ còn thiếu. Khi không có snapshot hoặc checkpoint hợp lệ thì lập lại plan toàn nhiệm vụ. Giữ base tích lũy.
- **E · Bàn giao.** Chỉ đổi tài liệu sau D dùng delta T0/P0 khi đầu vào khớp. Xem `npm run test:report -- --session <mã>`, bổ sung lượt thủ công, nguồn evidence và phần còn thiếu. Không gia hạn PASS.

Trước lượt rộng báo bước, T/P, số dự kiến mới/dùng lại (ghi chưa rõ nếu chưa discovery), lý do và thời gian. Nếu lặp, nêu số đã chạy, delta, phần mất hiệu lực, vì sao kiểm hẹp chưa đủ và phần còn thu hẹp được. Ghi `--reason` khi cần. Tối đa hai vòng tối ưu mềm cho cùng lỗi nhẹ theo Budget. Mục tiêu giảm 30–50% thời gian ở task nhiều vòng sửa chỉ để đối chiếu, giữ mọi gate.

- Áp dụng **D108** cùng D71/D75/D80/D85 cho mọi nhiệm vụ hiện tại và tương lai, không cần chủ dự án nhắc lại. Trước chạy, báo ngắn mức chức năng T0/T1/T2 Fast, Standard, Extended/T3, mức hiệu năng P0–P3, phạm vi, lý do và ước lượng nếu có. Đọc `functional`, `performance`, `reuse`, `estimateFromPB05A` trong plan. Đối chiếu ca được chọn với AC, ID, diff và điều kiện đo. Báo lý do cụ thể khi lên T3 hoặc P3, tiếp tục theo quyền đã có.
- Xác định tuyến trước khi sửa game. Kiểm tra baseline và điều kiện theo [Budget](docs/PERFORMANCE_BUDGET.md), dùng `--baseline --perf P1 --route garden --conditions <mã>` trên HEAD sạch nếu cần lấy mốc, thay bằng P2 cho rủi ro lớn. Khi chạy sau sửa bỏ `--baseline`, giữ cùng điều kiện. P0 bỏ đo, P1 một lượt 30 s, P2 ba lượt 60 s mỗi bản trên tuyến liên quan. P3 chỉ nghiệm thu toàn diện 11, release, kiến trúc render lớn hoặc chủ dự án yêu cầu. Thiếu thiết bị, stress hoặc soak vẫn PARTIAL.
- Thời gian là mục tiêu, không cắt test hay hạ AC. Ghi thời gian thực, số đo và ước lượng riêng, nguồn PASS và lý do đo lại. Bảo toàn ảnh/clip bắt buộc, chỉ tạo mới nếu cần. Ưu tiên blocker gameplay và regression tái hiện, chuyển phần profiling chưa cấp thiết kèm số liệu và điều kiện kiểm lại sang Phase 11. Không tự đóng issue.

- Mọi nhiệm vụ và phase hiện tại, tương lai đều theo [TEST_STRATEGY](docs/TEST_STRATEGY.md), [QA](docs/QUALITY_ASSURANCE.md) và D71. Trước sửa ghi HEAD, Git status, base, AC, task và scope. Xem `npm run test:plan`. Baseline dùng PASS còn hợp lệ, chỉ đo hoặc tái hiện phần cần đối chiếu.
- Tại D lập plan lại trên toàn diff rồi chạy `npm run test:changed` cùng cờ. T0 cho tài liệu, `-- --task fix` cho sửa nhỏ, `-- --task sub-phase --scope <module>` cho bước con. Với nhiều commit thêm `--base <ref>`. Khi đóng phase hoặc milestone bắt buộc `-- --task phase --base <commit trước bước đầu> --scope <modules>` (đổi phase thành milestone khi cần). Tính cả mọi bước con, đường dữ liệu trực tiếp và gián tiếp, đối chiếu AC và ID, bổ sung scope còn thiếu. File dùng chung và mốc đóng không tự buộc T3.
- Chỉ chạy Full Test khi kiến trúc lõi rủi ro cao (`--task architecture`), không xác định đủ ảnh hưởng (`--task unknown` hoặc đường dẫn chưa ánh xạ), chuẩn bị phát hành chính thức (`--task release`) hoặc chủ dự án yêu cầu (`npm run test:t3`). **Báo trước cho người dùng lý do cụ thể** nếu plan là T3. Không chạy full để lấy baseline thường lệ.
- Debug chỉ chạy ca lỗi và phần vừa bị tác động. Tái dùng PASS khớp đầu vào, dùng `--fresh` khi phép đo hoặc thay đổi môi trường đòi chạy mới. Ghi lần đầu, thử lại, phần tái dùng và chưa kiểm. Không hạ gate, tính plan/list là PASS hoặc tự retry để bỏ lỗi.
- Khi thêm test, đăng ký module và phụ thuộc, bổ sung kiểm thử selector, kiểm collection. Mỗi ca dùng context và dữ liệu riêng. Đánh dấu phép đo Playwright bằng `@performance` để chạy độc quyền. Không chạy đồng thời các CLI trên cùng dist/GPU.
- Sửa regression trong phạm vi, cập nhật PROGRESS/DECISIONS/KNOWN_ISSUES/ASSET_MANIFEST. Nếu thiếu công cụ, ghi lệnh, lỗi, phần chưa xác minh. Gate bắt buộc không đạt thì status BLOCKED hoặc PARTIAL, không đánh dấu DONE. Chỉ tạo commit local nếu được phép, không push/deploy khi chưa có quyền. Dừng sau báo cáo phase.

Báo cáo cuối: phase, status, file thay đổi, AC pass/fail/unverified, lệnh và kết quả thực, screenshot/metrics nếu có, blocker, quyết định mới, bước tiếp theo. Không lặp lại toàn bộ tài liệu. Khi yêu cầu xung đột, RULES/TECHNICAL làm rõ GDD; nếu thay đổi phạm vi hoặc chi phí, hỏi người dùng.

## Astra Reference Skill

- Khi được yêu cầu hoặc cần nghiên cứu visual, mỹ thuật, môi trường, asset, hoạt ảnh, shader/render, thiết kế lại UI/UX, tương tác lớn hay tối ưu hiệu năng, dùng `gpt-6-3-astra-cases`. Nếu Cloud không tự nhận, đọc [.agents/skills/gpt-6-3-astra-cases/SKILL.md](.agents/skills/gpt-6-3-astra-cases/SKILL.md) rồi dùng `scripts/search.mjs` của skill.
- Bỏ qua khi mở phiên, sửa lỗi thường lệ, tài liệu, Git/PR, dependency, kiểm thử, refactor nhỏ, logic không liên quan hoặc đặc tả đã đủ. Tìm 3–5 mục, không đọc cả dataset, chỉ đọc recipe khi cần và dùng lại kết quả cùng phạm vi. Không có ví dụ thì tiếp tục bình thường. Không tự cập nhật hoặc mở rộng phase.

## Pull request và lỗi HTTP 403 trên Cloud

- Trong phạm vi được giao, sau khi push hãy đối chiếu SHA local với HEAD nhánh remote. Tìm PR mở theo đúng repo, nhánh nguồn và nhánh đích. Nếu đã có PR, giữ trạng thái Draft hoặc Ready hiện tại và xác nhận PR nhận commit mới. Chỉ cập nhật mô tả khi được giao. Ưu tiên công cụ PR tích hợp nếu có. Chỉ tạo PR mới khi được phép và đã xác minh chưa có PR tương ứng.
- Khi gặp 403, ghi bước thất bại (push, tra cứu, tạo hay cập nhật PR), công cụ, phương thức và đường dẫn bỏ query, mã HTTP, thông báo đã lọc và các header nếu có `X-GitHub-Request-Id`, `X-Accepted-GitHub-Permissions`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`. Không ghi token, cookie, Authorization, URL chứa thông tin xác thực hoặc toàn bộ log thô.
- Phân biệt proxy chặn domain/phương thức, thiếu quyền Pull requests (write) và giới hạn API theo phản hồi thực tế. Thiếu bằng chứng thì ghi chưa rõ nguyên nhân. Không tự mở quyền mạng, thay thông tin xác thực, nới quyền hoặc thử lặp. Chỉ thử lại sau khi nguyên nhân được xử lý hoặc hết thời gian chờ do dịch vụ yêu cầu, kiểm tra PR trùng trước mỗi lần tạo.
- Nếu thao tác ghi thất bại hoặc kết quả chưa rõ, dùng truy vấn đọc được phép để kiểm tra lại HEAD và PR. Nếu đã push nhưng chưa thể tạo hoặc cập nhật PR, báo `PR_PENDING_EXTERNAL` kèm SHA, base/head, link PR hiện có hoặc link compare, tiêu đề và nội dung đề xuất. Nếu chưa xác minh push, ghi rõ tình trạng đó. Báo kết quả kiểm thử và nghiệm thu riêng. Không tự merge hoặc deploy.

## Farm-specific
Đọc docs/GAME_DESIGN.md và tài liệu domain của phase. Luật Farm Retreat ưu tiên khi khác reference/fishing. Không đồng nhất thời gian môi trường với tiến trình nông trại. Không thêm cơ chế phạt offline, chết vật nuôi, nợ, nhiệm vụ bắt buộc. Giữ API module Farm Retreat ổn định khi có thể. Không tạo asset giả làm bản cuối; kiểm tra license. Dự án khởi đầu greenfield. Không nhập mã hoặc save Fishing Retreat. Bảo toàn mã và khả năng đọc save Farm Retreat đã phát hành, có migration và fixture khi đổi schema. reference/fishing chỉ để đối chiếu.

## Duy trì bộ tài liệu

- **D91 · Bằng chứng hình ảnh cho mọi phase**. Trước khi chụp, đối chiếu AC và [quy tắc chọn ảnh](docs/VISUAL_QUALITY.md). Chỉ so Before/After ở nơi chịu tác động trực tiếp, ưu tiên 2–3 góc có toàn cảnh và cận cảnh, thường 4–8 ảnh. Tái dùng baseline tương đương và `review.html`. Không nhân góc × thời tiết × preset. Giữ đủ mọi minh chứng bắt buộc kể cả khi vượt khoảng này.
- Ưu tiên WebP cho review, giữ PNG gốc khi cần so pixel hoặc AC yêu cầu. Ảnh thử và clip chẩn đoán ở `test-results/`. Chỉ lưu minh chứng cần dùng trong `docs/evidence/<phase>/`, ngoài build production. Không commit ảnh trung gian, bản trùng hoặc video không cần thiết. Không sửa bằng chứng lịch sử. Cập nhật bảng chi phí trước/sau và hồ sơ dự án theo tác động.

- [ACCEPTANCE](docs/ACCEPTANCE.md) phân bổ gate, [QUALITY_ASSURANCE](docs/QUALITY_ASSURANCE.md) quy định minh chứng. Dùng mã AC của phase và ID [tương tác](docs/INTERACTION_MATRIX.md). Giữ hồi quy save, câu và farm clock ở T2/T3. Đánh giá các luồng dùng chung theo tác động thực tế. Không sửa bằng chứng lịch sử.
- Từ 06A so chi phí trước/sau cho P1–P3 theo [PERFORMANCE_BUDGET](docs/PERFORMANCE_BUDGET.md). Thay đổi trải nghiệm cần ảnh từ build, clip khi có thể, playtest và giới hạn chưa xác minh. Không gọi emulation là máy thật.
- Sau mỗi phase quan trọng, thay schema, thay gate hoặc đổi dependency, cập nhật PROJECT_HANDOVER.md cùng bốn hồ sơ sống. Ghi tách đã làm, đã thử, đang làm, kế hoạch, rủi ro và việc cần duyệt. Nếu chỉ thay tài liệu, kiểm link, mã AC, dependency và phạm vi diff. Chờ chủ dự án giao việc trước khi triển khai phase mới.
