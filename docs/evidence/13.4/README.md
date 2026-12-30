# 13.4 · Đèn ngoài trời và thường xuân

**9/9 ca unit được chọn đạt.** Bản production dựng thành công. Chỉ kiểm phần thay đổi trên nền `80a7843` sau PR #50. Mã thực thi tại `51ecd8f`. [Tiêu chí](../../../phases/13.4-cozy-lantern.md) · [Quyết định](../../DECISIONS.md#d167) · [Thư viện ngoại tuyến](review.html) · [Dữ liệu 12 cặp](cost.json).

Tải thư mục này và mở `review.html` trong trình duyệt. Chọn Desktop High hoặc Mobile Low, kéo vạch giữa để xem ảnh trước và sau ở cùng góc. Mục **Chi phí kết xuất** bên dưới ảnh hiện số liệu của góc đang xem.

| Hiên nhìn từ nhà vào ngày mưa | Cửa sổ nhìn từ bậc hiên |
|---|---|
| [![Trong nhà](after/desktop-inside.webp)](after/desktop-inside.webp) | [![Ngoài hiên](after/desktop-full.webp)](after/desktop-full.webp) |
| **Đèn hiên, cầu và lối ra hồ** | **Đèn dầu gặp gió mạnh** |
| [![Bến](after/desktop-far.webp)](after/desktop-far.webp) | [![Đèn dầu](after/desktop-hook.webp)](after/desktop-hook.webp) |

## Đối chiếu mẫu và tự rà soát

| Tiêu chí | Kết quả kiểm tra cục bộ và góc minh chứng |
|---|---|
| LIT-01 · Vintage | Giữ cột vát cạnh, chân bắt đinh và chóp vuông. Ưu tiên kính trong, quai và dây tóc theo mô tả. Thấy đui và bóng khi [tắt](after/desktop-filament.webp), ánh vàng khi [bật trên Low](after/mobile-amber.webp) và [ở bến trong mưa](after/desktop-dock.webp). |
| LIT-02 · Rustic | [Ban ngày](after/desktop-garden.webp) và [đêm](after/mobile-rustic.webp). Thấy chống chéo, móc, quai, bầu kính, lửa và bình dầu. Đã xoay tay đỡ dọc vật có sẵn ở [biển vườn](after/mobile-sign.webp), [hàng rào](after/mobile-yard.webp) và [ghế](after/mobile-bench.webp) để tránh lấn lối. |
| LIT-03 · H04, W08 | Ba công tắc vẫn có nấc thủ công và tự động. Đèn mới theo trời. Xem [vệt sáng trên gỗ và đất](after/mobile-far.webp). Một nguồn gần dùng chung cho tám cột, tắt dần từ 2 tới 4 m. Đèn xa dùng vật liệu tự sáng. Hiên, lối chính và bến có thêm vùng sáng tính trong vật liệu sẵn có. Không thêm nguồn đổ bóng. |
| IVY-01 · Hai chiều nhìn | [Chậu](after/desktop-pot.webp) trên sàn, rêu nhẹ, hai dây buộc và năm ngọn ở góc phải nhìn từ hiên, [góc trái nhìn ra hồ](after/mobile-inside.webp). Theo hình học tĩnh, nối năm đầu dây từ mép trái và tính diện tích dưới đỉnh cửa bằng tổng hình thang được khoảng 1,60 m² trên 11 m², tức 14,5% gồm cả khoảng trống giữa các lá. |
| IVY-02 · H05, máy ảnh | [Ngồi nghe radio](after/desktop-seat.webp), [ngước lên](after/desktop-look.webp), [ban đêm](after/mobile-night.webp) và [mở máy ảnh](after/desktop-camera.webp). Thấy hồ và radio ở tư thế ngồi mặc định. [Ảnh 4∶3](after/desktop-camera-print.webp) lấy qua hàm phơi ảnh trong game, không ghi vào album. Lá và thân ở ngoài kính trong các góc đã kiểm. |
| LIT-04 · Mức đồ họa và chuyển động | Cả hai mẫu và 48 lá vẫn hiện trên Low khi đến gần. So sánh [gió 18 m/s](mobile-swing.mp4), [giảm chuyển động](mobile-calm.mp4), [ngọn thường xuân trong mưa](mobile-vine.mp4) và [cửa sổ ở Auto](after/auto-inside.webp) và [đèn ở Auto trong mưa](after/auto-storm.webp). Auto chọn Medium trong cấu hình cảm ứng mô phỏng. Đã bật Giảm chuyển động thiên nhiên trên góc này. |

Đã sửa đốm trên kính bằng cách làm tròn mã vật liệu nội suy, giảm điểm chói trên men xanh, tách nguồn sáng khỏi nhóm biên dịch hai lần và chỉnh cuống lá sát nẹp gỗ. Đã kiểm lại góc cận sau sửa. Các dấu góc vàng là chỉ báo tương tác có sẵn. Bàn trà có thể che một phần chậu khi nhìn thẳng từ hiên. Ảnh toàn cây và ảnh cận cho thấy đĩa lót tiếp xúc sàn.

## Trước và sau

Chromium 156.0.8078.79 headless trên Linux, WebGL ANGLE Mesa llvmpipe, DPR 1. Desktop High 1366 × 768 và Mobile Low 844 × 390, mô phỏng cảm ứng ngang. Dùng hai bản Vite với cùng công cụ quan sát tạm thời ngoài mã phát hành. Giữ cùng vị trí hợp lệ, hướng, thời tiết, seed môi trường 808, seed sự kiện 53, tắt rung máy, bước mô phỏng 1/30 giây. Kiểm tra cặp trùng góc nhìn thực, mức đồ họa, mưa, độ ướt và trời trước khi tính chênh lệch. Ba ảnh bổ sung ở đèn dầu ban ngày, móc treo và đèn hiên ban đêm có trước điều chỉnh ở các đèn phụ và ngọn dây. Sau khi chụp nhóm cửa sổ, đã hạ độ sáng màu dây quấn tại cột bến rồi chụp lại sáu góc đèn và ảnh cận tại bến.

**Góc đèn**. Trung vị 5 khung sau 5 khung làm nóng, tính cả phản chiếu nếu phát sinh. Thời gian gồm mô phỏng, kết xuất và đọc một điểm ảnh đồng bộ. Bộ nhớ là `performance.memory.usedJSHeapSize` với bộ đếm chính xác của Chromium. Mỗi ô ghi trước → sau và chênh lệch. Các số đo phản ánh toàn bộ cảnh trong góc đó.

| Góc | Draw calls | Tam giác | ms/khung | Heap JS (MiB) |
|---|---:|---:|---:|---:|
| High · Vintage gần [trước](before/desktop-vintage.webp) · [sau](after/desktop-vintage.webp) | 43 → 40 (−3) | 641 905 → 652 573 (+10 668) | 914,2 → 1237,1 (+322,9) | 42,52 → 87,51 (+44,99) |
| High · Rustic gần [trước](before/desktop-rustic.webp) · [sau](after/desktop-rustic.webp) | 41 → 38 (−3) | 609 155 → 619 907 (+10 752) | 664,1 → 765,4 (+101,3) | 44,26 → 44,65 (+0,40) |
| High · Nhìn xa [trước](before/desktop-far.webp) · [sau](after/desktop-far.webp) | 45 → 39 (−6) | 698 603 → 708 679 (+10 076) | 911,2 → 1413,6 (+502,4) | 43,17 → 44,77 (+1,61) |
| Low · Vintage gần [trước](before/mobile-vintage.webp) · [sau](after/mobile-vintage.webp) | 51 → 47 (−4) | 637 599 → 642 991 (+5 392) | 495,2 → 479,1 (−16,1) | 71,34 → 43,12 (−28,22) |
| Low · Rustic gần [trước](before/mobile-rustic.webp) · [sau](after/mobile-rustic.webp) | 38 → 35 (−3) | 554 405 → 557 797 (+3 392) | 379,2 → 658,2 (+279,0) | 43,62 → 42,93 (−0,69) |
| Low · Nhìn xa [trước](before/mobile-far.webp) · [sau](after/mobile-far.webp) | 44 → 36 (−8) | 654 277 → 654 991 (+714) | 622,6 → 781,4 (+158,8) | 40,18 → 41,24 (+1,06) |

Ở sáu góc đèn, giảm 3–8 lệnh vẽ và 4–5 hình học, tăng 714–10 752 tam giác, 1 texture và 6–7 chương trình GPU. Thời gian tăng ở 5/6 góc, lớn nhất là High nhìn xa (+502,4 ms). Trên Low, góc đèn dầu tăng 279 ms. Cần kiểm lại trên GPU thật. Các khoảng mẫu trước và sau đều chồng lấn, ví dụ High nhìn xa dao động 804,4–3 691,9 ms trước và 1 183–4 877,1 ms sau.

[Lượt đầu](cost-initial-lamps.json) có các tác vụ khác trên máy, thời gian tăng ở cả 6 góc. Đã đo riêng đúng 6 góc đèn trên bản cuối để lập bảng. Heap dao động mạnh ở góc đầu mỗi phiên, +44,99 MiB trên High và −28,22 MiB trên Low. Các góc tiếp theo chênh −0,69 đến +1,61 MiB. Không ép gom rác, không suy ra rò rỉ hoặc tiết kiệm bộ nhớ dài hạn từ hai thời điểm này.

**Cửa sổ**. Cùng số mẫu, riêng lượt vẽ lên màn hình từ `renderer.info`. Các góc này ghi bộ đếm tài nguyên thay cho thời gian và heap. Không cộng số liệu hai bảng với nhau.

| Góc | Draw calls | Tam giác | Geometry | Texture | Chương trình GPU |
|---|---:|---:|---:|---:|---:|
| High · Trong nhà [trước](before/desktop-inside.webp) · [sau](after/desktop-inside.webp) | 63 → 58 (−5) | 688 223 → 704 583 (+16 360) | 90 → 85 | 34 → 35 | 88 → 94 |
| High · Ngồi ghế [trước](before/desktop-seat.webp) · [sau](after/desktop-seat.webp) | 62 → 57 (−5) | 679 377 → 695 737 (+16 360) | 93 → 88 | 35 → 36 | 90 → 96 |
| High · Ngoài hiên [trước](before/desktop-porch.webp) · [sau](after/desktop-porch.webp) | 68 → 72 (+4) | 797 379 → 808 003 (+10 624) | 90 → 85 | 34 → 35 | 88 → 94 |
| Low · Trong nhà [trước](before/mobile-inside.webp) · [sau](after/mobile-inside.webp) | 64 → 57 (−7) | 641 009 → 644 653 (+3 644) | 92 → 85 | 34 → 35 | 82 → 88 |
| Low · Ngồi ghế [trước](before/mobile-seat.webp) · [sau](after/mobile-seat.webp) | 69 → 62 (−7) | 664 795 → 668 439 (+3 644) | 100 → 93 | 36 → 37 | 84 → 90 |
| Low · Ngoài hiên [trước](before/mobile-porch.webp) · [sau](after/mobile-porch.webp) | 71 → 75 (+4) | 739 061 → 744 365 (+5 304) | 92 → 85 | 34 → 35 | 80 → 87 |

**Tài nguyên cố định**. Đếm byte riêng các mảng thuộc tính, chỉ mục và dữ liệu instance sau khi gộp, mỗi bộ đệm tính một lần. Từ 79 152 B của ba đèn cũ lên 330 400 B trên Low, 543 864 B trên Medium và 557 160 B trên High cho tám đèn và chậu cây. Atlas mới 256 × 256 RGBA8 ước tính thêm 349 524 B gồm các mức mip. Mức tăng gộp khoảng 587 / 795 / 808 KiB. Không tính bản sao CPU, chi phí trình điều khiển hay mã shader. Đây là ước lượng kích thước dữ liệu. Chưa đo VRAM.

Gói `Lake` của bản production tăng từ 930,32 lên 951,98 kB, từ 301,41 lên 310,05 kB sau gzip (+8,64 kB). Vite vẫn cảnh báo các gói trên 500 kB. Minh chứng nằm ngoài thư mục phát hành.

## Kiểm thử đã chạy

T1/P0, phiên `ivy134`, một worker. Đã xem kế hoạch `--plan` rồi chạy từng lệnh với `--reason` ghi rõ thay đổi cần kiểm. Lệnh dưới đây lược lý do để dễ chạy lại.

```sh
npm run test:targeted -- --session ivy134 --workers 1 --suite tests/unit/graphics.test.ts --name "13.4"
npm run test:targeted -- --session ivy134 --workers 1 --suite tests/unit/fixtures.test.ts --name "H04"
npm run test:targeted -- --session ivy134 --workers 1 --suite tests/unit/fixtures.test.ts --name "keeps the central ray between glazing bars and porch posts"
npm run test:report -- --session ivy134
npm run build -- --outDir test-results/ivy/final-dist
```

- Sáu ca hình học, độ phủ, khoảng hở với kính, kênh sáng, chuyển động và khoảng cách vẽ đạt trong 19,54 s. Hai ca công tắc đạt trong 19,61 s. Một ca trục nhìn từ ghế đạt trong 17,11 s. Đây là 9 ca riêng biệt, chỉ tính lần cuối. Kiểm tra tĩnh trong ba lượt đều đạt.
- TypeScript và ESLint giới hạn ở 11 tệp mã thay đổi đều đạt. Sau lượt unit, chỉ đổi màu ba vòng dây ở bến. Đã kiểm lại ESLint, TypeScript, bản dựng và ảnh cận. TypeScript cần kiểm `Deck.tsx` cùng `Lake.tsx` để nạp khai báo JSX của React Three Fiber. Bản production dựng trong 2,25 s. Không đưa công cụ điều khiển QA vào bản phát hành.
- Các clip xem chuyển động dùng 24 khung, 12 khung/giây mô phỏng, 640 × 320. Ở cùng góc 18 m/s, tâm vùng sáng của lửa dịch ngang khoảng 6 px trong clip thường và dưới 1 px khi giảm chuyển động. Ước lượng trên 24 khung WebP trước mã hóa. Dây buộc đứng yên trong khi lá lay nhẹ. Chỉ so sánh chuyển động, không dùng làm số đo hiệu năng.

**Development Acceptance PARTIAL**. Sẵn sàng để duyệt mỹ thuật và chuyển động. **Release Acceptance PARTIAL**. Phần cứng GPU, Android/iOS thật, VRAM, tải kéo dài và độ mượt khi Auto đổi mức vẫn UNVERIFIED. Theo phạm vi chủ dự án yêu cầu, không chạy toàn bộ test, QA diện rộng hoặc benchmark toàn game. Không thay đổi các gate trước.
