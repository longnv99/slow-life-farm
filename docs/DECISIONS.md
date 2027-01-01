# Decision log
D01: ưu tiên chiều sâu và chill, không tối ưu quota bằng cách bỏ core gameplay (user direction). D02: 150×150m, 8 cây, 5 loài vật nuôi, 4 cá, kinh tế nhẹ, hai clock, no offline penalty, 13 phase là đề xuất thiết kế chưa playtest. D03: reuse source cũ có điều kiện audit, không giả định đã hoàn thành. D04: IndexedDB world là đề xuất, adapter theo audit. D05: tên Lakeside Farm Retreat là working title. Ghi quyết định mới: date, context, options, choice, consequence, approval.

## 14/12/2026 — Phase 00
- D06 (chỉ đạo greenfield của chủ dự án, thay D03–04). Xây mới toàn bộ, không audit, chuyển mã hoặc nhập save Fishing Retreat. IndexedDB world và LocalStorage settings, versioning nội bộ. Cập nhật AGENTS, README, GAME_DESIGN, TECHNICAL, FISHING, ROADMAP và đặc tả phase 00/01/04. Giữ tên file 00-audit.md để các liên kết cũ hoạt động.
- D07 (áp dụng thay đổi phạm vi theo yêu cầu). ACCEPTANCE thay AUD bằng INIT-01–05. WORLD-04 vẫn phải kiểm tra khi FSM xuất hiện ở Phase 04. PROGRESS, KNOWN_ISSUES và ASSET_MANIFEST theo dõi baseline, evidence và phần chưa thể kiểm tra. Giữ nguyên tiêu chí gameplay và tài liệu reference.
- D08 (lựa chọn kỹ thuật Phase 00). README và TECHNICAL mô tả lệnh chạy, ranh giới module và scene thử. R3F dùng một useFrame điều phối loop, nội suy bằng ref, input desktop và touch dùng chung. Chưa cần state store, thư viện vật lý hay helper 3D riêng. Cài package theo nhu cầu từng phase.
- D09 (persistence). Chọn hợp đồng SaveRepository và snapshot có revision, kiểm tra dữ liệu trước khi sử dụng. Thử thật với độ nhạy camera trong LocalStorage. Giữ world IndexedDB tối thiểu cho Phase 02, hoàn thiện backup, autosave, import/export và đa tab tại Phase 05. Không ghi đè dữ liệu không đọc được.
- D10 (kiểm thử). Dùng ảnh và ma trận camera thực từ bản build, ghi môi trường chạy vào PROGRESS. Không suy rộng kết quả giả lập sang thiết bị thật. ASSET_MANIFEST phân biệt tài nguyên tạo bằng mã cho scene thử với art được nghiệm thu. KNOWN_ISSUES theo dõi giới hạn bundle, thiết bị và regression chưa có module.
- D11 (kết quả kiểm tra). Dùng PCF thay cho tùy chọn shadow mặc định đã bị Three.js loại bỏ. Bổ sung favicon nội bộ sau lỗi HTTP 404 trên Chrome/Edge. Ghi kết quả chạy lại, số đo ngắn và danh sách tệp trong PROGRESS, cập nhật ASSET_MANIFEST và KNOWN_ISSUES.

## 14/12/2026 — Phase 01
Các quyết định dưới đây nằm trong phạm vi triển khai đã giao, chưa được duyệt mỹ thuật hay playtest trên điện thoại thật.

- D12. Chọn lưới tĩnh, đĩa va chạm và raycast hộp trong TypeScript cho mặt đất cùng cao độ thay vì thêm bộ vật lý. Dùng chung mô tả công trình, vật cản và hồ với renderer. Khi thêm địa hình đi bộ nhiều tầng cần mở rộng quy tắc độ cao.
- D13. Chọn tốc độ đi 2,65 m/s, chạy 4,8 m/s, mắt 1,65 m, FOV 70°, xoay ngang tự do và giới hạn dọc ±1,42 rad. Giữ kéo chuột của Phase 00. Nhấp khi không kéo và E cùng tương tác, nút cảm ứng dùng chung hàng lệnh. Không thêm rung đầu.
- D14. Sáu ô thao tác gồm tay, cuốc, túi hạt, bình tưới, giỏ và cần. Chỉ đổi lựa chọn, đọc gợi ý, xem vật thể và điều khiển đèn. Không giả lập kết quả gameplay của các phase sau. 24 ô ngoài trời tĩnh và bồn nhà kính không tạo save.
- D15. Dựng cảnh bằng mã, giữ shader trời/nước của dự án, không tải asset, không thêm dependency hay chi phí. Bật GPU cho Playwright, giữ fallback SwiftShader. Đo bằng Chrome riêng, đếm draw call WebGL và khoảng cách requestAnimationFrame. Để riêng ảnh mỗi phase.

## 14/12/2026 — Phase 02

Các lựa chọn triển khai trong phạm vi vertical slice, chưa duyệt balance, âm thanh hoặc art cuối.

- D16. Giữ 24 ô tương tác Phase 01. Mở ô 01–12 thành hai hàng sát đường, phần còn lại báo đang nghỉ. Giữ sáu slot, dùng chung túi hạt cho phân bón. Mỗi giống có 6 hạt. Tạm cấp 6 phần phân và tặng 3 hạt xà lách khi hết hạt lẫn cây và túi còn chỗ, vì chưa có quầy giao dịch hay tiền. Xét lại với điều kiện tiền và hàng cứu trợ ở Phase 05.
- D17. Mỗi cây chỉ cần bón một lần, hiệu lực giữ qua các lứa tái sinh và dừng khi cây rời ô. Giữ ẩm đất sau hái. Với cà chua đưa tiến độ về 10/18 phút, còn 8 phút ở tốc độ chuẩn. Thời gian HUD tính theo độ ẩm và hệ số hiện tại. Chọn xử lý ngưỡng bằng làm tròn tỷ lệ để không chậm một giây do số thực.
- D18. Tận dụng xung farm 1 Hz sẵn có, tách cooldown tưới và animation khỏi hệ số 1×/2×/4×. Dùng mẫu thời tiết truyền vào hàm mô phỏng, cảnh hiện tại dùng điều kiện thường. Mưa và nắng nóng kiểm tra bằng mẫu trong test. Không thêm weather mode hoặc API.
- D19. Lưu ô và túi cùng snapshot. Gửi lệnh ghi ngay sau thay đổi vật phẩm, giữ revision trước trong cùng transaction. Nếu có lỗi thì dừng ghi và báo trên HUD. Hỗ trợ khôi phục thủ công, import/export và quản lý nhiều thẻ đầy đủ vẫn thuộc Phase 05.
- D20. Dựng mesh lá, củ, quả, luống và dụng cụ trong Three.js, tổng hợp âm thanh Web Audio sau gesture. Không mua hay tải asset. Ảnh hồi quy của Playwright chuyển sang thư mục 02 để giữ nguyên bằng chứng cũ.

## 15/12/2026 — Phase 03

Các lựa chọn kỹ thuật trong phạm vi gà. Tên, cân bằng, ảnh và âm thanh còn chờ người chơi đánh giá.

- D21. Tách quyết định 4 Hz, lái 60 Hz, hoạt ảnh và tiến trình 1 Hz. Cùng một mã AI đọc cấu hình loài, vị trí máng, giường rơm và nhịp từng con. Dùng lại va chạm của bản đồ và tìm đường qua điểm trung gian, không thêm thư viện vật lý. Cổng trượt mặc định mở để giữ tuyến đi bộ cũ. Vùng ra ngoài giới hạn ở dải cỏ trước sân. Chờ đường trống và cả đàn trở về mới cho đóng cổng.
- D22. Chọn Bơ, Mơ, Mè với ba màu lông. Châm đầy mỗi máng tối đa ba phần cơ bản miễn phí. Gà tìm máng khi còn tối đa 80 điểm, ưu tiên nhu cầu thấp hơn. Chỉ cộng 40 sau khi hoàn thành hành vi, có thể ngắt để vuốt ve. Chờ 60 giây active giữa hai lần vuốt cùng một con. Chổi trong chuồng cộng tối đa 30 điểm thoải mái cho từng con.
- D23. Dùng giấc ngủ ngắn lệch nhau để quan sát được hành vi ngủ cả trong cảnh ban ngày. Mưa và đêm là đầu vào mô phỏng, ưu tiên vào nhà gà. Giai đoạn này chưa có đồng hồ môi trường hoặc thời tiết trực tiếp. Mức no hoặc nước dưới 30 làm tốc độ tạo trứng còn ¼. Không trừ gắn bó, không hỏng trứng và không chạy bù khi đóng game.
- D24. Giữ cơ chế giao dịch vườn. Hai ổ có danh sách gà riêng theo cấu hình. Thu tất cả các lượt đang chờ tại đúng ổ trong một giao dịch. Lưu mốc số thứ tự đã tạo và đã thu trên mỗi ID gà để không phát lại trứng. Nâng riêng snapshot world lên v2, giữ nguyên schema cài đặt, namespace và phiên bản DB. Tự chuyển v1 hợp lệ khi đọc, giữ nguyên bản v1 trong bản sao đầu tiên. Khôi phục vị trí gà, đánh giá lại mục tiêu. Không lưu đường đi hoặc động tác đang chạy.
- D25. Dựng model có khớp và âm thanh trong dự án. Dùng Three.js sẵn có và Web Audio sau thao tác người chơi, không tải thêm tài nguyên. Bằng chứng sân gà nằm riêng trong thư mục 03. Chuyển ảnh chạy lại bản đồ và vườn sang thư mục test-results để tránh thay đổi bằng chứng cũ.

## 15/12/2026 — Phase 04

Quyết định triển khai theo đặc tả câu cá. Chưa duyệt mỹ thuật, âm thanh hoặc cân bằng qua chơi thử.

- D26. Áp dụng FSM từ RULES của Fishing Retreat và điều kiện thưởng của Farm Retreat. Giữ slot 6, kiểm tra tư thế trên mặt đất ở 1,85 m cuối bến hoặc dải sát bờ. Kiểm tra hành lang thu dây và điểm rơi. Đổi công cụ hủy lượt trước khi chọn công cụ mới. Hủy khi đã bắt không xóa cá.
- D27. Tách 60 Hz câu cá khỏi tốc độ vườn. Lấy trọng số cơ sở 45/30/18/7, nhân hệ số thời điểm, thời tiết, tầm ném rồi chuẩn hóa. Tạm dùng tầm 13 m để phân biệt gần và xa. Từ lúc phao chạm nước đã có loài và thời gian chờ, đến lúc cắn chốt cá cụ thể. Dùng cùng biến kích cỡ cho chiều dài và trọng lượng, mỗi loài có chu kỳ và cường độ vùng vẫy riêng. Cú ném gần dưới 12 m thu từng đoạn ngắn để vẫn phải điều tiết dây. Hỗ trợ chỉ đổi thời gian phản ứng và thời gian cứu dây.
- D28. Catch ID tăng liên tục trong một world, lưu tổng theo loài và kỷ lục thay vì lưu toàn bộ lịch sử vào mỗi snapshot. Chỉ một pendingCatch trong world v3. Ghi ngay khi bắt và khi quyết định. Kiểm tra revision tại transaction IndexedDB. Khi túi đầy, giữ cá chờ và cho phép thả. Chuyển đồ sang kho nhà, bán và nấu nằm ngoài Phase 04.
- D29. Thêm hai trường tùy chọn vào settings v1 để giữ độ nhạy cũ. Phím Tab hoặc nút sổ tạm dừng mô phỏng. Ngắt thao tác lúc lấy lực trở về Idle. Nếu đang kéo thì buông tay, khi tiếp tục phải nhấn lại. Giảm rung tắt cả rung camera và rung thiết bị khi cá cắn.
- D30. Dùng hình học Three.js, shader mặt nước, Web Audio và SVG tạo trong dự án. Không thêm gói hay dịch vụ ngoài. Phép đo trình duyệt tái sử dụng bộ đếm WebGL của sân gà. Tách ảnh chạy hồi quy khỏi hồ sơ bằng chứng đã duyệt theo phase.

## 15/12/2026 — Phase 05

Lựa chọn triển khai trong phạm vi được giao. Giá bổ sung và thao tác còn chờ chơi thử.

- D31. Dùng lại bảng số lượng và thanh công cụ. Gộp chồng cùng ID khi hiển thị, tính sức chứa túi 24 và kho 48 theo từng chồng 99. Mở kho từ túi hoặc thùng gỗ. Cho cất bớt đồ khi chờ quyết định giữ cá. Mua bán chỉ ở quầy ven đường.
- D32. Giữ giá hạt và rau của FARMING. Đặt giá thử nghiệm theo xu cho trứng 5, rô phi 6, chép 9, trắm cỏ 12 và hồi vân 16. Phân bón mua 3, bán 1. Mọi hạt chỉ để trồng. Thay điều kiện tạm D16 bằng còn dưới giá hạt rẻ nhất, hết hạt ở cả hai ngăn và không còn cây. Tặng 3 hạt khi thao tác vườn đủ điều kiện hoặc cho nhận ở túi và quầy nếu còn chỗ.
- D33. Bổ sung bộ đếm sold theo loài vào sổ v4 để đối chiếu với cả hai ngăn. Giữ kept là tổng đã giữ suốt quá trình chơi. Giữ cơ chế khóa theo catch ID và hàng ghi tuần tự, thêm kiểm tra bản xem trước khi xác nhận giao dịch.
- D34. Giữ DB và settings v1, nâng riêng world lên v4. Ưu tiên Web Locks và kiểm tra revision trong mọi lần ghi. Khi phục hồi, nhập hoặc tạo mới có xác nhận, giữ thêm một mốc trước thay thế vì previous luân phiên sau vài giây. Tệp JSON 512 KiB chỉ trao đổi tiến trình Farm Retreat. Cài đặt thiết bị giữ nguyên.

## 15/12/2026 — Phase 06

Quyết định triển khai trong phạm vi được giao. Giá chưa quy định, hệ số khí hậu và chất lượng nghe nhìn chờ duyệt qua chơi thử.

- D35. Áp dụng 24 ô ban đầu của GDD sau lát cắt 12 ô ở D16. World v5 cấp thêm 12 ô trống cho v1–4, không đổi ô 01–12, vật phẩm, tiền, đàn, cá hay đồng hồ. Hai lần mở rộng 100 xu cho thêm 12 ô mỗi lần. Nhà kính 200 xu có dãy ID riêng nên mua trước hoặc sau đất đều được.
- D36. Giữ bón một lần suốt các lứa. Dâu quay về phút 10/20, cà chua về 10/18. Ngoài trời nóng, hệ số thử nghiệm của dâu 0,90, khoai 0,94, hướng dương 1,10 và bí 1,06. Mưa cho bắp cải 1,08. Trong kính áp dụng điều kiện thường và −0,7 điểm ẩm/phút. Van cuối lối đi thêm 40 điểm cho từng ô đủ điều kiện với cùng cooldown 1 giây của bình. Môi trường vẫn nhận mẫu qua domain.
- D37. Giữ 5 gà, 3 vịt, 3 dê, 2 cừu và 3 bò. Mua mỗi con lần lượt 24, 32, 48, 56, 72 xu. Vịt ở ao riêng gần sân gà. Dê, cừu và bò có mái trú riêng ở đồng cỏ, giá lần lượt 150, 180, 250 xu. Bán mỗi trứng gà 5, trứng vịt 7, sữa dê 14, len 21, sữa bò 12 xu. Không phí định kỳ. Các giá thử nghiệm nằm trong animals/config.ts.
- D38. Tái dùng AI và ổ của D21–25, gán địa điểm theo ID cố định của con vật để mua khác thứ tự vẫn về đúng giường. Mỗi máng miễn phí có số phần bằng số con đang nuôi của loài đó. Giỏ tre dùng chung cho sữa và len, tay trống để vuốt ve. Giữ theo thời gian active, ngắt khi lệch tâm, nhả nút, đổi công cụ hoặc tạm dừng. Chỉ lưu sản phẩm đã thu, không lưu thao tác dở.
- D39. Dùng instancing theo giống, giai đoạn và độ chi tiết. Chi tiết giảm khi luống cách tâm ô camera 4 m hơn 10 m. Kính dùng góc nhìn để tăng độ phản sáng ở mép. Mô hình, biển hiệu và âm thanh tổng hợp tại máy, không thêm phụ thuộc hoặc chi phí.
- D40. Giữ phản hồi cử động ngay khi thu, chỉ xác nhận đã nhận đồ và cập nhật bảng thông tin sau khi phiên bản túi tương ứng đã ghi xong. Việc ghi xong snapshot cũ đang chờ không xác nhận thay cho lượt mới. Dùng lại hàng đợi và so sánh tham chiếu túi bất biến trong phiên.

## 15/12/2026 · Development Kit 1.1, tài liệu

- D41. Theo yêu cầu chủ dự án, cập nhật phần lịch trình đề xuất ở D02. Giữ kết quả 00–06, thêm 06A rồi 06B để khóa pose trước tương tác và khóa giao dịch trước nhà. Giữ 07, 08 và 12, chia 09/10/11 thành 10/6/6 phiên chuyên đề. Không mở phase triển khai trong lượt này.
- D42. Định hướng kỹ thuật từ audit, tiếp nối D08, D12 và D40. Giữ FixedLoop, Input, Interaction, FarmSession, repository và R3F. Thêm adapter tại ranh giới pose, chọn đích, cue và môi trường theo nhu cầu. Không thay engine hay thêm chi phí. Logic commit độc lập clip, hiệu ứng và haptic. Thiết kế này chưa có trong runtime.
- D43. Giữ nguyên luật vườn, đàn, cá và tiến trình. Bếp 07 cần mở rộng bất biến cá của D33 để tính phần đã tiêu thụ. Phương án bộ đếm theo loài trong LIFE_ECONOMY là đề xuất cần chốt khi giao 07. Không đổi world v5 ở đây.
- D44. [Ảnh chuẩn](VISUAL_QUALITY.md), [QA](QUALITY_ASSURANCE.md) và [budget](PERFORMANCE_BUDGET.md) là nguồn đo chung từ 06A, dùng fixture thời tiết khi có 08. Ngưỡng thử mới và số phiên là giả định kế hoạch, cần xác nhận trên thiết bị tham chiếu. Không thay bằng chứng hoặc hạ gate lịch sử.
- D45. Giữ hướng local-first, hệ hiện tại và tài nguyên nội bộ có thể dùng tiếp. Chỉ thay model/material cụ thể sau đối chiếu bằng chứng và quyền. Chưa phê duyệt art, tài nguyên mua ngoài, dịch vụ tính phí, commit hoặc deploy trong nhiệm vụ này.

## 15/12/2026 · 06A · PA-01

- D46. Giữ tick 60 Hz, giới hạn 5 bước, input chuẩn hóa, tốc độ 2,65/4,8 m/s và hệ mét. Giới hạn thay đổi của cả vector vận tốc theo yaw. Thử 13,25 m/s² khi tăng tốc, 15,9 m/s² khi hãm, 24 m/s² khi hãm trên tốc độ đi. Từ đi tối đa, hãm 10 tick, đi thêm 0,19875 m. Nhả bình thường có hãm. Hủy stick, ngắt phiên, reset hoặc khóa câu cắt đà ngang. Pause giữ quỹ đạo nhảy theo thời gian active.
- D47. [Mặt đỡ](../src/world/ground.ts) trả cao độ chân và trần tương đối với land.level, pháp tuyến, vùng, vật liệu và cờ ướt. Chiều cao kiểm tra thân 1,8 m, mắt 1,65 m. Nền thế giới hiện tại vẫn phẳng. Chỉ tiêm fixture dốc/bậc trong test. Dùng lift cho độ cao chân kể cả khi đang đứng, grounded cho trạng thái tiếp xúc. Ray, mắt và cung câu dùng cùng mốc. Giữ lưới và bán kính cũ.
- D48. [Pose](../src/core/preview.ts) đếm quãng đường XZ được chấp nhận khi có nền. Tích phần bước theo vận tốc, thử 1,12 m mỗi bước đi và 1,48 m mỗi bước chạy. step đổi chân, landing chứa tốc độ chạm, chỉ có ở tick phát sinh. Bộ nhận tương lai phải đọc theo tick. Chưa phát âm, rung hay thêm offset camera. Không lưu pose trong world. Các trị số cảm giác còn cần playtest.

## 15/12/2026 · 06A · PA-02

- D49. Nội suy vị trí, dùng ngay hướng nhìn theo delta 0,003 rad/px × độ nhạy. Giữa hai tick chỉ xem delta đang chờ. Tick kế tiếp vẫn lấy một lần cho di chuyển và ngắm. Giữ nguyên giới hạn pitch, khóa câu, hướng phao và pose dùng cho ray, cung ném và âm thanh.
- D50. [EyeMotion](../src/core/camera.ts) dùng hai mẫu ở 60 Hz. Thử biên độ nhịp bước 9 mm, dịch ngang theo gia tốc tối đa 6 mm, hạ mắt khi đáp tối đa 24 mm trong 220 ms. Làm dịu thay đổi cao độ nền. Giới hạn góc của mặt phẳng cắt gần trong bán kính 13 cm, chừa khoảng trống dưới trần. Khi nghỉ chỉ tay cầm cần thở nhẹ 2,5 mm. Không lắc đường chân trời hoặc làm mờ.
- D51. FOV dọc 65–90°, mặc định 70°. Tùy chọn chạy mở thêm tối đa 2° theo tốc độ thực, mặc định tắt. Settings v1 đọc được bản cũ khi thiếu hai trường mới. Dùng lại Giảm rung (steady) để tắt chuyển động phụ, thay đổi FOV khi chạy và rung câu. Ưu tiên lựa chọn đã lưu, nếu chưa có thì theo hệ điều hành khi tải. Assist độc lập. Không đổi world v5.

## 15/12/2026 · Tải cảnh sau PA-02

- D52. Dùng chung ba texture cùng seed trong một cảnh. Không cache toàn cục. Với canvas nhiều nét, ưu tiên raster trên CPU khi trình duyệt hỗ trợ. Giữ nguyên thuật toán, bộ lọc, vật liệu, bóng và phản chiếu. [Đo từng thay đổi](evidence/06A/initial-load/README.md).
- D53. Ưu tiên biên dịch shader cảnh tĩnh cho hai đích vẽ khi có hỗ trợ song song. Giữ import động Lake và đường đọc save hiện có. Chỉ gắn điều khiển, HUD và cho phép chạy mô phỏng sau khi khôi phục phiên và vẽ khung chính, không dựa vào sự kiện tải trang hoặc sự tồn tại của canvas.

## 15/12/2026 · PA-03

- D54. Giữ cạnh nhấn hướng và chạy đến mẫu kế tiếp song song với trạng thái giữ phím. Xóa ngay sau khi lấy mẫu. Khi đáp chỉ cho nhảy lại nếu có lần nhấn mới lúc đi xuống, còn trong tối đa 100 ms và sáu bước mô phỏng. Tách hủy theo pointer. Giữ nguyên gia tốc, hãm và giới hạn tick của PA-01, góc ngắm của PA-02 và các khóa câu.
- D55. Settings v1 bổ sung nhóm tùy chọn `controls`. Đọc độ nhạy v1 cho cả hai thiết bị khi thiếu nhóm. Kiểm trùng theo mã phím vật lý, hai Shift dùng chung một lệnh. Esc luôn dành cho hộp thoại. Ghi thành công mới áp dụng thay đổi. Mặc định giữ để chạy, tưới, vắt sữa hoặc xén len. Bật/tắt là tùy chọn riêng cho chạy và nhóm thao tác nông trại. Chọn đổi bên hai cụm và hai hành trình cần 40/28 px để giữ khoảng trống cho thanh dụng cụ. Chờ playtest các trị số này.
- D56. [Chẩn đoán xoay camera](evidence/06A/PA-03/README.md) thấy chương trình đàn và bóng tiếp xúc được liên kết muộn. Mở rộng D53 cho nhóm này ở cả hai đích khi hỗ trợ biên dịch song song. Giữ kiểm tra lỗi WebGL, chi tiết cảnh, chất lượng bóng và thời điểm mở HUD.
- D57. [Đo xen kẽ](evidence/06A/PA-03/turns.json) thấy tạo AudioContext ngay trong handler đầu chặn luồng chính 93,5–220,3 ms. Chuẩn bị một context im lặng khi tải, tạm ngưng nếu đã chạy. Chỉ nối vào hệ âm thanh, tạo dữ liệu âm và mở phát sau thao tác. Nếu trình duyệt từ chối khởi tạo sớm, thử lại khi có thao tác. Đóng context khi tháo App. Giữ mute, pause và nội dung âm hiện có.

## 15/12/2026 · Hạ tầng kiểm thử sau PA-03

- D58. Theo yêu cầu chủ dự án, dùng [T0–T3](TEST_STRATEGY.md) cho mọi phiên. Hợp nhất diff, task, scope và rủi ro, chỉ nâng mức. Giữ toàn bộ Vitest từ T2 do baseline 172 ca mất 4 s. Chọn Playwright theo phụ thuộc và smoke, T3 chạy mọi project. Giữ nguyên AC, đo trước/sau và issue đã ghi.
- D59. Bốn lượt trên cùng mẫu WebGL cho thấy 2 worker nhanh hơn trong mẫu nhỏ. Cho chọn 2 ở Chromium có mục tiêu. Giữ 1 mặc định và khi đóng gate vì chưa kiểm tải dài, tranh chấp GPU và tên ảnh dùng chung. Không tăng timeout hoặc retry.

## 15/12/2026 · PA-04

- D60. Theo phản hồi sau bản đầu, tay nghỉ và vật mang bám theo thân, có thể nằm ngoài màn hình. Cúi xuống để thấy quai và cán. Tách nghỉ, mang và sử dụng. Chỉ nâng tay theo phản hồi hành động hiện có. [So sánh trước và sau](evidence/06A/PA-04/compare.html).
- D61. Dựng [lưới tay](../src/render/handModel.ts) trong dự án, trộn các mẫu ngón và giải vai, khuỷu, cổ tay theo hai đoạn. Dùng một trục cầm cho tay và cán. Giỏ xách trái, bình xách phải, độ đung đưa khác nhau. Giữ một cần và một hình mỗi dụng cụ, bỏ bản cuốc và bình nổi tại ô, giữ hạt và nông sản.
- D62. Chỉ rig được phép thu hình theo khoảng hở, bỏ khỏi phản chiếu. Không dịch mắt hay ray. [Điểm nắm](ANIMATION.md) chỉ dùng trình diễn. Cần xử lý biến đổi ngược và đồng bộ tiếp xúc khi được giao 06B. Không đổi simulation, input, save hoặc dependency.
- D63. Theo ảnh và chỉ đạo của chủ dự án, ưu tiên cổ tay phải đỡ từ dưới cần. Dùng lại hai bàn tay và một bộ cần. [Ràng buộc tay trái](../src/render/fishingRig.ts) bám núm quay sau khi đọc FSM. [PB-05A và PB-05B](../phases/06b-interaction.md) là hai phiên riêng, lần lượt phụ trách đàn và câu. Cả hai cần PB-01/02. Dành hoàn thiện động tác câu cho PB-05B và chất lượng model, vật liệu, hiệu ứng cho 09.4. Ảnh tham khảo chỉ dùng quan sát.
- D64. Cuốc xoay theo trục ngang trong hệ thân, giữ cả hai điểm nắm. Bụi bám thời điểm va chạm. Nước tưới dùng neo tại tâm bát sen, phóng theo góc nghiêng tới đúng ID ô đã tưới. Dữ liệu hành động và thời điểm ghi nhận vẫn do hệ cũ quyết định.
- D65. [Nông sản trong giỏ](ANIMATION.md#nông-sản-tạm-trong-giỏ) là hiển thị cục bộ, tối đa tám chỗ, dùng đồng hồ chơi, giữ 60 giây rồi lần lượt mờ trong 20 giây. Dùng sản lượng theo giống cây từ phản hồi thu hoạch, không suy từ biến động tồn kho. Không thêm trường save.

## 16/12/2026 · Kiểm lại 06A

- D66. Giữ đường pointer chung và mốc đo từ timestamp tới ma trận chính. Trong [đối chứng trên 0e30cba](evidence/06A/recheck-0e30cba/README.md), ngay cả sự kiện thô trong game cũng tới muộn hơn ngân sách ở p95. Chưa có cơ sở đổi listener hoặc dự đoán hướng vuốt. Giữ PA02-01 mở và 06A PARTIAL theo [điều kiện nghiệm thu](../phases/06a-player.md). PB-01 chờ đủ bằng chứng 06A.

### D67 · Mở riêng PB-01 có điều kiện

Ngày 16/12/2026, chủ dự án cho phép triển khai [PB-01](../phases/06b-interaction.md) trên nền PA-01–04 hiện có khi 06A vẫn PARTIAL. Quyết định này thay phần chờ mở PB-01 ở D66. Giữ PA02-01 FAIL ở phép đo 60 Hz giả lập, độ trễ máy thật và playtest PA04-01 UNVERIFIED. Chuyển việc phân tích hiệu năng chưa ảnh hưởng trực tiếp PB-01 vào [backlog Phase 11](../phases/11-qa.md). Nếu ảnh hưởng chọn đích, ngắt hay hồi quy thì xử lý ngay. Giữ toàn bộ test, ngưỡng, yêu cầu thiết bị thật và nghiệm thu đầy đủ gồm T3 trước khi đóng 06A. Không cấp ngoại lệ cho PB-02 hay các gate sau.

### D68 · Gợi ý và giữ đích ở PB-01

Dùng tia chính trước rồi mới xét nón hỗ trợ 2°/4°. Giới hạn ổn định 0,35° chỉ phân hạng bên trong nón. Không xoay hộ camera. Khi có đích mới giữa lúc nhấn và xử lý, bỏ thao tác cũ. Nếu lệnh thu mất ID thì dừng. Vẫn cho phép tưới qua các ô theo cooldown cũ. Dùng bốn góc mảnh hoặc vòng dưới chân và tên đích thay cho tô kín bề mặt. [Ảnh và phép thử](evidence/06B/PB-01/README.md).

Gợi ý dụng cụ mặc định tắt và chỉ áp dụng khi tay trống. Ưu tiên lựa chọn thủ công nếu đã cầm dụng cụ. Lần tương tác đầu trang bị theo nhãn, người chơi quyết định dùng hay hủy. Giữ xác nhận nhổ và giao dịch riêng. Lưu tùy chọn trong controls của settings v1, đọc được dữ liệu cũ, giữ world v5.

### D69 · Mở có điều kiện đến PB-06

**Lần duyệt PB-06 ngày 16/12/2026.** Chủ dự án cho phép thêm riêng [PB-06](evidence/06B/PB-06/README.md) tại `1c1fd5d` khi 06A còn PARTIAL. Áp dụng D71 và D75. Giữ mọi issue, thiết bị, playtest, ngưỡng và yêu cầu nghiệm thu trước. Dừng sau PB-06, chưa đóng 06B và chưa triển khai 07.

**Lần duyệt PB-05B ngày 16/12/2026.** Chủ dự án mở thêm đúng [PB-05B](evidence/06B/PB-05B/README.md) trên `0b9d3b3`. Giữ 06A PARTIAL, toàn bộ issue, thiết bị thật, playtest, ngưỡng và yêu cầu nghiệm thu trước đó. Áp dụng D71 và D75. Dừng trước PB-06.

**Lần duyệt PB-05A ngày 16/12/2026.** Chủ dự án mở thêm đúng [PB-05A](evidence/06B/PB-05A/README.md) từ `a9a3035` sau PB-01–04. Giữ toàn bộ issue, yêu cầu nghiệm thu, thiết bị, ngưỡng đo và playtest trước đó. 06A vẫn PARTIAL. Áp dụng D71, dừng trước PB-05B.

**Lần duyệt PB-04 ngày 16/12/2026.** Chủ dự án cho phép triển khai riêng [PB-04](evidence/06B/PB-04/README.md) trên PB-03 tại `3d1d40b`. Dừng trước PB-05A. 06A vẫn PARTIAL. Giữ mọi issue, ngưỡng, thiết bị, playtest và yêu cầu nghiệm thu trước đó, kể cả PB03-01/02. D71 vẫn áp dụng.

**Lần duyệt PB-03**

**Mở rộng ngày 16/12/2026.** Chủ dự án cho phép làm riêng [PB-03](evidence/06B/PB-03/README.md) trên `4c56694` sau PB-01, PB-02 và D71. Lệnh dừng trước PB-03 của lần duyệt dưới đây được thay bằng dừng trước PB-04. Không miễn bất kỳ issue, gate, test, thiết bị hay ngưỡng nào của 06A. Tiếp tục xử lý hồi quy trực tiếp và giữ nguyên yêu cầu nghiệm thu đầy đủ.

**Lần duyệt PB-02**

Ngày 16/12/2026, chủ dự án mở rộng D67 đến [PB-02](../phases/06b-interaction.md) trên PB-01 ở `3df2ffa`. 06A vẫn PARTIAL. Giữ PA02-01 FAIL ở 60 Hz giả lập, yêu cầu đo trên máy thật, PA04-01 và playtest PB-01 chưa xác minh, K11-03 / P06-02 theo [backlog 11](../phases/11-qa.md). Hồi quy ảnh hưởng trực tiếp phải xử lý trong bước này. Giữ nguyên mọi ngưỡng, test và yêu cầu nghiệm thu đầy đủ trước khi đóng 06A. Không mở PB-03.

### D70 · Tách thay đổi trong phiên, mốc trình diễn và xác nhận đã lưu

Áp dụng [World Interaction](WORLD_INTERACTION.md) và D40. Lệnh tức thời giữ tick áp dụng cũ. Tay và âm đọc thời gian chơi, cùng mốc lưỡi cuốc hoặc đầu vòi. Lệnh thu có thời lượng chỉ gọi domain khi đủ thời gian giữ hợp lệ trên đúng ID và lứa. Nếu đã mất giữ tại tick kiểm ngưỡng, hủy trước khi tính thêm thời gian. Sau khi áp dụng, đổi công cụ chỉ dừng trình diễn.

Mỗi lần nhấn có số thứ tự. Một lượt tưới liên tục có thể phát sinh nhiều lần áp dụng, mỗi lần có ID riêng và phải qua cooldown của ô. Từng snapshot mang theo nhóm phản hồi tương ứng trong bộ nhớ. Chỉ đưa nông sản vào giỏ trình diễn khi ghi thành công. Tạm dừng, bỏ clip, phát lại phản hồi hay haptic không thể tạo giao dịch. Không đổi world v5, FSM câu, khóa giao dịch hoặc quy tắc hoàn tác khi lỗi.

### D71 · Chọn kiểm thử theo tác động trên toàn dự án

Ngày 16/12/2026, theo yêu cầu chủ dự án, [chiến lược mới](TEST_STRATEGY.md) thay quy định chọn test và workers ở D58–59 cùng yêu cầu T3 do đóng 06A ở D67. Mọi bước hiện tại và tương lai dùng rủi ro, diff tích lũy và phụ thuộc, tái dùng PASS còn hiệu lực. Đóng phase/milestone cần base trước bước đầu. Chỉ T3 khi kiến trúc lõi rủi ro cao, tác động không xác định đủ, chuẩn bị phát hành chính thức hoặc người dùng yêu cầu. Báo trước lý do. Giữ nguyên AC, ID, test, giới hạn đo, playtest và máy thật.

Chạy tối đa hai worker chức năng theo tài nguyên và benchmark. Tách ca đo một worker, giữ timeout, không tự retry. Dữ liệu mỗi ca độc lập. Chỉ cache cục bộ, kiểm tra đầu vào, dist và báo cáo. Không dùng PASS cũ để đóng lỗi thiếu bằng chứng. Không thay dependency gameplay hoặc mở PB-03.

### D72 · Proxy trong phiên và trạng thái đã ghi của cổng

Ngày 16/12/2026, [PB-03](evidence/06B/PB-03/README.md) giữ tick ghi đích cổng theo D70. Vị trí đang trượt thuộc phiên, dùng cho đi lại, ngắm, lái đàn và vẽ. Nếu lối bị chiếm muộn thì dừng trước khi chạm và tiếp tục khi trống. X không hoàn tác lệnh cổng đã áp dụng. Cửa, ray, nghỉ, công tắc và một khay hoa là mẫu dùng thử. Hủy cánh nhà đang chuyển động đưa về chặn trước đó khi lối trống. Chưa thêm khóa lưu nhà, điều kiện môi trường hay vật phẩm trong túi. Chi tiết tại [Technical](TECHNICAL.md).

### D73 · Một lượt giữ qua nhiều ô

Ngày 16/12/2026, F05 và F09 dùng một lượt giữ và nhiều lệnh tức thời theo D70. Nhấp chuột dùng lúc nhả. Giữ yên 160 ms trước khi rê để phân biệt với kéo nhìn. E và nút cảm ứng bắt đầu ngay. Khóa slot và giống hạt. Gieo và hái tối đa một lần trên mỗi ID hợp lệ, bỏ qua ô khóa hoặc sai giai đoạn. Dừng khi hết hạt hoặc không chứa trọn lứa kế tiếp. Tưới vẫn cho phép quay lại theo cooldown của từng ô, chung với van. Tùy chọn bật/tắt áp dụng cho tưới và thu. Gieo yêu cầu giữ để tránh vô tình tiêu hạt.

Hình ảnh có thể kết thúc sớm khi rê nhanh. Dữ liệu đã áp dụng và từng xác nhận ghi vẫn đi qua FarmSession. Giỏ dùng chính mesh đã nhận sau ghi để diễn chuyển động, không tự sinh sản phẩm. Không đổi giá, sản lượng, nhịp farm, world v5 hay hợp đồng lưu.

### D74 · Tiếp xúc khi chăm đàn

Ngày 16/12/2026, [PB-05A](evidence/06B/PB-05A/README.md) giữ D40 và D70. Chăm và nhặt trứng giữ tick áp dụng cũ. Khi thu sữa hoặc len, khóa ID và lứa, đứng tại chỗ, xoay sườn để người chơi thấy tay. Nhả trước ngưỡng, mất đích hoặc đổi lứa hủy lượt thu. Tay, chổi, mực máng và âm lấy thời gian active. Hình ảnh trong lúc giữ chỉ mô tả tiến độ. HUD chờ ghi túi thành công. Không lưu cử chỉ, thay đồng hồ hoặc thêm vật phẩm bắt buộc. Việc duyệt tiếp xúc trên thiết bị thật vẫn mở.

### D75 · Kiểm thử toàn dự án V2

Ngày 16/12/2026, theo yêu cầu chủ dự án, mở rộng D71 cho mọi nhiệm vụ hiện tại và tương lai. [Chiến lược](TEST_STRATEGY.md) tách T2 Fast, Standard, Extended theo đường bị ảnh hưởng và [P0–P3](PERFORMANCE_BUDGET.md) theo rủi ro hiệu năng. Giữ bốn điều kiện T3, sàn save, giao dịch, câu, đồng hồ và toàn bộ AC. P3 chỉ dành cho nghiệm thu hiệu năng toàn diện 11, release, thay kiến trúc render lớn hoặc chủ dự án yêu cầu. Báo mức, phạm vi, lý do và thời gian dự kiến trước khi chạy. Không cắt ca để đạt mục tiêu thời gian.

Thay ngưỡng điều tra trong phát triển và quy tắc đo ba lượt đại trà bằng giao thức P tương ứng. Dùng lại một mẫu E2E cùng điều kiện, tách video, đo từng tuyến một worker. Ghi riêng vấn đề đã có và regression mới. Giữ nguyên gate cuối, máy đích, người chơi, thứ tự phase và các issue chưa xác minh. Xem [kiểm toán và giới hạn](evidence/testing/v2.md). Không mở PB-05B.

### D76 · Hai tay, tải dây và cá chờ

Ngày 16/12/2026, [PB-05B](evidence/06B/PB-05B/README.md) dùng một cần, hai bàn tay PA-04 và FSM câu hiện có. Vòng quay chỉ bắt đầu khi tay trái khép và `winding` còn bật. Khi nhả, dừng máy và giữ núm. Mốc bắt vẫn do Fishing quyết định. Trong khi game dừng ở kết quả, chỉ vẽ thêm chuyển động nâng cá rồi nghỉ. Hộp chọn không đợi hoạt ảnh. Giữ và thả chỉ trình diễn sau khi FarmSession xác nhận ghi. Reload tại hiên dùng thẻ cá chờ cũ, không dựng lại cú kéo hay phát lại kết quả. Bỏ clip, đổi slot hoặc bắt đầu lượt khác không đổi túi, journal hay phần thưởng. Giữ chuẩn hình cuối ở 09.4.

### D77 · Tiếp xúc môi trường cục bộ

Ngày 16/12/2026. [PB-06](evidence/06B/PB-06/README.md) đọc bước PA-01 sau va chạm. Bàn chân lệch 10,5 cm theo bên, lấy vật liệu tại điểm đặt chân. Đất đường mòn sát bến giữ ẩm cục bộ. In dấu chỉ trên đường đất ẩm, tránh luống nổi và gỗ. Ao vịt nông nhận bước và tiếp đất, hồ giữ giới hạn cũ và nguồn tiếp xúc từ phao. Dữ liệu mái theo công trình và quyền mở chuồng. Mẫu mưa, gió và độ ướt chỉ phục vụ hình và âm, không lưu. Dùng nguồn môi trường thật khi được giao 08. Xem [API](TECHNICAL.md).

### D78 · Giữ lệnh khi đổi cần và chuẩn bị tài nguyên cho lần dùng đầu

Ngày 16/12/2026, [kiểm tích hợp trên PB-06](evidence/integration-06/README.md). Phân loại giữ chuột theo lệnh chọn gần nhất còn chờ ở điểm câu. Interaction kiểm lại điều kiện theo thứ tự tick. Phao vẫn đi theo FSM, chỉ vẽ dây khi đã chuyển sang cán cần. Khai báo các bộ đệm cập nhật thường xuyên khi tay và hiệu ứng trở lại khung hình. Với KHR_parallel_shader_compile, chuẩn bị sớm chương trình viền, dự báo, nước và lô gieo, nạp map biển và bóng tiếp xúc đang bật. Không thêm pass, thay đổi chất lượng, tick, thời điểm giao dịch hay schema. Giữ D66 cho vuốt, tiếp tục kiểm PB04-02 và PB05B-03. D69 không mở 07.

### D79 · Mở có điều kiện Phase 07

Ngày 16/12/2026, chủ dự án cho phép mở [07](../phases/07-homestead.md) trên nền 06A và 06B PARTIAL tại `6d02ffd0d88409a8b34994c146477250e0912eda`. Thay điểm dừng sau PB-06 của D69/D78. Giữ nguyên issue, playtest, máy đích, stress, soak, ngưỡng và nghiệm thu còn thiếu. Bốn bước tuần tự 07A → 07B → 07C → 07D, chỉ giao 07A. Giữ điều kiện vào 08 sau gate 07. Sinh hoạt dùng thời gian active, không chi phí, không phạt hoặc tua giờ. Trạng thái tạm của nhà ở Fixtures, không sửa world v5. Dừng trước migration.

**Mở rộng ngày 17/12/2026.** Chủ dự án cho phép [07B](../phases/07-homestead.md) trên `0fd32dd` sau 07A `c147ce5`. Thay điểm dừng trước migration bằng dừng trước 07C. Giữ mốc toàn 07 `6d02ffd`, 06A/06B và 07A PARTIAL, mọi issue, playtest, thiết bị, stress, soak và ngưỡng nghiệm thu. Không mở 07C, 07D hay 08.

**Mở rộng 07C ngày 17/12/2026.** Chủ dự án cho phép triển khai [nấu ăn](../phases/07-homestead.md) trên 07B tại `df2da33`. Mốc toàn 07 vẫn là `6d02ffd`. Giữ 06A/06B/07A/07B PARTIAL cùng mọi issue, playtest, thiết bị, stress, soak và ngưỡng nghiệm thu. Dừng trước 07D.

**Mở rộng 07D ngày 17/12/2026.** Chủ dự án cho phép [07D](../phases/07-homestead.md) sau 07C tại `26f4988`. Giữ base toàn 07 `6d02ffd`, mọi issue, ngưỡng và nghiệm thu còn thiếu. Dừng sau 07D, chưa đóng 07 và chưa mở 08.

**Kiểm tích hợp 07 ngày 17/12/2026.** Chủ dự án giao nghiệm thu chung từ `6d02ffd` sau 07D `87a170a`. [Kết quả](evidence/integration-07/README.md) PARTIAL. D81–83 giữ nguyên. Giữ tầm chạm, va chạm và UI khi chưa cô lập lỗi cần sửa. Bổ sung kiểm đường đi và tính độc lập của Creative. Không miễn gate cũ, không mở 08.

### D80 · Thời điểm kiểm thử trên toàn dự án

Ngày 16/12/2026, áp dụng [A–E](TEST_STRATEGY.md) cho mọi nhiệm vụ theo yêu cầu chủ dự án. Giữ D71, D75, sàn kiểm thử, AC, ID và base tích lũy. Kiểm cục bộ trước nghiệm thu, ưu tiên phát hiện khựng lần đầu như [07A](evidence/07A/README.md). So delta bằng snapshot và chỉ tái dùng khi khóa khớp. Giữ hash E2E xuyên các lần build. Tách chụp và đo, giới hạn mềm hai vòng chỉnh lỗi hiệu năng nhẹ theo [Budget](PERFORMANCE_BUDGET.md). Theo dõi chi phí thực và mục tiêu 30–50% cho task sửa nhiều vòng, không dùng mục tiêu làm gate. Hạ tầng độc lập, giữ nguyên D79.

### D81 · Hợp đồng dữ liệu 07B

Ngày 17/12/2026, [world v6](TECHNICAL.md) giữ IndexedDB và settings v1, Web Locks, kiểm revision và một hàng ghi. [Di trú](evidence/07B/README.md) v1–5 trong bộ nhớ, giữ bản gốc khi xoay, không cấp lại đồ, không dựng lịch sử khi thiếu bằng chứng. Mỗi loài có consumed riêng, mặc định 0, kept là tổng từng giữ. Bốn ID món dùng chung với công thức. Sổ cây, món và vị trí đồ xác nhận thuộc homestead, tách trạng thái phiên. Các ID vật và slot là hợp đồng lưu, chưa xác lập vị trí hình học. Không thay luật bán hay mở thao tác 07C/07D.

### D82 · Giao dịch bếp 07C

Ngày 17/12/2026, theo D79 mở rộng và [D81](TECHNICAL.md), bếp dùng nguyên liệu trong túi. [Cấu hình](../src/farm/homestead.ts) quy định mỗi lượt làm một phần, thời lượng và giá bán thử nghiệm theo [LIFE_ECONOMY](LIFE_ECONOMY.md). Chỉ bán ở quầy. Thưởng thức một phần tại bếp là tùy chọn. Người chơi có thể mở lại bếp để ăn sau.

Panel chọn món dừng mô phỏng. [Phiên](../src/farm/session.ts) chỉ đếm giây active, không lưu tiến độ. [Kiểm tra chung](../src/farm/cooking.ts) chạy khi xem, khi bắt đầu và sau kiểm hủy ở tick hạn. Trừ nguyên liệu, cộng thành phẩm, tăng consumed theo loài và thêm ID mới cùng một snapshot. Giao dịch dùng lại hàng ghi, khóa gửi chồng và chỉ báo thành công sau xác nhận. Không hoàn tác bằng việc ngắt phần trình diễn sau khi gửi. Giữ nguyên world v6, ID, cấu trúc sổ và quy tắc kỷ lục. [Kiểm chứng](evidence/07C/README.md).

### D83 · Trang trí và sổ 07D

Ngày 17/12/2026. Giữ D81. Cả 12 món có sẵn một bản mỗi ID, không giao dịch. Chọn kích thước để bàn để mọi cách ghép ID, slot và góc mà world v6 chấp nhận đều đặt vừa. Hai kệ cố định sát tường dùng chung vùng va chạm với lối đi. [Decor](../src/world/decor.ts) giữ vật nhấc tạm, không xóa vị trí gốc khi mới nâng. Xác nhận hoặc cất qua hàng ghi của [FarmSession](../src/farm/session.ts). Khay hoa PB-03 vẫn chỉ tồn tại trong phiên.

Creative thử trên bản sao danh sách đặt đồ trong bộ nhớ. Khóa thao tác farm và dừng tiến trình khi thử, không có lệnh áp dụng nháp vào world. [Nhật ký](LIFE_ECONOMY.md) chỉ đọc dữ liệu đã ghi, giữ dấu báo trang mới trong phiên. Không thêm trường lưu, phụ thuộc, nguồn sáng hay đồng hồ. [Kiểm chứng 07D](evidence/07D/README.md).

### D84 · Mở có điều kiện 08 và tách thời gian mô phỏng

17/12/2026. Chủ dự án cho mở [08](../phases/08-environment.md) tại `a67ba2e42970392ec6c3fe1c2580305a29eb7d3b` sau [review 07](evidence/integration-07/README.md). Thay điểm dừng của D79, chỉ giao 08A. Thứ tự 08A → 08B → 08C → 08D, kiểm tích hợp toàn 08 từ cùng base trước 09. Giữ PARTIAL của 06A, 06B, 07, 07A–D, toàn bộ issue, ngưỡng, thiết bị, stress, soak và playtest.

Chủ dự án xác nhận tiếp tục tính giây active khi mất mạng. Không bù thời gian ở nền hoặc đóng trang. Dùng giờ mock độc lập, không lấy chênh lệch giờ máy hoặc giờ trời để tính tiến trình. [Snapshot v1](TIME_WEATHER.md) trong bộ nhớ dùng chung cho cây, đàn và câu. Giờ, seed và pha sáng là mốc thử của 08A. Giữ world v6, không đổi luật hoặc thêm dependency. [Kiểm chứng](evidence/08A/README.md). Dừng trước 08B.

#### Mở rộng D84 đến 08B · 17/12/2026

Chủ dự án cho phép riêng [08B](evidence/08B/README.md) trên 08A `5a337cf`. Giữ base tích lũy `a67ba2e`, toàn bộ issue, trạng thái PARTIAL và nghĩa vụ nghiệm thu trước. Dừng trước 08C. Không cam kết phát hành hoặc chi phí.

Dùng [Open-Meteo](https://open-meteo.com/en/terms) miễn phí trong phạm vi thử nghiệm phi thương mại. [Giấy phép dữ liệu](https://open-meteo.com/en/licence) và giới hạn dịch vụ áp dụng riêng. Không thêm máy chủ, khóa hoặc thư viện. Chỉ lưu một mẫu Đà Lạt đã lọc, tách khỏi world và settings. Local cần thao tác có giải thích trước mỗi lần chọn, dùng vùng làm tròn 0,1° trong bộ nhớ, bỏ khi rời. Creative chỉnh môi trường độc lập với bản nháp 07D. Xem [quy tắc](TIME_WEATHER.md).

#### Mở rộng D84 đến 08C · 17/12/2026

Chủ dự án cho phép riêng [08C](evidence/08C/README.md) trên 08B `c90b486`. Base tích hợp 08 vẫn là `a67ba2e`. Giữ toàn bộ issue, ngưỡng, trạng thái PARTIAL, thiết bị, stress, soak và playtest đã yêu cầu. Dừng trước 08D.

[Hình và đèn](TIME_WEATHER.md) dùng snapshot v1 của tick, nội suy theo giây active. Thời tiết ảnh hưởng mô phỏng theo luật 08A ngay khi nhận mẫu. Dùng lại proxy mái 06B, kênh đèn 07 và hai lượt vẽ cảnh, giới hạn cập nhật bóng và phản chiếu. Đèn trần dùng chung công tắc hiên, mỗi đèn ngoài trời giữ lựa chọn tay trong phiên. Không thêm cờ save, dịch vụ, thư viện hay chi phí.

#### Mở rộng D84 đến 08D · 17/12/2026

Chủ dự án cho phép riêng [08D](evidence/08D/README.md) trên 08C `b532ea1`. Giữ base tích hợp 08 `a67ba2e`, mọi PARTIAL, issue, ngưỡng, thiết bị, stress, soak và playtest trước. Dừng trước nghiệm thu tích hợp 08.

Tái sử dụng FarmAudio, vị trí vật lý, trạng thái cửa/lò và lớp nội suy môi trường. Âm không gian stereo theo hướng, khoảng cách và che phủ. Lưu tùy chọn mixer trong settings v1, giữ world v6. Chưa có nhạc nên chỉ hiển thị Tổng, Môi trường và Hiệu ứng. Không thêm dịch vụ hoặc chi phí. [Kỹ thuật](TECHNICAL.md) · [Nguồn](ASSET_MANIFEST.md).

#### Mở rộng D84 đến nghiệm thu tích hợp 08 · 17/12/2026

Chủ dự án cho phép [review và nghiệm thu 08A–D](evidence/integration-08/README.md) trên `3c381a5` từ base tích lũy `a67ba2e`, gồm xử lý lỗi xác nhận được trong 08. Thay điểm dừng sau 08D. Giữ D71/D75/D80, mọi PARTIAL, ngưỡng, issue, playtest, thiết bị, stress và soak. 08 vẫn PARTIAL. Quyền này kết thúc trước 09, không bao gồm commit, push hoặc deploy.

### D85 · Development Acceptance và Release Acceptance · 17/12/2026

Chủ dự án áp dụng [hai cấp quyết định](QUALITY_ASSURANCE.md) cho toàn dự án, kể cả các bước tương lai. Development Acceptance xác định có thể tiếp tục phần độc lập nào, điều kiện và điểm dừng. Release Acceptance đòi bằng chứng cho bản ứng viên trên từng nền tảng cam kết. Giữ nguyên mã AC, lịch sử, trạng thái và ngưỡng. Không dùng DONE WITH LIMITATIONS để đóng phase. Chỉ hoãn xác minh phụ thuộc thiết bị chưa tiếp cận được đến 11 hoặc trước phát hành. Ghi UNVERIFIED cho từng máy thiếu. Không hoãn lỗi đã xác nhận dưới nhãn thiếu thiết bị.

Ưu tiên Iris Xe thực, Chromium và giả lập theo tác động. WebKit khi khả dụng và tương thích, throttling để chẩn đoán. Không cần mua máy hoặc dịch vụ. Giữ [D71/D75/D80](TEST_STRATEGY.md), nhất quán worker từ plan đến chạy, ưu tiên một worker khi phù hợp. Không nhân ma trận và không tự tăng lên Full Test vì hết phase. Quyết định này quy định cách xét, không tự cấp quyền triển khai.

### D86 · Semi-realistic Cozy Đà Lạt và nền đồ họa · 17/12/2026

Giữ Three.js, R3F, local-first, không backend. Thử mẫu rồi dùng chọn lọc procedural, GLB/glTF, PBR và Blender Python Automation tùy nhu cầu. Ưu tiên miễn phí, xác minh quyền theo [manifest](ASSET_MANIFEST.md). Giữ [ngân sách](PERFORMANCE_BUDGET.md), dùng Iris Xe làm mốc phát triển Medium, thử khoảng 5 MB đến lúc điều khiển được. Mọi mức giữ gameplay, thao tác và độ rõ.

Thêm [09.0A](../phases/09.0A-graphics.md) sau 09.0 và trước 09.1 cho VA-00A. Thêm [09.3A](../phases/09.3A-hands.md) sau 09.3 và trước 09.4 cho VA-03A. Đánh giá từ 09.0, ghi lựa chọn triển khai riêng hoặc phân bổ cục bộ và kiểm đủ tại 09.9. Giữ mọi mã cũ. 11 vẫn chịu trách nhiệm đo và tối ưu trên nội dung đầy đủ, Auto hoàn chỉnh ở 11.4.

### D87 · Chỉ mở có điều kiện 09.0 · 17/12/2026

Sau khi hoàn tất cập nhật tài liệu và kiểm T0/P0 trên base `f640a24`, chủ dự án cho phép phiên kế tiếp triển khai riêng [09.0](../phases/09.0-audit.md) theo D85 khi [08](evidence/integration-08/README.md) còn PARTIAL. Đây là ngoại lệ cho dependency 08 của bước này, thay điểm dừng triển khai của D84. Giữ base `a67ba2e` cho tích hợp 08, ghi mốc riêng trước 09.0 cho toàn 09. Giữ 06A, 06B, 07, 08 và các gate liên quan PARTIAL, mọi issue kể cả E08-01/02, ngưỡng, playtest, thiết bị thật, stress và soak.

Chỉ kiểm kê, lập chuẩn, đối chứng và xin duyệt VA-00. Dừng sau báo cáo, xét lại khi VA-00 hoàn tất. Thiếu duyệt để UNVERIFIED. Chưa cho phép 09.0A, các bước sau, commit, push hay deploy. Không thay kết quả Release Acceptance.

#### Biên bản thực hiện D87 · 17/12/2026 · Chờ chủ dự án

Chốt base toàn 09 `aca5bf1`, [fixture, tick và bộ ảnh VA-00](evidence/09.0/README.md) làm mốc kỹ thuật đề nghị duyệt. [Kiểm kê](evidence/09.0/ASSETS.md) đề nghị thử thay mesh tay chung, giữ điểm nắm và chuyển động. Chọn đường 09.3A sau 09.3 theo D86, chưa quyết định chi phí. Development Acceptance chỉ tới kiểm toán 09.0 PARTIAL. Chưa có quyết định mở bước mới. Release Acceptance không đổi.

### D88 · Duyệt VA-00 và giao riêng 09.0A · 17/12/2026

Chủ dự án duyệt [V1–V6](evidence/09.0/review.html) và [ba hướng A, B, C](evidence/09.0/ASSETS.md) tại `b5c195a`. Đồng ý hướng thử mesh tay chung, giữ solver và anchor. Chốt phạm vi 09.3A sau 09.3 trước 09.4 khi được giao. VA-00 PASS trong phạm vi kiểm toán có [sai số, 24 cặp hash, fixture và kiểm tra tải](evidence/09.0/README.md), kiểm kê nguồn và [chi phí](evidence/09.0/PERF.md). Bảo toàn hồ sơ lúc chưa duyệt. Không duyệt art cuối hoặc đóng VA00-01/02.

**Development Acceptance** · Theo D85, chủ dự án mở riêng [09.0A](../phases/09.0A-graphics.md) trên 08 PARTIAL. Base bước `b5c195a`, toàn 09 `aca5bf1`, phiên `va00a-xe1217`. Điều tra VA00-01 trước tăng tải V2. Giữ P01–12, F01–14, A01–14, C01–14, H01–16, W01–13 theo tác động hình và input, SAVE, FISH và farm clock. Rủi ro mất cue, reset, culling sai, khựng và tăng draw. Chặn phần phụ thuộc khi có lỗi nghiêm trọng. Dừng xét lại sau VA-00A, không mở 09.1, không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. Giữ 06A–08 PARTIAL, PA02-01 FAIL, E08-01/02, mọi issue, ngưỡng và gate cũ. Android/iOS thật UNVERIFIED tới 11 hoặc trước release, vẫn cần duyệt hình, playtest, stress và soak.

**Kết quả D88** · [VA-00A PARTIAL](evidence/09.0A/README.md). Mức khóa lúc mở theo URL để giữ một renderer và không thay trạng thái chơi giữa thao tác. Medium làm mốc, Low khi bộ nhớ báo ≤4 GiB hoặc chọn rõ. Tách nguồn ngẫu nhiên câu sau khi tái hiện lệch kết quả giữa các mức. Layer gương xa chỉ cho Low, giữ đủ đàn và cảnh chính. Chưa duyệt Auto hay UI. Hồi quy chức năng qua nhưng P2 hiên còn khựng lặp lúc lia, tải và High chưa đạt kết luận nghiệm thu. Dừng ở 09.0A. Chờ quyết định tiếp theo của chủ dự án.

### D89 · Một lượt ổn định 09.0A · 17/12/2026

**Development Acceptance** · Chủ dự án cho phép một lượt bổ sung trong [09.0A](../phases/09.0A-graphics.md) từ `bff7a97`, phiên `stab09a-1217`. Ưu tiên VA00A-03, VA00A-02, E08-01, rồi VA00A-01. Đối chiếu cả tải lẫn lần thao tác đầu, không dời khựng sang khởi động hoặc hạ chất lượng. Giữ phạm vi tương tác D88, đặc biệt lia camera, chọn dụng cụ, đàn, bến mưa, đèn và gương. Bảo toàn gameplay, input, save, FISH, farm clock và ngưỡng. Dừng trước 09.1 để chủ dự án xét VA-00A. Không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. Giữ D85–D88, issue cũ và các phần thiếu máy thật ở UNVERIFIED. Chuyển profiling sâu và phần phụ thuộc thiết bị sang 11 hoặc trước phát hành.

**Kết quả D89** · [VA-00A PARTIAL](evidence/09.0A-stabilization/README.md). T2 Extended qua, ba mẫu P2 hiên không còn khung >50 ms. Bến mưa, lần chọn cần đầu và giới hạn thiết bị vẫn cần kiểm. Có thể trình chủ dự án xét mẫu 09.1 độc lập, giữ trần và kiểm VA00-01 trước tăng tải. Chưa cấp quyền mới. Release Acceptance chưa đạt.

### D90 · 09.1A Terrain Visual Prototype · 17/12/2026

**Development Acceptance** · Chủ dự án duyệt ngoại lệ D85 cho riêng mẫu hiên–bến, chuyển sân–vườn và bờ liền kề của [09.1](../phases/09.1-terrain.md). Main sạch tại `82705f6`, toàn 09 giữ `aca5bf1`. Phiên `terrain091a-xe`, sub-phase scene, VA-01 một phần, WORLD-01–04, P01–09, F01/F06/F13, C01–07, W02–04/W06–08, SAVE, FISH và farm clock. Đối chiếu D89, VA00-01, tải, thao tác đầu và lặp, draw, khựng, cue khi mưa và tiếp xúc. Giữ hình học đi lại, camera, gameplay, collision và save. Dừng ở mẫu chờ duyệt hình, chưa nhân rộng, đóng 09.1 hay mở 09.2. Không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. Giữ VA-00A và 06A–08 PARTIAL, mọi issue, ngưỡng, FAIL và UNVERIFIED. Thiết bị thật còn thiếu giữ tới 11 hoặc trước phát hành.

**Kết quả D90** · [09.1A PARTIAL](evidence/09.1A/README.md). Thử một vật liệu chung, ba sampler, gộp đá vào nền. Hồi quy qua, còn khựng đi mưa và chi phí tải. Chủ dự án chưa duyệt mỹ thuật. Giữ điểm dừng trên.

### D91 · Bằng chứng hình ảnh theo tác động · 17/12/2026

Chủ dự án áp dụng từ 09.1A cho mọi phase sau. Theo [quy tắc chọn ảnh](VISUAL_QUALITY.md), chọn 2–3 góc đại diện, thường 4–8 ảnh. Dùng lại baseline tương đương, trang review phù hợp và WebP. Giữ PNG khi cần pixel chính xác. Không nhân ma trận hoặc commit ảnh trung gian, bản trùng và video thừa. Giữ ngoài production, cập nhật bảng hiệu năng và hồ sơ. Không giảm AC bắt buộc, sửa lịch sử hoặc cấp quyền mới. [AGENTS](../AGENTS.md), [QA](QUALITY_ASSURANCE.md) và [A–E](TEST_STRATEGY.md) áp dụng ngay.

### D92 · Duyệt mỹ thuật mẫu 09.1A · 17/12/2026

Chủ dự án chấp nhận [hình ảnh mẫu địa hình 09.1A](evidence/09.1A/review.html) trên Lake-Celrr1oB từ base `82705f6`. Dùng mẫu hiên–bến, chuyển sân–vườn và mép hồ này làm mốc mỹ thuật cho lần triển khai được giao tiếp theo.

**Development Acceptance** · Đã duyệt hình trong phạm vi D90. Dừng ở mẫu, chờ giao riêng trước khi nhân rộng. Giữ 09.1 mở ở mức PARTIAL, chưa mở 09.2.

**Release Acceptance** · Chưa đạt. Giữ VA-00A, VA-01 PARTIAL, toàn bộ issue, ngưỡng, FAIL và UNVERIFIED. Dùng lại [bằng chứng đã duyệt](evidence/09.1A/README.md) theo D91, không gia hạn kết quả kiểm thử.

### D93 · 09.1B Terrain & Landscape Expansion · 17/12/2026

**Development Acceptance** · Theo D85, chủ dự án giao phần còn lại của [09.1](../phases/09.1-terrain.md) theo mẫu đã duyệt D92. Main sạch tại `9cc1107`, base tích lũy 09.1 là `82705f6`, toàn 09 giữ `aca5bf1`. Phiên `terrain091b-xe`, phase scene,movement. Chỉ mở rộng vật liệu và đá nền, không đổi cây, công trình, gameplay, cao độ, collision, camera hay save. VA-01, WORLD-01–04, P01–09, F01/F06/F13, A01–04, C01–07, W02–04/W06–08, SAVE, FISH và farm clock theo tác động. Kiểm VA00-01, VA00A-01–03, VA01A-01, E08-01, p95 quanh hồ, tải và thao tác đầu. Giữ D91. Dừng trước 09.2 chờ duyệt, không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. Giữ VA-00A, 06A–08 PARTIAL, toàn bộ issue, ngưỡng, FAIL và UNVERIFIED. Không suy kết quả máy thật từ Iris Xe hoặc giả lập.

**Kết quả D93 · 18/12/2026** · [09.1B](evidence/09.1B/README.md) đã phủ toàn bản đồ, VA-01 PARTIAL. Hồi quy tích lũy T2 Extended qua sau kiểm lại G05 chuột. P2 còn khựng ở bến, p99 mưa tăng. Giữ VA01A-01, thêm VA01B-01/02. Chờ chủ dự án [duyệt hình](evidence/09.1B/review.html). Chưa đóng 09.1, mở 09.2 hay cấp Release Acceptance.

### D94 · Duyệt mỹ thuật 09.1B và mở mẫu 09.2A · 18/12/2026

**Development Acceptance** · Chủ dự án duyệt hình [09.1B](evidence/09.1B/review.html) và cho phép có điều kiện [09.2](../phases/09.2-vegetation.md) theo D85. Main sạch tại `5697073`, base 09.2, giữ base toàn 09 `aca5bf1`. Phiên `pine092a-xe`, sub-phase landscape. Chỉ thay hình một thông gần và một cụm xa. Kiểm VA-02 một phần, W01/W05, WORLD-01–04, P01/P03/P08, V1/V3, SAVE, FISH và farm clock theo tác động. Rủi ro che đường, trôi gốc, tăng chi phí alpha, tải đầu và gương. P2 hiên trên Iris Xe, Low kiểm hình. Dừng chờ chủ dự án xét lại trước nhân rộng hoặc B–D. Không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. Giữ VA-01, VA-00A, 06A–08 PARTIAL, mọi issue hiệu năng, ngưỡng, FAIL và UNVERIFIED.

### D95 · Tự đánh giá và nhân rộng thông trong 09.2A · 18/12/2026

**Development Acceptance** · Chủ dự án đã thay điểm dừng D94 trong phiên. Cho phép tự đánh giá mẫu ở nhiều góc, cải thiện, nhân rộng toàn hệ thống thông và xử lý lỗi trong 09.2A. Giữ base `5697073`, session `pine092a-xe`, D85 và D91. Kiểm lại chi phí shader, LOD thông, culling, alpha, gương và các vấn đề 09.0A/09.1B. Không đổi gameplay, collision hay hành lang. Dừng sau bàn giao A, không mở B–D, không commit, push, deploy, cài hệ thống hoặc mua tài nguyên.

**Release Acceptance** · Chủ dự án giữ quyền duyệt mỹ thuật cuối. Không nâng VA-01 hoặc các gate cũ, không đóng issue theo kết quả mẫu.

**Kết quả D95** · [Lake-D34zazfM](evidence/09.2A/README.md) dùng atlas tự sinh và ba nhóm thông xa cố định, mặt nạ loại cây trùng và ba nhóm gần cập nhật riêng. Loại phương án cập nhật hai buffer và bảng texture do khựng tái hiện. Giữ VA02A-01 mở, chưa có quyết định duyệt mỹ thuật cuối hoặc mở B.

### D96 · Duyệt hình thông và mở có điều kiện 09.2B · 18/12/2026

Chủ dự án duyệt mỹ thuật [09.2A](evidence/09.2A/README.md). Khi chơi production, chủ dự án thấy ổn định, chưa cảm nhận giật khựng đáng kể. Đã đối chiếu SHA-256 đủ năm tệp dist tại máy ở main sạch `bc55507f3366e2ba7cc319d628cdd637ed9fe8d2` với [Lake-D34zazfM](evidence/09.2A/images.json). Chưa có hash hoặc thông tin máy của chính lượt chơi. Giữ [VA02A-01](KNOWN_ISSUES.md), toàn bộ benchmark và ngưỡng. Hoãn tối ưu sâu rừng thông tới 11.0/11.2, không mở phiên ổn định rừng riêng.

**Development Acceptance** · Chủ dự án cho phép riêng [09.2B](../phases/09.2-vegetation.md) theo D85. Base bước `bc55507`, toàn 09.2 `5697073`, toàn 09 `aca5bf1`. Session `grass092b-xe`, sub-phase landscape. VA-02 một phần, W01/W05, WORLD-01–04, P01/P03/P08, V1/V3, SAVE, FISH và farm clock. Thử đoạn hiên–bến có mép đường, đá và gốc thông. Tự đánh giá hình và chi phí gia tăng, nhân rộng nếu đạt, tạm dừng riêng phần mở rộng có lỗi nghiêm trọng hoặc vượt trần chưa xử lý. Rủi ro che đích, trượt gốc, bật LOD, chi phí shader, buffer và gương. D91, P2 hiên Iris Xe, kiểm hẹp bờ và hai mật độ. Không sửa cây trồng, hoa trang trí, thông, gameplay, va chạm hay save. Dừng trước C để duyệt cuối, không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. VA-02 cần A–D, giữ VA-01, VA-00A và 06A–08 PARTIAL, PA02-01 FAIL, toàn bộ issue và phần thiếu máy thật, stress, soak ở UNVERIFIED.

**Kết quả D96** · [Mẫu và bản toàn cảnh](evidence/09.2B/README.md) đã kiểm trên Iris Xe. P2 hiên, FPS trung bình 37,44 → 41,22, p95 33,4 → 33,4 ms, 1 → 1 khung >100 ms. Giữ VA-02 PARTIAL, VA02B-01/02 mở. Chờ duyệt cuối B.

### D97 · Duyệt mỹ thuật thảm cỏ và giao riêng 09.2C · 18/12/2026

Chủ dự án duyệt mỹ thuật [09.2B](evidence/09.2B/review.html). Trên main sạch `4abbf7a` đối chiếu khớp SHA-256 cả năm tệp production của B, gồm Lake-Db9bK9RB. Giữ VA02A-01, VA02B-01/02 và toàn bộ issue cũ. Chuyển tối ưu sâu sang [11.0 và 11.2](../phases/11-qa.md), giữ nguyên số đo và ngưỡng.

**Development Acceptance** · Ngoại lệ D85 cho [09.2C](../phases/09.2-vegetation.md) khi VA-01 còn PARTIAL. Session `bloom092c-xe`, sub-phase landscape từ `4abbf7a`, toàn 09.2 từ `5697073`, toàn 09 từ `aca5bf1`. Tự thử bụi bên phải lối ra bến, xét hình cận, ba mức gió và chi phí rồi nhân rộng trong C. Kiểm phần liên quan VA-02, V1/V3, W01/W05, WORLD-01–04, P01/P03/P08, thao tác với hoa, SAVE, FISH và farm clock. Rủi ro che biển, trôi gốc, bật LOD, tăng tải vertex và bóng. P2 hiên, kiểm hẹp hai mật độ và D91. Giữ gameplay, cây trồng, va chạm và save. Dừng chờ duyệt cuối C, chưa mở D, không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. VA-02 cần A–D, giữ VA-01, VA-00A và 06A–08 PARTIAL, PA02-01 FAIL. Giữ phần thiếu thiết bị thật, stress, soak và playtest ở UNVERIFIED.

**Kết quả D97** · [09.2C](evidence/09.2C/README.md) trên Lake-C8ZEDpro. T2 Extended qua 46 strategy, 265 unit và 94 Chromium. P2 hiên Medium, FPS trung bình 37,51 → 42,61, p95 33,4 → 33,4 ms, p99 50 → 33,4 ms, 8 → 3 khung >100 ms. Khựng lần đầu khi lia có ở cả hai bản. Giữ VA02C-01 mở. VA-02 PARTIAL. Chờ chủ dự án duyệt cuối C.

### D98 · Duyệt mỹ thuật 09.2C và giao phần còn lại của 09.2 · 18/12/2026

Chủ dự án duyệt mỹ thuật [09.2C](evidence/09.2C/review.html). Main sạch tại `5baa157` khớp năm SHA-256 production của Lake-C8ZEDpro. Giữ VA02A-01, VA02B-01/02, VA02C-01 và kế hoạch tối ưu sâu ở 11.0/11.2. Quyết định này thay điểm dừng của D97.

**Development Acceptance** · Ngoại lệ D85 chỉ cho [09.2D và đánh giá tích lũy VA-02](../phases/09.2-vegetation.md). Chủ dự án cho phép tự đánh giá, chỉnh gió, tiếp xúc 3D, phân bố và LOD trong phiên. Giữ mỹ thuật A–C, gameplay, va chạm, cây trồng, save và ngưỡng. Rủi ro uốn sai độ cao, trượt gốc, che đích, bật chi tiết, khựng khi đổi vùng. Kiểm VA-02, W01/W05, ENV-06, V1/V3, WORLD-01–04, P01/P03/P08/P11, H12–16, SAVE, FISH và farm clock theo tác động. Session `wind092d-xe`, phase landscape từ `5697073`, toàn 09 từ `aca5bf1`. D91 ưu tiên clip. Dừng trước 09.3 để chủ dự án xét lại. Không commit, push hoặc deploy.

**Release Acceptance** · Chưa đạt. Giữ VA-01, VA-00A và 06A–08 PARTIAL, PA02-01 FAIL. Không suy PASS cho máy thật, playtest, stress hoặc soak.

**Kết quả D98** · [VA-02 A–D](evidence/09.2D/README.md) PARTIAL. P2 hiên Medium trên Iris Xe, trước A → D, FPS trung bình 59,94 → 43,25, p95 16,8 → 33,4 ms, draw đỉnh 79 → 91. C đo lại → D, 41,71 → 43,25 FPS, p95 cùng 33,4 ms, 4 → 1 khung trên 100 ms. Giữ các issue cũ, bổ sung VA02D-01/02. Đã bàn giao [clip và ảnh](evidence/09.2D/review.html). Chưa có phê duyệt đi tiếp 09.3.

### D99 · Duyệt mỹ thuật 09.2D và tổng thể thực vật A–D · 18/12/2026

Chủ dự án duyệt [hình ảnh 09.2D và tổng thể 09.2A–D](evidence/09.2D/review.html) tại `5e0b89b`. Quyết định này đáp ứng phần duyệt mỹ thuật của D98. Chỉ giao [kiểm và xử lý VA02D-01](evidence/09.2D-PA01/README.md) cùng rà VA-02, không cấp quyền 09.3.

**Development Acceptance** · Dừng sau 09.2. VA-02 PARTIAL. Theo [D85](QUALITY_ASSURANCE.md), phương án cần duyệt riêng là thử một cụm cửa kho hiện có, giới hạn ở gỗ, nẹp, bản lề và vết mòn. Giữ ID, proxy, collision, socket tay, snap, lối đi và thời gian. Kiểm H01–H06, hai phía cửa, mưa/đêm, V3/V5/V6 và chi phí vật liệu, dừng xét mẫu trước khi nhân rộng. Chưa giao phần nhà kính, thay bóng, bố trí, thực vật hoặc tay dùng chung.

**Release Acceptance** · Chưa đạt. Giữ ngưỡng VA-02, các FAIL lịch sử, PA02-01 FAIL, VA-01, VA-00A và 06A–08 PARTIAL. Giữ mọi [issue hiệu năng](KNOWN_ISSUES.md), phân tích sâu tại 11.0/11.2 và Auto ở 11.4. Android và iOS thật, GPU High đích, WebKit, thao tác vật lý, playtest độc lập, stress và soak còn UNVERIFIED.

### D100 · Xác nhận VA02D-01 và giao mẫu cửa kho · 18/12/2026

Chủ dự án xác nhận [VA02D-01](evidence/09.2D-PA01/README.md) đạt yêu cầu tại `726f8d1` trong phạm vi kiểm hiện có. Giữ FAIL lịch sử, mọi issue hiệu năng và phần chưa xác minh trên thiết bị thật.

**Development Acceptance** · Ngoại lệ D85 theo đề xuất D99, chỉ giao hai cánh và phần liên kết trực tiếp của cửa kho [09.3](../phases/09.3-architecture.md). Main sạch tại `726f8d1`, session `kho093-xe`, sub-phase scene. Kiểm VA-03 cục bộ, H01–H06, V3/V5/V6, SAVE, FISH và farm clock. Rủi ro cấn khuôn khi quay, sai điểm chạm, lặp gỗ và tăng chi phí cận cảnh. Giữ nguyên gameplay, proxy, snap, socket, rig và collision. Dừng chờ duyệt mỹ thuật. Chưa giao nhân rộng, 09.3A hay 09.4.

**Release Acceptance** · VA-02 PARTIAL, chưa đóng VA-03 hoặc gate trước. Giữ máy thật, playtest độc lập, stress và soak UNVERIFIED.

**Kết quả D100** · [Mẫu và clip](evidence/09.3-store/review.html) trên Lake-DuVTciRl. [VA-03 PARTIAL](evidence/09.3-store/README.md), chờ duyệt hình, giữ VA03-01/02. Chưa có quyết định cho phần còn lại.

### D101 · Duyệt mỹ thuật mẫu cửa kho · 18/12/2026

Chủ dự án duyệt [mẫu cửa kho 09.3](evidence/09.3-store/review.html) trên build Lake-DuVTciRl, cây làm việc từ `726f8d1`. [Mã băm nguồn, build và ảnh](evidence/09.3-store/images.json) xác định phiên bản được duyệt.

**Development Acceptance** · Đạt phần duyệt mỹ thuật của D100. Giữ mẫu làm tham chiếu cho công trình gỗ. Dừng tại mẫu, chưa giao phần còn lại của 09.3, 09.3A hoặc 09.4.

**Release Acceptance** · [VA-03 PARTIAL](evidence/09.3-store/README.md). Giữ VA03-01/02, các FAIL lịch sử, mọi issue hiệu năng và phần UNVERIFIED trên thiết bị thật. Không thay đổi gate hoặc ngưỡng.

### D102 · 18/12/2026 · Nhân rộng mẫu D101 trong 09.3

Chủ dự án giao nhân rộng sau khi duyệt mẫu cửa kho. Phiên `arch093-xe` trên main, HEAD và base `726f8d1`, kế thừa diff D100–101 chưa commit (fixtures, storeDoor, storePine, hồ sơ và bằng chứng mẫu). So hình với Lake-DuVTciRl, P2 với HEAD sạch trên tuyến cabin, một worker. Phạm vi scene, decor. Rủi ro chính là khe mái, khớp tay, mặt đỡ, alpha và chi phí lặp vật liệu.

**Development Acceptance** · Cho phép phần độc lập của VA-03 theo D85, nhà, hiên, kho, chuồng, kính, bến, nội thất và dụng cụ. Giữ H01–H06, proxy, snap, rig, logic và save. Dừng để duyệt mỹ thuật. Chưa giao 09.3A hay 09.4, chưa commit, push hoặc deploy.

**Release Acceptance** · Không đổi ngưỡng, các gate PARTIAL, FAIL, issue hiệu năng và UNVERIFIED trên máy thật vẫn giữ nguyên.

**Kết quả và nhánh tay** · [Lake-2oFcpU3W](evidence/09.3/review.html), [VA-03 PARTIAL](evidence/09.3/README.md). Chọn tách 09.3A. Qua so sánh VA-00, D101 và H01, giới hạn tay bám hình chiếu, dáng ngón và chuyển nhả xuất hiện trên nhiều loại vật. Chỉnh riêng núm cửa không đủ. VA-03A chỉ đối chiếu cục bộ H01–03, chưa kiểm đủ sáu slot và phối hợp hai tay. Phải giao riêng, đạt VA-03A rồi mới xét quyền cho 09.4. Dừng chờ duyệt công trình.

## D103 · 19–20/12/2026 · 09.3A riêng sau D102

**Quyền và phạm vi** · Chủ dự án phê duyệt mỹ thuật 09.3 tại `79e6c81`, giữ issue và phần nghiệm thu còn thiếu. Ngoại lệ Development Acceptance theo D85 cho phép tự chọn kỹ thuật, tự duyệt mẫu trung gian và triển khai liên tục 09.3A.1–5. Sau bàn giao, chủ dự án cho phép commit và push 09.3A. Không mở 09.4, không deploy.

**Lựa chọn** · Giới hạn tay và ngón lặp trên nhiều vật. Dùng lưới procedural, tư thế FK và IK hai đoạn của Three.js để giữ socket, cách tính tác động, dữ liệu và dụng cụ hiện có. Blender không có trong các vị trí đã kiểm. Không cần nhập bộ xương hoặc chương trình tạo hình khác. Không kéo dài tay áo khi đích ở xa. Chấp nhận cử chỉ hỗ trợ có khoảng cách ở ngoài tầm vật lý. Giữ toàn bộ phạm vi tương tác.

**Release Acceptance** · [VA-03A PARTIAL](evidence/09.3A/README.md). Giữ PA02-01 FAIL, VA-03 PARTIAL và các gate cũ. [Ảnh và clip](evidence/09.3A/review.html) chờ chủ dự án duyệt. Việc duyệt hình và nghiệm thu phát hành tách riêng.

## D104 · 20/12/2026 · Tinh chỉnh riêng 09.3A trên 1d50c88

**Development Acceptance** · Thay cử chỉ dừng xa ở D103 bằng tiếp xúc theo hình chiếu khi vượt tầm, giữ tầm thao tác và chiều dài hai đoạn tay. Chủ dự án yêu cầu dừng kiểm thử, sau đó giao agent commit và push phần 09.3A. Không deploy.

**Release Acceptance** · [VA-03A PARTIAL](evidence/09.3A/polish/README.md). D bị ngắt theo yêu cầu. Chờ duyệt mỹ thuật và kết quả còn thiếu. Không mở 09.3B, 09.4 hoặc thay phạm vi 11.

## D105 · 20/12/2026 · Phê duyệt mỹ thuật 09.3A

**Art Approval: APPROVED** · Chủ dự án chính thức duyệt C1–C6 tại `d9474ca`, đã tích hợp vào `main` tại `dfc7562`. Giữ [hình và chuyển động đã duyệt](evidence/09.3A/review.html) làm chuẩn cho các phase sau theo [manifest](ASSET_MANIFEST.md). Quyết định này hoàn tất phần chờ duyệt hình ở D104.

**Development Acceptance** · Giữ phạm vi đã giao ở 09.3A. Theo D85, có thể đề xuất ngoại lệ cho mẫu nước độc lập của [09.4](../phases/09.4-water.md) khi đã kiểm các luồng liên quan và loại trừ lỗi chặn theo [kế hoạch hồi quy](PROGRESS.md#d105). Chủ dự án cần quyết định riêng về phạm vi, rủi ro và điểm dừng khi VA-03 và VA-03A còn PARTIAL. Chưa mở 09.4. Không mở 09.3B.

**Release Acceptance** · Chưa đạt. VA-03A PARTIAL, giữ yêu cầu kiểm đủ tại 09.9. Giữ nguyên [issue](KNOWN_ISSUES.md), mọi FAIL, UNVERIFIED, gate trước và ngưỡng. D105 không thay thế lượt D bị ngắt hoặc bằng chứng trên máy thật.

## D106 · 20/12/2026 · Mở có điều kiện 09.4 theo D85

**Chủ dự án** giao toàn bộ [Water & Fishing Visuals](../phases/09.4-water.md) trên `845d25f`, sau D105 duyệt hình `d9474ca` đã nhập vào `dfc7562`. Đây là ngoại lệ riêng khi VA-03 và VA-03A còn PARTIAL. Cho phép tự xét mẫu V4 và ghép A–H trong một phiên. A–H là nhóm công việc nội bộ. Bảo toàn rig, socket, input, arc, thời gian, RNG, kho và save. Dừng ở báo cáo và PR vào main, không merge, deploy hay mở 09.3B/09.5.

**Development Acceptance** · Nhóm phát triển kiểm phần giao với PB-05B và D105 trước khi ghép, kiểm lại VA-04 ở bản tích hợp. Rủi ro gồm đường đi và touch từng trượt, che phao, trượt tay, khựng lúc gương hiện lại hoặc giật cá và chi phí shader. Cô lập phần có lỗi nghiêm trọng, kẹt điều khiển, mất dữ liệu, sai thưởng hoặc vượt trần. Giữ phạm vi độc lập. Chủ dự án xét lại hình, lỗi và quyền đi tiếp sau bàn giao.

**Release Acceptance** · Giữ mọi gate và lỗi cũ, kể cả D103 FAIL, D104 bị ngắt, PA02-01 FAIL, VA03A-01–03 và E08-01/02. Đối chiếu VA-03A và VA-04 tại 09.9. QA kiểm P2 ở bến trên máy đại diện và các nền tảng thật trước nghiệm thu tương ứng, tổng hợp ở 11 hoặc trước phát hành. Chưa duyệt mỹ thuật 09.4.

## D107 · 20/12/2026 · Điều tra hồi quy trong 09.4

**Development Acceptance** · Chủ dự án giao điều tra, sửa và kiểm lại trên nhánh PR #3 theo [D106](PROGRESS.md#d106). Giữ VA-04 PARTIAL. Đối chứng cùng ca, cùng Chromium và một worker trên main `845d25f` và PR `051c296`. Giữ toàn bộ [kết quả ban đầu](evidence/09.4/TESTS.md). [Hồ sơ ổn định](evidence/09.4/stabilization/README.md) tách lần chạy đủ cảnh, thăm dò ở viewport khác và phép cô lập chi phí dựng hình. Thêm kiểm tra giao dịch đã commit, không đổi giới hạn thời gian, chất lượng hay mô phỏng. Chưa cho phép tích hợp khi các luồng bắt buộc còn FAIL.

**Release Acceptance** · Chưa đạt. Phép cô lập chỉ phục vụ chẩn đoán. Giữ các lỗi trước, kiểm tương tác thật và P2 dock theo cùng điều kiện trên hai bản bằng GPU đại diện. D105 chỉ duyệt tay. Chủ dự án giữ quyền duyệt hình 09.4 và quyết định tiếp theo. Không merge, deploy hoặc mở 09.5.

## D108 · 20/12/2026 · Kiểm thử kết hợp Cloud và Local

Chủ dự án giao hạ tầng độc lập trên `ac9c65e`. Áp dụng [chiến lược kết hợp](TEST_STRATEGY.md) cho mọi task và phase, thay cách tách lệnh thủ công trước đây. Giữ D71, D75, D80, D85, D91 và [D107](evidence/09.4/stabilization/README.md). Xác định T/P trước, phân bổ sau. Tách máy và renderer, giữ trọn bộ ID, kiểm mẫu, dừng đúng nhóm đủ bằng chứng, tiếp tục nhóm độc lập, kiểm khóa trước khi bù trên máy thật. Giữ lỗi và báo cáo gốc, không cộng PASS xuyên máy. [Hồ sơ D108](evidence/testing/hybrid.md).

**Development Acceptance** · Triển khai runner và hồ sơ, chỉ bàn giao phạm vi đã kiểm. Kiểm lại Windows thật, không trì hoãn lỗi chặn hoặc nguy cơ dữ liệu. **Release Acceptance** · Không thay đổi. Các phase PARTIAL, quyền duyệt hình của chủ dự án và yêu cầu máy thật vẫn giữ nguyên. Không mở 09.5, không merge hoặc deploy.

**Bổ sung D108 sau review** · [Kiểm theo project](evidence/testing/gpu-projects/README.md) cho Chromium, Chrome và Edge. Xét GPU của từng browser được chọn, giữ điều kiện Chromium riêng cho P1–P3. Khóa kết quả từng ca theo project, xác nhận đủ tập project khi resume, giữ riêng checkpoint và tệp còn thiếu của lượt bù. Không thay đổi sàn T/P, điều kiện nghiệm thu hoặc quyền mở phase.

## D109 · 09.5 · Development Acceptance có điều kiện theo D85

Chủ dự án cho phép triển khai toàn bộ hình ảnh độc lập [09.5](../phases/09.5-crops.md) từ main `3ab06c7` sạch, dù VA-04 PARTIAL. Tự xét mẫu xà lách và cà chua trước khi nhân rộng. Giữ giao dịch, yield, thời gian, save, thời tiết và điều khiển. Cô lập hoặc xử lý ngay lỗi nghiêm trọng. D108, session `dalat095`, sub-phase farm,gardenTool,hands, VA-05, FARM-01–07, F03–13, VA-03A, E08-02, PB04-02, P06-02. Rủi ro nhắm ô, khựng đổi stage, tiếp xúc tay và phản hồi trước ghi. Giữ nguyên mọi issue, FAIL, UNVERIFIED và hàng đợi cũ. Art Approval 09.4 và 09.5 thuộc chủ dự án. Release Acceptance chưa đạt. Dừng ở PR vào main, không merge, deploy hay mở 09.6.

## D110 · 09.5A · Farming Visual Polish & Test Stability · 20/12/2026

**Development Acceptance** · Chủ dự án cho phép theo D85 bổ sung mỹ thuật vườn, giỏ và sửa độ ổn định D108 trực tiếp trên nhánh PR #5 từ `5367d0e`. Giữ D109 và mọi điểm dừng trước đó. Phạm vi kỹ thuật gồm cô lập probe cho các phase hiện tại và tương lai, bảo toàn fingerprint, cache, checkpoint, quy tắc chống lặp và hồ sơ gốc. Phạm vi hình ảnh giữ nguyên luật, giao dịch, thời gian, save và nhắm ô. Dừng ở cập nhật PR #5, không merge, deploy hoặc triển khai 09.6.

**Implementation** · [Hồ sơ 09.5A](evidence/09.5A/README.md), session `dalat095a`, VA-05 PARTIAL. **Art Approval** · Chủ dự án chưa duyệt 09.4, 09.5 hoặc 09.5A. **Release Acceptance** · Chưa đạt. Bảo toàn các issue và kết quả cũ, kể cả 10 UNVERIFIED của 09.5, các ca cần máy thật và mốc kiểm lại theo D108.

## D111 · 09.6 · Development Acceptance có điều kiện theo D85

**Art Approval** · Chủ dự án xác nhận duyệt mỹ thuật 09.5 và 09.5A của PR #5 đã nhập vào main tại `d74400f`. Cập nhật này thay trạng thái chờ duyệt tương ứng của D109 và D110. 09.4 vẫn chờ. Duyệt cuối 09.6 thuộc chủ dự án.

**Development Acceptance** · Dù VA-05 PARTIAL, cho phép toàn bộ phần hình ảnh và hoạt ảnh độc lập 09.6 từ main sạch `d74400f`, tự đánh giá gà rồi bò trước khi nhân rộng. Giữ Agent, đồng hồ, giao dịch, cue, save, collision và quyền điều khiển. Dừng phần liên quan nếu có rủi ro sai thưởng hoặc mất dữ liệu. Dừng ở PR vào main, không merge, deploy hoặc mở 09.7.

**Implementation** · Theo [tiến độ](PROGRESS.md#d111), D108 một worker, session `dalat096`, sub-phase animals,hands, P2 meadow / iris096. Kiểm VA-06, A02–13, AN-01–04/06, PB-05A, VA-03A. Rủi ro trượt chân, xuyên máng, tay lệch khớp, thu lặp, chuyển LOD và chi phí 16 con.

**Release Acceptance** · Chưa đạt. Giữ riêng mọi issue, FAIL, UNVERIFIED, checkpoint, hàng đợi và nghĩa vụ thiết bị của từng bản. Xét lại với bằng chứng thật theo D85/D108.

## D112 · 09.6A · Animal Refinement & Validation trên PR #6

**Development Acceptance** · Ngày 20/12/2026, theo D85 và yêu cầu tiếp theo của chủ dự án, được tinh chỉnh và xác minh năm loài, chuyển động, tiếp xúc, LOD và các FAIL 09.6 trên `codex/phase-09-6-animals` từ `a8da2c1`. Giữ D111 và mọi giới hạn trước. Dừng khi cập nhật [PR #6](https://github.com/longnv99/slow-life-farm/pull/6). Không mở PR mới, merge, deploy hoặc bắt đầu 09.7.

**Implementation** · D108 một worker, session `dalat096a`, sub-phase animals,hands, P2 meadow / iris096a. Đối chứng riêng theo giả thuyết, không cấp PASS từ chẩn đoán. Giữ nguyên giao dịch, save, mô phỏng và ngưỡng kiểm thử. Xem [tiến độ](PROGRESS.md#d112).

**Art Approval** · 09.5 và 09.5A được duyệt theo D111. 09.6 và 09.6A chờ chủ dự án.

**Release Acceptance** · Chưa đạt. Giữ VA-05 và VA-06 PARTIAL, toàn bộ issue, FAIL, UNVERIFIED, checkpoint và nghĩa vụ thiết bị từng bản. Xét lại khi có bằng chứng khớp build, ID, điều kiện trên máy thật và quyết định của chủ dự án.

## D113 · 09.7 · Lighting & Atmosphere

**Art Approval** · Chủ dự án duyệt 09.6 và 09.6A tại `68b5b8c`, đã nhập qua [PR #6](https://github.com/longnv99/slow-life-farm/pull/6) ở `32a36af`. Quyền duyệt cuối 09.7 thuộc chủ dự án.

**Development Acceptance** · Theo D85, dù VA-06 PARTIAL, chủ dự án giao riêng toàn bộ phần hình ảnh độc lập [09.7](../phases/09.7-lighting.md) trên main sạch `32a36af`. D108 một worker, phiên `dalat097`, sub-phase scene,environment,world, P2 porch / iris097. Kiểm VA-07, ENV-06, H01–04 và W05–08, đặc biệt chuyển giờ, mái, mưa, manual, phao và bóng. Giữ nguyên mô phỏng, input, đồng hồ, save và model. Dừng tại PR vào main, không merge, deploy hay mở 09.8.

**Release Acceptance** · Chưa đạt. Giữ các gate PARTIAL, mọi issue, kết quả, FAIL, UNVERIFIED, checkpoint và nghĩa vụ máy thật trước đó, kể cả [89 ID của 09.6A](evidence/09.6A/hardware.json). Không chạy lại hay gộp các queue cũ. Xét lại theo đúng nguồn, môi trường và thiết bị trước khi đóng gate.

## D114 · 09.7A · Cinematic Lighting & Atmosphere Polish

**Art Approval** · Chủ dự án giữ quyền duyệt cuối 09.7 và 09.7A. Mốc duyệt gần nhất vẫn là 09.6/09.6A tại `68b5b8c`.

**Development Acceptance** · Theo D85, chủ dự án cho phép tinh chỉnh hình ảnh độc lập trên `phase-09.7-lighting` từ `80f0ba0` của [PR #7](https://github.com/longnv99/slow-life-farm/pull/7). Phạm vi gồm trời, mây, cảnh xa, chiếu sáng và phản chiếu, nội thất, kiểm tra heap Low và điều tra ENV-06. D108 một worker, phiên `dalat097a`, scene,environment,water, P2 porch / iris097a. Giữ mô phỏng, thời gian, thời tiết, mặt bằng, model, thao tác và save. Dừng ở cập nhật PR #7, không merge, deploy hoặc mở 09.8.

**Release Acceptance** · VA-06 và VA-07 vẫn PARTIAL. Bảo lưu D113, toàn bộ issue, FAIL, UNVERIFIED, kết quả, checkpoint, [hàng đợi 09.7](evidence/09.7/hardware.json) và nghĩa vụ máy thật cũ. Không chạy lại hoặc gộp hàng đợi cũ trên Cloud.

## D115 · 20/12/2026 · Duyệt 09.7, 09.7A và giao 09.8

**Art Approval** · Chủ dự án xác nhận duyệt 09.7 và 09.7A. [PR #7](https://github.com/longnv99/slow-life-farm/pull/7) đã nhập main ở `baaa426`. Các dòng chờ duyệt của D113–114 ghi nhận thời điểm cũ. Chủ dự án giữ quyền duyệt cuối [09.8](evidence/09.8/review.html).

**Development Acceptance** · Theo D85, dù VA-07 và các gate trước vẫn PARTIAL, chủ dự án cho phép toàn bộ phần hình ảnh độc lập của [09.8](../phases/09.8-effects.md), từ main sạch `baaa426` đến PR của `phase-09.8-effects`. Giữ Shelter và thời gian ướt/khô, không đổi mô phỏng, tương tác, thưởng hay lưu trữ. D108, một worker, phiên dalat098, P2 porch / iris098. Giữ AA và màu đã duyệt sau [thử mẫu](evidence/09.8/README.md). Không thêm pass. Dừng ở PR, không tự merge, triển khai production hoặc mở 09.9.

**Release Acceptance** · Chưa đạt. Bảo lưu từng gate, issue, FAIL, UNVERIFIED, checkpoint và nghĩa vụ máy thật, kể cả [09.7A](evidence/09.7A/TESTS.md). Tách riêng từng build. Xét lại VA-08 với [kết quả và hàng đợi](evidence/09.8/TESTS.md), kiểm tay và máy đích.

## D116 · 20/12/2026 · Ổn định 09.8 trên PR #8

Chủ dự án giao đối chứng ba ca đổi trạng thái và xử lý rủi ro khởi tạo, bảo toàn workflow Telegram từ PR #9. Chọn [đối chứng cùng điều kiện và kiểm hẹp](evidence/09.8/stabilization/TESTS.md) theo D108. Giữ nguyên thời hạn và tiêu chí. Cắt cấp phát thừa trong Batch và bỏ bước chuẩn bị VFX cho gương. Giữ nguyên chất lượng, dữ liệu và tương tác. Không lặp T2 Extended trình duyệt trên Cloud.

**Development Acceptance** · Chỉ cập nhật nhánh và PR #8. VA-08 PARTIAL, ưu tiên kiểm SAVE-01, 667×375, PA-01 và khởi động trên máy thật trước khi xét merge. Giữ nguyên VA-07, lỗi, checkpoint và nghĩa vụ trước đó. **Art Approval** · 09.7 và 09.7A đã duyệt, 09.8 chờ chủ dự án. **Release Acceptance** · Chưa đạt. Không merge, deploy, mở 09.8A hoặc bước kế tiếp.

<a id="d117"></a>

## D117 · 20/12/2026 · Duyệt mỹ thuật 09.8 và chuyển kiểm thử phần cứng sang Phase 11

**Art Approval** · Chủ dự án duyệt mỹ thuật 09.8 tại `c0ffdac` (mã `af5972e`). **Development Acceptance** · Cho phép nhập [PR #8](https://github.com/longnv99/slow-life-farm/pull/8) vào `main`. Quyết định này thay điểm dừng trước merge của D115–D116 và chuyển phần kiểm thử phần cứng còn mở của 09.8 sang [Phase 11](../phases/11-qa.md#va08).

**Release Acceptance** · Chưa đạt. VA-08 vẫn PARTIAL. Giữ kết quả gốc, các lỗi mở và hai hàng đợi riêng theo bản dựng. Không thay ngưỡng nghiệm thu hay mở phase mới.

<a id="d118"></a>

## D118 · 20/12/2026 · Lakeside Cozy Cabin và Mouse Look

**Quyết định về phạm vi** · [PR #8](https://github.com/longnv99/slow-life-farm/pull/8) đã merge tại `ec82cf8`. Giữ [D117](#d117). Chèn [09.8A](../phases/09.8A-interior.md) → [09.8B](../phases/09.8B-exterior.md) → [09.8C](../phases/09.8C-wake.md) trước 09.9. Sau 10.1 có [10.1A · Mouse Look](../phases/10.1A-mouse-look.md), rồi [10.2](../phases/10.2-shell.md) nối Chơi mới và Tiếp tục với H17. Giữ phương án Kéo và touch.

**Art Approval** · Chủ dự án duyệt [hai ảnh concept](art-references/lakeside-cozy-cabin/README.md), góc ngủ riêng và ý tưởng thức giấc đầu phiên. Chưa duyệt bản dựng. Nội thất, mặt tiền và góc mắt dùng chung [mặt bằng](TECHNICAL.md#cabin). H17 một lần khi mở phiên hợp lệ, không chạy lại khi resume. Giữ H06, P07, D76 về cá chờ và hai đồng hồ. Mốc hiên của bản cũ còn dùng cho hồi vị trí và đối chứng.

**Development Acceptance** · Chỉ tài liệu, ảnh tham chiếu, T0/P0 và PR. Không mở 09.8A hay cấp ngoại lệ D85. Chờ giao riêng. **Release Acceptance** · Chưa đạt. Giữ D91, D108, mọi quyết định trước, VA-08 PARTIAL, FAIL, UNVERIFIED và [hai hàng đợi tại 11](../phases/11-qa.md#va08). Không merge hoặc deploy.

<a id="d119"></a>

## D119 · 20/12/2026 · 09.8A và ranh giới bàn giao

**Quyền triển khai** · Chủ dự án giao riêng 09.8A theo D85 sau PR #11 tại `9807d7a`, dù VA-08 PARTIAL. Cho phép tự chọn giải pháp và duyệt mẫu trung gian. Giữ [D117](#d117) cho tồn phần cứng cũ và [D118](#d118) cho hai concept. Phê duyệt nghệ thuật cuối cùng thuộc chủ dự án.

**Kỹ thuật** · Chốt [bảng neo](evidence/09.8A/LAYOUT.md) trong vỏ 10 × 8 m. Dời trục cửa tới X 2.18, kính cố định bên trái, lò và ống khói cùng trục bên phải. Giữ cửa trượt H02 sau nhà. Hai kệ dùng ID cũ, không thay đổi v6 hay tự ghi lại save. H06 ưu tiên điểm vào và có lối dự phòng hai bên. Tách chăn và điểm tiếp xúc cho C, chưa triển khai H17.

**Development Acceptance** · Đã thực hiện A, giao [review](evidence/09.8A/review.html) và [kiểm thử](evidence/09.8A/TESTS.md). Chờ duyệt bản dựng và kiểm các mục VA08A-01–03. Không cấp quyền triển khai B/C, merge hay deploy. **Release Acceptance** · VA-08A PARTIAL, chưa đạt. Giữ mọi FAIL, P2 và hồi quy chưa có chứng cứ. Không đổi tiêu chuẩn.

<a id="d120"></a>

## D120 · 20/12/2026 · Tinh chỉnh 09.8A và lịch kiểm phần cứng

**Phạm vi** · Chủ dự án giao lượt tinh chỉnh trên [PR #12](https://github.com/longnv99/slow-life-farm/pull/12) từ `7c11db4`. [Bản dựng](evidence/09.8A/refinement/review.html) và [mặt bằng D120](evidence/09.8A/refinement/LAYOUT.md) thay mốc D119 cho tọa độ đã đổi. Giữ các neo cánh, công tắc, trục lò, thế giới v6 và H01–H16. Chỉ thay phần mái và khung cần cho tầm nhìn. Không đổi điểm vào, chưa thêm H17.

**Quyết định của chủ dự án** · Chuyển kiểm GPU thật, Iris Xe, Android/iOS thật và P2 phần cứng còn thiếu của 09.8A sang [Phase 11](../phases/11-qa.md#va08a). Giữ danh sách test, trạng thái và bằng chứng [cabin098a](evidence/09.8A/TESTS.md) và [cabinrefine](evidence/09.8A/refinement/TESTS.md) ở từng build. Không gộp queue khác hash, không đổi ngưỡng hoặc kéo dài PASS. Giữ lịch D117 riêng. Mọi FAIL vẫn cần phân loại. Lỗi chức năng xác nhận thuộc phạm vi hiện tại phải sửa tại đây, nhất là nguy cơ mất save hoặc nhân thưởng.

**Development Acceptance** · Giao kết quả trong giới hạn Cloud. Chủ dự án giữ quyền duyệt mỹ thuật cuối. Dừng ở 09.8A. Chưa cấp quyền triển khai B, C hoặc 11. **Release Acceptance** · VA-08A PARTIAL, vẫn cần hồi quy, phê duyệt hình và bằng chứng máy thật theo AC.

<a id="d121"></a>

## D121 · 20/12/2026 · Phê duyệt Refinement và giao ngoại thất

Chủ dự án duyệt mỹ thuật [09.8A Refinement](evidence/09.8A/refinement/review.html) sau khi [PR #12](https://github.com/longnv99/slow-life-farm/pull/12) vào main tại `c17eec9`. VA-08 và VA-08A vẫn PARTIAL. Giữ [D120](#d120), toàn bộ FAIL và nghĩa vụ của từng build.

**Development Acceptance** · Theo D85, chủ dự án giao riêng [09.8B](../phases/09.8B-exterior.md). Dùng lại [neo D120](evidence/09.8A/refinement/LAYOUT.md), giữ v6, giờ nông trại, P07, H01–H16 và bến. Bản [ngoại thất](evidence/09.8B/review.html) chờ chủ dự án duyệt. Được commit, push nhánh và mở PR vào main. Dừng trước 09.8C, Mouse Look và Phase 10. Không tự merge hay deploy.

<a id="d122"></a>

## D122 · 20/12/2026 · Lịch thiết bị của 09.8B

**Release Acceptance** · VA-08B PARTIAL. Chủ dự án chuyển phần cần GPU thật, Iris Xe, Android/iOS thật và P2 phần cứng chưa đo sang [Phase 11](../phases/11-qa.md#va08b). [Hồ sơ B](evidence/09.8B/README.md) giữ base, queue và kết quả tách D117/D120. Không đổi ngưỡng, ngân sách, trạng thái FAIL hoặc thời hạn PASS. Không dùng tốc độ SwiftShader để duyệt phần cứng. Mọi lỗi chức năng đã xác nhận phải xử lý tại phase gây lỗi. Chặn ngay luồng có nguy cơ mất dữ liệu hoặc nhân thưởng.

<a id="d123"></a>

## D123 · 20/12/2026 · Tinh chỉnh ngoại thất trên PR #13

**Development Acceptance** · Theo giao việc của chủ dự án, tiếp tục đúng [PR #13](https://github.com/longnv99/slow-life-farm/pull/13) từ `72a8f0b`. [So ảnh](evidence/09.8B/refinement/review.html) dùng mốc B gốc. Giữ nội thất và mắt H06 theo D120. Cạnh đá nhìn thấy và tiếng chân dùng chung dữ liệu. Thời điểm, vị trí mưa và nước bắn theo giao điểm đầu tiên với mặt đỡ. Giữ cấu hình và lịch kiểm [D122](#d122). Chủ dự án duyệt mỹ thuật cuối. Dừng trước C, không mở H17, Mouse Look hay Phase 10.

**Release Acceptance** · VA-08, VA-08A và VA-08B vẫn PARTIAL. [Hồ sơ Refinement](evidence/09.8B/refinement/README.md) tách kết quả, lỗi và hàng đợi theo build. Giữ các lỗi, ngưỡng và bằng chứng gốc. Chưa đủ kết quả GPU thật, P2, thao tác trên Android/iOS và kiểm tay hai chiều.

<a id="d124"></a>

## D124 · 20/12/2026 · Duyệt ngoại thất và giao riêng 09.8C

**Art Approval** · Chủ dự án duyệt Exterior Overhaul và Refinement [PR #13](https://github.com/longnv99/slow-life-farm/pull/13), HEAD 77cf3e0, runtime 663f273. Theo chỉ dẫn bổ sung, merge trước khi triển khai C tại 1256eb4, cây mã khớp HEAD đã duyệt.

**Development Acceptance** · Theo D85, giao riêng [09.8C](../phases/09.8C-wake.md) từ 1256eb4. Agent tự chọn kỹ thuật và rà mẫu trung gian. Chủ dự án duyệt trải nghiệm cuối. Giữ D120 và world v6. Dừng trước 09.9, không merge C hoặc deploy.

**Release Acceptance** · VA-08, VA-08A, VA-08B vẫn PARTIAL. Giữ FAIL, queue và ngưỡng từng build theo D117, D120, D122 và D123. Chuyển kiểm thiết bị thật sang Phase 11. Không bắt buộc chạy lại các ca cũ trước C.

<a id="d125"></a>

## D125 · 20/12/2026 · 09.8C bàn giao chờ duyệt

**Development Acceptance** · Theo [D124](#d124), đã triển khai riêng [H17](evidence/09.8C/README.md) trên một PlayRequest ngoài React. Chỉ sau khi đọc đúng quyền và dữ liệu, xử lý xong cá cùng giao dịch và có main frame hợp lệ mới trình diễn. Mọi đường kết thúc dùng cùng điểm ra, pose, HUD và binding. Không lưu cờ, không chạy FarmClock vì hoạt cảnh. H06 giữ nghỉ tự chọn, P07 về hiên. [Chủ dự án duyệt trải nghiệm cuối](evidence/09.8C/review.html). Dừng trước 09.9.

**Release Acceptance** · VA-08C PARTIAL. Runtime 7e9d76d. [D108](evidence/09.8C/tests.md) ghi nhận lỗi chuyển lớp phản chiếu Low ở lượt đầu, đã sửa và kiểm lại nguyên điều kiện. 503/503 unit trên delta. Chromium 11 PASS, 0 CACHED_PASS, 14 FAIL, 0 BLOCKED_ENVIRONMENT, 83 DEFERRED_HARDWARE, 0 UNVERIFIED. [Queue riêng](evidence/09.8C/hardware.json) có 97 ca và P2 cabin. Giữ lỗi và hàng đợi cũ theo D117/D120/D122/D123. Không có quyết định duyệt cuối hoặc mở bước sau.

<a id="d126"></a>

## D126 · 21/12/2026 · Refinement 09.8C

**Development Acceptance** · Theo yêu cầu riêng của chủ dự án, giữ PR #14 và phạm vi 09.8C. [Refinement](evidence/09.8C/refinement/README.md) cho OFF dựng trực tiếp tư thế đứng đã kiểm, chuyển giao HUD và input đồng bộ, cập nhật nhịp đầu và ép mép chăn. Không đổi schema v6, FOV, mặt bằng, preset, ngân sách hoặc mixer. Chủ dự án chưa duyệt trải nghiệm.

**Release Acceptance** · VA-08C PARTIAL. [Đối chứng production](evidence/09.8C/refinement/performance.md) và [D108](evidence/09.8C/refinement/tests.md) giữ riêng các lỗi, số liệu Cloud và phần cứng. Hình realtime SwiftShader vẫn rơi nhiều nhịp. Bảo toàn các quyết định và hàng đợi trước đó. Dừng trước 09.9.

## D127 · 21/12/2026 · Duyệt trải nghiệm 09.8C và chuyển kiểm thiết bị sang Phase 11

Chủ dự án duyệt 09.8C gồm Refinement tại `b6dd4ca` của [PR #14](https://github.com/longnv99/slow-life-farm/pull/14) và cho phép merge vào main. Runtime `5e9a0da`. Chuyển kiểm thử trên máy thật và P2 cabin sang [Phase 11](../phases/11-qa.md#va08c). Giữ [D126](evidence/09.8C/refinement/tests.md) và các hàng đợi theo build.

**Release Acceptance** vẫn chưa đạt. VA-08C PARTIAL, Chromium 6 PASS, 19 FAIL, 83 DEFERRED_HARDWARE. Không quy mọi lỗi cho SwiftShader. Chưa thực hiện 09.9 hoặc mở Phase 10.

<a id="d128"></a>

## D128 · 21/12/2026 · Giao riêng 09.9 theo D85

**Development Acceptance** · Sau D127 và merge PR #14 tại b9a6e01, chủ dự án giao riêng [09.9](../phases/09.9-review.md) dù các VA còn PARTIAL. Đối chiếu aca5bf1 → bản tích hợp và b9a6e01 → bản tích hợp riêng. Cho phép tự kiểm, sửa lỗi hình ảnh có bằng chứng, push nhánh phase/09.9-visual-consistency-review và tạo Draft PR vào main. Chủ dự án duyệt hình cuối và quyết định gate 09. Dừng ở bàn giao, không merge, deploy, mở 10 hoặc thực hiện 11.

**Release Acceptance** · Giữ D125–127, 19 FAIL, 83 DEFERRED_HARDWARE, 102 ID Refinement, 25 ID ưu tiên và mọi queue trước. Thiết bị thật ở 11. Không nhập kết quả khác build, không tự đóng AC.

**Kết quả kỹ thuật, chờ quyết định của chủ dự án** · [VA-09](evidence/09.9/acceptance.md) PARTIAL. C 7436568, [54/54 tổ hợp và tuyến](evidence/09.9/visual-matrix.md). Sửa hai P2, giữ V99-03. [D108](evidence/09.9/tests.md) T3, 558 unit PASS, browser 2 PASS, 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED. [Queue riêng](evidence/09.9/hardware.json) tại 677d3a5 gồm 122 ID, 33 ưu tiên, P2 cabin. Chưa có phê duyệt mới cho 09.4, 09.9 hay UX-04. Giữ UX-07 và gate phát hành mở.

<a id="d129"></a>
## D129 · 21/12/2026 · Duyệt hình 09.9 và bắt đầu kiểm tra UI/UX

Chủ dự án duyệt hình tích hợp 09.9 tại `a65df6d`, cho phép tạo và merge [PR #20](https://github.com/longnv99/slow-life-farm/pull/20) vào main tại `57d690f`. Theo D85, bắt đầu riêng [10.0](../phases/10.0-audit.md) với [khảo sát luồng](evidence/10.0/README.md). Chưa thay đổi UI, gameplay hoặc mở 10.1.

VA-09 và gate 09 vẫn PARTIAL. Không cấp PASS riêng cho VA-04, UX-04, UX-07 hoặc hồi quy từ quyết định duyệt hình tích hợp. Giữ nguyên [D128](evidence/09.9/tests.md), gồm 23 FAIL, 83 hoãn, 16 chưa xác minh và [122 ID](evidence/09.9/hardware.json) theo build cho Phase 11.

**Kết quả trong phạm vi D129** · [UI-00 PARTIAL](evidence/10.0/acceptance.md). [Ưu tiên](evidence/10.0/recommendations.md) và [kết quả chuyển động](evidence/10.0/motion.md) là đầu vào cho các bước sau. Chưa duyệt thiết kế, đổi runtime hay cấp quyền triển khai mới.

<a id="d130"></a>
## D130 · 21/12/2026 · 10.1 vòng 1, ba hướng giao diện

Chủ dự án cho phép nghiên cứu, dựng và kiểm [ba prototype độc lập](evidence/10.1/concepts/README.md) theo D85 trên kết quả [10.0](evidence/10.0/acceptance.md). Bắt đầu từ 0ab52eb trên PR #21 đang mở. Cho phép commit, push và Draft PR phụ thuộc nhánh audit. Giữ UI-00 PARTIAL, mọi vấn đề và nghĩa vụ cũ. Rủi ro chính là chuyển từ dữ liệu mẫu sang guard thật, tay trên màn nhỏ, phóng chữ và chuyển động. Dừng để chủ dự án chọn hướng, chưa cho áp dụng vào game, triển khai 10.1A, 10.2, merge hay deploy. UI-01 chưa nghiệm thu.

<a id="d131"></a>
## D131 · 21/12/2026 · 10.1 vòng 2, duyệt hướng Cozy Soft Glass

**Mỹ thuật** · Chủ dự án chọn Cozy Soft Glass theo sáu ảnh, thay đề xuất Forest Whisper của [vòng 1](evidence/10.1/concepts/README.md). Giữ A/B/C làm lịch sử. Dùng [hệ thiết kế](UI_DESIGN_SYSTEM.md) và [bản duyệt](evidence/10.1/soft-glass/review.html) làm mốc đối chiếu. Dữ liệu, điều kiện thao tác, xác nhận và phím lấy theo repo.

**Development Acceptance** · Theo D85, chủ dự án cho cập nhật tài liệu, tài nguyên và prototype độc lập, kiểm, commit, push và sửa mô tả Draft [PR #22](https://github.com/longnv99/slow-life-farm/pull/22) từ 3b1f197 trên base của #21 tại 0ab52eb. Dừng để duyệt độ giống. Chưa cho tích hợp, đổi steady, schema, gameplay, dependency, workflow, làm 10.1A, 10.2 hoặc 10.3, merge hay deploy.

**Release Acceptance** · [UI-01 PARTIAL](evidence/10.1/soft-glass/verification.md), UI-00 PARTIAL. Tách quyết định chọn phong cách khỏi nghiệm thu bản mẫu và nghiệm thu sản phẩm. Bảo toàn FAIL, hàng đợi và nghĩa vụ thiết bị của các bước trước.

<a id="d132"></a>
## D132 · 21/12/2026 · Góc nhìn từ hồ vào nhà

Theo yêu cầu sau D131, [Menu chính và mẫu Tạm dừng](evidence/10.1/soft-glass/README.md) nhìn chéo từ ngoài hồ vào cầu gỗ và cabin. Giữ góc nhìn ra hồ trong bộ chọn. Khi mở Tạm dừng từ cảnh chơi vẫn giữ nguyên cảnh. Chỉ cập nhật prototype độc lập và ảnh chụp, không thêm camera vào game. Phạm vi D85, điểm dừng và UI-01 PARTIAL giữ nguyên.

<a id="d133"></a>
## D133 · 21/12/2026 · Tích hợp Cozy Soft Glass

Chủ dự án duyệt [vòng 2](evidence/10.1/soft-glass/review.html) tại `1ac21a69afd125b73063731cf37d31c3070345bc`, gồm D132. PR #21 và #22 đã merge. Mốc triển khai trên main là `89eb5ebe9e3974f432a9c12b653689be7a67cd50`.

**Development Acceptance** · Theo D85, cho phép độc lập [10.1](evidence/10.1/implementation/README.md) trong game dù UI-00 PARTIAL. Dùng mẫu 03 và 04 cho Túi, Kho và Tạm dừng trên cảnh hiện tại. Dùng chung thành phần cho cảnh báo lưu và nhổ cây. Xử lý UX06, UX11, UX18 và UX19. Giữ luật giao dịch, phím, camera, H17, steady, local-first và schema. Rủi ro gồm mất focus, nhấn lặp, chậm khi chuyển bảng và chữ phóng lớn. Cho phép commit, push nhánh `phase/10.1-cozy-design-implementation` và một Draft PR vào main. Dừng để chủ dự án duyệt tích hợp. Không mở 10.1A, 10.2 hoặc 10.3, không đổi workflow, merge hay deploy.

**Release Acceptance** · UI-00 và UI-01 PARTIAL. Giữ mọi FAIL, D126/D128 và hàng đợi. QA và chủ dự án kiểm lại phần cứng, zoom hệ thống và trải nghiệm thật ở 11 hoặc trước phát hành.

<a id="d134"></a>
## D134 · 21/12/2026 · 10.1 Refinement theo 63 mẫu đã duyệt

Chủ dự án duyệt trọn bộ Slow-Life-10.1-Refinement, 63 ảnh cho S01–S44. Khi có khác biệt, [bộ mới](evidence/10.1/refinement/matrix.md) thay mẫu trước. Giữ góc riêng D132 và lịch sử D133. Mốc tích hợp PR #23 trên main là `db77a5c9f9fd6a0ec3a5cfdc9ed0cd8a29cf8aa5`.

**Development Acceptance · PARTIAL.** Theo D85, thay điểm dừng D133 trong phạm vi 63 ảnh. Được triển khai độc lập menu trước game, HUD, thao tác ngữ cảnh, các bảng, điều hướng và tùy chọn chuyển động trực tiếp liên quan. Giữ world, local-first, luật giao dịch, H17 và điều khiển kéo. Bản lưu chặn được ưu tiên trước khi chơi. Quyền gồm commit, push nhánh `phase/10.1-ui-refinement` và một Draft PR vào main. Dừng chờ duyệt [bản chạy](evidence/10.1/refinement/README.md). Tạm dừng 10.1A. Không triển khai tutorial, Pointer Lock, Auto 11.4, hạ tầng hay workflow. Không merge, deploy hoặc chuyển phase.

**Release Acceptance · PARTIAL.** Duyệt thiết kế chưa nghiệm thu game. Giữ gate 10.0, 10.1, 10.2 và mọi FAIL trước. Rủi ro gồm độ trễ sau Tiếp tục, blur, focus, bảo toàn bản lưu, quyền vị trí và điều khiển khi bàn phím mở. QA và chủ dự án kiểm lại các phần phụ thuộc phần cứng ở Phase 11 hoặc trước phát hành, xem [queue riêng](evidence/10.1/refinement/hardware.json).

<a id="d135"></a>
## D135 · 22/12/2026 · 10.1 Mobile V3.3, phương án A

**PR #25, kiểm tra cuối.** Tách ngang và dọc theo không gian có thể sử dụng. Giữ vùng chạm UI-01 và kích thước đã duyệt ở 926 × 345. Theo quyết định của chủ dự án, ghi kiểm máy thật vào checklist Phase 11. Không mở Phase 11 hoặc thay gate. [Kết quả và quyết định nghiệm thu](evidence/10.1/mobile-v33/final/README.md).

Chủ dự án duyệt bộ mobile V3.3 sau khi #24 vào main ở `a4fa9a3`. [13 mẫu và ảnh game](evidence/10.1/mobile-v33/review.html) thay hướng dẫn hình ảnh mobile tương ứng của D134. Desktop tiếp tục theo D134. Chỉ triển khai giao diện và kiểm thử Phase 10 trong phạm vi này. Không mở 10.1A, 10.2 hoặc Phase 11.

- Dùng CSS px trên vùng hiển thị thực, chừa bốn cạnh an toàn. Ảnh mẫu 1852 × 690 tương ứng 926 × 345. Giữ bề mặt kính và kích thước hình, tăng bước giữa các ô 36 lên 44 px theo UI-01. Lưới vật tư một dòng, tự cuộn tới ô chọn khi thiếu chỗ. Tiêu đề và chân bảng nằm ngoài vùng cuộn nội dung.
- Giữ nguồn điều kiện thao tác ở game. Nhổ cây ở phần chi tiết qua kính lúp trên mobile và vẫn cần xác nhận. Chỉ thu gọn thời tiết trên HUD, giữ quyền vị trí chủ động, nguồn và giấy phép trong bảng.
- **Development Acceptance · PARTIAL.** Xem [QA](evidence/10.1/mobile-v33/README.md) và các giới hạn D108. Chủ dự án đã duyệt và merge #25 vào main tại `07e4f9b`. Giữ các nghĩa vụ QA ở thời điểm duyệt.
- **Release Acceptance · PARTIAL.** Giữ các vấn đề cũ và kiểm trên thiết bị ở Phase 11, gồm vùng khuyết và toolbar Safari, Android, bàn phím, đa chạm, phóng chữ và đo P1 trên Iris Xe.
- Sau 229f127, chủ dự án yêu cầu dùng biểu tượng cho thao tác trên thẻ cây và câu cá. [Bản cập nhật](evidence/10.1/mobile-v33/actions/review.html) giữ câu hỏi xác nhận nhổ và nhãn truy cập tiếng Việt. Dùng lại các ảnh có sẵn, không thay đổi điều kiện hành động.

<a id="d136"></a>
## D136 · 23/12/2026 · Giao độc lập Mouse Look

Theo D85 và D118, sau khi duyệt [PR #25](https://github.com/longnv99/slow-life-farm/pull/25), chủ dự án chấp nhận có điều kiện phần phát triển trước và thay điểm dừng D134–135 riêng cho [10.1A](../phases/10.1A-mouse-look.md). Base `07e4f9b`, phiên `look101a`. Cho phép triển khai, kiểm, commit, push và một Draft PR vào main. Không merge, deploy hay mở 10.2.

**Development Acceptance · PARTIAL.** Kéo mặc định cho cả máy mới và cấu hình cũ. Lưu `controls.mouseLook` theo revision cài đặt. Chỉ xin khóa từ thao tác chuột ở cảnh chơi. Trả con trỏ dừng giữ và chuyển động, giữ vật trang trí để dùng nút trên HUD. [Kiến trúc, kiểm chứng và điểm dừng](evidence/10.1A/README.md). Chủ dự án duyệt bước tiếp theo.

**Release Acceptance · PARTIAL.** Giữ mọi FAIL, UNVERIFIED, checkpoint, hàng đợi và lịch Phase 11. Cần kiểm lại UI-01A, hồi quy và P1 trên phần cứng đích trước phát hành.

<a id="d137"></a>
## D137 · 23/12/2026 · Tinh chỉnh cuối 10.1A trên #26

Chủ dự án đã duyệt hướng điều khiển của [D136](#d136) tại 4ef29b4. Theo D85, chỉ giao sửa độ tin cậy input, rà vòng đời quyền, kiểm hồi quy và cập nhật [PR #26](https://github.com/longnv99/slow-life-farm/pull/26) trên cùng nhánh. Không cấp quyền merge, tự merge, deploy hoặc mở 10.2.

**Development Acceptance · PARTIAL.** [Bằng chứng](evidence/10.1A/final/README.md) cho e16035b, phiên look101a theo D108. Quyền chờ sau dispose được quan sát có giới hạn, kể cả API void. Nhả phím hoặc lặp không loại click hợp lệ. Không đổi luật giao dịch, camera, renderer, schema hay Mobile V3.3. Chromium 10 PASS, 24 FAIL, 87 DEFERRED_HARDWARE. Giữ toàn bộ FAIL mới và cũ, chờ đối chứng.

**Release Acceptance · PARTIAL.** [Hàng đợi](evidence/10.1A/final/hardware.md) ở mốc mới có 111 ca, 30 ưu tiên. Giữ bản lịch sử 98 ca, 14 ưu tiên. Kiểm bằng Windows, Iris Xe, chuột, thiết bị lai và cảm ứng thật ở Phase 11 hoặc trước phát hành, gồm P1 porch.

<a id="d138"></a>
## D138 · 23/12/2026 · Pointer Lock khi chuyển cảnh

Chủ dự án chấp nhận bản tinh chỉnh D137 tại e8a1631 và giao riêng sửa nhận nhầm lỗi cấp khóa giữa hai scene trên [PR #26](https://github.com/longnv99/slow-life-farm/pull/26). Cùng phiên look101a, giữ nguyên thiết kế, điều khiển, Mobile V3.3 và phạm vi 10.1A.

**Development Acceptance · PARTIAL.** [Hotfix 6cd88e3](evidence/10.1A/hotfix/README.md) kiểm chủ khóa thực và phân biệt Promise với thông báo lỗi không có ID. 92/92 mô phỏng P13 đạt, 24 FAIL browser vẫn mở. Chưa được merge, deploy hay chuyển phase.

**Release Acceptance · PARTIAL.** Kiểm cấp, trả và hủy quyền giữa các cảnh trên thiết bị thật. Giữ P1 porch, các queue lịch sử và [queue hotfix](evidence/10.1A/hotfix/hardware-look101a.json) cùng nghĩa vụ Phase 11. Đối chiếu theo ID, không cộng trùng.

<a id="d139"></a>

## D139 · 24/12/2026 · UI-02 và lựa chọn dưới Pointer Lock

Chủ dự án mở toàn bộ [10.2](../phases/10.2-shell.md) theo D85 trên main sau #26 dù 09.8C và 10.1A còn PARTIAL. Giữ kết quả gốc. Hoãn đối chứng thiết bị thật đến Phase 11. Giữ Cozy Soft Glass, Mobile V3.3 A và world v6.

**Development Acceptance · PARTIAL.** [Luồng và ma trận hiệu lực](evidence/10.2/README.md). Chỉ quan sát cấu hình máy khi chọn Theo hệ điều hành. U08 tự nguyện, không gắn vào tiến trình farm. Trong Nhìn tự do, lựa chọn ngắn dùng con lăn và phím tương tác qua cùng lệnh với touch. Chỉ panel và thoát thực sự cần nhả chuột. Đóng panel không tự xin lại.

**Release Acceptance · PARTIAL.** [D108, P1 inventory và giới hạn](evidence/10.2/qa.md). Giữ các lỗi D137, giới hạn D138 và các gate trước. Chưa giao 10.3.

<a id="d140"></a>

## D140 · 26/12/2026 · 10.2 tinh chỉnh tương tác và hồi quy

Chủ dự án yêu cầu tiếp tục đúng [PR #27](https://github.com/longnv99/slow-life-farm/pull/27). Giữ quyết định D139 và Mobile V3.3 A. Kích thước màn hình chọn bố cục. Con trỏ chính rồi thao tác thực quyết định hướng dẫn và hẹn giờ thanh hạt. Khóa vào cảnh dùng chuột. Cùng mục tiêu giữ ID lệnh còn hợp lệ khi cây đổi trạng thái. Nhấp trùng lúc mất quyền không xin khóa hay kích hoạt gameplay. Chặn thao tác lưu trùng trong lúc đợi kết quả. Không đổi schema.

**Development Acceptance · PARTIAL.** [D108 và kiểm soát hồi quy](evidence/10.2/final/qa.md) giữ lịch sử 11 FAIL. Bảy hành trình đạt ở delta cuối. UI-04 HUD có kết quả không ổn định, cần kiểm nút Hiện giao diện. PB-02, P08 và PA-01 đã tới hiên, còn FAIL khi đi bộ. Phép đối chứng độc lập chưa đủ dữ liệu để phân loại lỗi môi trường.

**Release Acceptance · PARTIAL.** Giữ các gate trước. Kiểm lại theo [queue D140](evidence/10.2/final/hardware-shell102.json) và thiết bị đích ở 11 trước nghiệm thu. Dừng trước 10.3.

<a id="d141"></a>

## D141 · 26/12/2026 · Mở riêng Gameplay UI sau #27

Chủ dự án duyệt tích hợp 10.2 và mở riêng [10.3](../phases/10.3-gameplay.md) theo D85 trên `main` tại `44a9291`. Giữ FAIL, PARTIAL, các nghĩa vụ kiểm thử của [D140](#d140) cho Phase 11. Quyết định này thay điểm dừng trước 10.3. Chưa mở 10.4.

**Development Acceptance · PARTIAL.** [UI-03](evidence/10.3/README.md) giữ Cozy Soft Glass, Mobile V3.3 A và Mouse Look. Dùng lại preview domain và lệnh của FarmSession. Gợi ý lượng đủ chỗ, quay về đúng lô hoặc món, không tự thực hiện giao dịch. Giữ hàng rào xác nhận khi nhổ, thay thế bản lưu và quyết định cá. Tách cập nhật thanh giữ theo nhịp HUD sẵn có. Không đổi giá, quy tắc, dữ liệu hay world v6.

**Release Acceptance · PARTIAL.** [Kiểm thử và chi phí](evidence/10.3/qa.md) · [ma trận](evidence/10.3/matrix.md) · [ảnh và video](evidence/10.3/review.html). Giữ các gate cũ. Dùng queue đúng nguồn cho Chromium phần cứng, P1 inventory, đối chứng P13, chạm và save trên máy đích trước khi xét lại ở 11.

<a id="d142"></a>

## D142 · 26/12/2026 · Tự review trước bàn giao và tinh chỉnh PR #28

Theo yêu cầu của chủ dự án, [Self Review & Final Refinement](../AGENTS.md) là nghĩa vụ cho mọi phase hiện tại và tương lai. Áp dụng ngay trong A–E và D108, giữ tiêu chuẩn, chi phí theo tác động và thẩm quyền quyết định việc hoãn lỗi.

**Development Acceptance · PARTIAL.** Tiếp tục 10.3 trên cùng nhánh từ `66befa5`. [Kết quả review](evidence/10.3/final/README.md) và [đối chiếu hình](evidence/10.3/final/review.html). Dùng cùng validation khi chứa cá, tách biên nhận khỏi dự báo mới và trả focus theo nguyên liệu thực. Giữ gameplay, kinh tế, world v6, Cozy Soft Glass, Mobile V3.3 A và Mouse Look.

**Release Acceptance · PARTIAL.** [D108](evidence/10.3/final/qa.md) và [ma trận D141 → D142](evidence/10.3/final/matrix.md). Chủ dự án giữ PB-02, P08, PA-01 và phần cứng còn thiếu tại Phase 11. Giữ nguyên D140. Không đóng UI-03 hoặc mở 10.4.

<a id="d143"></a>

## D143 · 26/12/2026 · Sau #28, mở riêng 10.4

[PR #28](https://github.com/longnv99/slow-life-farm/pull/28) đã merge vào main tại `565c463`. Chủ dự án duyệt phần độc lập của [10.4](../phases/10.4-mobile.md) theo D85. Giữ UI-03 PARTIAL và mọi FAIL, hàng đợi riêng của [D142](evidence/10.3/final/qa.md), D141, D140 và trước đó tại [Phase 11](../phases/11-qa.md#mobile104).

**Development Acceptance · PARTIAL.** [UI-04](evidence/10.4/README.md) giữ Mobile V3.3 A và Soft Glass. Hai cụm có cỡ và vị trí riêng theo góc an toàn. Lưu tùy chọn vào settings v1 theo revision, không ghi vào world v6. Vẫn một Input, một đường lệnh và guard sau ghi. Dừng ở PR review 10.4, không mở 10.5.

**Release Acceptance · PARTIAL.** [QA và điểm dừng](evidence/10.4/qa.md). Chưa nghiệm thu máy lai, Android, iOS, GPU thật, độ trễ 06A hay playtest. Không cấp lại PASS hoặc đóng gate.

<a id="d144"></a>

## D144 · 26/12/2026 · PR #29, khoảng chạm khi đảo tay

Tiếp tục 10.4 theo yêu cầu chủ dự án trên `dc05363`. [Số đo](evidence/10.4/cards/qa.md) xác nhận khoảng trống dọc cố định khiến nút Chạy lấn thẻ chăm sóc và nút Vuốt ve bị cắt. Ở màn ngang thấp, đặt thẻ sau khoảng dành cho cả hai cụm và trước tâm ngắm. Giữ vị trí nút khi thay mục tiêu, vùng bấm ≥44 CSS px, đường đa chạm và gameplay.

**Development và Release Acceptance · PARTIAL.** [Ma trận D144](evidence/10.4/cards/matrix.md), [ảnh và sơ đồ](evidence/10.4/cards/review.html). Đối chứng máy thật và ba lỗi walk ở [11](../phases/11-qa.md#mobile104). Tách nguồn với D143. Dừng tại PR #29, không mở 10.5.

<a id="d145"></a>

### D145 · UI-05 và đối chiếu gate 10 · 26/12/2026

**Development Acceptance** · Chủ dự án đã duyệt merge [PR #29](https://github.com/longnv99/slow-life-farm/pull/29) tại `29e6056`, cho phép phần độc lập của [10.5](../phases/10.5-accessibility.md) theo D85 dù UI-04 còn PARTIAL. Thay điểm dừng D143–144. Nhánh `phase/10.5-accessibility` từ main sạch, session `access105`. Xét [gate 10](../phases/10-ux.md) tích lũy từ `57d690f`, UI-00–05 và UI-01A, UX-01–03/06, SAVE-01–05. Kiểm U01–09, S01–10, H17, P13, C09–14, I01–14, phím lặp, focus khi đổi lớp, chữ lớn, âm/rung và giao dịch. Giữ Cozy Soft Glass, Mobile V3.3, Mouse Look, gameplay, economy và save. Dừng ở PR vào main, không merge, deploy hay mở 11.

**Release Acceptance** · Giữ toàn bộ gate, ngưỡng và bằng chứng gốc. Chủ dự án giữ PB-02, P08, PA-01 FAIL và xác minh phần cứng còn thiếu ở 11. Không chuyển regression mới sang diện hoãn. Chưa duyệt Beta.

**Kết quả kiểm** · [UI-05](evidence/10.5/README.md) và [gate 10](evidence/10.5/gate.md) vẫn PARTIAL ở cả hai cấp. Đã xử lý Esc lặp vượt lớp và mất focus ở lô vừa cất trong phạm vi giao. Đối chứng trên máy thật và playtest theo [danh mục giữ lại](../phases/11-qa.md#access105) khi có quyết định mới.

<a id="d146"></a>

### D146 · UI-05 · Final Hotfix trên PR #30 · 27/12/2026

**Development Acceptance · PARTIAL.** Chủ dự án giao xử lý xung đột bàn phím của SaveAlert, rà dialog, kiểm Chromium Cloud và kiểm lại J03 trên chính [#30](https://github.com/longnv99/slow-life-farm/pull/30), từ `d94217e` trong `access105`. Giữ D85 và D145. Phím điều hướng thuộc về lớp đang mở. Giữ lối vào Túi chỉ đọc bằng phím chữ hoặc số đã gán. Chỉ commit và push trên nhánh hiện có. Chưa đủ điều kiện chuyển Ready for Review. Không tạo PR khác, merge, deploy hoặc bắt đầu 11.

**Release Acceptance · PARTIAL.** [Bằng chứng](evidence/10.5/hotfix/README.md) và [147 ID](evidence/10.5/hotfix/matrix.md) giữ cả lần U03 hết thời gian. Chủ dự án giữ PB-02, P08, PA-01 FAIL và nghĩa vụ phần cứng ở [11](../phases/11-qa.md#access105). J03 tiếp tục theo dõi vì các mốc cũ không tách chờ click, ghi và vẽ. Giữ U03 FAIL tại PR #30, chưa duyệt hoãn. Không hạ ngưỡng, không đóng UI-05 hoặc gate 10.

<a id="d147"></a>

### D147 · UI-05 · Final QA trên PR #30 · 27/12/2026

**Development Acceptance · PARTIAL.** Chủ dự án giao xử lý riêng timeout U03 U04 I01 S03 của D146 trên [#30](https://github.com/longnv99/slow-life-farm/pull/30), cùng nhánh và phiên `access105`. Cho phép chuyển Ready for Review khi đủ điều kiện. [Sáu ca độc lập](evidence/10.5/final/README.md) giữ WebGL2, sáu viewport, chữ 200%, phím, ảnh và ngưỡng. Cả sáu PASS. Hai ca UI-04 trượt trong lô đầu đã qua khi đối chứng, giữ theo dõi. Đủ để gửi review theo D85. Dừng tại PR, không merge, deploy hay mở 11.

**Release Acceptance · PARTIAL.** [152 ID](evidence/10.5/final/matrix.md). Chủ dự án giữ PB-02, P08, PA-01 FAIL, J03 và phần cứng tại [11](../phases/11-qa.md#access105). Không hạ ngưỡng hoặc dùng kết quả Cloud để đóng UI-05, gate 10 hay các gate trước.

<a id="d148"></a>
### D148 · Cloud-first, ngoại lệ D85 và REL-03

Chủ dự án cho phép thực hiện liên tục 11.0A (D108), 11.0B (audit), 11.1–11.5 và 12A độc lập dù gate trước PARTIAL. Một phiên cloud11, base 688d6c3, nhánh phase/11-cloud-optimization, một PR vào main, checkpoint từng bước, không chờ duyệt giữa bước. Giữ mọi FAIL, assertion, queue và điều kiện máy thật. Development Acceptance chỉ cho phép chuẩn bị sử dụng cá nhân theo REL-03. Release Acceptance đa nền tảng chưa cấp. Hoãn 12B, không merge, deploy hay publish.

<a id="d149"></a>
### D149 · Final hotfix PF-04 · 27/12/2026

Chủ dự án giao tiếp trên PR #31, phiên cloud11, nhánh phase/11-cloud-optimization và cho phép Ready for Review khi đủ điều kiện phát triển cá nhân. Kế thừa D148. Tách việc gửi review theo D85 khỏi nghiệm thu release. Giữ PB-02, P08, PA-01 FAIL trong lịch sử, J03 mở và mọi kiểm tra cần thiết bị trong Pending Hardware QA. Không merge, deploy, publish hoặc mở 12B.

[Phương án triển khai](RENDERING.md) ghi nhớ thất bại theo từng mức trong phiên Auto, chờ lâu hơn khi lặp lại và thử sớm khi sức tải cải thiện bền vững. Giữ điều kiện PF-04, ưu tiên chọn tay, không ghi thêm vào save. Xác minh lại thông số thử bằng phần cứng trước nghiệm thu.

<a id="d150"></a>
### D150 · 11.6 Typography & Multi-language · 28/12/2026

Triển khai liên tục [11.6A–D](../phases/11.6-i18n.md) trên main f4c58a8 theo prototype chủ dự án duyệt. Giữ Lobster Two, Cozy Soft Glass và Mobile V3.3. Dùng Mali cùng ba font Đông Á theo ngôn ngữ. Chỉ đóng gói glyph Đông Á cần thiết, phải kiểm lại khi thêm bản dịch.

Khóa nguồn tiếng Việt ở lớp trình bày để không thay ID, schema save, kinh tế hay luật chơi. Mười bảng đích đóng gói cục bộ, English dự phòng. Lựa chọn riêng trong slow-life.language. Dùng Intl cho số, thời lượng và đơn vị tiền. Với câu động cũ, ưu tiên khớp cụm dài nhất. Cách này có rủi ro giữ thứ tự từ tiếng Việt hoặc bỏ lọt cụm mới. Khi thêm nội dung cần kiểm mọi bảng, chuỗi ghép, biển, label trợ năng và glyph. Giữ Development Acceptance và Release Acceptance PARTIAL theo [bằng chứng](evidence/11.6/README.md). Giữ D149. Chưa mở 12B.

<a id="d151"></a>
### D151 · 11.6 Final Refinement · 28/12/2026

Giữ thiết kế Mali đã duyệt. Dùng 19 mẫu tham số và Intl tại lớp hiển thị, không đổi dữ liệu mô phỏng hay save. Tách chín bảng JSON khỏi JS đầu vào, nạp theo ngôn ngữ và khi mở bảng chọn. Sau lần vào game thành công, worker chỉ lưu tài nguyên tĩnh ứng dụng, dùng phiên bản theo nội dung. Không cache thời tiết hay save. Chấp nhận tăng dist 42.198 B so với D150 để giảm JS đầu vào gzip 144,92 kB và hỗ trợ tải lại ngoại tuyến.

REL-01 kiểm sự kiện mất mạng và thời điểm đóng hộp thoại trực tiếp trên DOM. Giữ thời hạn và thêm kiểm focus khi quay lại HUD. QE4tsL tại 4c1cd6c · T3/P1 garden, 93 strategy, 693 unit, typecheck, lint và build qua. Trên 192 ca có 61 PASS, 3 FAIL, 96 DEFERRED_HARDWARE và 32 UNVERIFIED. REL-01 thời tiết PASS (59834 ms). [QA](evidence/11.6/refinement/README.md) · [Ảnh](evidence/11.6/refinement/review.html). Giữ PR #32 Draft và 12B chưa bắt đầu.

### D152 · 11.6A UI Polish & Weather Hotfix · 28/12/2026

- Theo yêu cầu chủ dự án, hotfix có chỉ thị targeted-only áp dụng ngoại lệ trong AGENTS.md đến hết bước D. Giữ D108 mặc định cho việc khác và giữ các mục pending. [Phạm vi kiểm tra](evidence/11.6a/README.md).
- Tách thao tác đồng bộ địa phương khỏi lịch cập nhật khi chơi. Sau khi người chơi chọn vị trí, dùng lại mẫu cùng vùng còn hạn hoặc yêu cầu một lần dù đang ở menu hay tạm dừng. Không bật lại đồng hồ game, không lưu vị trí vào save.

### D153 · 11.6B Water & Feed Visual Refinement

- Dùng mức khẩu phần từ herd cho mặt máng, điểm rơi và tư thế ăn uống. Chỉ nội suy lúc đổ trong renderer.
- Phản chiếu cục bộ dùng màu trời và cây có sẵn. Hồ vịt tách khỏi máng gà `pond` và hồ câu. [Ảnh và kiểm tra targeted](evidence/11.6b/README.md).

### D154 · 11.7 Lakeside Relaxation · 28/12/2026

- Theo yêu cầu chủ dự án, triển khai A–D trong một phiên và chỉ chạy targeted cho cả bước nghiệm thu. Giữ D108 cho công việc khác và mọi mục đang chờ. [Evidence](evidence/11.7/README.md).
- Đặt radio một lần ở đầu phải ghế cửa sổ. Dùng chung nguồn mặt kính, thời tiết, lửa, đèn và mixer. Cửa sổ có lệnh rời ghế riêng để không kích hoạt nhầm khi chọn bài hay chạm lần đầu. Góc nhìn thay đổi theo hướng đầu, không di chuyển hiên hoặc bến.
- Chọn một HTMLAudioElement tải theo nhu cầu qua Web Audio. Dùng giờ thực cho hẹn tắt, lưu riêng ID và âm lượng. Giữ JSON cục bộ rỗng cho đến khi có nội dung chính thức. Không tải bài thử vào game. [Hướng dẫn](../phases/11.7-lakeside.md).
- [11.7D · 29/12/2026](evidence/11.7d/README.md) cố định góc radio ở −1,24 rad sau D158. Chỉ đưa vào playlist MP3 tải chính thức, giải mã được và xác minh CC0 1.0 cho sáng tác lẫn bản thu. Giữ ID gốc khi thiếu bài. Khi nhập [14 bài](evidence/11.7d/music.md), dùng bìa mặc định. Theo yêu cầu tiếp theo, mỗi mục trỏ tới một [minh họa riêng](ASSET_MANIFEST.md) qua trường `cover` có sẵn. Bìa mặc định dùng dự phòng. Tác phẩm hết hạn bảo hộ nhưng thiếu xác nhận CC0 1.0 như `fma-006` nằm ngoài tiêu chí đợt này.
- [Focus trong game](evidence/11.7d/focus.md) không thêm viền hoặc bóng ở chế độ thường. Giữ thứ tự Tab, khả năng trả focus khi đóng bảng và viền bàn phím khi người dùng yêu cầu tăng tương phản.
- Chủ dự án chốt 14 bài cho 11.7D, không thêm hoặc thay thế `fma-006`. Giữ thứ tự, ID, metadata và bìa. [Chỉ nén các MP3 320 kbps xuống 192 kbps](evidence/11.7d/compression.md) để toàn bộ bản dựng dưới 100 MB.

<a id="d155"></a>
### D155 · 11.7 · Cảm ứng, vào game và xoay camera · 28/12/2026

- Khi ghế đã nhận lệnh, bỏ giữ ngón tay ở nút cũ mà không ngắt tư thế. Trước khi ghế nhận lệnh, mất capture vẫn hủy thao tác.
- Giữ một lớp ảnh nền và trạng thái tải cho tới khung hình chính đầu tiên. Thông báo kết thúc khi cảnh sẵn sàng, ảnh mờ theo thời gian thức giấc. Không thêm thời gian chờ.
- [Phản chiếu](RENDERING.md#pan117) có thể dùng lại khi xoay tại chỗ trong vùng đã vẽ đủ mặt nước. Tính ma trận cảnh một lần trong mỗi khung. Giữ nguyên chất lượng ảnh và ngưỡng Auto.
- Theo yêu cầu chủ dự án chỉ kiểm targeted cho cả nghiệm thu. [Kiểm tra và giới hạn](evidence/11.7/hotfix.md). Giữ Release PARTIAL và các tồn đọng trước đó.

<a id="d156"></a>
### D156 · 11.7 · Tư thế ghế và lần đầu ngắm radio · 29/12/2026

- Mặc định dùng một góc nhìn liên tục từ trong ghế. Chỉ chuyển sang bố cục gần mặt hồ khi người chơi chọn Ngắm hồ. Không lưu tùy chọn này vào save. Khi đứng lên trả lại hướng đã dùng để chọn ghế.
- Chuẩn bị [tài nguyên cho cú lia đầu](RENDERING.md#seat117) trong lúc màn chờ đang hiện. Không tải trước bài nhạc.
- [Kiểm thử targeted và giới hạn](evidence/11.7/seat.md) theo phạm vi chủ dự án giao. Giữ Release PARTIAL.

<a id="d157"></a>
### D157 · 11.7 · Góc ngồi mặc định trên điện thoại dọc · 29/12/2026

Điều chỉnh hướng và trường nhìn theo tỷ lệ khung dọc trong vùng giao diện nhỏ, rộng tối đa 760 px. Khi đổi hướng màn hình, nội suy riêng phần bù với thời gian mục tiêu 0,36 giây. Giới hạn bước mỗi khung để khung chậm không làm nhảy góc. Bỏ qua nội suy khi bật giảm chuyển động toàn cục. Giữ điểm mắt, vị trí đồ vật, góc ngang, desktop và Ngắm hồ. [Ảnh đối chiếu và kiểm thử camera](evidence/11.7/portrait.md).

<a id="d158"></a>
### D158 · 11.7B · Window Seat Immersion · 29/12/2026

- Theo yêu cầu mới sau PR #38, gỡ nút chuyển cảnh, trạng thái và hai camera ghép ở D156–157. Mắt ở 30% chiều dài ghế tính từ đầu trái. Thân dọc đệm, chếch nhẹ vào kính, đầu quay thêm 39,5° về phía hồ. Giữ khoảng cách thực, FOV của người chơi và hướng nhìn khi xoay máy.
- Khi ngồi, người chơi có thể quay đầu để xem riêng bến và radio trên màn hình hẹp. Đùi và đầu gối là hình học trong cảnh. Không lưu tư thế hay thay đổi playlist.
- [Ảnh và QA](evidence/11.7b/README.md) chỉ trong phạm vi targeted theo chỉ định. Release PARTIAL.

<a id="d159"></a>

### D159 · 11.7C · Chỉ chơi ngang trên điện thoại

Theo yêu cầu sau PR #39, [11.7C](../phases/11.7C-landscape.md) thay yêu cầu chơi và mở Cài đặt trên điện thoại dọc của UI-04. D157 và ảnh dọc 11.7B giữ làm lịch sử. Tablet đủ lớn và desktop vẫn hỗ trợ cửa sổ dọc.

Tách trạng thái chờ xoay khỏi Pause. Dùng hộp thoại trên cùng, tạm ngừng vòng mô phỏng và âm thanh, giữ camera và các bảng đang mở. Không có lệnh khóa hướng, tải lại hay thay đổi schema. Áp dụng [ma trận mới](QUALITY_ASSURANCE.md#mobile-landscape) cho mọi phase sau. [QA targeted](evidence/11.7c/README.md) không đóng gate 11 hoặc 12.

<a id="d160"></a>

### D160 · 11.7E · A little world for Zuly

Giữ lời đề tặng, nội dung thư và nét viết tay theo HTML đã duyệt ở mọi ngôn ngữ. Dùng hộp thoại HTML ngay trong menu và hiệu ứng CSS theo tùy chọn giảm chuyển động. Tab đi tiếp đến ngôn ngữ và chữ ký sau bốn nút menu. Khi thư mở, hộp thoại giữ focus. Không thêm trạng thái vào phiên chơi hoặc bản lưu. [Ảnh, clip và QA](evidence/11.7e/README.md).

<a id="d161"></a>

### D161 · 11.7F · Nhạc màn hình chính

Dùng The Last Tram, bài số 2 đã chọn. Lần đầu mở menu, nhạc tắt. Nhấn nốt nhạc mới tải và lặp bài qua âm lượng Tổng. Cho phép tạm dừng và tiếp tục trong cùng phiên menu. Mở thư, chọn ngôn ngữ hoặc hủy Chơi mới vẫn nghe tiếp. Ẩn trang, xoay điện thoại dọc, tắt âm thanh hoặc mở khôi phục sẽ dừng phát. Giải phóng nguồn nhạc khi vào nông trại. Giữ radio 14 bài và dữ liệu đã lưu như cũ.

Thứ tự Tab sau bốn lựa chọn chính là nhạc, ngôn ngữ, chữ ký. Chỉ dùng hai biểu tượng trên menu, giữ tên ngôn ngữ trong Cài đặt. [Ảnh, clip và QA](evidence/11.7f/README.md).

<a id="d162"></a>

### D162 · 11.7G · Thư gửi Zuly theo ngôn ngữ game

Cập nhật D160 theo lựa chọn của chủ dự án. Ba đoạn thư dùng ngôn ngữ và phông chữ hiện tại của game. Giữ nguyên “A little world for Zuly”, “Dear Zuly,”, “With love,”, chữ ký Snoopy ♡ và dấu ĐÀ LẠT. Dùng bộ chọn ngôn ngữ sẵn có và giữ nguyên bản tiếng Việt. [Ảnh và kiểm tra](evidence/11.7g/README.md).

<a id="d163"></a>

### D163 · v1.0.0 · First web release with limited QA

The owner approved the first public web release from the merged version of the PR based on `2e58c59`. This changes the publication decision in D148 for v1.0.0 only. The [release notes](releases/v1.0.0.md) record the five focused tests and outstanding checks. Development Acceptance covers the inventory fix and documentation. Release Acceptance remains PARTIAL. T3/P3, physical devices and prior unresolved findings retain their status. The game version is independent of Development Kit 1.1 and the world v6 save schema.

<a id="d164"></a>

### D164 · 13.1 · Black Cat Companion

[13.1](../phases/13.1-black-cat-companion.md) bắt đầu từ `bfc2f5f` sau v1.0.0. Một mèo hoang sống quanh hiên nhà. Cho ăn và vuốt ve tăng độ thân thiết, không trừ hàng trong túi. Có thể gọi sau lần kết thân đầu tiên và nhận nuôi, đặt tên từ 40/100. [World v6](TECHNICAL.md#save-và-kế-hoạch-tương-thích) chỉ lưu tên, trạng thái nhận nuôi và độ thân thiết của mèo. Không tính thời gian vắng mặt.

Sau bản thử ở `3fd956e`, chủ dự án chọn Ginger, mẫu mướp cam trong năm mẫu tự dựng. Slow Life dựng [Bug](ASSET_MANIFEST.md#131--bug) từ đầu trong Blender, tạo UV và vẽ lại bộ lông. Tên phase, nhánh và mã nội bộ `black-cat` giữ nguyên. Nhịp chân dựa trên quãng đường thực đi để giảm trượt chân khi đổi tốc độ hoặc giảm tần suất cập nhật xương.

Mèo đã nhận nuôi có thể tự đến ghế khi đường đi thông thoáng. Giữ điểm mắt và điều khiển tự do của D158, dịch khay để chừa chỗ cạnh chân. Lệnh vuốt ve dùng cụm nút tự ẩn của ghế, cùng radio và trà.

[Lúc nghỉ](evidence/13.1/habits.md), mèo ngáp, liếm chân rửa mặt và nhào đệm trước khi ngủ. Vươn vai trên sàn sau khi thức dậy để đủ chỗ cho hai chân trước. Đọc thời gian đã trôi qua của hành vi khi cập nhật tư thế. Dùng lại các đỉnh lưỡi với một xương riêng, bỏ chi tiết nhỏ ở xa.

Bảng nhận nuôi hẹp hơn để thấy mèo ở giữa màn hình. Sau [hotfix PR #46](evidence/13.1/hotfix.md), [meo và ngáy](../src/audio/catVoice.ts) cùng tiếng rừ rừ dùng SFX trực tiếp khi mèo ở trong nhà và đi qua bộ trộn âm vật nuôi khi ở ngoài trời. Hàm theo đồng hồ phát và tiếng ngáy theo nhịp ngực. Ưu tiên tiếng rừ rừ khi vuốt.

Theo yêu cầu của chủ dự án, [QA chỉ kiểm phần chịu tác động](evidence/13.1/README.md). Development Acceptance chờ review. Release Acceptance giữ PARTIAL và các mục thiết bị thật đang mở. Dừng ở PR Ready for Review, giữ nguyên phiên bản phát hành.

<a id="d165"></a>
### D165 · 13.2 · Instant Camera & Memory Album

[Máy ảnh số 7](../phases/13.2-instant-camera.md) là chế độ tạm thời. Giữ dụng cụ trước đó, ngắt thao tác sử dụng và trả chuột để nhập ghi chú. Dùng camera và WebGLRenderer hiện có. Khi chụp, vẽ lại tư thế vừa hiển thị trước bước mô phỏng tiếp theo, cắt 4:3 và áp cùng màu với khung ngắm. Trên Low, giới hạn 960 × 720 và không vẽ lại cảnh chính hay phản chiếu khi giấy hoặc sổ che cảnh.

Lưu Blob nén, thumbnail, ghi chú, vị trí và tối đa năm ảnh đang treo trong IndexedDB riêng. World v6 có thêm mã album tùy chọn. Bản cũ nhận mã ổn định theo thời điểm lưu và revision cho tới lần ghi thông thường. Tạo nông trại mới sẽ có mã khác. Chỉ chạy [QA theo phạm vi](evidence/13.2/README.md) do chủ dự án yêu cầu. Development Acceptance chờ review. Release Acceptance còn thiếu máy thật và quyền phân phối công khai.

[Điều chỉnh trên PR #48](evidence/13.2/album-update.md). Từ 90 ảnh báo gần đầy. Kiểm giới hạn 100 sau khi tìm ID trùng trong cùng giao dịch ghi. Giữ nguyên dữ liệu cũ và vị trí mọi ảnh còn lại khi xóa. Xóa cả hai Blob, giảm số ảnh và gỡ ghim trong một giao dịch. Khi có ảnh chưa lưu hoặc ghi chú đang sửa, chờ người chơi xử lý trước khi mở hộp khôi phục thế giới. Nông trại vẫn dừng khi tự lưu lỗi.

<a id="d166"></a>
### D166 · 13.3 · Living Nature & Random Moments

[Thiên nhiên](../phases/13.3-living-nature.md) theo giờ địa phương và thời tiết đang hiển thị. Dùng thời gian mô phỏng đang chạy cho các khoảng nghỉ, một nguồn ngẫu nhiên riêng mỗi phiên và dữ liệu ẩm trong phiên. Mỗi đợt mưa có tối đa một lần xét cầu vồng. Thay đổi Auto giữ lịch. Sự kiện không ghi save, không gọi công việc nông trại và không cấp phần thưởng.

Đặt hình trong cảnh để [máy ảnh 13.2](#d165) thu đúng khung và màu. Giữ sổ ảnh nguyên trạng, bỏ qua dấu lưu niệm tùy chọn vì chưa có phép đo phần thực sự nhìn thấy sau che khuất. Giữ lượt phản chiếu sẵn có, loại các vật thể chuyển động nhỏ và vệt sao khỏi ảnh phản chiếu được lưu giữa các khung. [Bằng chứng và giới hạn](evidence/13.3/README.md) theo yêu cầu chỉ chạy targeted và QA liên quan.

[Điều chỉnh gợn mưa trên PR #50](evidence/13.3/rain/README.md). Vệt mưa dùng mốc nước thế giới y = 0 cùng độ dốc bờ thực tế. Dùng một nhóm vòng tái sử dụng để tâm gợn trùng với điểm rơi và các vòng có thể giao nhau. Bỏ tính vòng theo ô cho từng điểm ảnh của mặt nước. Giữ nguyên gương và phản ứng khi câu.

[Sóng khi gió mạnh](evidence/13.3/rain/wind/README.md) dùng vận tốc m/s được chuyển tiếp riêng, giữ giới hạn gió cũ của cây và mưa. Độ cao chỉ phục vụ kết xuất. Bờ, ngắm câu, va chạm và phần thưởng giữ nguyên. Tắt chuyển động nhô sóng khi giảm chuyển động thiên nhiên.

[PR #50 · Lưới sóng và chuyển mức đồ họa](evidence/13.3/review/README.md). Tạo hai lưới theo nhu cầu và giữ lại để tránh cấp phát lặp khi gió dao động. Chỉ vẽ một mặt nước, nội suy tiếp xúc theo cùng vị trí đỉnh với shader. Khi Auto thay cảnh, bướm kiểm tra lại loại và phép biến đổi của hoa trong nhóm đang vẽ. Mốc mưa 5 giây cho phép sai số cộng dồn 10⁻⁹ giây, giữ nguyên xác suất và thời gian chờ.

[Bug vờn bướm](evidence/13.3/bug/README.md) · Chỉ xét bướm đang hiện trong thế giới và đã đậu hoặc sắp đậu. [Trạng thái chơi](../src/companion/play.ts) lưu vị trí theo bước mô phỏng, không giữ đối tượng Three.js. Trong một lượt, Bug chỉ theo một con. Khi mất mục tiêu trước cú vờn, Bug dừng lại. Lời gọi, chăm sóc, tìm chỗ trú và nhường đường được ưu tiên. Dùng nguồn ngẫu nhiên riêng, không ghi thêm dữ liệu.

[Đường qua cổng đồng cỏ](evidence/13.3/bug/home.md) · Khi đích ở phía bên kia hàng rào, [A*](../src/companion/navigation.ts) ước tính đường còn lại qua cổng, tính cả góc kho và lối vào hiên khi cần. Tọa độ cổng lấy từ hàng rào trong bản đồ. Các mốc chỉ giúp xếp thứ tự tìm kiếm. Giữ giới hạn 640 lượt lấy nút và kiểm tra va chạm trên từng đoạn.

<a id="d167"></a>
### D167 · 13.4 · Đèn ngoài trời và thường xuân

[Phạm vi](../phases/13.4-cozy-lantern.md) trên main sau PR #50. Theo yêu cầu chủ dự án, gộp hai mẫu đèn và thường xuân trong một PR mới, chỉ kiểm phần thay đổi và giữ nguyên quyền duyệt, merge.

- Vintage Lantern giữ mái chóp vuông và chân đế của mẫu hiên. Kính trong để lộ bóng Edison và dây tóc theo đặc tả. Rustic Garden dùng một trục treo cho quai, kính, bình dầu và lửa. Hai mẫu dùng lại vân gỗ hiện có.
- Giữ công tắc hiên, bến và lối mòn, cả đèn treo sẵn dưới mái hiên. Năm đèn mới theo độ sáng tự động sẵn có. Dùng màu hổ phách xấp xỉ 2 500 K, vệt sáng trên gỗ và đất, một nguồn sáng gần dùng chung cho cả tám cột thay ba nguồn cũ. Không phát sinh bóng động.
- Cây nằm ngoài kính. Đường bao từ đỉnh ô cửa tới năm đầu dây chiếm khoảng 14,5% diện tích khung. Cách tính gồm khoảng hở giữa lá. Dùng lại gió và độ ướt của cảnh, giảm chuyển động theo thiết lập thiên nhiên. Không sửa logic thế giới, dữ liệu đã lưu hoặc API máy ảnh.

[Ảnh, kiểm thử và giới hạn](evidence/13.4/README.md). Development Acceptance PARTIAL và Release Acceptance PARTIAL. Chờ duyệt mỹ thuật và xác minh thiết bị thật.

<a id="d168"></a>
### D168 · 13.4 · Điều chỉnh trên PR #52

Giữ nguyên vị trí cột và vùng va chạm của đèn lối mòn. Bầu đèn có vùng chọn riêng dùng chung ID và công tắc. Chỉ chậu thường xuân bổ sung va chạm tròn theo kích thước miệng chậu. Hai nhánh cuối thay đổi để lá hiện trong góc nhìn mặc định của ghế, không thay góc máy. Độ sáng chuyển theo thời gian môi trường, kể cả lúc Creative dừng tiến trình nông trại. Tạm dừng giữ nguyên mức chuyển sáng.

[QA so với a7aced8](evidence/13.4/fixes/README.md) chỉ kiểm phần sửa theo yêu cầu. Giữ Development Acceptance PARTIAL và Release Acceptance PARTIAL.

<a id="d169"></a>
### D169 · 13.5 · Sóng nước và HUD câu cá

Theo [phạm vi 13.5](../phases/13.5-fishing-water-hud.md) trên `7630212`, hồ nhỏ dùng khoảng cách còn lại chia cho độ dài lượt ném. Đây là tỷ lệ từ bến đến điểm rơi của từng lượt. Đồng hồ, cảnh báo và thao tác dùng lại FSM. Vệt chữ V chạy theo chuyển động phao trong không gian hồ, còn tâm sóng lan đứng yên tại điểm va chạm. Không thêm pass, thông số lưu hay thay đổi cân bằng.

[QA](evidence/13.5/README.md) chỉ kiểm phần thay đổi, kể cả bước D theo yêu cầu. Development Acceptance PARTIAL chờ duyệt hình và thao tác. Release Acceptance PARTIAL chờ kiểm trên máy đích. Giữ nguyên các gate và issue cũ.

<a id="d170"></a>
### D170 · 13.5 · Điều chỉnh trên PR #53

Mỗi đợt cá quẫy cách nhau ít nhất 0,64 giây. Ba vị trí trong bộ nhớ đủ cho mỗi vòng lan và tan trong 1,88 giây. Thân cá, hướng nghiêng phao và vệt chữ V dùng chung hướng đã lọc từ chuyển động trên hồ. Khi ẩn thanh dụng cụ, giữ nguyên phần tử trong bố cục, ngắt tương tác bằng `inert` và chỉ chuyển độ mờ khi không giảm chuyển động. Dùng lại dụng cụ đang chọn khi về Idle.

[QA từ 5366809](evidence/13.5/fixes/README.md) chỉ kiểm phần thay đổi, kể cả bước D. Giữ cả hai cấp nghiệm thu PARTIAL.

<a id="d171"></a>
### D171 · 13.6 · Biển và gỗ ngoại thất

[Phạm vi chủ dự án giao](../phases/13.6-rustic-wood-signage.md) từ main sau PR #53. Dùng lại các bản đồ thông, lớp ánh sáng và nhóm instancing. Phân biệt mặt ngoài bằng hướng pháp tuyến trên ván chung với phòng. Với cửa chuyển động, ghi độ mòn vào màu đỉnh trong hệ tọa độ cánh. Biển dùng chung một atlas, chia lưới theo nhóm ẩn hiện. Giữ chữ và hoa văn trong texture để mipmap xử lý ở xa. Low giảm tiết diện và số đoạn của dây.

[QA](evidence/13.6/refinement/README.md) chỉ gồm kiểm thử có lọc và đối chiếu hình theo yêu cầu, gồm bước D. Đã đối chiếu bốn ảnh mẫu 01–04. Đầu cột vát dùng chung nhóm ván, độ thấm nước dùng lại màu của vân gỗ. Giữ nguồn sáng và kích thước của cảnh gốc. Theo duyệt bổ sung của chủ dự án, đèn bến dùng trụ gỗ 34 cm của cầu. Đèn hiên giữ thân 19 cm. Hai đèn vẫn dùng chung mô hình và vật liệu. Development Acceptance PARTIAL chờ chủ dự án duyệt hình trên PR. Release Acceptance PARTIAL chờ kiểm phần cứng trước phát hành. Không đổi gate cũ.

<a id="d172"></a>

### D172 · Fishing Overhaul & Cabin Aquarium

Theo gói thông số đã được chủ dự án duyệt, thay bảng 4 loài cho lượt câu mới bằng [30 loài, 90 dạng và 60 bối cảnh](FISHING.md). Giữ bốn mã loài cũ và chỉ dùng giá cũ cho cá chưa rõ dạng. Một lần lên bờ cấp một mã theo tổng lượt trong thế giới. Trước mọi thay đổi vĩnh viễn từ túi, kiểm lại đúng mã, nguồn, cờ bảo vệ và xác nhận. Tách sổ kỷ lục khỏi danh sách sở hữu. [World v7](TECHNICAL.md#world-v7) ghi số đo nguyên, dùng trần nhập 4 MiB để chứa đủ 72 chồng cá và 20 cá trong bể.

Chỉ dùng phương án C. Kệ giữ hai đầu và trả ba món giữa về danh sách chưa đặt nếu có. Bể luôn bắt đầu trống. Camera ngắm, đèn và cỡ hiển thị chỉ có tác dụng trình bày. Dùng chung atlas, gom đàn thành một lượt vẽ, giảm chi tiết theo khoảng cách và dừng cập nhật khi khuất. Không thêm trừng phạt, phần thưởng thụ động, thư viện chạy trong game hoặc dịch vụ mạng.

Trong [nhật ký cá](evidence/fishing-c/journal/README.md), mỗi ô chỉ có ảnh và tên. Giữ thống kê sau nút Chi tiết và lịch sử trong Gần đây. Cá cũ chưa rõ dạng dùng biểu tượng chung. Không thay dữ liệu lưu.

[Chỉnh hình theo phản hồi PR #56](evidence/fishing-c/reef/README.md). Giữ kích thước, tủ và vị trí C. Dựng lại phần dưới nước, tính che sáng sẵn và uốn lá trên GPU. Lưới cá có hai mức, dùng chung atlas. Các nút thao tác cá trong cùng hàng dùng mốc 48 px trên Desktop và 44 px trên Mobile, cho phép tăng cùng hàng khi cần xuống dòng. Không đổi giới hạn bể, cách tính giá, save hoặc thao tác xác nhận.

[Thử ba mẫu cá trong Blender](evidence/fishing-c/blender/README.md). Dùng lưới tự dựng và hai mức chi tiết riêng cho neon 07.1–07.3, Shubunkin 10.5 và Betta 17.8. Đóng gói một tệp chỉ mục và dữ liệu đỉnh. Dùng lại vật liệu, hoạt ảnh và đường vẽ chung với 85 dạng còn lại. Giữ ảnh đại diện đồng bộ bằng cách dựng từ cùng lưới và bảng màu. Chờ đánh giá hình và máy thật trước khi cân nhắc làm thêm loài.

Sau khi chủ dự án duyệt bản thử, đã [chuyển 85 biến thể còn lại sang Blender](evidence/fishing-c/school/README.md). Mỗi biến thể có lưới Detail và Mobile chỉnh được độc lập. Các bản ghi giống nhau dùng chung dữ liệu khi xuất. Tách các khối nén theo mức chi tiết để giải mã trực tiếp vào bộ đệm của đàn. Giữ một lượt vẽ đàn và kích thước hai atlas, bỏ đường dựng hình cũ. Không đổi mô phỏng hay save.

[Sau khi rà PR #56](evidence/fishing-c/tankfix/README.md), Auto đo cả thời gian ngắm bể trong khi đồng hồ nông trại vẫn dừng. Chọn mức lưới cận theo chiều dài hiển thị từng con, giữ tối đa hai bộ đệm cho cả đàn. Khi quản lý, giữ vị trí theo mã cá. Khóa chạm lặp dùng chung cho cá cũ và cá có mã trong cùng thao tác chuyển. Kiểm tra số lượt theo biến thể khi nhập lịch sử, giữ nguyên định dạng world v7.

Theo yêu cầu sau khi gộp PR #56, [bể C](FISHING.md#ngắm-và-quản-lý-bể) giữ nguyên kích thước và tối đa 20 cá thể, tăng sức chứa lên 300 điểm. Bỏ giới hạn chiều dài khi thả, danh sách loài chỉ sống ngoài hồ và điều kiện ghép đàn. Giữ hệ số tính điểm từng loài và kiểm tra số đo hợp lệ khi tải save. Tự thu hình cá lớn trong bể. Không đổi tài sản, giá, kỷ lục hoặc định dạng world v7.

Chủ dự án chọn [cả bốn chỉnh sửa](evidence/fishing-c/capacity/README.md). Nhật ký xếp các loài đã gặp trước, ẩn tên và ảnh của loài còn thiếu trong đủ 30 ô. Giữ nguyên tiến độ khi bổ sung hình minh họa cho bốn loài cũ. Hiệu ứng lên cá theo độ hiếm của biến thể chỉ chạy khi vừa câu. Viền sáng sát thân và ánh vàng đánh dấu cá đang chọn. Biểu tượng Album dùng ảnh dựng từ Blender cùng nhóm với ba lô và nhật ký.

Sau PR #57, [cá trong bể](evidence/fishing-c/motion/README.md) chọn điểm quay riêng, tiến theo hướng đầu và đổi nhịp giữa quẫy, lướt và nghỉ. Phân nhóm theo loài để bơi đàn, tuần tra mặt nước, kiếm ăn dưới đáy, lượn sát cát, xòe vây hoặc bơi tự do. Dùng lại lượt vẽ của đàn và giới hạn tần suất dự đoán va chạm. Giữ nguyên khả năng thả cá, số đo, dữ liệu lưu và chuỗi ngẫu nhiên của trò chơi.

[QA có lọc và số đo](evidence/fishing-c/README.md) theo chỉ đạo riêng cho phiên này, kể cả bước D. Development Acceptance PARTIAL chờ duyệt hình và thao tác. Release Acceptance PARTIAL chờ kiểm trên thiết bị thật. Giữ nguyên các gate và tồn đọng trước đây.

<a id="d173"></a>
### D173 · Cabin Overhaul

[Phase 14](../phases/14-cabin-overhaul.md) dùng tiếp hình học thủ tục Three.js trong cùng cảnh. Dùng mẻ vẽ và vật liệu sẵn có, rèm có nếp biến dạng, đèn theo vùng và phản chiếu giải tích. Low giảm bụi, đổi chi tiết rừng khi ở trong nhà và tận dụng chiều sâu đồ đạc. Đèn phòng và đầu giường độc lập với đèn hiên. Giông dựa trên mã thời tiết hiện hành hoặc mức gió kèm mưa.

[Món ăn](LIFE_ECONOMY.md) dùng kho world v8. Bản đọc cũ kiểm danh sách khóa theo phiên bản trước khi thêm các ngăn trống. Dữ liệu ảnh giữ trong IndexedDB theo album. Chỉ lưu mã và tựa bài radio khi đang phát. Phối màu, vải và bố cục bể lưu riêng theo thiết bị ở `slow-life.cabin.v1`. Chọn đèn, rèm, lửa, tư thế, thức ăn cho cá và chuông không thay đổi tài sản. Báo thức dùng phút thực và không tua thời gian.

[QA và chi phí](evidence/14/README.md) theo thay đổi do chủ dự án yêu cầu. Development PARTIAL, Release UNVERIFIED. Không suy diễn kết quả phần cứng hoặc thay thế nghiệm thu các phase cũ.

**Sau phản hồi trên PR #59** · Dùng một thanh thao tác ở ghế, mở từng nhóm **Cửa sổ** hoặc **Đồ uống**. Giữ đường tắt, radio và nút vuốt mèo ở dưới. Gắn mã màu khi tạo từng phần lưới, dùng chung mẻ vẽ. Dùng độ mở thật cho bóng cửa và tách ánh sáng tán xạ qua vải. [Kết quả kiểm lại](evidence/14/refinement/README.md) tách khỏi số liệu lượt đầu. Chủ dự án đã cho phép merge sau tự đánh giá. Việc phát hành và nghiệm thu phần cứng vẫn độc lập.

<a id="d174"></a>
### D174 · Tương tác trực tiếp trong nhà gỗ

Theo phản hồi sau PR #59, bỏ bảng phối màu, điều khiển đèn từ xa, nhóm Cửa sổ ở ghế và dấu ba chấm của thanh dụng cụ. Dùng tâm ngắm và bàn tay có sẵn cho công tắc, dây kéo đèn, rèm và kính. Ghế chỉ mở một danh sách đồ uống. Giữ Tiện ích ở góc trên để ẩn HUD, đặt lại góc nhìn hoặc vào toàn màn hình.

Qua ngưỡng cửa, tạm cất dụng cụ và chỉ giữ máy ảnh ở thanh dưới. Chặn lệnh nông trại từ túi, phím số, cuộn chuột và cả lệnh chờ qua khung hình. Đi ra hiên trả lại dụng cụ cùng loại hạt. Lựa chọn vật liệu cũ vẫn đọc được trên thiết bị. Giữ nguyên bố cục bể cá và world v8. [QA theo thay đổi](evidence/14/direct/README.md) giữ Development PARTIAL và Release UNVERIFIED.

<a id="d175"></a>
### D175 · Đà Lạt in Bloom

Chủ dự án giao [15](../phases/15-dalat-in-bloom.md) trong một phiên sau #60, chỉ QA phần thay đổi. Giảm viền cẩm tú cầu thành bảy bụi dọc bến. Thay phần nhìn của một cây thông tại khúc cua bằng phượng tím, giữ vùng va chạm cũ. Mai anh đào đứng giữa đá cạnh ghế bờ bắc. Hoa theo tháng Đà Lạt, độc lập tiến độ chơi. Giữ save và dependency. [Hồ sơ BL-01–07](evidence/15/README.md) tách số đo phần mềm khỏi P2 phần cứng. Development PARTIAL, Release UNVERIFIED. Không đóng gate trước.

<a id="d176"></a>
### D176 · Tối ưu Đà Lạt in Bloom

Theo phản hồi trên [PR #61](https://github.com/longnv99/slow-life-farm/pull/61), chỉ kiểm phần ảnh hưởng. Chủ dự án cho phép đánh giá merge trên Cloud, bỏ qua các phép thử cần thiết bị thật. Giữ P2 porch, Android và iOS ở mức UNVERIFIED cho phát hành. Không thay các ngưỡng ngân sách.

Ghép cặp một số cụm hoa theo vùng, dùng chung chương trình shader cho ba lưới instanced, nén thuộc tính màu và chuyển động, khởi tải đồng thời mô hình và hai texture. [Đối chứng từ d0d8b94](evidence/15/optimization/README.md).

<a id="d177"></a>
### D177 · Thường xuân Shamrock ở cửa sổ

Theo yêu cầu sau #61 trên `558d433`, làm lại [IVY-01 và IVY-02](../phases/13.4-cozy-lantern.md) theo giống Hedera helix ‘Shamrock’. Giữ cây xanh làm nền cho hoa ở hiên, năm nhánh chính và đường bao trong khoảng 12–15% khung cửa để đáp ứng cả đề xuất và tiêu chí 13.4. Không đổi tương tác, vật cản hay save.

[Ảnh ngày đêm, số đo và QA](evidence/13.4/shamrock/README.md) chỉ bao gồm phần ảnh hưởng. Xét gộp khi đã duyệt ảnh, kiểm tra có lọc và CI đạt. Giữ trạng thái nghiệm thu 13.4 và yêu cầu kiểm trên thiết bị thật trước phát hành.

<a id="d178"></a>
### D178 · Chơi từ Màn hình chính và chuyển nông trại

Sau #62, dùng manifest `standalone` trên cùng origin, giữ đường dẫn `/` và quy tắc xoay ngang [11.7C](../phases/11.7C-landscape.md). Trên iPhone, hướng dẫn thêm ứng dụng từ Safari. Chỉ yêu cầu toàn màn hình sau khi người chơi chạm nút và trình duyệt hỗ trợ. Giữ giao diện desktop.

Safari và ứng dụng có thể dùng hai kho riêng. Tái sử dụng xuất, xác thực và xác nhận nhập JSON trước khi vào game. Giữ phiên bản save, khóa ghi và bản dự phòng. Không sao chép ngầm hoặc lưu dữ liệu nông trại vào cache tĩnh. Worker mới chờ phiên cũ kết thúc, tải lại HTML và các tệp có tên cố định khi cài để giữ đúng phiên bản. [QA và giới hạn trên máy thật](evidence/mobile-game-mode/README.md).

<a id="d179"></a>
### D179 · Cloud Save tùy chọn sau D178

Theo yêu cầu [Phase 16](../phases/16-cloud-save.md), cho phép một API cùng origin cho người chơi chủ động liên kết. Tiến trình game vẫn dựa trên IndexedDB, không cần mạng để ghi. Phần chơi độc lập với backend. Tách thông tin liên kết khỏi save v8 và tệp xuất. Không đưa dữ liệu này vào cache ứng dụng.

Dùng mã một lần đổi lấy quyền theo thiết bị. Private Blob kiểm tra ETag và phiên bản nông trại, phía máy kiểm tra revision trong giao dịch IndexedDB. Khi hai bên thay đổi, yêu cầu người chơi chọn, xác nhận và lưu bản còn lại. [Minh chứng](evidence/16/README.md).

<a id="d180"></a>
### D180 · Thẻ cá và ô chọn trên màn hình thấp

Ở bố cục mobile ngang cao tối đa 335 px, đặt ảnh cá cạnh tên. Khi có thêm chiều cao, dành chỗ cho tên rồi mới phân bổ phần ảnh. Nút vào Game Mode và liên kết nông trại theo độ dài nhãn. Các ô chọn trong Cài đặt giữ điều khiển HTML, dùng cùng mặt nút 32 px và vùng chạm 44 px. [Ảnh và kiểm tra](evidence/mobile-ui-fit/README.md).
