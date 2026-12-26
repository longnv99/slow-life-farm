# D108 · Nghiệm thu UI-03 · 26/12/2026

[Phạm vi và ID](README.md) · [So ảnh, xem video](review.html) · [Kết quả từng ca](matrix.md) · [D140](../10.2/final/qa.md)

## Điều kiện và nguồn

- `git fetch origin main`, HEAD sạch trùng `origin/main` tại `44a9291` sau #27. Nhánh riêng `phase/10.3-gameplay-ui`, session `gameplay103`, không đổi base. Cloud Linux, Node 24.22.3, npm 11.19.1, Playwright 1.66, Chromium 156.0.8078.79 WebGL2 ANGLE SwiftShader, Vite production, một worker. Đối chứng giao diện dùng V2 và dữ liệu cục bộ, cùng snapshot khởi tạo cho cả hai bản. Astra offline không có mẫu phù hợp. Giữ hệ hình và tương tác đã duyệt.
- A trước sửa, T2 Extended, P1 inventory. 123 ca Chromium, 36 mới, 0 dùng lại, 93 có nghĩa vụ phần cứng kể cả thăm dò. PB-05A có 76 mục khớp, 1.401 s nối tiếp. Không lấy FPS phần mềm làm baseline.
- B `run-BsKPPl` 29,26 s và `run-l3VZUH` 33,20 s sau khi bổ sung ca 24 loại. TypeScript và ESLint đạt. C `run-v6iXcI` 5,06 s qua 63/63 unit ở inventory, cooking, decor, migration. Không cộng vào D.
- D lập lại trên toàn diff, 23 file unit và 21 suite Chromium do các đường vào từ HUD, kho, ngữ cảnh, vòng nông trại, lưu và input dùng chung. Kế hoạch 129 ca, 39 mới, 0 dùng lại, 96 thuộc máy thật gồm 6 thăm dò trùng. PB-05A khớp 79 mục, 1.458 s. D107 khớp 23 mục, 873 s. Đây là hai ước lượng theo tập con, không cộng dồn.

## Kiểm ảnh và thao tác

C dùng `--review` cho hai ca C12 ở 1366×768 và 667×375 có touch. Các lượt review thành công ở tầng Playwright vẫn exit 2, UNVERIFIED theo D108. Không dùng chúng làm PASS. Ảnh WebP chất lượng 94 chuyển từ PNG. Clip H.264 CRF 18, 25 fps, không âm, nguyên thời lượng WebM của Playwright. Khung clip desktop 800×448, mobile 666×374. Ảnh giữ nguyên viewport. Mobile còn đổi 390×844, 844×390, 667×285 trước khi quay lại 667×375 để kiểm vùng nhấn hai lựa chọn.

| Lượt | Giây cả lệnh | Kết quả |
|---|---:|---|
| KnmhNU | 25,03 | Hai hành trình baseline chạy xong. Exit 1 vì lần build đầu khởi tạo cache Vite, thay mtime node_modules. Không tái sử dụng kết quả. |
| HvcHgB | 7,33 | Sau khi kiểm lại plan, gặp khóa Vite. Đối chiếu PID 1748 đã zombie, không còn con và không giữ cổng. Lưu khóa cũ theo CLOUD_DEVELOPMENT, chạy CLI dưới tiến trình thu hồi con. |
| 4CaEmG | 24,50 | **Trước**. Chuột 8,568 s, chạm 6,743 s. Bản cũ cần chọn Tất cả. Video 8,32 s và 7,32 s. |
| JOCMAR | 45,92 | Hai ca FAIL khi lưu xong. Đổi trạng thái đầy làm dialog cá lấy lại focus ở nút đóng trong lúc còn ở kho. |
| YOMnkL | 25,49 | Sau sửa, chỉ chuyển focus khi đổi panel hoặc hết khóa ghi cá. Hai hành trình đi hết, gồm focus vào biên nhận rồi Giữ cá. |
| cNndeb | 4,88 | Runner chặn bộ lọc ba ca trước chạy. Thu hẹp về đúng hai ca C12, kiểm danh mục đầy riêng ở D. |
| NMnh4z | 29,04 | **Sau**. Chuột 11,818 s, chạm 7,046 s. Video 11,48 s và 7,52 s. Có chờ chụp, hủy thử và reload trong cả hai bản. Không quy thời lượng clip thành tốc độ thao tác. |

## Chi phí và bố cục

| Tệp production | Từ #27 | 10.3 | Byte trước → sau | Gzip mức 6 trước → sau |
|---|---|---|---:|---:|
| Entry JS | index-ksFYCBky | index-DAAorVKb | 441297 → 447842 | 147443 → 149653 |
| CSS | index-sWXqqzR- | index-Ht45RgPv | 124408 → 130970 | 24308 → 26020 |
| Lake JS | Lake-Le3dDUdX | Lake-DpiZ0Ub_ | 1241178 → 1241178 | 368516 → 368516 |

Chênh +3.922 byte gzip cho ba tệp. Node zlib mức 6, không tính hồ sơ review. Chưa có đối chứng bộ nhớ, lệnh vẽ, khung dài hay P1 trên GPU thật.

**Chẩn đoán mở túi** trên hai thư mục dist production, cùng Chromium, 1366×768. Trên trang menu trong context riêng, harness lấy PlayRequest qua React DevTools hook và dựng dữ liệu 24 loại ×5, bỏ bốn cá, cà chua và salad, kho có ba cà chua. Gọi panel storage, đo performance.now đến MutationObserver thấy 24 nút, tiếp đó đến requestAnimationFrame kế tiếp. Đếm commit của root qua hook. Đóng bằng Escape giữa các lượt. Đây là thời gian mở panel, không gồm bước đi, thời gian phần cứng nhận phím hoặc bằng chứng frame đã trình chiếu. Ba mẫu có nhiễu, không kết luận tăng tốc.

| Bản | DOM lần đầu / lặp 1 / lặp 2 (ms) | rAF tương ứng (ms) | Commit | Phần cuộn dọc của lưới |
|---|---|---|---|---|
| #27 | 28,4 / 22,2 / 15,5 | 30,7 / 24,6 / 49,3 | 1 / 1 / 1 | 193 px |
| 10.3 | 27,2 / 23,8 / 31,4 | 32,4 / 24,1 / 32,0 | 1 / 1 / 1 | 0 px |

**Thanh giữ**. Giữ nhịp HUD 0,125 s ở Lake. Tách hai giá trị thu sản phẩm và bếp, bỏ thông báo khi giá trị không đổi. Ca unit xác minh không gọi chéo và hủy đăng ký. Đo riêng component Gathering bản production, cha chỉ có một con và một ProgressValue. Lần dựng harness library đầu thiếu hằng NODE_ENV nên không có số. Dựng lại ở production, đưa 24 mẫu i/24, mỗi 125 ms. Đọc progress.value sau microtask và kiểm thanh biến mất khi về 0. 24/24 khớp, component cha render một lần kể cả mount. Mẫu đầu 7,9 ms, trung vị 0,65 ms, p95 theo hạng gần trên 3,8 ms. Chưa đo toàn bộ cảnh khi giữ thật, các thay đổi đồng thời của HUD vẫn có thể render cha.

**Cuộn trong panel**. Dùng cùng harness của bản mới, đo scrollHeight trừ clientHeight sau hai rAF. Các số dưới là px dư dọc, sai số cho phép khi ghi số là 2 px. Không thấy tràn ngang ở các vùng kiểm. Các số phản ánh fixture và trạng thái mở mặc định. Với màn hình rất thấp vẫn cần cuộn nội dung để giữ vùng chạm. Đã kiểm đường tắt bếp sau khi dọn một ô của fixture, lấy cà chua từ kho và trở về đúng nút Nấu món này. Chưa đi bộ tới bếp trong phép đo này.

| Viewport | Túi / mua | Mở rộng | Bếp | Kệ / sổ / lưu / reset |
|---|---:|---:|---:|---:|
| 1366×768 | 0 | 0 | 0 | 0 |
| 844×390 | 0 | 27 | 0 | 0 |
| 667×375 | 0 | 27 | 0 | 0 |
| 390×844 | 0 | 0 | 0 | 0 |
| 568×320 | 0 | 36 | 148 | 0 |
| 926×345 | 0 | 27 | 0 | 0 |

## Lệnh tái hiện

Các lệnh trong phiên dùng đúng cache trình duyệt Cloud, một worker và chạy tuần tự. Lượt A và D dùng cùng cờ. Khi kiểm ở commit sau, dùng base tích lũy, giữ đúng nguồn tương ứng của ảnh trước và sau. Lượt C sau lỗi có thêm `--reason` theo nguyên nhân ở bảng trên.

```sh
npm run test:plan -- --session gameplay103 --workers 1 --task sub-phase --base 44a9291 --scope ui,inventory,fishing,farm,animals,decor,cooking,save,input --route inventory --conditions gameplay103
npm run test:dev -- --session gameplay103 --workers 1
npm run test:targeted -- --session gameplay103 --workers 1 --suite tests/unit/inventory.test.ts --suite tests/unit/cooking.test.ts --suite tests/unit/decor.test.ts --suite tests/unit/migration.test.ts
npm run test:targeted -- --session gameplay103 --workers 1 --suite tests/browser/inventory.spec.ts --name 'UI-03 C12' --review
npm run test:plan -- --session gameplay103 --workers 1 --task sub-phase --base 44a9291 --scope ui,inventory,fishing,farm,animals,decor,cooking,save,input --route inventory --conditions gameplay103
npm run test:changed -- --session gameplay103 --workers 1 --task sub-phase --base 44a9291 --scope ui,inventory,fishing,farm,animals,decor,cooking,save,input --route inventory --conditions gameplay103
```

## D · Kết quả trên toàn diff

**Development Acceptance · PARTIAL.** `run-avE2en`, 2.679,242 s (44 phút 39 giây), exit 1. Kiểm tĩnh, build, 87/87 selector, 529/529 unit mới đều qua. Typecheck và lint dùng lại đúng `run-l3VZUH`. Không dùng lại ca trình duyệt nào. [Đối chiếu 129 ID với D140](matrix.md).

| Nhóm | PASS | FAIL | DEFERRED_HARDWARE |
|---|---:|---:|---:|
| Toàn vẹn dữ liệu | 13 | 0 | 0 |
| Độc lập | 18 | 0 | 0 |
| Khởi động | 3 | 0 | 0 |
| Shader | 2 | 0 | 0 |
| Đi bộ | 0 | 3 | 43 |
| Thời gian thực | 0 | 0 | 37 |
| Nhịp thao tác | 0 | 0 | 10 |
| Tổng | 36 | 3 | 90 |

Chromium không có CACHED_PASS, UNVERIFIED hay BLOCKED_ENVIRONMENT ở D. P1 inventory 1×30 s riêng là DEFERRED_HARDWARE. Không có số FPS, stress hoặc soak đạt điều kiện.

- Ba ca mới PASS. C12/I05 bằng chuột 2,516 s, chạm 2,367 s. I01/I04/A14 mở 24 loại, chặn lượng 0, đi vào và ra tổng hợp đàn, giữ lượng, focus và snapshot 3,129 s.
- Kiểm dữ liệu gồm cá chờ khi túi đầy, thả, ngắt ghi Giữ trên v5 rồi tải lại, sổ, phục hồi v5 từ cả hai nguồn, JSON và checkpoint, từ chối IndexedDB, kho đầy và trợ cấp, cất rồi reload, bản hỏng và cạnh tranh hai writer. SAVE-03/04 và S06 đi qua hủy, nhập lại, reset và bấm đôi. Không phát hiện mất hàng trong các ca đã chạy.
- Cả bốn ca P13 về khóa, Escape, toàn màn hình, túi, kéo, quyền đến muộn và con trỏ ở desktop nhỏ qua trên Chromium Cloud. Các nhánh giả lập quyền không xác minh hộp cấp quyền thật. UI-04 luống 268,206 s, HUD 335,804 s qua trên bản này. UI-04 HUD còn FAIL tại D140, giữ kiểm lại ở Phase 11.
- PB-02 (125,815 s), P08 (113,065 s), PA-01 (124,833 s) cùng FAIL tại `walk` trong [support.ts](../../../tests/browser/support.ts#L213), lần lượt ở [contact:32](../../../tests/browser/contact.spec.ts#L32), [fishing:292](../../../tests/browser/fishing.spec.ts#L292), [movement:31](../../../tests/browser/movement.spec.ts#L31). Hết 12.000 ms trước hành động đích. Đối chứng tự động hết 15.000 ms, không có sự kiện để kết luận. Giữ nguyên hạn, ca lỗi và lịch sử D140. Không thử lại để đổi kết quả.

### Đối chiếu giao dịch bổ sung

Chẩn đoán sau D, không tính vào PASS. Mỗi build và hành trình có context riêng ở 667×375. Dựng world qua FarmSession, lưu rồi reload. J06 mở panel qua PlayRequest ở menu, sau đó chạm thật từ bước chọn hạt. J13 bắt đầu từ dialog cá chờ. Đọc trực tiếp `snapshots/current` bằng giao dịch IndexedDB chỉ đọc sau mỗi mốc. Hai build cho cùng các giá trị, 100 xu ở cả 12 lần đọc.

| Hành trình | Revision 1 | Revision 2 | Revision 3 |
|---|---|---|---|
| J06 · hạt cà rốt, túi / kho | 6 / 0 | 4 / 2 | 6 / 0 |
| J13 · hạt xà lách, túi / kho | 6 / 0 | 0 / 6 | 0 / 6 |
| J13 · pending / chép trong túi / kept | ID 1 / 0 / 0 | ID 1 / 0 / 0 | Không / 1 / 1 |

### E · Bàn giao

`npm run test:report -- --session gameplay103` sau D ghi 11 lượt B–D, một lượt diện rộng, 2.908,928 s, 49 lần chạy browser và 592 lần unit gồm C. Tổng lịch sử browser gồm 36 PASS, 5 FAIL (gồm hai lỗi focus C), 90 DEFERRED_HARDWARE và 10 UNVERIFIED. Không cộng các thử nghiệm giao diện vào bằng chứng đạt. Checkpoint D còn mở.

**Release Acceptance · PARTIAL.** [Queue nguyên bản](hardware-gameplay103.json) gồm 96 ca Chromium, 9 ưu tiên. 90 ca chưa chạy cộng 6 ca đã thăm dò, tránh cộng trùng. Trường head là HEAD trước commit lúc chạy diff. Khớp bằng trường source của mã và test. Trên Windows ở checkout đúng nguồn, với GPU Chromium đã xác minh, chạy riêng ở Phase 11 trước khi xét lại UI-03.

```powershell
New-Item -ItemType Directory -Force test-results
Copy-Item docs/evidence/10.3/hardware-gameplay103.json test-results/hardware-gameplay103.json
npm run test:hardware -- --queue test-results/hardware-gameplay103.json --workers 1
```

Giữ queue gốc, dùng remaining.json của lượt máy thật khi cần. Không trộn với [queue D140](../10.2/final/hardware-shell102.json). Đối chứng Iris Xe, P1 inventory cùng điều kiện gameplay103, đo giữ trong cảnh, kiểm các ca lỗi trước. Kiểm tay theo [từng ID](README.md) và P13 với chuột thật, chuyển fullscreen, mất quyền, đổi cửa sổ và focus. Trên Android/iOS kiểm nhãn, cỡ chữ, safe area, bàn phím số, chạm nhiều ngón, quay màn hình khi đang ghi, hủy, reload, save cũ, hết dung lượng và đi hết luồng với người chơi. Các phần chưa có bằng chứng giữ UNVERIFIED.

Kiểm hồ sơ sau D bằng `npm run test:plan -- --mode delta --session gameplay103 --workers 1` rồi `npm run test:delta -- --session gameplay103 --workers 1`. Lượt E `run-922i5r` T0/P0 qua kiểm tĩnh (1,75 s), exit 2 vì checkpoint D còn mở. Không chạy lại browser hoặc gia hạn PASS. Kiểm thêm 226 liên kết và đích nội bộ, đọc 8 ảnh, giải mã bốn MP4, đối chiếu queue với tệp gốc theo byte.
