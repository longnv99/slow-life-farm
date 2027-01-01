# Cabin Overhaul · Phase 14

[Nội dung kiểm tra](../../../phases/14-cabin-overhaul.md) · [Cách chơi](../../PLAYING.vi.md#trong-nhà-gỗ--phase-14) · [Quy tắc lưu](../../TECHNICAL.md#world-v8).

Development Acceptance **PARTIAL**. Release Acceptance **UNVERIFIED**. Phiên `cabin14`, base `27636e77ba6023b07305649822e304313f00f1e5`. Chỉ kiểm phần thay đổi và những luồng bị ảnh hưởng theo yêu cầu của chủ dự án.

## Sau review PR #59

[Ảnh, video, kết quả và số liệu sau sửa](refinement/README.md) · [Trạng thái ghế lúc mưa](refinement/mobile-seat.webp) · [Menu đồ uống](refinement/mobile-drinks.webp). Phần dưới giữ lại ảnh và số đo lượt đầu tại `4a045cb` để đối chiếu.

## Xem cabin

[So sánh và thư viện ảnh](review.html) · [Video desktop ngày](desktop-V2.mp4) / [đêm](desktop-V6.mp4) · [Video cảm ứng ngày](mobile-V2.mp4) / [đêm](mobile-V6.mp4) · [Mưa và máy ảnh](mobile-V5.mp4). Để đổi khung nhìn và xem ảnh lớn, tại thư mục game chạy `python -m http.server 4198 --bind 127.0.0.1 --directory docs/evidence/14` rồi mở `http://127.0.0.1:4198/review.html`. Đã thử cả hai chế độ xem trên Chromium, giải mã đủ 82 WebP và kiểm toàn bộ 5 MP4 bằng FFmpeg.

| Toàn phòng trên main | Cùng vị trí ở Phase 14 |
|---|---|
| ![Bản gốc](mobile-before-room.webp) | ![Sau nâng cấp](mobile-after-room.webp) |
| ![Ngoài cửa sổ trước](desktop-before-window.webp) | ![Rèm và kính mới](desktop-after-window.webp) |

| Bên lửa lúc 21 giờ | Nấu ăn và bày món |
|---|---|
| ![Ngả lưng](desktop-V6-sofa.webp) | ![Bày trứng cuộn](mobile-V2-plated.webp) |
| ![Theo cá](mobile-V2-follow.webp) | ![Hoa, ghi chú và kỷ niệm](mobile-V2-wall.webp) |

Các clip được ghi trực tiếp trên Chromium qua Playwright và screencast, bỏ đoạn chờ, phát khoảng 5 ảnh nguồn/giây, không thu âm. Kịch bản dùng vị trí đặt trước, chọn một số mốc cử động và chờ thao tác ghi. Các pha nấu và uống được rút ngắn. Các cảnh rời nhau không mô tả đường đi liên tục. Cảnh ngồi ăn mobile ngày lấy từ bản quay đầu trước khi dời nút mở HUD. Kiểm tra trong hồ sơ trình duyệt riêng, chỉ chuẩn bị nguyên liệu, mèo và sáu cá thể ở đó. Các clip ngắm bể dùng bốn bố cục khác nhau. Giao diện bể tự ẩn khi ngừng tương tác.

### Ánh sáng tự động · Cùng vị trí 844 × 390

| Sương sớm · 05:45 | Nắng trưa · 12:00 |
|---|---|
| ![Sớm](sky-dawn.webp) | ![Trưa](sky-noon.webp) |
| **Chiều muộn · 18:05** | **Giông mô phỏng · 14:00** |
| ![Chiều](sky-golden.webp) | ![Giông](sky-storm.webp) |

Các mốc này được đặt riêng ở bộ mô phỏng thời tiết trong trang thử, cho chuyển sáng đủ 30 giây mô phỏng trước mỗi ảnh. Không thay giờ trên save. Quan sát đèn tự bật lúc ánh sáng yếu, vệt cửa xiên dài vào chiều, mặt bàn sáng hơn lúc trưa. Ca giông dùng cờ giông kèm mưa và gió 12 m/s. Kiểm ánh sáng và dữ liệu WMO bằng fixture, chưa chờ giông trực tiếp tại Đà Lạt.

## Low trước → sau

[360 mẫu thô và số liệu tổng hợp](cost.json) · [Kịch bản đo](sample.md). Dấu phẩy là dấu thập phân. Mỗi hàng gộp tính lại trên 90 khung mỗi bản.

| Khung / góc | FPS | ms p50 | ms p95 | Lệnh vẽ | Tam giác | Heap p50 MiB | Heap đỉnh MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| mobile · phòng | 0,824 → 0,867 | 1 208,2 → 1 150,0 | 1 399,9 → 1 266,6 | 77 → 75,8 | 816 226 → 768 240 | 78,86 → 64,44 | 83,53 → 68,96 |
| mobile · cửa sổ | 0,908 → 0,942 | 1 091,6 → 1 050,0 | 1 283,2 → 1 266,6 | 68,2 → 66,5 | 805 573 → 759 962 | 43,2 → 44,22 | 46,9 → 45,34 |
| mobile · lò | 0,975 → 0,952 | 1 008,3 → 1 016,7 | 1 199,9 → 1 250 | 68,3 → 65,7 | 802 038 → 790 601 | 43,72 → 44,35 | 45,4 → 45,53 |
| mobile · **gộp** | 0,898 → 0,919 | 1 100,0 → 1 075,0 | 1 316,7 → 1 266,6 | 71,2 → 69,3 | 807 946 → 772 934 | 43,8 → 44,51 | 83,53 → 68,96 |
| desktop · phòng | 0,504 → 0,494 | 1 958,2 → 1 991,6 | 2 199,9 → 2 266,6 | 74 → 73,2 | 807 531 → 774 693 | 58,23 → 53,7 | 62,96 → 58,93 |
| desktop · cửa sổ | 0,528 → 0,567 | 1 775,0 → 1 758,2 | 2 716,5 → 1 933,2 | 65,2 → 64,4 | 800 861 → 772 424 | 43,13 → 43,96 | 44,71 → 44,78 |
| desktop · lò | 0,535 → 0,587 | 1 783,2 → 1 683,3 | 2 599,8 → 1 899,9 | 67,6 → 63,4 | 802 066 → 772 860 | 44,81 → 43,49 | 45,27 → 43,95 |
| desktop · **gộp** | 0,522 → 0,546 | 1 866,5 → 1 800,0 | 2 583,3 → 2 200 | 69,0 → 67,0 | 803 486 → 773 326 | 44,81 → 43,83 | 62,96 → 58,93 |

- Giảm 4,3% tam giác ở khung cảm ứng và 3,8% trên desktop. Lệnh vẽ giảm khoảng 2,7% và 2,9%. Thời gian trung bình mobile 1 113,5 → 1 088,3 ms. Heap JS trung vị mobile tăng 0,71 MiB, desktop giảm 0,98 MiB.
- Góc lò mobile giảm 0,975 → 0,952 FPS, p95 tăng khoảng 50 ms. Góc toàn phòng desktop giảm 0,504 → 0,494 FPS, p95 tăng 66,7 ms. Không đủ số lượt để tách nhiễu SwiftShader và tần suất cập nhật gương khỏi chi phí shader. Ưu tiên hai góc này khi đo P2 trên máy thật.
- Toàn bộ JS và CSS dưới `assets/` của Vite, kể cả phần tải theo nhu cầu, tăng từ 2 503 184 lên 2 554 598 byte. Nén từng tệp bằng gzip mức 9 của Python, tổng 771 888 → 791 583 byte. Bằng chứng review nằm ngoài build.

## Phương pháp

Hai build production riêng dùng cùng dependency, Chromium 156.0.8078.79 trên Cloud, ANGLE Vulkan SwiftShader, DPR 1, Low, V2 lúc 10 giờ. Khung cảm ứng giả lập 844 × 390 và desktop 1280 × 720. Dùng ngữ cảnh trình duyệt mới, bỏ qua cảnh thức dậy. Không có dữ liệu trình diễn hoặc điểm điều khiển phục vụ đo trong game phát hành.

- Ở mỗi khung hình, ghi khoảng cách giữa hai lần requestAnimationFrame, số lần gọi WebGL2 drawArrays/drawElements kể cả instanced, số tam giác TRIANGLES đã gửi nhân số instance và `performance.memory.usedJSHeapSize` với `--enable-precise-memory-info`. Tính cả các lượt vẽ phụ. Bỏ khung không có lệnh vẽ.
- Đứng yên 9 khung trước khi lấy 30 khung cho mỗi góc. Lần lượt dùng phòng (x 1,35 / z 8,51 / yaw 0,29), kính (−0,31 / 4,40 / 0,51) và hướng lò (2,14 / 4,58 / −1,34), pitch −0,27 rad. Góc cuối chạm vùng bàn nên chỉ dùng so chi phí cùng khung nhìn. Thử lò ở khoảng trống riêng (2,14 / 4,06).
- FPS bằng 1000 chia thời gian trung bình mỗi khung. Phân vị 95 lấy giá trị thứ ⌈0,95n⌉. Lệnh vẽ và tam giác lấy trung bình vì có khung cập nhật gương. Heap JS bị ảnh hưởng bởi thu gom rác, không đại diện RAM tiến trình hoặc VRAM. Không quay màn hình trong lúc đo.
- P2 theo kế hoạch cần 3 × 60 giây mỗi bản trên phần cứng phù hợp. Đây là mẫu chẩn đoán phần mềm, không nghiệm thu P2, không dự báo tốc độ điện thoại. Chưa kiểm GPU thật, iOS, Android, Safari, đa chạm kéo dài, nhiệt, pin, loa, chuyển tab nền hoặc độ tự nhiên của tất cả bản dịch.

## Kiểm theo thay đổi

Kế hoạch T2 Extended, P2 tuyến cabin. Máy báo `DEFERRED_HARDWARE`. Đã chạy T1/P0 theo bộ và kiểm trực quan riêng. Không chạy `changed`, `final`, toàn bộ E2E hoặc T3. Kế hoạch không phải kết quả. Không tạo hàng đợi giả cho phần kiểm tay.

| Lượt | Phạm vi | Kết quả thực |
|---|---|---|
| 1 | Fixtures, nấu, migration, mèo, bể, ký ức, album, ngôn ngữ, ghế | 231/231 qua, 5,11 s |
| 2 | Tương tác, điều khiển, môi trường, trời, đồ họa, ghế, ngôn ngữ | 218/219 qua, 9,34 s. VA-04 trượt khi dịch camera 1 mm ở Low |
| 3 | VA-04 sau khi giới hạn cache theo chiều cao và thấy trọn hồ | 12/12 qua, 4,46 s. Giữ nguyên yêu cầu làm mới khi dịch ngang và thay ống kính |
| 4 | Mèo, kho, lưu, cá, âm thanh | Kiểm liên kết dừng trước unit khi hồ sơ này chưa có. Tạo hồ sơ và chạy lại với lý do, 111/111 qua, 6,62 s |
| 5 · Chromium | Chọn hoa, ghi chú, khóa mốc chưa đạt, mở lại, bỏ nháp, đọc trực tiếp IndexedDB | Playwright hoàn thành 1/1 trong 67,702 giây. Chế độ `--review` trên phần mềm. Runner ghi **UNVERIFIED**, exit 2 |
| Chọn bộ kiểm | Cabin, bể, máy ảnh, tệp hiện hành | 4/4 qua trong Node |
| Tĩnh | TypeScript, ESLint phần mã và test thay đổi, build Vite | Qua. Vite vẫn cảnh báo chunk lớn |

Theo khóa tệp và tên ca, 461 ca Vitest khác nhau trong 20 tệp có kết quả cuối qua. Tổng này loại các lần chạy trùng và giữ kết quả ban đầu ở bảng trên. Không suy ra các phần khác đều qua. Không chạy toàn bộ tệp browser đã sửa. Đã kiểm luồng trực tiếp trên build riêng, không tính như PASS của runner.

Báo cáo `cabin14` ghi 6 lượt, trong đó 2 lượt lỗi ở trên. 572 kết quả unit đạt có tính lặp. Ca trình duyệt chỉ dùng rà soát. Chưa có tệp hàng đợi phần cứng từ các lượt có lọc này. Khi có Chromium trên GPU thật, kiểm lại ca tường kỷ niệm bằng lệnh bên dưới bỏ `--review`, sau đó đối chiếu P2 trước khi xét phát hành.

### Đối chiếu 11 tiêu chí

Các dòng dưới ghi phần đã thấy trong phiên và phần còn thiếu trước nghiệm thu. Xem [điều kiện gốc](../../../phases/14-cabin-overhaul.md) và [giới hạn kỹ thuật](../../KNOWN_ISSUES.md).

| CAB | Đã kiểm | Chưa xác nhận |
|---|---|---|
| 01 | [Phòng ban ngày](desktop-after-room.webp), [đèn ban đêm](desktop-V6-bedroom.webp), bóng nếp rèm | Độ ổn định của bóng và bụi khi di chuyển trên GPU thật |
| 02 | [Mưa trên kính](mobile-V5-sill.webp), [radio](mobile-V5-radio.webp), [uống ở ghế](mobile-V2-drink.webp), vén rèm và khép lại | Cảm ứng kéo dài, va chạm ở mọi góc quay |
| 03 | [Lửa](desktop-V6-hearth.webp), [chăn trên sofa](desktop-V6-sofa.webp), diễn biến nhiệt trong bộ kiểm fixtures | Độ mượt ở góc lò trên máy thật |
| 04 | [Bể ngày](desktop-V2-aquarium.webp), [bể đêm](mobile-V6-aquarium.webp), [camera theo cá](desktop-V6-follow.webp), điều khiển tự ẩn | Mọi đàn cá, độ trễ chọn khi chạm nhanh |
| 05 | [Chế biến](mobile-V6-cook.webp), [bày](mobile-V2-plated.webp), [ngồi ăn](mobile-V2-meal.webp), giao dịch và nâng cấp save | Chưa quay đủ tám món trên từng máy hoặc dùng save cá nhân |
| 06 | [Hẹn giờ](mobile-V6-bed.webp), [thức dậy](mobile-V6-wake.webp) | Hẹn 5 và 15 phút, tab nền, loa thật |
| 07 | [Truyện](mobile-V2-story.webp), [album](mobile-V5-album.webp), quay về ghế sau khi đóng sách | Đọc toàn bộ từng trang bằng 11 ngôn ngữ |
| 08 | [Bảng màu](mobile-V6-palette.webp), [màn nhỏ](mobile-V2-compact-style.webp), kiểm giá trị lưu | Toàn bộ tổ hợp màu và đồ đã di chuyển |
| 09 | [Ảnh trên tường](desktop-V6-pinned-wall.webp), [hoa và ghi chú](mobile-V2-wall.webp), tên bài sau khi mở lại album | Nghiệm thu phần cứng của ca trình duyệt, mọi mốc của save lâu năm |
| 10 | Sáu tuyến mô phỏng mèo và kiểm khung di chuyển, xem nhật ký bên dưới | Video liên tục mọi hành vi tự phát, đồ di chuyển khi mèo nhảy |
| 11 | [Trong nhà](mobile-V2-compact.webp), [mở rộng](mobile-V2-compact-open.webp), [ra hiên](mobile-V2-porch.webp), các thời điểm và thời tiết | Giông trực tiếp, Android và iOS thật |

### Lệnh đã dùng

```bash
export PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/slow-life/system-browsers
npm run test:plan -- --session cabin14 --base 27636e7 --task phase --scope world,cooking,memories,companion,scene --baseline --perf P2 --route cabin --conditions cloud14 --workers 1
npm run test:plan -- --session cabin14 --base 27636e7 --task phase --scope world,cooking,memories,companion,scene,cabin,aquarium --perf P2 --route cabin --conditions cloud14 --workers 1
cabin_units() {
  local suites=() file
  for file in "$@"
  do
    suites+=(--suite "tests/unit/$file.test.ts")
  done
  npm run test:targeted -- --session cabin14 --workers 1 "${suites[@]}"
}
cabin_units fixtures cooking migration cat-bond cat-navigation swim memories album-profile i18n lakeside
cabin_units fixtures input environment weather graphics lakeside i18n
npm run test:targeted -- --session cabin14 --workers 1 --suite tests/unit/graphics.test.ts --name VA-04 --reason 'Restore full refresh on horizontal translation and partial lake in Low cabin'
cabin_units cat-interaction cat-model inventory save fishing audio
# Sau khi thêm hồ sơ còn thiếu
args=()
for file in cat-interaction cat-model inventory save fishing audio
do
  args+=(--suite "tests/unit/$file.test.ts")
done
npm run test:targeted -- --session cabin14 --workers 1 "${args[@]}" --reason 'Add evidence report referenced from handover before running companion, pantry and audio checks'
node --test --test-name-pattern='^14 cabin|^13[.]2 camera|^module suites and smoke' scripts/test-strategy.test.mjs
npm run typecheck
node_modules/.bin/eslint --max-warnings 0 $(git ls-files -mo --exclude-standard | grep -E '\.(tsx?|mjs)$')
npm run build -- --outDir ../after14 --emptyOutDir
npm run test:targeted -- --session cabin14 --workers 1 --suite tests/browser/memory-album.spec.ts --name "14 pins" --review
npm run test:report -- --session cabin14
```

## Nhật ký rà soát

- Mở cabin lần đầu thấy hai mép rèm giao nhau khi đã vén. Đầu vải đi quá tâm khiến phép chọn phía theo tọa độ bị đảo. Ràng buộc từng mép theo tấm vải. Kiểm bằng ảnh và ca mở → khép → mở, giữ khoảng trống hơn 1,5 m mỗi bên tâm khi vén. Loại mẫu đo thử có lỗi rèm.
- Ban đầu HUD còn có thể thu sát tường ngoài. Dùng ranh giới phòng, tách nút mở rộng và kiểm lại cửa, hiên, hông, sau nhà. Ở 568 × 320, các ô dụng cụ và nút mở rộng đều 44 × 44 px. Khi mở, nút ở (262, 209), hàng dụng cụ bắt đầu tại y = 254. Có 1 px cách giữa hai vùng chạm. Ở 844 × 390 và 1280 × 720, HUD trở lại ngoài hiên. Thử cửa ở ngay trong cung quét bị từ chối đúng. Lùi ra khoảng trống mở được.
- Tách nguồn sáng đèn hiên, đèn phòng và đầu giường. Đổi độ nhám và vân vải trên vật liệu sẵn có. Kiểm độ sáng mặt bàn, họa tiết chăn và ánh lửa khi ngả người. Đóng sách ở ghế cửa sổ giữ tư thế. Đổi điểm chạm cho tay nắm kính và đèn đầu giường. Không đánh giá độ mượt 60 Hz bằng ảnh tĩnh.
- Thử riêng mô phỏng mèo ở 60 bước/s, tối đa 22 giây mỗi cảnh. Quan sát đánh hơi ở bếp sau 5,7 giây, lắng nghe cạnh cửa sổ sau 10,8 giây, giẫm trên thảm sau 5,1 giây, sưởi bên lò sau 7,1 giây. Ở giường, mèo nhảy, nằm cuộn, ngủ rồi nhảy xuống khi người rời chăn. Không có bước đi bộ ngoài vùng `catGround` trong sáu tuyến thử, kể cả mở cửa cạnh lò. Chưa quay trọn mọi hành vi tự phát của mèo hoặc mọi bố cục đồ dời chỗ.
- Mô phỏng ngắm cá ở tỉ lệ 844/390 cho góc nhìn 35,28° → 17,30° sau 45 bước 1/30 giây → 35,28° khi cá rời bể và bật giảm chuyển động. Máy quay giữ x = 3,28 ngoài kính. Dùng cả bốn giá trị bố cục. Giới hạn đo không bao quát mọi góc vây của từng biến thể.
- Trên SwiftShader có lúc ghi món còn đang chờ ở lần chuyển sang bể. Đã tách việc chờ ghi khỏi số khung hình và lấy lại cảnh bể. Kịch bản cũ cũng đã chuyển khỏi sách trước khi tải xong. Chờ DOM thật trước khi ghi tiếp. Chỉ dùng các đoạn đã xem, giữ riêng kết quả kiểm logic giao dịch và hình ảnh.
- Hai lỗi TypeScript ở lượt đầu liên quan tới texture có thể rỗng và số tham số mock bếp. Đã sửa rồi chạy lại typecheck và ESLint. Kiểm bổ sung đường đọc v7, ID album, cá cụ thể, tồn kho sai và giao dịch bị hủy. Chưa thử phục hồi từ tệp của người chơi trên thiết bị thật.
- Báo thức một phút thực trên mobile đêm. Từ nhấn Nhắm mắt tới khi kịch bản đọc được “Thức dậy” mất 65,856 giây trên máy render phần mềm. `farmClock` từ 5 lên 10 theo các bước mô phỏng được chạy, không cộng thời gian chờ. Đây là độ trễ quan sát gồm cả phần dựng khung chậm. Không đo riêng thời điểm phát chuông. Chưa chờ đủ hai mức 5 và 15 phút hoặc xác minh loa thật.
- Radio trong mưa phát **Peace**. Khung ảnh in có dòng “Nhà gỗ · 01/01/2027 · 14:00 · Mưa · ♫ Peace”, ảnh xuất hiện trong album. Lần chọn ảnh quá sớm khi bìa album đang mở chưa bật ghim. Kiểm lại trên desktop lúc 21 giờ sau khi bìa đã mở. [Ảnh đã ghim](desktop-V6-pinned.webp) giữ tên bài **Peace** khi đọc lại từ album. Nút ghim trả về `aria-pressed=true` và [ảnh xuất hiện trên tường](desktop-V6-pinned-wall.webp).
