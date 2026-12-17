# 09.0 · Visual Audit & Art Direction

**VA-00 · PARTIAL** · 17/12/2026 · [Xem sáu góc](review.html) · [Giữ, sửa, thay và ba mẫu](ASSETS.md) · [Hiệu năng](PERF.md) · [Clip tuyến](route.webm) · [Manifest ảnh](images.json)

**Đề nghị chủ dự án duyệt** bộ góc và hướng A tay–bình–luống, B cột–kính–van, C máng–Bơ. So với ảnh tham chiếu, ưu tiên tách lớp rừng và bờ hồ, chi tiết nơi tay chạm và bóng tì trên mặt đất. Giữ đường nhìn tới bến. Chỉ thử một mẫu mỗi nhóm khi có quyền. Chưa duyệt mẫu mới hoặc cấp quyền 09.0A.

## Góc chuẩn và vùng cần soi

Bấm mã V để xem log ma trận. Vùng ảnh ghi bằng pixel trên PNG 1366×768 từ góc trên trái. Vị trí đích và giới hạn theo [chuẩn](../../VISUAL_QUALITY.md). Góc chụp không nhằm che lỗi. Ẩn HUD bằng H vẫn giữ nút mắt và dấu chọn thế giới của game. Không sửa PNG.

| Mốc | X, Z thực · tick | Sai số vị trí | Ảnh desktop / giả lập | Nhận xét tại vùng ảnh |
|---|---|---:|---|---|
| [V1](V1-a.json) · 05:45 | 0, 0 · 100 | <0,01 cm | [Sương](V1-a-clean-before.png) · [HUD](V1-a-hud-before.png) · [844](V1-touch1-hud-before.png) | x300–1000 y190–350 mất lớp rừng trong sương. Trời quang lộ khoảng lặp. x990–1130 y310–760 đèn đặc, gỗ và kim loại ít tách. Auto đúng |
| [V2](V2-a.json) · 10:00 | 17,0925, −4,1075 · 750 | 1,06 cm | [Dâu](V2-a-clean-before.png) · [HUD](V2-a-hud-before.png) · [844](V2-touch1-hud-before.png) | x490–1220 y315–565 dâu 05 chín ẩm 60, 04 bên phải 10 sau làm tròn. Nhìn ra quả, đất lặp và bóng lá yếu. x930–1075 y525–675 ngón ôm cán gãy nét |
| [V3](V3-a.json) · 08:00 | 23,8058, 5,3000 · 1565 | 0,58 cm | [Máng](V3-a-clean-before.png) · [HUD](V3-a-hud-before.png) · [844](V3-touch1-hud-before.png) | x800–980 y315–440 mỏ Bơ khuất một phần, chân thiếu bóng sát nền. Ba gà trong trạng thái, hai con trong khung desktop. Bơ eat 1,067 s, dip 0,99845. Thóc 3 → 2 sau khi ăn |
| [V4](V4-a.json) · 18:05 | 0, −18,0200 · 653 | 2,00 cm | [Hồ](V4-a-clean-before.png) · [HUD](V4-a-hud-before.png) · [844](V4-touch1-hud-before.png) | x665–705 y365–400 phao nhỏ sát gợn và dây sáng, nhất là ở 844. x250–450 y390–540 vệt sáng gắt. Waiting 0,533 s, 20 m, pitch −0,102143 rad |
| [V5](V5-a.json) · 14:00 | 14,0008, 10,8208 · 846 | 2,09 cm | [Kính](V5-a-clean-before.png) · [HUD](V5-a-hud-before.png) · [844](V5-touch1-hud-before.png) | x310–960 y0–260 xà và rừng chồng nét. Khó tách giọt phía ngoài. x650–710 y345–455 thấy van tắt. 12 ô đã mở, ngoài khung một phần. Stick giả lập che một phần dâu trái |
| [V6](V6-a.json) · 21:00 | 0, 4,0192 · 195 | 1,92 cm | [Bếp](V6-a-clean-before.png) · [HUD](V6-a-hud-before.png) · [844](V6-touch1-hud-before.png) | x470–900 y330–470 mặt bếp chìm trong tối. x990–1365 cánh cửa che lò, [quay về lò vẫn gặp cửa](V6-a-hearth.png). Giữ nguyên ảnh. Đèn hiên On, fire true, nội thất mặc định |

## Tái lập và giới hạn

- Nhận main sạch, HEAD và base **toàn 09** `aca5bf1d1f7c155c00549ec69f2a6bf1fa459c87`. Node 22.14.0, npm 11.6.4. Audit [D87](../../DECISIONS.md) trên 08 PARTIAL. Chỉ hồ sơ và công cụ tái hiện ngoài dist. VA-00 đối chiếu PA-04, PB-01–06, F01/F06/F11–13, A01/A04/A06/A09, C01–05, H01/H04/H08, W05–08/W11 và UX-04/07 về hình. Không cấp lại AC hành vi.
- [Build](build.json) SHA-256 từng file và [fixture](farm.json) world v6. Tạo farm bằng API dự án, mua kính, trồng 7 ô, 3 gà, 3 phần thóc, 1×. Kiểm validFarm, stage, ghi vào IndexedDB riêng qua snapshot. Giữ nguồn hạt giống theo commit, trong đó thông 87/23, nature 901/161, luống 322 + index, thóc 345, AI 431 + 16227 × index. PRNG trình duyệt trong fixture seed 900.
- Query 08 gốc ngày 17/12/2026, fallback 06:00–18:00, hướng 290°, gió theo seed trừ V4/V5. [Replay](replay.mjs) dùng resolve của 08, thay đúng snapshot simulation khi tạo trong trang thử, trước lần đọc đầu. Ngày 15/06/2026 UTC+7, mode da-lat, seed 808, 05:30–18:15, hướng khí tượng 270° cho +X, tốc độ 1/1/1/2/3/1 m/s. Atmosphere khởi tạo thẳng đích, không có blend dở. Log state.sky là số đọc trực tiếp, sky.light và wet là giá trị đối chiếu tính từ cùng mẫu. Không dùng giờ này để tua farm.
- Production giữ nguyên byte. Chỉ trong context QA, đồng hồ đi tối đa 5 tick mỗi frame rồi đứng yên khi chụp, 60 tick/s mô phỏng. Đi bằng phím qua va chạm thật, hướng qua Input.look. Không đặt thẳng pose. Cả hai viewport dùng phím để đồng nhất đường đi. Giả lập coarse và HUD touch không kiểm thao tác ngón thật. Giảm rung bật. NoToneMapping, phơi sáng mặc định trùng mốc so, không có hậu kỳ riêng để tắt. V6 đặt On và lửa làm trạng thái đầu qua fixtures, mở cửa bằng E. V4 dùng phím 6, giữ E 71 tick. Bước lực rời rạc cho 20,111 m, đặt cast đúng 20 trong fixture trước nhả, giữ clearCast, chuyển pha và guideAim. Không suy độ chính xác điều khiển từ fixture.
- **PASS về tái lập**. 6 × 2 viewport × 2 lượt context mới. 12/12 cặp có cùng trạng thái, tick, view và projection, 24/24 cặp PNG bật hoặc ẩn HUD khớp SHA-256. Sai số 3D tối đa 0,02085 m, góc dưới 0,00001°, FOV dọc 70°, roll xấp xỉ 0, mắt Y=2,13 m. Log a/b và touch1/touch2 giữ riêng. [Manifest](images.json) ánh xạ tên chụp sang PNG lưu một lần khi byte trùng. Chỉ có before vì chưa thay art.
- **Khảo sát bổ sung**. So 10:00 quang (dùng lại V2) và 21:00 mưa tại từng góc, cùng tick theo góc. Đêm Bơ đi ngủ, mưa làm ẩm tăng đúng mô phỏng. [Tuyến video](route.webm) và [mốc](tour.json) từ hiên quang, lia bờ, qua ô LOD hai chiều, đi dưới mái khi chuyển mưa, cúi sát vách kính rồi sang đêm. Clip rút ngắn theo nhịp fixture, không dùng đo tốc độ hay âm. Chưa duyệt hết nhấp nháy, xuyên, chuyển LOD và tiếp xúc theo từng khung.

## Phạm vi nghiệm thu

**Development Acceptance** · Quyền D87 đã dùng cho kiểm toán. Đã có mốc, bảng nguồn và đề xuất. Chủ dự án chưa duyệt sáu góc, ba cụm và hướng tay, giữ UNVERIFIED. Dừng ở 09.0. Không tự mở 09.0A. Chốt có tách 09.3A sau 09.3 trước 09.4 nếu các bước đó được giao.

**Release Acceptance** · Chưa đạt. Giữ 06A–08 PARTIAL, PA02-01 FAIL và [mọi issue](../../KNOWN_ISSUES.md). Chưa có preset mới, duyệt art/animation, playtest người thật, kiểm quyền phân phối đầy đủ, Chrome Android, Safari iOS thật, stress hoặc soak. Chủ nhiệm bước liên quan kiểm lại khi thay phần tương ứng, 11 tổng hợp trước phát hành. Không có chứng nhận mới trên máy thật.

## Sổ chạy · va00-1217-xe

[Ảnh lò khi đi qua cửa](V6-one-fire.png) và [sắc tay bên lò](V6-one-hand.png) là góc bổ sung. Nguồn lửa cam mạnh, mặt bàn sát lò rất sáng, da và bình bên phải tối. Không thay V6 để lộ lò. Clip 1024×576 dài 21,16 s đã mở và kiểm mẫu ở 25/50/75/94%, thấy bờ, vườn, mái và đêm. Không xác nhận toàn tuyến không lỗi. Trang xem thử ngoại tuyến qua 24 lựa chọn góc và môi trường, ẩn/hiện cùng khung và 1:1.

Chạy từ gốc repo, mỗi lệnh một lần, độc quyền dist/GPU. Replay là tiện ích QA nằm trong hồ sơ, không phải suite hồi quy. Dùng thư mục test-results/va-<mode> mới, giữ lại lượt cũ trước khi tái hiện vì log đo không ghi đè. Lấy bản ghi điều kiện máy mới nếu đổi build hoặc môi trường.

```powershell
$s='va00-1217-xe'
$p=@('--session',$s,'--base','aca5bf1','--workers','1')
$b=@('--baseline','--perf','P1','--route','porch','--conditions','va00xe1217')
npm.cmd run test:plan -- @p
npm.cmd run build
npm.cmd run test:plan -- @p @b
npm.cmd run test:changed -- @p @b
$r='docs/evidence/09.0/replay.mjs'
node $r perf 342516
node $r load
node $r photo 124536
node $r weather 124536
node $r tour 1
node $r check 2
node $r p2 2
node $r room 6
node $r trace 2
npm.cmd run test:targeted -- --session $s --workers 1 --suite tests/browser/loading.spec.ts --name "spawn waits for Lake"
npm.cmd run test:plan -- @p
npm.cmd run test:changed -- @p
npm.cmd run test:report -- --session $s
```

- A · T0/P0 ban đầu, build qua. T0/P1 hiên `run-y9qgJk` 45,10 s qua một mẫu. Không có phép so trước/sau. Giữ T2 Extended lịch sử [tích hợp 08](../integration-08/README.md) cho ngữ cảnh, không gia hạn PASS. Diff 3c381a5 đến base rỗng ở src, public, tests, scripts, package và cấu hình build.
- B/C · Lúc xây replay chạy trong test-results/va. Probe đầu timeout vì H ẩn footer bằng CSS, đổi kiểm tra sang hiển thị. Thử tiếp bắt phao khi còn bay, chỉnh tick chờ, không dùng ảnh thử. Chạy chính thức từng chế độ trên cùng dist. Lưu 90 lần chụp, 66 PNG riêng. So SHA-256, kích thước, tick, ma trận, môi trường và trạng thái lặp. Không quay khi đo. Ngoài runner, load 26 s, photo và weather tổng 239 s, tour 23 s, check 41 s, P2 209 s, room 8 s và trace 28 s theo giờ máy, làm tròn. Sáu P1 có tổng cửa sổ khoảng 180,1 s. T1/P0 loading `run-c2j73z` qua 1/1 trong 12,90 s, dùng lại build A.
- D/E · T0/P0 cho diff hồ sơ, không thay runtime, hạ tầng hay suite. Lệnh thủ công và các cửa sổ đo chuyên biệt phía trên không nằm trong tổng runner. Không dùng T0 thay duyệt kỹ thuật hoặc Release Acceptance.

Dung lượng hồ sơ ngoài dist khoảng 75,55 MB, gồm ảnh gốc và clip, không tăng dung lượng bản chơi. Đã kiểm 1.014 liên kết nội bộ trong các Markdown thay đổi, hash dist, hash fixture, PNG, ma trận và trạng thái đầu các mẫu P1/P2 theo V. Giữ ảnh duplicate bằng ánh xạ trong images.json. Log tải và đo giữ đơn vị gốc.
