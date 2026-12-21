# 09 · Chi phí giao diện trước sửa

**P0 theo D108** vì không đổi game. Đo dưới đây là chẩn đoán riêng, không phải P1/P2 hay số đo GPU đích. Cloud Linux, Chromium 156.0.8078.79, ANGLE Mesa llvmpipe LLVM 19.1.7 phần mềm, Low, DPR 1, 1366×768, một browser mỗi lần. [Build](measurements/build.json) từ a2fef3e. Hai lượt [live](measurements/live.json) và [motion](measurements/motion.json) dùng đồng hồ thật, không khóa khung, React DevTools hook chỉ đếm root commits, PerformanceObserver và MutationObserver. Không dùng studio đo thời gian vẽ.

## Khởi động và input

|Mốc từ navigation|Live · ms|Motion · ms|
|---|---:|---:|
|farm:loaded|1474|1215|
|Nút Skip vào DOM|13240|13382|
|H17 bắt đầu|13279|14272|
|H17 kết thúc|21118|20957|
|Footer HUD vào DOM|21142|20975|

Live nhận Lake JS lúc 1006 ms, hai ảnh thông xong lúc 2581 ms, tác vụ dài nhất 10.604 ms. Nút Skip là tín hiệu tương tác sớm, HUD là mốc chuyển điều khiển theo useLayoutEffect. Mẫu đọc sau W có dịch XZ ở 26.820 ms, gồm cả chụp/đợi của harness. Chưa tách được frame hiển thị vật lý đầu tiên. Tải asset mạng đã xong trước Skip, phần sau gồm decode, khởi tạo WebGL, scene và lịch browser. Chưa có trace tách từng shader. Không quy toàn bộ cho React hoặc IndexedDB.

## Túi từ HUD

[Motion](measurements/motion.json) sau P07, ba cặp I/Esc mỗi điều kiện xen kẽ. Nhấn W trước I và giữ qua mở, nhả trong bảng. Cả ba mẫu có Z thay đổi trước I. Số từ keydown tới thay đổi open của dialog, rồi rAF đầu có nút hiện và enabled (đóng dùng nút nav). rAF là cơ hội vẽ, không phải lúc pixel lên màn. Đơn vị ms, giữ thứ tự kể cả mẫu đầu.

|Điều kiện|Mở DOM|Mở rAF|Đóng DOM|Đóng rAF|Commit mở / đóng theo khoảng lấy mẫu|
|---|---|---|---|---|---|
|Đứng|28,3 / 7,0 / 4,5|462,5 / 563,4 / 430,9|9,8 / 6,5 / 4,3|546,2 / 512,6 / 533,5|3,3,3 / 3,3,3|
|Giữ W|8,6 / 7,9 / 8,7|526,7 / 496,9 / 457,8|6,8 / 6,0 / 4,3|511,9 / 476,1 / 443,7|4,3,3 / 3,3,3|

Trung vị mở DOM 7,0 và 8,6 ms, cơ hội vẽ 462,5 và 496,9 ms. Đóng 533,5 và 476,1 theo trung vị rAF. Mẫu đầu ở cabin trong live có lần giữ A nhưng XZ không đổi trước mở, nên tách riêng. Sáu lần ở cabin có rAF mở 894–1525 ms. Không suy nguyên nhân chậm chỉ từ n=3. Khi giữ W và mở I, input nền bị clear theo chủ ý.

- **HUD** · 257 phần tử DOM cả document khi chơi (kể cả dialog đóng), 153 khi mở túi. Giữa before và sample, mỗi cửa sổ hai rAF, số commit đứng 0/0/2 và đi 1/0/0. App so các trường HUD và bỏ cập nhật trùng khi không câu. Khi có fishing, điều kiện rút gọn không còn đúng. Chưa tách render từng component, thời lượng commit hoặc GPU riêng HUD.
- **Bộ nhớ và layout** · Vòng Motion từ idle-before đến w-close cuối, heap 44.873.097 → 44.866.563 byte, số long task tích lũy giữ 7, lớn nhất 10.488 ms đã có trước vòng. Tổng layout-shift loại recent input 0. Không ép GC. Sáu vòng không đủ loại trừ rò rỉ, scroll jump hoặc tràn chữ.
- **Chờ ghi** · Lưu ngay 143 ms. Biên nhận cất/lấy 243/153, mua/bán 336/71 ms. Đồng hồ automation bao gồm định vị, click, rAF và chờ thông báo. Không thể trừ các số này khỏi thời gian mở. [Tình huống cụ thể](friction-matrix.md).
- **Chi phí giao hàng** · CSS 24,43 kB (6,53 gzip), JS entry 400,39 (135,03), Lake 1.239,94 (371,48). Cảnh báo Vite chunk >500 kB vẫn còn. Trước và sau audit cùng mã và cùng dist, Δ runtime theo diff bằng 0, không có benchmark “sau”. Ảnh và báo cáo nằm ngoài bundle.
- **Đo lại** · 10.1 hover/press, 10.1A PA-03a, 10.2 startup, 10.3 danh sách đầy và giữ câu, 10.4 ba ngón. 11 kiểm trên Iris Xe, máy yếu và điện thoại theo [Budget](../../PERFORMANCE_BUDGET.md), phân tách frame, commit và chờ lưu, stress/soak riêng.
