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

## Draft PR và Telegram

[Auto Draft PR](../.github/workflows/auto-draft-pr.yml) chạy khi push lên nhánh có tiền tố `phase/`, `codex/`, `feature/`, `fix/`, `chore/`, `refactor/`, `docs/`, `perf/` hoặc `test/`. Nhánh nguồn phải chứa cả hai workflow mới. Nếu chỉ muốn lưu nhánh mà chưa mở PR, dùng tiền tố ngoài danh sách như `ci/`. Với nhánh cũ, có thể chạy từ `main` trong Actions, nhập tên nhánh nguồn thuộc danh sách và giữ chế độ kiểm tra cho lượt đầu.

Khi có diff với `main` và chưa có PR mở tương ứng, workflow tạo Draft PR. Nếu đã có PR mở, GitHub cập nhật commit và workflow giữ nguyên mô tả cùng trạng thái. Kiểm tra Summary và danh sách PR sau push trước khi tạo thủ công.

[Telegram](../.github/workflows/telegram.yml) nhận thông báo trực tiếp khi Auto Draft PR xác nhận tạo thành công. Sự kiện mở Draft của `github-actions[bot]` vào `main` được bỏ qua để tránh trùng. Chuyển từ Draft sang Ready for Review có tin riêng. Lượt chạy lại không gửi tin. Nếu gửi lỗi hoặc mất kết nối, kiểm tra PR và cuộc trò chuyện trước khi xử lý tiếp.

## Tra cứu Astra trên Cloud và Local

Khi cần nghiên cứu hình ảnh, hoạt ảnh, tương tác, UI hay hiệu năng, [skill Astra](../.agents/skills/gpt-6-3-astra-cases/SKILL.md) tìm trong bản rút gọn đã có trong repo. Bỏ qua công việc thường kỳ và phần đã có đặc tả đủ dùng. Từ gốc repo, thử offline với Node.

```sh
node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --query "Three.js mountain lake cabin" --limit 3
```

Trong phiên Cloud mới trên nhánh có skill, kiểm tra danh sách skill được phát hiện **trước khi** đọc tệp thủ công. Yêu cầu tìm mẫu cabin bằng Astra và xác nhận phiên chọn đúng skill. Nếu thiếu, dùng đường dẫn trong [AGENTS](../AGENTS.md) và lệnh trên. Kết quả `itsmeajaykv-456556` chỉ xác nhận tìm kiếm và dữ liệu cục bộ.

Chỉ khi có yêu cầu cập nhật, làm theo [hướng dẫn](../.agents/skills/gpt-6-3-astra-cases/README.md) và [quy trình duyệt SHA](../.agents/skills/gpt-6-3-astra-cases/SOURCE.md). Nếu nguồn bị chặn, dùng bản sẵn có hoặc `scripts/update.mjs --file /path/to/cases.jsonl --dry-run` từ thư mục skill, kiểm tra rồi bỏ `--dry-run`. Không mở quyền mạng.

Để tạm bỏ qua, yêu cầu phiên không dùng Astra. Để gỡ, xóa thư mục `.agents/skills/gpt-6-3-astra-cases/` cùng mục Astra trong AGENTS và trang này, rồi mở phiên mới. Game không phụ thuộc skill.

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

Đối chiếu `Selected: 1`, exit của runner, `results.json` và `chromium-*/cases.json` trong lượt mới, ảnh và dòng phiên bản/renderer do [scene.spec.ts](../tests/browser/scene.spec.ts) in ra. Ca này kiểm context WebGL2, chương trình shader, HUD và bố cục. Không suy kết quả từ số ca discovery. Chụp và quay riêng theo [quy tắc hình ảnh](VISUAL_QUALITY.md). Có thể dùng helper của môi trường `node /workspace/.cache/slow-life/smoke.cjs 4173` khi có preview riêng và thư mục `test-results/`. Kiểm tra ảnh và giải mã clip bằng ffprobe. Helper không thay runner.

Khi cần thời tiết thật, kiểm tra quyền mạng **đang áp dụng** cho `api.open-meteo.com`, yêu cầu forecast Đà Lạt của [meteo.ts](../src/core/meteo.ts) và trạng thái trong game. Phân biệt dữ liệu mới, cache, fixture, mô phỏng và lỗi proxy. HTTP 403 qua proxy chưa chứng minh dịch vụ hỏng. Ghi UNVERIFIED cho đường trực tuyến nếu bị chặn. npm dùng `registry.npmjs.org`. Không mở rộng quyền mạng chỉ để xử lý lỗi test.

## Chọn nơi chạy kiểm thử

Theo [D108 và cách đọc plan](TEST_STRATEGY.md), chạy A–E cùng CLI trên Cloud và Local. Dùng `test:plan` trước mỗi phạm vi mới và `test:changed` hoặc `test:final` cùng cờ tại D. Không tách thủ công hàng loạt E2E qua targeted. Không tự chạy lại cùng lỗi. Cờ hiệu năng chỉ nâng sàn.

| Phần | Cloud, SwiftShader, llvmpipe, softpipe hoặc chưa rõ | Local với GPU thật |
|---|---|---|
| T0 và kiểm công cụ | Không khởi động browser | Như Cloud |
| Unit, integration, dữ liệu | Theo diff và sàn, chặn ngay khi sai trạng thái hay có nguy cơ mất dữ liệu | Xác nhận phần liên quan và bản đích |
| Chromium | Smoke WebGL2, shader, fallback, kho/lưu và mẫu tải, di chuyển. Dừng đúng nhóm khi đủ đối chứng, giữ FAIL, chạy nhóm độc lập. | Đủ các ca còn thiếu, camera, chạm, hoạt ảnh, tương tác thời gian thực, loading và nhịp khung |
| Chrome và Edge | Thu ID theo cấu hình desktop. Giữ mục chưa xác minh khi thiếu kênh, chuyển phần cần GPU sang hàng đợi. | Từng kênh chạy khi probe riêng xác nhận GPU. P0 không cần cài Chromium nếu chỉ chọn hai kênh này. |
| P1–P3 | Ghi DEFERRED_HARDWARE, không đo hoặc tự nâng P1 trên máy này | Baseline và bản sau cùng máy, cùng điều kiện theo Budget. P3 còn kiểm thủ công |
| Ảnh và clip | Targeted với `--name` và `--review`, hoặc replay riêng theo phase | Playtest, máy thật và duyệt cuối |

Host và renderer là hai quan sát riêng. `machine.browsers` ghi WebGL2 cùng cờ khởi động Playwright và phiên bản browser. ANGLE, Vulkan, cờ GPU hay WebGL2 hoạt động chưa xác nhận GPU thật. Trước phép đo, kiểm lại chuỗi renderer của canvas game. Trên laptop render phần mềm, giữ nguyên giới hạn Cloud. Nếu probe không mở được browser, xem lỗi, sửa cài đặt hoặc môi trường và xác minh lại.

Kiểm riêng `machine.browsers.chromium`, `.chrome` và `.edge` theo tập được chọn. Trạng thái tổng hợp không cấp quyền chạy ca hoặc đo. Khi có cả GPU thật lẫn phần mềm, giữ giới hạn theo từng project. P1–P3 luôn kiểm Chromium. Hàng đợi chạy dở ghi tệp `remaining.json`, không ghi đè bản nhập. Dùng mã riêng và cùng lệnh với `--resume` nếu tiếp tục trong cùng điều kiện.

Dùng `test:report -- --session <mã>` xem checkpoint và `hardware.command`. Bàn giao tệp JSON cùng nguồn cho máy Windows. Ví dụ `npm run test:hardware -- --queue test-results/hardware-water01.json --workers 1`. Nhiều tệp tương thích dùng nhiều cờ `--queue`. [Hướng dẫn tiếp tục](TEST_STRATEGY.md) mô tả khóa nguồn, trường hợp không được gộp, exit 1/2 và xử lý sau khi bị ngắt. Không sao chép PASS hay khởi động lại toàn bộ phạm vi vì đổi máy. Đối chiếu lại các ID với AC và ghi phần cần playtest, điện thoại, stress và duyệt hình.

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
