# Known issues

## D180 · Thẻ cá và ô chọn khi hiện thanh công cụ · Đã sửa trên Chromium

[Minh chứng](evidence/mobile-ui-fit/README.md). Thẻ thấp chuyển sang dạng ngang. Đã kiểm hai mép vùng chạm của select và nhãn nút. Bảng chọn hệ thống iOS thật còn UNVERIFIED.

## D179 · Chuyển ứng dụng trên iOS · UNVERIFIED

iOS có thể dừng trang trước khi gửi xong. Chờ **Đã đồng bộ** trước khi chuyển. Dữ liệu đã ghi trên máy sẽ được kiểm tra lại khi mở game. [Hai hồ sơ mô phỏng, giới hạn và QA](evidence/16/README.md).

## D178 · Cài từ trình duyệt trên máy thật · UNVERIFIED

Tùy hệ điều hành, ứng dụng trên Màn hình chính có thể mở kho riêng. [Sao lưu trước khi cài](evidence/mobile-game-mode/README.md) và chỉ nhập nếu cần. JSON không chứa ảnh, cài đặt hay cơ chế đồng bộ. Việc xóa dữ liệu trang, gỡ ứng dụng hoặc hệ điều hành thu hồi dung lượng có thể làm mất bản cục bộ. Giữ tệp bên ngoài ứng dụng. Trước phát hành, kiểm Safari → Tệp → ứng dụng, vùng an toàn, quay lại sau khi hệ điều hành đóng ứng dụng và trình cài Android. Nếu tab cũ giữ giao diện cũ, lưu và đóng hết phiên cũ rồi mở lại khi có mạng.

## D175 · BL-07 · PARTIAL

[Hình và số đo](evidence/15/README.md) dùng Chromium SwiftShader. Một số nhánh mỏng khi nhìn ngang atlas, lá và hoa nhỏ mất chi tiết từ xa trên Low. Người kiểm phần cứng cần đối chiếu tuyến hiên–bến trên GPU mục tiêu, Android/iOS và chuyển Auto khi đi giữa các cụm trước khi phát hành. [D176](evidence/15/optimization/README.md) cho phép xét merge riêng. Không dùng số đo giả lập để đóng PF-02/03.

## D173 · Cabin Overhaul · PARTIAL

- [D174](evidence/14/direct/README.md) đã bỏ menu cũ và sửa khung chọn xuyên qua rèm. Cần thử độ dễ nhắm khi hai công tắc sát nhau trên điện thoại thật. Khi đang ngồi phải đứng lên để chỉnh rèm. Đèn phòng và đèn đầu giường đã gạt tay trở về tự động vào phiên mới.

- [Đã kiểm lại](evidence/14/refinement/README.md) hiện tượng hai hàng nút chồng vùng chạm, phím lọt qua màn hình nghỉ, kẹp ảnh chìm vào rèm, màu cây lan sang gạch và ngón xuyên đĩa. Giữ giới hạn nghiệm thu bên dưới.

- [Góc quay và số đo](evidence/14/README.md) dùng Chromium phần mềm. Còn kiểm va chạm động của mèo với đồ dời chỗ, thao tác đồng thời, độ trễ, nhiệt và pin trên thiết bị thật. Chưa nghe và duyệt chuông trên loa điện thoại. Trình duyệt nền có thể trì hoãn hẹn giờ.
- Bản game cũ không đọc world v8. Giữ bản xuất v7 trước khi nâng cấp nếu cần quay lại. Album ở IndexedDB theo hồ sơ. Đổi máy, xóa dữ liệu trang hay dùng trình duyệt khác sẽ không chuyển ảnh và phối màu theo tệp nông trại.
- Kính dùng phản chiếu đèn xấp xỉ. Low hạn chế chuyển động giọt nước và chi tiết thông qua cửa sổ. Bóng đèn cục bộ dùng vùng sáng và bóng tiếp xúc, không có bản đồ bóng riêng cho từng bóng đèn. Cần rà chữ với người bản ngữ ở cả 11 ngôn ngữ.

## D172 · Câu cá và bể thủy sinh · PARTIAL

- [Chuyển động sau PR #57](evidence/fishing-c/motion/README.md) đã được đối chiếu ở ba đoạn từng trượt lùi. Khi tránh nhau trong góc hẹp, cá có thể dừng lâu hoặc dịch nhẹ theo chiều sâu. Chưa kiểm mọi tổ hợp đàn, độ trễ khung hình hoặc mức tiêu thụ pin trên điện thoại thật.

- [Bể 300 điểm](evidence/fishing-c/capacity/README.md) đọc được save cũ. Khi quay lại bản cũ, đưa cá vượt giới hạn cũ về túi trước khi chuyển hoặc giữ bản xuất trước khi chơi. Bản cũ có thể từ chối cả save chứa đàn vượt quy tắc cũ dù cùng định dạng v7.

- [Số đo](evidence/fishing-c/README.md) đến từ SwiftShader trên Cloud. Chưa xác nhận FPS, nhiệt, thời lượng pin, độ trễ chạm hay độ mượt trên iOS, Android và GPU desktop thật. Kiểm lại khi đủ 20 cá, đi dọc sofa, đổi góc nhìn và mở quản lý trước khi nghiệm thu phát hành.
- [Bản đủ 90 biến thể](evidence/fishing-c/school/README.md) tăng 264.873 byte tài nguyên cá so với bản thử 5 biến thể. Mức Low gộp bớt tia vây và râu. Giữ nguyên số yêu cầu tải so với bản thử. Chưa xác nhận thời gian tải lạnh qua mạng di động hoặc độ rõ của vây trên màn hình điện thoại thật.
- Cá tránh nhau bằng vùng bao và các vùng trống quanh lũa. Vây dài có thể giao nhau lúc quay gấp. Kính và bóng bể được mô phỏng. Hệ thống cắt bể theo góc nhìn, tường, khoảng cách và trạng thái trang, chưa xét mọi vật cản nhỏ trong nhà.
- World v7 đọc v1–6. Bản game cũ không hiểu v7. Giữ tệp xuất từ bản cũ nếu cần quay lui. Chưa kiểm đọc bản dịch với người bản ngữ cho từng ngôn ngữ.

- [Đối chiếu sau khi sửa tám vấn đề](evidence/fishing-c/tankfix/README.md). Hai cặp cá từng xuyên thân đã qua kiểm tra với hai đàn 20 con. Có thể còn hiện tượng chồng hình khi nhìn từ phía trước. Cần kiểm thao tác chọn cá thật trên màn hình nhỏ và độ mượt khi Auto đổi mức trong lúc ngắm.

## D171 · 13.6 · WOOD-01–04 · Duyệt hình PARTIAL · Thiết bị thật UNVERIFIED

[Ảnh và chi phí Cloud](evidence/13.6/refinement/README.md) lấy từ Chromium với SwiftShader. Đã tự rà theo bốn mẫu. Đã thay chân đèn bến bằng trụ cầu cùng tiết diện và [đối chiếu ngày đêm](evidence/13.6/dock-lamp/README.md). Chờ chủ dự án duyệt hình trong PR #54. Trước phát hành, QA kiểm thêm độ rõ của chữ lúc trời tối, rung vân khi di chuyển, khe dây dưới đèn và chi phí ở bến, hiên và chuồng trên Iris Xe, Android và iOS ngang. Chưa xác minh FPS, pin, nhiệt hay VRAM thực. Giữ nguyên các tồn đọng trước.

## D169 · 13.5 · C04–10 trên GPU và điện thoại thật UNVERIFIED

[Bản sửa PR #53](evidence/13.5/fixes/README.md) cần đối chứng thêm trên máy thật khi nhiều vòng sóng chồng nhau, cá đảo hướng sát bờ và thanh dụng cụ ẩn/hiện trong lúc điều khiển cảm ứng.

[Minh chứng Cloud](evidence/13.5/README.md) dùng kết xuất phần mềm. Trước phát hành, QA cần đối chứng độ rõ của cá dưới nước, giữ/nhả guồng trên Android và iOS ngang, chi phí shader và độ mượt khi Low có mưa, ở Iris Xe và điện thoại đích. Chưa đo FPS, pin hay nhiệt. Giữ nguyên các tồn đọng cũ.

## D167 · 13.4 · Đèn và thường xuân trên thiết bị thật UNVERIFIED

[D177 · Shamrock](evidence/13.4/shamrock/README.md) kiểm lại IVY-01/02 trên Chromium phần mềm sau #61. Trước phát hành, QA cần kiểm độ rõ ngọn non, ánh đèn và giọt mưa khi nhìn xiên qua kính trên GPU đích, Android và iOS. Giữ phần thiết bị ở mức UNVERIFIED.

[D168 · Bản sửa PR #52](evidence/13.4/fixes/README.md) đã kiểm cục bộ vùng chọn bầu đèn, lá trong khung ghế, va chạm chậu và chuyển sáng khi đồng hồ tương tác dừng trong Creative. Cần kiểm lại độ rõ của lớp kính Low và thao tác nhắm trên thiết bị thật.

[Đối chiếu theo góc](evidence/13.4/README.md) dùng Chromium với llvmpipe. Mẫu ngắn có dao động lớn, nhất là khi đổi góc nhìn. Cần kiểm độ mượt và bộ nhớ trên GPU thật, kính và lá qua mưa ở độ phân giải điện thoại, cùng lúc Auto đổi mức gần mốc chuyển chi tiết của đèn. Chưa đo VRAM hay tải kéo dài. Các vấn đề cũ giữ nguyên.

Đã xử lý đốm trên kính do nội suy mã vật liệu, chói ở bình dầu, vùng giao giữa lá và nẹp gỗ, hướng tay đỡ cạnh lối đi và trường hợp bộ biên dịch đếm trùng nguồn sáng gần.

## D166 · 13.3 · Hiệu năng thiết bị thật UNVERIFIED

[So sánh theo cảnh](evidence/13.3/README.md) dùng SwiftShader và thiết bị cảm ứng giả lập. Trên máy thật cần kiểm chi phí khởi tạo lần đầu khi tới gần chim, chuyển Low ↔ Medium, sương trước mặt nước, độ rõ của vệt sao trong ảnh nhỏ và khoảng nghỉ tiếng chim với loa điện thoại. Chưa có số VRAM, tải lạnh, FPS phần cứng hoặc thử kéo dài. Clip tua nhanh hai lần đổi thời tiết, không dùng để đo nhịp khung hình.

Đã sửa vệt mưa dừng cao hơn mặt hồ 48 cm và các vòng gợn xếp theo ô. [Kiểm tra khi mưa](evidence/13.3/rain/README.md) ghi nhận thêm một lệnh vẽ khi gợn hiện. Chưa đo trên GPU điện thoại.

[Sóng gió mạnh](evidence/13.3/rain/wind/README.md) đã kiểm ở hai góc từ bến. Cần kiểm chi phí tạo lưới ở lần gió mạnh đầu tiên, các lần chuyển mức đồ họa, nhiệt máy và sự rõ ràng của phao khi câu trên thiết bị thật.

[Kiểm tra sau review PR #50](evidence/13.3/review/README.md) đã tái hiện và sửa bướm đậu trên hoa bị lược bỏ và lần mưa đúng 5 giây bị bỏ qua. Sau khi đã đi qua cả ba mức chi tiết, bộ đệm hình học của hồ trên Low tăng khoảng 76,5 KiB. Chưa đo thời gian tạo từng lưới lần đầu trên điện thoại.

[Đường về hiên của Bug](evidence/13.3/bug/home.md) · Đã sửa lỗi ngồi lại trong bãi khi mưa hoặc trời tối ở (−20,89 m, 16,29 m). Khi cổng bị chặn hoàn toàn, Bug vẫn chờ để tránh xuyên rào. Chuyển động và chi phí tìm đường trên máy thật còn UNVERIFIED.

## D165 · Máy ảnh và album · UNVERIFIED trên máy thật

[QA 13.2](evidence/13.2/README.md) dùng Chromium phần mềm. Trước khi phát hành, đo thời gian nâng máy lần đầu, chụp và in liên tiếp, kiểm bộ nhớ, bàn phím IME, chuyển tab, tải PNG và giới hạn lưu trên Android Low và Safari iOS nằm ngang. Xóa dữ liệu trang web sẽ xóa ảnh. JSON chỉ có mã album, không sao lưu Blob. Bản game trước 13.2 kiểm chặt các trường của world và thiết lập phím. Giữ JSON đã xuất bằng bản cũ nếu cần quay lại.

[QA cập nhật album](evidence/13.2/album-update.md) mô phỏng hết dung lượng và tải mô hình chậm. Cần thử thêm trên thiết bị thật với bộ nhớ gần đầy, kiểm ghi chú khi bàn phím mở và tệp PNG trong trình quản lý tải xuống. 100 ảnh là giới hạn của game. Trình duyệt có thể hết chỗ sớm hơn.

## D164 · 13.1 · Mèo bên ghế cửa sổ · UNVERIFIED trên máy thật

[Bản dựng và bằng chứng 13.1](evidence/13.1/README.md). Đối chiếu [hotfix PR #46](evidence/13.1/hotfix.md) trên thiết bị thật khi chuyển từ hiên vào cabin và khi chạm hai nút cuối trong Tạm dừng. Trước phát hành, QA cần kiểm bàn phím đặt tên, phông chữ Nhật, Hàn, Trung và vùng chạm vuốt ve trên Chrome Android và Safari iOS nằm ngang. Kiểm tiếng meo, tiếng ngáy, chuyển động hàm và mức tiếng rừ rừ khi mở radio và thời gian khung lúc mèo chạy tới, nhảy lên ghế trên điện thoại cấu hình thấp. WebGL phần mềm không cho biết chi phí GPU trên máy thật.

Khi kiểm [các hoạt động mới](evidence/13.1/habits.md) trên điện thoại cấu hình thấp, quan sát điểm chạm giữa chân và má, hai chân luân phiên nhào đệm và chuyển động khi đổi khoảng cách hiển thị. Đo thời gian khung hình trên máy thật.

Khi ghi hình chậm bản thử `3fd956e` bằng WebGL phần mềm, bộ ghi nhận 2/203 mẫu báo ngừng phát sau khi vuốt, rồi radio tự phát tiếp. Đang lặp bài Peace. [Lượt ghi nhào đệm](evidence/13.1/habits.md) có 1/175 khung báo chờ khi bài về giây 0 trước lúc vuốt. Khung tiếp theo báo đang phát. [Chi tiết và giới hạn phép đo](evidence/13.1/README.md). Khi đối chiếu trên thiết bị, kiểm lúc lặp bài với cả trạng thái chờ và thời gian phát thực của phần tử media. Ca chạm trên Mobile Low qua cả lúc vuốt và uống trà.

Game đọc được bản lưu v1.0.0. Nếu cần quay lại v1.0.0, hãy giữ tệp đã xuất trước khi nâng cấp vì phiên bản cũ từ chối trường `cat`.

## v1.0.0 · Web release limits

[QA scope](releases/v1.0.0.md) · The launch checks used Chromium with software WebGL. Check touch input, rotation, audio and layout on real Android and iOS devices. Hardware frame times, extended play and the full regression suite remain unverified for this release. Prior issues below retain their recorded status.

## D162 · Bản dịch thư trên điện thoại thật · UNVERIFIED

[11.7G](evidence/11.7g/README.md) đã kiểm đủ 11 ngôn ngữ trên Chromium mô phỏng. Khi kiểm D160 trên Chrome Android và Safari iOS thật, xem thêm xuống dòng tiếng Đức, dấu tiếng Thái và chữ Nhật, Hàn, Trung.

## D161 · Nhạc menu trên điện thoại thật · UNVERIFIED

[11.7F](evidence/11.7f/README.md) đã kiểm trên Chromium mô phỏng. Cần kiểm trên Chrome Android và Safari iOS khi chạm lần đầu, tạm dừng từ hệ điều hành, chuyển ứng dụng, xoay máy, nghe qua điểm lặp và chạm hai nút gần vùng khuyết màn hình.

## D160 · Thư trên điện thoại thật · UNVERIFIED

UI-04 và UX-06 · [Bản dựng và ảnh 11.7E](evidence/11.7e/README.md). Trước phát hành, QA cần đối chiếu vùng khuyết, thanh trình duyệt, cuộn thư và nút X trên Chrome Android và Safari iOS ở tư thế ngang. Hiện chỉ có mô phỏng Chromium.

## D159 · Xoay máy thật · UNVERIFIED

UX-02/03/05/06 và UI-04 trên Chrome Android và Safari iOS còn cần QA thiết bị trước phát hành. Kiểm thanh trình duyệt, vùng khuyết, mất capture, quyền phát lại âm thanh và thứ tự focus khi xoay lặp. [Kết quả Cloud](evidence/11.7c/README.md). Từ 11.7C, chỉ đối chiếu góc ghế D157–158 trên điện thoại ngang hoặc tablet và desktop. Giữ lịch sử bên dưới.

## D158 · Độ rộng khung nhìn trên ghế

[Ảnh 11.7B](evidence/11.7b/README.md) dùng một điểm mắt cho mọi tỷ lệ. Màn hình dọc cần lia sang trái để thấy bến và sang phải để thấy trọn khay. Khung mới thay thế cách tự nới FOV và xoay đầu của D157. Chưa kiểm độ mượt, xoay thiết bị với thanh trình duyệt động hay nhiệt độ trên máy thật. Giữ các mục hiệu năng D155–156 mở.

## D157 · Góc ghế trên điện thoại dọc

[Đã kiểm lỗi cắt radio và tách trà](evidence/11.7/portrait.md) trên Chromium mô phỏng 390 × 844 và 360 × 800. Kiểm lại khi xoay trên máy thật, kể cả lúc thanh trình duyệt thay đổi chiều cao. Giữ các giới hạn D156.

## D156 · Độ mượt khi ngắm radio · PARTIAL

[Hai đường ngắm ở V5 Low](evidence/11.7/seat.md) không còn phát sinh biên dịch shader trên Chromium trong lúc đưa tâm ngắm tới radio. Cú lia từ lối đi vẫn có chi phí tạo VAO. Chưa đo thời gian khung trên GPU điện thoại hoặc tải thêm lúc khởi động. Giữ PB06-02 và K11-03/P06-02 mở. Khi có máy thật, vào game từ màn chính, thử cả ngắm radio lần đầu và quay lại, cúi nhìn đệm rồi quay về phía hồ.

## D155 · Xoay camera · PARTIAL

[Hồi quy cảm ứng và vào game](evidence/11.7/hotfix.md) đã qua trên Chromium mô phỏng. Đã giảm số lần tính ma trận và vẽ lại gương khi lia. Chưa tái hiện chính xác khung giật của thiết bị người chơi. Giữ PB06-02 và K11-03/P06-02 mở. Khi có máy thật, kiểm lượt lia đầu và lặp lại từ giường, ghế và hiên, cả khi trời mưa. Đối chiếu thời điểm giật với CPU, GPU và thao tác chạm.

## D154 · 11.7 · PARTIAL

**11.7D · 29/12/2026.** Đã xử lý phần vượt [ngân sách 100 MB](PERFORMANCE_BUDGET.md). Bản dựng còn [68.715.397 byte sau khi nén 12 MP3](evidence/11.7d/compression.md), gồm cả 14 bài và bìa. Danh sách đã chốt, [`fma-006`](ASSET_MANIFEST.md) nằm ngoài phạm vi. Chưa kiểm âm thanh trên thiết bị thật hoặc Vercel.

Khi dùng Tab ở chế độ thường, người chơi có thể khó nhận biết nút nào sẽ nhận lệnh. [Kiểm tra focus](evidence/11.7d/focus.md) xác nhận viền bàn phím vẫn hiện khi Chromium mô phỏng bảng màu bắt buộc.

[Chi tiết QA](evidence/11.7/README.md). Ca đi từ giường tới hiên đã qua trên Chromium với llvmpipe ở PR #36. Hai lần hết giờ trên SwiftShader vẫn có trong lịch sử. Cần xác minh luồng liên tục từ giường đến hiên trên GPU, âm lượng cảm nhận và định hướng trên loa hoặc tai nghe thật, cảm ứng và bộ nhớ trên thiết bị thật. Chưa có bài chính thức. Tệp trong `/music/` tải khi dùng, không được precache để phát ngoại tuyến. Tên bài tùy ý có thể cần phông hệ thống. Giữ tồn đọng D149–D153.

## D153 · 11.6B · Giới hạn kiểm chứng

[Phản chiếu khu chuồng](evidence/11.6b/README.md) mô phỏng trời, thông và hàng rào. Chưa xác minh chuyển động dài hạn và chi phí GPU trên máy thật. Giữ nguyên các tồn đọng cũ.

## D151 · 11.6 · PARTIAL

[QA](evidence/11.6/refinement/README.md) · QE4tsL tại 4c1cd6c · T3/P1 garden, 93 strategy, 693 unit, typecheck, lint và build qua. Trên 192 ca có 61 PASS, 3 FAIL, 96 DEFERRED_HARDWARE và 32 UNVERIFIED. REL-01 thời tiết PASS (59834 ms). Giữ PB-02, P08, PA-01 tại walk 12 giây, J03, PA02-01, REL-02 và Pending Hardware QA của D149. Cần kiểm các màn và câu động còn lại, font trên máy thật, trợ năng và P1. Development và Release PARTIAL. Cache ngoại tuyến cần cài xong trước khi mất mạng. Câu từ mô phỏng chưa có trong bảng vẫn có thể hiện tiếng Việt.

## D150 · 11.6 · PARTIAL

[QA và phạm vi](evidence/11.6/README.md) · Giữ D149 gồm PB-02, P08, PA-01, J03, PA02-01, REL-02 và thiết bị. Theo dõi thêm REL-01 hết 60 giây ở lượt rộng đầu và lượt riêng, chưa kết luận nguyên nhân. Còn kiểm bản dịch máy, câu động, dấu ghép, chữ dài trong game, đọc màn hình, offline khi chưa tải font, máy thật và P1. Chưa đủ bằng chứng xét Ready.

## 11 và 12A · D149 · PARTIAL

- PF-04 · Đã sửa vòng lặp Vừa 60 / Cao 50 FPS và vật cầm còn tham chiếu phòng cũ. [Mô phỏng và hồi quy](evidence/11/hotfix/README.md) qua. Auto vẫn thăm dò định kỳ để phục hồi khi FPS bị giới hạn. Kiểm thêm máy lai, nhiệt, độ trễ thử lại và chi phí chuyển trước nghiệm thu.
- PF-05 · [ddN8nc](evidence/11/hotfix/delta.json) vẫn FAIL PB-02, P08, PA-01 tại walk 12 s. Control 15 s chưa đo được W. Giữ J03, PA02-01, REL-02 và Pending Hardware QA. Chưa đóng lỗi từ kết quả mô phỏng.

## 12A · D148 · PARTIAL

[REL-02](evidence/12A/README.md) · @react-three/fiber 9.8.2 thiếu notice gốc trong gói cài, đã kèm thông tin tác giả và điều khoản MIT. Đối chiếu trước phân phối cùng quyền hình D131–135. Chưa có xác minh cấu hình trên hạ tầng Vercel. Tạm giới hạn ở thử riêng và backup trước, giữ mọi gate trước.

## 11 · D148 · PARTIAL

**PF-05 · OPEN** · [Ba FAIL gốc trên ứng viên](evidence/11/failures.json) và [đối chứng riêng](evidence/11/walk.json). Chậm tick dưới SwiftShader, vẫn cần kiểm hành trình đầy đủ trên GPU thật. Giữ J03 lần đầu và trần preset mở. Mốc xét lại trước nghiệm thu phần cứng hoặc phát hành. Không đổi D147.

[Cloud11](evidence/11/README.md) giữ toàn bộ lịch sử bên dưới. Low mở đầu từng vượt 122/120 draw, sau gộp 116 ở mẫu đối chứng. Còn chi phí đổi mức, upload, GC, Vite cảnh báo chunk, J03, PA02-01 và FAIL tại walk. Cần đối chứng trên máy thật theo [gate 11](../phases/11-qa.md).


## 10.5 · UI-05 · D145–147 · PARTIAL

- **UI04 · Theo dõi cuộn và chọn hạt.** [BdzKlB, P4zKwQ và G9MNA9](evidence/10.5/hotfix/controls.json) có kết quả khác nhau khi cuộn. 00xjnR trượt ở cuộn dải hạt và kiểm chín nút sau 10 s. [CjkjP9, gs7EES và oLnj3A](evidence/10.5/final/regression.json) đi hết khi tách khỏi các ca trước. Giữ cả hai FAIL đầu, chưa xác định nguyên nhân dao động. Kiểm lại sau ba ngón, xoay và đổi cỡ ở máy đích.
- **UI05-04 · Đã xử lý trong kiểm thử trên Chromium Cloud.** [Ca gộp](evidence/10.5/hotfix/README.md) hết 60 s ở ảnh dọc hoặc khi bấm I. Lượt 6Ut2DP riêng HUD và phím vẫn cần 60.493 ms tới focus cuối. [D147](evidence/10.5/final/README.md) tách HUD, responsive, chữ 200% và điều hướng. Đủ sáu ca PASS ở 00xjnR, giữ nguyên phím, ảnh và ngưỡng. Chưa có bằng chứng lỗi runtime.
- **UI05-03 · Đã sửa trên Chromium Cloud.** [SaveAlert](evidence/10.5/hotfix/README.md) từng nhận lệnh mở Túi khi đổi sang Tab, hoặc Nhật ký sau lỗi giao dịch. Chặn lệnh chơi khi dừng, giữ lối vào Túi chỉ đọc và trả focus về thao tác an toàn. Đối chứng thêm Back và phím thật ở 11.
- **UI05-01 · OPEN.** [Trước và sau](evidence/10.5/review.html) đã sửa Tab thoát bảng, mất focus khi lùi hoặc xem lô, nhãn tràn ở Tạm dừng và lựa chọn hệ điều hành bị cắt. Chưa có xác minh đầy đủ chữ lớn, zoom và tương phản theo cảnh, TalkBack, VoiceOver, Assist, âm/rung hoặc thống kê bấm nhầm trên người thật.
- **UI05-02 · OPEN.** [Đo lại I/Esc](evidence/10.5/README.md) trên llvmpipe, trung vị mở DOM đứng yên 7,0 → 9,1 ms, J03 cất rau 126 → 2.325 ms với bước dựng. [D146 · 5 mẫu mỗi bản](evidence/10.5/hotfix/README.md) cho trung vị trước/sau hotfix 722,0/687,6 ms, từ click DOM đến biên nhận 64,3/68,9 ms. Lần đầu chờ nhiều trước click. Cần đối chứng vẽ thật và P2 inventory. Giữ [ba FAIL](evidence/10.5/final/matrix.md) PB-02, P08 và PA-01 ở walk 12 s. Đối chứng 15 s thiếu mẫu, chưa quy nguyên nhân. [Phase 11](../phases/11-qa.md#access105) giữ riêng từng queue, PA02-01 và P2 porch.

## 10.4 · UI-04 · D144 · PARTIAL

- **UI04-02 · Chờ kiểm máy thật.** Chạy, Bỏ dụng cụ hoặc cần di chuyển lấn bảng chăm sóc trên màn ngang thấp. [Trước/sau](evidence/10.4/cards/review.html) tại 667×375, 844×390, 926×345. Sau sửa còn 0/72 cấu hình chăm sóc lỗi trên Chromium giả lập. [QA](evidence/10.4/cards/qa.md) giữ kiểm notch, cỡ chữ, tầm với và các loài khác tại [11](../phases/11-qa.md#mobile104).
- Giữ PB-02, P08, PA-01 FAIL tại walk 12 s. Không gộp hai hàng đợi [D144](evidence/10.4/cards/hardware-mobile104.json) và [D143](evidence/10.4/hardware-mobile104.json).

## 10.4 · UI-04 · D143 · PARTIAL

- **UI04-01 · OPEN.** [Đã kiểm giả lập](evidence/10.4/qa.md) trên nhánh từ `565c463`. Chrome Android, Safari iOS, notch/toolbar, bàn phím thật, capture đa chạm, độ mỏi, màn lai và playtest còn UNVERIFIED. Cỡ/vị trí có thể bị giới hạn khi thiếu diện tích. Cần xác nhận không che phao suốt quỹ đạo, kể cả khi thu dây.
- **P03 · PA02-01 vẫn OPEN.** Giữ FAIL 60 Hz trước đó. [Mẫu SwiftShader](evidence/10.4/latency.json) chỉ để truy vết. QA đối chứng độ trễ, P2 porch và các FAIL ở [11](../phases/11-qa.md#mobile104) trước release. Giữ D140, D141, D142 và các queue cũ theo từng nguồn.

## 10.3 · UI-03 · D142 · PARTIAL

- [Đã sửa và kiểm lại](evidence/10.3/final/README.md) gộp chồng cá, preview lần tiếp theo và focus khi lấy nguyên liệu. Tự phát hiện và sửa trạng thái nút khóa, cải thiện hàng cuối bảng Mở rộng. Ở 568×320 vẫn cuộn dọc 36 px trong Mở rộng và 148 px trong Bếp, ở 926×345 còn 25 px trong Mở rộng. Ghi nhận mẫu mở danh mục đầu chậm hơn, cần đối chứng P1.
- Giữ PB-02, P08, PA-01, các FAIL và nghĩa vụ D140 tại Phase 11 theo chỉ đạo chủ dự án. [Kết quả D142](evidence/10.3/final/qa.md) và [từng ca](evidence/10.3/final/matrix.md) tách kiểm giao diện từ panel với đi bộ, input thật và GPU. Không dùng fixture để kết luận đã kiểm khoảng cách hoặc nhắm vật trong cảnh.

## 10.3 · UI-03 · D141 · PARTIAL

- PB-02, P08 và PA-01 FAIL tại walk 12 s trên bản 10.3. Đối chứng không kết luận nguyên nhân. UI-04 HUD qua trên bản này. [QA](evidence/10.3/qa.md) và [ma trận](evidence/10.3/matrix.md) tách FAIL, ca chờ GPU và kiểm tay. Giữ hồ sơ D140 độc lập, gồm PB-02, P08, PA-01, UI-04 HUD và các lần thử lại trước đó.
- UX04/10 từng mất focus sau khi cất trong lượt review JOCMAR. Đã sửa việc dialog cá lấy lại focus khi số ô thay đổi. Cần đối chứng thêm trên trình duyệt di động thật. Với màn hình thấp, danh sách Mở rộng còn cuộn 27–36 px và Bếp ở 568×320 còn 148 px trong phép đo dựng dữ liệu.
- Trước release ở 11, kiểm chuột khóa ở luống, đàn, món vừa nấu, trang trí, Esc và quay lại sau dialog. Kiểm nhập/xuất thật, quota, phóng chữ, phần bàn phím ảo che nội dung và chạm ba ngón. Đo P1 và các hành trình bị hoãn trên đúng bản theo [queue 10.3](evidence/10.3/hardware-gameplay103.json). Không đồng nhất thời gian cập nhật một thanh giữ với hiệu năng toàn cảnh.

## 10.2 · D140 · PR #27 · PARTIAL

[Đối chiếu D139 → D140](evidence/10.2/final/qa.md) giữ nguyên lịch sử. SAVE-03/04, P13 quyền, Pause 1366, UI-04 luống, WebGL2 1366, settings hỏng và W10 đã qua Chromium phần mềm. UI-04 HUD qua hai lượt rộng nhưng delta cuối hết 10 s khi đọc tâm nút Hiện giao diện. Cần kiểm cả vùng bấm và thời gian phản hồi. PB-02, P08, PA-01 vẫn FAIL tại walk 12 s. Đối chứng W không ghi được tick, chưa thể phân loại lỗi môi trường. Chặn nghiệm thu các bước thu hoạch, rollback, giữ cần, dừng và nhảy chưa đi tới. Kiểm lại GPU thật, thiết bị lai, touch, thời lượng H17, hiệu năng và phục hồi tệp ở 11.

## 10.2 · UI-02 · PARTIAL

[Đối chiếu P13](evidence/10.2/review.html) · Hai lỗi không thể chọn dưới Pointer Lock có test hồi quy. [D108 và danh sách cần kiểm lại](evidence/10.2/qa.md) giữ các lần hết giờ, cả khi kiểm hẹp sau đó đạt. Chưa xác nhận hiệu năng GPU, thiết bị lai, touch thật hoặc đóng các FAIL của D137. Chặn nghiệm thu đường lưu, thưởng và điều khiển nào thiếu bằng chứng an toàn. Giữ từng queue theo nguồn.

## 10.1A · UI-01A, P03 và P13 · PARTIAL

[Hotfix D138](evidence/10.1A/hotfix/README.md) · Đã sửa nhận nhầm pointerlockerror khi thay cảnh. Cần kiểm trên máy thật. Với API void, lỗi mơ hồ có thể cần tới 60 s để chuyển về Kéo khi không có thêm kết quả. Giữ cả 24 FAIL và 111 ID bàn giao, 30 ưu tiên.

[D sau tinh chỉnh](evidence/10.1A/final/regression.md) · Chromium 10 PASS, 24 FAIL, 87 DEFERRED_HARDWARE. Ba ca UI-01A lần này hết giờ. Ưu tiên kiểm cấp quyền, nhả khi đổi UI, fallback, di chuyển và toàn vẹn giao dịch. [Giới hạn legacy](evidence/10.1A/final/input.md) khi API void im lặng hơn 60 s sau dispose. [Đối chiếu hàng đợi](evidence/10.1A/final/hardware.md) trước khi kiểm máy thật.

D trước review có 8 FAIL do hết thời gian ở PB-02, P08, PA-01, hai UI-04, scene 1366 × 768, khôi phục cài đặt lỗi và W10. Chưa kết luận nguyên nhân. [QA, lỗi và điều kiện kiểm lại](evidence/10.1A/tests.md) · Chủ dự án và QA kiểm lại danh sách trên Windows, Iris Xe, Chrome và Edge, chuột thật và máy lai ở Phase 11 hoặc trước release. Chưa kết luận về độ trễ vật lý, cảm giác xoay, cách OS xử lý Escape hay quyền sau lần người dùng từ chối. Có thể dùng Kéo trong lúc chờ. Giữ lỗi gốc D135 và tất cả các hàng đợi cũ.

## 10.1 Mobile V3.3 · D135 · PARTIAL

[QA cuối PR #25](evidence/10.1/mobile-v33/final/README.md) xác nhận đã sửa khung ngang nhỏ và hai điểm chồng khi có lề an toàn. PB-02, P08 vẫn FAIL ở bước đi trên cả main và PR. [Đối chứng](evidence/10.1/mobile-v33/final/comparison.md). Giữ các hành động chuột sau timeout ở trạng thái chưa xác minh và các nghĩa vụ máy thật trong Phase 11.

[Lượt kiểm nút trên thẻ cây và câu cá](evidence/10.1/mobile-v33/actions/README.md) vẫn ghi nhận PB-02 và P08 hết thời gian di chuyển. Kiểm khả năng phân biệt các biểu tượng trên màn hình cảm ứng thật.

[QA Cloud, giới hạn và bàn giao](evidence/10.1/mobile-v33/README.md) · [Đối chiếu](evidence/10.1/mobile-v33/review.html). Vùng an toàn dùng biến CSS giả lập. Safari iPhone có và không có thanh trình duyệt, Chrome Android, bàn phím ảo, thao tác đồng thời, chữ 200%, giảm độ trong suốt, hiệu năng GPU và các nhánh gameplay chưa kiểm đều UNVERIFIED đến khi có bằng chứng. Kiểm lại trước release tại Phase 11. Giữ nguyên các FAIL cũ bên dưới.

## 10.1 Refinement · Final QA · PARTIAL

[Ma trận](evidence/10.1/refinement/browser.md) · [Đối chứng và rủi ro](evidence/10.1/refinement/final-qa.md). Loading, recovery H17 và chạm giữa hai khung hình PASS. Chạm tự nhiên trên SwiftShader tới sau khi nút đã biến mất. Ba FAIL D và hai FAIL P10 ở C đều dừng trong bước đi bộ. Không suy PASS hành trình còn lại từ đối chứng chức năng. Đối chiếu trên Iris Xe, touch thật và [queue final24](evidence/10.1/refinement/hardware-final24.json) ở Phase 11 hoặc trước release. Giữ chặn phần liên quan nếu có sai dữ liệu hoặc tái hiện lỗi trên GPU.

## 10.1 Refinement · PR #24 sau sửa lỗi · Lịch sử 96010ac · PARTIAL

[Sửa lỗi và đối chiếu](evidence/10.1/refinement/stabilization.md) · [28 ca Cloud](evidence/10.1/refinement/browser.md) · [63 cặp](evidence/10.1/refinement/review.html). ESLint và UI-01 đã qua trên bản sửa. Sáu ca thăm dò vẫn FAIL trên Cloud trước hoặc trong bước mở cảnh, định vị ở hiên và H17. Giữ lỗi để đối chứng trên GPU thật, kể cả burst chạm tới sau khi HUD đã hiện. Các cặp chưa ghép nhãn không có kết luận hình học. Chờ chủ dự án thử lại, không tự đóng issue. Các kết quả dưới đây thuộc mốc trước.

## 10.1 Refinement · D134 · PARTIAL

[Chi tiết](evidence/10.1/refinement/README.md). Chromium SwiftShader 667×375 UI-01 FAIL chờ HUD rồi FAIL ở Enter trên Tạm dừng khi chạy riêng. Ảnh lỗi lần hai cho thấy focus Tiếp tục. Thao tác tương ứng trên game điều khiển bước được, cần kiểm lại thời gian phản hồi và chi phí kính. Lint toàn repo FAIL tại 480 lỗi trong bằng chứng lịch sử. H08 đã sửa sau FAIL và kiểm lại 18 ca. [110 ID, P2 Inventory](evidence/10.1/refinement/hardware.json) và bàn phím ảo, zoom thật, safe area, độ tương phản động UNVERIFIED cho QA và chủ dự án ở 11. Không thay queue hay xóa FAIL của D133.

## 10.1 · D133 · Chờ duyệt tích hợp

[UI-01 PARTIAL](evidence/10.1/implementation/README.md) · Đã sửa UX06/11/18/19 trong phạm vi giao diện. Giữ vấn đề gốc và lịch kiểm lại. Click Tạm dừng ngay sau khi chơi tiếp FAIL trên Cloud ở viewport mặc định và 667×375. Tái hiện trên main ở 667×375. Lỗi mới trả focus sau Hủy đã sửa và kiểm lại. Khựng lúc đóng Túi còn cả với nền đặc. D FAIL lint tại 29 tệp bằng chứng cũ, 480 lỗi. Giữ [109 ID và P1 Inventory](evidence/10.1/implementation/hardware.json). QA và chủ dự án kiểm lại trên Iris Xe, Android, iOS ở Phase 11 hoặc trước release, gồm tương phản cảnh động, chạm, phóng chữ hệ thống, phản hồi đầu và lặp. Không đóng các issue cũ.

## 10.1 · D131 · Vòng 2

[UI-01 PARTIAL](evidence/10.1/soft-glass/verification.md) · Khắc phục lỗi bố cục chữ lớn, nút tạm dừng và độ tương phản số lượng trên mẫu. HUD thường che 9,23–12,14% desktop và 21,05% ngang 667, vượt mục tiêu đề xuất. Có một rAF đóng túi đầu 319,6 ms với kính trên Cloud. Chưa xác nhận nguyên nhân hay chi phí trên GPU thật. [D132](DECISIONS.md#d132) đã đổi hướng nhìn vào cầu và cabin. Đã duyệt mẫu theo D133. Số đo này chỉ áp dụng cho prototype. Các vấn đề sản phẩm, FAIL và queue cũ giữ nguyên.

## 10.1 · D130 · Chưa nghiệm thu

[UX01–20](evidence/10.1/concepts/ux-issue-mapping.md) đều còn mở trong sản phẩm. Đã khắc phục các lỗi phát hiện riêng trên mẫu về cỡ chữ, bấm lặp và vùng hạt. [Giới hạn](evidence/10.1/concepts/accessibility.md) gồm tầm ngón, zoom thật, nền động, số lệnh còn thiếu trên HUD, chuyển tiếp sang guard, H17 và dữ liệu thật. [Chi phí](evidence/10.1/concepts/performance.md) cần đo lại khi tích hợp. Không đổi gate hoặc queue.

## 10.0 · UI-00 PARTIAL

[UX01–20](evidence/10.0/issues.md) có 0 P0, 1 P1, 16 P2 và 3 P3. UX01 cần kéo lại ở mép, chưa đủ bằng chứng WASD giảm tốc mạnh. UX02/03/04 liên quan Back, focus và cá chờ. [UX20](evidence/10.0/motion.md) ảnh hưởng H17, lò và haptic. UX18 là giả thuyết. Chưa sửa hoặc đóng vấn đề. [Phân công và kế hoạch kiểm lại](evidence/10.0/recommendations.md). Dữ liệu thật, mất điện khi ghi, thiết bị thật và chơi lâu chưa được kiểm ở lượt này.

<a id="va09"></a>

## 09.9 · VA-09 PARTIAL

- **V99-01/02 · P2 đã sửa** · [Điều kiện, đối chứng và kiểm lại](evidence/09.9/issues.md). Khay hoa tại các socket D120 và sự kiện âm C08. Cần chủ dự án duyệt hình. Không đóng VA04-01/02.
- **V99-03 · P3 theo dõi** · Tay vặn van V5 khó thấy khi thu nhỏ trong đêm mưa. B và C cùng PNG Low. Kiểm lại cự ly thao tác trên điện thoại ở 11, không thêm đèn.
- **VA09-01 · Mở, kiểm hồi quy** · Trên Chromium SwiftShader, [điểm dừng](evidence/09.9/failures.json) và [đối chiếu D126](evidence/09.9/browser-ids.md) · 2 PASS, 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED. Rủi ro tải và ghi chưa giải quyết. GPU thật kiểm cold, H17, save hỏng, v5 beforeReplace và FISH-05 trước. Không xác nhận mất dữ liệu, không xóa FAIL. [Lịch 11](../phases/11-qa.md#va09).
- **D128 · Mở** · [Kết quả theo ID](evidence/09.9/tests.md), [rủi ro CPU và GPU](evidence/09.9/performance.md) và [UX-07](evidence/09.9/asset-audit.md) còn nghĩa vụ xác minh. Không chuyển trạng thái của D125–127 hoặc gộp receipt khác nguồn.

<a id="va08c"></a>

## 09.8C · VA-08C PARTIAL

- **D126 · OPEN** · [Duyệt lại](evidence/09.8C/refinement/review.html) sau chỉnh tay, chăn và camera. [Chi phí](evidence/09.8C/refinement/performance.md) đã tách thời gian tải, vẽ và commit. HUD lên sớm hơn nhưng frame dài vẫn làm mất nhịp và có thể khiến tap đến sau khi nút biến mất. Kiểm riêng độ trễ đến bước đầu trên thiết bị.
- **D126 · OPEN** · [19 FAIL](evidence/09.8C/refinement/tests.md) gồm 14 ID của D125 và 5 ID chuyển từ PASS. Kiểm khôi phục, lưu, thiết lập, pending, P07 và thời gian khởi động trên [máy thật](evidence/09.8C/refinement/hardware.json). Chưa đủ dữ liệu loại trừ hồi quy.

### Vấn đề ghi nhận ở D125

- **VA08C-01 · OPEN** · [Trải nghiệm](evidence/09.8C/review.html) cần chủ dự án xét nhịp đầu, khớp tay và cách nhìn qua cửa. Từ gối và lúc ngồi, bờ và vật tiền cảnh vẫn che một phần nước. Kiểm FOV, âm phòng, tiếng vải, đèn và gió trên máy thật trước phát hành.
- **VA08C-02 · OPEN** · [D108 và đối chiếu theo ID](evidence/09.8C/tests.md). Giữ hai ca chẩn đoán hết hạn khi chờ HUD sau reload. Kiểm trên thiết bị bfcache thật, Web Locks, phục hồi context, pending, tap liên tiếp, giữ Space và lệnh đầu. Chặn phần liên quan ngay nếu tái hiện thưởng sai hay mất dữ liệu.
- **VA08C-03 · OPEN** · [Chi phí](evidence/09.8C/performance.md) cần tách tải scene, shader, H17 và commit DOM. Trên SwiftShader, OFF vẫn tốn thêm thời gian tới HUD. Bộ nhớ ở hiên có thêm tài nguyên căn nhà, heap tăng sau 10 lần nghỉ. Kiểm P2 cabin và soak trên GPU thật ở 11. Không thay ngưỡng hoặc xóa FAIL trước.

<a id="va08b"></a>

## 09.8B · VA-08B PARTIAL

- **VA08B-04 · Đã sửa trong Refinement** · [Mưa ở bậc](evidence/09.8B/refinement/README.md) từng lọt tới Y 0,0404 m trên bậc 0,15 m. Đã sửa thời điểm và vị trí, kiểm hồi quy mặt trên, cạnh, dốc và gió ngược. Kiểm nhìn/nghe máy thật vẫn thuộc VA08B-01.
- **D123 · Theo dõi** · [Kết quả Refinement](evidence/09.8B/refinement/results.json) · 11 PASS, 0 CACHED_PASS, 11 FAIL, 33 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED. Giữ [lỗi](evidence/09.8B/refinement/failures.json) và [queue](evidence/09.8B/refinement/hardware.json) theo D122. So B gốc, bến +32.892 tam giác, cận hiên Low +1 draw, +74.816 byte buffer. Xem [chi phí](evidence/09.8B/refinement/README.md).
- **VA08B-01 · OPEN** · [Ngoại thất](evidence/09.8B/refinement/review.html) đã duyệt mỹ thuật theo D124. Giữ kiểm thiết bị thật tại Phase 11. Hướng từ ghế thoáng hơn, từ gối còn bị bờ che. Kiểm góc xiên qua kính, mép mái, bước ngang bậc, giỏ hoa, âm và vệt ướt theo mép mái trên máy đích.
- **VA08B-02 · OPEN** · [11 FAIL](evidence/09.8B/failures.json) đều có tại D120, hai walk timeout và chín click timeout. Giữ [từng ID](evidence/09.8B/results.json), 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE. Ưu tiên SAVE, PB-02 và P08. Lỗi chức năng đã xác nhận phải sửa ngay ở phạm vi phát sinh.
- **VA08B-03 · OPEN** · Tăng 29.740 byte buffer và 47.964 tam giác ở hiên. Kiểm [P2 porch và thiết bị](evidence/09.8B/README.md) theo [D122](DECISIONS.md#d122), không dùng FPS Cloud.

<a id="va08a"></a>

## 09.8A · 20/12/2026 · VA-08A PARTIAL

| ID · OPEN | Quan sát | Người kiểm và điều kiện xét lại |
|---|---|---|
| VA08A-01 | [Bản tinh chỉnh](evidence/09.8A/refinement/review.html) đã được duyệt mỹ thuật theo [D121](DECISIONS.md#d121). Đố và xà bớt che bến, hoa và bờ vẫn che một phần mặt nước. Khoảng dư sau sofa 39,5 cm và cạnh kệ 31 cm sau khi trừ đường kính người. | Giữ phần thiết bị. Kiểm điều hướng nhanh, lối và vật cản khi xoay, FOV biên, từng ghế, lửa và vải trên máy thật. |
| VA08A-02 | [D119](evidence/09.8A/TESTS.md) có 11 FAIL và hai FAIL review PB-03. [D120](evidence/09.8A/refinement/TESTS.md) có 11 PASS, 11 FAIL, 34 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED, 0 CACHED_PASS. Các ID timeout chưa đủ căn cứ kết luận nguyên nhân. | Giữ FAIL và nghĩa vụ từng ID. Theo [D120](DECISIONS.md#d120), QA đối chứng trên [máy thật ở 11](../phases/11-qa.md#va08a). Ưu tiên SAVE, PB, FISH. Không hoãn lỗi chức năng đã xác nhận. Ngừng luồng liên quan khi có mất dữ liệu hoặc nhân thưởng. |
| VA08A-03 | [Phòng Medium](evidence/09.8A/refinement/README.md) còn cao hơn trước A 2,14 MB buffer, số tam giác tăng nhẹ so với D119. Không có P2 trên GPU thật. | Kiểm Iris Xe, Low, Medium, High, đỉnh pass, heap, VRAM, rời nhà, chuyển preset và hủy cảnh. Giữ ngưỡng cũ và tách từng baseline. |

## D118 · Rủi ro kế hoạch, chưa kiểm trên bản dựng mới

| Bước xét lại | Nguy cơ từ [source hiện tại](TECHNICAL.md#cabin) | Điều kiện cần kiểm |
|---|---|---|
| 09.8A/B | Kính đặt trên tường đặc, cánh và proxy lệch, kệ chặn đường, ánh hắt hoặc âm phát ở chỗ cũ. | Kiểm hai hướng trước nhân chi tiết, 12 snap cũ, H01–08, tầm mắt và lối cạnh giường. |
| 09.8C và 10.2 | Reset lúc mount, reload sau thay thế hoặc pageshow có thể mở lặp, che lỗi ghi hay nuốt quyết định cá. | Đối chiếu H17/H06/P07, revision, pending, hai clock và đường phục hồi. Chặn phần liên quan ngay nếu mất dữ liệu hoặc sai thưởng. |
| 10.1A | Escape, mất khóa và nhả chuột có thể tạo lệnh muộn hoặc kẹt focus. | Thử blur lúc giữ, đổi menu khi đang xin quyền, thiết bị lai và Kéo khi API bị chặn. |

Không thay trạng thái issue cũ. VA08-01/02/03 vẫn OPEN theo [D117](DECISIONS.md#d117). Các rủi ro mới là đầu vào kiểm tra, chưa phải kết quả tái hiện.

## 09.8 · 20/12/2026 · VA-08 PARTIAL

- **VA08-01 · OPEN** · Chủ dự án duyệt 09.7 và 09.7A theo [D115](DECISIONS.md), giữ VA07-01 và nghĩa vụ kiểm tay. Chủ dự án đã duyệt mỹ thuật [09.8](evidence/09.8/review.html) theo [D117](DECISIONS.md#d117). Kiểm độ sáng đèn, thóc, phao, rung viền kính, giọt xiên và rìa mái trên máy đích. Vật liệu tĩnh lấy mẫu tâm, chưa chia chi tiết tại biên mái.
- **VA08-02 · OPEN** · [Chi phí](evidence/09.8/README.md) tăng chương trình và buffer. Sau tải đầu tài nguyên ổn định nhưng heap JS cần kiểm dài hơn và sau khi thoát scene. P2 Iris Xe, fill, thời gian GPU theo pass, mobile thật và mức thoải mái còn UNVERIFIED.
- **VA08-03 · OPEN** · [D108](evidence/09.8/TESTS.md). D đạt 423 unit. Chromium 6 PASS, 17 FAIL, 83 DEFERRED_HARDWARE. [Queue 09.8](evidence/09.8/hardware.json) 100 ID, 23 ưu tiên. SAVE-01 pending và 667×375 từ PASS sang timeout, PA-01 keyboard từ bị chặn sang FAIL. Bảo lưu lần lọc sai tại C, trạng thái D và các lỗi lịch sử theo build. Ưu tiên nguy cơ save, thưởng và kẹt tương tác trước khi xét gate.

**D117** · [Phase 11](../phases/11-qa.md#va08) tiếp nhận phần xác minh trên thiết bị thật của VA08-01, VA08-02 và VA08-03. Các lỗi vẫn mở cho tới khi có bằng chứng tương ứng.

### D116 · VA08-02 và VA08-03 vẫn OPEN

[Ba cặp chẩn đoán](evidence/09.8/stabilization/TESTS.md) đều FAIL trước giao dịch SAVE-01, tại screenshot 667×375 và khi đi bộ PA-01. Cả hai mốc cùng lỗi, HUD trên PR đến muộn hơn trong ba mẫu. `af5972e` giảm đối tượng tạo thừa và tránh warm VFX bên gương. Replay cô lập giữ đúng một cá, biên HUD và điều khiển đúng ở các mốc kiểm. Vẫn có độ trễ HUD và chưa đo nhánh KHR trên GPU thật. Không đóng lỗi hoặc đổi kết quả cũ. Ưu tiên ba ca trên Iris Xe, [106 ID của diff sửa](evidence/09.8/stabilization/hardware.json) và P2 còn mở.

## 09.7A · 20/12/2026 · VA-07 PARTIAL

- **VA07-01 · OPEN** · [Năm cặp ảnh và hai góc phụ](evidence/09.7A/review.html) chờ chủ dự án duyệt cả 09.7 và 09.7A. Kiểm khi đang lia và di chuyển, đặc biệt độ ổn định của sao, đỉnh rừng và bóng, che khuất của mây, khả năng đọc biển, dây và phao, mép mái, cửa và chân đồ. Tia giả gây vệt khi khuất nắng đã bỏ.
- **VA07-02 · OPEN** · [Đối chứng Low](evidence/09.7A/README.md). Ba mẫu/build sau GC có trung vị 19,52 → 19,59 → 19,56 MB, không tái hiện chênh 22 MB. Sau ba vòng mới vẫn tăng 0,64 MB từ lần về đầu. Tài nguyên đếm được ổn định sau lượt đầu. Khi chuyển nhanh trưa mưa → đêm mưa trong 14 s, yêu cầu bóng tăng 21 → 31 Low, 53 → 76 Medium/High. Cần phiên dài, cold compile và P2 trên GPU thật.
- **VA07-03 · OPEN** · [D108](evidence/09.7A/TESTS.md) còn 14 FAIL trong D, [queue riêng](evidence/09.7A/hardware.json) 98 ID, 20 ưu tiên. ENV-06 targeted vẫn FAIL ở dòng 108. [Probe 80f0ba0](evidence/09.7A/hud.json) thấy gợi ý đúng sau 64,447 s. Không kéo dài timeout. Giữ toàn bộ lỗi, dữ liệu và hàng đợi cũ riêng.

## 09.7 · 20/12/2026 · VA-07 PARTIAL

- **VA07-01 · OPEN** · [Ba cặp và bốn buổi](evidence/09.7/review.html) chờ chủ dự án duyệt. Kiểm chuyển tiếp liên tục trên màn hình thật, da tay, biển, phao, chân đàn, bóng khi lia, lò, cửa khép, nhìn ra ngoài từ mái khi mưa và lọt sáng đèn xuyên vách. Chưa có đối chứng đủ cho chuồng và kính ở bốn buổi.
- **VA07-02 · OPEN** · [Chi phí](evidence/09.7/README.md) tăng hai chương trình, heap Low cần đối chứng cùng điều kiện thu gom. P2 porch, khựng lần đầu, shader, VRAM, CPU/GPU từng phần và máy đích chưa xác minh. Xét lại trên Iris Xe và tại 11 trước phát hành.
- **VA07-03 · OPEN** · [Kết quả D108](evidence/09.7/TESTS.md). ENV-06 chờ gợi ý đèn lần đầu hết 60 s. Kiểm các FAIL theo ID, ưu tiên SAVE, thưởng, điều khiển và vào cảnh. Giữ toàn bộ nghĩa vụ cũ riêng. Chẩn đoán theo tick không đóng các lỗi thời gian thực.

## 09.6A · 20/12/2026 · VA-06 PARTIAL

- **VA06-01 · OPEN** · [Tư thế và tiếp xúc](evidence/09.6A/README.md) đã chỉnh bước xoay, dừng, cổ, râu, ngực, mào, chỏm len và đường tay. Đã loại giao vùng ván gần trong 72 tổ hợp lấy mẫu. Chưa khẳng định mọi tam giác, đầu hồi, sừng, vách, chen đàn hoặc chạm khi với xa. Đo tay còn −1,1…+4,7 mm theo phép chiếu. Cần chủ dự án duyệt [hình và clip](evidence/09.6A/review.html).
- **VA06-02 · OPEN** · [Số đếm](evidence/09.6A/cost.json) giữ tam giác, draw và byte geometry. Thêm 10 xương, 1 texture R8 dùng chung. Cần kiểm shader, LOD, bóng và P2 meadow trên Iris Xe, kiểm Android/iOS thật trước release.
- **VA06-03 · OPEN** · [So 20 ID](evidence/09.6A/INVESTIGATION.md). SAVE-01 dừng cùng điểm cả trước 09.6, chưa xác định nguyên nhân từng timeout. Lượt mới 3 PASS, 19 FAIL, 70 DEFERRED_HARDWARE. [Queue](evidence/09.6A/hardware.json) 89 ID. Ưu tiên khôi phục, ghi dữ liệu, túi đầy, nhận lặp và lỗi tải HUD. Bảo toàn cả lỗi typecheck của lượt đầu cùng kết quả sửa tại [TESTS](evidence/09.6A/TESTS.md).

## 09.6 · 20/12/2026 · VA-06 PARTIAL

- **VA06-01 · OPEN** · [Hình và clip](evidence/09.6/review.html) chờ chủ dự án. Kiểm chân trụ khi tránh nhau, tiếp xúc móng, chuyển hướng sát vách, mỏ/mõm ở hai mép máng khi cạn, râu và sừng, nối cổ khi cúi sâu. Chưa xác minh toàn bộ góc tay, khoảng với xa, HUD, âm, rung và đổi slot trên thiết bị. Giữ PB05A-01/02 và VA-03A.
- **VA06-02 · OPEN** · [Kiểm thử](evidence/09.6/TESTS.md) và [chi phí](evidence/09.6/README.md). 267 xương thay 143 và thêm tam giác cận. Xét lại trên Iris Xe, thiết bị đích, stress và soak. Không gộp queue hoặc thay kết quả cũ. D111 chỉ cập nhật duyệt mỹ thuật vườn trong VA05-02, giữ tất cả nghĩa vụ kỹ thuật.

- **VA06-03 · OPEN** · Chromium trên Cloud. [Lượt đầu](evidence/09.6/1db0fec/results.json) có 19 FAIL. [Delta](evidence/09.6/results.json) còn 20 FAIL. Kiểm vào cảnh, input, SAVE, PB-02, P08, PA-01, bố cục desktop và touch trên GPU thật trước khi xét lại. Xử lý 26 ID ưu tiên trong [hàng đợi 103 ID](evidence/09.6/hardware.json). Timeout chưa xác định nguyên nhân. Không đóng QA108-01.

## 09.5A · 20/12/2026 · VA-05 PARTIAL

- **VA05-01 · OPEN** · [22 ca Chromium mới](evidence/09.5A/results.json). 2 walk timeout và 9 click timeout vẫn FAIL. Giữ riêng ca túi đầy 09.5, kiểm PB-02, P08 và SAVE-01–05 trên GPU thật. Chưa kết luận lỗi lưu hoặc điều khiển từ các timeout. [96 ID, 17 ưu tiên và P2](evidence/09.5A/hardware.json).
- **VA05-02 · OPEN** · [Hình và clip](evidence/09.5A/review.html) đã được chủ dự án duyệt theo D111. Kiểm cạnh lá, giao lá, chuyển LOD, độ rõ hạt, HUD sát giỏ trên màn hình nhỏ, độ êm và thao tác lặp trên thiết bị thật.
- **D108** · [Tái hiện và sửa](evidence/09.5A/README.md) thay đổi NODE_ENV do probe Vite. Đủ 11 receipt trên build mới. Giữ nguyên lịch sử 10 UNVERIFIED của 09.5 và yêu cầu QA108-01.

## 09.5 · 20/12/2026 · VA-05 PARTIAL

- **VA05-01 · OPEN · Chromium FAIL** · [Nhật ký D108 và hàng đợi](evidence/09.5/TESTS.md). Ca túi đầy dừng ở W trước ô 02. Giữ riêng các FAIL của lượt D. Đối chứng trên GPU thật cùng VA04-01, kiểm dữ liệu sau reload, nhắm ô dưới tải (E08-02), chuyển ô và khựng (PB04-02), không đóng issue cũ.
- **VA05-02 · OPEN · Hình và thiết bị** · [Review](evidence/09.5/review.html) đã được chủ dự án duyệt theo D111. Hạt nhỏ khó phân biệt giống ở xa. Cần kiểm cận mép lá, tay với quả, bóng, van và đầu phun khi di chuyển, Low/Medium/High, P06-02 với 60 ô và P2 vườn trên Iris Xe, touch và thiết bị thật. Giữ VA-03A, stress và soak.

## D108 · Hạ tầng kiểm thử · 20/12/2026

- **D108 · Bổ sung theo project** · Lỗi loại nhầm Chrome và Edge khi thiếu Chromium đã được sửa và kiểm bằng ma trận giả lập. [Hồ sơ mới](evidence/testing/gpu-projects/README.md) ghi kết quả Cloud và [hàng đợi hiện hành](evidence/testing/gpu-projects/remaining.json). GPU và browser thương hiệu trên Windows còn UNVERIFIED. Giữ QA108-01 dưới đây là mốc lịch sử của `f1e83fe`.
- **QA108-01 · OPEN** · Cần đối chiếu [13 ca còn lại](evidence/testing/hybrid-hardware.json) trên Windows có GPU thật. Năm ca FAIL gồm loading, hai PA-01, depth và thao tác cuối SAVE-01 v5. Sáu ca chưa chạy vướng cùng điều kiện đi bộ, hai ca cần đo riêng. Xem [kết quả, lệnh và rủi ro](evidence/testing/hybrid.md). Chưa chạy đối chứng P1–P3, khôi phục khi ngắt trên Windows hay máy thật. Người phụ trách kiểm máy đích xác minh trước khi xét phần bị ảnh hưởng. Chặn ngay khi phát hiện mất dữ liệu, sai thưởng, crash hoặc kẹt luồng. Giữ VA04-01 và mọi FAIL cũ.

## 09.4 · [Nước và câu cá](evidence/09.4/README.md) · 20/12/2026

- **VA04-01 · OPEN · Chromium FAIL** · Trên `845d25f`, P08 chưa đến bến trước mốc 12 s ở support.ts:84. Trên Lake-0qLaCNEW, G02, P08, G06 và G05 chuột/chạm cùng trượt ở walk. [Chromium 8/106 đạt, 98 trượt, gồm 35 ca walk ở support.ts:84 và 10 ca chờ mở ở support.ts:59](evidence/09.4/TESTS.md). [Trace](evidence/09.4/diagnostics.json) theo đồng hồ thật ghi z −0,63 m sau 15 s giữ W. SAVE-01 trượt hai ca. Khi thăm dò riêng, nút Giữ cá sau reload v6 hiện ở 16,075 s, kho và pending khớp nhưng chưa đạt ngưỡng thời gian. QA và nhóm phát triển đối chứng cùng build trên Chromium GPU thật, ghi vị trí, tick, input, HUD, lưu và lỗi đầu. Giữ FISH-01–05, SAVE-01, PB-05B, VA03A-03 và các lỗi cũ. Nếu có kẹt, mất dữ liệu hoặc sai thưởng, cô lập luồng trước khi tích hợp.
- **VA04-01 · Bổ sung sau đối chứng** · [Điểm dừng, đối chứng và SAVE-01](evidence/09.4/stabilization/README.md). Cùng 5 ca trên main và PR trước sửa đều trượt với SwiftShader, cùng vượt qua khi cô lập chi phí hình học. Sau sửa, SAVE-01 v6 và FISH-05 qua. V5 đã xác nhận số liệu qua reload, trượt click mở túi. P08, PB-02 chuột và loading còn trượt. Giữ FAIL ở lượt đầy đủ và kiểm riêng trên GPU thật. Không dùng phép cô lập để đóng lỗi hay đánh giá hình.
- **VA04-02 · OPEN · Thiết bị và hình** · V4 giảm 27 draw chính nhưng tăng 15.582 tam giác, 332.652 byte bộ đệm và một chương trình. Phao 25 m Low chỉ chiếm vài pixel. Chưa đo p99, fill, khựng lần đầu, ổn định dây khi xoay nhanh, chạm tay góc xiên hay nhấp nháy trên màn hình nhỏ. Giữ E08-01 OPEN và PA02-01 FAIL. QA đo P2 dock trên Iris Xe, kiểm Low Android/iOS thật, High trên GPU phù hợp, đối chiếu VA-03A tại 09.9 và kiểm bền ở 11 hoặc trước phát hành. Chủ dự án xét hình sau đối chiếu.

## 09.3A · [Bàn tay và dụng cụ](evidence/09.3A/README.md) · 20/12/2026

**[D105](DECISIONS.md) · Art Approval: APPROVED** tại `d9474ca`. VA03A-01/02/03 vẫn OPEN. Còn kiểm xuyên mesh, che khuất và gián đoạn ngoài góc đã duyệt, khựng lần đầu, P2 sau sửa và các ca trượt chưa xác minh lại. Xem [phân công kiểm lại](PROGRESS.md#d105). Giữ kết quả lịch sử dưới đây.

**D104 · Cả ba vẫn OPEN** · [Cập nhật sau restart](evidence/09.3A/polish/README.md). VA03A-01 đã bám hình chiếu ở xa, cần duyệt tỷ lệ tay và che khuất. VA03A-02 có P2 gốc phục hồi, còn khựng lần đầu và thiếu P2 sau sửa. VA03A-03 qua 6 ca chẩn đoán trước sửa. Trong 22 ca cũ, mới xác minh lại một ca trên bản mới khi chủ dự án yêu cầu dừng D. Dữ liệu bên dưới thuộc D103.

- **VA03A-01 · OPEN** · H01–H14, A01–05, F01–10, C01–13. Gần vật, tay giải theo mốc 3D. Khi vượt tầm, cử chỉ ngắn có khoảng hở chủ ý, dễ thấy ở gà thấp hoặc bàn trà xa. Cần xem thêm nhiều góc xiên, các loài và trường hợp chuyển động bị ngắt. Chưa xác minh hết xuyên mesh giữa hai khung hình. Xem [review](evidence/09.3A/review.html).
- **VA03A-02 · OPEN** · P2 Medium trên Iris Xe ghi số khung trên 100 ms ở nhà 338 → 358, vườn 79 → 30, bến 97 → 111. Cả ba dưới mục tiêu 45 FPS. Giữ PA02-01 FAIL và mọi issue trước cho 11. Xem [chi phí](evidence/09.3A/COST.md). Chưa đóng VA-03A hoặc cấp quyền cho 09.4.
- **VA03A-03 · OPEN · D FAIL** · [22/106 ca Chromium trượt](evidence/09.3A/TESTS.md) gồm 17 lượt đi bộ vượt 12 s, trang trí quá 60 s, thiếu phản hồi công tắc, Ô đất 06, Vuốt ve lại và trời đêm chưa đạt 1. Bản gốc cũng gặp lỗi đi bộ và trời đêm. Kiểm hẹp ứng viên tái hiện Ô đất 06, chăm gà qua mốc vuốt rồi trượt ở nước. Chưa loại trừ hồi quy. Cần ghi điểm dừng, hướng ngắm, tick và HUD cùng tình huống trên hai build. Giữ timeout và assertion hiện hành. Xem [đối chứng](evidence/09.3A/README.md).

## 09.3 · [Nhân rộng](evidence/09.3/README.md) · 18/12/2026 · Lake-2oFcpU3W

- **VA03-03 · OPEN** · [P2 cabin](evidence/09.3/cost.json) cùng máy Iris Xe Medium, ba lượt 60 s so 726f8d1. Cả hai 30,03 FPS trung vị, dưới 45. Draw đỉnh 80 → 83. Trung vị số khung trên 50 ms 28 → 35. Không lặp khung trên 100 ms ở bản mới. CLI ghép khác thư mục UNVERIFIED, kiểm thủ công bằng assess có cảnh báo. Trong kho và kính thêm khoảng 50 nghìn tam giác chính, 52.168 tam giác bóng so D101. 11.0/11.2 tách chi phí ván, bóng và áp lực RAM ở cùng điều kiện. Giữ VA03-01.
- **VA03-04 · OPEN** · run-5VSMcc, G06 sau reload không thấy Bàn tay, H01–06 chuột hết 60 s ở screenshot, W01–07 bàn phím và cần ảo thiếu tiếng bùn 230 ms như H07D-02. Bốn ca qua riêng và tại run-ix4lOO. Chưa rõ nguyên nhân. Kiểm lại lúc tải nặng và ổn định, theo dõi AudioContext, các bước chân và thời gian tới HUD. Không đóng VA03-02. [Clip](evidence/09.3/motion.webm) giữ vấn đề ôm núm và rút tay cho 09.3A nếu được giao.

## 09.3 · [Cửa kho](evidence/09.3-store/README.md) · 18/12/2026 · Lake-DuVTciRl

- **VA03-01 · OPEN** · Iris Xe Medium. [P2 tại kho](evidence/09.3-store/cost.json) dưới đích cả hai bản. 4 → 30 khung trên 100 ms, p99 66,7 → 83,3 ms. Đỉnh 1.083 ms ở giây 17 lượt 2, khoảng 317 ms gần mở lần đầu. P1 cabin thêm khung 133,3 ms. 10 thao tác riêng không lặp khung trên 100 ms ở mẫu. Bộ nhớ hệ thống chịu áp lực lớn, chưa tách nguyên nhân. Kiểm lại dưới tải ổn định trước nhân rộng. 11.0/11.2 tách shader, bộ nhớ, tick và input.
- **VA03-02 · OPEN** · Giữ FAIL W13 sau Escape, H04 chuột tại công tắc, hai timeout đồng cỏ tại depth.spec.ts dòng 130 và 142. Kiểm riêng và D tiếp theo qua, chưa xác định nguyên nhân. QA đối chiếu lại khi tích hợp trên máy đủ RAM và 11.0. Chưa nghiệm thu thiết bị thật, bàn tay xa chỉ bám theo hình chiếu. Rà tiếp xúc H01 và độ gập tay áo khi xét VA-03A.

## 09.2 · [D99 và kiểm riêng PA-01](evidence/09.2D-PA01/README.md) · 18/12/2026 · Lake-Cgy1YPot

- **VA02D-01 · Chủ dự án xác nhận đạt ở 726f8d1 theo D100 trong phạm vi kiểm hiện tại** · Khung tạm dừng có thể vẽ trước khi effect dừng vận tốc và nội suy. Sau sửa, 0/10 lệch Z khi tiếp tục so với 4/10 trên D. PA-01 qua bàn phím và joystick giả lập trên Chromium Iris Xe, kể cả nhận lệnh mới. Giữ lịch sử dưới đây. Chưa xác minh thao tác vật lý trên thiết bị đích.
- **VA02D-02 · OPEN** · [P1 hiên](evidence/09.2D-PA01/cost.json) ghi thêm một khung 650 ms kết thúc ở giây 20,249 trên bản sửa, đối chứng có đỉnh 150 ms. Không thao tác pause trên tuyến. Chưa xác định nguồn. 11.0/11.2 kiểm lại khựng, input và tick bỏ cùng các điểm cũ.
- **A13 · Theo dõi ghi len trên touch** · run-jlE9Wu trượt khi đọc inventory.wool sau hủy rồi giữ lại, 0 thay vì 1 sau thời hạn 10 s. run-AAa593 và run-0p3EFW qua cả reload, cùng build. Chưa tái hiện ổn định hay xác định regression. Khi gặp lại đối chiếu thời gian mô phỏng, revision và giao dịch IndexedDB với mốc giữ và đọc. Giữ FAIL đầu, không thay test hoặc ngưỡng.

### Lịch sử 09.2D · [D98 và VA-02](evidence/09.2D/README.md) · 18/12/2026 · Lake-a96ZrFDY

- **VA02D-01 · OPEN tại D98 · PA-01**. Iris Xe, Chromium, movement.spec.ts:65. Mất focus khi giữ chạy rồi Tiếp tục, sai khác camera sau 500 ms 4,72 cm bàn phím, 1,85 cm stick. Tái hiện bàn phím 5,86 cm khi kiểm riêng. Giữ FAIL run-uOeEaI và run-9DFUKK dù run-NFBVGr qua. Hai ca gốc qua ở C. Chẩn đoán có khung tạm dừng khác khung tiếp tục ở cả C và D, chưa kết luận regression do thực vật. Xem kết quả điều tra sau D ở D99.
- **VA02D-02 · OPEN · VA-02, W01/W05**. P2 hiên Medium trên Iris Xe, trước A → D, FPS trung bình 59,94 → 43,25, p95 16,8 → 33,4 ms, draw đỉnh 79 → 91. C đo lại → D, 41,71 → 43,25 FPS, p95 cùng 33,4 ms, 4 → 1 khung trên 100 ms. [Số đo](evidence/09.2D/cost.json). Khung 133,4 ms ở giây 0,95 lượt ba. Vườn đầy p95 mẫu ngắn C → D 50 → 66,8 ms, kính 66,7 ms. Giữ rủi ro cũ VA02A-01, VA02B-01/02, VA02C-01 và các issue trước đó. Chưa tách được tác động riêng của D. 11.0/11.2 kiểm cùng xung, nhiệt, nguồn và vị trí, tách chi phí shader, alpha, gương, bóng, buffer, mưa, tải đầu và xoay. Kiểm lại lá xa, vườn đầy tải và Giảm rung khi xét Auto ở 11.4.

## 09.2C · [D97](evidence/09.2C/README.md) · 18/12/2026 · Lake-C8ZEDpro

- **VA02C-01 · OPEN** · VA-02, W01/W05, Iris Xe. P2 hiên Medium, FPS trung bình 37,51 → 42,61, p95 33,4 → 33,4 ms, p99 50 → 33,4 ms, 8 → 3 khung >100 ms. Khựng lần đầu khi lia có ở cả hai bản. Giữ VA02C-01 mở. Góc rộng cạnh bến thêm 1 draw chính và 88.144 tam giác, giảm 191.064 B buffer đã cấp. Xoay ở bến có khung dài trên cả hai bản. [Số liệu gốc và kiểm lại](evidence/09.2C/cost.json). Tách tải do cánh gần, bóng nhánh, gương, áp lực bộ nhớ và tác vụ nền khi kiểm cùng máy, nguồn và nhiệt ở 11.0/11.2. Không quy khựng sẵn có cho hoa. Giữ VA02A-01 và VA02B-01/02.

## 09.2B · [D96](evidence/09.2B/README.md) · 18/12/2026 · Lake-Db9bK9RB

- **VA02B-01 · OPEN** · VA-02, W01/W05, P01/P03/P08, Iris Xe. P2 hiên, FPS trung bình 37,44 → 41,22, p95 33,4 → 33,4 ms, 1 → 1 khung >100 ms. [Số đo](evidence/09.2B/cost.json). Bến Low xoay hai chiều, FPS trung bình 43,66 / 43,16 → 40,29 / 39,71, p95 giữ 33,4 ms. Đồng tăng 18 → 24 draw chính, 382.736 → 419.117 tam giác. Theo dõi tầm cỏ xa, mép mảnh, tải đầu và khung dài. Renderer kiểm lại cùng nguồn, nhiệt, xung, góc và mật độ ở 11.0/11.2. Giữ VA02A-01, toàn bộ số đo gốc và ngưỡng. D96 chuyển tối ưu sâu thông sang 11.
- **VA02B-02 · OPEN** · PB-03 cảm ứng giả lập thiếu lời nhắc công tắc và PA-04 thu hoạch nhắm ô 03 thay vì 02 ở lượt đầu. Ảnh không thấy cỏ che đích. Cả hai qua khi tách riêng và trong lượt D tiếp theo, chưa kết luận nguyên nhân. QA kiểm lại điểm dừng, góc nhìn và tầm tay dưới tải trước khi đóng tương tác tương ứng. Kiểm cả lần đầu H10 nấu súp (đỉnh 2.116,6 ms, không lặp khi thử lại ở trang mới) và vườn đầy cây (p95 83,4 ms tại D). Giữ mọi FAIL và issue cũ.

## 09.2A · [D95](evidence/09.2A/README.md) · 18/12/2026 · Lake-D34zazfM

- **VA02A-01 · OPEN** · Iris Xe Medium, P01/P03/P08, W01/W05. [Số đo](evidence/09.2A/cost.json) · p95 hiên 16,8 → 33,4 ms. p95 xoay ở bến 16,8 ms, ở hiên 33,2 ms chiều đầu. P2 hồ và đi mưa p95 33,4 ms. Đỉnh mưa 450 ms. Sau gián đoạn, đối chiếu riêng 30 s mưa trên cùng máy 46,14 → 36,25 FPS. Chưa tách nhiệt, xung GPU và điện năng. Renderer kiểm cặp xen kẽ trên máy ổn định trước khi tăng mật độ hoặc ở 11.0/11.2. Tách số tam giác gửi, chồng alpha, tải bóng và gương. Không nhận PASS hiệu năng.
- **P01-05 · Giữ mở** · Mép chùm kim có thể thành vệt khi nhìn dọc, một số dáng xa còn lặp. Xem khoảng hở tán, LOD gỗ và bóng tĩnh ở ảnh gần và quanh mốc 18/24 m khi duyệt. Giữ VA00A-01–03, VA01A-01, VA01B-01/02 và E08-01.

## 09.1B · [D93](evidence/09.1B/README.md) · 18/12/2026 · Lake-FlWyyV08

- **VA01B-01 · OPEN** · P01/P03/P08, Iris Xe Medium. [P2 vòng hồ](evidence/09.1B/cost.json) xuất hiện khung trên 100 ms ở giây 38,5 gần đầu bến trong 3/3 lượt cả hai bản. Đỉnh 266,5 → 183,4 ms. Trace riêng trùng GPU flush. Renderer cần tách driver, gương và tải theo hướng nhìn ở 11.0/11.2 hoặc trước khi tăng tải khu bến.
- **VA01B-02 · OPEN** · G05 chuột khi ném xa. [Chi tiết lần trượt](evidence/09.1B/README.md). Sau vòng điều khiển 60 s không thấy Giữ cá, HUD đã Idle. Có thể cần hơn 60 s trong mô phỏng 25 m. Chưa biết loài hoặc nguyên nhân ca đầu. Kiểm riêng và D sau qua. QA ghi độ dài ném, trạng thái, khoảng cách và tension trước khi dừng, tách chờ ảnh và thời gian kéo. Giữ ngưỡng và luật.
- **VA01A-01 / E08-01 / VA00-01 / VA00A-01–03 · OPEN** · Đi mưa vẫn 9 khung trên 100 ms trong ba lượt, p99 từ 16,8 lên 33,3 ms. Bến V5 có khung 149,9 ms khi giật. V2 nhận cần ở tick ghi, còn biến động HUD lạnh +5,02% và lệnh đầu đến 403,2 ms. Đối chiếu lại lượt đi về khi tải ổn định, lần dùng đầu và các máy còn thiếu ở 11. Không đổi kết luận lịch sử.

## 09.1A · [D90](evidence/09.1A/README.md) · 17/12/2026 · Lake-Celrr1oB

- **VA01A-01 · OPEN** · Iris Xe Medium, P01/P03/P08/W02/W07. [Hai vòng V5](evidence/09.1A/cost.json), từ hiên W tới bến rồi S về ngã rẽ. Khung >100 ms ở giây 1,1 / 13 / 45 trong 3/3 lượt cả hai bản. Đỉnh 183,4 → 200,1 ms. Trace lượt đầu trùng GPU flush. Chưa xác định tác nhân. Chủ nhiệm renderer kiểm lúc rời mái, qua mốc z −10 và quay về trước khi tăng tải. Tách riêng E08-01 khi giật cá, đo lại tại 11.0/11.2.
- **VA00A-02 / VA00-01 · OPEN** · Reload đến HUD trung vị +8,7%, phím 6 lạnh còn 318,9 ms ở một lượt. V2 GPU main tăng trên mẫu tĩnh. Ghi riêng chi phí tạo hạt, upload và lần vẽ đầu nếu được giao nhân rộng. Kiểm lại tick 1560–1561 và Low trước tăng tải. D92 đã duyệt hình mẫu. Giữ mọi issue trước và thiết bị thật UNVERIFIED.

## 09.0A · [Ổn định D89](evidence/09.0A-stabilization/README.md) · 17/12/2026 · Lake-Brg6l4ob

- **VA00A-03 · OPEN** · [Hiên](evidence/09.0A-stabilization/porch.json) không tái hiện >50 ms ở ba lượt Medium, đỉnh 33,5 ms. Mười lần lia tối đa 33,3 ms. Kiểm lại lần đầu sau đổi cảnh, driver hoặc tăng tải, còn cảnh báo bỏ bước ngoài đoạn đo.
- **VA00A-02 · OPEN** · [Ba cặp tải](evidence/09.0A-stabilization/loading.json) giảm trung vị mở → nhận 6, nhưng còn 424 ms sau keydown lạnh và 36,6 ms khi lặp. Kiểm riêng rAF sau HUD, CPU/GPU, cache shader và điều khiển ở 11.0/11.2.
- **E08-01 · OPEN** · [Bến V5](evidence/09.0A-stabilization/dock.json) còn 133,3 ms sát giật, 116,6 ms sau nhả. Tách chờ driver sau draw đầu, âm thanh, input và tick ở 11. Không đóng kính hoặc E08-02.
- **VA00A-01 · OPEN** · [Đàn → hồ](evidence/09.0A-stabilization/passes.json) Low/Medium còn dư 14/45 draw trong mẫu. Kiểm vùng chuyển Low, V2, V4, High và máy đích ở 11.0/11.5. Giữ VA00-01 trước tăng tải tại V2.

## 09.0A · VA-00A · 17/12/2026 · Lake-C0lo_B-5

- **VA00-01 · OPEN** · [Điều tra giới hạn tại V2](evidence/09.0A/README.md). Thấy khoảng chờ GPU command buffer trùng nhịp cập nhật đàn sau độ ẩm. Đã loại upload màu đất lặp và gương khuất, chưa cô lập nguyên nhân duy nhất. Kiểm lại F01/F06/F13 tại đúng tick 1560–1561 với save, lệnh và tải tăng trước khi nhân rộng, sau đó ở 11.0/11.2. Không nhập issue với PB04-02.
- **VA00-02 · OPEN** · D88 đã duyệt góc và hướng mẫu tại VA-00. Vẫn còn độ rõ ngón tay, chân, mỏ, kính, dây, phao và bếp. Chốt thử mesh tay chung sau 09.3 khi được giao. Không thay solver và anchor.
- **VA00A-01 · OPEN** · Iris Xe 59 Hz. [Low/Medium khi lia qua đàn](evidence/09.0A/turn.json) đạt 118/209 draw trên mẫu cuối nhưng Low chỉ dư 2. Giữ lỗi lịch sử 249/251 và E08-01/02. Kiểm lại trần ở vùng chuyển gương Low 47–50 m, sát mép, camera động và trên máy thật trước nhân tải. Không làm tròn High 59,88 thành 60. Chủ nhiệm renderer xác minh lại ở 11.0 và 11.5.
- **VA00A-02 · OPEN** · [Tải lạnh Medium](evidence/09.0A/load.json) 2.325 → 3.210 ms, reload 1.535 → 1.664 ms. Transfer chỉ tăng 1.492 B. Kiểm shader, upload và lần chọn cần đầu tiên trên các lượt lạnh cùng điều kiện ở 11.0/11.2. Giữ K11-01, PA02-01 FAIL và gate thiết bị Android/iOS thật UNVERIFIED.

- **VA00A-03 · OPEN** · [P2 hiên](evidence/09.0A/performance.json) Medium khi lia chuột sau warm 3 s. Cả ba lượt mới có một khoảng 116,6–133,3 ms cùng kết thúc ở giây 0,467, cũ tối đa 66,7 ms. Giữ review-open, kiểm riêng tài nguyên mới xuất hiện và quyền điều khiển ở lần đầu và khi lặp. [Trace](evidence/09.0A/porch-draw.json) ghi GetProgramiv chờ 78,8 và khoảng 59 ms sát hai lệnh vẽ skinned đầu. Một loạt mười lần thấy khựng đầu, chín lần sau tối đa 16,8 ms. Đo lại hai biến thể và tải lạnh trước tăng chi phí. Không dùng trung vị 59,88 để đóng. Người phụ trách renderer kiểm lại trước tăng chi phí và ở 11.0/11.5.

## 09.0 · VA-00 · 17/12/2026 · Lake-Dx7u5AwA

- **VA00-01 · OPEN** · Iris Xe Chromium, [V2 ô 05](evidence/09.0/PERF.md), F01/F06/F13. Khung >100 ms và cảnh báo bỏ bước tái hiện khi đứng yên. Không gộp với PB04-02 hoặc E08-01/02. Người phụ trách renderer kiểm tại V2 trước tăng tải vườn, đối chiếu lại ở 11.0/11.2, giữ riêng thời gian đầu và lặp, số bước bỏ và quyền điều khiển.
- **VA00-02 · OPEN** · [V1–V6 và vùng ảnh](evidence/09.0/README.md). Chưa duyệt ba cụm và sáu góc. Ngón gãy nét trên nhiều cán, chân và mỏ khó xác nhận tiếp xúc, kính mưa thiếu tách lớp, phao nhỏ và bếp tối. Chủ dự án xét hướng tại VA-00, chủ nhiệm 09.3 tổng hợp đường tay trước 09.4 nếu được giao. Kiểm lại từng nhóm và 09.9, Android/iOS thật UNVERIFIED tới 11 hoặc trước release.

## Theo dõi theo D85–D87 · 17/12/2026

Không đóng issue bằng phiên tài liệu. [D87](DECISIONS.md) chỉ mở [09.0](../phases/09.0-audit.md). Các mốc dưới đây dẫn về hồ sơ build gốc. Người thực hiện từng bước chịu trách nhiệm đối chiếu lại khi thay phần liên quan. Người phụ trách 11 tổng hợp các mục còn thiếu trên ứng viên, ghi riêng AC/ID, build, Chrome Android và Safari iOS thật theo [QA](QUALITY_ASSURANCE.md). Xét lại khi đổi input, renderer, lưu trữ, audio hoặc môi trường.

| Gate giữ PARTIAL | Đã biết và việc phát triển cần giữ | Phần phụ thuộc thiết bị thật còn UNVERIFIED · 11 hoặc trước release |
|---|---|---|
| [06A](evidence/integration-06/README.md) | PA02-01 FAIL vuốt 60 Hz giả lập, p95 50,5 ms so với 33,33 ms. Phân biệt chờ trước listener với xử lý game. Giữ PA04-01 và playtest. | Độ trễ chạm, mỏi tay, Giảm rung và điều khiển trên màn hình thật. |
| [06B](evidence/integration-06/README.md) | PB04-02 khựng ô 02, PB05B-03 HUD lần đầu và lệnh kế. Giữ điểm chạm, hủy, thưởng, kiểm lại khi đổi tay và dụng cụ. | Đa chạm, rung, nghe, độ rõ và thao tác đầy đủ trên từng nền tảng. |
| [07](evidence/integration-07/README.md) | H07-01 mở bếp lần đầu 100–200 ms, H07D-02/03 gián đoạn dưới tải. Xét lại khi đổi nhà, UI, shader, world v6. | Chuyển nền, đóng cưỡng bức khi ghi, phục hồi, thao tác và âm thật. |
| [08](evidence/integration-08/README.md) | E08-01 và E08-02 giữ nguyên bên dưới. 09.0 ghi đối chứng, 09.0A kiểm gương nếu được mở. Kiểm phần liên quan ở 09.3–09.5, 11.0/11.2/11.5. Duyệt hình và nghe desktop khi có điều kiện. | ENV-06, UX-05, quyền Local, loa/rung, chuyển ứng dụng, chuyển mạng, nhiệt và tải trên máy thật. |

Bảng này chỉ tóm tắt rủi ro liên quan. Giữ toàn bộ issue, AC, playtest, stress và soak cũ. Không dùng giả lập hoặc quyền tiếp tục phát triển làm Release Acceptance.

## Tích hợp 08 · 17/12/2026

- **E08-01 · OPEN · nhịp khung.** [Số đo](evidence/integration-08/perf.json) và [trace](evidence/integration-08/README.md) trên Iris Xe. Kính mưa còn 133,4 và 233,3 ms khi ra lần hai. Bỏ đọc ngược WebGL trong probe riêng vẫn có 116,7 ms khi vào. Bến còn 116,7 và 133,3 ms sát giật cần. Một trace bến chờ GetProgramiv 176,2 ms. Cả hai tuyến có khung dài từ base. Giữ E08C-01, E08D-02 và PB04-02. Ở 11 kiểm lần đầu và lặp trên máy đích, đánh dấu shader, đồng bộ GPU, input và tick bỏ. Lúc đàn ăn đỉnh draw 111 → 222 do gương, cần kiểm culling và ngân sách từng preset, không hạ chất lượng.
- **E08-02 · theo dõi PA-04.** [Lần đầu](evidence/integration-08/plot-03.png) dưới hai worker nhắm trúng xà lách ô 03 thay vì cà chua ô 02 sau kéo chuột, trước khi nhấn thu. Ca riêng và lượt D2 một ca chức năng qua. Chưa xác định nguyên nhân. Nếu lặp, ghi vị trí dừng, yaw/pitch, pointer và nhịp khung khi kéo dưới tải, giữ cả hai kiểm tra thưởng và đổi dụng cụ.
- Giữ **E08A-01/02, E08B-01/02, E08C-01–03, E08D-01/02** và gate 06–07. ENV-07 có Live Đà Lạt từ 08B. Chưa kiểm quyền thực Local, vòng đời Android/iOS, nghe lâu trên loa/tai nghe, hình và thao tác trên thiết bị đích, stress và soak. Không đóng issue cũ.

## 08D · 17/12/2026

- **E08D-01 · UNVERIFIED.** [Bốn clip stereo](evidence/08D/README.md) kiểm tín hiệu, chưa duyệt nghe thực tế. Kiểm trên loa laptop, tai nghe, Android và iOS thật. Nghe lâu tại bến, cạnh đàn và dưới hai loại mái, xoay hướng, đổi trời, lặp bật/tắt, chuyển ứng dụng và quay lại. Đánh giá tiếng lặp, độ tự nhiên của giọng tổng hợp, mức dày, mỏi tai, tiếng cắn câu bị lấn và mức đỉnh khi cùng tăng các nhóm. Giữ PA03-02 và E08C-03.
- **E08D-02 · Theo dõi hiệu năng.** [P2 cabin](evidence/08D/README.md) có một khung 50,1 ms sau sửa, không còn khung >100 ms trong ba mẫu. Baseline có sáu khung >100 ms, đỉnh 950 ms. Chưa xác định nguyên nhân hay kiểm độ ổn định dài hạn. Giữ E08C-01/02, PB04-02 và các nghĩa vụ cũ. Khi tích hợp đủ 08, kiểm riêng mưa tại kính, bến, 16 con, số nguồn và listener qua lặp chuyển cảnh. Giữ stress, soak và profiling 11.

## 08C · 17/12/2026

- **E08C-01 · Hiệu năng review-open.** P2 hiên p95/p99 16,8 ms, không còn khung >100 ms trong 3 lượt sau sửa shader. P2 mưa ở kính còn 1 khung 150 ms. [Trace riêng](evidence/08C/glass-trace.json) có khung 133,4 và 133,3 ms trước đoạn qua cửa. Ba lần vào/ra sau đó không lặp >100 ms. Chưa xác định quan hệ nhân quả với renderer hay cảnh báo bỏ bước. Khi tích hợp 08 và profiling 11, đối chiếu lần đầu dọc hiên → vườn → kính với cùng V5, expanded, cờ giảm rung và trace CPU/GPU, kiểm cả bến mưa kéo cá, đàn đi ăn, tải dài, stress và soak. Không đóng PB04-02.
- **E08C-02 · H11 theo dõi.** D1 hai worker gặp timeout 110 s chờ Thưởng thức sau khi nấu trứng desktop. [Nút có trong ảnh](evidence/08C/first-egg.png), [hết hạn](evidence/08C/first-timeout.png). Ca chạm, chạy riêng, D2 và D3 hai worker đều qua. Chưa biết nguyên nhân. Nếu tái hiện khi có tải song song, ghi thời điểm món được lưu, thời gian chụp, đọc IndexedDB và click trong cửa sổ 2,8 s. Không kéo timeout hay thay logic bếp.
- **E08C-03 · UNVERIFIED.** [Ảnh và clip](evidence/08C/README.md) chưa thay playtest trên màn hình laptop, Android và iOS thật. Kiểm góc tối phòng, phao xa trong sương và đêm mưa, mép mái động khi gió đổi, bóng cửa, thao tác bật tay và Giảm rung. Âm và nghe dưới mái chờ 08D. Giữ E08A, E08B và các gate cũ.

## 08B · 17/12/2026

- **E08B-01 · UNVERIFIED trên thiết bị đích.** [ENV-07](evidence/08B/README.md) đã gọi Đà Lạt thật. Local chỉ thử bằng tọa độ tổng hợp và quyền giả lập. Kiểm lại Android/iOS thật, từ chối, thu hồi khi đang dùng, tab bị hệ điều hành ngắt, quay lại sau chuyển mạng, cuộn ngang/dọc, focus và thao tác chạm. Nếu thiếu Permissions API, không theo dõi được thu hồi giữa hai lần chọn. Không dùng vị trí cá nhân làm bằng chứng. Giữ E08A-01/02 và toàn bộ nghĩa vụ cũ.
- **E08B-02 · P2 review-open.** [Đối chiếu hiên](evidence/08B/README.md) có đủ 3 × 60 giây mỗi bản, runner không ghép được vì đổi helper để khóa mẫu. Chưa xác minh tải mạng dài hạn và chi phí cập nhật theo mưa. Kiểm tích hợp 08 tại kính, bến và 16 con, đếm request, listener, kiểm máy đích, stress và soak. Không suy từ hiên sang vườn hoặc đóng PB04-02.

## 08A · 17/12/2026

- **E08A-01 · UNVERIFIED.** [Kiểm 08A](evidence/08A/README.md) dùng mẫu cố định và đồng hồ giả. Kiểm thêm trên Android/iOS thật khi ẩn, hệ điều hành ngắt phiên, mở lại sau ghi và chuyển mạng. ENV-07 chưa có live. V1–V6 chỉ khóa dữ liệu môi trường, hình/âm theo giờ và thử mưa đầy tải chờ 08B–D. Giữ mọi issue và nghiệm thu cũ.
- **PB04-02 · giữ OPEN.** [P2 vườn](evidence/08A/README.md) cùng ô 02 có 11 → 4 khung >100 ms qua ba lượt. [Mốc sự kiện](evidence/08A/garden.json) cho thấy hai lần chờ WebGL 164,8 và 105,8 ms. Phase 11 cần đối chiếu trace shader, input, tick bỏ và commit trên máy đích khi xới/gieo/tưới lần đầu và lặp. Không kết luận nguyên nhân toàn bộ hoặc đóng lỗi.
- **E08A-02 · theo dõi test chăm đàn.** [D1](evidence/08A/first-pet.png) từ Mè sang Mơ ở lần nhấn kế. Kiểm lại với điều kiện cùng tên và bond từng con qua trên desktop và touch giả lập. Theo dõi khi đàn đi chéo tâm, chưa xác nhận lỗi runtime hoặc thay đổi cooldown.

## Kiểm tích hợp 07 · 17/12/2026

- **H07-01 · OPEN · khựng lần mở bếp H09.** [Đo và trace](evidence/integration-07/README.md) trên Lake-C-G9I-BG, phòng 12 món, lò sáng. Sau reload, ngồi, đứng, chọn rồi ngắt trà, nhắm bếp và mở bảng lần đầu. Đã thấy 100–200 ms trên desktop. Khi tách thao tác, một khung 150 ms sau mở, trước chọn cá, không lặp ở chín lượt sau. Chưa thấy mất điều khiển hoặc sai giao dịch. Không quy riêng cho hiệu ứng mờ. Kiểm lại trên máy đích với bộ nhớ đệm lạnh và ấm, ghi thời gian từ E/chạm tới bảng thao tác được và khung đầu khi quay lại game. Tách raster, bố cục và tải nền tại 11.0/11.5.
- **H07D-02/03 · giữ OPEN.** [Ba ca dưới tải](evidence/integration-07/events.json) qua ở hai worker. Không tái hiện kẹt hoặc thiếu âm, chưa biết nguyên nhân lần trượt cũ. Cùng build, kệ trống cũng có một khung 116,7 ms. [Trace phòng đủ đồ](evidence/integration-07/timeline.json) chưa bắt lại đỉnh 533,3 ms. Cần trace trùng spike, kể cả lúc thao tác. Giữ H07D-01, mọi yêu cầu máy, âm, playtest, lưu khi đóng cưỡng bức và các issue cũ.

## 07D · 17/12/2026

- **H07D-01 · UNVERIFIED.** [H12–16](evidence/07D/README.md) cần playtest tay thật khi nhìn chéo ở sát mép kệ, cầm từng hình dạng, nhắm vật mỏng, thao tác lặp, xoay máy và đa chạm. Kiểm Giảm rung, độ trễ âm, tương phản, hỗ trợ đọc màn hình, Android/iOS thật, Chrome/Edge desktop và khôi phục sau khi đóng cưỡng bức trong lúc ghi. Theo dõi chi phí lần nâng đầu và khung dài cùng tải nền ở 11.5.
- **H07D-02 · OPEN.** Trong [lượt D2](evidence/07D/README.md) hai worker, ca bếp 07C sau reload và lò 07A touch dừng ở bước đi ngang trước ghế, ca PB-06 touch thiếu tín hiệu bùn 230 ms. Các ca qua riêng và ở D3 trên cùng build, chưa tách nguyên nhân. Kiểm lại hướng nhìn, tọa độ dừng, nhịp khung và trạng thái AudioContext dưới tải khi nghiệm thu 07. Giữ timeout và assertion.
- **H07D-03 · OPEN.** [Phòng 12 món](evidence/07D/README.md) trên Iris Xe, lò bật, đứng nhìn kệ. P2 có khung 133,3 và 533,3 ms ở hai mẫu riêng, chưa cô lập nguyên nhân. Khi kiểm lại cần đối chiếu với cùng cảnh kệ trống, ghi tải nền, trace main thread và GPU, kiểm khi đưa tay, xoay, đặt, lặp trên máy đích. Giữ yêu cầu 11.5.
- Giữ nguyên H07A-01/02, H07B-01, H07C-01, K11-02, các issue 06A/06B và mọi yêu cầu thiết bị, stress, soak, duyệt hình và nghiệm thu cũ. Chưa đóng 07.

## 07C · 17/12/2026

- **H07C-01 · UNVERIFIED.** [Bếp H09–H11](evidence/07C/README.md) cần playtest với chuột, bàn phím và Android/iOS thật. Kiểm độ vươn và ngón tay khi nhìn chéo từ mép bàn, đổi hướng hoặc Giảm rung, cảm giác nâng món, rung và độ trễ âm trên loa/tai nghe. Kiểm giá món qua phiên dài. Chưa duyệt art cuối, stress, soak hoặc đóng cưỡng bức đúng lúc ghi trên máy đích.
- Giữ nguyên K11-02, H07B-01, H07A-01/02 và mọi issue, điều kiện nghiệm thu cũ.

## 07B · 17/12/2026

- Giữ P05-03 và P06-04 OPEN. [World v6](TECHNICAL.md) đọc v1–5 hợp lệ. Bản cũ không đọc v6. Nếu cần quay về build cũ, giữ riêng JSON xuất trước khi nâng cấp. Chỉ bảo đảm lần ghi đã hoàn tất. Chưa kiểm đóng cưỡng bức trên thiết bị đích.
- **H07B-01 · OPEN.** [Tuyến đo inventory](evidence/07B/README.md) mở panel pause với frameloop demand, không thu được mẫu draw liên tục theo chuẩn P1. Giữ yêu cầu đo chi phí mở/đóng túi, khung đầu và input trên thiết bị đích. Không dùng mẫu hiên để kết luận hiệu năng panel. Giữ nguyên toàn bộ issue và gate 06A/06B/07A.

## D80 · 16/12/2026

Giữ các issue gameplay và thiết bị. [Giới hạn kiểm thử](TEST_STRATEGY.md) gồm cache bảo thủ khi thay build hay helper chung và thiếu số liệu thực tế dài hạn để xác nhận mục tiêu tiết kiệm. Đối chiếu các phiên nhiều vòng sửa cùng điều kiện. Nhật ký CLI không bao gồm lệnh thủ công hoặc tiến trình bị dừng trước khi ghi.

## 07A · 16/12/2026

- **H07A-02 · OPEN.** [Đo cabin và góc lò](evidence/07A/README.md). Đỉnh draw trung vị tăng 64 → 75 ở hiên và 37 → 51 ở góc lò trên bản trung gian và bản cuối (+37,84%, đỉnh 58). Khựng lần rót đầu 166,7 ms, có chờ chương trình vẽ. Đã chuẩn bị trước trên máy hỗ trợ. Không thấy khung >50 ms trong 10 lần pha trên bản cuối. Chưa đo đủ máy đích hoặc chi phí tải đầu. Chuyển phần profiling sang [11.0](../phases/11-qa.md), giữ issue và ngưỡng cũ.

- **H07A-01 · OPEN.** [Bằng chứng](evidence/07A/README.md) trên Chromium, chưa xác nhận bằng máy đích. Cần chơi thường/Giảm rung, nhiều góc nhìn, kiểm ngón tay tại quai và chốt, độ che của tay áo khi với xa, nhịp nâng tách, chuyển tư thế, HUD nhỏ và âm qua loa/tai nghe. Tầm xa dùng phép chiếu theo hướng nhìn với giới hạn chiều dài tay. Hoàng hôn thật thuộc 08. Giữ toàn bộ issue 06A/06B.

## Rà soát sau PB-06 · 16/12/2026 · Lake-C06pGcX6

Giữ toàn bộ issue bên dưới. [Hồ sơ tích hợp và lịch sử kiểm lại](evidence/integration-06/README.md).

- **PB05B-03 · Đã sửa hai lỗi liên quan, giữ OPEN.** P08/C01–03 trước đây mất giữ chuột nếu phím 6 và pointerdown tới giữa hai khung, hoặc hiện dây từ cán chưa cầm. Hồi quy mới qua. P2 bến 3 → 0 khung >100 ms, thử 10 lần đổi cần 5 → 0. HUD lần đầu vẫn mất 49 ms ở mẫu lặp. Xác nhận tiếp lần đầu, lệnh kế và biên xoay trên máy đích. PB05B-02 qua sân vịt trong cả lượt gốc và lượt mới, tiếp tục theo dõi.
- **Còn ảnh hưởng thao tác.** PA02-01 trượt 36/36 lần vuốt 60 Hz giả lập trước listener, p95 toàn trình 50,5 ms. PB04-02 còn 4 khung >100 ms ở 3 lượt ô 02, có lần chờ chương trình bóng cây 105,8 ms trong phép thử riêng. Lần đầu chọn hạt ở hiên còn một khung 100 ms. Chưa xác nhận hết khựng khi mở cửa, chăm và thu lần đầu (PB03-02, PB05A-02, PB04-02).
- **Thiết bị và playtest.** Giữ PA04-01, PB-01/02, PB03-01, PB04-01, PB05A-01, PB05B-01, PB06-01. Cần Android, iOS thật, chuột/phím, thường/Giảm rung, kiểm HUD, điểm chạm và mỏi, loa, tai nghe, rung. Giữ PB06-02 dù P2 hiên mới ≤33,4 ms. Chưa có kết luận máy không hỗ trợ biên dịch song song.
- **11.0.** [K11-03 / P06-02](../phases/11-qa.md) nhận phần profiling driver, GPU, heap và khung rời rạc. Lỗi có thể tái hiện trực tiếp khi thao tác vẫn ở 06A/06B.

## PB-06 · 16/12/2026

- **PB06-01 · UNVERIFIED.** [W01–07](evidence/06B/PB-06/README.md) cần playtest người chơi, thường/Giảm rung, loa và tai nghe, Android/iOS thật, độ trễ bước đầu và độ rõ tại mép mái, lối gỗ, luống và bờ ao. Mưa thử, bóng tĩnh và vật liệu nền là mẫu 06B. Chưa kiểm mọi góc, mọi điều kiện ánh sáng hay tích hợp snapshot 08. Chưa có stress và soak.
- **PB05B-02 · Vẫn mở.** Tái hiện ở cổng gà x = 25 sau khi lấy 6 trứng vịt trên cả [bản gốc](evidence/06B/PB-06/gate-base.json) và [PB-06](evidence/06B/PB-06/gate-after.json). Trừ dư 12 cm ngoài quãng trượt khi căn ngắn làm nhả phím sớm. Chỉnh riêng helper trong depth để hướng vào tâm và đọc lại sau lần cuối, giữ bốn lần chỉnh và ngưỡng <0,24 m. Cần theo dõi thêm ở tốc độ khung khác, giữ yêu cầu hồi quy cũ.
- **PB06-02 · OPEN.** Giữ điều tra khung dài lúc xoay lần đầu từ hiên cùng K11-03 / P06-02. [Kiểm 10 lần mỗi lượt](evidence/06B/PB-06/turns.json) còn 133,4 ms ở lần đầu mới. Có thêm khung 133,3 ms vườn đầy và 116,6 ms G05 chuột ở mẫu ngắn. [Đối chứng và điều kiện kiểm lại](evidence/06B/PB-06/README.md). Không thay ngưỡng.
- D69 mở đến PB-06. Giữ mọi issue trước, kể cả PB05B-01–03 và toàn bộ yêu cầu 06A/06B. Chưa đóng 06B, chưa mở 07.

## PB-05B · 16/12/2026

- **PB05B-01 · UNVERIFIED.** [Tại bến](evidence/06B/PB-05B/README.md), phép thử lấy mẫu cả vòng tại hướng thẳng. Cần người chơi duyệt ngón tay, tư thế xoay cẳng tay, độ mỏi, tiếp xúc với từng cỡ cá, đường nhìn ở biên xoay, cảm giác nhả và giật, hai chế độ thường/Giảm rung. Chưa xác nhận hết góc bờ, màn dọc, đổi hướng gấp lúc thả, âm trên loa và rung máy thật. Nút và thanh slot có thể che một phần tay áo và đáy giỏ trên màn thấp. Reload về hiên dùng thẻ cá chờ theo D76. Hình cuối ở 09.4.
- **PB05B-02 · Theo dõi hồi quy sân vịt.** [Lượt đầu](evidence/06B/PB-05B/t2-first.txt) lỗi `centerAisle` ở x = 25 sau nhặt trứng. [Ảnh](evidence/06B/PB-05B/trial/duck.png) không có trace tọa độ. [Đối chứng gốc](evidence/06B/PB-05B/trial/duck-base.json) và lần kiểm lại trên cùng build mới đều qua với ngưỡng cũ. Chưa rõ nguyên nhân. Nếu tái diễn, ghi x, z và thời điểm nhả qua từng lần căn trong depth trên fixture 60 ô, kể cả vị trí sau lần chỉnh thứ tư.
- **PB05B-03 · OPEN, pacing FAIL.** [P2 tại bến](evidence/06B/PB-05B/README.md) còn 2/3 lượt chọn cần có khung 133,3 ms. Chẩn đoán riêng phím 6 rồi 1, trên 100 ms ở [5/10 lần gốc và 10/10 lần mới](evidence/06B/PB-05B/slot.json), [đảo thứ tự](evidence/06B/PB-05B/slot-reverse.json) cả hai 10/10. Lần đầu mới 1.499,9 và 833,3 ms, gốc 100 và 516,7 ms. Chưa tách được phần tăng riêng. Giữ kiểm thao tác này tại 06B, ưu tiên khựng khi chọn lần đầu và tiếp nhận lệnh sau đổi cần trên máy đích. Trace chuyên sâu đi cùng K11-03 / P06-02 ở [11.0](../phases/11-qa.md).
- D69 chỉ mở thêm PB-05B. Giữ mọi issue và yêu cầu trước đó, gồm PA02-01, PA04-01, PB03-01/02, PB04-01/02, PB05A-01/02 và K11-03 / P06-02. Chưa mở PB-06.

## PB-05A · 16/12/2026

- **PB05A-01 · UNVERIFIED.** [Ảnh và clip](evidence/06B/PB-05A/README.md) chỉ lấy mẫu. Vai dịch để tay bám đích, tay áo có thể trông dài khi đứng xa. Ở góc thấp, HUD che một phần miệng bình của bò. Cán chổi thiếu tương phản với vách tối. Cần kiểm góc sát tường, góc khuất, chân trụ khi xoay, độ khớp bàn tay, cốc và sườn, thoải mái khi giữ, âm loa và rung trên máy đích. Giữ playtest thường và Giảm rung.
- **PB05A-02 · OPEN.** Theo dõi [khung dài khi chăm đàn](evidence/06B/PB-05A/README.md) cùng K11-03 và P06-02. Đã gộp chổi, đỉnh draw trung vị 39 → 38, còn một khung 116,6 ms trong ba lượt. Mẫu T2 ngắn vườn đầy đạt đỉnh 146. Đối chứng ba vị trí ở vườn cho cùng đỉnh 141 / 146 / 145 ở cả hai bản. Cần đo trên máy đích, tách biến động trình duyệt, tải cảnh, GPU và ghi IndexedDB. Không dùng tuyến đứng ở chổi để đóng AN-05.

## PB-04 · 16/12/2026

- **PB04-01 · UNVERIFIED.** [Ca tự động và video](evidence/06B/PB-04/README.md) chưa xác nhận cảm giác khi rê nhanh, mất capture, chuyển slot giữa động tác và tầm với ở mọi góc trên máy thật. Tay có giới hạn theo vai. Ở xa, sản phẩm đi từ cây về tay. Khi chuyển ô nhanh, cử chỉ mới có thể cắt cử chỉ cũ. Cần playtest thường và Giảm rung, tay thuận, âm và rung trên máy đích.
- **PB04-02 · OPEN.** [Đối chứng](evidence/06B/PB-04/README.md) khi mở Chromium mới có 12 → 16 khoảng trên 100 ms qua ba lượt. Cả hai bản đều khựng ở lần xới và thu đầu. Bản mới có thêm khoảng dài khi chọn hạt ở hai lượt. Trung vị tải fixture tăng 8,03%, p99 tăng từ 16,8 lên 33,4 ms. Mẫu kính ngắn tăng 31 → 33 draw khi tách van. Chưa đạt xác nhận độ mượt. Cần tách chi phí tạo tài nguyên lần đầu, gửi lệnh vẽ và lưu trên máy đích. Giữ K11-03 / P06-02.
- [D69](DECISIONS.md) chỉ mở tới PB-04. Giữ mọi issue trước đó kể cả PB03-01/02, PA02-01, PA04-01, K11-03 / P06-02.

## PB-03 · 16/12/2026

- **PB03-02 · Hiệu năng, đang mở.** Lần mở cửa đầu trong ba lượt đo riêng có khoảng 500–683 ms. Sau khi bỏ vẽ lại phản chiếu theo tick, trung vị giảm 60 → 31 draw. Thử biên dịch sớm vật liệu tay vẫn gặp khung dài. Đo lại trên Lake-DshnqzrJ có đỉnh 83,3 / 150 / 116,7 ms tại lần mở đầu. Bản gốc không có cửa, cùng input có đỉnh 50–66,6 ms. Chưa cô lập hết phần tăng. [Phép đo, log và đối chứng](evidence/06B/PB-03/README.md). Kiểm lại cold/warm, driver, chi phí gửi lệnh và thời điểm hiện tay trên máy đích. Chưa kết luận đạt pacing hoặc chuyển lỗi này khỏi 06B.
- **PB03-01 · UNVERIFIED.** [Thử tự động](evidence/06B/PB-03/README.md) chưa xác nhận cảm giác với tay ở sát vật và cuối tầm, chuyển góc khi nghỉ, thao tác khi xoay màn hình hoặc độ trễ loa thật. Cần xem lại bằng chuột và cảm ứng thật, thường và Giảm rung, trước nghiệm thu. 07 phụ trách nội dung và lưu nhà, 08 nối Auto với môi trường. Chưa mở PB-04.
- Giữ đầy đủ PA02-01, PA04-01, K11-03 / P06-02 và các gate 06A. Không suy ra tình trạng trên thiết bị thật từ Chromium.

## Hạ tầng kiểm thử · 16/12/2026

- **Bổ sung PB04-02, giữ OPEN.** [Thử bộ đo 30 s](evidence/testing/v2.md) trên cùng runtime `51ae466` có bốn khung >100 ms khi bắt đầu xới, gieo và tưới ô 02, đỉnh 366,7 ms. Tách tải nền và chi phí lần đầu trước khi so bản game khác. Khi kiểm lại dùng P2 cùng tuyến và cùng điều kiện, đối chiếu sự kiện input, shader và ghi. Chưa xác nhận nguyên nhân hoặc regression mới.

- **V2 · Giới hạn xác minh.** [Replay PB-02–04](evidence/testing/v2.md) dùng tên ca và thời gian làm tròn trong log cũ. Chưa đo tăng tốc trên các build đó. Bộ chọn không tự chứng minh tương đương nghiệp vụ, máy đích hoặc điều kiện nhiệt. Kiểm tra `exclude`, AC và tuyến trước khi chạy. Thiếu telemetry GPU thì mặc định một worker. Mẫu rAF và heap hai đầu không thay latency, profiler hay kiểm leak dài hạn.

- [D71](DECISIONS.md) áp dụng toàn dự án. Đồ thị import không tự suy ra mọi quan hệ DOM, shader, storage, đường dẫn tính động hay thay đổi thiết bị. Phải review mapping và AC, chọn `--task unknown` nếu không khoanh đủ. Dùng `--fresh` khi đổi driver hoặc môi trường ngoài khóa cache.
- Benchmark chỉ bao gồm nhóm ca mẫu Chromium trên một máy. Chưa đo thời gian T3 mới và tải dài hạn hai worker trên các máy khác. Giữ nguyên các issue trải nghiệm phía dưới. 06A và 06B vẫn PARTIAL.

## PB-02 · 16/12/2026

- **06A PARTIAL theo [D69](DECISIONS.md).** Giữ nguyên PA02-01, PA04-01, K11-03 / P06-02 và phần playtest PB-01. Không ngoại suy từ Playwright sang người chơi hoặc điện thoại thật.
- **P12 và G02 · Theo dõi sau sửa.** [Lượt T3 đầu](evidence/06B/PB-02/t3-first.txt) tưới thêm khi nhả capture chuột và ghi nhận tọa độ mắt trái dấu ở bến. [Chẩn đoán](evidence/06B/PB-02/README.md) phát hiện thiếu sự kiện trình duyệt và camera phụ đi qua bộ đo. Đã kiểm capture trước tick và lọc đích vẽ trong bộ đo. [T3 sau sửa](evidence/06B/PB-02/t3.txt) qua cả hai, giữ nguyên ngưỡng. Chưa có trace ở thời điểm lỗi đầu để quy nguyên nhân duy nhất.
- **PB-02 · UNVERIFIED trên máy đích.** [Đo bằng rig](evidence/06B/PB-02/README.md) kiểm mốc gọi âm và tiếp xúc khi đã cầm đúng dụng cụ. Còn thiếu độ trễ thực từ tay đến màn, loa và mô-tơ rung, playtest thường/Giảm rung, mọi góc khi chuyển slot gấp. Các lệnh tức thời có thể đã áp dụng trước khi động tác kết thúc. Tắt trình diễn sau áp dụng không hoàn tác kết quả. Hoạt ảnh chuyên biệt vẫn thuộc PB-04, PB-05A và PB-05B.

## PB-01 · Ngoại lệ dependency ngày 16/12/2026

[D67](DECISIONS.md) giữ nguyên các issue 06A bên dưới. PA02-01 tiếp tục FAIL trong giả lập, cần kiểm trên máy thật. PA04-01 tiếp tục OPEN. Chuyển phần profiling K11-03 / P06-02 chưa ảnh hưởng PB-01 sang [backlog 11](../phases/11-qa.md). Giữ kiểm tra phản hồi, khung dài và hồi quy ngay trong PB-01.

- **PB-01 · Chờ playtest.** [Hồ sơ](evidence/06B/PB-01/README.md) có 30/30 lần hiện nhãn đèn, còn khung dài lúc xoay đầu. Chưa xác minh độ trễ thấy viền, thao tác gần hai ô và cảm giác chọn dụng cụ trên máy thật. Nếu mất lệnh hoặc đổi sai đích, xử lý tại PB-01.
- **K11-03 / P06-02 · OPEN.** [Đối chiếu xen kẽ](evidence/06B/PB-01/turns.json) ghi khoảng >100 ms khi chọn cần 29/30 lần mỗi bản. Có một khoảng [5.349,8 ms tại bến](evidence/06B/PB-01/after/2.json), chưa tái hiện trong lượt xen kẽ. Chưa rõ nguyên nhân.

## 06A · Kiểm lại 0e30cba · 16/12/2026

- **PA02-01 · OPEN, cao · P03.** [36/36 lần vuốt ở 60 Hz giả lập](evidence/06A/recheck-0e30cba/touch60.json) đã quá 33,33 ms khi listener nhận sự kiện. P95 tới ma trận chính 54,8 ms. [Đối chứng](evidence/06A/recheck-0e30cba/README.md) cũng vượt ngưỡng trên trang đổi màu. Đo lại trên thiết bị đích trước khi quyết định sửa input. Giữ FAIL của phép đo tự động.
- **PA04-01 · OPEN.** Chưa có người chơi đối chiếu thường và Giảm rung. Cần ghi mức dễ điều khiển, lệch tâm, mỏi và chóng mặt khi đi, chuyển dụng cụ, chăm vật nuôi và theo phao.
- **K11-03 / P06-02 · Theo dõi.** [Lượt kéo chuột](evidence/06A/recheck-0e30cba/controls.json) có khoảng rAF 150,1 ms và phím W đầu mất 138,5 ms. Không mất mẫu, p95 cả lượt đạt. Cần trace riêng lần xoay đầu và chọn cần. Chưa xác định nguyên nhân.

## 06A · PA-04 · 15/12/2026

- **PA04-01 · OPEN**. [Kiểm chứng tay](evidence/06A/PA-04/README.md) còn thiếu đánh giá độ mỏi, độ trễ cảm nhận và độ tự nhiên khi chơi thường so với giảm rung trên máy đích. Chưa có xác nhận mỹ thuật cuối. Không đóng PA02-01, K11-03 hay P06-02.
- **Đo lại trên PA-04**. [Vuốt 60 Hz giả lập](evidence/06A/PA-04/metrics/touch60.json) 48,6 ms, [thử lại](evidence/06A/PA-04/metrics/touch60-retry.json) 52,0 ms, vượt 33,33 ms. Vẫn đủ 36/36 mỗi lượt. [Tuyến 3 × 60 giây](evidence/06A/PA-04/README.md) có 5 khung trên 100 ms, gồm ba khung gần lần đầu chọn cần. Chưa cô lập nguyên nhân.
- **Giới hạn PA-04**. Co theo khoảng trống quanh mắt để hạn chế xuyên. Chưa có tiếp xúc vật lý theo đích ở mọi góc. Động tác quay máy, chịu lực và bắt/thả hoàn chỉnh thuộc PB-05B. Đánh giá lại neo nếu thay model ở 09.4.

## 15/12/2026 · Phạm vi kiểm chứng hạ tầng

[Thử workers](TEST_STRATEGY.md) chỉ đo thời gian kiểm thử. Chưa xác minh 2 worker trên bộ dài. Giữ nguyên các kết luận PA-02/03 bên dưới, gồm PA02-01 và K11-03 / P06-02 còn OPEN, giới hạn thiết bị thật, âm thanh và playtest.

## 06A · PA-03 · 15/12/2026

- **PA03-01 · Đã sửa trong phạm vi tự động, P01–04.** [Bản gốc](evidence/06A/PA-03/baseline.txt) mất W nếu nhấn và nhả giữa hai mẫu lúc kéo chuột. Hủy một pointer đang dùng công cụ cũng xóa phím không liên quan. Giữ cạnh nhấn một tick và hủy đúng nguồn. [Đo WASD](evidence/06A/PA-03/latest/controls.json) đạt 40/40, p95 17,2 ms. Giữ [PA-03a](../phases/06a-player.md) trong hồi quy.
- **PA03-02 · Đã giảm chờ lần đầu.** [Đối chứng](evidence/06A/PA-03/README.md) phát hiện mở AudioContext ngay trong input và liên kết muộn shader đàn. Chuẩn bị sớm cả hai khi được hỗ trợ. Trình duyệt chặn tạo context trước thao tác hoặc không hỗ trợ biên dịch song song có thể vẫn chờ. Không tự phát âm thanh. Chưa nghe thử trên thiết bị đích.
- **PA03-03 · Đã sửa bố trí.** Trên màn hình 667×375, nhãn chạy, gợi ý ô và nút Dừng có thể đè điều hướng hoặc dụng cụ. [Chạy](evidence/06A/PA-03/after/run.png) và [tưới](evidence/06A/PA-03/after/water.png) sau chỉnh. Tách thời điểm chụp khỏi lần kiểm độ ẩm trước dừng. Giữ điều kiện không tưới thêm.
- **PA02-01 · OPEN, cao.** [Vuốt 60 Hz giả lập](evidence/06A/PA-03/latest/touch60.json) p95 51,9 ms, vượt 33,33 ms. Chưa xác minh Android/iOS thật, thao tác lâu, tổ hợp phím vật lý, độ mỏi và chóng mặt.
- **K11-03 / P06-02 · OPEN.** [Lặp xoay](evidence/06A/PA-03/latest/turns.json) có hai lần xoay đầu vượt 100 ms trong ba lượt, không lặp ở 27 lần kế. Tuyến 60 giây vẫn có khung dài khi xoay đầu và chọn cần. Chưa xác định chi phí còn lại ở trình duyệt, driver hay GPU. Không kết luận đạt QA-01.

## Tải cảnh sau PA-02 · 15/12/2026

- **K11-01 · CLOSED trên hai cấu hình thử.** [Desktop](evidence/06A/initial-load/save.txt) sau reload gắn canvas ở 397 ms, khung 3D 1.921 ms, put 3.949 ms, commit 3.954 ms, revision 40 → 41. [Touch giả lập](evidence/06A/initial-load/retry.txt) lần lượt 424, 3.082, 5.112, 5.129 ms, revision 36 → 37. Cả hai tăng activeSeconds thêm 2, giữ hai trứng, tên, gắn bó và sản phẩm. Đạt nguyên kiểm tra 10 giây. Lịch lưu không đổi. Trước sửa, thời gian dựng cảnh chiếm hết cửa sổ chờ trước khi mô phỏng chạy đủ để ghi. Không thấy mất dữ liệu.
- **LOAD-01 · CLOSED trên Chromium thử nghiệm.** HUD từng xuất hiện sớm hơn cảnh 9,69–21,11 s. Canvas thủ tục bị vẽ lặp trong các batch, sau đó chờ đồng bộ WebGL và shader. [24/24 mẫu bản cuối](evidence/06A/initial-load/README.md) xác nhận HUD sau cảnh. Không dùng canvas trong DOM làm chứng cứ khung chính đã vẽ. Giữ P00-01, P00-02 và P00-03.
- **LOAD-02 · CLOSED.** Trong lúc sửa LOAD-01 phát hiện phím đầu có thể đến trước khi effect đăng ký input. [Trước](evidence/06A/initial-load/red.txt) và [sau](evidence/06A/initial-load/green.txt) khi chuyển đăng ký input sang cùng lần React gắn HUD. [Bảy ca trượt ở lượt trung gian](evidence/06A/initial-load/chromium.txt) đã qua khi [kiểm lại](evidence/06A/initial-load/retry.txt). Có một lần chờ nước trong máng còn 1 trước reload, không tái hiện ở lượt sau. Không sửa AI, khoảng tương tác hoặc timeout.
- **K11-03 / P06-02 · tiếp tục theo dõi.** [Đối chứng tuyến 60 s](evidence/06A/initial-load/README.md) vẫn có khoảng dài khi đi, xoay và chọn cần. Một lượt trung gian có đỉnh 2.649,9 ms, không lặp lại khi đo riêng, chưa xác định nguyên nhân. Không suy từ giảm thời gian tải ra đạt mục tiêu pacing. PA02-01 và playtest trên máy thật vẫn mở.

Các mục theo phase bên dưới giữ kết quả ở thời điểm ghi nhận.
## Phase 00 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P00-01 | Thấp | Vite cảnh báo chunk Lake vượt 500 kB minify. Đã tải riêng khi có WebGL2. Giữ cảnh báo, theo dõi kích thước và thời gian tải khi thêm world. | Render | OPEN |
| P00-02 | Thấp | R3F 9.8.2 khởi tạo THREE.Clock đã deprecated trong Three 0.187.0. Chưa ảnh hưởng smoke test. Theo dõi bản tương thích, không sửa node_modules. | Render | OPEN |
| P00-03 | Cần xác minh | Chưa có Android/iOS thật. Đã thử viewport và đa chạm bằng Chromium. Xác minh lại trên Chrome Android và Safari iOS trước nghiệm thu thiết bị. | QA | UNVERIFIED |
| P00-04 | Đã sửa | Chrome/Edge báo 404 khi tải biểu tượng tab. Thêm public/lake.svg và liên kết trong index.html. Chạy lại bốn test desktop thành công. | UI | CLOSED |

- Chưa có world save, farm clock gameplay, FSM hoặc reward để chạy regression. Theo dõi ở Phase 02/04/05. Cảnh thử chưa dùng để duyệt art, balance hoặc stress budget.
- Khi máy khởi tạo shader chậm, loop ghi cảnh báo và bỏ thời gian vượt quá 5 bước theo TECHNICAL. Thông báo mất WebGL cho phép tải lại, chưa có cơ chế phục hồi một phiên gameplay.

## Phase 01 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P01-01 | Đã sửa | Ở 667×375, CSS của footer giữ kích thước nút desktop, gây chồng lên vùng điều khiển. Chuyển về 44×44 px ở màn hình nhỏ. Playwright kiểm tra giao nhau ở ba viewport cảm ứng. | UI | CLOSED |
| P01-02 | Đã sửa | Đường phụ cắt tường nhà kính, góc kho và hàng rào. Nắn đường qua cổng, dời thông và kiểm tra di chuyển dọc từng đoạn đường. Sửa nhận diện khu ở lối vào sân gà và kho. | World | CLOSED |
| P01-03 | Đã sửa | Chỉ số 0 bị coi là không có lệnh khi chọn lại bàn tay. So sánh undefined và thêm test chuỗi phím 2–6 rồi 1. | Input | CLOSED |
| P01-04 | Trung bình | Chromium dùng SwiftShader trên bản đầu chụp được 6 viewport nhưng test desktop quá 60 giây. Dừng lượt chạy chậm, giảm tam giác mặt đất và bật GPU cho Playwright. Kết quả cuối dùng GPU Intel, chưa xác minh hiệu năng bản cuối trên renderer phần mềm. | QA | OPEN |
| P01-05 | Thấp | Nội thất kho tối, một số khe ván lọt sáng, tán thông gần máy có thể thấy các mặt phẳng giao nhau. Kiểm tra lại art và ánh sáng ở Phase 09. Cỏ, hoa và đất thấp là chi tiết có thể đi qua. | Art | OPEN |

P00-01 và P00-02 còn mở. Chunk Lake 944,45 kB minify. Có cảnh báo THREE.Clock và bỏ bước khi tải shader chậm. P00-03 vẫn UNVERIFIED trên điện thoại thật. Hiện mới đo Chrome trên hành trình ngắn, chưa có stress 60 giây theo QA-01. Không đánh dấu đạt regression world save, farm clock, fishing FSM hay thưởng cá trước khi có module tương ứng.

## Phase 02 · 14/12/2026

| ID | Mức | Quan sát và cách xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P02-01 | Đã sửa | Tích lũy phân số phút khiến ba giống chuyển mầm muộn một nhịp. Làm tròn tỷ lệ khi so sánh và kiểm tra lại mốc 25/55/100%. | Farm | CLOSED |
| P02-02 | Đã sửa | Sau vuốt trên Chromium 667×375 có pointerdown/up ở cuốc nhưng thiếu click. Chọn công cụ và vật tư ngay khi nhấn, giữ click từ bàn phím. Test lại chọn cuốc, gieo, giữ tưới, di chuyển sang ô bên và pointercancel. | Input | CLOSED |
| P02-03 | Trung bình | Bản lưu tối thiểu chỉ giữ một revision trước. Thông báo lỗi và dừng canh tác nếu dữ liệu hỏng hoặc thẻ khác đã ghi. Có thể mất thay đổi chưa ghi xong khi kill tab. Chưa có trình khôi phục, khóa chủ động, nhập/xuất hoặc reset world. Tiếp tục ở Phase 05. | Save | OPEN |
| P02-04 | Thấp | ETA dùng tốc độ hiện tại, sẽ đổi khi độ ẩm qua ngưỡng 20%. Không có dịch vụ mưa trực tiếp hoặc nhà kính đang chơi. Kiểm tra trong nhà kính ở Phase 06 và nối môi trường ở Phase 08. | Farm | DEFERRED |
| P02-05 | Cần xác minh | Playwright giả lập cảm ứng, đã kiểm tra phát nguồn Web Audio trong context đang chạy. Chưa nghe và đánh giá cảm giác chơi trên Android/iOS thật. Chưa đo stress vườn đầy, chưa duyệt art cuối. | QA / Art | UNVERIFIED |
| P02-06 | Thấp | Chưa có giao dịch hoặc kho nhà để giải phóng chỗ khi túi đầy. Thu hoạch bị chặn an toàn, tiếp tục khi có chỗ ở Phase 05. Gói hạt tạm chỉ gồm xà lách, phân khởi đầu hữu hạn. | Farm | OPEN |
| P02-07 | Đã sửa | Mở SVG trực tiếp khi chuẩn bị IndexedDB khiến Chrome/Edge yêu cầu favicon.ico và báo 404. Dùng trang HTML cùng origin có khai báo biểu tượng trước khi mở game. Giữ kiểm tra console, chạy lại 9/9 ca liên quan thành công. | QA | CLOSED |

P00-01 vẫn mở với chunk Lake 953,44 kB minify. Không thay đổi renderer nền, driver hay phiên bản R3F để xử lý P00-02, P01-04, P01-05. Save farm và Farm Clock đã có regression riêng. FSM và thưởng câu cá vẫn UNVERIFIED.

## Phase 03 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P03-01 | Đã sửa | Sau khi né nhau ở cửa chuồng, điểm phía trước có thể trống nhưng đường tới đó cắt qua con bên cạnh hoặc cột cửa. Kiểm tra hướng tiến ở cự ly gần và tìm lại đường sau 0,5 s nếu đoạn bị chắn. Giữ timeout 8 s và yêu cầu cả hai điểm khuất camera khi đặt lại. Test mưa ngay sau vuốt ve, hai lượt 524 s và test cố tình chặn chỗ ngủ. | AI | CLOSED |
| P03-02 | Đã sửa | Shader vẽ bóng tiếp xúc cuối khung hình có thể thiếu viewMatrix. Test đọc thêm ma trận lúc WebGL nhận dữ liệu, theo dõi góc quay qua delta vuốt và tránh bắt đầu vuốt trên nút hủy. Ảnh cận cảnh cũng giúp sửa lông cánh chìa ngang và mỏ cúi sâu vào máng. | QA / Render | CLOSED |
| P03-03 | Thấp | Cảnh đang chơi dùng điều kiện ngày thường và giấc ngủ ngắn. Mưa, đêm và chuyển về ngày đã kiểm tra bằng mẫu trong mô phỏng. Đợi nguồn thời tiết và ánh sáng đồng bộ ở Phase 08. | Environment | DEFERRED |
| P03-04 | Cần xác minh | Chromium cảm ứng chạy trên GPU desktop. Chưa đo Android/iOS thật, chưa nghe duyệt âm, chưa duyệt art, chưa thử 16 con hoặc QA-01. Bóng dưới chân là texture tiếp xúc. | QA / Art | UNVERIFIED |
| P03-05 | Thấp | Mở lại game sẽ tính lại hành vi ở vị trí lưu. Thời gian chờ vuốt có thể lệch dưới một giây vì đồng hồ active lưu theo giây nguyên. Cần bản game hỗ trợ world v2 sau khi đã nâng bản lưu. Giữ giới hạn ghi và khả năng phục hồi của P02-03. | Save | OPEN |
| P03-06 | Đã sửa | Test ba ngón phát hiện một phần tử ma trận thay đổi khoảng 7 × 10⁻¹⁸ sau khi thả tay. Tính nội suy từ hiệu hai giá trị để giữ nguyên chính xác góc đứng yên. Giữ nguyên kiểm tra bằng nhau của Phase 01. | Render | CLOSED |

P00-01 tiếp tục theo dõi kích thước chunk Lake. Không can thiệp phiên bản R3F hoặc GPU. Khi túi đầy, P02-06 cũng áp dụng với trứng. Chưa có module câu cá để xác minh regression.

## Phase 04 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Phụ trách | Trạng thái |
|---|---|---|---|---|
| P04-01 | Đã sửa | Cự ly 3 m ban đầu có thể kéo hết trước khi đủ thời gian đứt dây. Giới hạn bước thu ở cự ly gần và kiểm tra giữ liên tục với cá yếu nhất. | Gameplay | CLOSED |
| P04-02 | Đã sửa | Test desktop ngắm theo vị trí dừng ước lượng, tâm ngắm lệch về máng. Dùng tọa độ ma trận WebGL như ca joystick, kiểm tra lại ăn, vuốt, nước và trứng trên desktop và cảm ứng. Không sửa AI hoặc nới điều kiện. | QA | CLOSED |
| P04-03 | Đã sửa | Sau khi đóng menu, con trỏ của test còn ở tọa độ nút Tiếp tục. Đưa về vùng cảnh trước khi giữ chuột. Thêm kiểm tra đồng hồ đứng yên khi mở sổ, chờ đúng thông báo nhả mồi sau khi đóng sổ. Giảm cập nhật phản chiếu do thay đổi góc rất nhỏ khi câu. | QA / Render | CLOSED |
| P04-04 | Trung bình | Thời gian frame mẫu 10 giây dao động, mẫu desktop đồng thời với kiểm tra mã thấp hơn mục tiêu 60 FPS. Chưa đo theo ba preset hoặc stress QA-01. Vẫn có cảnh báo kích thước chunk Lake. | Render | OPEN |
| P04-05 | Thấp | Chỉ có túi 24 ô, chưa chuyển được đồ sang kho nhà. Khi đầy, kết quả đã lưu chờ quyết định hoặc có thể thả và vẫn giữ kỷ lục. Nếu tắt cưỡng bức trước khi IndexedDB xác nhận thì lần ghi cuối có thể chưa bền vững. Lỗi ghi dừng phiên, cần kiểm tra tab khác hoặc dung lượng trước khi tải lại. Game cũ không đọc được world v3. | Save | OPEN |
| P04-06 | Cần xác minh | Thử mẫu sáng, ngày, chiều, đêm và các thời tiết trong domain. Cảnh hiện là ngày trời trong. Hành lang nước, dây võng và bóng cá là mô phỏng gần đúng, phao phóng lớn ở xa để dễ thấy. Cân bằng qua chơi thử, nghe âm, rung thiết bị, art cuối và Android/iOS thật còn chờ đánh giá. | QA / Art | UNVERIFIED |

Đã có regression FSM, dữ liệu thưởng, nông trại và journal. Không mở rộng sang giao dịch, Live Weather, phục hồi save đầy đủ hoặc backend.

## Phase 05 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Trạng thái |
|---|---|---|---|
| P05-01 | Đã sửa | P02-06 và phần túi đầy của P04-05 đã có kho, quầy và đường cất đồ khi chờ giữ cá. Khi cả hai ngăn đầy, có thể thả cá, bán nông sản ở quầy rồi lấy đồ ra. Cây và trứng chờ tại nguồn. | CLOSED |
| P05-02 | Đã sửa | Phần phục hồi và đa thẻ của P02-03 đã có khóa ghi, kiểm tra revision, JSON, bản sao và xác nhận tạo mới. P03-05 vẫn áp dụng cho sai số đồng hồ vuốt ve. Các build cũ không đọc được v4. | CLOSED |
| P05-03 | Trung bình | IndexedDB phụ thuộc origin và hồ sơ trình duyệt. Nếu đóng cưỡng bức trong lúc ghi, chỉ bản đã commit được bảo đảm. Khi thiếu dung lượng hoặc xung đột, dừng ghi và cho xuất bản trong bộ nhớ trước khi tải lại. Không tự đồng bộ các thẻ. Thẻ chỉ xem cần tải lại để nhận quyền sau khi thẻ đang ghi đóng. | OPEN |
| P05-04 | Thấp | Giá trứng, cá, phân và mức cứu trợ còn chờ chơi thử. Tệp JSON có kiểm tra cấu trúc và số lượng, không xác thực nguồn gốc. Việc nhập có chủ ý sẽ thay toàn bộ thế giới, không cộng dồn tài nguyên. | OPEN |
| P05-05 | Cần xác minh | Android và iOS thật, giới hạn dung lượng thiết bị, UX khi chơi dài, art và stress QA-01. Vẫn còn cảnh báo chunk Lake trên 500 kB. | UNVERIFIED |
| P05-06 | Đã sửa | Nút Tất cả bị ngắt dòng ở màn hình nhỏ. Giữ độ rộng nút và cho trường nhập co giãn. Đã kiểm tra lại ảnh 667×375 và 390×844. | CLOSED |
| P05-07 | Đã sửa | Ca reset và nhập đọc IndexedDB trong lúc trang cũ đóng. Test chờ sự kiện tải tài liệu và canvas mới sau xác nhận thay thế. SAVE-02–04 qua khi chạy lại. | CLOSED |

## Phase 06 · 15/12/2026

| ID | Mức | Quan sát và xử lý | Trạng thái |
|---|---|---|---|
| P06-01 | Đã sửa | Khi thay đổi ẩm, luống từng yêu cầu vẽ lại bóng và phản chiếu dù hình học không đổi. Tách cập nhật màu đất khỏi thay đổi hình học, giảm chi tiết cây xa. Giữ số liệu trước và sau trong [evidence/06](evidence/06/). | CLOSED |
| P06-02 | Trung bình | FPS trung vị che khuất khung hình dài khi vườn đầy. Có lượt đầu chỉ đạt 43,02 FPS trung bình dù trung vị 59,88. Xem số đo lặp trong [PROGRESS](PROGRESS.md). Còn cảnh báo chunk Lake >500 kB. Chưa tách được chi phí của GPU, biên dịch shader, GC và lịch chạy máy đo. | OPEN |
| P06-03 | Thấp | Giá vật nuôi, sản phẩm, chuồng, đất, kính và hệ số khí hậu theo giống là cấu hình thử nghiệm. Chưa có kết luận về nhịp kiếm tiền sau nhiều phiên. Không có chi phí duy trì. | OPEN |
| P06-04 | Giới hạn | World v5 đọc v1–4 hợp lệ, các build cũ không đọc v5. Bản mới cấp đủ 24 ô khởi đầu sau di trú. Các giới hạn IndexedDB và đóng cưỡng bức trong P05-03 vẫn áp dụng. | OPEN |
| P06-05 | Cần xác minh | Đã kiểm tra mưa, nóng và đêm bằng tín hiệu đưa vào mô phỏng. Chưa có chu kỳ thời tiết trực tiếp. Chưa duyệt hình, âm thanh, thao tác lâu trên Android/iOS thật, ba preset hiệu năng và thử nghiệm dài hạn. | UNVERIFIED |
| P06-06 | Đã sửa | Cạnh bảng hạt giống chạm cần điều khiển trên màn hình ngang. Đổi cách tính chiều rộng, kiểm tra hai mép trên ảnh và bằng kích thước thật của các nút ở 667×375 và 844×390. | CLOSED |
| P06-07 | Đã sửa | Tải lại ngay khi nhận thông báo thu hoạch từng có thể đọc bản trước giao dịch. Chờ đúng lượt ghi túi trước khi hiện xác nhận, giữ nguyên thời gian hiển thị thông báo. Bảng thông tin cũng chờ phiên bản đã ghi. Unit có lượt ghi nối tiếp, ca cà chua trong kính và hai lượt nhấn đúp thu xà lách rồi tải lại ngay đã qua. Giới hạn đóng cưỡng bức trước khi ghi xong vẫn theo P05-03. | CLOSED |

## 15/12/2026 · Audit Kit 1.1 trên 6cbf4ab

Các mục lịch sử giữ nguyên theo từng phase. Phần kho và phục hồi cũ xem P05-01/02. Phần nhà kính của P02-04 và thử 16 con của P03-04 đã có bằng chứng 06, thời tiết thật và gate tải nặng vẫn chưa đóng.

| ID | Mức và trạng thái | Bằng chứng và hành động tiếp |
|---|---|---|
| K11-01 | Cao · OPEN · hồi quy PARTIAL | Chromium 160, [animals.spec.ts](../tests/browser/animals.spec.ts) dòng 143, kiểm tra revision phải tăng sau reload. Timeout 10 s ở cả desktop và touch giả lập trên lượt 45/47. Chạy riêng hai ca tái hiện **2/2 lỗi**, revision đứng ở 39 và 38. Trước reload đã kiểm hai trứng và comfort. Các assertion sau dòng 143 không chạy khi timeout. Chưa đủ bằng chứng mất save hay nguyên nhân chậm. Cần phân biệt thời điểm canvas hiện với lúc frame và farm bắt đầu chạy, kiểm writer lock, activeSeconds, revision, trứng, tên, bond và sản phẩm sau reload trên cả hai input. Giữ test gốc và chạy lại trước khi đóng hồi quy. |
| K11-02 | Rủi ro tích hợp · 07 | Trước D81, công thức cá có thể làm lệch kept − sold. Giữ theo dõi khi tích hợp. [World v6](TECHNICAL.md) đối chiếu kept − sold − consumed theo loài. [07C](evidence/07C/README.md) ghi món và sổ chung một lô. Kiểm lại pending, lỗi ghi, bán thành phẩm và reload khi đóng 07. |
| K11-03 | Rủi ro tích hợp · 06A/06B | Gương so chính xác tọa độ camera, targetAt lấy mắt tương đối với nền, controls trong test giả định pitch và sensitivity cũ. Đo mirror khi thêm bob, kiểm LOS, cast, dừng và reset trước/sau đổi pose. Không quy đây là nguyên nhân P06-02 khi chưa trace. |
| K11-04 | Chưa xác minh · 09–11 | Trần per-pass CPU/GPU, tam giác, tải lạnh, retained heap và máy đích chưa có số chuẩn. Giữ P00-01, P00-02, P01-05, P05-03, P06-02–05 cùng các hạn chế thiết bị, art, balance và audio cho đến khi có đo/duyệt tương ứng. |

### K11-01 · đối chiếu trace desktop

Chạy riêng Playwright với `-g "desktop.*chicken care" --trace=on` trên cùng dist vẫn FAIL. Đọc các sự kiện trả về của snapshot trong trace. Mốc thời gian là ms từ đầu trace, không phải Farm Clock.

| Sự kiện | Bắt đầu → kết thúc (ms) | Quan sát |
|---|---|---|
| Snapshot trước reload, ghzd@375 | kết thúc 78.227,386 | World v5, revision 37, activeSeconds 177, túi 2 trứng. Mè bond 5, produced 1, collected 1. |
| Reload và kiểm canvas, ghzd@378/380 | 78.239,597 → 78.675,628 | Canvas đã visible. Không có phép đo session ready ở đây. |
| Đọc thứ nhất, ghzd@383 | 78.684,402 → 78.697,957 | Kết quả snapshot trùng toàn bộ với trước reload. |
| Đọc thứ hai, ghzd@386 | 78.826,058 → 88.751,555 | Vẫn cùng snapshot. Lệnh evaluateExpression mất 9.925,497 ms. Ở 88.714,617 ms có cảnh báo Fixed loop dropped excess steps 129. |

Chưa quan sát revision **mới** trong giới hạn 10 s. Lệnh evaluate bao gồm cả chờ trình duyệt, đây không phải số đo thời gian riêng của IndexedDB. Tải cảnh và khởi tạo renderer là giả thuyết cần đo riêng, chưa xác định nguyên nhân. Hai kết quả trùng cho thấy dữ liệu đã lưu có mặt trên lượt desktop có trace, không chứng minh simulation chạy lại hoặc giải thích lượt touch. Trace có overhead. Khi được giao sửa, giữ assertion hiện hành, đo riêng mốc app ready, frame, tick và commit trên hai loại input, kiểm nội dung độc lập với chờ revision.

Không sửa code trong lượt tài liệu. [PROGRESS](PROGRESS.md) lưu lệnh và kết quả. Không đổi trạng thái lịch sử AN-06 hay đánh dấu PASS lại từ những test khác.

## 06A · PA-01 · 15/12/2026

**K11-01 vẫn OPEN, mức cao.** [Baseline a9f7402](evidence/06A/PA-01/base.txt) và [lượt đầy đủ PA-01](evidence/06A/PA-01/chromium.txt) đều qua desktop, trượt touch giả lập 844×390, lần lượt 38 → 38 và 39 → 39 trong thời hạn 10 s. Touch baseline trùng một phần với lượt quay thử. [Chẩn đoán riêng](evidence/06A/PA-01/extra.txt) trên cùng build sau khi các phép đo khác đã dừng tái hiện lỗi trên cả hai input. Giữ nguyên điều kiện tăng revision sau canvas visible. Đọc thêm sau khi assertion đã thất bại 3 s rồi ném lại lỗi ban đầu.

| Chromium | Canvas gắn DOM / thấy khóa world | Callback sau lượt vẽ đầu | Gọi put current / complete | Lần đọc đầu → đọc sau timeout |
|---|---|---|---|---|
| Desktop 1366×768 | 546 / 551 ms | 10.291 ms | 12.231 / 12.238 ms | revision 39 → 40, activeSeconds 178 → 180, 2 trứng |
| Touch giả lập | 431 / 432 ms | 8.826 ms | 10.749 / 10.751 ms | revision 36 → 38, activeSeconds 176 → 180, 2 trứng |

Mốc tính theo performance.now của trang sau reload. Canvas gắn DOM và thời điểm Playwright xác nhận visible có thể khác nhau. Lần đọc đầu trên hai profile sạch khớp túi trước reload, tên Bơ/Mơ/Mè, Mè bond 5, đã thu 1 trên 1, hunger >98. Log có hunger và thirst từng con. Thấy khóa ở origin và có commit mới. Chưa thấy mất trứng hoặc kẹt writer trong các lượt này. Không dùng đọc muộn để công nhận PASS.

Phần lớn thời gian trôi qua trước khi quan sát frame đầu. Sau đó khoảng 1,92–1,94 s tới lần yêu cầu ghi, phù hợp nhịp lưu mỗi hai giây active. Khoảng từ put tới complete là 7/2 ms, chưa bao gồm chờ trước put. Chưa có dấu thời gian chính xác session ready, tick đầu hoặc trace tách khởi tạo CPU/GPU. Cần cô lập phần khởi động cảnh trong việc riêng, giữ nguyên tick, autosave, nội dung và timeout. Chưa chỉnh pipeline khởi động hay save trong PA-01.

**K11-03 / P06-02 tiếp tục theo dõi.** [So ba lượt](evidence/06A/PA-01/README.md) cho thấy thêm frame phản chiếu khi hãm, không thấy tăng đỉnh draw hoặc p95 trên tuyến. Spike khi xoay và chọn cần vẫn có ở hai bản. Chưa đủ dữ liệu để kết luận trên máy thật hoặc toàn bộ farm đầy. Giữ P06-05 và K11-04 mở cho playtest, thiết bị và profiling còn thiếu.

## 06A · PA-02 · 15/12/2026

**K11-01 · OPEN, cao.** [Trước sửa](evidence/06A/PA-02/base.txt) cả hai ca chăm gà qua. [Chromium đầy đủ](evidence/06A/PA-02/chromium.txt) cả hai trượt khi chờ 10 giây kể từ lúc kiểm thấy canvas. Thời điểm gắn DOM bên dưới khác thời điểm Playwright xác nhận visible. Không lấy kết quả muộn thay điều kiện gốc.

| Thiết bị | Gắn canvas / thấy khóa / quan sát frame đầu (ms) | Ghi / commit tính từ reload (ms) | Lần đọc đầu → sau timeout |
|---|---|---|---|
| Desktop | 625 / 631 / 11558 | 13491 / 13500 | revision 39 → 40, activeSeconds 180 → 182, 2 trứng |
| Touch giả lập | 469 / 470 / 10095 | 12004 / 12007 | revision 46 → 47, activeSeconds 192 → 194, 2 trứng |

Cả hai đều đã có snapshot đúng số trứng trước khi thấy frame mới. Chưa có kết luận mất dữ liệu. Vẫn cần tách chi phí mở cảnh, khởi tạo shader, tick đầu và thời điểm Playwright thấy canvas khi được giao riêng. PA-02 không thay lịch ghi, validator hoặc cách tính thời gian.

**PA02-01 · OPEN, cao · P03.** [Đo trong Chromium](evidence/06A/PA-02/README.md) tại 60 FPS. P95 vuốt giả lập trên PA-01 và lượt đầu PA-02 đều 52 ms từ timestamp tới lúc gửi viewMatrix, vượt 33,33 ms. Từ lúc listener nhận, lần lượt 4,2 và 4,0 ms. Thử nhận pointerrawupdate và chặn hành vi mặc định của touch trên bản thử chưa đủ đạt ngưỡng. Giữ đường pointer chung. Cần so mốc event, nhận input, WebGL và màn hình trên Chrome Android và Safari iOS thật, kiểm cả máy có màn tần số cao. Chưa suy ra độ trễ chạm vật lý từ CDP.

**PA02-02 · CLOSED.** Trong lượt thử, phần tử output nhận nhãn thay cho thanh trượt. Đổi sang văn bản hiển thị và aria-valuetext có đơn vị. [Bốn ca kiểm lại](evidence/06A/PA-02/diagnostics/recheck.txt) và toàn bộ scene Chromium qua. Giữ tên trợ năng riêng cho độ nhạy và góc nhìn.

**PA02-01 trên bản cuối.** [Vuốt 60](evidence/06A/PA-02/after/touch60.json) p95 52,6 ms toàn trình, 50,3 ms chờ listener, 4,3 ms từ listener tới WebGL. Ba phân vị độc lập. [Đối chứng](evidence/06A/PA-02/diagnostics/pa02-delivery.json) trên trang chỉ đổi màu nền theo rAF cũng mất 50,1 ms trước listener. Không quy toàn bộ độ trễ cho camera hay thiết bị thật.

**K11-03 / P06-02 · Theo dõi.** Đỉnh khoảng rAF khi xoay 383,2 ms trên một lượt mới. [Lặp xoay 10 lần](evidence/06A/PA-02/diagnostics/pa02-turn.json) có một khoảng 300 ms ở lần xoay đầu. Chưa tách nguyên nhân. [LIFE-01 Chrome](evidence/06A/PA-02/desktop.txt) có một lần hết 15 giây chờ WebGL trước lúc đi, [lặp riêng](evidence/06A/PA-02/retry.txt) qua 2/2. Chưa đóng rủi ro tải cảnh chậm.
