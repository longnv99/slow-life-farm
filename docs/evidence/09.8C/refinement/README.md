# 09.8C · Thức giấc, chuyển giao và chi phí khởi động

**VA-08C PARTIAL** · [Mở phòng duyệt](review.html) · [Chi phí](performance.md) · [Waterfall](timeline.md) · [Kiểm thử theo ID](tests.md) · [Snapshot](snapshots.json) · [Hash](SHA256SUMS)

**Development Acceptance** đang chờ chủ dự án đánh giá chuyển động, cảm giác điều khiển và âm. [D125](../README.md) là hồ sơ lịch sử. Runtime 5e9a0da, cập nhật kiểm thử ở 936cc5e, dựa trên 8a97960 của nhánh PR #14. Chưa mở bước tiếp theo.

**Release Acceptance** chưa đạt. Giữ nguyên [hàng đợi D125](../hardware.json) và [hàng đợi riêng](hardware.json) của lần tinh chỉnh. Không dùng SwiftShader để công nhận GPU, cảm ứng thật hay độ trễ thiết bị.

## Đọc clip

Video trái dùng lại hồ sơ D125. Phần lớn đã thu ở 1b55f3e, tap ở 295ba48. Bảng startup đo lại đúng 7e9d76d. Không gán phép đo cho clip cũ. Video phải dùng build production mới. Ảnh OFF được thu riêng ở B và C. Cả hai PNG gốc cho cùng SHA-256 48b1c429183cb84852cda2731e2f0cc90a24c6594a05e3f7ab38c1e3f098705b, nên hai ô dùng chung một WebP lossless. Tất cả là Chromium trên SwiftShader, Low, DPR 1. Không có bản ghi GPU thật hay track âm thanh.

| Nội dung | Trước | Sau | Cách xem |
|---|---|---|---|
| Mở mắt đến bước đầu | [Full](../full.mp4) | [Full](full.mp4) | V2 854 × 480, cận tay, ngồi, đứng và handoff có điểm chọn riêng. |
| Skip | [Tap](../tap.mp4) | [Tap](tap.mp4) | Chạm nút sau 2,5 s. Clip C gửi ba tap khi timeline đứng, AudioContext không có. |
| OFF | [B](off.webp) | [C](off.webp) | Cùng tư thế đứng, HUD hiện trước bước mô phỏng. Kiểm frame ban đầu bằng trace, không suy ra thời gian từ ảnh. |
| Cảm ứng | [Touch](../touch.mp4) | [Touch](touch.mp4) | V5 844 × 390, ngắt giữa lúc ngồi dậy. |
| Đêm | [Night](../night.mp4) | [Night](night.mp4) | V6. Giữ Space, bấm W rồi nhả, không ép giờ ngày. |
| Giảm chuyển động | [Steady](../steady.mp4) | [Steady](steady.mp4) | Mắt đứng, chỉ thay độ sáng. |
| Nghỉ H06 | [Rest](../rest.mp4) | [Rest](rest.mp4) | Gửi delta nhìn qua Input, dùng E sau khi quay về gối. |
| Thời gian thực | [Live](../live.mp4) | [Live](live.mp4) | Hai điều khiển riêng. [Log C](live.json) tính thời gian theo document. |

Các clip trừ live dùng scene thật với bước thời gian do script cung cấp. C dùng 12 mẫu/s cho full và 8 mẫu/s cho các tình huống ngắn. Bản cũ lần lượt 15 và 12. Clip có thể lệch ở thời điểm nhập liệu, tạm dừng và frame cuối. Phòng duyệt đồng bộ theo giây, cận tay chỉ phóng khi xem. Video realtime dùng bộ ghi Playwright có chi phí riêng. Ghi hình theo từng bước không chứng minh game đạt tốc độ phát trên máy. Không dùng FPS dựng làm chuẩn nghiệm thu.

## Đường dữ liệu

PlayRequest giữ session và wake ngoài React. Đọc writer và world song song với tải chunk. Khóa, pendingCatch, savingCatch, thay thế và lỗi vẫn chặn. WebGL phải có main frame còn hợp lệ. OFF có thể vẽ góc đứng ngay, kiểm lại lối thoát trước khi mở HUD. Nếu điều kiện chưa đủ, giữ cổng. Bỏ qua hoặc kết thúc tự nhiên đặt pose, reset mắt và rig, xóa input và dừng âm vải trước khi gắn điều khiển. Không tiêu thụ delta hoạt cảnh vào FixedLoop. Không tự yêu cầu Pointer Lock.

[Kiểm phiên có lưu](safety.json) trên Chromium dùng thế giới v6 mở rộng, 600 giây hoạt động, FarmClock 1.200, revision 17 và kho có trứng. So toàn bộ object lúc ready, chạm chăn, mất WebGL ở giây 2,45, khôi phục, Skip và sau cặp pagehide/pageshow persisted giả lập cùng P07. Extension thực sự làm mất context WebGL trong Chromium. Mọi mốc đều bằng dữ liệu ban đầu, 0 lệnh put/add/delete/clear, không Pointer Lock. P07 đưa về (0,0), đúng một start và một complete. Đây là kiểm tra thủ công theo bước, không cấp PASS cho ca D108 có deadline riêng. Chưa thử bfcache vật lý hoặc mất GPU phần cứng. Các unit farm-session kiểm thêm tình huống lỗi ghi quyết định cá và xung đột revision bằng repository trong bộ nhớ.

## Quỹ đạo và chăn

| Giai đoạn | Điều cần quan sát ở C |
|---|---|
| Nằm và mở mắt | Gối và trần theo neo cabin cũ. Độ tối về 0 sau 0,94 s thay vì 1,08 s. Chế độ giảm chuyển động vẫn dùng 0,85 s với mắt đứng yên. |
| Nhìn xuống | Bắt đầu liếc ở 0,48 s. Từ 1,04 s mắt hạ dần, đầu dịch về trước tối đa 22 mm và hạ 14 mm khi dồn lực lên hai tay. |
| Tiếp cận và chạm | Tay trái khởi hành trước 40 ms. Cả hai về mép chăn ở 2,31 s. Giữ solver hai đoạn 305 và 270 mm, cùng rig, không đổi tỉ lệ bàn tay. Bù độ cong đầu ngón khi gập. |
| Đẩy và nhả | Lún cục bộ tối đa 11 mm, giữ 70 ms trước khi trượt. Đẩy 18 cm về phía chân. Nếp chính nhô 52 mm kèm độ nâng tạm tối đa 14 mm, xẹp dần đến 3,44 s. Rút tay từ 2,92 s, hết ở 3,47 s. Giữ nguyên vị trí đã đẩy. H06 vẫn dùng đường cũ không có lún lòng bàn tay. |
| Ngồi và xoay | Mắt tìm phía cửa kính từ 2,69 s. Đầu nâng từ 2,72 s, xoay người theo từ 2,89 s. Mắt đi trước thân để giảm cảm giác cả người chạy trên ray. Không di chuyển sofa hay nâng tầm mắt để giả vờ nhìn thấy thêm mặt hồ. |
| Đứng | Chuyển trọng tâm từ 3,77 s, hơi chúi trước khi duỗi gối từ 4,08 s. Mắt khớp EyeMotion ở 5 s, ưu tiên lối đi hợp lệ nếu có vật cản. Giữ hướng quay YXZ, không roll, không đổi FOV, không rung ngẫu nhiên. |

[Đo B](contact-B.json) · [Đo C](contact-C.json) · [Mã đo](contact.mjs). Dùng sai phân với bước 0,1 ms tại ranh giới và hai phía cách 1 ms. Các đoạn dùng ease bậc năm, đạo hàm bậc một và hai ở đầu mút bằng 0. Các đoạn chồng nhau nên vận tốc tổng tại một mốc không nhất thiết bằng 0. Đỉnh xấp xỉ ở lưới 120 Hz trên lối mặc định giảm từ 1,239 xuống 1,197 m/s và từ 3,969 xuống 3,425 m/s². Đỉnh vận tốc góc giảm từ 1,450 xuống 1,398 rad/s và gia tốc góc từ 3,331 xuống 3,096 rad/s². Có thêm mẫu 15/24/30/60 Hz. Kiểm 30/60/120 Hz là tính toán, không xác nhận tốc độ màn hình.

Điểm mù của kiểm cũ là chỉ bắn tia từ một trong 13 đỉnh. Ở đây xét mọi đỉnh bàn tay, cẳng tay và ống tay mỗi 10 ms từ 1,63 đến 3,49 s. So Y với mặt tam giác chăn theo tọa độ XZ bằng nội suy trọng số barycentric. Mỗi tay 3.360 đỉnh. Khe nhỏ nhất B trái −0,672 mm, phải +0,280 mm. C trái +1,107 mm, phải +1,380 mm. Cẳng tay và tay áo không có đỉnh chiếu vào vùng lưới chăn trong mẫu đo. Khoảng cách vai–khuỷu và khuỷu–cổ tay giữ 0,305 / 0,270 m. Không coi đây là chứng minh va chạm liên tục giữa mọi cặp tam giác hay mọi FOV. Mặt đệm vẫn giữ hình học ban đầu, biến dạng giới hạn ở mép trên, không mô phỏng vải toàn phần.

Khi dt rất lớn, presentation có thể lấy mẫu ở 2,57 s hoặc 3,96 s trước khi theo kịp. Nếu tổng đã từ 7 s thì không chèn mốc ngồi nữa. Có tối đa hai bước trung gian, không giới hạn bằng timeout giả. Có thể mất các nhịp khác, vượt 5 s thực hoặc mất thêm nhiều giây khi một frame vốn đã chậm. Skip và OFF ưu tiên trước các mốc bù. Không đưa phần thời gian này vào FixedLoop.

## Hình và âm

Giữ ánh sáng theo V2, V5 và V6, cửa kính, vật liệu, đèn, lửa và đồng hồ hiện có. Không tạo bình minh hoặc thêm bộ lọc màu. Cùng tín hiệu áp chăn kích hoạt rustle một lần nếu mixer đang phát. Nút Skip ngắt ngay nhánh vải. Âm mưa dưới mái dùng air.cover, mưa ngoài trời dùng exposure, lửa theo fixture và độ ấm. Âm nền còn phụ thuộc thao tác mở thiết bị và cấu hình của người chơi. Không ép mở audio, không thay mix dựa vào video câm. Cần nghe thật cường độ ambience lúc mở mắt, tiếng vải, mái và lửa trên loa và tai nghe.

## Tái lập chẩn đoán

Chạy trong checkout có sẵn dependencies đúng lockfile và Chromium tương thích. Dùng một worker, lần lượt từng lệnh, không chạy song song preview, D108 và ghi hình. Các đường dẫn tính từ thư mục gốc. Đặt PLAYWRIGHT_BROWSERS_PATH như hệ thống của máy. Trên Cloud dùng Python subreaper bao lệnh chạy Chromium để thu tiến trình con khi kết thúc.

```sh
p=docs/evidence/09.8C/refinement
for rev in 1256eb4 7e9d76d; do
  mkdir -p test-results/$rev
  git archive "$rev" src public index.html package.json vite.config.ts tsconfig.json | tar x -C test-results/$rev
  (cd test-results/$rev && ../../node_modules/.bin/vite build)
done
npm run build
node "$p/start.mjs" 1256eb4 7e9d76d C
node "$p/detail.mjs" 1256eb4 7e9d76d C
node "$p/start.mjs" 1256eb4-detail 7e9d76d-detail C-detail
node "$p/contact.mjs" B
node "$p/contact.mjs" C
node "$p/safety.mjs"
node "$p/replay.mjs" before
node "$p/replay.mjs" after
for mode in full touch tap steady night rest; do
  node "$p/replay.mjs" "$mode"
  rate=8
  if [ "$mode" = full ]; then rate=12; fi
  ffmpeg -framerate "$rate" -i "test-results/$mode/%d.png" -pix_fmt yuv420p -c:v libx264 -crf 16 -movflags faststart "test-results/$mode.mp4"
done
node "$p/live.mjs"
ffmpeg -i test-results/live.webm -pix_fmt yuv420p -c:v libx264 -crf 18 -movflags faststart test-results/live.mp4
```

Các lệnh trên tạo dữ liệu thô trong test-results. Dùng thư mục mới để tránh trộn đuôi của hai chuỗi frame. Hai ảnh OFF lấy từ 0.png sau khi đã gắn HUD, chuyển WebP lossless. So chi phí theo gl.info có reset trước callback R3F của từng bước, cộng cả pass gương nếu có. Không dùng thời gian của bước dựng clip làm benchmark. Lượt đo chi tiết dùng plugin Vite chèn mark vào build tạm. Không import công cụ vào ứng dụng.

## Quan sát khi phát lại

Trong clip full, mắt ở (1,35013 / 2,12823 / 8,50994) lúc 4,917 s. Hai frame 5 s và ngay sau đó cùng ở (1,35 / 2,13 / 8,51), yaw 0,266902 và pitch −0,085. W tiếp tục đưa mắt về Z 7,722. Ở đoạn cận quan sát thấy hai cánh tay đi cùng mép vải, cổ tay giữ hướng, tay rời khung khi máy ngẩng. Cửa kính nằm phía trước lệch trái, sofa và hiên vẫn che một phần hồ. Hình realtime khác rõ. Với chi phí ghi hình, H17 bắt đầu ở 14.511 ms, chốt ở 23.582 ms, HUD gắn lúc 23.640 ms. Thấy lớp tối, tay ở chăn rồi chuyển sang đứng, thiếu các nhịp mở mắt và ngồi. Mẫu dự phòng cho phép nhìn thấy động tác đẩy ở lần này, chưa đủ để giao duyệt độ mượt. Cần xem lại ở tần số thực.

Khung bìa bên trái dùng ảnh touch.webp của D125. Khung bên phải lấy từ frame 30 của full mới, giây 2,5. Phát cả hai từ đầu để so thời gian. Trong touch ở mốc 3 s, timestamp vẫn 3 s qua hai mẫu ngắt và tiếp tục, rồi tiến 3,125 s. Trên night sau Skip và giữ Space, Y quanh 2,13 m và W đưa Z từ 8,51 xuống 7,70 m. H06 đi hết chu kỳ amount 0 → 1 → rời giường. Các clip đều giữ một lần kết thúc, revision chưa có ở nông trại mới, toàn bộ farm và clock khớp trước tick chơi.
