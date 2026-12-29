# Quy trình kiểm chứng · Development Kit 1.1

Áp dụng cho từng phiên được giao. [ACCEPTANCE](ACCEPTANCE.md) phân bổ mã, phase con định nghĩa kết quả riêng, domain giữ luật. Không chạy cả roadmap. Một lượt sửa tài liệu chỉ kiểm toán, baseline và kiểm chứng tài liệu. Không tự triển khai để sửa một phát hiện.

## Hai cấp quyết định cho toàn dự án

Áp dụng [D85](DECISIONS.md) cho mọi phase hiện tại và tương lai. Đọc “phải đạt” trong dependency là điều kiện mặc định. Chỉ quyết định Development Acceptance ghi rõ bước, rủi ro và người duyệt mới cho phép thực hiện phần độc lập khi gate trước còn PARTIAL. Giữ nguyên yêu cầu đóng gate cha, Beta, ứng viên và phát hành.

| Quyết định | Cách xét | Kết quả cần ghi |
|---|---|---|
| Development Acceptance | Đối chiếu AC và ID chịu tác động, kết quả trên máy có sẵn, lỗi còn mở, phần thực sự cần máy khác. Làm đủ phần có thể kiểm, kể cả playtest và duyệt khi được yêu cầu. | Cho tiếp tục, tiếp tục có điều kiện hoặc chặn phần liên quan. Nêu phạm vi, người duyệt, điểm dừng và mốc xét lại. Không suy quyền cho cả chuỗi. |
| Release Acceptance | Kiểm ứng viên theo AC gốc, QA-01–05, PF-05, [gate 11](../phases/11-qa.md) và [REL](../phases/12-release.md). Cần bằng chứng thực tế trên nền tảng cam kết. | Báo đủ hoặc còn thiếu theo build và thiết bị. Không chuyển UNVERIFIED thành PASS, không dùng DONE WITH LIMITATIONS để đóng phase. D85 không phải ngoại lệ REL-03. |

Chỉ hoãn phép xác minh phụ thuộc thiết bị chưa tiếp cận được tới 11 hoặc trước release. Không cần mua thiết bị hay thuê dịch vụ. Ghi trong [issue](KNOWN_ISSUES.md) hoặc hồ sơ AC hiện có theo mẫu **AC/ID · build · máy và phần thiếu · bằng chứng hiện có · rủi ro · người phụ trách · hạn và điều kiện kiểm lại**. Khi thay input, renderer, audio, lưu trữ hoặc build, xét lại đúng các hàng bị ảnh hưởng. Không hoãn cả AC nếu chỉ thiếu một môi trường. Giữ riêng các khoản chưa có người chơi hoặc chưa duyệt.

Thiếu điện thoại không tự chặn phát triển độc lập. Lỗi xác nhận vẫn là FAIL đúng phạm vi. Xử lý hoặc chặn bước phụ thuộc khi mất dữ liệu, sai thưởng, mất điều khiển, kẹt luồng, crash, regression tái hiện, lỗi tiếp cận nghiêm trọng hoặc vi phạm trần bắt buộc. Giữ các lỗi khác mở với phương án sửa và kiểm lại. Không bù bằng giảm yêu cầu.

### Chọn môi trường theo rủi ro

Áp dụng [D108](TEST_STRATEGY.md) trước mỗi lượt. Đối chiếu ba tập riêng gồm ID bắt buộc, ID đã chạy trên máy hiện tại và ID cần máy thật. Một ID hoàn thành trong mẫu Cloud vẫn có thể cần kiểm thời gian thực trên máy đích. Không cộng chồng hai tập.

Ghi project, kênh, phiên bản và renderer theo từng ID. Chrome hoặc Edge độc lập có thể đạt yêu cầu phần cứng của chính kênh đó. P1–P3 cần xác minh riêng Chromium và đối chiếu renderer canvas. Không dùng GPU của project khác, cờ thủ công hoặc kết quả mô phỏng để xác nhận. Khi thiếu kênh hay renderer bị ẩn, giữ phần máy thật UNVERIFIED. Một lượt bù chỉ cập nhật hồ sơ của các ID thực sự được kiểm. Giữ FAIL trước đó trong hồ sơ nguồn.

| Trạng thái | Bằng chứng và cách xử lý |
|---|---|
| PASS | Đã thực thi, đủ assertion và báo cáo đúng phạm vi, giữ hồ sơ gốc. |
| CACHED_PASS | PASS cục bộ đúng khóa và thời hạn, trỏ tới lượt nguồn. Không gia hạn, không chuyển máy. |
| FAIL | Lỗi ca hoặc hạ tầng được ghi nhận. Giữ lần đầu và kết quả từng lần sau. Không đổi nhãn cũ khi tìm được nguyên nhân. |
| BLOCKED_ENVIRONMENT | Chỉ ca chưa thực thi cùng điều kiện bị chặn, có lỗi mẫu lặp lại và đối chứng cùng máy phù hợp. Ghi dấu vết, chuyển kiểm trên môi trường đáp ứng. |
| DEFERRED_HARDWARE | Cần cấu hình phần cứng đại diện hoặc quy trình đo thực tế. Ghi tuyến, máy, người phụ trách và lệnh. |
| UNVERIFIED | Chưa có đủ chứng cứ, gồm ca chưa hoàn thành hoặc chỉ quan sát. Ghi lý do và điều kiện kiểm lại. |

Các trạng thái thiếu không đạt AC. Mọi lỗi dữ liệu, thưởng kép, mất điều khiển, crash hay kẹt luồng chặn phần phụ thuộc ngay cả khi đang đợi máy. Thí nghiệm tắt hình học, bỏ render, giả lập thời gian hay phần cứng không chứng minh nghiệm thu thiết bị hoặc thay thế lượt chuẩn. Hồ sơ D107 giữ nguyên 98 FAIL. Không lấy bảng mô phỏng hoặc trạng thái thành công của tác vụ tĩnh để đổi chúng.

| Môi trường | Phần cần ưu tiên | Giới hạn |
|---|---|---|
| [Cloud Development](CLOUD_DEVELOPMENT.md) | Phát triển, regression theo tác động, ảnh/clip, kiểm hình và tài nguyên. Ghi browser và renderer thật của lượt chạy. | SwiftShader không chứng nhận GPU đích, input latency, nhiệt hay áp lực bộ nhớ thiết bị. Giữ playtest và duyệt cuối trên máy thật. |
| Iris Xe thực · Chrome/Edge | Production có cửa sổ, chuột/phím, input lần đầu và lặp, loa/tai nghe khi có, focus, chữ 200%, tương phản, Assist, Giảm rung. Ghi GPU, Hz, DPR, nguồn và tải. | Phân biệt người chơi, Chromium headless và render phần mềm. |
| Playwright Chromium | Dùng lại hành trình phù hợp, chọn viewport ngang/dọc, touch, đa chạm, giữ/kéo/hủy, xoay, mất focus, safe area mô phỏng và vùng bấm ≥44×44 CSS px. | Chỉ chứng nhận trong giả lập. Không suy độ trễ vật lý hoặc GPU mobile. |
| Playwright WebKit | Khi có sẵn và tương thích, chọn ca khởi động, lưu/reload, viewport hoặc audio có rủi ro khác engine. | Không phải Safari iOS thật. Không chạy ca phụ thuộc CDP hoặc cờ Chromium trên WebKit. Ghi thiếu khi không chạy được. |
| Giới hạn CPU/mạng trên Chromium | Chỉ dùng khi cần chẩn đoán tải, giải mã, timeout hoặc offline. | Không thay phép đo chuẩn, nhiệt, GPU hoặc RAM thiết bị. |
| Chrome Android và Safari iOS thật | Khi có điều kiện, tập trung ở 11 hoặc trước release. Gộp trồng, chăm, câu, bán, lưu và mở lại với đa chạm, trình đọc màn hình, loa/rung, quyền, bàn phím ảo, nền/khôi phục, nhiệt và áp lực bộ nhớ. | Ghi riêng từng nền tảng. Thiếu máy giữ UNVERIFIED. Không thay stress, soak, playtest, kiểm hiệu năng và toàn bộ hành trình bắt buộc bằng một lượt ngắn. |

<a id="mobile-landscape"></a>

## Điện thoại từ 11.7C

Theo [D159](DECISIONS.md#d159), chuẩn này áp dụng cho mọi phase sau, kể cả khi đối chiếu checklist cũ. Không yêu cầu tối ưu hay nghiệm thu gameplay, HUD, menu và camera ở tư thế dọc trên điện thoại. Giữ nguyên các kết quả lịch sử.

| Thiết bị | Phạm vi kiểm theo tác động |
|---|---|
| Điện thoại ngang 667×375 và 844×390 | Gameplay, menu, Mobile V3.3, camera, thao tác nhiều ngón, vùng an toàn và khả năng tiếp cận. |
| Điện thoại dọc 390×844, màn nhỏ 320×568 | Mở dọc và xoay ngang → dọc → ngang nhiều lần. Kiểm hướng dẫn, ngôn ngữ, giảm chuyển động, chặn input và dừng mô phỏng. Kiểm lại thao tác khi quay ngang. |
| Tablet cảm ứng cạnh ngắn từ 600 CSS px, desktop kể cả cửa sổ hẹp | Giữ cả hai hướng. Không hiện lớp chờ khi thu hẹp cửa sổ trên màn hình lớn. |

Khi thay đổi luồng xoay, thử đang giữ cần đi hoặc lấy lực câu, ngồi ghế, radio đang phát và đã dừng, mở menu con, Pause chủ động. So camera, nguồn âm, trạng thái câu, focus, tiến trình và canvas trước/sau. Không tự phát lệnh, không chạy bù thời gian. Ghi rõ máy thật và giả lập khi bàn giao [bằng chứng](evidence/11.7c/README.md).

## Gate chung

Theo [D91](DECISIONS.md), mọi bước áp dụng [quy tắc chọn bằng chứng](VISUAL_QUALITY.md) ngay từ A đến E. Tách việc thử các trạng thái khỏi số file cần lưu. Ưu tiên 2–3 góc trực tiếp, 4–8 ảnh, WebP và tái dùng baseline. Giữ PNG, clip, ma trận bắt buộc theo AC. Kiểm `review.html`, nguồn và chi phí, bảo đảm evidence nằm ngoài dist. Quy tắc này không giảm kiểm thử chức năng hoặc hiệu năng.

| Nhóm | Thử và điều kiện đạt | Bằng chứng |
|---|---|---|
| Chức năng | Thử luồng chính, guard sai, mốc trước/đúng/sau, cancel, double tap, lỗi và phục hồi. Đối chiếu trạng thái và thông báo. | Test seed, clock giả và hành trình dist qua input. |
| Hình | So cùng camera, giờ, thời tiết, fixture và preset. Không clip, placeholder hay mất thông tin. Duyệt UX-04/07 ở 09.9. | [V1–V6](VISUAL_QUALITY.md) theo phạm vi, ảnh gốc trước/sau, phí render, người duyệt. |
| Tương tác | Mỗi ID bị tác động thử chuột/phím và touch, đúng đích, sát ngưỡng, khuất, rời, giữ, đổi tool, ngắt, lỗi ghi. Không trừ hai lần, không tự làm lại. | ID [ma trận](INTERACTION_MATRIX.md), log lệnh/kết quả, phản hồi nhìn/nghe và rung nếu có. |
| Hoạt ảnh | Chạm đúng đích, chuyển pose liên tục, không trượt rõ, âm/chuyển động cùng nhịp, bỏ qua clip không đổi dữ liệu. | [ANIMATION](ANIMATION.md), video nếu có thể, nếu thiếu ghi lý do và chuỗi frame có thời gian. |
| Hiệu năng | Trước/sau ngay từ 06A. Đạt giới hạn của phase, ghi cả frame bất thường, không giảm đúng đắn gameplay. | [Giao thức đo](PERFORMANCE_BUDGET.md), file số liệu và trace khi có spike. |
| Tiếp cận | Thao tác menu không chuột, focus trở lại, giảm chuyển động, mute, Assist, dấu hiệu ngoài màu, chữ phóng to và vùng chạm. | Đo tương phản, kích thước và ghi playtest theo [UI](UI_DESIGN_SYSTEM.md). |
| Hồi quy | Không bỏ test, không nới timeout/đổi kỳ vọng để qua. Test cũ trượt phải tái hiện, phân biệt công cụ với lỗi sản phẩm, giữ log đầu và chạy lại. | Lệnh, exit, số qua/trượt/bỏ qua và build của từng lượt. |
| Nền tảng | Chrome/Edge desktop, Chromium tự động, Chrome Android và Safari iOS thật. 1920×1080, 1366×768, 1024×768, 844×390, 667×375, 390×844 (lớp chờ trên điện thoại), 768×1024 (tablet). Thử xoay, safe area, đa chạm, mất focus và context. | Máy, OS, browser, độ phân giải và input thật. Ghi riêng emulation. |
| Save | Thử v1–5 và schema đích, bản tương lai, hỏng, đầy, thiếu quyền, ghi chậm/lỗi, hai thẻ có/không Web Locks. Reload trước và sau xác nhận, giữ pending, revision, previous, beforeReplace và settings. | Fixture không chứa dữ liệu riêng, so snapshot và tổng theo ID trước/sau. |

## Lệnh và phạm vi

- Theo [D80 và các bước A–E](TEST_STRATEGY.md), chỉ chạy hồi quy rộng ở D sau khi kiểm cục bộ. Với thay đổi trải nghiệm, trước D thử production build, lần dùng đầu trong trang mới, lặp lại, ngắt và chuyển trạng thái, hình xuyên vật thể, animation, input và nhịp khung liên quan. Thiếu điều kiện ghi UNVERIFIED. Ghi ảnh/clip đại diện khi AC cần, đối chiếu build và hành vi trước khi giữ bằng chứng cũ. Quay tách khỏi FPS. Không ghi đè hồ sơ lịch sử.
- Trước lượt rộng báo bước, số dự kiến mới/tái dùng theo đơn vị ca hoặc file, thời gian và lý do. `--list` cho dự báo sau discovery, cache vẫn được kiểm lúc chạy. Nếu lặp, ghi số thực tế lượt trước, delta, khóa mất hiệu lực và lý do cần kiểm rộng. Sau D chỉ đổi hồ sơ dùng delta T0 khi khớp. Bàn giao kèm `test:report`, cộng riêng chẩn đoán ngoài runner. Không suy nghiệm thu từ `diagnostic`, `static`, snapshot hay exit 0.

- [D75](DECISIONS.md) bổ sung D71. Trước khi chạy báo T và P độc lập, phạm vi, lý do, ước lượng nếu có. T2 Fast tập trung hành vi cục bộ, Standard cho bước vừa, Extended cho liên thông. Không áp trần số ca. P0 bỏ benchmark nếu không ảnh hưởng chi phí runtime. P1–P3 theo [giao thức đo](PERFORMANCE_BUDGET.md). Báo rõ lý do trước T3 hoặc P3. Ghi thời gian thực, build, ca chạy mới, tái dùng, nguồn đo và phần chưa kiểm.
- Dùng lại bằng chứng khi cùng nội dung, đầu vào, thiết bị, nhiệm vụ và AC. Lượt E2E chỉ thay đúng một lượt đo khi khớp tuyến, fixture, thời lượng, môi trường, chỉ số và cách ly. Không lấy clip, profiler hoặc mẫu ngắn thay phép đo chuẩn. Giữ đủ ảnh, clip, trace, playtest và phê duyệt. Kết quả chức năng không đóng lỗi hiệu năng.

- Ghi `git status --short --branch`, `git rev-parse --short HEAD`, Node/npm, task, scope, base, AC và ID liên quan. Áp dụng [TEST_STRATEGY](TEST_STRATEGY.md) trước mỗi lần bàn giao. Baseline tập trung vào rủi ro đã biết, phép đo trước/sau và lỗi cần tái hiện. Khi debug chạy lại ca đang sửa, giữ log đầu.
- Tại D xem `npm run test:plan`, đối chiếu AC, ID và luồng phụ thuộc rồi chạy `npm run test:changed` cùng cờ. T0 kiểm tĩnh, T1 tập trung, T2 có kiểm bộ chọn, typecheck, lint, unit liên quan, build, Chromium, save, câu và farm clock. Bước con và đóng phase dùng T2 theo ảnh hưởng. Khi đóng phase/milestone phải có `--base` từ trước bước đầu, bao gồm các bước con. Bổ sung scope hoặc chạy ca riêng nếu AC còn thiếu.
- Báo lý do trước T3. Chỉ chạy khi kiến trúc lõi rủi ro cao, chưa xác định đủ ảnh hưởng, chuẩn bị phát hành chính thức hoặc người dùng yêu cầu. T3 chạy mới mọi project đã cấu hình. Chrome/Edge chỉ lọc 1366×768 hoặc desktop movement. Không suy rộng thành toàn bộ Chromium trên hai browser này.
- Dùng PASS theo [điều kiện cache](TEST_STRATEGY.md), ghi đường dẫn lượt gốc, chạy mới khi cần phép đo. Dùng `@performance` cho ca đo, tách một worker và dành riêng GPU. Xem thời gian từng ca trong cases.json, ghi lại lỗi timeout và log đầu. Không rút ngắn cửa sổ đo, chờ hủy hay chờ kiểm trạng thái bất biến. Tránh sleep để đợi UI khi có thể quan sát trạng thái.
- Ghi tier, diff, lệnh, spec, số worker, ca trượt, bỏ qua, chạy lại và phần chưa chạy. Plan/list chỉ kiểm lựa chọn. Nếu một lệnh lỗi, các bước sau chưa chạy là UNVERIFIED. Không tự bỏ qua project, hạ mức hoặc thay timeout. Không đóng gate bằng kết quả chạy một phần.
- Chạy từ thư mục làm việc riêng bên dưới test-results và trỏ `--config=../../playwright.config.ts` khi cần giữ ảnh tạm. Chọn output mới mỗi lần. Không bật FISH_EVIDENCE, INVENTORY_EVIDENCE, DEPTH_EVIDENCE hoặc chạy tests/capture.mjs lên thư mục lịch sử. Không cài thêm công cụ khi chưa được phép. Các bài mới dùng profile độc lập, không dùng save người chơi.
- Fixture phải qua validator. Có thể chuẩn bị trạng thái bằng domain trước khi mở trang, ghi rõ thao tác nào được dựng. Xác nhận cùng luồng qua UI thật, camera WebGL và IndexedDB. Test FPS giả lập không thay đo latency thiết bị. Test audio phát node không thay nghe thử. Các phép đo không có thiết bị ghi UNVERIFIED.
- Playtest thủ công các phase trải nghiệm, ghi nhiệm vụ, lạc hướng, bấm nhầm, mỏi tay, chóng mặt, độ rõ và mức thư giãn. 11.5 cần ít nhất 3 phiên 20 phút gồm người chơi thực hiện, đủ desktop và mobile, một lượt không hướng dẫn, một lượt Assist, một lượt đầy tải. Ghi lỗi, biện pháp, thử lại. Thiếu người chơi còn UNVERIFIED.

## Hồ sơ và điều kiện dừng

Mỗi AC ghi ngày, mã, phase, commit/build hoặc hash diff, fixture, thiết bị, các bước, expected/actual, lệnh và exit, link ảnh/log/video, trạng thái D108, giới hạn và người duyệt khi cần. PASS đòi đủ bằng chứng trong phạm vi. FAIL khi kết quả sai. UNVERIFIED khi thiếu phép thử. DEFERRED chỉ theo dependency đã định, không chuyển thành PASS. Ghi mức độ và nơi tái kiểm trong KNOWN_ISSUES. Mất dữ liệu, nhân thưởng, kẹt luồng chính, crash hoặc mất quyền kiểm soát là blocker.

Một phiên có thể đạt phần được giao trước khi phase cha đóng. Đủ AC bắt buộc và hồi quy mới DONE. Thiếu bằng chứng hoặc còn lỗi thì PARTIAL, không thể tiếp tục thì BLOCKED. Có thể hoãn xác minh theo D85. Thiết bị thật vẫn bắt buộc tại gate trải nghiệm quy định trong phase và QA-02, không hồi tố thay kết quả 00–06. Ngoại lệ release cần quyết định rõ theo REL-03, không đổi trạng thái AC cũ. Cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST và [handover](../PROJECT_HANDOVER.md), báo cáo rồi dừng.
