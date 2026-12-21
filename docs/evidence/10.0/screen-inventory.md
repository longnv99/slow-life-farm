# 01 · Kiểm kê giao diện

Đơn vị đếm là một bề mặt hoặc trạng thái có nhiệm vụ hay quy tắc thoát riêng. Gộp các biến thể chỉ khác nội dung (loài, công thức, trang sổ). 44 mục hiện hữu S01–S44. Mã S trong cột **Màn** là mã nội bộ báo cáo. Cột cuối dùng ID của [ma trận](../../INTERACTION_MATRIX.md) và AC bổ sung cho UI-00.

Module dưới [src/ui](../../../src/ui/), đuôi .tsx trừ play.ts. FS = FarmSession, I = Input, W = WeatherService. A = E, nhấp hợp lệ hoặc nút tương tác, X = hủy theo ngữ cảnh, K = phím, T = chạm, M = chuột. “Cảnh” có nghĩa input thế giới đang bật. “Tự” không có điều khiển riêng. “DOM” là focus tự nhiên, chưa xác minh mọi lần chuyển. Dấu — chỉ trường hợp không áp dụng. Tất cả đường ghi còn chịu guard ở [bảng phục hồi](navigation-flow.md). Xem [ảnh và số đo](review.html).

|Màn|Bề mặt và mục đích|Module · chủ state|Điều kiện và vào|Hoàn tất|Hủy · quay lại|Focus · input|Dữ liệu và lỗi|ID · AC|
|---|---|---|---|---|---|---|---|---|
|S01|Đọc nông trại|play · PlayRequest/FS|Mở trang, reload|Chọn world hợp lệ|Rời trang · mở lại|Tự|v6, migrate, hỏng → S04|S10 SAVE-02|
|S02|Mở cảnh|App · ready/Lake|Suspense, chưa có khung|H17 hoặc ưu tiên lỗi/cá|Rời · reload|status, tự|Chờ GPU, không ETA|S09 UI-02|
|S03|Cần WebGL2 / mất context|App · supported/lost|Thiếu API hoặc contextlost|Restore hoặc tải lại|Rời · S01|alert, nút KMT|Scene dừng, ghi đang chờ|S09 QA-03|
|S04|Cảnh báo đọc/ghi|App · FS.status|error, không pending|Mở S39, xuất|Đóng bảng · cảnh báo|alert, KMT|Hỏng, quota, conflict|S10 SAVE-02|
|S05|Thẻ chỉ xem|App/Saves · FS|Writer khác giữ khóa|Đóng thẻ kia, tải lại|Đóng thẻ · S01|alert, KMT|Read-only, không cấp writer mới|S08 SAVE-05|
|S06|Thức giấc và Bỏ qua|App/play · Wake|S01–02 xong, hết pending|Hết cảnh, Skip hoặc OFF → S08|Esc dừng · S07|Space, MT|Không tick farm, blur|H17 VA-08C|
|S07|Dừng khi mở mắt|App · paused|Esc/blur trong H17|Tiếp tục H17|Đóng · tiếp cảnh|Tiếp tục, KMT|Freeze, tránh gọi lần hai|H17 U04 UI-02|
|S08|HUD vị trí, giờ, nguồn|App/Weather · hud/W|Chơi, có HUD|Đọc, đổi vùng|H · mắt hiện lại|Cảnh, H/MT|Live/cache/mô phỏng, offline|U03 W09 UI-02|
|S09|Tâm và đích|App · I.aimId/hud|Nhìn, ngoài câu|Ray hợp lệ sáng tâm|Rời đích · tâm thường|Cảnh, kéo/vuốt|Sai tầm, khuất, tay bận|P03 P09 WORLD-02|
|S10|Gợi ý, toast|App · hud.prompt/message|Gần vật hoặc có tin|A hoặc tự hết|Rời · HUD|live polite, A|Sai tool, chờ ghi, tin chồng|P10–11 UX-01|
|S11|Thanh nhanh và ẩn HUD|App · hidden/reset/fullscreen|Nav khi chơi|Mắt, túi, sổ, hiên, pause, fullscreen|H/mắt, Esc · HUD|KMT, aria-label|Reset khóa khi câu, fullscreen bị từ chối|P07 U03–05 UI-02|
|S12|Sáu slot dụng cụ|App · I/hud.slot|Footer hiện|1–6 hoặc chọn|X/đổi · S08|pressed, KMT|Đang giữ, đổi slot|P08 P12 UX-01|
|S13|Cần đi, chạy, nhảy, action|App/browser · I|Coarse pointer|Giữ/vuốt, nhả|Cancel/xoay · cảnh|T, capture theo ID|Mất capture, Assist|P01–04 UI-04|
|S14|Giống và phân|Garden.Supplies · I|Slot 3|Chọn hoặc lặp 3|Đổi slot · HUD|pressed, KMT|8 giống, phân, tồn 0|F02 UI-03|
|S15|Đất và tiến độ cây|Garden.Inspector · FS|Nhắm luống|A, giữ tưới, thu|Nhả/X/rời · HUD|Cảnh, progress|Trống, ẩm, ETA, hết hạt|F01–09 FARM-01–07|
|S16|Xác nhận nhổ|App · remove/FS|Tay trống, cây sống, Nhổ cây|Xác nhận, kiểm lại cây|Giữ cây/Esc · HUD|Giữ cây đầu, KMT|Mất cây, không hoàn hạt|F10 UI-03|
|S17|Đàn và chăm sóc|App · FS/agents|Ngắm con, máng, ổ|A/giữ giỏ|Nhả/X · HUD|Cảnh, progress|Ngủ, cooldown, đầy túi|A01–13 AN-01–06|
|S18|Túi|Inventory · App.panel/FS|I, nav, pause, thùng|Chọn, trang bị hoặc S20|Tiếp tục/I/Esc · HUD|Tiếp tục đầu, KMT|24 ô, rỗng, pending|I01 I03 UI-03|
|S19|Kho|Inventory · second/FS|Tab Kho trong S18|Chọn món, lấy|Tab Túi · Tiếp tục về HUD|pressed, KMT|48 ô, rỗng, khóa khi cá chờ|I02 I06 LIFE-01|
|S20|Số lượng và biên nhận|Inventory · number/FS|Có món được chọn|±/nhập/Tất cả, gửi|Đổi món · panel, trước gửi|input numeric, KMT|Preview, busy, sai lượng, hết chỗ|I04–09 SAVE-01|
|S21|Sổ đàn trong túi|Inventory · details|Mở Đàn vật nuôi|Đọc trạng thái|Thu gọn · S18|summary KMT|0–16 con, số đã thu|A14 UI-03|
|S22|Quầy mua|Inventory · shop/FS|A ở stall|Mua → S20|Tiếp tục/Esc · HUD|Tiếp tục, KMT|Giá, tiền, đầy|I07–08 LIFE-02|
|S23|Bán từ túi|Inventory · second/FS|S22 → Bán|Bán → S20|Đổi tab · thoát về HUD|KMT|Lọc món, rỗng, sổ cá|I09 LIFE-02|
|S24|Mở rộng và cứu trợ|Inventory · offers/relief|Tab Mở rộng hoặc đủ điều kiện nhận hạt|Chọn và xác nhận, nhận|Đổi tab/đóng · HUD|DOM KMT|Điều kiện mua, thiếu xu/chỗ|I10–14 LIFE-02|
|S25|Ném và chờ|Fishing.LineHud · FS.fishing|6 ở bến/bờ|Giữ, nhả, đợi cắn|X/slot · HUD|Cảnh, meter, A|Sai vị trí, hụt, gián đoạn|C01–05 FISH-01|
|S26|Giật và kéo|Fishing.LineHud · fishing|Bite|A, giữ/nhả → S27|X/đứt · HUD|live, A|Căng, tuột, quá giờ|C06–11 FISH-02–04|
|S27|Kết quả và cá chờ|Fishing.Result · FS|Caught hoặc reload pending|Giữ/Thả sau ghi|Esc bị chặn · HUD/H17 sau quyết định|Modal, KMT|Kỷ lục, saving, đầy, lỗi → S39|C11–13 FISH-05|
|S28|Cất khi cá chờ|Result/Inventory · panel/FS|Túi đầy → Cất đồ|Cất → quay lại → Giữ|Quay lại/Esc · S27|body khi đổi, KMT|Chỉ cất, kho đầy, revision|I05 C12 FISH-05|
|S29|Bếp và công thức|Kitchen · id/species/FS|A ở bếp|Chọn món/cá → nấu hoặc ăn|Đóng/Esc · HUD|Đóng, KMT|Thiếu, hết chỗ, chờ lưu|H09 LIFE-03|
|S30|Nấu và thưởng thức|Kitchen.MealHud · serving|Đơn hợp lệ|Active → saving → served|Hủy khi active · HUD|status, progress, X/MT|Chờ, lỗi ghi, không thưởng sớm|H10–11 LIFE-03|
|S31|Cửa, đèn, ngồi, nghỉ, lò|App · FS.fixtures|Ở gần, A|Đổi trạng thái, đứng dậy|X theo pha · cảnh|Cảnh, A/nút Auto|Vướng, lối ra, không tua giờ|H01–06 H08 LIFE-05|
|S32|Chọn đồ uống|App · choosingDrink/fixtures|A ở bàn|1/2 hoặc trà/cà phê|Thôi/X · cảnh|KMT|Đang rót/nhấp, ngắt|H07 LIFE-05|
|S33|Kệ trang trí|Homestead.Cabinet · FS|A ở kệ|Chọn đồ → S34|Trở về · HUD|Món khả dụng, KMT|Đã đặt, vị trí ô|H12 LIFE-04|
|S34|Đặt thử, xoay, cất|App · decor/fixtures|Nâng đồ hoặc khay|Xoay, A đặt hoặc cất|Hủy/X · cảnh|Tâm, A, MT|Ngoài tầm, ô bận, chưa ghi|H12–14 LIFE-04|
|S35|Creative trang trí|Cabinet/App · creative|Thử trong Creative|Thử, thoát bỏ nháp|Bỏ nháp · HUD|DOM KMT|Không ghi layout, khóa túi|H16 LIFE-04|
|S36|Nhật ký bốn trang|Homestead.Journal/FishPages · page|Tab hoặc sách|Vườn/Đàn/Cá/Bếp|Tiếp tục/Esc · HUD|Nút trang, KMT|Mặc định Cá, chưa khám phá|H15 C14 LIFE-06|
|S37|Tạm dừng và cài đặt|App · paused/settings|Esc/nút/blur|Tiếp tục|Esc · HUD|Thời tiết đầu, KMT|Tóm tắt, 1/2/4×, Assist, wake, lỗi lưu|U04 U07 F14 UI-02|
|S38|Âm lượng|App · audio/mixer|Pause → Âm lượng, mute cả trong túi|Chỉnh tổng/nền/SFX|Thu gọn · pause|summary, slider KMT|Gesture, audio bị chặn|W13 UX-05|
|S39|Lưu và khôi phục|Saves · busy/FS|Pause, lỗi, cá chờ lỗi|Lưu ngay, xuất hoặc S40–41|Quay lại · nguồn, Esc tùy lớp|body → Tab, KMT|previous, beforeReplace, damaged|S01–05 SAVE-01–05|
|S40|Xuất và chọn tệp|Saves · ref/file|Xuất hoặc Nhập|Tải JSON hoặc preview|Hủy picker · S39|Picker hệ điều hành|Sai game, hỏng, >512 KiB|S03–04 SAVE-04|
|S41|Xác nhận thay thế|Saves · choice/FS|Nhập, backup, tạo mới|Xác nhận → reload|Hủy · S39|Hủy đầu DOM, focus body khi nhập|Kiểm revision, lỗi còn tại bảng|S04–06 SAVE-01–05|
|S42|Thời tiết, giờ, offline|WeatherPanel · W|Pause → thời tiết|Chọn vùng/Creative, Tiếp tục|Quay lại · S37|Đà Lạt → nút mở, KMT|Xin quyền, cache, stale, mô phỏng|W09–12 ENV-02–05|
|S43|Điều khiển và phím|Controls/App · settings|Cuộn pause, Đổi phím|Chỉnh, gán hoặc mặc định|Esc hủy gán · S37|KMT, phím mới K|Trùng phím, giá trị sai|U06–07 UX-02|
|S44|Góc nhìn và giảm rung|App · settings|Pause → FOV, động, Giảm rung|Áp dụng, lưu máy|Đảo lại · S37|Slider và toggle KMT|Khóa FOV động, lỗi settings|U07 PA-03|

**Chưa tính vào 44** · U01–02 Main Menu, Continue/New từ menu, Credits, U08 tutorial và trang Settings tách nhóm thuộc 10.2. S41 đã có tạo mới trong game. S44 là cài đặt camera. Chọn chất lượng bằng URL theo graphics.ts, chưa có bảng preset riêng. U09 Auto ở 11.4. P13 sau 10.1, bố trí tùy ý ở 10.4. Action Menu là đề xuất, không có lỗi “thiếu màn” cho các hạng mục này.
