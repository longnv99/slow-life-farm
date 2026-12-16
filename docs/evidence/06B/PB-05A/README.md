# 06B · PB-05A · Chăm đàn · 16/12/2026

**PARTIAL** từ main sạch, HEAD và base `a9a3035147f2bf74797e0148787aaf9c16f3685b`. [D69 và D74](../../../DECISIONS.md) mở riêng PB-05A. Không đóng 06A hoặc 06B. Mốc đóng toàn 06B vẫn là `0e30cba`. Không triển khai PB-05B.

## Xem trực quan

[Đối chiếu trước và sau](compare.html) · [Châm nước](after/chicken-water.jpg) · [Nhặt trứng](after/chicken-eggs.jpg) · [Quét rơm](after/chicken-clean.jpg) · [Dõi theo Sen](after/duck.webm) · [Vuốt Mây](after/sheep-pet.jpg) · [Thu sữa](after/cow.webm)

- Bản gốc `npm.cmd run build -- --outDir test-results/pb05a-base` tạo Lake-DC2URTUN. Các lần `npm.cmd run build` sau tạo Lake-CAyOL05y cho vịt, cừu và phép đo giữa phiên, Lake-BRoLxq32 sau khi chỉnh bình cho dê và bò, Lake-B_MUR4SP sau khi gộp chổi cho gà và phép đo cuối. Mỗi lượt dùng context riêng, trang preview từ build, [fixture](../../../../tests/fullFarm.ts) qua validFarm, đi từ hiên bằng WASD, xoay chuột và nhấn E. Gà dùng ba con ban đầu. Với các loài khác, giữ một con trong khu đang quay, vẫn có đàn ở khu khác. Đặt sẵn một lứa và mức no 55 cho loài cần quay.
- HUD, ảnh JPG 1366×768 và log IndexedDB lấy cùng hành trình với video. Các số sau nhãn trong JSON là revision, gắn bó, số sản phẩm trong túi. Log gốc lấy gắn bó của con đầu trong khu, vì vậy số 0 của gà là Bơ. Người chơi vuốt Mè ở vị trí thứ ba. Log sau ghi cả dãy, thêm `cues` gồm thời gian trang theo ms, loại E, osc hoặc độ dài nguồn noise theo giây và khoảng chờ đến lúc phát theo giây. Không dùng timestamp của E thay cho mốc tick bắt đầu.
- Lúc thử, [đầu bò che thao tác](cow-hidden.jpg) nên thêm xoay sườn, hạ bình và chuyển điểm lấy về sau. Lần đầu kịch bản chụp tĩnh dùng nhầm đích đi của đường đo, đứng quá xa máng. Khi quay cừu lại có [lần dừng quá sát](sheep-miss.jpg), tâm trên đất, [không có phần thưởng](sheep-miss.json). Kiểm tọa độ nghỉ rồi đi chỉnh bằng WASD trước khi ngắm lại. Không đổi tầm hay nới dung sai.

- [Lượt dê đầu](goat-first.jpg) thấy chân sau vướng miệng bình. Dời bình ra ngoài sườn, lấy điểm đến của dòng sữa theo mặt sữa đang dâng. [Hai ca kiểm tra](pail.txt) qua cho cả hai phía ở dê và bò, quay lại cả hai. Xem [Mận](after/goat-hold.jpg) và [Mật](after/cow-hold.jpg). HUD vẫn che một phần miệng bình bò ở góc thấp.

## Ma trận PB-05A

| ID | Thao tác, kỳ vọng và phạm vi đối chiếu |
|---|---|
| A02 | Đến gần, quay nhìn hoặc né trong sân. Con ngủ không nhận lệnh vuốt/thu. Cần duyệt xoay và trượt chân khi đàn chen nhau. |
| A03–A05 | Châm có phần trên tay, ánh nhìn khi ở gần, hạt hoặc nước về máng, đúng loài. Không tự cộng no, từ chối khi đầy. |
| A06 | Đi tới máng, cúi và ăn/uống. Khi ngắt giữa bữa không trừ suất. Giữ bước quyết định 4 Hz. Chi tiết tiếp xúc mỏ, chân và model ở 09.6. |
| A07 | Năm loài nhận +5 gắn bó. Thử lặp trước 60 giây, đang đi và đang ngủ. |
| A08 | Chổi quét và rơm thay tại khu. Giữ +30 thoải mái, trần 100. |
| A09–A10 | Hồi quy trú mưa, nghỉ, ngủ, sản xuất theo thời gian farm và hai lứa. Dùng đầu vào giả lập cho thời tiết. Giữ gate 08 và AN-05 ở 11.5. |
| A11 | Một quả đại diện nhấc khỏi ổ. Ở ổ gà hai quả, HUD và túi phải nhận đủ hai. Ổ vịt kiểm ở domain và unit. |
| A12–A13 | Giữ đúng con, cùng produced. Nhả trước bước cuối, rời, đổi slot, đổi lứa, lỗi ghi, đúng ngưỡng và replay. Dê +1, bò +2 ở 2 giây. Cừu +1 ở 3 giây. |

## Điều kiện kiểm

Node 22.14.0, npm 11.6.4, Windows, Core i5-1135G7, Iris Xe 30.0.101.3111, ANGLE D3D11, Chromium 160.0.8195.19 headless. Hệ điều hành báo 59 Hz. Chưa kiểm nhiệt, nguồn, VRAM, bộ nhớ 60 phút, màn và preset máy đích. Cờ Chromium cho đo thủ công `--enable-gpu --enable-unsafe-swiftshader`, backend thực xem JSON.

[Unit](../../../../tests/unit/bonding.test.ts), [chăm gà](../../../../tests/browser/animals.spec.ts) và [đàn mở rộng](../../../../tests/browser/depth.spec.ts). [Unit đầu](unit-first.txt) 31/35, ba con lớn khởi tạo ngoài vùng 6 m và supplies của gà trả cả herd. Đặt con cần quan sát tại điểm ăn, đối chiếu hai số phần tách khỏi thay đổi bond. [Lọc lại nhóm](retry.txt) qua 5/5. [Typecheck đầu](types.txt) từ chối truyền Mesh làm Group. Tạo mặt sữa trong Group rồi gắn vào bình, typecheck lại qua. [Selector](selector.txt) 22/22 ở bước giữa phiên.

## Âm và chuyển động

[Clip có tiếng](after/cow-audio.webm) trên Lake-B_MUR4SP. Lượt riêng dùng MediaRecorder thu trực tiếp canvas và nhánh Web Audio trong cùng trình duyệt, không có HUD hay micro. [Lệnh](after/cow-audio.json) tính từ record. Bấm E lúc 0,66 giây, lập lịch âm cỏ lúc 1,05 giây. Vuốt ở 6,61 giây. Bắt đầu giữ ở 8,77 giây. Ba nhịp sữa ở 9,53 / 10,07 / 10,61 giây, âm kết ở 10,88 giây và túi có hai sữa. [Phát lại Chromium](after/playback.json) dài 12,04 giây, RMS đỉnh mẫu 0,05481, có tín hiệu. Không dùng clip này đo hiệu năng hay độ trễ loa.

## Đo tại chuồng cừu

| Số đo | [Gốc 1](before/perf1.json) · [2](before/perf2.json) · [3](before/perf3.json) | [Sau 1](after/perf1.json) · [2](after/perf2.json) · [3](after/perf3.json) |
|---|---|---|
| FPS trung bình từng lượt | 59,70 / 57,00 / 59,32 | 59,95 / 59,80 / 59,90 |
| p95 ms | 16,8 / 16,8 / 16,8 | 16,7 / 16,7 / 16,8 |
| p99 ms | 16,8 cả ba | 16,8 cả ba |
| Khung trên 100 ms | 0 / 7 / 0 | 0 / 1 / 0 |
| Khung dài nhất ms | 50 / 1083,3 / 66,7 | 33,4 / 116,6 / 33,4 |
| Draw trung vị / đỉnh | 22 / 39 cả ba | 22 / 38 cả ba |
| Mở fixture ms | 4447 / 2847 / 3439 | 3277 / 2253 / 1786 |
| Byte truyền | 405383 | 410041 |

Trung vị FPS trung bình 59,32 → 59,90. Đỉnh draw giảm 1, tải fixture trung vị giảm 34,5%, byte tăng 1,15%. Có khung 116,6 ms ở khoảng clean1 lượt hai. Không đồng nhất mở fixture với tải lạnh chuẩn. Cả 72/72 lệnh trước và sau đều có thông báo rơm mới, không có lỗi console trong log. Giữ PB05A-02 mở.

Mỗi bản mở Chromium mới, ba context độc lập với đàn 16 con, đất trống. Giữ Shift, W đến z −4,92, A đến x −28,96, S đến z 33,08. Ngắm (−29, 34,7) cao 0,73 m. Kiểm HUD Dọn chuồng, chờ nóng 3 giây, đo 60 giây ở 1366×768 DPR 1 bằng measureScene. Bấm E 12 lần cách ít nhất 4,42 giây, kiểm revision và thông báo. Nhãn clean trong log chỉ cho biết khoảng giữa hai lệnh. Cảnh báo dropped chỉ ghi lần đầu tính cả tải. Không suy ra nguyên nhân của từng khung dài từ hai dấu này.

Đỉnh draw trung vị tăng 39 → 42 (+7,69%) khi mỗi chổi là mesh riêng và có thêm rơm di động. [Lượt giữa 1](probe/perf1.json) · [2](probe/perf2.json) · [3](probe/perf3.json). Gộp cán và nan vào hai nhóm có sẵn, chỉ cập nhật ma trận của chổi đang quét và khi trả về. Giữ rơm theo tay. Ca `npm.cmd test -- tests/unit/bonding.test.ts -t "brush instances"` qua 1/1.

Phép đo phụ độc lập có gắn bộ đếm, E ×10 cách ít nhất 1,52 giây. [Trước](before/timer.json) và [sau](after/timer.json). Hai lần đi đo sau bị timeout ở đoạn S trước khi đến chổi. Thêm đọc vị trí mắt và dùng A/D căn về giữa lối hai máng khi lệch hơn 0,22 m trước khi đi tiếp trong các lượt đo cuối. Không đổi timeout. Các callback rAF có lệnh vẽ lưu thời điểm, ms chạy callback phía CPU và số draw. GPU dùng EXT_disjoint_timer_query_webgl2, bỏ disjoint và kết quả chưa sẵn sàng.

| Phép đo phụ | Trước | Sau |
|---|---|---|
| Callback có vẽ, trung vị / p95 ms | 911 mẫu · 2,0 / 3,6 | 920 mẫu · 2,3 / 5,8 |
| GPU trung vị / p95 ms | 910 mẫu · 5,33 / 6,97 | 919 mẫu · 5,16 / 6,73 |
| Draw trung vị / đỉnh | 22 / 38 | 22 / 38 |
| Từ E đến lệnh phát đầu, trung vị / lớn nhất | 25,5 / 38 ms | 344 / 357 ms |

Sau sửa, cả 10 lệnh quét lên lịch âm rơm ở 335–357 ms, tương ứng mốc tay chạm cán 320 ms cộng thời gian nhận input và hiển thị. Mỗi âm gồm ba lớp cách nhau 56 ms. Trước sửa dùng hai lớp 180 ms ngay khi bấm. Tách khoảng 1,22 giây sau E và phần thời gian còn lại theo timestamp rAF, p95 callback CPU sau sửa lần lượt 5,6 và 7,5 ms, trước sửa 3,7 và 3,6 ms. CPU có biến động cả ngoài động tác. Phép đo phụ ngắn, có chi phí chèn bộ đếm, chưa cô lập được lịch CPU và độ trễ ghi.

## Kết quả D71

Từ cây sạch dùng plan theo scope trước sửa. Sau sửa lập [plan](t2-plan.txt) trên toàn diff rồi chạy [T2](t2.txt) một worker, không ép fresh, không chạy T3. Hai lệnh dùng cùng cờ.

```powershell
npm.cmd run test:plan -- --task sub-phase --scope animals,world,hands,audio,scene,session,input,inventory --workers 1
npm.cmd run test:changed -- --task sub-phase --scope animals,world,hands,audio,scene,session,input,inventory --workers 1
```

- Lần đầu T2 exit 0. Kiểm tĩnh, selector 22/22, typecheck, lint, unit 284/284 trong 18 file và build PASS. Cảnh báo Vite chunk Lake lớn hơn 500 kB vẫn còn. PowerShell đưa stderr của cảnh báo vào NativeCommandError trong bản ghi, exit build 0. Collection 79 ca trong 15 file, thực thi mới 72 chức năng và 7 đo riêng, 0 tái dùng, 0 skip, 0 retry. Có save, farm clock và câu theo D71.
- **A02–A13 PASS trong phạm vi hành vi tự động**. 38 ca bonding gồm con đang di chuyển, chờ, mất bữa, ID và lứa, ngắt giữ, quota, replay và nhịp thao tác. Hai hành trình mới cho [bò với chuột](cow-pet.png) và [vịt với chạm giả lập](duck-pet.png) kiểm châm, vuốt ngắt bữa, chống vuốt lặp và tải lại. Số phần vẫn 1, gắn bó 5, bò thu hai sữa. Vịt tắt AudioContext và rung. Đi đầu tuyến dùng phím, dùng stick trên chặng cuối ở vịt.
- [Gà trên touch giả lập](touch-pet.png) và desktop qua K11-01. Desktop / touch có khung đầu sau reload ở 1620 / 1626 ms, commit 3659 / 3656 ms, revision 35 → 36 / 36 → 37. Đều giữ hai trứng, tên và gắn bó 5 ở Mè. Hai mẫu chăm đạt 60,00 / 59,60 FPS, p95 16,7 / 16,8 ms, đỉnh 57 / 60 draw và 0 khung trên 100 ms.
- Mẫu đồng cỏ ba đàn đạt 60,00 FPS, p95 16,7 ms, đỉnh 69 draw như [T2 PB-04](../PB-04/t2.txt). Mẫu vườn 60 ô và kính có đỉnh 146 / 32 so với 141 / 33, đều 0 khung trên 100 ms trong 2 giây. Vườn tăng 3,55% và chạm mức cần điều tra so với mốc 145 của Phase 06.
- **PARTIAL về trải nghiệm**. So các khung trích từ 10 clip 960×540, Mè và Sen xoay đầu về tay, Mây tựa trán, Mận và Mật xoay sườn khi giữ. Có thể thấy tay áo dài ở ổ và nơi đặt chổi. Màu cán chổi ít tương phản với gỗ trong chuồng tối. Đường đi không cố định từng pixel. Chưa xác nhận mọi góc hoặc chất lượng model cuối của 09.6.

[Lượt rà soát sau cập nhật hồ sơ](recheck.txt) dùng cùng hai lệnh trên. Kiểm tĩnh và collection chạy mới, tái dùng PASS của selector, typecheck, lint, unit, build và 79 ca Chromium khớp đầu vào. Không cộng các ca tái dùng vào số ca đã chạy.

### Kiểm tra riêng đỉnh draw ở vườn

Dùng lại peak, photo và profile của depth, 48 ô ngoài, tổng 60 cây chín, 16 con, W −5,6 và D 17,1 rồi ngắm (18, 0) cao 0,3 m. Kịch bản đo tạm lần đầu thiếu snapshot trong phạm vi hàm profile, dừng trước khi có số. Truyền đủ snapshot và measureScene, giữ đúng 3 giây chờ và cửa sổ 2 giây. [Tọa độ và log](probe/garden.txt) khớp từng cặp, mỗi lượt dùng context riêng. Các lượt [trước 1](before/garden1.json), [2](before/garden2.json), [3](before/garden3.json) và [sau 1](after/garden1.json), [2](after/garden2.json), [3](after/garden3.json) đều có đỉnh 141 / 146 / 145 theo cùng thứ tự, p95 trung vị 16,8 ms, không có khung trên 100 ms. Trung vị FPS trung bình 58,50 → 60,00. Mốc 146 có ở cả hai bản khi vị trí mắt trùng nhau. Chưa thấy chi phí draw tăng ở tuyến này. Giữ theo dõi dài hạn.

## Giới hạn

Chưa có playtest với người chơi, Chrome Android hoặc Safari iOS thật. Chưa đo độ trễ thực từ tay đến màn, loa hay mô-tơ rung. Mười clip Playwright không thu âm. Chỉ clip MediaRecorder có tín hiệu âm trong game. Còn kiểm tầm xa, tay áo, độ khớp của từng ngón, chuyển động khi đổi slot nhanh hoặc quay lưng, Giảm rung, đa chạm và khả năng tiếp cận trên máy đích. Giữ [các issue](../../../KNOWN_ISSUES.md) và yêu cầu nghiệm thu trước đó.
