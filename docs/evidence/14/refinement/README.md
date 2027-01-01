# Cabin Overhaul · Sau review PR #59

Đối chiếu với lần đầu `4a045cb`. Đo chi phí với nền trước Phase 14 trên main `27636e7`. [Phạm vi](../../../../phases/14-cabin-overhaul.md) · [Cách chơi](../../../PLAYING.vi.md#trong-nhà-gỗ--phase-14) · [Lượt đầu](../README.md) · [Thư viện hai khung nhìn](../review.html)

**Development PARTIAL · Release UNVERIFIED**. Đã sửa những lỗi tái hiện trong đợt kiểm này. Chủ dự án cho phép merge sau tự đánh giá. Cần kiểm phần cứng trước khi nghiệm thu phát hành.

[Video cảm ứng giả lập 844 × 390](review-mobile.mp4) · [Video desktop 1280 × 720](review-desktop.mp4)

## Ghế cạnh cửa sổ

| Khi nhận phản hồi | Sau sửa cùng góc mưa |
|---|---|
| ![Nút hai hàng, vùng chạm giao nhau](../mobile-V5-sill.webp) | ![Một hàng có nhãn](mobile-seat.webp) |
| ![Khép rèm và mở kính](mobile-window.webp) | ![Ba đồ uống cùng một nhóm](mobile-drinks.webp) |
| ![Phím tắt trên desktop](desktop-seat.webp) | ![Cacao sau khi mở kính](desktop-drink.webp) |

Tại 844 × 390, hai hàng cũ giao nhau khoảng 2 px. Thanh mới đặt **Cửa sổ**, **Đồ uống**, **Đọc sách**, **Chụp ảnh** và **Đứng lên** trên một hàng. Chỉ mở một menu. Có thể đóng bằng cách chọn lại, chạm ra ngoài, nhấn Esc hoặc để HUD tự ẩn. Nút radio ở góc trái dưới, nút vuốt mèo ở bên phải khi mèo đến. Dùng Shift+Tab để đi lùi ngay cả khi gán Tab cho máy ảnh.

Đo từ DOM của ghế thật với stylesheet production, nạp phông và thay chuỗi bằng các danh mục trong game. Mỗi khung thử 11 ngôn ngữ ở ba trạng thái đóng, mở cửa sổ và mở đồ uống. Kích thước thử gồm 568 × 320, 667 × 375, 844 × 390, 915 × 412, 932 × 430 và 1024 × 512. [198 tổ hợp](layout.json) giữ một hàng, vùng chạm từ 44 px, không cắt chữ, không chạm lấn hoặc tràn khung. Kiểm hình chữ nhật và tâm nút bằng `elementFromPoint`. Mẫu đo dùng thanh radio mặc định, không có mèo ngồi cạnh. Kiểm riêng thao tác chạm tiếng Việt trên React thật ở bốn cỡ.

## Hình ảnh và cử động

| Trước khi sửa | Sau khi sửa |
|---|---|
| ![Rèm che ảnh](old-pin02.webp) | ![Đủ 5 kẹp khi khép rèm](pin02.webp) |
| ![Gạch và táo đổi màu cùng cây](old-dye02.webp) | ![Giữ màu gạch và quả](dye02.webp) |
| ![Xẻng xuyên trứng](old-spatula.webp) | ![Đỡ bên dưới khi cuộn](mobile-cook.webp) |
| ![Ngón tay lộ qua mặt đĩa](old-plate.webp) | ![Hai tay nâng theo độ nghiêng](mobile-meal.webp) |
| ![Chăn cũ](old-sofa02.webp) | ![Mép chăn mới](mobile-blanket.webp) |
| ![Bờ sỏi bị ép](../mobile-V2-aquarium.webp) | ![Mặt đá và cây bên phải](mobile-aquarium.webp) |

- **Ánh sáng và vật liệu** · [Mở rèm](sun01.webp) và [khép rèm](sun02.webp) vào chiều muộn. Vệt sáng trên sàn thu lại theo độ mở rèm và vị trí kính. Khi giảm chuyển động, chốt và khung kính về cùng vị trí ngay. Mã màu theo từng nhóm đỉnh tách [màu mặc định](dye01.webp) khỏi thay đổi cây, gốm, tranh và sofa, giữ cùng số mẻ vẽ. Dây ảnh treo trước nếp vải khi [mở](pin01.webp) hoặc đóng. [Nhìn từ hiên](pin03.webp) thấy mặt rèm sau kính.
- **Bếp và bàn** · Xẻng đỡ bên dưới một cuộn trứng, [bày ba phần](mobile-plated.webp). Lời hướng dẫn nằm cùng thẻ kết quả. Dùng hai điểm tựa theo góc đĩa. Từ một trứng cuộn có sẵn trong hồ sơ thử, nấu thêm một, ăn xong còn một. So tiếp [xẻng](desktop-cook.webp), [bày](desktop-plated.webp) và [nâng đĩa](desktop-meal.webp) trên desktop.
- **Bể** · Đá giữ thể tích, cây thấp dần về bên phải. Nâng riêng đỉnh đá đỡ bụi cây ở chỗ bỏ lũa. [Toàn cảnh](desktop-aquarium.webp) và [theo cá](desktop-follow.webp). Đã thao tác cho ăn, gõ kính, xác nhận chuyển trạng thái theo cá và ẩn HUD ở cả hai khung.
- **Nghỉ** · [Sofa](desktop-sofa.webp) và [giường](mobile-bed.webp) ẩn các nút chạy, nhảy và cần di chuyển khi nghỉ. Điều khiển khi nhắm mắt giữ tiêu điểm ở **Thức dậy**, trả về **Nhắm mắt** khi mở mắt hoặc hết giờ. Báo thức dùng bộ đếm thời gian riêng. Kiểm mốc một phút bằng đồng hồ giả của Playwright. Trạng thái báo chỉ hiện một lần.

| Vải lanh | Nhung |
|---|---|
| ![Lanh](mobile-linen.webp) | ![Nhung](mobile-velvet.webp) |
| **Lụa** | **Len** |
| ![Lụa](mobile-silk.webp) | ![Len](mobile-wool.webp) |

Ảnh và video lấy từ bản production trong Chromium ở mức Thấp. Mỗi lượt dùng hồ sơ trình duyệt riêng, đặt camera và cấp nguyên liệu, cá, mèo, ảnh chỉ trong phiên chụp. Không đưa dữ liệu thử vào game. V4 và V5 ghi trước sửa phím giường, Shift+Tab và đỉnh đá. V2 và V6 dùng bản sau sửa. Video ghép trực tiếp các khung hình screencast, chọn các mốc nấu, ăn, uống, bỏ thời gian chờ và đổi góc, phát 7 khung nguồn mỗi giây, không có âm thanh. Tốc độ video không thể hiện FPS.

## Kiểm đúng phạm vi

Phiên `cabin59fix`, base `4a045cb`, tách với [kết quả Phase 14 lần đầu](../README.md). [Sổ lệnh và kết quả](checks.json) ghi cả lượt lỗi. Dùng `npm run test:plan -- --session cabin59fix --base 4a045cb --task fix --scope cabin,cooking,memories,companion,aquarium --perf P1 --route cabin --conditions cloud14 --workers 1`. Kế hoạch sau diff là T2 Extended, P2 do ánh sáng và shader. Theo yêu cầu chỉ kiểm phần thay đổi và luồng ảnh hưởng. Không chạy full regression, changed, delta hoặc release suite.

Dùng `npm run test:targeted -- --session cabin59fix --workers 1 --suite <tệp> --name "<bộ lọc>"` riêng từng bộ lọc.

| Tệp | Tên lọc | Ca khác nhau đạt |
|---|---|---:|
| tests/unit/cooking.test.ts | Cabin 14 | 4 |
| tests/unit/fixtures.test.ts | Cabin 14, cuff | 7 |
| tests/unit/graphics.test.ts | Cabin 14 | 2 |
| tests/unit/lakeside.test.ts | Cabin 14, 11.7 window lens, 11.7 walk from bed, tea clears the glass | 13 |
| tests/unit/i18n.test.ts | catalogue | 2 |
| tests/unit/swim.test.ts | Cabin 14 | 2 |
| tests/unit/cat-interaction.test.ts | one seat gesture | 1 |
| tests/unit/memories.test.ts | 14 captures | 1 |
| tests/browser/lakeside.spec.ts | 14 bed, 14 seat, remapped, Mouse Look releases | 6 |

`npm run typecheck`, ESLint với `--max-warnings 0` trên tệp TS/TSX đổi, `npm run build` và `git diff --check` đạt. Vite vẫn cảnh báo chunk lớn. `npm run test:report -- --session cabin59fix` ghi 23 lượt, tổng 221,418 giây cho runner, 18 PASS, 4 FAIL, 1 UNVERIFIED. 34 kết quả unit gồm hai ca bể chạy lại sau khi nâng đá. Có 32 ca unit và 6 ca trình duyệt khác nhau đạt trong các lượt đã chọn.

- Bộ lọc đầu dùng dấu gạch đứng nên không chọn được ca nào. Lượt sau gặp khóa preview của tiến trình đã kết thúc. Đã tách bộ lọc, xác nhận PID ở trạng thái zombie rồi dọn khóa tồn.
- Lô ba ca trình duyệt được hoãn sang phần cứng. Tách fixture DOM bàn phím theo giường và ghế để kiểm có mục tiêu trên Cloud. Lần đầu tiêu điểm không về đúng nút sau khi thức. Đã chuyển trả tiêu điểm trước khi gỡ lớp che. Lượt ghế trong khi sửa bị runner loại vì mã thay đổi. Lập kế hoạch lại, kiểm giường 1/1 và ghế 2/2 đạt. Giữ các trạng thái ban đầu trong sổ lệnh.

## Low · So với main trước Phase 14

[360 mẫu thô](cost.json) · [Cách đo](../sample.md). Giữ mẫu nền trên main. Lấy lại 30 khung mỗi góc ở bản sửa trong một lượt riêng sau khi quay. Dùng Chromium SwiftShader, V2, DPR 1, không chạy test song song khi đo. Mỗi hàng gộp tính trên 90 khung cho từng bản. Heap là bộ nhớ JS có thu gom rác. Chưa đo VRAM hay nhiệt độ.

| Khung / góc | FPS | ms p50 | ms p95 | Lệnh vẽ | Tam giác | Heap p50 MiB | Heap đỉnh MiB |
|---|---:|---:|---:|---:|---:|---:|---:|
| mobile · phòng | 0,824 → 0,798 | 1 208,2 → 1 233,2 | 1 399,9 → 1 449,9 | 77 → 76,2 | 816 226 → 783 645 | 78,86 → 47,5 | 83,53 → 78,91 |
| mobile · cửa sổ | 0,908 → 0,938 | 1 091,6 → 1 041,6 | 1 283,2 → 1 216,7 | 68,2 → 67,4 | 805 573 → 777 136 | 43,2 → 44,24 | 46,9 → 44,87 |
| mobile · lò | 0,975 → 0,962 | 1 008,3 → 1 000,0 | 1 199,9 → 1 233,3 | 68,3 → 65,4 | 802 038 → 773 025 | 43,72 → 44,42 | 45,4 → 45,12 |
| mobile · **gộp** | 0,898 → 0,893 | 1 100,0 → 1 116,5 | 1 316,7 → 1 399,9 | 71,2 → 69,7 | 807 946 → 777 935 | 43,8 → 44,38 | 83,53 → 78,91 |
| desktop · phòng | 0,504 → 0,465 | 1 958,2 → 2 116,6 | 2 199,9 → 2 416,5 | 74 → 73,2 | 807 531 → 774 950 | 58,23 → 55,29 | 62,96 → 59,91 |
| desktop · cửa sổ | 0,528 → 0,576 | 1 775,0 → 1 733,2 | 2 716,5 → 1 883,3 | 65,2 → 62,5 | 800 861 → 755 107 | 43,13 → 44,34 | 44,71 → 44,84 |
| desktop · lò | 0,535 → 0,604 | 1 783,2 → 1 616,7 | 2 599,8 → 1 883,3 | 67,6 → 64,2 | 802 066 → 772 946 | 44,81 → 43,79 | 45,27 → 44,49 |
| desktop · **gộp** | 0,522 → 0,541 | 1 866,5 → 1 766,5 | 2 583,3 → 2 283,3 | 69,0 → 66,6 | 803 486 → 767 668 | 44,81 → 44,36 | 62,96 → 59,91 |

Gộp ba góc, số lệnh vẽ và tam giác đều giảm. FPS mobile thấp hơn 0,6%, p95 tăng 83,2 ms. Trên desktop, FPS gộp tăng 3,6% nhưng riêng góc toàn phòng giảm 7,7%. Không kết luận xu hướng trên GPU từ một lượt render phần mềm. Toàn bộ JS và CSS dưới assets của Vite sau gzip từng tệp mức 9 tăng từ 771 888 lên 794 458 byte. Đã so nội dung bản đo với build của bộ kiểm, kiểm từng mẫu nền khớp bản ghi trước Phase 14. Lượt đo mới từ 12:17 đến 12:25 UTC ngày 01/01/2027, gồm khởi động và chụp ảnh. Đã giải mã 44 WebP và hai MP4, kiểm chuyển chế độ desktop và mobile trong thư viện.

Đây là phép đo chẩn đoán. Chưa kiểm P2 trên GPU thật, nhiệt, pin, độ trễ đa chạm, chuông trên loa điện thoại hoặc vòng đời tab nền. Chưa thử đủ mọi bố cục đồ đạc và tổ hợp mèo với vật cản, hay xác nhận câu chữ với người bản ngữ. Còn giới hạn kính và bóng cục bộ ghi trong [Known issues](../../../KNOWN_ISSUES.md#d173--cabin-overhaul--partial). Giữ world v8, không đổi migration trong lượt sửa này.
