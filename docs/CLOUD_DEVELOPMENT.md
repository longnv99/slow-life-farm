# Phát triển Slow Life trên Cloud

Cloud là nơi làm việc mặc định. Chọn nơi kiểm chứng theo câu hỏi cần trả lời. Quy trình này áp dụng cho mọi phase theo [D71, D75, D80, D85 và D91](DECISIONS.md). Quyền triển khai từng bước nằm trong nhiệm vụ và quyết định mới nhất.

| Nơi làm việc | Việc thực hiện | Bằng chứng |
|---|---|---|
| Cloud Development | Code, gameplay, Three.js/R3F, model, animation, texture, shader, typecheck, lint, build, unit, E2E chọn lọc, regression theo tác động, ảnh, clip, review hình và bàn giao | Log runner, trạng thái game, ảnh production, chi phí tài nguyên trên cấu hình đã ghi |
| Local / Physical Device Acceptance | Iris Xe và máy đích, Chrome/Edge, Android và iOS thật. Đo FPS, frame time CPU/GPU, input latency, nhiệt, áp lực RAM/VRAM, stress và soak. Playtest, duyệt mỹ thuật và hiệu năng cuối | Đối chứng cùng máy, build và điều kiện theo [Budget](PERFORMANCE_BUDGET.md), kết quả từng nền tảng và người duyệt theo [QA](QUALITY_ASSURANCE.md) |

## Nhận phiên

1. Dùng checkout sẵn có, không tạo worktree trừ khi được yêu cầu. Đọc [AGENTS](../AGENTS.md), [bàn giao](../PROJECT_HANDOVER.md), [tiến độ](PROGRESS.md), [quyết định](DECISIONS.md), [issue](KNOWN_ISSUES.md), [roadmap](ROADMAP.md) và file bước được giao. Chốt phase, dependency, AC/ID, phạm vi, checkpoint, base tích lũy và điểm dừng. Mốc trước đây hoặc quyền push của phiên cũ không cấp quyền cho phiên mới.
2. Kiểm tra đúng kho `longnv99/slow-life-farm` và nhánh nguồn. Ví dụ dưới dùng `main`, thay bằng nhánh được giao. Nhánh làm việc Cloud có thể là `work`.

```sh
cd /workspace/slow-life-farm
git status --short --branch
git branch -avv
git rev-parse HEAD
git diff --stat
git diff --cached --stat
git ls-remote --exit-code origin refs/heads/main
```

So SHA trả về với HEAD. Nếu lệch, kiểm tra nhánh, commit riêng, thay đổi chưa commit và mốc chủ đích. Khi cần, dùng `git fetch --no-tags origin main` rồi `git log --oneline --left-right HEAD...FETCH_HEAD` với đúng nhánh. Không tự reset, đổi nhánh, pull hoặc ghi đè công việc. Chưa đọc được remote thì ghi chưa xác minh đầu nhánh. Giữ riêng SHA nguồn, HEAD và base của nhiệm vụ.

3. Đối chiếu trạng thái Cloud, phiên bản nguồn và bản Publish mới nhất nếu có. Thực hiện hướng dẫn khởi động của môi trường trong từng shell. Với cấu hình `slow-life-farm` hiện tại, kiểm tra nhanh tại thư mục gốc. Nếu thư mục liên kết bên dưới chưa tồn tại, đối chiếu start skill đang áp dụng trước khi chạy Playwright.

```sh
export npm_config_cache=/workspace/.cache/slow-life/npm
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers
node -v
npm -v
npm ls --depth=0 --offline
node_modules/.bin/playwright --version
chromium --version
ffmpeg -version | head -1
find "$PLAYWRIGHT_BROWSERS_PATH" -type l -ls
```

Dùng `engines` trong [package.json](../package.json) và lockfile hiện hành. Giữ node_modules, cache npm và công cụ hợp lệ. Chỉ làm mới qua install script khi dependency thiếu, sai hoặc lockfile chưa được áp dụng. Kiểm tra lại liên kết khi đổi Playwright hoặc image. Cloud dùng liên kết riêng cho Chromium, headless shell và FFmpeg hệ thống. Không cài browser vào thư mục liên kết, không đặt đường dẫn Cloud trong cấu hình Playwright chung. Máy local dùng cài đặt riêng. Phiên bản Playwright và Chromium thực chạy cần ghi riêng.

4. Chọn mã `--session` duy nhất theo [chiến lược](TEST_STRATEGY.md). Xem plan trước sửa và trước nghiệm thu. Không tự build, chạy smoke, regression hoặc benchmark chỉ vì mở phiên. Nếu chỉ đọc trạng thái và không đổi gì, dừng sau kiểm tra liên quan. Không coi cache dependency hoặc snapshot Cloud là PASS kiểm thử.

## Khi cần chạy game

- Dùng `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` để phát triển. Xem bản production bằng `npm run build` khi cần cập nhật dist rồi `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. Kiểm tra HTTP, cảnh và HUD. Các tiến trình không được đảm bảo tồn tại qua các task.
- Dừng preview của mình trước khi chạy runner. Playwright tự mở 4173 và không dùng chung preview. Giữ một tiến trình kiểm thử trên dist/GPU. Sau cài mới, nếu thiếu cache Vite, tạo trước khi runner lấy hash để tránh đổi mtime của node_modules giữa lượt. Chỉ làm khi dependency đã hợp lệ. Nếu Cloud từng gặp lỗi khóa preview do PID zombie, dùng hàm ở cuối trang cho các lệnh chạy browser.
- Khi cần xác minh WebGL2 sau đổi môi trường, dùng ca production dưới đây. Thay mã mẫu cho từng nhiệm vụ. `--fresh` ở đây nhằm kiểm tra trực tiếp browser, không phải mặc định cho các phiên.

```sh
mkdir -p node_modules/.vite-temp node_modules/.vite/lock
npm run test:targeted -- --session cloud01 --workers 1 --suite tests/browser/scene.spec.ts --name "1366x768 renders WebGL2" --fresh --plan
npm run test:targeted -- --session cloud01 --workers 1 --suite tests/browser/scene.spec.ts --name "1366x768 renders WebGL2" --fresh --list
npm run test:targeted -- --session cloud01 --workers 1 --suite tests/browser/scene.spec.ts --name "1366x768 renders WebGL2" --fresh
npm run test:report -- --session cloud01
```

Đối chiếu `Selected: 1`, exit của runner, `chromium-functional/cases.json` trong lượt mới, ảnh và dòng phiên bản/renderer do [scene.spec.ts](../tests/browser/scene.spec.ts) in ra. Ca này kiểm context WebGL2, chương trình shader, HUD và bố cục. Không suy kết quả từ số ca discovery. Chụp và quay riêng theo [quy tắc hình ảnh](VISUAL_QUALITY.md). Có thể dùng helper của môi trường `node /workspace/.cache/slow-life/smoke.cjs 4173` khi có preview riêng và thư mục `test-results/`. Kiểm tra ảnh và giải mã clip bằng ffprobe. Helper không thay runner.

Khi cần thời tiết thật, kiểm tra quyền mạng **đang áp dụng** cho `api.open-meteo.com`, yêu cầu forecast Đà Lạt của [meteo.ts](../src/core/meteo.ts) và trạng thái trong game. Phân biệt dữ liệu mới, cache, fixture, mô phỏng và lỗi proxy. HTTP 403 qua proxy chưa chứng minh dịch vụ hỏng. Ghi UNVERIFIED cho đường trực tuyến nếu bị chặn. npm dùng `registry.npmjs.org`. Không mở rộng quyền mạng chỉ để xử lý lỗi test.

## Chọn nơi chạy kiểm thử

Xác định Cloud từ phiên làm việc và trạng thái máy. Xác định renderer riêng từ context của game trong đúng browser đang kiểm, qua `WEBGL_debug_renderer_info` nếu có. `SwiftShader`, `llvmpipe` hay `softpipe` là render phần mềm, kể cả trên laptop. `ANGLE`, `Vulkan`, cờ GPU hay WebGL2 hoạt động chưa xác nhận GPU vật lý. Nếu thiếu thông tin, ghi renderer chưa xác minh. Khi chưa chứng minh được máy đại diện, dùng cột Cloud dưới đây.

| Plan | Cloud hoặc renderer phần mềm | Máy đại diện |
|---|---|---|
| P0 | Thực thi mức T đã chọn theo [TEST_STRATEGY](TEST_STRATEGY.md), gồm các ca chức năng có assertion thời gian. | Kiểm lại phần cần thiết bị thật theo AC. |
| P1, P2, P3 | Giữ mức P yêu cầu trong hồ sơ. Tách chức năng như dưới đây. Không chạy benchmark phần cứng P2/P3. P1 tự động có thể nâng lên P2, nên chuyển cả lệnh đo đó sang máy đại diện. | Lấy baseline đúng base, chạy đủ plan cùng cờ, tuyến và điều kiện theo Budget. Báo trước khi cần T3/P3. |

### Khi runner gộp chức năng và đo

CLI hiện chọn theo diff, không tự phát hiện SwiftShader. `--perf` chỉ nâng sàn. Kiểm tra cả plan delta trước khi thực thi. Trên Cloud không chạy lệnh gộp có benchmark như `test:changed`, `test:final` hoặc `test:delta` khi máy không đại diện.

1. Lưu plan đủ cờ, base, T/P, lý do, tuyến và AC/ID. Dùng `test:changed -- --list` cùng cờ khi có browser để kiểm danh sách. Không dùng số ca trước lọc làm kết quả chạy.
2. Thực hiện đủ phần chức năng của plan. Dùng `npm run test:dev -- --session <mã> --workers 1` cho static, typecheck, lint khi cần, `npm run test:strategy` theo mức T, `test:targeted` với các `--suite` unit/browser và `--name` khi chọn từng smoke. Build production nếu plan yêu cầu mà chưa có build khớp. Đối chiếu `unit`, `browser`, `smoke`, `exclude`, project và ID thực thi với discovery. Giữ sàn T2, gồm SAVE-01, FISH-05 và farm clock. Giữ cả ca hỗn hợp có assertion, chạy độc quyền theo runner. Không biến lọc chẩn đoán thành PASS toàn suite.
3. Ghi kết quả từng phần và phần chưa chạy, kể cả project thiếu. Các lượt C không tạo snapshot D. Bàn giao lệnh D đầy đủ cho máy phù hợp, gồm các ca còn thiếu. Không tuyên bố hoàn tất D hay tự giảm T/P. Không chạy full mỗi phiên. Giữ điều kiện T3, A–E, một mã phiên cho nhiệm vụ, worker nhất quán, cache PASS đúng khóa và delta hợp lệ. Không chuyển log Cloud thành cache máy thật.

### Chi phí kỹ thuật

So cùng build hoặc hai bản có đối chứng. Giữ fixture, góc, preset, viewport, DPR, browser và renderer khớp. Ghi tam giác, byte geometry, draw calls gồm pass phụ, số và dung lượng texture sau giải mã/mip, shader, render target, transfer, heap và số tài nguyên còn giữ khi quay về cùng trạng thái. Ghi phương pháp, phần ước tính và bộ đếm thiếu. Không suy VRAM từ heap JS, không suy rò rỉ từ hai mẫu. FPS và frame time SwiftShader chỉ giúp điều tra tại chỗ. Không dùng chúng để kết luận regression GPU, chỉnh ngân sách hay hạ preset mặc định.

## Điều tra lỗi

- Giữ lần trượt đầu, exit, log, tên ca, build, renderer, worker, ảnh/trace và trạng thái mong đợi so với thực tế. Phân biệt lỗi trước collection, trước preview, trong assertion và sau khi runner kiểm hash. Exit khác 0 vẫn là lượt thất bại, kể cả khi Playwright xanh.
- Với timeout, đối chiếu mốc tải chunk, IndexedDB, khung đầu, HUD, input, tick, trạng thái lưu và lỗi console/mạng. So cùng thao tác, fixture và build trên GPU thật nếu cần. Chỉ quy cho tốc độ render khi có dấu vết chờ frame, trạng thái đúng và đối chứng phù hợp. Nếu thiếu bằng chứng, giữ lỗi mở, ghi nguyên nhân chưa rõ. Sai trạng thái, mất dữ liệu hay kẹt luồng phải điều tra riêng. Không tăng timeout, nới assertion, skip, tự retry hoặc ghi đè FAIL. Sau khi có chẩn đoán mới, chạy riêng ca liên quan và ghi cả hai kết quả.
- Khi `Inputs or dist changed`, kiểm thay đổi thật, tiến trình khác và mtime node_modules, kể cả lúc Vite tạo cache lần đầu. Ổn định đầu vào rồi lập lại plan. Không sửa khóa PASS.
- Nếu Vite báo trùng preview, kiểm tra đúng root, lệnh và PID trong `node_modules/.vite/lock/`, `ps -p <PID> -o pid,ppid,state,args`, tiến trình con và `ss -ltn 'sport = :4173'`. Chỉ chuyển đúng file khóa của lượt mình vào thư mục log khi PID đã mất hoặc zombie (Z), không còn server hay tiến trình con và cổng trống. Không dùng `--bypass-lock`. Phân biệt khóa này với `test-results/runner.lock`.

### Khi Linux Cloud để lại zombie sau preview

Nếu PID 1 không thu hồi tiến trình con đã kết thúc, Vite có thể nhận nhầm PID cũ là server còn chạy ở nhóm kế tiếp. Trong shell Cloud Linux có Python 3, có thể khai báo hàm sau rồi đặt `slow_life_cloud_run` trước lệnh npm chạy browser, đặc biệt khi có nhiều nhóm. Hàm thu hồi tiến trình mồ côi trong cây lệnh và chuyển tiếp mã thoát của lệnh chính. Không áp dụng cho máy local có quản lý tiến trình bình thường.

```sh
slow_life_cloud_run() {
  python3 -c '
import ctypes, os, subprocess, sys
libc = ctypes.CDLL(None, use_errno=True)
if libc.prctl(36, 1, 0, 0, 0) != 0:  # Linux PR_SET_CHILD_SUBREAPER
    raise OSError(ctypes.get_errno(), "prctl")
child = subprocess.Popen(sys.argv[1:])
while True:
    pid, status = os.wait()
    if pid == child.pid:
        code = child.returncode = os.waitstatus_to_exitcode(status)
        sys.exit(code if code >= 0 else 128 - code)
' "$@"
}
```

## Bàn giao

Ghi **base → HEAD và diff · build · AC/ID · máy/browser/renderer · lệnh, T/P, thời gian · số mới/dùng lại, FAIL, chưa chạy · bằng chứng · issue, người phụ trách và mốc kiểm lại**. Tách kết quả sau đây.

- **Development Acceptance** theo D85 có thể hoàn tất cho phần độc lập được giao khi đã kiểm đủ phần khả thi, xử lý lỗi chặn, có quyết định ghi rõ người duyệt, rủi ro, phạm vi, điểm dừng và mốc xét lại. Giữ lỗi xác nhận là FAIL. Chỉ hoãn phần phụ thuộc thiết bị chưa tiếp cận được, ghi UNVERIFIED từng máy tới Phase 11 hoặc trước release.
- **Release Acceptance** đối chiếu AC gốc trên bản ứng viên và thiết bị cam kết. Không tự cấp PASS, đóng gate cha hoặc mở phase tiếp theo từ smoke, ảnh, emulation hay quyết định phát triển.

Xem [lượt kiểm chứng Cloud đầu tiên](PROGRESS.md) và [ảnh production 1366×768](evidence/cloud/webgl2-1366x768.webp). Đây là mốc môi trường, không phải baseline hiệu năng hay phê duyệt mỹ thuật.
