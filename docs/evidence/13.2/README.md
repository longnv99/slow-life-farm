# 13.2 · Máy ảnh lấy liền và album kỷ niệm

[Cách chơi](../../PLAYING.vi.md#máy-ảnh-và-album) · [Tiêu chí](../../../phases/13.2-instant-camera.md) · [Quyết định D165](../../DECISIONS.md#d165) · [Tải clip MP4](demo.mp4)

## Album đóng hẳn trước khi mở

[Video mở sổ và dán ảnh trên mobile Low, 844 × 390](album-from-closed.mp4)

| Bìa đóng | Vừa lộ trang phải | Sau khi dán ảnh |
|---|---|---|
| ![Bìa da trên bàn, không thấy trang giấy](album-closed.webp) | ![Bìa xoay quanh gáy](album-turning.webp) | ![Sổ mở đủ hai trang](cover-open.webp) |

Bản trước ẩn ảnh và khung trống nhưng trang giấy bên trái vẫn nằm trong ảnh nền. Bản này dùng một mặt bàn trống với bìa da đóng ở giữa. Sau 240 ms, bìa xoay quanh gáy trong 800 ms. Mặt sau bìa chính là trang trái. Khi sổ nằm phẳng, giao diện hiện các ô ảnh và bắt đầu dán. Chế độ giảm chuyển động đi thẳng tới trang mở.

**PHOTO-04** · Phạm vi kiểm tra từ `3e00b32` trên Chromium, bản production Low.

- Ca hồi quy desktop 960 × 540 kiểm sổ trống, dán ảnh chụp thật, mở lại và giảm chuyển động. Ngoài kiểm tra các ô ảnh, đọc màu giấy trong hai vùng của ảnh chụp màn hình khi thêm ảnh. Tại 0 và 239 ms không thấy giấy ở cả hai vùng. Tại 520 ms chỉ thấy giấy bên phải. Tại 1.039 ms có giấy ở cả hai vùng nhưng các ô ảnh vẫn ẩn.
- Kiểm tra cảm ứng giả lập ở 844 × 390 và 568 × 320, gồm đóng sớm, mở lại, thao tác trong lúc bìa xoay, chuyển sang cặp trang thứ hai khi thêm ảnh thứ năm, đến đầu và cuối sổ, xem ảnh lớn rồi quay lại. Dùng bản sao ảnh đã chụp trong hồ sơ tạm để điền ô 2–4. Clip không tiếng lấy mẫu hoạt ảnh CSS mỗi 40 ms.
- Hai tệp WebP mới tổng cộng 202.830 byte. Không thêm vòng lặp dựng hình hay truy cập kho ảnh. Chưa kiểm thiết bị thật hoặc ngoài Chromium. Không đo hiệu năng hoặc chạy các bộ kiểm thử diện rộng theo yêu cầu.

Ca trình duyệt ban đầu đạt. TypeScript phát hiện `delay` có thể thiếu trong đối tượng mô tả hoạt ảnh của ca kiểm tra. Đã chuyển về số và kiểm lại. TypeScript và ESLint đều đạt.

Khi giữ yêu cầu tải bìa trên mobile, lần đầu sổ vẫn chưa mở sau 12,5 giây. Gỡ `src` khỏi ảnh không bảo đảm trình duyệt sẽ kết thúc `decode()`. Nay bộ hẹn giờ tự kết thúc việc chờ sau 4 giây. Đã thêm tình huống giải mã bìa không trả kết quả vào ca hồi quy. Ca kiểm đạt. Trên 568 × 320 giả lập, khi giữ yêu cầu tải trước bìa, ô ảnh hiện sau khoảng 5,4 giây tính cả thời gian mở sổ. Chạm vào ô vẫn mở được ảnh lớn.

```sh
npm run test:targeted -- --session photo132bound --workers 1 --suite tests/browser/memory-album.spec.ts --name '13.2 album hides prints' --reason 'The held texture QA showed removing src did not settle decode. Force the undecoded cover case before testing the hinge, paste and reopen.'
node_modules/.bin/tsc --noEmit
node_modules/.bin/eslint --max-warnings 0 tests/browser/memory-album.spec.ts src/ui/memories/Album.tsx
```

## Mở bìa album trước khi hiện ảnh

Bằng chứng của bản trước tại `3e00b32`. Xem hiệu ứng mới ở phần trên.

[Video mở bìa và dán ảnh trên mobile Low, 844 × 390](album-opening.mp4)

| Bìa đang xoay | Sau khi dán ảnh |
|---|---|
| ![Hai trang chưa hiện khung ảnh](cover-in-motion.webp) | ![Ảnh mới và các ô trống sau khi bìa đã mở](cover-open.webp) |

Khi sổ trượt lên, ảnh nền từng để lộ một cuốn sổ thứ hai. Hai trang cũng hiện ảnh và ô trống ngay khi bìa bắt đầu xoay. Giờ nền bàn phía sau chỉ hiện khi sổ đã trượt vào vị trí. Hai trang có thể tải trước ảnh thu nhỏ nhưng chỉ hiện và nhận thao tác sau khi bìa mở xong. Người chơi vẫn có thể đóng sổ ngay. Hiệu ứng dán ảnh và băng dính bắt đầu theo thời điểm bìa mở xong để tránh mất nhịp đầu nếu trình duyệt bận. Khi thêm ảnh thứ năm vẫn lật trang trước khi dán. Chế độ giảm chuyển động hiện trang ngay.

**PHOTO-04 · QA theo phạm vi** trên Chromium, bản production Low từ `5a501f3`.

- Desktop 960 × 540 kiểm sổ trống, thêm một ảnh chụp thực từ thế giới 3D, mở lại sổ đã có ảnh và chế độ giảm chuyển động. Ca hồi quy giữ hoạt ảnh tại 0, 306 và 679 ms trong tổng số 680 ms. Kiểm cả hai trang, thời điểm bắt đầu dán và khả năng xem ảnh khi mở xong.
- Cảm ứng giả lập 844 × 390 và 568 × 320 kiểm chạm lật trang sớm, đóng khi bìa đang mở, mở lại, thêm ảnh thứ năm, đến trang đầu và trang cuối, xem ảnh lớn và quay lại. Để kiểm mốc sang trang, sao chép bản ghi của ảnh chụp trong lần QA vào ba ô tiếp theo trong hồ sơ trình duyệt tạm, rồi chụp ảnh thứ năm trong game.
- Video không tiếng lấy mẫu hoạt ảnh CSS của bản dựng mỗi 40 ms. Chỉ dùng để xem thứ tự hiển thị. Chưa đo FPS, chưa kiểm máy thật hay trình duyệt khác. Không chạy toàn bộ suite hoặc benchmark theo phạm vi yêu cầu.

Lượt đầu Vite không khởi động vì khóa preview cũ của tiến trình đã kết thúc. Sau khi lưu riêng khóa cũ, ca Chromium đạt. Đã sửa khai báo kiểu của phần tử style dùng để tạm dừng hiệu ứng trong ca thử. Sau khi đồng bộ hiệu ứng dán với bìa, ca hồi quy, TypeScript và ESLint đều đạt.

```sh
npm run test:targeted -- --session photo132cover --workers 1 --suite tests/browser/memory-album.spec.ts --name '13.2 album hides prints' --reason 'Verify the paste clock now starts at uncover completion, including delayed cover events and immediate reduced motion.'
node_modules/.bin/tsc --noEmit
node_modules/.bin/eslint --max-warnings 0 tests/browser/memory-album.spec.ts src/ui/memories/Album.tsx
```

## Thu gọn thanh điều khiển máy ảnh

| Trước ở 960 × 540 | Sau ở 960 × 540 |
|---|---|
| ![Preset kèm chấm màu](finder-keys-960.webp) | ![Preset chỉ có chữ, ba cụm cao 36 px](finder-bars-960.webp) |

[Khung ngắm mới ở 1902 × 888](finder-bars-1902.webp). Trên desktop, nút **Cất máy**, thanh chọn màu và thanh zoom cao 36–40 px theo chiều cao màn hình. Ở 960 × 540, trước đó nút cao 46 px và hai thanh cao 52 px. Vùng bấm vẫn cao 44 px. Tên preset và nền sáng cho biết màu đang dùng. Trên giao diện cảm ứng, ba chấm màu vẫn là nút chọn, chạm để xem tên.

Đạt hai ca Chromium trên bản production Low từ `58efc4b`. Kiểm độ cao, hai mép vùng bấm, năm phím, chọn màu, zoom và cất máy trên desktop đảo tay. Kiểm thanh cảm ứng, chạm sát mép và hiển thị tên preset ở 480 × 270 và 844 × 390 giả lập. Đối chiếu CSS cho 11 ngôn ngữ, hai cách bố trí, ba kích thước desktop. Ở tiếng Nhật, khung chữ đo được của dấu cộng và trừ nhô ra khỏi nút, nhưng ảnh chụp cho thấy cả hai dấu đều nguyên vẹn. Chưa thử trên phần cứng di động hoặc trình duyệt khác. Chỉ kiểm phần thay đổi, không chạy toàn bộ suite hay benchmark.

```sh
npm run test:targeted -- --session photo132compactbars --workers 1 --suite tests/browser/memory-album.spec.ts --name '13.2 finder keycaps' --reason 'Check shorter close, presets and zoom bars, five aligned keys, desktop labels and full click regions'
npm run test:targeted -- --session photo132compactbars --workers 1 --suite tests/browser/memory-mobile.spec.ts --name '13.2 touch controls keep their hit areas' --reason 'Check icon-only touch presets and 44px button targets on short and wide phones after separating the desktop text'
node_modules/.bin/tsc --noEmit
node_modules/.bin/eslint --max-warnings 0 tests/browser/memory-album.spec.ts src/ui/memories/Finder.tsx
```

## Căn giữa nhãn phím

[Khung ngắm 1902 × 888](finder-keys-1902.webp) · [Khung ngắm 960 × 540](finder-keys-960.webp)

![Phím H, X, E và hai phím mũi tên ở chế độ đảo tay](finder-keys-960.webp)

![Phím Shift và Space trong hàng nút ghế cửa sổ](seat-keys.png)

Trước khi sửa, ô 22 px sau khi trừ viền và đệm chỉ còn 8 px cho chữ. Trong bố cục lớn, dòng chữ lệch xuống 3 px. Khung phím máy ảnh nay co giãn đồng đều theo cỡ chữ, căn giữa trên cả hai trục. Ở các màn hình khác, khung phím có thể mở rộng để chứa tên dài như Space.

Đạt ba ca Chromium theo phạm vi. Đã đo tâm chữ và độ tràn ở cả hai kích thước trong game. Hai ca ghế cửa sổ kiểm tra hiển thị Shift, Space và thao tác sau khi gán lại Space, Tab trên thành phần giao diện thật chạy tách riêng. Lần đầu thành phần thử hiển thị phím mặc định do nạp cấu hình sau khi vẽ. Đã đưa cấu hình vào trước lần vẽ đầu tiên, kiểm lại và chụp đúng hàng nút cố định.

Đã kiểm thêm CSS trên mẫu bố cục của hướng dẫn thao tác, chọn hành động, vật nuôi, chọn đồ uống, ghế, bỏ qua cảnh thức dậy và đổi phím. Không còn tràn ở các mẫu đã đo với phông chữ của 11 ngôn ngữ. Ở 568 × 320 và 844 × 390 giả lập cảm ứng, các nhãn dành riêng cho bàn phím vẫn ẩn. Chưa kiểm máy thật hay trình duyệt ngoài Chromium. Không chạy hồi quy toàn game hoặc benchmark.

Mốc `edece73` có cùng nội dung với `e7262ea` sau khi gộp PR #48. Lệnh kiểm lại theo phạm vi, bỏ qua tham số ghi lý do của từng lượt.

```sh
npm run test:targeted -- --session photo132keys --workers 1 --suite tests/browser/memory-album.spec.ts --name '13.2 finder keycaps'
npm run test:targeted -- --session photo132keys --workers 1 --suite tests/browser/lakeside.spec.ts --name 'remapped keys fit the window seat'
npm run test:targeted -- --session photo132keys --workers 1 --suite tests/browser/lakeside.spec.ts --name 'remapped Space and Tab take priority'
node_modules/.bin/tsc --noEmit
node_modules/.bin/eslint --max-warnings 0 tests/browser/memory-album.spec.ts tests/browser/lakeside.spec.ts
```

## Cập nhật PR #48

[Ảnh mới, cách thử và giới hạn](album-update.md) · [Nút lật trang 568 × 320](chevron-short.webp) · [Cảnh báo ở 90 ảnh](count-90.webp) · [Album đầy](album-full.webp) · [Ghi chú khi đầy](photo-full.webp) · [Xác nhận xóa](delete.webp) · [Lỗi lưu đồng thời](rescue.webp) · [Cất máy khi đang tải](loading.webp) · [Bản nháp khi đảo tay](draft.webp)

## Hình ảnh từ bản build

![Máy ảnh đang nhả tấm ảnh vừa chụp](print.webp)

| Khung ngắm desktop | Xem và ghi chú trên tay |
|---|---|
| ![Khung ngắm](desktop.webp) | ![Đã viết ghi chú](caption.webp) |
| **Ô thứ 4 bên phải** | **Ô thứ 5 ở trang 3** |
| ![Bốn ảnh đầu](slot-4.webp) | ![Trang mới](slot-5.webp) |
| **Mobile ngang 568 × 320, đảo tay** | **Dán ảnh đầu tiên trên mobile** |
| ![Tách hai ngón, zoom 2× và Sương Mai](mobile.webp) | ![Ghi chú hai dòng](mobile-album.webp) |
| **Ghế cửa sổ khi radio đang phát** | **Dây kẹp ảnh sau khi vào lại nhà** |
| ![Khung nhìn khi ngồi](seat-view.webp) | ![Ảnh treo trong nhà](cabin-pinned.webp) |

Clip lấy trực tiếp từ các khung hình Chromium của bản production ở hiên nhà, Low, V4. Đoạn mở sổ và dán ảnh lấy mẫu trực tiếp từ hoạt ảnh CSS của game mỗi 40 ms. Giữ thứ tự thao tác, rút ngắn khoảng chờ của trình dựng phần mềm, không có âm thanh. Đây là minh họa luồng thao tác. Tốc độ phát không dùng để đánh giá FPS.

## Điều khiển khung ngắm trên điện thoại

| 568 × 320, đảo tay, trước khi thu gọn | Cùng khung ngắm sau khi thu gọn |
|---|---|
| ![Nút có nhãn](mobile-before.webp) | ![Chọn màu bằng ba chấm](mobile.webp) |
| **480 × 270** | **844 × 390** |
| ![Nắng Thông trên màn hình thấp](mobile-short.webp) | ![Màu Gốc trên màn hình rộng](mobile-wide.webp) |

Thanh zoom và màu cao 30–32 px. Nút chụp 48–52 px và biểu tượng cất máy nằm trong vòng tròn 32 px. Cả bảy nút đều nhận chạm trên vùng ít nhất 44 × 44 px. Chọn một chấm để xem tên màu trong 1,5 giây. Vòng sáng chỉ màu đang dùng.

Hai ca Chromium Low đạt trên máy dựng phần mềm sau 4859f20. Đã kiểm cả mép ngoài vùng chạm, đổi màu, zoom bằng nút và hai ngón, đảo tay, chụp, cất máy và trả dụng cụ. Chưa kiểm trên điện thoại thật.

```sh
npm run test:targeted -- --session photo132compact --workers 1 --suite tests/browser/memory-mobile.spec.ts --name '13.2 touch' --reason 'Compact mobile finder glass and verify 44px hit areas, swapped controls and preset labels'
node_modules/.bin/eslint --max-warnings 0 src/ui/memories/Finder.tsx tests/browser/memory-mobile.spec.ts
node_modules/.bin/tsc --noEmit
```

## Nghiệm thu theo phạm vi

| Mã | Kết quả trên Cloud |
|---|---|
| PHOTO-01 | PASS. Giữ thiết lập cũ kể cả xung đột phím 7. Điều khiển bằng bàn phím, chuột và cảm ứng. Bảy ô có vùng chạm ít nhất 44 × 44 px. Đảo tay, giữ ngón ngắm rồi chụp bằng ngón còn lại, chụp lại và trả đúng dụng cụ. Cả hai cách mở trên ghế đều giữ tư thế, góc và trạng thái phát radio. |
| PHOTO-02 | PASS. Quan sát nâng, nhấn, nhả giấy và cầm ảnh. Khung 4:3 thật trong nhà và ở hiên. Đã đổi màu, zoom và đối chiếu hình xem với ảnh in, không kèm HUD, máy hoặc đường lưới. Tỉ lệ và giới hạn ảnh được kiểm bằng unit. Chưa đo sai số từng pixel trên Safari. |
| PHOTO-03 | PASS. Chữ tiếng Việt dạng tổ hợp, chữ có dấu hai dòng, emoji, giới hạn ký tự và tách thông tin chụp. Khi đang gõ, phím X, E và 7 vào ô chữ. PNG trước và sau khi dán giống nhau theo từng byte. Sửa ghi chú tại chỗ rồi mở lại. |
| PHOTO-04 | PASS. Từ sổ trống, chụp năm tấm, kiểm thứ tự, xem lớn, lật tới và lui, treo, mở lại rồi gỡ. Các ô cũ và số ảnh không đổi sau khi sửa chữ hoặc gỡ ảnh. Ca xếp ô dùng giảm chuyển động, clip mở sổ và dán ảnh đầu chạy với hoạt ảnh đầy đủ. |
| PHOTO-05 | PASS. Save v5 và v6 cũ, xuất và khôi phục cùng mã album. Giả lập hết chỗ ghi giữa giao dịch, xác nhận không có dữ liệu dở dang, vẫn tải PNG và thử lại được. Giả lập mất và phục hồi WebGL khi còn cầm ảnh, ghi chú chưa lưu vẫn còn và dán được. |

## Lệnh và kết quả

Chỉ QA thay đổi 13.2 và các luồng chịu tác động trực tiếp theo yêu cầu chủ dự án, gồm bước bàn giao. Không chạy suite toàn game, test:changed, final, delta hoặc benchmark tổng. Tính cả lần thu gọn giao diện, đã kiểm 9 ca unit, 4 ca Chromium và 1 ca chọn module, đếm mỗi ca một lần.

```sh
npm run test:targeted -- --session photo132 --workers 1 --suite tests/unit/memories.test.ts --name '13.2 camera' --reason 'Slot 7 migration, crop, metadata and notes'
npm run test:targeted -- --session photo132 --workers 1 --suite tests/unit/album-profile.test.ts --name '13.2 album' --reason 'World v5 and v6 local photo identity and Unicode limits'
npm run test:targeted -- --session photo132 --workers 1 --suite tests/unit/controls.test.ts --name 'PA-03 migrates legacy settings' --reason 'Direct impact of adding a seventh key binding'
npm run test:targeted -- --session photo132 --workers 1 --suite tests/unit/i18n.test.ts --name 'every catalogue has the same' --reason '11 locales for camera controls and errors'
node --test --test-name-pattern='13.2 camera and photo files' scripts/test-strategy.test.mjs
npm run build
node_modules/.bin/tsc --noEmit
node_modules/.bin/eslint --max-warnings 0 $(git diff --name-only origin/main -- '*.ts' '*.tsx' '*.mjs')
npm run test:targeted -- --session photo132 --workers 1 --suite tests/browser/memory-album.spec.ts --name '13.2' --reason 'After PR 47 shared renderer and mixer updates, check the camera, album and seat. Evidence link fixed. Use targeted flags only, omitting unsupported --base.'
npm run test:targeted -- --session photo132 --workers 1 --suite tests/browser/memory-mobile.spec.ts --name '13.2 touch' --reason 'Check the camera on Low with PR 47 hand integration and held-print WebGL restore. Evidence link fixed. Use targeted flags only, omitting unsupported --base.'
npm run test:report -- --session photo132
```

- Ở mốc 57f89cd, bốn lệnh unit đạt lần lượt 3, 4, 1 và 1 ca. Một ca kiểm ánh xạ tệp sang module đạt. Hai ca desktop đạt (147,3 s và 92,1 s), một ca mobile đạt. Sau khi thay cách tính pinch và thêm kiểm phục hồi WebGL, ca mobile đạt lại trong 120,5 s. Hai lệnh trình duyệt đầu dùng cùng bộ chọn bên trên.
- Lần quan sát bằng SwiftShader hết thời gian chờ. Chuyển sang Chromium 156.0.8078.79 qua ANGLE, Mesa llvmpipe, `EGL_PLATFORM=surfaceless`, `LIBGL_ALWAYS_SOFTWARE=1`, `--use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist`. Dùng đường dẫn Playwright cục bộ, không đổi runner. Hai lượt khởi tạo Vite trước đó vướng preview mở sẵn và khóa của PID đã dừng. Đã đóng preview và lưu khóa cũ ra ngoài dự án trước khi kiểm lại.
- Khi main nhận PR #47, đưa thay đổi máy ảnh lên 3df3471. Dùng lại các ca unit ở trên do không đổi phần chúng kiểm. Hai lệnh browser dừng ở bước kiểm liên kết khi trang bằng chứng chưa được tạo. Đã tạo trang này. Một lần gọi desktop kèm `--base` bị từ chối do cờ này chỉ áp dụng cho final. Bỏ cờ đó và kiểm lại trên mã tích hợp bằng đúng chế độ targeted.

- Mã tích hợp 0b531b0 đã đạt hai ca desktop (177,3 s và 98,3 s) và một ca cảm ứng (86,6 s). Lượt mobile tại 0b531b0 có kết quả Playwright `passed` trong `run-u5aFfU/chromium-independent-1/cases.json` và `.last-run.json`. Phiên Cloud bị ngắt trước khi runner ghi lượt đó vào báo cáo tổng. Lượt mobile trước khi cập nhật main có đủ báo cáo. Thời gian trên gồm các bước Playwright và chờ máy dựng phần mềm. Build, TypeScript, ESLint và kiểm liên kết đạt. Vite còn cảnh báo kích thước gói vượt 500 kB.

## Chi phí và giới hạn

So sánh kích thước tệp của hai bản Vite production. Cộng từng tệp JS và CSS dưới `dist/assets` sau khi nén bằng `gzipSync` mặc định. Số liệu tính cả module nạp sau. Bảng không đo tốc độ tải hay tốc độ vẽ.

| Thành phần | main tại 3df3471 | 13.2 |
|---|---:|---:|
| JS và CSS gzip | 619.201 B | 658.889 B (+39.688 B) |
| Camera.glb | 0 | 244.208 B |
| Nền sổ trống Album.webp | 0 | 300.442 B |
| Lượt vẽ riêng cho dây kẹp trong cabin khi nhìn thấy | 0 | 0 khi rỗng, 2 khi treo 1–5 ảnh |

Giữ nguyên một WebGLRenderer. Nạp giao diện khi mở máy hoặc sổ và chỉ dựng mô hình khi dùng máy. Bộ nhớ đệm ngoại tuyến của game vẫn có thể tải trước các tệp tĩnh. Không bật giữ bộ đệm vẽ. Khi bấm chụp, vẽ lại đúng tư thế trước bước cập nhật tiếp theo, lấy khung giữa 4:3, giới hạn 960 × 720 trên Low và 1600 × 1200 ở mức khác. Mỗi trang đôi đọc tối đa bốn ảnh thu nhỏ 320 × 240, tạm giữ thêm trang cũ lúc lật. Chỉ truy xuất ảnh lớn khi xem riêng. Không tính khung hình bị giấy hoặc sổ che vào việc tự tăng chất lượng đồ họa.

- Ảnh ở IndexedDB theo hồ sơ trình duyệt. JSON mang mã album, không chứa ảnh. Cần tải PNG để mang ảnh sang máy khác. Xóa dữ liệu trang web sẽ xóa cả ảnh. Phiên bản trước 13.2 có thể từ chối dữ liệu mới, nên giữ bản xuất cũ khi cần quay lại.
- Giới hạn năm kẹp. Khi dây đầy, nút đổi thành **Thay ảnh treo lâu nhất**. Tấm gỡ xuống vẫn ở nguyên trong sổ.
- **UNVERIFIED** trên phần cứng Android Low và Safari iOS. Cần kiểm độ trễ, FPS, bộ nhớ khi chụp nhiều, bàn phím IME thật, vùng khuyết màn hình, tải PNG và tình huống trình duyệt thu hồi dung lượng. Âm sắc khi nghe bằng loa và tai nghe thật chưa nghiệm thu. Bộ dịch đã kiểm đủ khóa, chưa duyệt câu chữ với người bản ngữ ở cả 11 ngôn ngữ.
- Development Acceptance chờ review. Release Acceptance PARTIAL. Không thay đổi phiên bản phát hành.
