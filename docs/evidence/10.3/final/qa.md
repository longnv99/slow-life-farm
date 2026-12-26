# D108 · Kiểm tra bản tinh chỉnh 10.3

[Self Review và tiêu chí UI-03](README.md) · [Ảnh và video](review.html) · [Từng ca Chromium](matrix.md) · [Lượt D141](../qa.md)

## Điều kiện

Giữ session `gameplay103` trên `phase/10.3-gameplay-ui` của [PR #28](https://github.com/longnv99/slow-life-farm/pull/28). Bắt đầu từ HEAD sạch `66befa577676995ab0865150af9bf6ee34710e77`, base tích lũy `44a9291bfc8f58ae10ffc19198a93c83753621ac` sau #27. Chromium 156.0.8078.79, ANGLE SwiftShader trên Linux Cloud, Playwright, Vite production, một worker. Giữ cấu hình của [D141](../qa.md).

**A** · Trước sửa, delta trên checkpoint mở chỉ có phần tài liệu T0/P0. Đối chiếu plan tích lũy T2 Extended/P1 inventory, 129 ca Chromium, 3 mới và 36 tái sử dụng được khi chưa đổi mã. Chỉ dựng lại đúng lỗi bằng T1/P0 và chụp phần còn thiếu. Không đo FPS trên renderer phần mềm.

## B và C · Lịch sử kiểm hẹp

| Lượt | Giây | Kết quả |
|---|---:|---|
| uMuBVb | 41,881 | Trước sửa, hai ca panel FAIL. Cả chuột và chạm thiếu dự báo 7 → 8, số dư 100 xu và lý do hết tiền. Salad không có focus. Dùng soft assertions để ghi đủ bốn lỗi trên mỗi thiết bị. |
| K16UHy | 21,065 | Trước sửa, chẩn đoán C12 FAIL. Không chọn được đề nghị chép ×1 giữa hai ngăn kín. |
| 7Pc89d → HkOGTr | 18,487 → 22,545 | B bắt lỗi kiểu của order và khai báo cửa sổ fixture. Đã sửa. Kiểm tĩnh, TypeScript, ESLint đạt. |
| HPDjcm | 2,522 | 27/27 unit của inventory và cooking. |
| YGGfGa | 29,438 | Hai ca panel qua Playwright, còn thấy sai kiểu nút khóa khi xem ảnh. Review exit 2, UNVERIFIED. |
| jDKImj | 17,139 | 3/3 C12 qua, gồm chuột, chạm, chồng cùng loài và reload. |
| aj8aMu | 40,348 | Sau sửa màu và thêm thao tác phím. Touch đi hết, desktop FAIL khi gửi Tab trước khi đồng bộ với biên nhận. |
| gTMZyI | 5,458 | Bộ lọc tên dạng biểu thức không thu được ca. Không tính kết quả. |
| GGHzP5 | 28,966 | Dùng tên thường và chờ điều kiện focus sau ghi cho cả hai cách nhập. Hai ca đi hết với assertion bắt buộc. Review exit 2, UNVERIFIED. |
| dbRJek | 11,153 | 1/1 H09 đủ nguyên liệu. Nấu nhận focus và không tiêu trứng khi đóng. |

Ca chẩn đoán, ảnh và clip chỉ để điều tra và so hình. D nghiệm thu riêng. Sau lỗi dùng `--reason` theo thay đổi nêu trong bảng, không retry tự động.

## Đối chiếu hình và chi phí

17 ảnh WebP chất lượng 94 từ PNG của Playwright và bốn clip H.264 CRF 18, 25 fps, không âm từ WebM nguyên thời lượng. Trước từ `uMuBVb`, sau từ `GGHzP5`. Ảnh giữ 1366×768 và 667×375. Clip desktop 800×448 dài 16,72 → 11,24 giây. Clip mobile 666×374 dài 14,28 → 8,92 giây. Thời lượng có chờ chụp và chờ assertion trước sửa. Đã so ảnh và xem chuỗi khung hình của bốn clip với prototype, không so hiệu năng bằng thời lượng video. Trang trí dùng một ảnh sau cho mỗi thiết bị, phần trước có trong clip. Mở rộng desktop giữ cùng bố cục, chỉ so cặp ảnh riêng trên mobile.

| Tệp | Sau #27 | D141 | D142 | Byte gzip mức 6 theo thứ tự |
|---|---:|---:|---:|---|
| index-CWVvza46.js | 441297 | 447842 | 447993 | 147443 → 149653 → 149713 |
| index-BMkaule3.css | 124408 | 130970 | 131148 | 24308 → 26020 → 26062 |
| Lake-C55fYRdK.js | 1241178 | 1241178 | 1241178 | 368516 → 368516 → 368516 |

Tổng ba tệp tăng 102 byte gzip từ D141 và 4.024 byte từ #27, đo bằng Node zlib. Media review chỉ nằm trong docs. Giữ phép đo [thanh giữ tại D141](../qa.md), không đổi mã hoặc tần suất cập nhật ở bước này.

Chẩn đoán production, cùng cách đo D141, mở danh mục 24 loại ở 1366×768. Mỗi lần một React commit, không cuộn lưới. DOM lần đầu và lặp 41,3 / 14,8 / 18,4 ms, rAF 45,3 / 15,2 / 19,2 ms. D141 lần đầu DOM 27,2 ms và rAF 32,4 ms. Mẫu đầu lần này chậm hơn, hai lần lặp nhanh hơn. Ba lần trên Cloud chưa đủ kết luận về độ khựng trên GPU.

Đo phần dư dọc sau hai rAF với dữ liệu dựng của D141, cùng ngưỡng báo cáo trên 2 px. Không phát hiện tràn ngang ở các vùng kiểm. Lưới 10 lựa chọn tại hai kích thước chụp được kiểm chính xác 0 px trong test. Không ép thu nhỏ vùng chạm để loại bỏ cuộn trên màn thấp.

| Kích thước | Mua | Mở rộng D141 → D142 | Bếp |
|---|---:|---:|---:|
| 1366×768 | 0 | 0 → 0 | 0 |
| 844×390 | 0 | 27 → 0 | 0 |
| 667×375 | 0 | 27 → 0 | 0 |
| 390×844 | 0 | 0 → 0 | 0 |
| 568×320 | 0 | 36 → 36 | 148 |
| 926×345 | 0 | 27 → 25 | 0 |

## Lệnh trong phiên

```sh
npm run test:plan -- --mode delta --session gameplay103 --workers 1
npm run test:plan -- --session gameplay103 --workers 1 --task sub-phase --base 44a9291 --scope ui,inventory,fishing,farm,animals,decor,cooking,save,input --route inventory --conditions gameplay103
npm run test:dev -- --session gameplay103 --workers 1
npm run test:targeted -- --session gameplay103 --workers 1 --suite tests/unit/inventory.test.ts --suite tests/unit/cooking.test.ts
npm run test:targeted -- --session gameplay103 --workers 1 --suite tests/browser/inventory.spec.ts --name 'UI-03 C12'
npm run test:targeted -- --session gameplay103 --workers 1 --suite tests/browser/inventory.spec.ts --name 'UI-03 panels' --review
npm run test:targeted -- --session gameplay103 --workers 1 --suite tests/browser/inventory.spec.ts --name 'UI-03 H09 complete'
npm run test:plan -- --mode delta --session gameplay103 --workers 1
npm run test:delta -- --session gameplay103 --workers 1 --reason 'UI-03 final refinement changes shared UI, stock preview, actions, kitchen focus and their regression coverage after 66befa5'
```

## D · Toàn diff

Lượt D141 trước chạy 39 ca trong 2.679,242 s. Thay đổi source và kiểm thử làm đổi đầu vào dùng chung. Bốn ca mới đã đăng ký trong suite inventory, có kiểm selector. Delta T2 Extended, 23 file unit, 21 suite Chromium. 133 ca, 43 cần chạy mới trên Cloud, 0 ca dùng lại. Chỉ build còn khớp. 96 ca cần máy thật gồm 6 ca thăm dò có mặt trong cả hai nhóm. PB-05A khớp 79 mục, 1.458 s nối tiếp. D107 khớp 23 mục, 873 s. Đây là ước lượng riêng trên tập con.

**Development Acceptance · PARTIAL.** `run-RsK37g`, 2.618,254 s (43 phút 38 giây), exit 1. Kiểm tĩnh, TypeScript, ESLint, 88/88 selector và 530/530 unit đạt. Build CACHED_PASS từ `run-dbRJek`. [Ma trận](matrix.md) ghép đủ 129 ca cũ. 36 PASS giữ nguyên, 4 ca mới PASS, 3 FAIL giữ nguyên và 90 ca vẫn hoãn. Chromium không có CACHED_PASS, BLOCKED_ENVIRONMENT hay UNVERIFIED trong lượt D.

| Nhóm | PASS | FAIL | DEFERRED_HARDWARE |
|---|---:|---:|---:|
| Toàn vẹn | 13 | 0 | 0 |
| Độc lập | 22 | 0 | 0 |
| Khởi động | 3 | 0 | 0 |
| Shader | 2 | 0 | 0 |
| Đi bộ | 0 | 3 | 43 |
| Thời gian thực | 0 | 0 | 37 |
| Nhịp thao tác | 0 | 0 | 10 |
| Tổng | 40 | 3 | 90 |

- 7/7 ca mang nhãn UI-03 qua, gồm 4 ca mới. Chép ×1 ở 24/24 và 48/48 mất 2,204 s. Quầy → mở rộng → bếp → bản nháp bằng chuột/phím 4,729 s và chạm 3,147 s. Lấy đủ đồ về bếp 1,712 s. Đã kiểm 13/13 integrity, bốn ca P13 và hai ca UI-04. Giữ kết quả lịch sử của D140.
- [PB-02](../../../../tests/browser/contact.spec.ts#L32) 104,412 s, [P08](../../../../tests/browser/fishing.spec.ts#L292) 107,697 s và [PA-01](../../../../tests/browser/movement.spec.ts#L31) 101,825 s đều FAIL tại [walk](../../../../tests/browser/support.ts#L213) chờ 12.000 ms. Chưa tới điều kiện nghiệm thu thu hoạch và ghi, giữ cần, dừng và nhảy. Không kết luận lỗi môi trường, không retry hoặc tăng ngưỡng.
- `npm run test:report -- --session gameplay103` sau D gồm 25 lượt của toàn phiên, hai lượt rộng, 5.769,293 s. 105 lượt chạy browser, 1.149 lượt unit qua, gồm cả lượt hẹp, review và các lần trước sửa. Chỉ tính D nêu trên cho bản hiện tại.

**Release Acceptance · PARTIAL.** P1 inventory 1×30 s DEFERRED_HARDWARE. Không có kết quả FPS phần cứng, bộ nhớ, stress hoặc soak. Theo D142, ở Phase 11 đối chứng 3 lỗi đi bộ và các phần phụ thuộc thiết bị. Kiểm lại Iris Xe, Android và iOS, quyền Pointer Lock, Esc, đổi phím, chuột và chạm trên thiết bị lai, bàn phím ảo, phóng chữ, cử chỉ, vùng an toàn, quota và trình chọn tệp. Giữ [đối chiếu từng ID còn thiếu](README.md). Chưa có quyết định đóng UI-03.

## E · Bàn giao

[Hàng đợi D142](hardware-gameplay103.json) sao nguyên từ runner, 96 ca gồm 9 ưu tiên. Dùng checkout chứa bản tinh chỉnh. Trường head ghi commit trước sửa `66befa5` vì runner chạy trước commit, nguồn kiểm là `6e631967deec20d60b3cf73ab6c4805cccf4c3a05bb3730ac49748817bf06aac`. Không trộn hàng đợi D140 hoặc D141. Trên Windows dùng thư mục kết quả riêng và tiếp tục từ remaining.json khi chỉ bù được một phần.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.3/final/hardware-gameplay103.json test-results/hardware-gameplay103.json
npm run test:hardware -- --queue test-results/hardware-gameplay103.json --workers 1
```

Sau D, `npm run test:plan -- --mode delta --session gameplay103 --workers 1` chọn một bước T0/P0. `npm run test:delta -- --session gameplay103 --workers 1` ở `run-grOi2w` qua kiểm tĩnh trong 2,102 s, exit 2, UNVERIFIED do checkpoint D còn mở. Không chạy lại browser hay cấp lại PASS. Báo cáo cuối phiên gồm 26 lượt, 5.771,395 s. Kiểm thêm đích liên kết cục bộ, kích thước ảnh, giải mã clip, 133 dòng ma trận và so byte hàng đợi với tệp gốc.
