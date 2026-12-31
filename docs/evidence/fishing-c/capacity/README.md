# Bể 300 điểm và bộ sưu tập cá

Nền [main sau PR #56](https://github.com/longnv99/slow-life-farm/commit/861459cc640e3c4a485e00d28a0899dce4f16fc0) · [Cách chơi](../../../FISHING.md) · [Tài nguyên](../../../ASSET_MANIFEST.md#d172--bể-thủy-sinh-c-và-cá)

Bể tại vị trí C giữ nguyên kích thước 120 × 45 × 45 cm. Áp dụng hai giới hạn cho mọi cá thể đã xác định, tối đa 300 điểm và 20 con. Giữ nguyên số đo, hệ số tính điểm, giá trị khi bán, xác suất câu, lịch sử và định dạng save. Các điều kiện cũ về loài, chiều dài khi thả, nuôi riêng và ghép đàn đã được bỏ.

## Đối chiếu với ảnh người chơi

Dùng hồ sơ thử với 41 lượt trước đó. Cá vàng Ryukin đỏ #42 dài 16,8 cm và nặng 135,48 g, cùng thời điểm xế chiều, trời khô và khoảng cách câu 4,5 m. Thử trên Chromium cảm ứng giả lập 844 × 390, mức Low.

| Bản trước | Bản sau |
| --- | --- |
| ![Bị chặn ở 12 cm](before-bag.webp) | ![Có thể thả vào bể với 43,4 điểm](after-bag.webp) |

Đã thả #42 cùng cá hải tượng long #43 dài 78 cm, tổng 253,9 điểm. Thử thêm #44 dài 160 cm, nặng 55 kg, riêng con này cần 629 điểm nên nút thả bị khóa. Đổi qua hai chế độ hiển thị, lấy lại đúng #42 về túi và kiểm số đo cùng giá 10 xu.

Lượt thử đầu chạm liên tiếp hai lần trong 400 ms, lần thứ hai bị bộ lọc chạm lặp chặn. Lượt đối chiếu cách hai lần chạm 550 ms đã thả cả hai. Không thay đổi thời gian chặn. Trên màn hình 512 × 320, tiêu đề quản lý lúc đầy hiện cả hai giới hạn trong vùng rộng 492 px.

## Chọn cá và ngắm bể

Hai bản dùng cùng đàn 20 con, 89,1 điểm, chọn cá bảy màu #1 dài 2,6 cm. Cùng góc máy, mức Low, Cỡ dễ ngắm và đèn tự động. Cá vẫn bơi khi chụp.

| Trước | Sau |
| --- | --- |
| ![Dấu tam giác trên đầu cá](before-community.webp) | ![Viền và ánh sáng theo thân cá](after-community.webp) |

| Ban ngày · Chromium cảm ứng giả lập 844 × 390 | Ban đêm · Desktop 1280 × 720 |
| --- | --- |
| ![Đúng 300 điểm và 20 con](exact.webp) | ![Chọn Ryukin đỏ trong đàn 7 con, 280,7 điểm](focus-night.webp) |

Đàn ban ngày có 20 cá vàng dài 7,5 cm, mỗi con nặng 9,1 g. Mỗi con dùng 15 điểm sau khi làm tròn. Trong các hồ sơ khác, đã kiểm cá hải tượng long 78 cm và 19 con khác với tổng 294,6 điểm, cùng một đàn hỗn hợp 240,9 điểm có cá đuối và cá rồng.

## Nhật ký và Album

Ảnh dưới chụp trong cùng phiên ban đêm, sau khi đóng bể và nhấn Tab. Nhật ký có 7 loài đã gặp và 23 ô ẩn. Ô ẩn chỉ có dấu hỏi, không chứa tên, mã loài, ảnh hay nút chọn. Bốn loài từ save cũ có hình đại diện riêng dù chưa xác định biến thể. Không tăng tiến độ khám phá.

![Nhật ký cá trên Desktop](book.webp)

![Ảnh cắt thanh công cụ với Album xanh cạnh nhật ký và ba lô](tbar.webp)

Biểu tượng [Album](../../../../src/ui/cozy/album.webp) là ảnh kết xuất từ Blender. Đã tra Astra về dấu chọn, biểu tượng và shader. Không tìm được mẫu sát bể nên dùng tài nguyên và ngôn ngữ tạo hình của dự án.

## Khi cá lên bờ

![Ba bảng kết quả trong game từ trái sang phải, Hiếm, Sử thi, Huyền thoại](catch.webp)

Ảnh ghép ba vùng kết quả từ bản production ở 844 × 390 sau khi hiệu ứng dừng. Trong phiên chẩn đoán tại bến, chọn trước biến thể lúc chờ và chạy mô phỏng kéo theo bước 1/60 giây. Đã kiểm sự kiện bắt đầu hiệu ứng, nhãn, vị trí nút và thao tác giữ cá qua 5 lượt liên tiếp.

| Dạng | Nhãn | Chuyển động quan sát được |
| --- | --- | --- |
| 10.6 · Ryukin đỏ | Hiếm | Một vòng sáng và một cặp đốm xanh |
| 09.4 · Koi Showa | Sử thi | Một vòng sáng và hai cặp đốm tím |
| 29.3 · Huyết long | Huyền thoại | Một vòng sáng và ba cặp đốm vàng |
| 01.3 · Giảm chuyển động | Hiếm | Nhãn xanh tĩnh |
| 01.1 | Phổ biến | Không chạy hiệu ứng |

Hiệu ứng chạy tối đa một giây bằng CSS. Ca Chromium tải lại cá Hiếm đang chờ khi túi đầy giữ nhãn tĩnh. Các ca này chỉ kiểm phản hồi khi lên cá, không dùng để suy ra xác suất.

## Chi phí khi ngắm bể

Chẩn đoán tại một góc trên Chromium 156, Linux, ANGLE SwiftShader, DPR 1, V2 Low. So cùng [đàn 20 con](../../../../tests/unit/swim.test.ts) 89,1 điểm. Bỏ bốn khung đầu, đếm lệnh vẽ WebGL trong ba khung trước khi chọn và ba khung sau khi chọn cá #1 trên mỗi bản. Số lượt vẽ của bể gồm đàn, tủ kèm thủy cảnh và kính.

| Chỉ số | Trước | Sau |
| --- | ---: | ---: |
| Lượt vẽ toàn cảnh khi chưa chọn | 50 | 50 |
| Lượt vẽ toàn cảnh khi chọn cá | 50 | 50 |
| Lượt vẽ đàn / bể | 1 / 3 | 1 / 3 |
| Tam giác của đàn | 5.719 | 5.719 |
| Tam giác của tủ và thủy cảnh | 10.447 | 10.447 |

Riêng đàn hỗn hợp 240,9 điểm trên bản mới dùng 7.208 tam giác và vẫn có 50 lượt vẽ toàn cảnh trong 12 khung, kiểm thêm một khung sau khi chọn. Cảnh ban đêm V6 High với 7 con có 53 lượt vẽ trong hai khung. Không so hiệu năng giữa những đàn hoặc mức đồ họa khác nhau.

Khi ngắm, Low ưu tiên lưới chi tiết cho tối đa một con đủ lớn, Medium tối đa ba con. Tính lại tỉ lệ khi thay đàn hoặc chế độ cỡ, giữ ba vòng tách cá mỗi bước khi đàn 20 con đang bơi. Hiệu ứng chọn cá dùng lại hình học sẵn có. Album thêm một ảnh WebP 20.176 byte. Số lượt vẽ không phản ánh hết chi phí tô điểm ảnh, thời gian CPU hay FPS trên máy thật.

## Kiểm thử có lọc

Phiên `cap300`, nền `861459c`, T1/P0, một worker. Chạy `npm run test:targeted -- --session cap300 --workers 1 --suite <tệp> --name "<bộ lọc>"` riêng cho từng dòng. Ba dòng cuối thêm `--project chromium`.

| Tệp | Bộ lọc | Đạt |
| --- | --- | ---: |
| tests/unit/migration.test.ts | Aquarium C | 10 |
| tests/unit/i18n.test.ts | Fishing Overhaul names | 1 |
| tests/unit/i18n.test.ts | every catalogue has | 1 |
| tests/unit/swim.test.ts | aquarium swimming | 7 |
| tests/unit/graphics.test.ts | Fishing Overhaul meshes | 8 |
| tests/unit/graphics.test.ts | picks a visible UID | 1 kiểm lại sau khi thay dấu chọn |
| tests/browser/fishing.spec.ts | FISH-05 mixed legacy | 1 |
| tests/browser/fishing.spec.ts | Fish journal | 1 |
| tests/browser/fishing.spec.ts | FISH-05 individual | 1 |

- `npm run test:report -- --session cap300` ghi 11 lượt, 77,64 giây. 9 lượt PASS, gồm 28 lần chạy unit đạt trên 27 ca riêng và 3 ca Chromium đạt. Giữ 2 lượt FAIL trước khi chạy ca. `run-50lSN3` thiếu đích liên kết mới trong PROJECT_HANDOVER, `run-VKIENr` bị chặn thử lại bước kiểm tĩnh. Bổ sung trang minh chứng và nêu lý do khi chạy lại đúng ca chọn cá và nhật ký. Cả hai đạt.
- Đã kiểm 90 dạng, chuyển cá vào và ra, đọc lại save, 300,0 so với 300,1 điểm và con thứ 21. Bốn đàn 20 con, mỗi đàn kiểm 905 bước 1/30 giây theo vùng bao khi quay đầu. Vây vẫn có thể chồng nhau khi nhìn từ trước. Kiểm giao diện nhật ký ở 667 × 375 và 926 × 345, chuyển cá có mã và cá cũ trong túi, tải lại khi đang chờ.
- `npm run typecheck`, ESLint giới hạn trên các tệp TypeScript thay đổi và build Vite đạt. Vite còn cảnh báo gói trên 500 kB. Ảnh và số đếm khi thao tác trên build production chỉ dùng để xem xét. Không chạy toàn luồng trang trí, hồi quy rộng hoặc benchmark theo yêu cầu chỉ kiểm phần liên quan.

**Development Acceptance · PARTIAL**. Sẵn sàng để chủ dự án xem ảnh và thử thao tác. Bản mới đọc được save cũ. Nếu cần quay lại phiên bản trước, nên giữ bản xuất cũ vì bản đó có thể từ chối đàn vượt luật trước đây.

**Release Acceptance · PARTIAL**. FPS, độ trễ chạm, nhiệt và pin trên Android, iOS và GPU thật vẫn UNVERIFIED. Cần đối chiếu bể đủ 20 con trên thiết bị thật trước phát hành. Giữ [các giới hạn hiện có](../../../KNOWN_ISSUES.md).
