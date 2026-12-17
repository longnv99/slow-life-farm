# 08D · Spatial Audio & Soundscape

17/12/2026 · **PARTIAL** · [D84](../../DECISIONS.md) · Phiên `env08d-1217`. Đã kiểm [handover 08C](../08C/README.md) và nhánh main sạch `b532ea169ee3e82cd4c2d68834b535644c485f68`. Giữ base tích lũy 08 `a67ba2e`. Chưa chạy nghiệm thu tích hợp 08. Các issue và gate cũ giữ nguyên.

## Nghe và đối chiếu

[FarmAudio](../../../src/audio/farm.ts) → [mixer](../../../src/audio/mixer.ts) → loa. Khi quay, probe nối song song đầu ra cuối vào MediaStreamAudioDestinationNode, ghép với canvas.captureStream(24) qua MediaRecorder VP8/Opus. Không dùng micro, nhạc ghép, chuẩn hóa hay thay đổi mức âm sau thu. Hình canvas chỉ có 3D, không có HUD DOM. [Mixer trên màn hình chạm giả lập](mixer.png). Mặc định Tổng 80%, Môi trường 75%, Hiệu ứng 70%.

Các clip từ localhost, Chromium headless 160.0.8195.19, một worker, 1366×768, DPR 1, fixture [expanded](../../../tests/fullFarm.ts) hợp lệ. Mẫu môi trường khóa bằng URL, không dùng API hay tọa độ người thật. Dùng phím Shift để mở âm sau khi tải, sau đó WASD, chuột và phím hành động. Mỗi cảnh dùng context mới, tách khỏi P2.

| Cảnh | Nghe và quan sát | Giây | Đỉnh dBFS | Nguồn đỉnh |
|---|---|---:|---:|---:|
| [V5 · Nhà](cabin.webm) | Hiên mưa, chốt cửa, bước vào phòng, [nhóm lửa](cabin.png) và pha trà | 19,68 | −19,05 | 20 |
| [V5 · Kính](glass.webm) | Qua đường đá, vào dưới [mái kính](glass.png), ra đường và trở lại | 36,84 | −17,18 | 11 |
| [V1 · Sớm](lake.webm) | Từ hiên đến bến, ném, [chờ phao](lake.png), cắn và kéo | 33,36 | −18,35 | 18 |
| [V6 · Đêm](night.webm) | Cùng đường xuống [bến](night.png), dừng bên nước | 28,68 | −18,27 | 14 |

Kiểm giải mã lại tệp đã lưu bằng Chromium, đọc hình qua video và âm bằng OfflineAudioContext 48 kHz. [Kết quả từng giây](audio.json) ghi RMS kênh trái, phải, hiệu L−R và đỉnh mẫu bằng dBFS, số frame có mẫu tuyệt đối ≥1. Số nguồn đỉnh gồm các oscillator và nguồn buffer đã lên lịch còn chờ kết thúc, tính cả bảy nền lặp. Không coi là số giọng cùng nghe thấy hay mức tải CPU. Không có kết luận về độ dễ chịu khi chơi lâu từ phép đo này.

## AC và ID

- UX-05, W13. [Hai ca Chromium](../../../tests/browser/audio.spec.ts) kiểm tín hiệu sau master bằng AnalyserNode. Chưa nối đầu ra trước gesture, mưa phát sau phím, tắt tiếng qua di chuyển, bật lại bằng Esc, nghe bước khi ambient bằng 0, nghe mưa khi SFX bằng 0. Pause và mô phỏng document.hidden đưa context về suspended đến khi tiếp tục. Một đường ra sau lặp. Chạm giả lập 844×390, giữ mute qua reload, master 0 rồi chạm để tăng. [Unit](../../../tests/unit/audio.test.ts) kiểm settings v1 cũ, revision và đầu vào lỗi.
- ENV-06, W05–08. [Trường âm](../../../src/audio/soundscape.ts) đọc Atmosphere cùng đèn 08C. Unit kiểm giữa và cuối chuyển 14 s, ngày sang đêm, mưa làm thưa tiếng sinh vật, mái trên cùng, khu chuồng đã mở, cửa và lò. Gió, mưa, lọc mái và pan bám đích với hằng số làm mượt 0,12–0,18 s. V5 kiểm vào và ra kính hai lần, từ hiên mở cửa vào phòng và nhóm lửa. Giữ nghĩa vụ W05 ở 09.2, W07 ở 09.8 và phần đèn 08C.
- W01–04. Giữ mốc bước và bảy buffer theo vật liệu, bùn, nước và cây. Unit kiểm hướng và suy giảm hồ/ao. [PB-06](../../../tests/browser/surroundings.spec.ts) kiểm các mốc qua phím và stick. [PB-02](../../../tests/unit/contact.test.ts) và [H01](../../../tests/unit/fixtures.test.ts) kiểm đúng thứ tự và bổ sung vị trí tiếp xúc. Hành động gắn với mốc trình diễn, không ghi vào world.
- Chưa duyệt bằng tai trên loa và tai nghe thật, không có phiên chơi dài, Android/iOS thật, stress hoặc soak. Không xác nhận từng loài, vật liệu và góc nghe bằng clip. Giữ [giới hạn](../../KNOWN_ISSUES.md) và toàn bộ nghĩa vụ trước. ENV-06 và UX-05 chưa PASS toàn phần.

## Hiệu năng

Cùng mã `iris08d`, ANGLE D3D11 Intel Iris Xe, Chromium như trên, preset mặc định. [Tuyến cabin](../../../tests/performance/route.ts) V2, nhìn cửa từ hiên, chờ 3 s và mở cửa. Ba lượt độc lập × 60 s mỗi bản, không quay. Số dưới đây là ba FPS trung bình, trung vị p95/p99, đỉnh mỗi lượt và tổng số khung vượt ngưỡng.

| Bản | FPS | p95 / p99 ms | Đỉnh ms | >50 / >100 ms | Draw đỉnh |
|---|---|---|---|---|---|
| [Trước](cabin-before.json) | 59,55 / 59,85 / 57,15 | 16,8 / 16,8 | 266,6 / 50,1 / 950 | 12 / 6 | 111 |
| [Sau](cabin-after.json) | 59,89 / 59,84 / 59,82 | 16,7 / 16,8 | 33,4 / 50 / 50,1 | 1 / 0 | 111 |

FPS trung vị từng khung 59,88 cả hai bản. Không có cờ sau sửa. Tải nền, nhiệt và nguồn điện chưa kiểm soát. Không quy chênh lệch khựng cho âm thanh, không suy rộng sang mưa dưới kính, bến, 16 con hoặc đo trên máy đích. Không dùng clip làm phép đo FPS.

## Lệnh và nhật ký

Chạy trong PowerShell với `npm.cmd` để giữ nguyên cờ sau `--`. Wrapper `npm` đã bỏ cờ ở hai plan đầu, lỗi trước khi chạy. Dùng cùng mã phiên trong mọi lệnh runner.

```powershell
$session = 'env08d-1217'
$perf = @('--session',$session,'--perf','P2','--route','cabin','--conditions','iris08d')
$step = @('--task','sub-phase','--scope','audio,settings,environment')
npm.cmd run test:plan -- @perf @step
npm.cmd run test:plan -- @perf --baseline
npm.cmd run test:changed -- @perf --baseline
npm.cmd run test:dev -- --session $session
npm.cmd run test:targeted -- --session $session --suite tests/unit/audio.test.ts --name "08D"
npm.cmd run test:targeted -- --session $session --suite tests/unit/contact.test.ts --name "PB-02 cues drain"
npm.cmd run test:targeted -- --session $session --suite tests/unit/fixtures.test.ts --name "PB-03 H01"
npm.cmd run test:targeted -- --session $session --suite tests/browser/audio.spec.ts --name "08D"
$step = @('--task','sub-phase','--scope','audio,settings,environment,fishing,cooking,animals')
npm.cmd run test:plan -- @perf @step
npm.cmd run test:changed -- @perf @step
npm.cmd run test:plan -- --mode delta --session $session
npm.cmd run test:delta -- --session $session --reason "Hồ sơ 08D"
npm.cmd run test:report -- --session $session
```

- A. Dự báo ban đầu 1.401 s cho 76 ca lịch sử tuần tự. Baseline T0/P2 `run-I33H1N`, 221,23 s, dùng lại build `run-e296Ay`. Không lấy hồi quy rộng làm đối chứng.
- B/C. Dev `run-KhPXqs` qua trong 38,69 s. Lệnh gộp ba suite với một tên bị từ chối, tách riêng. `run-NzX6oe` 4/4, `run-p3eHtC` 1/1. Lọc chuỗi nguyên văn `PB-03 H01|07A H0` không chọn được ca, `run-jYUy3v` exit 1. Sửa filter H01, `run-DgDzFL` qua 5/5. Chromium `run-fqOyIK` 2/2 trên Lake-DjYaX2s6. Sau chỉnh tiếng sóng, giọng chim, guồng và xử lý lỗi lưu, `run-PpZycV` qua 2/2 trên Lake-ofz9jW1o. Vite cảnh báo chunk lớn hơn 500 kB.
- Quay riêng bằng Playwright với `test-results/env08d-1217/movie.config.ts` trên localhost 4173. Lượt đầu 4 hành trình chạy hết nhưng tách nhầm dấu phẩy của MIME, 4 tệp 7 byte không dùng được. Sửa probe tạm, kiểm magic bytes và kích thước rồi quay lại trên build cuối. Lake-ofz9jW1o 4/4, 2,5 phút. Đỉnh −27,82 đến −26,13 dBFS, hiệu L−R ở bến khoảng −63 dBFS. Chỉnh gain chung ×3 và mở hai lớp nước quanh hướng bờ, cân lại pan mái. Kiểm lại 2/2 ca mixer `run-PFzEV5` trên Lake-Dx7u5AwA, thu lại cả bốn clip vì đổi mức chung. 4/4 trong 2,2 phút. Giải mã lại bằng quality.cjs, stereo cả bốn, không có mẫu cắt đỉnh. Các lượt độc lập có sai khác thao tác, thời gian chờ cắn và noise. Không quy toàn bộ chênh lệch cho gain.
- D. Sau khi rà phụ thuộc, bổ sung fishing, cooking và animals để giữ cả migration và inventory. 24 file unit, 21 spec, không loại ca. Dự báo PB-05A 1.458 s cho 79 ca tuần tự, chưa bao gồm hết lựa chọn. `run-YglJDd` D1 dừng sau 3,49 s, 44/45 selector. Ánh xạ dư mixer cho landscape thuần hình. Bỏ cạnh dư, giữ nguyên kỳ vọng landscape. Kiểm `node --test --test-name-pattern="tool leaf|08D audio" scripts/test-strategy.test.mjs` qua 2/2.
- D2 `run-3JivPY` dừng sau 20,87 s. 45 selector, typecheck và lint qua, 348/350 unit. Test double PA-03 thiếu document và API mixer. Bổ sung trạng thái ẩn, gain và promise của resume, kiểm không nối khi ẩn và giữ đủ điều kiện cũ. `test:targeted` với `--suite tests/unit/controls.test.ts --name "prepares silent audio"` qua 2/2 trong `run-drkQSb`. D1/D2 chưa có snapshot hoặc lượt Chromium/P2 sau sửa. Lập lại plan toàn diff mỗi lần, cùng base và cờ, thêm `--reason` như [log runner](runner.json).
- D3 `run-b0FhCo` exit 0 sau 2.125,90 s. T2 Extended, 45/45 selector, typecheck, lint, 350/350 unit. Dùng lại build `run-PFzEV5`. Chromium 96 chức năng trong 1.497,5 s và 9 độc quyền trong 397,4 s, một worker, 105 chạy mới, không dùng kết quả chẩn đoán. H11 desktop và touch qua, không đóng E08C-02. Có SAVE-01–05, migration, FISH-01–05, G05 chuột/chạm, FarmClock, bếp và đàn. Không chạy T3/P3.
- E. Report đến hết D gồm 13 lượt, 2.500,562 s. Ba lượt lỗi đã nêu, 710 lượt unit qua, 111 lượt browser kể cả kiểm cục bộ, 6 mẫu P2 và 2 bước build dùng lại. Không cộng plan, list, lệnh lỗi trước runner, kiểm selector riêng, quay và giải mã clip. Delta chỉ kiểm hồ sơ, không gia hạn PASS.
