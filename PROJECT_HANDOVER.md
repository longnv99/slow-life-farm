# SLOW LIFE – Lakeside Farm Retreat

## D179 · Phase 16 · Cloud Save

[Liên kết bằng mã, vận hành và giới hạn](phases/16-cloud-save.md) · [QA](docs/evidence/16/README.md). Sau D178, JSON vẫn dùng được. Đồng bộ tự động chỉ sau khi chủ động liên kết. Giữ private Blob và biến máy chủ khi triển khai. Kiểm tra mức dùng Blob, đặc biệt khi có nhiều phiên chơi dài. Release PARTIAL cho phần thiết bị thật.

## D178 · PWA và Game Mode trên điện thoại

[Hướng dẫn iPhone, ảnh, clip và QA](docs/evidence/mobile-game-mode/README.md). Xuất JSON từ nơi đang chơi trước khi thêm Slow Life vào Màn hình chính. Nếu ứng dụng chưa có nông trại, nhập tệp ngay ở menu. Mở nông trại khi có mạng lần đầu để chuẩn bị chơi ngoại tuyến. Trước D179 hai kho chưa tự đồng bộ. Đã kiểm luồng chuyển, nâng cấp bộ nhớ đệm, mở lại và giao diện desktop trên Chromium. Development đạt trong phạm vi được giao. Release PARTIAL, còn thao tác cài, Tệp và vòng đời ứng dụng trên máy thật.

[D177 · Thường xuân Shamrock ở cửa sổ](docs/evidence/13.4/shamrock/README.md). Xem góc phải cửa kính từ hiên và góc trái khi ngồi cạnh radio. Giữ vị trí chậu, công tắc và dữ liệu lưu. Phần thiết bị thật còn lại cho phát hành.

## D175 · Phase 15 · Đà Lạt in Bloom

[Phạm vi BL-01–07](phases/15-dalat-in-bloom.md) · [Ảnh, QA và so sánh](docs/evidence/15/README.md). Từ hiên nhìn xuống bến, xem cột bên ghế, đi theo nhánh nhà kính hoặc kho. Cây nở theo lịch Đà Lạt. Vị trí, tương tác, save v8 và đồng hồ nông trại giữ nguyên. Development PARTIAL, Release UNVERIFIED. [D176 · Tối ưu hiển thị và tải](docs/evidence/15/optimization/README.md). Chủ dự án cho phép xét merge riêng với kiểm thử trên Cloud. Chưa xác minh P2 và điện thoại thật cho phát hành.

## D174 · Điều khiển nhà gỗ

Sau #59 trên `7014d0f`, [điều khiển trong nhà](docs/PLAYING.vi.md#trong-nhà-gỗ--phase-14) dùng bàn tay, công tắc thật trên tường và vạt rèm. Đã bỏ bảng phối màu, nhóm Cửa sổ và lối mở công cụ nông trại trong nhà. Không thay đổi save. [Bằng chứng và giới hạn](docs/evidence/14/direct/README.md) theo CAB-01, 02, 08, 11. Development PARTIAL, Release UNVERIFIED. Giữ các gate trước.

## D173 · Phase 14 · Cabin Overhaul

[Phạm vi](phases/14-cabin-overhaul.md) · [Hướng dẫn](docs/PLAYING.vi.md#trong-nhà-gỗ--phase-14) · [Kiểm thử, video và so sánh](docs/evidence/14/README.md). Nền `27636e7`. Development PARTIAL, Release UNVERIFIED. Chủ dự án yêu cầu QA có lọc trong phiên này. Không dùng số đo SwiftShader để duyệt GPU.

[World v8](docs/TECHNICAL.md#world-v8) đọc các bản cũ, giữ mã album và kiểm tồn kho cá. Xuất tệp từ bản cũ trước khi chơi nếu cần quay lui. Tệp nông trại không mang theo ảnh cục bộ và lựa chọn màu trên thiết bị. Cần kiểm điện thoại thật, báo thức khi trình duyệt hạn chế hẹn giờ, âm thanh và chuyển động camera ở tốc độ thực. Giữ gate 12B và các tồn đọng trước.

## D172 · Fishing Overhaul & Cabin Aquarium

Sau PR #57, [chuyển động cá](docs/evidence/fishing-c/motion/README.md) dùng hướng đầu, nhịp lướt riêng và tránh nhau trước khi chạm. Để xem rõ, chọn cá vàng trong đàn đông trên Low rồi xem đàn neon, betta, cá chuột, cá đuối và cá rồng cùng bể. Trạng thái bơi chỉ tồn tại khi dựng hình. Cần thử 20 con trên điện thoại thật.

Sau PR #56, [bể 300 điểm và tối đa 20 cá](docs/evidence/fishing-c/capacity/README.md) nhận mọi loài theo tổng điểm và số con. Kích thước bể giữ nguyên, cá lớn tự thu khi hiển thị. Nếu cần quay về bản cũ, giữ bản xuất trước khi thả đàn mới.

[Hướng dẫn và công thức](docs/FISHING.md) · [Ảnh, số đo và kiểm thử](docs/evidence/fishing-c/README.md) · [Thay đổi save](docs/TECHNICAL.md#world-v7). Nền `0cb1862`. Dùng tay không nhắm kính cạnh sofa rồi nhấn E hoặc chạm Tương tác. Chọn **Quản lý cá** để thả một cá thể từ túi vào bể hoặc lấy ra. Mở **Nhật ký → Cá** để kiểm mã, dạng và kỷ lục. Cá chưa rõ dạng của save cũ vẫn dùng được ở bếp và quầy.

Đã triển khai và tự rà trong phạm vi được giao. Giữ bản xuất cũ trước khi chơi nếu cần quay lại phiên bản đọc v6. Chỉ QA có lọc trong phiên này. Development Acceptance và Release Acceptance PARTIAL. Cần chủ dự án xem hình, thử nhịp kéo và xác minh GPU thật trước phát hành. Bàn giao qua PR, giữ nguyên các quyết định trước.

[Nhật ký cá đã rút gọn](docs/evidence/fishing-c/journal/README.md) theo phản hồi trên PR #56. Chọn ảnh để xem biến thể hoặc mở Gần đây để xem các lượt câu.

[Ảnh bể, quản lý và số đo cập nhật](docs/evidence/fishing-c/reef/README.md) · [So hình cũ và mới](docs/evidence/fishing-c/review.html). [Bản thử Blender](docs/evidence/fishing-c/blender/README.md) dùng lưới mới cho neon 07.1–07.3, Shubunkin 10.5 và Betta 17.8 trong bể, trên tay và ảnh đại diện. [Đợt hoàn thiện](docs/evidence/fishing-c/school/README.md) đưa 85 dạng còn lại sang Blender, gồm cả các loài chỉ câu được ngoài hồ. [So sánh từng mẫu và bể 20 con](docs/evidence/fishing-c/school/review.html). Xem [cách dựng và xuất lại](docs/ASSET_MANIFEST.md#d172--bể-thủy-sinh-c-và-cá).

## D171 · 13.6 · Rustic Wood & Signage Overhaul

[Phạm vi](phases/13.6-rustic-wood-signage.md) · [Ảnh, QA và chi phí](docs/evidence/13.6/refinement/README.md). Nền `3fb9e9a` sau PR #53. Mở review.html trong thư mục bằng chứng để so chữ ban đêm, đai cột và dây trên Low, lớp gỗ mộc ở chuồng với lan can bào mịn. Đã đối chiếu cả bốn ảnh mẫu. Bằng chứng trước lần rà PR #54 ở [bản đầu](docs/evidence/13.6/README.md). [Lượt sửa trụ đèn](docs/evidence/13.6/dock-lamp/README.md) thay thế các góc cũ có đèn cuối cầu. Chỉ targeted và QA hình kể cả bước D. Development Acceptance và Release Acceptance PARTIAL. Dừng ở PR chờ duyệt.

## D170 · 13.5 · Bản sửa PR #53

[Video và QA](docs/evidence/13.5/fixes/README.md) trên nhánh hiện tại từ `5366809`. Khi xem lại, chú ý hai tâm sóng ở giây thứ 9–10, cá đổi hướng sát bờ và cần vẫn được chọn sau khi hủy. Giữ Development Acceptance PARTIAL và Release Acceptance PARTIAL.

## D169 · 13.5 · Realistic Fishing Water & Interactive Fishing HUD

[Phạm vi](phases/13.5-fishing-water-hud.md) · [Ảnh, video và QA](docs/evidence/13.5/README.md). Nền `7630212`. Đối chiếu gợn ở phao, hướng nước bắn, vệt sát bờ và tiến trình hồ nhỏ. Dữ liệu câu, điều khiển, quyết định giữ/thả và world v6 không đổi. Chỉ chạy targeted cho cả bước D. Development Acceptance và Release Acceptance PARTIAL, dừng ở PR chờ duyệt và kiểm máy thật.

## D167 · 13.4 · Cozy Lantern & Outdoor Lighting Overhaul

[D168 · Cập nhật PR #52](docs/evidence/13.4/fixes/README.md). Gốc sửa `a7aced8`. Ngắm bầu đèn bằng chuột hoặc cảm ứng, so góc ghế mặc định trên High và Low, kiểm đường qua chậu và bầu trời trong Creative. 13 ca targeted đạt. Chờ duyệt ảnh, thiết bị thật chưa xác minh.

Gốc `80a7843` sau PR #50. [Cách xem hai mẫu đèn và Window Ivy](phases/13.4-cozy-lantern.md) · [So sánh ảnh, số đo và giới hạn](docs/evidence/13.4/README.md). Đổi phần vẽ ba cột đèn có công tắc. Năm đèn dầu trang trí theo trời và cây ở góc trái cửa nhìn ra hồ không thêm tương tác hay dữ liệu lưu.

Chỉ chạy targeted theo yêu cầu, 9 ca unit đạt. Đề nghị duyệt độ rõ của bóng Edison, ánh đèn dầu, chuyển động và khung cửa ở vị trí nghe radio. Cần kiểm chi phí trên GPU và điện thoại thật trước phát hành. Development Acceptance PARTIAL, Release Acceptance PARTIAL. Chưa merge hay triển khai.

## D166 · 13.3 · Living Nature & Random Moments

Gốc `e7262ea` sau PR #48. [Hướng dẫn quan sát](phases/13.3-living-nature.md) và [kết quả, chi phí, ảnh và clip](docs/evidence/13.3/README.md). Đom đóm, cầu vồng, bướm, chim, sao băng và sương bình minh dùng vòng lặp của cảnh. Không đổi world v6, album, kinh tế hay điều khiển. Rời phiên sẽ bốc lại lịch, đổi mức đồ họa vẫn giữ lịch.

Chỉ kiểm phần thay đổi theo yêu cầu. Chờ duyệt mỹ thuật và độ tự nhiên của chuyển động. Cần kiểm độ mượt, âm thanh và bộ nhớ trên máy thật trước khi kết luận hiệu năng. Giữ nguyên các gate PARTIAL cũ. Chưa merge hoặc phát hành.

[Điều chỉnh gợn mưa trên PR #50](docs/evidence/13.3/rain/README.md). Đã sửa sai lệch cao độ 48 cm và nối gợn với vệt mưa thật. 17 ca targeted đạt. Chờ duyệt chuyển động trên hồ.

[Gió mạnh trên hồ](docs/evidence/13.3/rain/wind/README.md). Sóng, gợn mưa, bọt ở đỉnh và phao câu dùng cùng mặt nước. Đạt 30 ca targeted. Chờ duyệt chuyển động ở 20 m/s và đo GPU thật.

## D165 · 13.2 · Instant Camera & Memory Album

Từ `3df3471` sau PR #47. [Tính năng](phases/13.2-instant-camera.md) và [bằng chứng, lệnh QA, giới hạn](docs/evidence/13.2/README.md). Giữ world v6, nhận bản cũ và thêm `albumId` vào metadata lúc ghi. Ảnh trong IndexedDB riêng. Khi đổi hoặc khôi phục hồ sơ cần giữ đúng liên kết. Các điểm tích hợp chính là [Lake](src/render/Lake.tsx), [vòng đời máy ảnh](src/ui/memories/Memories.tsx), [tư thế tay](src/render/instantRig.ts) và [kho ảnh](src/memories/store.ts). Không bật giữ bộ đệm WebGL. Chỉ QA luồng bị tác động, chờ review và kiểm điện thoại thật.

[PR #48 · Cập nhật album](docs/evidence/13.2/album-update.md). Giữ IndexedDB v1. Sau khi xóa, số ảnh có thể nhỏ hơn chỉ số ô cuối. Đọc khóa cuối để tính số trang và đối chiếu ID khi sửa, gỡ hoặc xóa. Không cắt album cũ vượt 100 ảnh.

## D164 · 13.1 · Black Cat Companion

Nhánh `feature/13.1-black-cat-companion` từ `bfc2f5f` sau PR #45, hướng tới v1.1.0. [Cách chơi](phases/13.1-black-cat-companion.md) · [Góc nhìn, clip, QA, chi phí và giới hạn](docs/evidence/13.1/README.md). Dùng bàn tay gặp mèo ở hiên. Theo lựa chọn mới của chủ dự án, [Bug](docs/ASSET_MANIFEST.md#131--bug) là mèo mướp cam do Slow Life dựng từ đầu trong Blender. Cả ba mức chi tiết dùng chung bản đồ lông và bộ xương 50 khớp. [Tiếng meo và ngáy](src/audio/catVoice.ts) dùng chung một tệp. Độ mở hàm theo thời gian phát, lúc ngủ tiếng ngáy theo chuyển động ngực. Bước chân theo quãng đường thực đi trên mặt đất. Khi chỉnh tư thế nằm, đối chiếu [dữ liệu chuyển động](src/render/cat/motion.json) với điểm chạm của bàn tay trên ghế. Từ 40/100 có thể nhận nuôi và đổi tên gợi ý Bug. [Bảng chăm sóc](src/ui/Companion.tsx) chỉ hiện phần đặt tên và nhận nuôi khi đủ thân thiết. Để cửa mở cho mèo nếu ngồi trong nhà khi mèo ở ngoài. Ghế chỉ hiện nút vuốt khi mèo đã yên vị. Radio, trà và góc nhìn dùng điều khiển cũ.

[Hotfix sau PR #46](docs/evidence/13.1/arrival.md) từ `main` tại `57f89cd`. Giữ kiểm tra cả đoạn khi đi sát góc vật cản. Lời gọi đang diễn ra chuyển sang ghế khi người chơi ngồi xuống.

[Chuông vòng cổ](docs/evidence/13.1/collar.md) dùng quãng đường thực của Bug và hai mốc bật chân, tiếp đất. Giữ riêng phạm vi nghe chuông 6 m để nghe mèo chạy đến từ hiên. Trong cabin, chuông đi qua kênh hiệu ứng trực tiếp. Ngoài hiên, âm lượng còn phụ thuộc cửa và vị trí người nghe.

[PR #47 · Rải hạt bằng tay](docs/evidence/13.1/hand-feed.md). Trong `Lake.tsx`, cập nhật mèo trước để lấy điểm vuốt, sau đó cập nhật bàn tay rồi mới đặt hạt. [Kibble](src/render/cat/kibble.ts) giữ điểm thả riêng cho từng hạt khi quay nhìn và cho biết lúc hạt đầu chạm đất. [Âm thanh bữa ăn](src/audio/catMeal.ts) dùng mốc đó cho tiếng rơi và dùng chung [nhịp hàm](src/companion/voice.ts) cho năm tiếng nhai.

[Hotfix PR #46](docs/evidence/13.1/hotfix.md) xử lý cửa kẹt ở 57,87%, gọi mèo ở bến và khôi phục quan hệ khi giao dịch kho không lưu được. Khi sửa Pause trên điện thoại, giữ nền nút 36 px trong vùng chạm 44 px. Trong cabin, tiếng mèo dùng SFX trực tiếp. Bộ đệm rừ rừ dùng lại trong cùng phiên âm thanh. Giữ world v6.

[Bốn hoạt động khi nghỉ](docs/evidence/13.1/habits.md) dùng [thời lượng chung](src/companion/habits.ts) cho AI và [chuyển động](src/render/cat/habits.ts). Bug ngáp, liếm chân rửa mặt, nhào đệm trước khi ngủ và vươn vai khi thức dậy. Giữ động tác duỗi dài trên sàn để tránh khay và đầu gối. Kiểm khoảng cách lưỡi, chân và má nếu sửa tỉ lệ đầu. Các động tác này nằm trong game, clip dùng cùng lưới và khớp với game.

Đọc world v6 của v1.0.0 bằng cách thêm quan hệ mặc định khi thiếu. Bộ đọc v1.0.0 cũ không hiểu dữ liệu mới, hãy giữ tệp xuất cũ nếu cần quay lại. Không có phạt vắng mặt. Deployment, phiên bản và các gate cũ không thay đổi. Development Acceptance chờ review phần 13.1. Release Acceptance PARTIAL. Cần đối chiếu tai nghe, cảm ứng, bàn phím và chi phí khung hình trên máy thật trước phát hành.

## D163 · v1.0.0 · First web release

Base `2e58c59` after PR #44. [Release notes and QA limits](docs/releases/v1.0.0.md) · [English README](README.md) · [Vietnamese player guide](docs/PLAYING.vi.md). The owner approved release with the stated QA limits. Keep the save format at world v6 and track outstanding hardware checks separately.

## D162 · 11.7G · Thư gửi Zuly

Từ `ab7c574` sau PR #43. Ba đoạn thư theo 11 ngôn ngữ, giữ nguyên lời đề tặng và nét ký. [Ảnh và năm ca kiểm tra](docs/evidence/11.7g/README.md). Sẵn sàng review phần thiệp, chưa kiểm trên điện thoại thật.

## D161 · 11.7F · The Last Tram

Từ `c4edab0` sau PR #42. Chạm nốt nhạc ở màn hình chính để phát The Last Tram. Quả địa cầu mở bộ chọn ngôn ngữ. Giữ nguyên radio và bản lưu. [Clip có tiếng, ảnh và 8 ca kiểm tra](docs/evidence/11.7f/README.md). Sẵn sàng review trong phạm vi menu. Release PARTIAL, còn kiểm thiết bị thật. Lỗi TypeScript ở Garden đã có trên nhánh gốc.

## D160 · 11.7E · A little world for Zuly

Từ `c9ff83b` sau PR #41. Chữ ký trên menu mở thư theo mẫu đã duyệt. [Ảnh, clip và QA targeted](docs/evidence/11.7e/README.md). Đủ điều kiện review trong phạm vi Main Menu. Release PARTIAL, chưa kiểm trên điện thoại thật.

## D159 · 11.7C · Mobile Landscape Only

Từ `b680f25` sau PR #39. Điện thoại chơi ngang từ menu đến khi vào nông trại. [Chuẩn QA các phase sau](docs/QUALITY_ASSURANCE.md#mobile-landscape) thay yêu cầu tối ưu gameplay dọc trên điện thoại. Giữ camera 11.7B và Mobile V3.3. [Bằng chứng và giới hạn](docs/evidence/11.7c/README.md) · Release PARTIAL, còn đối chiếu trên máy thật.

## D158 · 11.7B · Window Seat Immersion

Từ `main` tại `90e1aa8` sau PR #38. Một góc nhìn thứ nhất từ ghế, quần jeans khi cúi, gối tựa và khay trong tầm với. Cách nghe nhạc và dữ liệu lưu giữ nguyên. [Ảnh, QA targeted và phần chưa kiểm](docs/evidence/11.7b/README.md) · [Hướng dẫn](phases/11.7-lakeside.md). Release PARTIAL, còn đối chiếu trên điện thoại thật.

## D156 · Góc nhìn ghế và lần đầu ngắm radio

Từ `0a4568c` sau PR #37. D158 thay thế cách chuyển góc của D156 và D157. [Kết quả targeted và ảnh](docs/evidence/11.7/seat.md) · Release PARTIAL. Cần đối chiếu lần lia đầu trên điện thoại thật. Giữ nguyên save, playlist và các gate khác.

## D155 · Hotfix sau PR #36

Từ `2615e33`, phiên `seat117` sửa thao tác ngồi trên điện thoại, màn chờ vào game và chi phí xoay camera. [Ảnh và QA targeted](docs/evidence/11.7/hotfix.md) · Release PARTIAL. Chưa xác minh độ mượt trên thiết bị thật. Giữ nguyên save, playlist và các gate đang mở.

## D154 · 11.7 · Radio ven hồ

[Hướng dẫn playlist](phases/11.7-lakeside.md) · [Kết quả từng lượt](docs/evidence/11.7/README.md) · [Ảnh thật](docs/evidence/11.7/review.html)

Nhánh `codex/11-7-lakeside-relaxation` từ `25c9739`, phiên `lake117`. Đã triển khai A–D. Bản phát hành để `public/music/playlist.json` rỗng đến khi có bài chính thức. Ngồi ghế cửa sổ để nghe thiên nhiên, mở radio, nhấp trà và ngắm hồ. Không thay economy, schema hay cơ chế lưu thế giới. PR #36 đã sửa thứ tự ngẫu nhiên khi tắt lặp, phím gán lại và góc nhìn mặt hồ. 9 unit và 3 ca Chromium targeted qua, gồm hành trình liên tục từ giường ra hiên trên Mesa. Còn kiểm lại hành trình liên tục trên trình duyệt có GPU, âm thanh trên thiết bị, playlist chính thức và các mục D149–D153. Development đạt phạm vi sửa của PR #36. Release PARTIAL. Chưa merge hoặc deploy.

## D153 · 11.6B · Water & Feed

[Final refinement](docs/evidence/11.6b/final/README.md) · Đá ven hồ, hạt Low và phản chiếu. PR #34.

[Ảnh cùng góc và QA](docs/evidence/11.6b/README.md) · T1/P0 targeted theo yêu cầu. Chỉ sửa renderer chuồng. Không đổi dữ liệu save hoặc trạng thái nghiệm thu phát hành.

## D151 · PR #32 · 11.6 Final Refinement

[Plan](phases/11.6-i18n.md) · [QA](docs/evidence/11.6/refinement/README.md) · [Queue](docs/evidence/11.6/refinement/hardware-mali116.json)

QE4tsL tại 4c1cd6c · T3/P1 garden, 93 strategy, 693 unit, typecheck, lint và build qua. Trên 192 ca có 61 PASS, 3 FAIL, 96 DEFERRED_HARDWARE và 32 UNVERIFIED. REL-01 thời tiết PASS (59834 ms). Giữ PB-02, P08, PA-01 tại walk 12 giây, J03, PA02-01, REL-02 và Pending Hardware QA của D149. Cần kiểm các màn và câu động còn lại, font trên máy thật, trợ năng và P1. Development và Release PARTIAL. Tiếp tục trên codex/phase-11-6-i18n, phiên mali116. Chưa merge, deploy hay mở 12B.

## D150 · 11.6 · 28/12/2026

[Plan](phases/11.6-i18n.md) · [Bằng chứng](docs/evidence/11.6/README.md) · [Queue](docs/evidence/11.6/hardware-mali116.json)

Nhánh codex/phase-11-6-i18n, base f4c58a8, phiên mali116. Delta P4MQdn tại e1799e2 · 93 strategy và 548 unit qua. Chromium có 60 PASS, 4 FAIL, 93 DEFERRED_HARDWARE, 0 UNVERIFIED. P1 garden chờ GPU. Dùng test:report và kiểm checkpoint trước delta. Sau e1799e2 chỉ cập nhật hồ sơ. Cần kiểm REL-01, dịch và câu ghép, giao diện trong game, máy thật và P1. Giữ toàn bộ D149, tách queue theo nguồn. Development Acceptance PARTIAL và Release Acceptance PARTIAL. Chưa Ready, chưa merge, chưa deploy, chưa mở 12B.


## D149 · [PR #31](https://github.com/longnv99/slow-life-farm/pull/31) · 27/12/2026

[Hotfix và bàn giao](docs/evidence/11/hotfix/README.md) · [12A cá nhân](docs/evidence/12A/README.md) · [Queue đúng nguồn](docs/evidence/11/hotfix/hardware-cloud11.json)

- 833eced, cloud11, base 688d6c3. Auto 60/50 FPS giả lập giảm 8 → 2 lần đổi trong 180 s. Đã sửa vòng đời vật cầm khi đổi mức. D ddN8nc có 686 unit, 61 Chromium PASS và 3 FAIL walk. Cả 187 trạng thái khớp D148.
- **Development Acceptance PARTIAL** · Đủ điều kiện review phát triển cá nhân theo D85. PR_PENDING_EXTERNAL cho trạng thái Ready. **Release Acceptance PARTIAL** · PB-02, P08, PA-01, J03 và thiết bị vẫn chờ. 12B hoãn. Không merge, deploy hoặc publish.
- Resume trên phase/11-cloud-optimization. Kiểm SHA, test:report phiên cloud11 và checkpoint mở trước delta, workers 1. Sau 833eced chỉ đổi hồ sơ. Dùng queue D149 khi nguồn khớp. Giữ các bản cũ để tra cứu.

## D148 · PR #31 · 27/12/2026

[Báo cáo tổng hợp](docs/evidence/11/README.md) · [187 ID](docs/evidence/11/matrix.md) · [12A và backup](docs/evidence/12A/README.md)

- **Development Acceptance PARTIAL** · Một lượt D veDSuB, T3/P3 từ 688d6c3 đến b39f0dc. 92 strategy, 678 unit, 61 Chromium qua, ba FAIL walk giữ nguyên. Có thể thử cá nhân với bản sao trên hồ sơ khác. Không đóng gate hoặc chuyển Ready.
- **Release Acceptance PARTIAL** · 91 DEFERRED_HARDWARE và 32 UNVERIFIED. [Queue 129 ID](docs/evidence/11/hardware-cloud11.json) kèm P3. Trước nghiệm thu cần xử lý ba walk, J03, thiết bị, soak, playtest và quyền phân phối. 12B hoãn. Không merge, deploy hoặc publish.
- Khi tiếp tục kiểm SHA và test:report phiên cloud11. Sau thay đổi dùng plan delta và giữ checkpoint mở. Chỉ tài liệu thay đổi sau D. Giữ mọi nguồn cũ tách biệt.


## Bàn giao dự án · Development Kit v1.1 · 27/12/2026

### D147 · Final QA · PR #30

[Quyết định](docs/DECISIONS.md#d147) · [Điều tra và hướng dẫn kiểm](docs/evidence/10.5/final/README.md) · [Ma trận D146 → D147](docs/evidence/10.5/final/matrix.md)

- **Development Acceptance · PARTIAL.** Từ `1245b29`, nhánh `phase/10.5-accessibility`, phiên `access105`. Đã tách ca hết giờ ở D146, 6/6 PASS. 673 unit và 58 ca Chromium qua gồm 56 dùng lại từ 00xjnR. Theo dõi hai ca UI-04 trượt trong lô đầu, qua khi đối chứng. Đủ để review phần độc lập. Dừng tại [#30](https://github.com/longnv99/slow-life-farm/pull/30).
- **Release Acceptance · PARTIAL.** [Queue đúng đầu vào D147](docs/evidence/10.5/final/hardware-access105.json) có 97 ca. [Giữ tại 11](phases/11-qa.md#access105) ba FAIL walk, J03, P2 inventory, kiểm thiết bị và người chơi. Không gộp nguồn D145 và D146. Chưa đóng gate 10 hoặc mở 11.

### D146 · Final Hotfix · PR #30

[Quyết định](docs/DECISIONS.md#d146) · [Ảnh, clip, J03 và lệnh](docs/evidence/10.5/hotfix/README.md) · [Đối chiếu D145](docs/evidence/10.5/hotfix/matrix.md)

- **Development Acceptance · PARTIAL.** Tiếp tục `phase/10.5-accessibility` từ `d94217e`, phiên `access105`. SaveAlert giữ Tab/Shift+Tab và trả focus an toàn, kể cả đổi phím. Chromium Cloud kiểm cả hủy ghi, khóa thẻ, cá chờ, fallback và U03. U03 hết 60 s, giữ FAIL mở ngay tại PR. Đã gỡ thử nghiệm thay cách chờ của test. 673 unit, 1 PASS Chromium, 51 CACHED_PASS, 4 FAIL và 91 hoãn. Chưa đề nghị Ready for Review.
- **Release Acceptance · PARTIAL.** Chuyển [queue đúng bản D146](docs/evidence/10.5/hotfix/hardware-access105.json) khi có máy thật. Giữ queue D145 riêng. [Nghĩa vụ chưa thực hiện](phases/11-qa.md#access105) gồm PB-02, P08, PA-01, P2 và J03. Dừng tại [PR #30](https://github.com/longnv99/slow-life-farm/pull/30), chưa merge hay mở 11.

### D145 · Accessibility & Interaction Polish · Gate 10

Chủ dự án duyệt merge [#29](https://github.com/longnv99/slow-life-farm/pull/29) tại `29e6056`, chỉ mở phần độc lập 10.5 theo [D85 và D145](docs/DECISIONS.md#d145). Nhánh `phase/10.5-accessibility`, session `access105`. [Hướng dẫn thử và so với 10.0](docs/evidence/10.5/README.md) · [Ảnh và clip](docs/evidence/10.5/review.html) · [Gate tích lũy từ 57d690f](docs/evidence/10.5/gate.md).

- **Development Acceptance · PARTIAL.** Menu chỉ phím, quay lại từng lớp, báo trùng, phản hồi im lặng, Tạm dừng 200%, số ô Túi trên HUD rộng. Rung thiết bị nằm ở Cài đặt → Chuyển động. Giữ Cozy Soft Glass, Mobile V3.3, P13, luật và world v6. Settings v1 cũ đọc được. [50 PASS Chromium, 3 FAIL, 91 hoãn](docs/evidence/10.5/matrix.md). 673/673 unit, 13/13 ca toàn vẹn qua.
- **Release Acceptance · PARTIAL.** Giữ [97 ca máy thật và P2 inventory](docs/evidence/10.5/hardware-access105.json), PB-02, P08, PA-01 tại walk 12 s và [các nghĩa vụ trước](phases/11-qa.md#access105). Cần đối chứng trên GPU thật, thiết bị, trình đọc màn hình và playtest. Chưa duyệt merge 10.5. Dừng ở PR, không triển khai 11.

### D144 · Khoảng chạm trên PR #29

Sau `dc05363`, sửa bảng chăm sóc chồng điều khiển khi đảo tay. [Ảnh và sơ đồ](docs/evidence/10.4/cards/review.html) · [Đo DOMRect, hit-test và QA](docs/evidence/10.4/cards/qa.md). 360 cấu hình qua trên Chromium cảm ứng giả lập. 597 unit, 47 PASS Chromium, 3 FAIL walk, 91 hoãn.

Development và Release PARTIAL. [11](phases/11-qa.md#mobile104) giữ riêng [queue D144](docs/evidence/10.4/cards/hardware-mobile104.json), D143 và các nghĩa vụ trước đó. Đã duyệt và merge #29. D145 thay điểm dừng này.

### D143 · 10.4 · Điều khiển cảm ứng

Chủ dự án mở phần độc lập theo D85 sau merge #28 tại `565c463`. [Cách thử và phạm vi](docs/evidence/10.4/README.md) · [Ảnh và video](docs/evidence/10.4/review.html) · [QA, giới hạn và queue](docs/evidence/10.4/qa.md). Dùng Cài đặt → Điều khiển → Bố cục cảm ứng để thay cỡ và vị trí từng cụm, đảo tay và đặt lại. Giữ Mouse Look, Mobile V3.3 A, world v6 và đường lệnh chung.

Development và Release PARTIAL. Sau sửa UI-01, [44 PASS Chromium, 3 FAIL walk, 91 hoãn](docs/evidence/10.4/matrix.md), 597/597 unit. [Phase 11](phases/11-qa.md#mobile104) giữ riêng các nguồn, gồm D140–142, lỗi walk, PA02-01, P2 porch, kiểm tương tác và thiết bị thật. Chờ chủ dự án duyệt, dừng tại PR 10.4. Không mở 10.5.

### D142 · 10.3 · Final Refinement trên PR #28

Áp dụng [Self Review & Final Refinement](AGENTS.md) trong A–E và D108 cho mọi phase theo [D142](docs/DECISIONS.md#d142). Đã sửa dự báo gộp chồng cá, giao dịch kế tiếp, focus bếp, hàng cuối Mở rộng và nút khóa. [Rà soát UI-03](docs/evidence/10.3/final/README.md) · [Ảnh và clip](docs/evidence/10.3/final/review.html) · [QA và queue đúng nguồn](docs/evidence/10.3/final/qa.md).

Development và Release PARTIAL. 40 PASS Chromium, PB-02, P08 và PA-01 FAIL, 90 ca hoãn. Ở Phase 11 cần đối chứng phần cứng và các lỗi đã giữ theo quyết định chủ dự án. Không thay thế hàng đợi D140 và D141. Đã merge #28 tại `565c463`. D143 chỉ mở phần độc lập của 10.4.

### D141 · 10.3 · Gameplay UI

Chủ dự án duyệt tích hợp #27, mở riêng 10.3 theo D85 trên `44a9291`. [Quyết định](docs/DECISIONS.md#d141) · [UI-03 và luồng hủy](docs/evidence/10.3/README.md) · [Ảnh và clip](docs/evidence/10.3/review.html) · [QA, lệnh và phần còn thiếu](docs/evidence/10.3/qa.md). Túi/kho, quầy, kết quả cá, luống, đàn, sổ, bếp, kệ và lưu dùng lại domain. Giữ world v6 và P13.

Development và Release PARTIAL. D qua 529 unit, 87 selector và 36 ca Chromium, gồm 13/13 toàn vẹn dữ liệu. PB-02, P08, PA-01 tiếp tục FAIL, 90 ca hoãn. Kiểm lại [theo từng ca](docs/evidence/10.3/matrix.md) ở Phase 11 cùng P1 inventory và máy thật. Giữ [D140](docs/evidence/10.2/final/qa.md) và hàng đợi cũ theo đúng nguồn. Dừng sau 10.3, chờ chủ dự án duyệt bước kế tiếp.

### D140 · 10.2 · Tinh chỉnh PR #27

[Quyết định](docs/DECISIONS.md#d140) · [QA, 11 ca cũ và lệnh máy thật](docs/evidence/10.2/final/qa.md) · [Ảnh và clip](docs/evidence/10.2/final/review.html). Development và Release PARTIAL. 647 unit, 86 selector, 32 Chromium đạt (17 PASS, 15 CACHED_PASS), 3 FAIL walk và 1 FAIL khi đo nút Hiện giao diện, 90 hoãn. Giữ cổng cũ, không gộp queue khác nguồn. Phase 11 kiểm lại hành trình PB-02, P08, PA-01, P1 inventory, quyền chuột, thời lượng H17, lưu và cảm ứng trên thiết bị thật. Chưa mở 10.3.

### D139 · 10.2 · UI-02

[Quyết định](docs/DECISIONS.md#d139) · [Mở phiên và lựa chọn dưới khóa chuột](docs/evidence/10.2/README.md) · [Ảnh và video](docs/evidence/10.2/review.html). D85 mở bước trên 975ae53. Development PARTIAL. T2 Extended đạt 644/644 unit. Chromium đạt 24 ca, 11 FAIL hết giờ đã từng FAIL ở D137, 90 DEFERRED_HARDWARE. Queue riêng 104 ca, 17 ưu tiên và P1 inventory.

Release PARTIAL. [Hồ sơ D108](docs/evidence/10.2/qa.md) ghi các lỗi, phần chưa xác minh và lệnh đối chứng Phase 11. Giữ các kết quả và queue cũ độc lập. Chờ duyệt runtime. Dừng trước 10.3.

### D138 · 10.1A · Hotfix chuyển cảnh #26

[QA 6cd88e3](docs/evidence/10.1A/hotfix/README.md) · Đã sửa nhận nhầm lỗi cấp quyền giữa hai cảnh, 19 ca mới đạt trong 92 ca mô phỏng P13. Development và Release vẫn PARTIAL. Giữ nguyên 24 FAIL và các nghĩa vụ máy thật dưới đây. Dừng tại #26.

### D137 · 10.1A · Tinh chỉnh sau review #26

[PR #26](https://github.com/longnv99/slow-life-farm/pull/26) · [Hồ sơ cuối](docs/evidence/10.1A/final/README.md) · [Quyết định](docs/DECISIONS.md#d137). Trên e16035b, sửa nhả quyền muộn sau khi hủy cảnh, mất click khi nhả phím, nhấp lại sau Esc và lời nhắc đè thẻ HUD. Giữ Kéo mặc định và Mobile V3.3.

**Development Acceptance · PARTIAL.** 518 unit đạt. Chromium 10 PASS, 24 FAIL, 87 DEFERRED_HARDWARE. Ba ca UI-01A Cloud đều hết giờ trong D. [Điểm dừng và đối chứng](docs/evidence/10.1A/final/regression.md). Chờ chủ dự án đánh giá, chưa mở 10.2.

**Release Acceptance · PARTIAL.** [Hàng đợi sau sửa](docs/evidence/10.1A/final/hardware.md) có 111 ca, 30 ưu tiên. Bảo toàn bản cũ, đối chiếu theo ID. Giữ P1 porch, thiết bị thật và mọi nghĩa vụ Phase 11 trước đó.

### D136 · 10.1A · Mốc trước review

Từ main `07e4f9b` sau khi chủ dự án duyệt và merge #25, giao riêng 10.1A theo D85 và D118. [Cách dùng, kiểm thử, chi phí và bàn giao](docs/evidence/10.1A/README.md) · [Quyết định](docs/DECISIONS.md#d136). Nhìn tự do là lựa chọn theo máy. Kéo vẫn là mặc định. Không thay world v6, mô phỏng, đồ họa hay bố cục touch.

**Development Acceptance · PARTIAL.** Đã triển khai điều khiển và kiểm phần độc lập. [QA](docs/evidence/10.1A/tests.md) · 456 unit và ba ca UI-01A Cloud đạt. Chromium 26 PASS, 8 FAIL, 87 DEFERRED_HARDWARE. Hàng đợi 98 ca và P1 porch. Giữ các FAIL trước và sau thay đổi. Dừng ở nhánh review 10.1A, không mở 10.2.

**Release Acceptance · PARTIAL.** Cần đối chứng chuột vật lý, Chrome và Edge trên Windows, Iris Xe, thiết bị lai và cảm ứng theo [hồ sơ QA](docs/evidence/10.1A/README.md). Giữ những hàng đợi, điều kiện và mốc Phase 11 trước đó.

### D135 · 10.1 Mobile V3.3 · Đã merge

[PR #25](https://github.com/longnv99/slow-life-farm/pull/25) · [Đối chiếu](docs/evidence/10.1/mobile-v33/final/review.html) · [QA bản 0a47674](docs/evidence/10.1/mobile-v33/final/README.md). Chromium 28 PASS · 2 FAIL · 44 BLOCKED_ENVIRONMENT · 42 DEFERRED_HARDWARE · 0 UNVERIFIED. Development và Release đều PARTIAL. Đã merge vào main tại `07e4f9b`. Hai lỗi walk có đối chứng main. Giữ QA máy thật trong checklist Phase 11.

PR #24 đã merge vào main ở `a4fa9a3`. [Thiết kế và runtime](docs/evidence/10.1/mobile-v33/review.html) · [QA, hàng đợi và hướng dẫn thiết bị](docs/evidence/10.1/mobile-v33/README.md) · [D135](docs/DECISIONS.md#d135). Chỉ cập nhật giao diện mobile và responsive, giữ world v6 và điều khiển. Không mở bước kế tiếp.

Sau fe7f962, thẻ luống căn lại nút đóng và chỉ hiện độ ẩm một lần. [Đối chiếu, QA và hàng đợi mv33plot](docs/evidence/10.1/mobile-v33/plot/README.md). Giữ hai lỗi di chuyển PB-02 và P08.

Sau 229f127, các nút trên thẻ cây, hộp xác nhận nhổ và câu cá dùng biểu tượng ở giao diện gọn. [Ảnh và QA mới](docs/evidence/10.1/mobile-v33/actions/README.md) kèm hàng đợi mv33icons. PB-02 và P08 vẫn FAIL tại bước di chuyển.

**Development Acceptance · PARTIAL.** Đã triển khai phương án A với vùng chạm 44 px. Chủ dự án đã duyệt merge, giữ các phần còn thiếu trong QA.

**Release Acceptance · PARTIAL.** Giữ nghĩa vụ thiết bị thật và các lỗi chưa đóng của D134. Đưa hàng đợi hiện tại qua Iris Xe và kiểm Safari iPhone, Chrome Android ở Phase 11 hoặc trước phát hành.

### D134 · PR #24 · Final QA · Lịch sử trước merge

[Final QA](docs/evidence/10.1/refinement/final-qa.md) · [Browser](docs/evidence/10.1/refinement/browser.md) · [Hàng đợi hiện hành](docs/evidence/10.1/refinement/hardware-final24.json). Từ 96010ac chỉ đổi test và hồ sơ. Chủ dự án đã duyệt thiết kế. READY_WITH_DOCUMENTED_HARDWARE_RISKS.

**Development Acceptance · PARTIAL.** 25/28 ca Cloud PASS. PB-02, P08, PA-01 và hai ca P10 riêng dừng ở bước đi bộ. H17 touch giữa hai frame PASS, nhịp tự nhiên còn lỗi giao sự kiện muộn trên SwiftShader. Kiểm lại khi có GPU thật, đặc biệt kết quả giao dịch PB-02. Chưa phát hiện hồi quy gameplay. Giữ PR Draft, chưa tự nghiệm thu, merge, deploy hay mở 10.1A hoặc 10.2.

**Release Acceptance · PARTIAL.** 91 ID và P1 Inventory chờ phần cứng. Giữ các nghĩa vụ thiết bị và đo hiệu năng cho Phase 11 theo phạm vi được duyệt.

### D134 · PR #24 · Lịch sử tại 96010ac

**Development Acceptance · PARTIAL.** [Draft PR #24](https://github.com/longnv99/slow-life-farm/pull/24) trên `phase/10.1-ui-refinement`. Giữ thiết kế Cozy Soft Glass đã duyệt. So với c5f754e, đã sửa focus Pause, đồng bộ UI-01, tách Xem cây và Xem đất khỏi lệnh tương tác, căn 11 vùng, xử lý lint lịch sử và sửa các kiểm thử phục hồi. [Sửa lỗi và đối chiếu](docs/evidence/10.1/refinement/stabilization.md) · [28 ca Cloud](docs/evidence/10.1/refinement/browser.md) · [63 cặp](docs/evidence/10.1/refinement/review.html). Chưa nghiệm thu 10.1. Không mở 10.1A, 10.2, merge hoặc deploy.

**Release Acceptance · PARTIAL.** Còn sáu FAIL thăm dò trên SwiftShader. [Hàng đợi mới](docs/evidence/10.1/refinement/hardware-stable24.json) giữ 91 ID và P1 Inventory cần máy thật. Không thay các mốc D126, D128, D133, D134 và P2 cũ. Giữ lịch sử bên dưới theo từng mốc.

### D134 · 10.1 Refinement · Mốc c5f754e trước sửa lỗi

**Development Acceptance · PARTIAL.** PR #23 đã merge trên main db77a5c. [D134](docs/DECISIONS.md#d134) thay phạm vi chờ của D133 theo D85. [63 cặp](docs/evidence/10.1/refinement/review.html) · [Tái hiện](docs/evidence/10.1/refinement/matrix.md) · [D108](docs/evidence/10.1/refinement/README.md). Kiểm trước khi duyệt bằng hồ sơ mới và hồ sơ có save. Mở Menu → Cài đặt → Chuyển động, vào game rồi thử Esc, I, chuyển kho, Tab, lưu và về menu. Nhánh phase/10.1-ui-refinement. Dừng ở Draft PR, tạm dừng 10.1A.

**Release Acceptance · PARTIAL.** UI-01 timeout và lint bằng chứng cũ còn FAIL. UI-02 targeted qua. Giữ [110 ID và P2](docs/evidence/10.1/refinement/hardware.json) riêng, máy thật UNVERIFIED đến 11. Không đóng gate hay mở phase mới.

### D133 · 10.1 trong game · Chờ duyệt tích hợp

**Development Acceptance** · Chủ dự án duyệt vòng 2 tại 1ac21a6 gồm D132 và giao riêng tích hợp từ 89eb5eb theo [D133](docs/DECISIONS.md#d133). PR #21 và #22 đã merge. [Ảnh thực tế](docs/evidence/10.1/implementation/review.html) và [kiểm thử, chi phí, phần còn mở](docs/evidence/10.1/implementation/README.md). Giữ scene, giao dịch, H17 và schema. D108 bị chặn ở lint bằng chứng lịch sử. C đạt 373 unit, UI-01 bàn phím và SAVE-01 pending. Giữ FAIL click trên cả hai bản và [hàng đợi 109 ID cùng P1](docs/evidence/10.1/implementation/hardware.json). Dừng ở Draft PR. Chưa mở 10.1A, 10.2, 10.3 hay triển khai phát hành.

**Release Acceptance** · UI-00 và UI-01 PARTIAL. Giữ FAIL, hàng đợi D126/D128 và nghĩa vụ Phase 11. Xét lại UX06/11/18/19 trên thiết bị thật, khả năng phân biệt, thời gian mở và đóng Túi. Giữ mốc HUD mẫu 12,14% tại 1366×768 cho 10.2.

### D131 · 10.1 vòng 2 · Lịch sử trước D133

**Development Acceptance** · Chủ dự án đã chọn hướng mỹ thuật. Từ `3b1f197` của [Draft #22](https://github.com/longnv99/slow-life-farm/pull/22) trên #21, giao [phòng duyệt](docs/evidence/10.1/soft-glass/review.html), [sáu ảnh đối chiếu và năm ảnh mobile](docs/evidence/10.1/soft-glass/README.md), [thành phần](docs/evidence/10.1/soft-glass/system.md) và [kết quả đo](docs/evidence/10.1/soft-glass/verification.md). [D132](docs/DECISIONS.md#d132) chỉnh Menu và mẫu Tạm dừng từ hồ nhìn vào cầu gỗ và cabin. Đã duyệt theo D133. Giữ A/B/C bên dưới làm lịch sử.

**Release Acceptance** · UI-01 và UI-00 PARTIAL. HUD lớn hơn mục tiêu đề xuất trên desktop và ngang 667. Cảnh hồ, logo và độ sâu của tranh còn khác mẫu. Cần kiểm chuyển panel lần đầu và nền động khi tích hợp. Giữ [UX01–20](docs/evidence/10.1/concepts/ux-issue-mapping.md), D126, D128 và thiết bị thật ở Phase 11.

### D130 · 10.1 vòng 1 · Chờ duyệt hướng thiết kế

**Development Acceptance** · Theo D85 chỉ nghiên cứu và [dựng ba prototype](docs/evidence/10.1/concepts/README.md) trên 0ab52eb của PR #21. [Duyệt tương tác](docs/evidence/10.1/concepts/review.html) · [Ảnh và so sánh](docs/evidence/10.1/concepts/comparison.md) · [Đề xuất](docs/evidence/10.1/concepts/recommendations.md). Chủ dự án chọn hướng. Dừng trước Implementation, 10.1A và 10.2. Các dòng dưới là lịch sử.

**Release Acceptance** · [UI-01 PARTIAL](docs/evidence/10.1/concepts/acceptance.md), UI-00 PARTIAL. Kiểm trên HTML độc lập. Chưa kiểm guard thật, thiết bị và chơi lâu. Giữ D126, D128, [20 vấn đề](docs/evidence/10.1/concepts/ux-issue-mapping.md) và lịch Phase 11. Không đổi game, build graph hay workflow.

### D129 · 10.0 · UI/UX Audit · PARTIAL

PR #20 đã merge tại `57d690f`, mỹ thuật tích hợp 09.9 đã được duyệt. [D129](docs/DECISIONS.md#d129) chỉ mở 10.0. [PR #21](https://github.com/longnv99/slow-life-farm/pull/21) · [Review](docs/evidence/10.0/review.html) · [Hồ sơ](docs/evidence/10.0/README.md).

**Development Acceptance** · Đã lập bản đồ 44 bề mặt, khảo sát J01–14 trên build giữ nguyên và phân bổ [20 vấn đề](docs/evidence/10.0/issues.md). Ưu tiên điều khiển ở mép màn, đường quay lại, tách Giảm rung khỏi H17 và lò. [Hai hướng menu](docs/evidence/10.0/recommendations.md) đang đề xuất. Dừng ở audit. Chưa sửa game, chưa mở 10.1 hoặc P13.

**Release Acceptance** · [UI-00 PARTIAL](docs/evidence/10.0/acceptance.md). Chưa có playtest, số đo GPU đích hay touch thật. Giữ D126, D128, gate 09 và kế hoạch Phase 11. Các mốc cũ bên dưới phản ánh thời điểm ghi.

### D128 · 09.9 · Visual Consistency & Quality Review · PARTIAL

**Mốc** · Chủ dự án đã duyệt 09.8C, gồm Refinement và Startup Optimization, PR #14 merge ở b9a6e01 theo D127. Sau đó [D128](docs/DECISIONS.md#d128) mở riêng 09.9 trên nhánh `phase/09.9-visual-consistency-review`. Các dòng bên dưới là lịch sử theo từng mốc.

**Development Acceptance** · [Duyệt ảnh và clip](docs/evidence/09.9/review.html) · [Hướng dẫn](docs/evidence/09.9/README.md) · [AC tích lũy](docs/evidence/09.9/acceptance.md). Runtime 7436568 sửa khay hoa và đồng bộ âm cá vùng. Chờ chủ dự án xét hình 09.4 và tổng thể. Không tự chuyển 10.

**D128** · T3, 558 unit PASS. [Trình duyệt](docs/evidence/09.9/browser-ids.md) · 2 PASS, 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED. [Queue C](phases/11-qa.md#va09) gồm 122 ID, 33 ưu tiên kèm P2 cabin, tách D126.

**Release Acceptance** · [Theo ID](docs/evidence/09.9/tests.md) · [Chi phí](docs/evidence/09.9/performance.md) · [Quyền](docs/evidence/09.9/asset-audit.md). Giữ các issue cũ, gồm queue Refinement 102 ID, 25 ưu tiên, 19 FAIL, 83 hoãn. Chỉ kiểm thiết bị thật ở Phase 11 theo lịch.

### D126 · Tinh chỉnh 09.8C · PARTIAL

**Development Acceptance** · [PR #14](https://github.com/longnv99/slow-life-farm/pull/14) chờ chủ dự án duyệt [chuyển động, tay, chăn và chuyển giao](docs/evidence/09.8C/refinement/review.html). [Báo cáo](docs/evidence/09.8C/refinement/README.md) cho runtime 5e9a0da, test 936cc5e. OFF chuẩn bị góc đứng, Skip chốt sớm. Không đổi world v6, H06 hoặc P07. [Đo lại](docs/evidence/09.8C/refinement/performance.md) cho thấy HUD warm giảm 36,44 → 27,61 s trên SwiftShader. Bước đầu sau Skip tính từ điều hướng chậm thêm 0,58 s.

**Release Acceptance** · [Kiểm thử](docs/evidence/09.8C/refinement/tests.md) có 506 unit đạt, Chromium 6 PASS, 19 FAIL và 83 DEFERRED_HARDWARE. [Queue mới](docs/evidence/09.8C/refinement/hardware.json) gồm 102 ID. Giữ mọi queue cũ và P2 cabin, thiết bị, âm, soak ở Phase 11. Không tự duyệt, merge, deploy hay sang bước tiếp theo. Phần D124–125 dưới đây ghi lại lần bàn giao trước.

### D124–125 · Thức giấc và nghỉ 09.8C · PARTIAL

**Development Acceptance** · [D124](docs/DECISIONS.md#d124) xác nhận chủ dự án duyệt mỹ thuật 09.8B ở 77cf3e0, runtime 663f273, và yêu cầu merge trước. Nhánh phase/09.8c-wake-rest-experience từ main 1256eb4. [D125](docs/DECISIONS.md#d125) bàn giao runtime 7e9d76d, [video và bảy mốc](docs/evidence/09.8C/review.html), [vòng đời và AC](docs/evidence/09.8C/README.md). Mở phiên hợp lệ đi qua PlayRequest, ngủ dậy trên giường, Space hoặc chạm để bỏ qua. Giảm rung dùng góc tĩnh. Settings v1 có wake. H06 tự nguyện, P07 về hiên. Không đổi world v6, không cộng thời gian trình diễn cho farm.

**Release Acceptance** · [D108](docs/evidence/09.8C/tests.md) · 503 unit đạt, Chromium 11 PASS, 0 CACHED_PASS, 14 FAIL, 0 BLOCKED_ENVIRONMENT, 83 DEFERRED_HARDWARE, 0 UNVERIFIED. [Chi phí](docs/evidence/09.8C/performance.md) và [queue riêng](docs/evidence/09.8C/hardware.json) · 97 ID và P2 cabin sang Phase 11 cùng các queue gốc. [Vấn đề mở](docs/KNOWN_ISSUES.md#va08c) gồm chậm lúc tải và trả quyền, độ rõ mặt hồ, âm và thiết bị. VA-08, VA-08A, VA-08B, VA-08C vẫn PARTIAL. Chờ chủ dự án duyệt trải nghiệm, không tự merge C, deploy hay sang 09.9.

### D123 · 09.8B Refinement · PARTIAL

**Development Acceptance** · [PR #13](https://github.com/longnv99/slow-life-farm/pull/13) từ `72a8f0b`, runtime `663f273`. [Ảnh trước và sau](docs/evidence/09.8B/refinement/review.html) · [Hồ sơ](docs/evidence/09.8B/refinement/README.md). Sửa mưa xiên xuyên bậc, đường đá và khe đồng bộ tiếng chân, chi tiết kiến trúc và ánh hắt. Giữ D120. Từ gối còn hẹp. Chủ dự án duyệt sau mốc này theo D124.

**Release Acceptance** · [D123](docs/DECISIONS.md#d123) giữ nguyên [D122](docs/DECISIONS.md#d122). D108 T2 Extended, 81 kiểm thử công cụ, typecheck, lint và build đạt. 516 ca unit mới đạt và 13 ca tái dùng. Chromium có 11 PASS, 0 CACHED_PASS, 11 FAIL, 33 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED. 11/11 lỗi trùng ID và dòng lỗi đầu với bản B gốc. Giữ FAIL và 83 ID cần máy thật, chưa đủ điều kiện phát hành. Tách [queue mới](docs/evidence/09.8B/refinement/hardware.json) ở 11. Giữ các mục dưới làm lịch sử.

### D121–122 · Ngoại thất 09.8B · PARTIAL

[PR #12](https://github.com/longnv99/slow-life-farm/pull/12) vào main tại `c17eec9`. Chủ dự án duyệt mỹ thuật Refinement và giao riêng B theo [D121](docs/DECISIONS.md#d121). Giữ VA-08A PARTIAL và hai queue theo D120. Nhánh `phase/09.8b-exterior-overhaul`, runtime `ba6ddd1`, test `6076f51`.

**Development Acceptance** · [Hình đối chiếu và clip](docs/evidence/09.8B/review.html) · [Neo, hành trình, kiểm thử, chi phí](docs/evidence/09.8B/README.md). Giữ vỏ, cửa, bến và vị trí H06 của D120. Đã sửa khe sáng H01, thêm bậc có mặt đỡ, đèn và khói theo trạng thái nhà. Bến 210 → 208 draw, buffer tăng 29.740 byte. Chờ duyệt ngoại thất, dừng trước 09.8C. Không đổi save v6 hay Telegram.

**Release Acceptance** · Chưa đạt. T2 Extended 526/526 unit, Chromium 10 PASS, 1 CACHED_PASS, 11 FAIL, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE, 0 UNVERIFIED. [VA08B-01–03](docs/KNOWN_ISSUES.md#va08b) còn mở. [D122](docs/DECISIONS.md#d122) giao [96 ID và P2 porch](docs/evidence/09.8B/hardware.json) cho máy thật ở 11, tách riêng các queue cũ. Các mục dưới là lịch sử.

### D120 · 20/12/2026 · Tinh chỉnh 09.8A, VA-08A PARTIAL

[PR #12](https://github.com/longnv99/slow-life-farm/pull/12) · `phase/09.8a-interior-overhaul`, `7c11db4` → `9de7c60` cho mã chạy và test. [Ảnh trước/sau và clip](docs/evidence/09.8A/refinement/review.html) · [Mặt bằng hiện hành](docs/evidence/09.8A/refinement/LAYOUT.md) · [Chi phí](docs/evidence/09.8A/refinement/README.md).

**Đã làm** · Mở tầm kính, sửa mái và vùng che mưa tương ứng, hạ sofa, nới lối, tách ba ghế ăn, chỉnh H05/H06, chăn gối, lò đá để trống mảng tường phía trên, than, lửa và ánh hắt. Giữ H01–H16 và save v6. Buffer phòng 9,30 → 6,85 MB, 143 → 141 draw. Không đổi ngân sách.

**Đã kiểm** · [Phiên cabinrefine](docs/evidence/09.8A/refinement/TESTS.md) T2 Extended/P2. 521/521 unit. Bản bỏ tranh kiểm mới 55 ca, dùng lại 466. Chromium 11 PASS, 11 FAIL, 34 BLOCKED_ENVIRONMENT, 38 DEFERRED_HARDWARE, 0 UNVERIFIED, 0 CACHED_PASS. Không dùng SwiftShader xác nhận GPU. [Vấn đề mở](docs/KNOWN_ISSUES.md#va08a).

**Điểm dừng** · Theo [D120](docs/DECISIONS.md#d120), chờ chủ dự án duyệt mỹ thuật. Kiểm GPU thật, Iris Xe, Android/iOS và P2 chuyển tới [11](phases/11-qa.md#va08a), giữ hai queue 09.8A độc lập và toàn bộ FAIL. Lỗi chức năng đã xác nhận xử lý ngay ở bước gây lỗi. Release Acceptance chưa đạt. Chưa triển khai 09.8B/C, chưa merge hoặc deploy. Các mục dưới là lịch sử.

### D119 · 20/12/2026 · 09.8A đã triển khai, VA-08A PARTIAL

[PR #11](https://github.com/longnv99/slow-life-farm/pull/11) vào main tại `9807d7a`. Chủ dự án đã giao riêng 09.8A theo D85. [Bản dựng](docs/evidence/09.8A/review.html) `dc705ed`, bản kiểm P06 `7427c36`. Giữ world v6 và H01–H16. [Mặt bằng dùng chung](docs/evidence/09.8A/LAYOUT.md) có cửa phải, bếp trái, kính nhìn bến, trục lò và hai lối xuống giường.

**Đã thử** · [T2 Extended/P2 cabin](docs/evidence/09.8A/TESTS.md), 513 unit đạt. Chromium Cloud trên 106 ID có 11 PASS, 11 FAIL, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE, 0 UNVERIFIED. Không đo GPU bằng SwiftShader. Giữ [hàng đợi riêng](docs/evidence/09.8A/hardware.json) và lỗi gốc, không thay lịch D117.

**Điểm dừng** · Chờ chủ dự án duyệt mỹ thuật bản dựng và xử lý [các mục mở](docs/KNOWN_ISSUES.md#va08a). Development Acceptance giới hạn ở A. Release Acceptance chưa đạt. Chưa giao B/C, không thay luồng vào game, không tự mở phase khác. Các mốc bên dưới là lịch sử.

### D118 · Kế hoạch sau merge 09.8

**Hiện trạng** — [PR #8](https://github.com/longnv99/slow-life-farm/pull/8) đã vào main `ec82cf8`. [D117](docs/DECISIONS.md#d117) duyệt hình 09.8, giữ VA-08 PARTIAL và [kiểm phần cứng tại 11](phases/11-qa.md#va08). Giữ 17 FAIL D115, hai queue 100 và 106 ID riêng và toàn bộ nghĩa vụ trước. Hướng dẫn dừng của từng build bên dưới là lịch sử.

**Đã duyệt** — [D118](docs/DECISIONS.md#d118) ghi nhận [hai concept](docs/art-references/lakeside-cozy-cabin/README.md), góc ngủ và ý tưởng thức giấc. Chưa duyệt bản dựng. Phiên này chỉ lập kế hoạch và kiểm tài liệu [T0/P0](docs/PROGRESS.md#d118). Không đổi game, test, dependency hoặc runtime.

**Thứ tự mới** — [09.8A](phases/09.8A-interior.md) → [09.8B](phases/09.8B-exterior.md) → [09.8C](phases/09.8C-wake.md) → [09.9](phases/09.9-review.md) → gate 09. Giữ base `aca5bf1`. Sau 10.1, [10.1A](phases/10.1A-mouse-look.md) xử lý Pointer Lock rồi [10.2](phases/10.2-shell.md) nối Chơi mới/Tiếp tục. [Ước lượng](docs/ROADMAP.md) và [điểm cần kiểm](docs/KNOWN_ISSUES.md).

**Bàn giao phiên tới** — Dừng trước 09.8A, chờ giao riêng theo D85. Khi được giao, xác nhận base mới, đọc [khảo sát source](docs/TECHNICAL.md#cabin) và [giả định test](docs/TEST_STRATEGY.md#cabin). Chốt lỗ cửa, kính, trục khói, kệ, giường và hai lối thoát ngay ở mẫu đầu. Giữ D91/D108, xin duyệt bản dựng riêng, không tự đóng gate.

### 09.8 · D117 · Đã duyệt mỹ thuật và cho phép merge

Chủ dự án duyệt [PR #8](https://github.com/longnv99/slow-life-farm/pull/8) tại `c0ffdac`. [D117](docs/DECISIONS.md#d117) thay điểm dừng của D116. [Phase 11](phases/11-qa.md#va08) tiếp nhận kiểm thử phần cứng 09.8, gồm cả hai hàng đợi và các ca kiểm tay. VA-08 vẫn PARTIAL, chưa nghiệm thu phát hành. Các mục bên dưới ghi lại trạng thái tại thời điểm từng lần kiểm.

### 09.8 · D116 · Rà soát [PR #8](https://github.com/longnv99/slow-life-farm/pull/8) · VA-08 PARTIAL

[Đối chứng và bàn giao máy thật](docs/evidence/09.8/stabilization/TESTS.md) · `af5972e` trên `d039910`. Giảm cấp phát ban đầu và bỏ chuẩn bị shader VFX cho gương. Không thay đổi workflow Telegram trên main `7b08f99`. Dưới đây giữ lịch sử từng build.

SAVE-01 pending, 667×375 và PA-01 keyboard hết thời hạn cùng bước trên cả 09.7A lẫn PR trước sửa. Bản sau sửa qua phần kiểm dữ liệu, biên và điều khiển khi cô lập chi phí vẽ. Khởi động vẫn chậm trên SwiftShader. D đạt 309 unit, 106 ID chuyển máy thật trong [queue riêng](docs/evidence/09.8/stabilization/hardware.json). Kiểm ba ca và khởi động trên Iris Xe trước khi xét merge. Development Acceptance giới hạn tới cập nhật PR. Art Approval 09.8 chờ chủ dự án. Release Acceptance chưa đạt. Không mở 09.8A hay bước khác.

### 09.8 · D115 · VA-08 PARTIAL

**Implementation** · `phase-09.8-effects` từ main `baaa426` sau [PR #7](https://github.com/longnv99/slow-life-farm/pull/7), code `7b60f43`. [Ảnh và clip](docs/evidence/09.8/review.html) · [Bảng chi phí](docs/evidence/09.8/README.md) · [Kiểm thử](docs/evidence/09.8/TESTS.md) · [Tiến độ](docs/PROGRESS.md#d115). Thay đổi renderer mưa, ướt và hạt môi trường. Giữ Shelter, đồng hồ, thời tiết, save, thưởng và tương tác. Không thêm dependency hay pass.

**Development Acceptance** · [D115](docs/DECISIONS.md) theo D85 giới hạn tới tạo PR. **Art Approval** · Chủ dự án duyệt 09.7 và 09.7A, chưa duyệt 09.8. Các ghi chú chờ duyệt hai bản trước bên dưới là lịch sử. **Release Acceptance** · Chưa đạt. Giữ nguyên VA-07 PARTIAL và mọi gate, issue, FAIL, UNVERIFIED cùng nghĩa vụ phần cứng cũ. Dừng ở PR, không merge, deploy hoặc mở 09.9.

**Kiểm tiếp** · D108 dalat098, một worker. D đạt 423 unit. Chromium 6 PASS, 17 FAIL, 83 DEFERRED_HARDWARE. [Queue 09.8](docs/evidence/09.8/hardware.json) 100 ID, 23 ưu tiên. SAVE-01 pending và 667×375 từ PASS sang timeout, PA-01 keyboard từ bị chặn sang FAIL. Kiểm tay W06/W07, V4–V6, AA, độ tương phản, thao tác và hiệu năng Iris Xe, touch thật, compile lần đầu, heap dài hạn và P2 porch / iris098. Không gộp queue cũ.

### 09.7A · D114 · VA-07 PARTIAL

**Implementation** · [PR #7](https://github.com/longnv99/slow-life-farm/pull/7), `phase-09.7-lighting`, từ `80f0ba0` đến code `89d5dff`. [So ảnh](docs/evidence/09.7A/review.html) · [Chi phí, heap và rủi ro](docs/evidence/09.7A/README.md) · [Hồ sơ 09.7](docs/evidence/09.7/README.md). Giữ mây hai tầng, núi và tán xa, ánh trăng, phản chiếu và ánh hắt trong phòng. Đã bỏ tia giả. Không sửa mô phỏng, model, save hoặc điều khiển.

**Development Acceptance** · [D114](docs/DECISIONS.md) cho phép phần độc lập đến cập nhật PR hiện tại. **Art Approval** · Duyệt gần nhất là 09.6 và 09.6A tại `68b5b8c`. 09.7 và 09.7A chờ chủ dự án. **Release Acceptance** · Chưa đạt. VA-06, VA-07 và gate cha vẫn PARTIAL. Dừng tại PR, không merge, deploy hoặc mở 09.8.

**Kiểm tiếp** · [D108 dalat097a](docs/evidence/09.7A/TESTS.md) một worker, 415 unit đạt. Chromium D có 8 PASS, 14 FAIL, 42 BLOCKED_ENVIRONMENT, 42 DEFERRED_HARDWARE. ENV-06 targeted timeout HUD. Kiểm tay H04, VA-07, P2 porch trên Iris Xe và [queue mới](docs/evidence/09.7A/hardware.json) 98 ID, 20 ưu tiên. Cần đo nhảy giờ, compile lần đầu và heap phiên dài. Bảo lưu riêng mọi issue, FAIL, checkpoint và nghĩa vụ phần cứng trước đó.

### 09.7 · D113 · VA-07 PARTIAL

**Implementation** · Từ main `32a36af` sau [PR #6](https://github.com/longnv99/slow-life-farm/pull/6), renderer và test ở `e254f04`. [Tiến độ](docs/PROGRESS.md#d113) · [Ảnh và chuyển tiếp](docs/evidence/09.7/review.html) · [Chi phí](docs/evidence/09.7/README.md).

**Development Acceptance** · [D113](docs/DECISIONS.md) chỉ cho phép phần hình ảnh độc lập 09.7 đến PR vào main. **Art Approval** · Chủ dự án đã duyệt 09.6 và 09.6A tại `68b5b8c`, chờ duyệt 09.7. **Release Acceptance** · Chưa đạt. Giữ mọi gate, issue, FAIL, UNVERIFIED và queue các bản trước, kể cả VA-06 PARTIAL. Các điểm dừng bên dưới là lịch sử.

**Kiểm tiếp** · [D108 dalat097](docs/evidence/09.7/TESTS.md) một worker. 401 unit đạt, Chromium D có 8 PASS, 14 FAIL và 84 ca chưa chạy. ENV-06 targeted hết thời gian. [98 ID](docs/evidence/09.7/hardware.json) gồm 20 ưu tiên. Kiểm trước SAVE, thưởng, nhập liệu, HUD và chuyển giờ trên Chromium Iris Xe, P2 porch từ `32a36af` điều kiện iris097, sau đó máy đích và duyệt hình. Không tự merge, deploy hoặc mở 09.8.

### 09.6A · D112 · VA-06 PARTIAL

**Implementation** · Trên [PR #6](https://github.com/longnv99/slow-life-farm/pull/6), nhánh `codex/phase-09-6-animals`, từ `a8da2c1` đến `f6dd1aa`. [Bản tinh chỉnh và chi phí](docs/evidence/09.6A/README.md) · [Review ảnh và clip](docs/evidence/09.6A/review.html) · [Điều tra 20 FAIL](docs/evidence/09.6A/INVESTIGATION.md).

**Development Acceptance** · [D112](docs/DECISIONS.md) chỉ cho phép tới cập nhật PR hiện tại. Dừng tại đây. **Art Approval** · 09.5 và 09.5A giữ phê duyệt D111. 09.6 và 09.6A chờ chủ dự án. **Release Acceptance** · Chưa đạt. Giữ VA-05, VA-06 PARTIAL và toàn bộ issue, FAIL, UNVERIFIED các bản trước.

**Kiểm tiếp** · [D108](docs/evidence/09.6A/TESTS.md) `dalat096a`, một worker. Sau sửa TS6133 có 222 unit mới đạt, dùng lại 154. Chromium 3 PASS, 19 FAIL, 70 DEFERRED_HARDWARE. [Queue đúng bản](docs/evidence/09.6A/hardware.json) 89 ID với 25 ưu tiên. Kiểm Chromium Iris Xe, P2 meadow với baseline `a8da2c1`, điều kiện iris096a, chuột và cảm ứng thật. Giữ riêng queue cũ và từng checkpoint. Chờ chủ dự án quyết định sau khi kiểm lại. Chưa merge, deploy hoặc triển khai 09.7.

### 09.6 · D111 · VA-06 PARTIAL

**Implementation** · [Bản hình ảnh và chuyển động](docs/evidence/09.6/README.md) tại `99c4261` từ main `d74400f` đã chứa PR #5. [Bảng ảnh và clip](docs/evidence/09.6/review.html) · [Kết quả và lệnh máy thật](docs/evidence/09.6/TESTS.md).

**Development Acceptance** · Chủ dự án cho phép riêng hình ảnh và hoạt ảnh 09.6 theo D85 dù VA-05 PARTIAL. [D111](docs/DECISIONS.md) dừng tại PR vào main. **Art Approval** · Chủ dự án đã duyệt 09.5 và 09.5A. 09.4 và 09.6 chưa được duyệt. **Release Acceptance** · Chưa đạt. Giữ mọi issue, FAIL, UNVERIFIED và các queue riêng theo nguồn, gồm 96 ID 09.5A. Không tự merge, deploy hay mở 09.7. Các trạng thái và điểm dừng bên dưới là lịch sử.

### 09.5A · D110 · VA-05 PARTIAL

**Implementation** · Trên PR #5, `2490bb1` cô lập Vite và trình duyệt khi chẩn đoán D108. `2da1865` chỉnh cây, đất và giỏ. [Tiến độ](docs/PROGRESS.md#d110) · [So sánh](docs/evidence/09.5A/review.html) · [Kết quả và nghĩa vụ máy thật](docs/evidence/09.5A/README.md).

**Development Acceptance** · D85 cho phép phần bổ sung đến cập nhật PR #5. Giữ D109, các issue, gate và báo cáo gốc. **Art Approval** · Đợi chủ dự án duyệt. **Release Acceptance** · Chưa đạt. Giữ riêng hàng đợi theo source và baseline. Không mở 09.6, merge hoặc deploy.

### 09.5 · D109 · VA-05 PARTIAL

**Implementation** · Đã triển khai phần hình ảnh độc lập trên `3ab06c7`. Xem [checkpoint](docs/PROGRESS.md#d109), [ảnh và clip](docs/evidence/09.5/review.html), [lỗi và hàng đợi D108](docs/evidence/09.5/TESTS.md). **Development Acceptance** · Chủ dự án cho phép theo D85 trong phạm vi 09.5, dừng tại PR. **Art Approval** · 09.4 và 09.5 chờ chủ dự án. **Release Acceptance** · Chưa đạt. Giữ mọi issue, FAIL và UNVERIFIED trước đó. Các điểm dừng dưới đây là lịch sử. Không merge, deploy hay chạy 09.6.

**Nhận phiên Cloud** · Bắt đầu với [quy trình Cloud](docs/CLOUD_DEVELOPMENT.md) và [lịch sử kiểm chứng](docs/PROGRESS.md). Xác nhận SHA nhánh nguồn và diff trước khi chọn việc. Tận dụng công cụ có sẵn. Cloud phục vụ phát triển và kiểm chức năng. Đo GPU, độ trễ, nhiệt, bộ nhớ thiết bị, playtest và duyệt cuối trên máy thật. D108 tự phân bổ regression và phép đo. Xem phần hạ tầng kiểm thử dưới đây trước các lệnh lịch sử. Giữ riêng hai cấp nghiệm thu theo D85.

**Điểm tiếp nhận** — Alpha sau Phase 06, đã triển khai PA-01–04, PB-01–04, PB-05A/B và PB-06. [Rà soát tích hợp](docs/evidence/integration-06/README.md) trên `b8974db` và cây làm việc Lake-C06pGcX6. **06A và 06B PARTIAL. 07 đã mở có điều kiện theo [D79](docs/DECISIONS.md). [Nghiệm thu chung 07](docs/evidence/integration-07/README.md) và 07A–07D PARTIAL. [D84](docs/DECISIONS.md) mở 08 có điều kiện. [08A](docs/evidence/08A/README.md), [08B](docs/evidence/08B/README.md), [08C](docs/evidence/08C/README.md) và [08D](docs/evidence/08D/README.md) PARTIAL. [Nghiệm thu tích hợp 08](docs/evidence/integration-08/README.md) PARTIAL. 09.0 PASS theo [D88](docs/DECISIONS.md), 09.0A PARTIAL. D94 duyệt hình 09.1B, VA-01 PARTIAL. D95 cho phép nhân rộng 09.2A sau tự đánh giá. D96 duyệt hình A và mở có điều kiện B. D97 duyệt hình B và giao riêng C. D98 duyệt mỹ thuật C và giao D cùng nghiệm thu tích lũy VA-02. D99 duyệt hình D và A–D. VA-02 PARTIAL. D100 chỉ giao mẫu cửa kho. D101 duyệt mỹ thuật mẫu. D102 đã nhân rộng. VA-03 PARTIAL, mỹ thuật được duyệt ở 79e6c81. D103 giao riêng 09.3A. D105 duyệt hình tay. D106 giao 09.4 có điều kiện. VA-03A và VA-04 PARTIAL.** Giữ [nghiệm thu](docs/ACCEPTANCE.md) và [issue mở](docs/KNOWN_ISSUES.md). Xem [tiến độ](docs/PROGRESS.md), [D78](docs/DECISIONS.md) và [hồ sơ tay](docs/evidence/06A/PA-04/compare.html).

### Hạ tầng kiểm thử toàn dự án · D108

- Mốc mới là main `ac9c65e` đã tích hợp PR #3. D107 và trạng thái VA-04 PARTIAL vẫn giữ nguyên. Không dùng thay đổi hạ tầng để kết luận 09.4, duyệt mỹ thuật hoặc mở 09.5.
- Đọc [chiến lược](docs/TEST_STRATEGY.md), [hồ sơ đối chứng](docs/evidence/testing/hybrid.md) và [checkpoint](docs/PROGRESS.md#d108). Tất cả task dùng CLI A–E và cùng session. Đọc số bắt buộc, số chạy hiện tại, cache và việc cần Local. Lệnh bù danh sách chạy trên máy thật, giữ cả lỗi gốc. Không gộp PASS giữa thiết bị.
- [Bổ sung D108 trên `3bfac01`](docs/evidence/testing/gpu-projects/README.md) sửa Chrome và Edge độc lập. Đọc `machine.browsers` theo project. GPU thật, Windows, kênh Chrome và Edge thật và P1–P3 còn UNVERIFIED. Khi cần bù dùng [hàng đợi cùng phiên bản runner](docs/evidence/testing/gpu-projects/remaining.json), không dùng lại checksum của bản cũ.
- Kiểm lại [D107](docs/evidence/09.4/stabilization/README.md) trên GPU thật cho HUD, mở túi sau reload, W ra bến, P08, PB-02, câu, phần thưởng và P2 dock. Giữ quyền duyệt của chủ dự án. Các mục dưới đây ghi trạng thái lịch sử tại thời điểm bàn giao.

### 09.4 · D106 · 20/12/2026 · VA-04 PARTIAL

- **Implementation Complete** trong phạm vi A–H trên `845d25f`, nhánh `phase/09.4-water-fishing`, mã nguồn `97544b6`, build Lake-0qLaCNEW. [Hồ sơ V4 và chi phí](docs/evidence/09.4/README.md) · [So ảnh và clip](docs/evidence/09.4/review.html) · [Chromium 8 đạt, 98 trượt](docs/evidence/09.4/TESTS.md).
- **Development Acceptance** có điều kiện theo D85, dừng ở bàn giao Draft PR. Giữ các ngoại lệ VA-03 và VA-03A. **Art Approval** của D105 vẫn áp dụng cho tay. Hình 09.4 đang chờ chủ dự án. **Release Acceptance** chưa đạt.
- Đọc [checkpoint kiểm thử](docs/PROGRESS.md#d106) và [issue](docs/KNOWN_ISSUES.md) trước khi tiếp tục. Kiểm lỗi đi ra bến, C01–C14 và FISH-01–05, E08-01, P2 dock trên Iris Xe và thiết bị thật. Không mở 09.3B hoặc 09.5, không merge hay deploy.

### 09.3A · D105 · 20/12/2026 · Art Approval: APPROVED

Chủ dự án duyệt `d9474ca` trên `main` tại `dfc7562`. Giữ [chuẩn hình tay và dụng cụ](docs/ASSET_MANIFEST.md). **Development Acceptance** vẫn giới hạn ở 09.3A. Trước khi xét mẫu nước độc lập, đối chiếu [hồi quy và điều kiện dừng](docs/PROGRESS.md#d105) và chờ quyết định riêng của chủ dự án theo D85. Không mở 09.3B hoặc 09.4. **Release Acceptance** chưa đạt, VA-03A PARTIAL. Các mục D104 trở về trước ghi trạng thái tại thời điểm bàn giao.

### 09.3A · D104 · 20/12/2026 · PARTIAL

Đã tinh chỉnh C1–C6 trên 1d50c88. [Hồ sơ và chi phí](docs/evidence/09.3A/polish/README.md) · [Review](docs/evidence/09.3A/review.html). Dừng D theo yêu cầu chủ dự án, phiên polish093a-xe. Đã qua 420 unit, 47 selector và 2/106 Chromium. Còn 104 ca, P2 sau sửa và duyệt mỹ thuật. Khi được giao lại, lập plan tích lũy từ 1d50c88, giữ lịch sử lỗi. Development Acceptance giới hạn ở 09.3A. Release Acceptance chưa đạt. Không mở bước sau.

### 09.3A · D103 · 19–20/12/2026 · Bàn tay và dụng cụ

- **Development Acceptance** · Chủ dự án duyệt mỹ thuật 09.3 trên `79e6c81` và giao riêng năm nhóm 09.3A theo D85. Đã triển khai cả năm trên cây làm việc. Xem [ảnh và clip](docs/evidence/09.3A/review.html), [kết quả, chi phí và giới hạn](docs/evidence/09.3A/README.md).
- **QA · hands093a-xe** · D T2 Extended FAIL run-BSOeUF. Typecheck, lint, 46 kiểm tra chọn ca và 409 unit đạt. Chromium 79/97 đạt ở D và 5/9 đạt ở C bổ sung. Giữ [22 lỗi lần đầu](docs/evidence/09.3A/TESTS.md) trong VA03A-03. [P2 trên Iris Xe](docs/evidence/09.3A/COST.md) ghi FPS trung vị nhà 6, vườn 12 và bến 11,99. Tiếp theo cần đối chứng đường đi và phản hồi touch trên hai build.
- **Release Acceptance** · VA-03A PARTIAL. Giữ các issue hiệu năng, VA03-01/02, PA02-01 FAIL và các gate cũ. Chưa xác minh Android/iOS thật, máy High đích, playtest độc lập, stress và soak. Chờ duyệt mỹ thuật 09.3A. Chủ dự án đã cho phép commit và push. Chưa mở 09.4, không deploy.

### 09.3 · D102 · 18/12/2026 · Nhân rộng sau D101

- [So sánh và clip](docs/evidence/09.3/review.html) · [Kết quả và giới hạn](docs/evidence/09.3/README.md) · [Số đo](docs/evidence/09.3/cost.json). Lake-2oFcpU3W từ 726f8d1, gồm D100–101 chưa commit. Đã áp dụng cho nhà, hiên, kho, chuồng, nhà kính, bến, nội thất, giá dụng cụ và chổi. Giữ cửa kho D101, ID, proxy, socket, snap, collision, gameplay, rig và save.
- T2 Extended, 46 strategy, 289 unit và 106 Chromium qua tích lũy. Giữ bốn FAIL đầu G06, H01–06 chuột và hai PB-06. Kiểm V3/V5/V6, 12 món và H01 hai chiều ba preset trên Iris Xe. P2 cabin 30,03 FPS trung vị hai bản, dưới 45. CLI không ghép baseline khác thư mục, so riêng thấy cảnh báo tăng số khung trên 50 ms. [VA03-03/04](docs/KNOWN_ISSUES.md).
- **Development Acceptance** · Đã triển khai theo D102, dừng chờ chủ dự án duyệt mỹ thuật. Tách 09.3A do giới hạn ngón và nhả tay lặp ở nhiều vật. VA-03A chỉ đối chiếu H01–03, chưa đạt. Chưa mở 09.3A hoặc 09.4.
- **Release Acceptance** · VA-03 PARTIAL. Giữ VA03-01/02, các gate trước, PA02-01 FAIL và toàn bộ issue hiệu năng. Android/iOS thật, máy High đích, WebKit, playtest độc lập, stress, soak UNVERIFIED.

### 09.3 · [D100](docs/DECISIONS.md) · 18/12/2026

- Chủ dự án xác nhận VA02D-01 tại 726f8d1 trong phạm vi đã kiểm. [Kéo so bốn góc và xem clip hai phía](docs/evidence/09.3-store/review.html) · [Kiểm thử và phương án nhân rộng](docs/evidence/09.3-store/README.md). Mẫu Lake-DuVTciRl chỉ thay hai cánh, chốt và chặn cửa kho. Xem vân và màu nẹp, độ sáng quanh tay nắm, khoảng hở và chuyển động tay.
- T2 Standard qua tích lũy. Giữ [VA03-01/02](docs/KNOWN_ISSUES.md), các lần trượt W13, H04, đồng cỏ và toàn bộ issue hiệu năng cũ. P2 kho dưới đích hai bản, p99 tăng. Cần xác minh lại trên máy có bộ nhớ ổn định.
- **Development Acceptance** · Chủ dự án duyệt mỹ thuật mẫu Lake-DuVTciRl theo [D101](docs/DECISIONS.md). Chưa giao nhân rộng, 09.3A hoặc 09.4. **Release Acceptance** · VA-03 PARTIAL. Giữ 06A–08, VA-00A, VA-01, VA-02 PARTIAL, PA02-01 FAIL, máy thật, High đích, WebKit, playtest độc lập, stress và soak UNVERIFIED.

### 09.2 · [D99](docs/DECISIONS.md) · 18/12/2026

- Chủ dự án duyệt hình D và tổng thể thực vật tại 5e0b89b. [Xử lý VA02D-01 và rà VA-02](docs/evidence/09.2D-PA01/README.md) trên Lake-Cgy1YPot. Khung tạm dừng nay lấy pose đã dừng trước khi vẽ. PA-01 qua cả hai input trên Chromium. 10/10 chu kỳ chẩn đoán giữ nguyên Z sau đóng. Giữ FAIL ban đầu của A13 dù hai lần kiểm tiếp qua. P1 có một khung 650 ms, giữ mọi [issue hiệu năng](docs/KNOWN_ISSUES.md) và kế hoạch Phase 11.
- **Development Acceptance** · Dừng tại đây. 09.3 cần 09.2 đạt hoặc duyệt riêng theo D85. Đề xuất một mẫu bề mặt cửa kho, giữ proxy, socket, snap, collision, kiểm H01–H06 và xét mẫu trước khi nhân rộng. **Release Acceptance** · VA-02 PARTIAL. Android và iOS thật, High đích, WebKit, playtest độc lập, stress và soak UNVERIFIED.

### 09.2D · Rà soát toàn bộ thực vật · 18/12/2026

- [D98](docs/DECISIONS.md) duyệt hình C ở 5baa157. [Xem ba clip và kéo so ảnh](docs/evidence/09.2D/review.html) · [Nghiệm thu A–D](docs/evidence/09.2D/README.md) · [Chi phí](docs/evidence/09.2D/cost.json). Bản cuối Lake-a96ZrFDY. Xem vệt hồi phục, đổi chi tiết khi lùi qua thông, lá cỏ sát bến và khoảng hở khi nhảy dưới chậu. Giữ gameplay, collision, input và save.
- T2 Extended, 46 strategy, 307 unit, 106 Chromium qua các lượt. PA-01 sau Tiếp tục trượt lần đầu cả hai input và trượt lại khi tách bàn phím. Lượt cuối qua 11 ca, dùng lại 95, giữ FAIL ban đầu và VA02D-01. P2 hiên Medium trên Iris Xe, trước A → D, FPS trung bình 59,94 → 43,25, p95 16,8 → 33,4 ms, draw đỉnh 79 → 91. C đo lại → D, 41,71 → 43,25 FPS, p95 cùng 33,4 ms, 4 → 1 khung trên 100 ms. Giữ [VA02A-01, VA02B-01/02, VA02C-01 và VA02D-01/02](docs/KNOWN_ISSUES.md). Tối ưu sâu ở 11.0/11.2, Auto ở 11.4.
- **Development Acceptance** · Dừng trước 09.3. D99 đã duyệt tổng thể. Vẫn cần quyết định riêng theo D85 nếu tiếp tục khi VA-02 còn PARTIAL. **Release Acceptance** · VA-02 PARTIAL. Giữ VA-01, VA-00A, 06A–08 PARTIAL và PA02-01 FAIL. Máy thật, playtest độc lập, stress và soak UNVERIFIED.

### 09.2C · Cẩm tú cầu và cây trang trí · 18/12/2026

- [D97](docs/DECISIONS.md) ghi nhận duyệt mỹ thuật B. Giữ VA02A-01 và VA02B-01/02, chuyển tối ưu sâu sang 11.0/11.2. Từ 4abbf7a đến Lake-C8ZEDpro, không sửa gameplay, save hoặc va chạm.
- [Kéo so bốn góc](docs/evidence/09.2C/review.html) · [Clip](docs/evidence/09.2C/wind.webm) · [Kiểm thử và chi phí](docs/evidence/09.2C/README.md). T2 Extended qua 46 strategy, 265 unit và 94 Chromium. P2 hiên Medium, FPS trung bình 37,51 → 42,61, p95 33,4 → 33,4 ms, p99 50 → 33,4 ms, 8 → 3 khung >100 ms. Khựng lần đầu khi lia có ở cả hai bản. Giữ VA02C-01 mở. Đề nghị xem cánh và lá ở cự ly tay, nhịp cao thấp bên bến, cúc ở chân đèn và các chậu trong kính. Còn mép cánh chồng, lặp dáng và mất nhụy ở xa.
- **Development Acceptance** · Tự kiểm mẫu rồi triển khai hết C. Đã duyệt hình C theo D98. **Release Acceptance** · VA-02 PARTIAL. Giữ [issue mở](docs/KNOWN_ISSUES.md), PA02-01 FAIL, thiết bị thật, playtest và kiểm dài UNVERIFIED.

### 09.2B · Cỏ và thực vật tầng thấp · 18/12/2026

- [D96](docs/DECISIONS.md) ghi nhận chủ dự án duyệt mỹ thuật thông, thấy production ổn định, chưa cảm nhận khựng đáng kể. Local tại bc55507 khớp 5/5 hash bản A. Không suy build chính xác của lượt chơi. Giữ VA02A-01 và số đo cũ, chuyển tối ưu sâu thông sang 11.0/11.2.
- [Kéo so bốn góc](docs/evidence/09.2B/review.html) · [Clip](docs/evidence/09.2B/wind.webm) · [Hồ sơ kiểm và giới hạn](docs/evidence/09.2B/README.md). bc55507 → Lake-Db9bK9RB. Cỏ theo vùng, bóng gốc, gió, mưa và tiếp xúc trên toàn bản đồ. Còn mép lá mảnh và lớp xa mỏng. 271 unit, 105 Chromium qua sau hai ca lỗi lần đầu. P2 hiên, FPS trung bình 37,44 → 41,22, p95 33,4 → 33,4 ms, 1 → 1 khung >100 ms.
- **Development Acceptance** · Đề nghị xem độ cao ở bờ, độ thưa dưới thông, mép đường và khoảng trống trước máng. Hình B đã được duyệt theo D97. **Release Acceptance** · VA-02 PARTIAL. Giữ mọi gate cũ, [VA02B-01/02](docs/KNOWN_ISSUES.md), PA02-01 FAIL và thiết bị thật UNVERIFIED.

### 09.2A · Thông toàn bản đồ · 18/12/2026

- [Xem bốn cặp ảnh](docs/evidence/09.2A/review.html) và [clip gió](docs/evidence/09.2A/wind.webm). Chủ dự án duyệt độ thoáng tán, vỏ và gốc, dải đồi, phao và phản chiếu. Có thể còn mép lá mảnh và lặp dáng xa.
- [Hồ sơ phiên pine092a-xe](docs/evidence/09.2A/README.md) · 5697073 → Lake-D34zazfM. 576 cây, hai dải xa, giữ thế giới, collision và save. T2 Standard qua 230 unit, 68 Chromium. P2 hiên p95 16,8 → 33,4 ms. [VA02A-01](docs/KNOWN_ISSUES.md) còn giảm FPS, cần điều kiện máy ổn định khi so lại.
- **Development Acceptance** · D95 đã triển khai hết A. D96 duyệt hình và chỉ mở B. **Release Acceptance** · VA-02 PARTIAL, giữ VA-01, VA-00A, 06A–08 PARTIAL, PA02-01 FAIL và các vấn đề cũ.

### 09.1B · Đã duyệt mỹ thuật địa hình · 18/12/2026

- Theo [D93](docs/DECISIONS.md), từ 9cc1107 đến Lake-FlWyyV08, áp dụng chất liệu D92 trên toàn bản đồ. [Kéo so sánh](docs/evidence/09.1B/review.html) ưu tiên bờ đông, V3 và V5, giữ V1/V2/V4. [Chi phí, VA-01 và lệnh](docs/evidence/09.1B/README.md). Hai sampler thay ba, thêm 408.000 B buffer ở V2. Không đổi thế giới hoặc save.
- 242 unit và 81 Chromium qua theo T2 Extended tích lũy. G05 chuột trượt một lần rồi qua khi kiểm riêng và ở lượt nghiệm thu. P2 vòng hồ p95 16,8 ms, vẫn có khung trên 100 ms ở bến. p99 mưa tăng. Giữ [VA01B-01/02](docs/KNOWN_ISSUES.md), VA01A-01, E08-01 và VA00A-01–03. Đối chiếu trên đúng build và cùng điều kiện trước tăng tải.
- **Development Acceptance** · Triển khai đủ vùng theo D93. VA-01 PARTIAL, mỹ thuật đã duyệt theo D94. **Release Acceptance** · Chưa đạt. Giữ VA-00A, 06A–08 PARTIAL, PA02-01 FAIL và mọi issue cũ. Máy Android/iOS, High trên máy đích, playtest, stress, soak, VRAM và phân bổ chi phí CPU/GPU đầy đủ còn UNVERIFIED.

### 09.1A · Đã duyệt mỹ thuật mẫu · 17/12/2026

- [D90–D92](docs/DECISIONS.md) · từ 82705f6, bản mẫu Lake-Celrr1oB. [Duyệt mẫu](docs/evidence/09.1A/review.html) và [chi phí, lệnh, rủi ro](docs/evidence/09.1A/README.md). Chỉ thay chất liệu và đá trang trí hiên–bến, chuyển sân–vườn. T2 Extended qua 241 unit và 81 Chromium. Đi mưa vẫn khựng ở cùng ba đoạn, reload HUD tăng 8,7%. Bảy WebP mới. Áp dụng [quy tắc chọn ảnh](docs/VISUAL_QUALITY.md) cho mọi phiên sau.
- **Development Acceptance** · [D92](docs/DECISIONS.md) ghi nhận chủ dự án đã duyệt hình. Chờ giao riêng trước khi tiếp tục. Không nhân rộng hoặc mở 09.2. **Release Acceptance** · VA-01 và VA-00A PARTIAL, giữ VA01A-01, mọi issue cũ, PA02-01 FAIL, máy thật và kiểm dài UNVERIFIED.

### Sau lượt ổn định 09.0A · 17/12/2026

- [D89](docs/DECISIONS.md) · [VA-00A PARTIAL và bảng trước/sau](docs/evidence/09.0A-stabilization/README.md) từ `bff7a97`, diff Lake-Brg6l4ob. Một lượt T2 Extended qua 299 unit và 105 Chromium. P2 hiên hết spike >100 ms trên ba mẫu, đỉnh draw đàn Low/Medium 106/175. Tải lạnh trung vị đến khi nhận cần 2.668 → 2.327 ms. Giữ VA00A-01/02/03, nhịp bến mưa E08-01 và [issue cũ](docs/KNOWN_ISSUES.md).
- **Development Acceptance** · D89 kết thúc. Đề xuất chủ dự án xét giao riêng mẫu địa hình V1–V2 trong 09.1, kiểm VA00-01 trước tăng tải và dừng ở mẫu. Chưa mở 09.1. **Release Acceptance** · Chưa đạt. Không giảm trần hoặc làm tròn High, không suy kết quả máy thật. Giữ 06A–08 PARTIAL. Đo sâu tải, bến và thiết bị ở 11.

### Sau 09.0A · 17/12/2026

- [D88](docs/DECISIONS.md) xác nhận chủ dự án duyệt VA-00 tại `b5c195a`. Giữ mốc toàn 09 `aca5bf1`. [VA-00A](docs/evidence/09.0A/README.md) trên Lake-C0lo_B-5 chưa commit. [So ảnh](docs/evidence/09.0A/review.html) và [cách chạy](docs/RENDERING.md). Thêm `?env=V2&quality=medium`, thay mức bằng low hoặc high khi mở. Không có chuyển nóng hay Auto hoàn chỉnh.
- Cùng fixture và seed, các mức khớp pose, tick, hash farm, loài cá, lúc cắn và giật. V2 đỉnh 146 → 51 draw, đàn ăn 222 → 36, lia qua đàn Low/Medium 118/209. Đã kiểm vòng đời, tải, ảnh và pass. 384 unit, 46 kiểm tra chiến lược và 105 ca Chromium qua sau sửa cách lấy mẫu W13. [P2](docs/evidence/09.0A/performance.json) còn khựng hiên, bến và [rủi ro tải](docs/KNOWN_ISSUES.md).
- **Development Acceptance** · PARTIAL. Quyền D88 hết tại đây. Chờ chủ dự án xét VA-00A và giao riêng. Chưa mở 09.1. Chủ dự án đồng ý hướng thử mesh tay chung giữ solver và anchor. Chốt phạm vi 09.3A sau 09.3.
- **Release Acceptance** · Chưa đạt. Giữ FAIL và UNVERIFIED của các bước trước, gồm PA02-01, E08-01/02 và thiết bị Android/iOS thật. Chưa có duyệt art cuối, playtest đầy đủ, stress hoặc soak. Không commit, push, deploy.

### Lịch sử sau 09.0 · 17/12/2026

- Nhận main sạch, HEAD và base tích lũy toàn 09 `aca5bf1`, phiên `va00-1217-xe`. [D87](docs/DECISIONS.md) chỉ giao kiểm toán. [VA-00 PARTIAL](docs/evidence/09.0/README.md) trên Lake-Dx7u5AwA. Không đổi runtime, asset, schema hay dependency. Không commit, push hoặc deploy.
- **Đã làm** · [Sáu góc](docs/evidence/09.0/review.html), [fixture](docs/evidence/09.0/farm.json), [log và PNG](docs/evidence/09.0/images.json), [clip](docs/evidence/09.0/route.webm), [kiểm kê](docs/evidence/09.0/ASSETS.md). Hai lượt trên mỗi viewport, cùng pose và 24/24 cặp hash HUD. Bản 844×390 là giả lập.
- **Đã thử** · [Iris Xe](docs/evidence/09.0/PERF.md) P1 sáu V và xoay. Tải lạnh điều khiển 2.324,8 ms, 446.321 B. V2 P2 đứng yên khựng 3/3 ở giây 13,7, trung vị đỉnh 200 ms. [VA00-01/02](docs/KNOWN_ISSUES.md) mở. Không gán tên preset mới cho cấu hình cũ.
- **Development Acceptance** · Dừng chờ chủ dự án duyệt sáu góc và ba hướng tay–bình–luống, cột–kính–van, máng–Bơ. Đề xuất thử mesh tay chung, giữ solver và điểm nắm. Chốt đường 09.3A sau 09.3 nếu được giao. Không tự mở 09.0A hoặc bước sau. Nếu có quyền mới, ưu tiên xác minh gương khi hồ khuất và chi phí V2 trước tăng tải, giữ tín hiệu cận trên Low.
- **Release Acceptance** · Chưa đạt. [QA](docs/QUALITY_ASSURANCE.md) giữ 06A–08 PARTIAL, PA02-01 FAIL, E08-01/02, playtest, duyệt hình, thiết bị thật, stress và soak. Android/iOS thật UNVERIFIED tới 11 hoặc trước release.

| Phạm vi | Trạng thái tại thời điểm bàn giao |
|---|---|
| [Tích hợp 08](docs/evidence/integration-08/README.md) · Lake-Dx7u5AwA | PARTIAL. Từ `a67ba2e` tới `3c381a5`. T2 Extended qua sau lần PA-04 nhắm sai ô. P2 còn khung >100 ms ở kính và bến, phản chiếu làm đỉnh draw lúc đàn ăn lên 222. [E08-01/02](docs/KNOWN_ISSUES.md). Bổ sung playtest hình và âm, quyền và vòng đời thiết bị thật, stress, soak. D84 kết thúc ở tích hợp 08. |
| [08D](docs/evidence/08D/README.md) · Lake-Dx7u5AwA | PARTIAL. Từ `b532ea1`, phần âm ENV-06, UX-05, W01–08 và W13. T2 Extended qua 45 selector, 350 unit và 105 Chromium. P2 cabin p95/p99 trung vị 16,7/16,8 ms, một khung 50,1 ms, không có khung >100 ms sau sửa. Chưa duyệt nghe dài trên thiết bị đích. [Bốn clip stereo và số đo](docs/evidence/08D/README.md). Giữ toàn bộ gate cũ. |
| [08C](docs/evidence/08C/README.md) · Lake-BXeUsYK3 | PARTIAL. Từ `c90b486`, ENV-03, hình và đèn ENV-06, H04, W05–08 và W11. T2 Extended qua 44 selector, 385 unit, 103 Chromium, có timeout H11 lần đầu. P2 hiên p95/p99 16,8 ms, không còn khung >100 ms trong 3 lượt sau sửa shader. P2 mưa ở kính còn 1 khung 150 ms. Giữ [E08C-01–03](docs/KNOWN_ISSUES.md) và mọi issue cũ. |
| [08B](docs/evidence/08B/README.md) · Lake-YMZsgmAM | PARTIAL. Từ `5a337cf`, ENV-02–05 và W09–12 qua phần 08B. ENV-07 Đà Lạt HTTP 200 trên Chrome và Edge. T2 Extended 43 selector, 328 unit, 102 Chromium. P2 hiên p95/p99 16,8 ms, so thủ công. Giữ [E08B-01/02](docs/KNOWN_ISSUES.md) và các issue cũ. Trước release xác minh lại [API phi thương mại và attribution](docs/ASSET_MANIFEST.md). |
| [08A](docs/evidence/08A/README.md) · Lake-Ce-VpGV7 | PARTIAL. Base toàn 08 `a67ba2e`. ENV-01–03 qua trên mock, T2 Extended 42 selector, 391 unit và 99 Chromium. P2 ô 02 p95/p99 16,8 ms, còn 4 khung >100 ms. Giữ [PB04-02, E08A-01/02](docs/KNOWN_ISSUES.md). |
| [Tích hợp 07](docs/evidence/integration-07/README.md) · Lake-C-G9I-BG | Từ `6d02ffd` qua `87a170a`, tăng kiểm đường đi và Creative. T2 Extended qua 41 selector, 384 unit và 98 Chromium. P2 cửa nhà p95 16,7 ms, draw đỉnh trung vị 64 → 79. Kệ trống cũng có khung >100 ms. Giữ [H07D-02/03, H07-01](docs/KNOWN_ISSUES.md). Tiếp theo kiểm máy thật, playtest và trace khựng theo yêu cầu cũ. |
| [07D](docs/evidence/07D/README.md) · Lake-C-G9I-BG | PARTIAL. [D83](docs/DECISIONS.md) nối LIFE-04–06, H12–H16 trên world v6. 12 món, 2 kệ, bản nháp Creative tách riêng và 4 trang nhật ký. T2 Extended 41 selector, 384 unit, 98 Chromium. P2 cửa nhà p95 16,7 ms. Phòng đủ đồ p95 16,8 ms, đỉnh 533,3 ms cần kiểm lại. Giữ [H07D-01/02/03](docs/KNOWN_ISSUES.md) và tất cả gate trước. |
| [07C](docs/evidence/07C/README.md) · Lake-02_4SFy4 | PARTIAL. [D82](docs/DECISIONS.md) nối LIFE-03/05 và H09–11 vào world v6 qua hàng ghi hiện có. T2 Extended qua 40 selector, 360 unit, 95 Chromium. P2 góc bếp p95 16,7 ms, trung vị đỉnh draw 26 → 27. Giữ [H07C-01](docs/KNOWN_ISSUES.md) và toàn bộ gate cũ. Điểm dừng này đã được D79 mở rộng. |
| [07B](docs/evidence/07B/README.md) · Lake-CjXh8Kf9 | PARTIAL. [D81](docs/DECISIONS.md) giữ IndexedDB v1, đọc v1–5, ghi v6. SAVE-01–05 và FISH-01–05 đạt tự động qua T2 Extended, 39 selector, 319 unit và 77 Chromium. P1 hiên đối chiếu thủ công, review-open. Giữ H07B-01, H07A-01/02 và mọi gate cũ. Chưa xác minh thiết bị đích, stress, soak và chi phí mở túi. Điểm dừng cũ đã được D79 mở rộng. |
| Hạ tầng QA D80 | [Các bước A–E](docs/TEST_STRATEGY.md) trên D71/D75 tại `c147ce5`. Dùng mã phiên riêng, kiểm cục bộ trước D, so snapshot sau D và tổng hợp chi phí. [Kiểm chứng](docs/evidence/testing/lifecycle.md) qua 38 selector, 61 unit, 5 Chromium. Mục tiêu tiết kiệm dài hạn chưa đo đủ. Giữ các gate khi mở 07B. |
| Mã đang đánh giá | Nhánh `main`, PA-01 tại `e38f6d4`, PA-02 và sửa tải cảnh tại `0294a56`, PA-03 tại `edaffcb`, PA-04 tại `0e30cba`, PB-01 tại `3df2ffa`, PB-02 tại `0fc56e1`, PB-03 tại `3d1d40b`, PB-04 tại `a9a3035`, PB-05A tại `51ae466`, QA V2 tại `0b9d3b3`, PB-05B tại `1c1fd5d`, PB-06 tại `b8974db`, tích hợp tại `6d02ffd`, 07A tại `c147ce5`, D80 tại `0fd32dd`, 07B tại `df2da33`, 07C tại `26f4988`, 07D tại `87a170a`, review 07 tại `a67ba2e`, 08A tại `5a337cf`, 08B tại `c90b486`, 08C tại `b532ea1`, 08D tại `3c381a5`, package `0.0.1`, world schema v6. |
| [07A](docs/evidence/07A/README.md) · Lake-BArGf-QB | PARTIAL. D79 mở 07 trên `6d02ffd`. T2 Extended qua 32 selector, 326 unit và 86 Chromium. Đã xử lý khựng lần rót đầu trên máy kiểm thử. Giữ H07A-01/02, 06A/06B PARTIAL. [Backlog 11](phases/11-qa.md) nhận chi phí vẽ và tải đầu. Chờ playtest và máy đích. Điểm dừng cũ trước 07B đã được D79 mở rộng. |
| Tích hợp sau PB-06 | Đã sửa mất giữ chuột khi nhấn 6 giữa hai khung và dây xuất hiện trước cán. Báo đúng bộ đệm động, chuẩn bị sớm texture và shader. Giữ save, luật, chất lượng và thời gian animation. [Clip trước](docs/evidence/integration-06/before/quick.webm) và [sau](docs/evidence/integration-06/after/quick.webm). |
| Kiểm lại | 82 Chromium và 8 ca Chrome/Edge đã chọn qua. P2 bến >100 ms từ 3 còn 0, hiên đỉnh 83,3 → 33,4 ms. Vườn còn 4 khung >100 ms. Mở mới tới HUD tăng 2,1%, reload tăng 2,8%. WASD khi kéo 40/40, vuốt giả lập 60 Hz p95 50,5 ms FAIL. |
| Ưu tiên kế tiếp | Trên máy thật xác minh PA02-01, PA04-01, PB04-02, PB05B-03 và các issue còn mở. Chơi thường và Giảm rung, đo chuột/phím, vuốt, đổi tool, điểm chạm, âm, rung và HUD. Giữ mốc tích lũy 06A `a9f7402`, 06B `0e30cba`. Giữ nghiệm thu cũ khi mở 07 có điều kiện. |
| Hạ tầng QA V2 | Từ `51ae466`, [D75](docs/DECISIONS.md) mở rộng D71 cho mọi phiên. Chọn T và P riêng, đối chiếu từng ca, dự kiến thời gian và cache trước khi chạy. [Phân tích log PB-02–04](docs/evidence/testing/v2.md) và [kết quả kiểm chứng](docs/PROGRESS.md). PB-05B và PB-06 áp dụng D75 cùng D71. |
| Tài liệu | Kit v1.1 và tệp bàn giao được bổ sung sau mốc `6cbf4ab`. Nếu checkout riêng mốc đó, bạn sẽ thấy bộ tài liệu cũ. |
| Kết quả kiểm toán trước PA-01 | Typecheck, lint, build và 136/136 unit qua. Chromium 45/47 qua. Chi tiết sự cố ở mục 7, số đo và điều kiện thử ở mục 13. |
| PA-01 · Lake-DhPs4UiX | Typecheck, lint, build và 151/151 unit qua. 46/47 Chromium và 2/2 ca di chuyển mới qua. Chạy lại riêng K11-01 trượt 2/2. Xem [số đo, ảnh và clip](docs/evidence/06A/PA-01/README.md). |
| PA-02 · Lake-BEB_P7oH | Typecheck, lint, build và 159/159 unit qua. Chromium 49/51, Chrome/Edge 11/12, LIFE-01 Chrome thử lại 2/2. [Đối chiếu góc nhìn, độ trễ và chi phí](docs/evidence/06A/PA-02/README.md). |
| Tải cảnh · Lake-vfrxTJrr | Dùng chung texture, ưu tiên shader cảnh tĩnh, gắn HUD và input sau khi vẽ khung chính. Production plain cold / warm 20,79 / 15,97 s → 3,43 / 2,41 s. [So sánh, ảnh và log](docs/evidence/06A/initial-load/README.md). |
| PA-03 | [PA-03a](phases/06a-player.md) kiểm WASD ngay khi đang kéo. Giữ lần nhấn ngắn đến tick kế, hủy theo từng pointer và biên dịch sớm shader đàn. Chạy cảm ứng, đổi phím, bên điều khiển, hành trình cần, độ nhạy riêng và kiểu giữ/bật tắt nằm trong Tạm dừng. [Kết quả](docs/evidence/06A/PA-03/README.md). |
| PA-03 · Lake-DsCKoUVp | PARTIAL. 172 unit, 11 ca Chromium và 4 ca Chrome/Edge được chọn qua. Khi kéo chuột 40/40 mẫu WASD dịch chuyển, p95 17,2 ms. Vuốt 60 Hz giả lập p95 51,9 ms, vượt 33,33 ms. Có khung dài lúc xoay lần đầu. [Chi tiết](docs/evidence/06A/PA-03/README.md). |
| Hạ tầng QA sau PA-03 | [D58–59](docs/DECISIONS.md) và [chiến lược kiểm thử](docs/TEST_STRATEGY.md) áp dụng từ phiên kế tiếp. Chỉ sửa cách chọn và chạy test. Không mở PA-04, không đổi trạng thái 06A. |
| Kiểm lại 06A · Lake-GJcCVuDV | [Đo trên HEAD 0e30cba](docs/evidence/06A/recheck-0e30cba/README.md). Đủ 144/144 góc, vuốt 60 Hz giả lập trượt 36/36 lần. WASD trong khi kéo đạt 40/40, p95 22,7 ms. K11-01 qua hai cấu hình. Giữ đường nhập hiện tại theo [D66](docs/DECISIONS.md). |
| 06B · PB-01 | Đã nối chọn đích P09–P12. Ưu tiên vật thấy trực tiếp, khi hụt dùng 2° chuột hoặc 4° chạm. Chung ID cho nhãn, viền, lệnh và khóa thu. Tùy chọn Gợi ý dụng cụ tắt sẵn. |
| PB-01 · Lake-CFq3L-ZM | [T3 trên build cuối](docs/evidence/06B/PB-01/t3.txt) qua 217/217 unit và 79/79 Playwright. [Bộ chọn](docs/evidence/06B/PB-01/strategy.txt) bổ sung PB-01 cho T2 qua 10/10. P09–P12 qua trong phạm vi tự động. [Ảnh và số đo](docs/evidence/06B/PB-01/README.md) có FPS trung bình lấy trung vị 59,42 → 59,10, một khoảng 5,35 s tại bến. Chờ playtest chọn đích, chưa kết luận pacing. |
| 06B · PB-02 | [Lệnh và phản hồi](docs/TECHNICAL.md) chia sẻ thời gian active với bàn tay. Thu có khóa ID và lứa, giỏ chờ đúng snapshot. Không thêm queue ghi. Xem [bằng chứng](docs/evidence/06B/PB-02/README.md). |
| Kiểm tra PB-02 | [T3 đầu](docs/evidence/06B/PB-02/t3-first.txt) 79/81 browser. Kiểm thêm capture mỗi tick và tách camera chính khi đo. [T3 cuối](docs/evidence/06B/PB-02/t3.txt) Lake-DzMYcON5 qua 11/11 test bộ chọn, 240/240 unit và 81/81 browser, gồm lỗi ghi và reload. Chưa xác minh cảm giác tay, loa và rung trên máy thật. |
| Chi phí PB-02 | Ba lượt 60 giây mỗi bản, p95 16,8 → 16,7 ms, khung >100 ms 8 → 4, vẫn lặp khi chọn cần. [Đo riêng tại ô 02](docs/evidence/06B/PB-02/probe.json), GPU trung vị 4,88 → 5,16 ms, p95 7,29 → 6,63 ms. Tiếp tục theo dõi K11-03 / P06-02. |
| Hạ tầng QA sau PB-02 | [D71](docs/DECISIONS.md) áp dụng cho mọi phiên. [Bộ chọn](scripts/test-changes.mjs) kiểm diff tích lũy, dùng lại PASS hợp lệ và tách đo hiệu năng. [T2 hạ tầng](docs/evidence/testing/optimization.json) qua 19/19 kiểm thử selector, 58/58 unit, 14/14 Chromium trong các nhóm riêng. Lệnh 270,59 giây, kiểm lại với PASS hợp lệ 3,32 giây. Chưa đo lại T3. [Tiến độ và giới hạn](docs/PROGRESS.md). Duy trì bảng phụ thuộc khi thêm test, kiểm AC trên phiên bản cuối. Không thay đổi thứ tự phase. |
| 06B · PB-03 | Từ `4c56694`. [Cổng, cửa kính và mẫu nhà](docs/evidence/06B/PB-03/README.md) dùng proxy động và thời gian active. Chỉ cổng lưu trạng thái qua Herd.open. Giữ world v5. Xem [giới hạn](docs/KNOWN_ISSUES.md). |
| PB-03 · Lake-DshnqzrJ | PARTIAL. Đã sửa mất báo lỗi ghi PB-02 khi ngắt input. [T2](docs/evidence/06B/PB-03/t2.txt) qua 20 selector, 253 unit, 69 Chromium cùng typecheck, lint và build. PB03-01 chờ playtest, PB03-02 còn khung 150 / 116,7 ms ở lần mở đầu. [Đo tuyến hiên–bến](docs/evidence/06B/PB-03/README.md) đạt trung vị 59,79 FPS trung bình, p95/p99 16,8 ms. Giữ K11-03 / P06-02. |
| 06B · PB-04 | [Hồ sơ vườn](docs/evidence/06B/PB-04/README.md) và [D73](docs/DECISIONS.md). Giữ gieo, tưới, hái qua dãy, van, phản ứng cây và đất, cử chỉ riêng cho 8 giống. Giỏ nhận đúng lứa sau ghi. [API và giới hạn](docs/TECHNICAL.md). T2 qua 269 unit, 77 Chromium. [Ảnh và video](docs/evidence/06B/PB-04/compare.html). PARTIAL, chờ máy đích, playtest và điều tra các khung dài khi xới, chọn hạt và thu lần đầu ở [PB04-01/02](docs/KNOWN_ISSUES.md). |
| 06B · PB-05A | [Chăm năm loài](docs/evidence/06B/PB-05A/README.md) theo [D74](docs/DECISIONS.md). Tay bám khớp, nhìn phần châm, chổi, nâng trứng, thu sữa và len. [Ảnh và video](docs/evidence/06B/PB-05A/compare.html). [T2](docs/evidence/06B/PB-05A/t2.txt) qua 284 unit và 79 Chromium. [Clip có âm](docs/evidence/06B/PB-05A/after/cow-audio.webm). PARTIAL, xem PB05A-01/02. Kiểm lại tay áo ở xa, điểm chạm, HUD che bình và âm trên máy thật. Ba lượt đo ở chổi còn một khung 116,6 ms, p95 trung vị 16,7 ms. Giữ playtest và gate cũ. |
| 06B · PB-05B · Lake-Cl4mOmsi | PARTIAL. [C01–C14](docs/evidence/06B/PB-05B/README.md) dùng hai tay PA-04, cần và dây theo tải, đỡ cá, cất giỏ hoặc thả sau ghi. Reload ở hiên giữ thẻ cá theo D76. [So sánh trước/sau](docs/evidence/06B/PB-05B/compare.html). T2 Extended qua 29 selector, 184 unit và 79 Chromium qua hai lượt. Lỗi căn cổng sân vịt lần đầu còn theo dõi. Không thay FSM, thưởng hay save v5. |
| Kiểm tiếp PB-05B | P2 dock 3 × 60 giây mỗi bản, p95 trung vị 16,8 → 16,7 ms, >100 ms 7 → 2. Khựng lặp khi đổi cần ở cả hai bản, lần đầu trên bản mới có lúc 1.499,9 ms. Giữ [PB05B-01–03](docs/KNOWN_ISSUES.md). Cần đo trên máy đích và playtest góc cầm, tầm nhìn, âm và rung. Giữ yêu cầu nghiệm thu. |
| 06B · PB-06 | PARTIAL. [Hồ sơ W01–07](docs/evidence/06B/PB-06/README.md) và [ảnh, clip](docs/evidence/06B/PB-06/compare.html). Bước theo mặt, dấu trên đất ẩm, lá và gió, nước ở ao và phao. Mái và độ ướt cục bộ theo D77, xem [API](docs/TECHNICAL.md). Giữ PB06-01/02 và tất cả issue cũ. |
| PB-06 · Lake-CkNqaxna | T2 Extended qua 30 selector, 314 unit và 81 Chromium qua hai lượt. PB05B-02 tái hiện cả hai bản, chỉnh helper căn cổng, giữ ngưỡng 0,24 m. P2 đi bộ 58,92 → 59,37 FPS trung bình lấy trung vị, còn một khung 166,6 ms khi xoay. Tại hiên, so thô 59,67 → 59,90, khóa so tự động không khớp sau chỉnh depth. Giữ kiểm lại trên máy đích, thường/Giảm rung, loa và tai nghe. Chưa nghiệm thu 06B. |
| Việc còn mở | PA02-01, PA04-01. Cần đo máy đích và playtest thường/Giảm rung rồi kiểm đầy đủ gate 06A. [Backlog Phase 11](phases/11-qa.md) nhận phần profiling chưa ảnh hưởng trực tiếp. Cần playtest chọn đích, nhịp chạm, âm và rung trên máy đích. Giữ PB03-01/02 và kiểm tiếp tiếp xúc PB-04 trên máy đích. |
| Mục đích tệp | Dùng độc lập để review kiến trúc, lộ trình và chất lượng, hoặc soạn prompt. Các liên kết tương đối dẫn tới mã, đặc tả và bằng chứng khi mở trong repo. |

**Cách đọc trạng thái** — DONE thuộc phạm vi nghiệm thu tại thời điểm đóng phase. PASS/FAIL thuộc một phép thử trên một build cụ thể. UNVERIFIED là thiếu bằng chứng. NOT STARTED là chưa triển khai phạm vi mới. Các con số ở mục 11–12 là tiêu chí hoặc thông số dự kiến. Mục 13 ghi mốc kiểm toán trước PA-01.

## 1. Sản phẩm và tầm nhìn

*A little farm. A quiet lake. A slower life.* Trò chơi 3D góc nhìn thứ nhất, một người chơi, trên trình duyệt desktop và mobile. Bối cảnh cao nguyên lấy cảm hứng Đà Lạt, gồm nhà gỗ, hiên nhìn ra hồ, rừng thông, vườn, nhà kính và đồng cỏ. Một cảnh liên tục, tiến trình lưu trên thiết bị, không cần tài khoản.

Người chơi có thể gieo một luống rồi nghỉ, thu trứng, câu một con cá hoặc dành cả phiên để mở rộng farm. Mục tiêu cho phiên 5 phút là làm được một việc có ích. Phiên dài hơn dành cho chăm sóc, sưu tập và tùy biến. 07A cho pha đồ uống và nghỉ bên lò. 07C cho nấu bốn món, thưởng thức ở bếp hoặc bán ở quầy. 07D cho sắp kệ, thử bố trí và xem nhật ký. Trời, ánh sáng và âm thanh thay đổi theo môi trường thuộc 08.

Tiêu chuẩn trải nghiệm là **điều khiển đơn giản, tiếp xúc thuyết phục, kết quả dễ hiểu**. Người chơi cần thấy nước chạm đúng ô, nghe chất liệu dưới chân và biết lúc nào đồ đã vào túi. Đây là đích thiết kế. Giữ quyền bỏ qua hoạt động, không phạt offline, không ép lịch, stamina, nhiệm vụ, nợ, chết vật nuôi hay quảng cáo. V1 không có multiplayer, xây tự do hoặc bản đồ mới. Xem [Game Design](docs/GAME_DESIGN.md).

## 2. Tech stack và kiến trúc đang chạy

Phiên bản theo [package.json](package.json) và [lockfile](package-lock.json). Node hỗ trợ `^20.19.0 || >=22.13.0`. Ứng dụng ESM dùng TypeScript 5.9.3, React/React DOM 19.3.1, Vite 8.4.3, Three.js 0.187.0 và React Three Fiber 9.8.2. Hình qua WebGL2, UI qua DOM/CSS, âm qua Web Audio. Kiểm tra bằng ESLint 10.17.0, Vitest 4.1.12 và Playwright 1.66.0. Không có backend riêng, đăng nhập hay cloud save. Vercel static là hướng triển khai dự kiến.

### Một thao tác đi qua hệ thống như thế nào

1. [main.tsx](src/main.tsx) thử WebGL2. [App](src/ui/App.tsx) quản lý vòng đời trang, dialog, tạm dừng và tải lười [Lake](src/render/Lake.tsx). Bàn phím, chuột và touch cùng đi qua `Input`. Lệnh và delta được lấy theo bước mô phỏng để tránh thực hiện lại khi một frame có nhiều tick.
2. `useFrame` trong Lake điều phối [FixedLoop](src/core/loop.ts) ở 60 Hz, tối đa 5 bước mỗi frame và báo bước bỏ. Di chuyển cập nhật pose, `FarmSession.step` tiến mô phỏng, `Interaction.update` xử lý lệnh trong ngữ cảnh hiện tại. Mỗi lần nhấn tương tác mang ID từ Input. Thu có thời lượng phải qua đủ tick và kiểm lại cùng lứa trước khi áp dụng. FSM câu có khóa điều khiển riêng. AI phân lượt quyết định 4 Hz, di chuyển ở bước mô phỏng, pulse nông trại 1 Hz.
3. Domain TypeScript kiểm điều kiện, tạo trạng thái mới và phản hồi. Ví dụ khi hái, kiểm ô chín và sức chứa trước khi đổi ô cùng túi. `FarmSession` đánh dấu thay đổi, tuần tự hóa lần ghi, theo dõi revision và bản đã commit. Cử động có thể phát ngay. Trước mỗi lần ghi lấy nhóm phản hồi của snapshot. Chỉ thêm vào giỏ tạm và xác nhận nhận hàng khi đúng phiên bản túi đã ghi.
4. Lake dùng [EyeMotion](src/core/camera.ts) nội suy vị trí mắt, đọc trực tiếp góc ngắm và delta đang chờ khi không khóa. Hướng phao vẫn xử lý một lần mỗi tick. Lake đồng bộ cây, đàn, cần, âm và hiệu ứng, cập nhật HUD theo sự kiện hoặc khoảng 0,125 giây. Có instancing, LOD cây, cache phản chiếu và cập nhật bóng khi cần. DPR hiện giới hạn theo `pointer: coarse` ở 1 hoặc 1,5. Chưa có ba preset hoàn chỉnh.

**Hai miền thời gian.** FarmClock chỉ tiến khi phiên chơi active. Hệ số 1×/2×/4× tác động tăng trưởng, nhu cầu và sản lượng, giữ nguyên nhịp câu. Pause, nền, thời gian đóng trang và đổi giờ máy không được bù tiến trình. [EnvironmentClock](src/core/environment.ts) chỉ cấp mẫu cho tick hiện tại. Mất mạng nhưng đang chơi vẫn tính giây active. Không dùng giờ trời tính tăng trưởng. Giữ mốc chốt khi phao chạm nước và Bite, world v6 và hàng ghi hiện có.

**Dữ liệu bền vững.** World v6 trong IndexedDB v1 có `current`, `previous` và `beforeReplace`, đọc dữ liệu Farm Retreat v1–5 hợp lệ. Revision được kiểm khi ghi, kết hợp Web Locks nếu hỗ trợ. Các thay đổi quan trọng yêu cầu ghi sớm, các lần ghi nối tiếp dùng snapshot. Khôi phục, nhập JSON tối đa 512 KiB và tạo mới có kiểm tra, xác nhận thay thế. LocalStorage settings v1 chứa sensitivity, assist, steady, fov và dynamicFov, tương thích bản cũ. Reload khôi phục tiến trình và phần thưởng cá đang chờ. Tại `ec82cf8` người chơi trở về hiên. Sau 09.8C, xử lý cá chờ trước H17, P07 vẫn về hiên.

## 3. Bản đồ thư mục và trách nhiệm

| Nơi đọc | Trách nhiệm và ranh giới |
|---|---|
| [src/config.ts](src/config.ts), [core/](src/core/), [input/](src/input/) | Nhịp tick, thông số hiển thị, namespace, pose và chuyển động trong `preview.ts`. `browser.ts` nối sự kiện trình duyệt, `input.ts` chuẩn hóa lệnh và hủy input. |
| [src/world/](src/world/) | `layout.ts` định nghĩa tọa độ, vật cản, điểm tương tác. `navigation.ts` kiểm di chuyển, ray và che khuất. `interaction.ts` xử lý tool, hold, hủy, nhãn và HUD. |
| [src/farm/](src/farm/) | `config.ts` giữ balance. `farm.ts` tạo, tiến thời gian, thao tác, van tưới, kiểm `validFarm`. `expansion.ts` tính điều kiện mở rộng. [session.ts](src/farm/session.ts) nối domain, AI, câu và hàng đợi ghi. |
| [src/animals/](src/animals/) | `config.ts` loài, sức chứa, cá thể. `herd.ts` nhu cầu và sản phẩm. `ai.ts` chọn hành vi, di chuyển. `actions.ts` chăm và thu. |
| [src/fishing/](src/fishing/) | `cast.ts` kiểm điểm rơi, `fishing.ts` điều khiển trạng thái và lực, `config.ts` thông số loài/cần, `journal.ts` sổ cá. |
| [src/inventory/](src/inventory/), [persistence/](src/persistence/) | `items.ts` sức chứa, `trade.ts` xem trước và giao dịch. `save.ts` hợp đồng snapshot, `world.ts` migration và repository, `settings.ts` cấu hình thiết bị. |
| [src/render/](src/render/), [audio/](src/audio/) | `Lake.tsx` nối loop và render pass. `Deck`, terrain, shore, sky, nature, structures dựng cảnh. Garden, plants, chickens, livestock, tackle biểu diễn gameplay. `FarmAudio` tổng hợp âm sau thao tác mở khóa. |
| [src/ui/](src/ui/), [public/](public/) | `App` điều phối lớp phủ. `Garden`, `Fishing`, `Inventory`, `Saves` và CSS là giao diện. Public có `lake.svg`. Phần lớn hình và âm tạo trong mã. |
| [tests/unit/](tests/unit/), [tests/browser/](tests/browser/) | Test logic và hành trình trình duyệt. [fullFarm.ts](tests/fullFarm.ts) dựng farm đầy, [legacy.ts](tests/legacy.ts) hỗ trợ dữ liệu cũ. [Playwright config](playwright.config.ts) quy định project và phạm vi. |
| [docs/](docs/), [phases/](phases/), [docs/evidence/](docs/evidence/) | Luật, quyết định, tiến độ, rủi ro, chỉ dẫn từng phase, ảnh và log đo lịch sử. [reference/fishing/](reference/fishing/) chỉ để đối chiếu luật câu. `dist/` và `test-results/` là đầu ra cục bộ. |

## 4. Phase đã đóng, đang làm và chưa bắt đầu

Theo [PROGRESS](docs/PROGRESS.md). Số unit là kết quả của bộ test tại từng mốc, không cộng dồn giữa các dòng.

| Phase | Phạm vi DONE tại thời điểm đóng | Bằng chứng lịch sử |
|---|---|---|
| [00 · Foundation](phases/00-audit.md) | Khởi tạo mới, scene thử, input, loop, storage | 14/12 · INIT-01–05, 16 unit, 16 browser |
| [01 · Farm World](phases/01-world.md) | Bản đồ, va chạm, hotbar, camera, desktop và touch | 14/12 · WORLD-01–03, 34 unit, 20 browser. WORLD-04 qua tại 04 |
| [02 · Farming](phases/02-farming.md) | 12 ô thử, 3 giống, chăm và thu, clock, save tối thiểu | 14/12 · FARM-01–07 theo phạm vi, 51 unit, 34 browser. Nhà kính kiểm ở 06 |
| [03 · Animals](phases/03-animals.md) | 3 gà, AI, nhu cầu, trứng và lưu | 15/12 · AN-01–04, AN-06 cho gà, 70 unit, 37 ca browser qua nhiều lượt |
| [04 · Fishing](phases/04-fishing.md) | FSM câu mới, 4 loài, sổ, Assist, phần thưởng chờ. Mốc vertical slice | 15/12 · FISH-01–05, WORLD-04, 90 unit, 5 ca câu và 17 ca hồi quy Chromium trên build cuối |
| [05 · Inventory](phases/05-inventory.md) | Túi, kho, quầy, phục hồi và đa thẻ | 15/12 · LIFE-01–02, SAVE-01–05, 99 unit |
| [06 · Farm Expansion](phases/06-farm-depth.md) | 8 cây, đất mở rộng, nhà kính, đủ 5 loài nuôi. Mốc alpha | 15/12 · FARM-01–07, AN-01–04, AN-06, 136 unit, 24 ca Chromium qua nhiều lượt |

**Còn PARTIAL** — 06A đã có PA-01–04. [D60–63](docs/DECISIONS.md) mô tả tư thế tay và máy câu. [D46–57](docs/DECISIONS.md) ghi cấu hình, tiếp xúc, camera, tải cảnh và điều khiển. Settings v1 bổ sung nhóm `controls` tùy chọn. Đọc dữ liệu cũ cho cả hai độ nhạy, chỉ áp dụng thay đổi khi ghi thành công. Ngữ cảnh âm thanh chuẩn bị khi tải nếu được phép, chỉ phát sau thao tác. **06B PARTIAL** — Đã triển khai PB-01–04, PB-05A, PB-05B và PB-06 theo D67 và D69. **Đã triển khai có điều kiện** — 07A–07D và 08A–D. **Đã kiểm tích hợp** — 08 PARTIAL. **Chưa bắt đầu** — 09, 10, 11, 12 và toàn bộ 24 bước con của 09–11, gồm 09.3A có điều kiện.

## 5. Gameplay đã triển khai và mức hoàn thiện

| Hệ thống | Chơi được ở mốc hiện tại | Giới hạn nghiệm thu |
|---|---|---|
| Thế giới | Bản đồ 150 × 150 m, mở phiên ở giường từ 09.8C, P07 về hiên, đường ra hồ và bến, vườn, chuồng, kho, quầy, đồng cỏ. Đi, chạy bằng Shift, nhảy, kéo nhìn, nhấp hoặc E và điều khiển touch. Hotbar 6 slot. | Tuyến di chuyển đã có test. Chuyển động, chạm vật và nội thất còn các bước 06A–07. |
| [Vườn](docs/FARMING.md) | Mở 24 → 36 → 48 ô ngoài, 100 xu mỗi 12 ô. Nhà kính 12 ô mua riêng 200 xu, khô chậm, cách mưa và có van. Xà lách, cà rốt, cà chua, dâu tây, bắp cải, hướng dương, khoai tây, bí đỏ. Cà chua và dâu có 3 lứa. | Có cuốc, bón, gieo, tưới và hái giữ qua ô, nhổ có xác nhận. Tưới +40, tối đa 100, cooldown 1 giây mỗi ô. Mốc hình cây 25/55/100%. Khô làm chậm, túi đầy giữ cây. 08 đã nối thời tiết, còn xác minh quyền Local và thiết bị. |
| [Chăn nuôi](docs/ANIMALS.md) | Khởi đầu 3 gà. Tối đa 5 gà, 3 vịt, 3 dê, 2 cừu, 3 bò. Máng ăn, nước, nghỉ, vuốt, dọn, gắn bó và thu. Lấy trứng tại ổ, giữ 2 giây lấy sữa, 3 giây xén len. | Tích tối đa 2 lượt, kiểm ID sản phẩm đã thu. Thiếu ăn hoặc nước làm chậm sản xuất. Giữ hồi quy reload K11-01 đã qua sau tối ưu. AN-05 stress 16 con còn chờ 11.5. |
| [Câu cá](docs/FISHING.md) | Rô phi, chép, trắm cỏ, hồi vân. Tích lực 1,5 giây, tầm 3–25 m, chờ, cắn, kéo, giữ/thả, kỷ lục. Cửa sổ giật 4 giây, Assist 7 giây. Quá căng >80% liên tục 2 giây hoặc quá chùng <20% trong 3 giây sẽ mất cá, Assist nhân đôi thời hạn. | Có hồi quy FSM và pending. Chốt loài/thời gian chờ khi phao chạm nước, thông số kéo khi bite. Không khôi phục giữa lúc quăng/kéo. Chưa kiểm với nguồn môi trường live. |
| [Kinh tế và túi](docs/LIFE_ECONOMY.md) | 100 xu, 6 hạt mỗi giống xà lách, cà rốt, cà chua và 6 phân. Túi 24 ô, kho 48, stack 99. Xem giá, số lượng, xác nhận giao dịch, chuyển kho, mở đất và chuồng. Cứu trợ 3 hạt xà lách khi còn dưới 4 xu, hết hạt ở cả hai ngăn, hết cây và còn chỗ. | Có guard thiếu tiền, đầy kho, giao dịch lặp. Cân bằng thu nhập, giá và tốc độ mở rộng chờ playtest dài. 07C đã có nấu và bán món. |
| [Lưu và phục hồi](src/persistence/world.ts) | Tự lưu, lưu thủ công, bản trước, điểm trước thay thế, export/import và xử lý xung đột thẻ. | 8 ca inventory qua ở audit. Giữ kiểm reload gà và world v6 khi thay tải cảnh. Dữ liệu phụ thuộc origin và hồ sơ trình duyệt. |
| Đời sống và môi trường | Có nhà, công trình, sổ cá, thông tin đàn, âm công cụ, vật nuôi và câu. | Mẫu cửa, công tắc, ngăn kéo, nghỉ và đặt khay hoa chỉ tồn tại trong phiên. 07A thêm sinh hoạt trong nhà. 07D có sổ tổng và lưu đồ trên kệ. 08A–D đã nối thời tiết, giờ vùng, ánh sáng và âm thanh. Còn nghiệm thu trên thiết bị đích. |

## 6. Đánh giá chất lượng tại mốc audit và phần cần duyệt lại

Đánh giá dưới đây dựa trên mã, ảnh và test trong [audit 15 nhóm](docs/PROJECT_AUDIT.md). Cảm giác thư giãn, độ tự nhiên, độ mỏi và mức dễ học cần người chơi đánh giá. Các khoảng trống nêu tại mốc này không thay trạng thái mới ở đầu hồ sơ. 06A–06B đã có tay và tương tác chung, 07D có sổ tổng, 08D có âm bước và âm theo vùng. Kiểm hình và cảm nhận hiện hành ở 09.0.

| Khía cạnh | Quan sát có căn cứ | Điều cần xác minh hoặc cải thiện |
|---|---|---|
| Đồ họa | [Vườn](docs/evidence/06/garden.png) đọc rõ luống và giống. [Kính](docs/evidence/06/interior.png) có khung mái, lối gỗ và van. [Bò](docs/evidence/06/cow.png) có hình dáng và mảng lông dễ nhận. | Lá phẳng, quả lặp, chân và thân còn lộ khối, hàng thông ít biến thiên. Cần xem chuyển trọng lượng, bóng tiếp xúc và chuyển LOD trong clip. Chưa duyệt art cuối. |
| Gameplay | Các vòng trồng, nuôi, câu, bán, tái đầu tư và lưu đã liên kết. Hủy và đầy túi có đường xử lý. | Độ sâu sinh hoạt và động lực chơi nhiều phiên chưa được kiểm chứng. Chưa đủ dữ liệu để đổi balance. |
| Player Movement | [move](src/core/preview.ts) lấy hướng theo yaw, đi 2,65 m/s, chạy 4,8 m/s, mắt 1,65 m, pitch ±1,42 rad. Tăng tốc trong 12 tick khi đi, hãm 10 tick. Camera có nhịp bước, lắc theo gia tốc, đáp và Giảm rung. FOV 65–90°, mặc định 70°, mở rộng khi chạy là tùy chọn. | Dốc/bậc mới ở fixture. Chưa có âm bước, rig chung hoặc chạy touch tương đương Shift. Chưa có đánh giá độ mỏi, chóng mặt của người chơi. |
| World Interaction | [Navigation](src/world/navigation.ts) dùng lưới 5 m, bán kính 0,32 m, bước con ≤6 cm. Ray trung tâm xét hộp gần nhất và che khuất trong tầm 2,5 m. Đã có giữ tưới, chăm, thu và câu. | HUD, viền và lệnh còn có thể truy vấn đích riêng. Dễ lệch khi mục tiêu di động. Thiếu tay dùng chung, dung sai ngắm và mốc tiếp xúc. Ảnh vuốt gà/xén len trong audit chủ yếu cho thấy phản hồi HUD. |
| UI/UX | Có dialog, focus-visible, safe area, thông báo ghi, [giá và tồn](docs/evidence/05/touch-shop.png), [chọn giống](docs/evidence/06/compact-seeds.png), [chỉ báo căng dây](docs/evidence/04/touch-fight.png). | Bảng hạt sát joystick và hotbar ở màn nhỏ. Sổ còn tách, thiếu menu chính, tutorial và trợ năng toàn cục. Chưa có kết luận về tỷ lệ bấm nhầm trên máy thật. |
| Âm và phản hồi | Âm tổng hợp sau gesture, có mute, pan và suy giảm theo vị trí đàn. Hình tay cầm cần và dây đã có. | Cần nhịp bước theo vật liệu, âm trong/ngoài nhà, chuyển cảnh mượt, nghe thử và thử rung trên phần cứng. |

## 7. Hạn chế, technical debt và known issues

### PA02-01 · OPEN · độ trễ vuốt

[Bản PA-02](docs/evidence/06A/PA-02/README.md) từng ghi p95 52,6 ms khi vuốt ở 60 Hz giả lập. [Đo lại PA-04](docs/evidence/06A/recheck-0e30cba/README.md) có p95 54,8 ms từ timestamp tới ma trận chính, vượt 33,33 ms. P95 trước khi nhận là 53,0 ms và sau khi nhận là 3,7 ms, tính độc lập. Trang chỉ đổi màu theo rAF cũng mất 49,8 ms trước listener. Cần đo trên thiết bị đích và ghi riêng playtest độ mỏi, độ trễ cảm nhận và chóng mặt. Khi xoay lần đầu có khoảng rAF 150,1 ms.

### K11-01 · đã qua kiểm tra hồi quy sau tối ưu tải cảnh

Ngày 16/12, trên `0e30cba`, commit IndexedDB sau reload ở 4,063 s trên desktop và 4,280 s trên cảm ứng giả lập. Cả hai tăng một revision và hai giây active, giữ hai trứng cùng tên, gắn bó và sản phẩm. Giữ hạn kiểm tra 10 giây.

Bản cuối `Lake-vfrxTJrr` qua typecheck, lint, build, 159 unit. [Chăm gà desktop](docs/evidence/06A/initial-load/save.txt) và [cảm ứng giả lập](docs/evidence/06A/initial-load/retry.txt) có giao dịch mới hoàn tất ở 3,954 và 5,129 giây tính từ điều hướng. Qua hạn gốc 10 giây, còn đủ hai trứng. [Hồ sơ kiểm tra](docs/evidence/06A/initial-load/README.md) tách lượt đầy đủ trên bản trung gian với các lượt kiểm lại sau khi sửa mất phím đầu. Các đoạn bên dưới ghi lịch sử trước tối ưu.

**Cập nhật PA-02** — Trước sửa, cả hai ca qua. Lượt Chromium đầy đủ sau sửa trượt cả hai khi chờ revision. Desktop có commit sau 13,500 s và touch giả lập sau 12,007 s kể từ điều hướng. Hai lần đọc muộn đều còn hai trứng. Xem [log](docs/evidence/06A/PA-02/chromium.txt). Không thay lịch ghi hay thời hạn kiểm tra.

**Cập nhật PA-01** — Lượt đầy đủ 46/47, touch giả lập trượt. Chạy lại riêng trượt cả desktop và touch. Ở hai lượt chẩn đoán, bản ghi mới hoàn tất sau 12,238 s và 10,751 s tính từ điều hướng. Đọc muộn thấy activeSeconds và revision tăng, còn hai trứng. Không kết luận mất save. Giữ hạn 10 s từ canvas visible. [Timeline và giới hạn](docs/KNOWN_ISSUES.md). Phần sau là quan sát trước khi triển khai.

[Ca chăm gà](tests/browser/animals.spec.ts) dừng ở dòng 143 khi chờ revision sau reload tăng trong 10 giây. Lượt đầy đủ ghi desktop 39 → 39, touch giả lập 36 → 36. Chạy riêng vẫn trượt cả hai, lần lượt 39 → 39 và 38 → 38. Kiểm tra trước reload đã thấy hai trứng và việc dọn chuồng. Các assertion nội dung sau điểm chờ chưa chạy.

Trong **lượt trace desktop riêng**, snapshot trước reload và hai lần đọc sau đó trùng nhau ở revision 37, vẫn có 2 trứng. Lần evaluate thứ hai mất khoảng 9,93 giây, đồng thời có cảnh báo bỏ 129 bước. Thời gian này bao gồm chờ trình duyệt. Chưa biết lúc nào mô phỏng chạy lại hoặc giao dịch mới hoàn tất. **Chưa có kết luận mất save, lỗi IndexedDB, GPU hay lỗi test.** Trace tạm không nằm trong Git. [Nhật ký và giới hạn suy luận](docs/KNOWN_ISSUES.md) là nguồn đối chiếu.

### Các vấn đề khác cần giữ mở

| ID | Rủi ro hoặc giới hạn thực tế | Cách xử lý dự kiến |
|---|---|---|
| P03-05 | Khi mở lại, AI tính lại hành vi tại vị trí lưu. Thời gian chờ vuốt có thể lệch dưới một giây do đồng hồ active lưu theo giây nguyên. | Kiểm ranh giới cooldown khi điều tra reload. |
| P05-03, P06-04 | Chỉ lần ghi hoàn tất được bảo đảm khi đóng cưỡng bức. Thẻ chỉ đọc cần tải lại để nhận quyền ghi. Build cũ không đọc v6. | Thử ghi chậm, quota, xung đột, bản hỏng, khôi phục và xuất dữ liệu trong bộ nhớ. Dùng profile thử riêng. |
| P00-01, P06-02 | Chunk Lake còn cảnh báo, vườn đầy có khung hình rất dài dù trung vị gần 60 FPS. | Đo từng pass, CPU, GC và shader trước khi hạ chất lượng. P06-01 về cập nhật ẩm đã đóng. |
| P05-04, P06-03 | Giá, hệ số khí hậu và tốc độ kiếm tiền là cấu hình thử. | Ghi hành trình kiếm và tiêu xu qua nhiều phiên trước thay đổi. |
| P06-05, K11-04 | Thiếu máy thật, duyệt hình/âm, bộ nhớ dài hạn, ngân sách theo thiết bị và quyền Local thật. ENV-07 có Live Đà Lạt 08B. | Giữ UNVERIFIED cho từng phần còn thiếu. |
| K11-02, K11-03 | Rủi ro tích hợp công thức cá và thay pose camera. | Giữ xác minh ở mục 14, đối chiếu D81 và D82 khi đóng 07. |

Nợ kiến trúc tập trung tại `Lake` đang điều phối simulation, khóa câu, hiệu ứng và pass hình, và `App` đang giữ nhiều trạng thái panel/input. Việc tách các phần này nên bám theo thay đổi cụ thể và có test giữ nguyên thứ tự tick. P06-07 về xác nhận thu hoạch quá sớm đã đóng theo D40, cần phân biệt với K11-01.

## 8. Quyết định kỹ thuật cần giữ

[DECISIONS](docs/DECISIONS.md) lưu diễn biến D01–D87. Khi viết prompt, phân biệt hành vi hiện tại với hướng thiết kế đã chọn.

- **D06, D08, D12–15.** Dự án greenfield, không nhập source hay save Fishing Retreat. Giữ hệ mét trên mặt XZ, pose và input dùng chung, gameplay TypeScript tách renderer. Mặc định dùng collision đơn giản và stack hiện có.
- **D16–25, D35–39.** Giữ luật tăng trưởng, sản lượng, nhu cầu và các ID ổn định qua mở rộng. Đặt thông số trong config. Thay mesh, khoảng cách vẽ hay clip không được đổi tick sản xuất.
- **D26–33.** Mỗi lần bắt tạo `pendingCatch` và cập nhật sổ một lần theo catch ID. Keep chuyển vào túi, Release vẫn giữ kỷ lục. Nếu đầy có thể cất bớt đồ hoặc thả. Dữ liệu v6 kiểm từng loài theo `túi + kho = kept − sold − consumed` ([D81](docs/DECISIONS.md)).
- **D34, D40.** Tách version world, DB và settings. Giữ khóa, revision, backup và kiểm tra dữ liệu khi thay thế. Phân biệt phản hồi đầu vào với xác nhận đã nhận đồ. Một lần ghi cũ hoàn tất không xác nhận cho lần mới.
- **D41–45 · hướng Kit 1.1.** Chốt pose trước khi nâng chọn đích, chốt giao dịch trước nhà. Dự kiến thêm lớp nối cho pose, đích, phản hồi và môi trường khi cần. Giữ logic commit độc lập animation, âm và rung. Migration bếp theo D81. Duyệt asset theo hình, chi phí và quyền sử dụng.

## 9. Từ Development Kit v1.0 đến v1.1

Đối chiếu roadmap ở `6cbf4ab` với [roadmap hiện tại](docs/ROADMAP.md). Số phiên bản Kit mô tả bộ tài liệu phát triển. Lần nâng Kit không thay runtime, dependency, schema, build config hay kết quả 00–06.

| Trước v1.1 | Thay đổi trong v1.1 |
|---|---|
| 13 phase 00–12, từ 06 sang 07 | 15 phase cấp chính. Chèn 06A và 06B, giữ mục tiêu nhà, môi trường và release. |
| 09 Art polish, 10 UX, 11 Optimization & QA là ba phase tổng | Ban đầu tách 10, 6, 6 bước. D86 nâng lên 12, 6, 6, gồm 09.3A có điều kiện. D118 đưa số bước trong danh mục lên 15, 7, 6. Mỗi bước có file, dependency, AC, cách kiểm, phạm vi loại trừ và prompt. Phase cha còn gate tích hợp. |
| Luật theo domain và gate tổng | Bổ sung kiểm toán 15 nhóm, [ma trận tương tác](docs/INTERACTION_MATRIX.md), chuẩn tay, camera, vật liệu, hình, UI, profiling và QA. |
| Đã có yêu cầu ảnh, license và hiệu năng | Quy định sáu góc so sánh, duyệt ảnh thật, đo trước/sau từ 06A, frame pacing, stress, chơi thử và điều kiện dừng. |

Ma trận có **118 ID** sau khi thêm H17 và P13. 45 “Có” cần hồi quy, 41 “Nâng” đã có nền và thiếu một phần, 32 “Mới” chưa có hành vi đó ở mốc phân loại. Một dòng có thể áp dụng nhiều đối tượng. Cột phản hồi đích là yêu cầu cho tương lai. Không dùng tổng số ID làm số tính năng hoàn thành.

## 10. Roadmap v1.1 và dependency

**Đã đóng** — 00 → 01 → 02 → 03 → 04 (vertical slice) → 05 → 06 (alpha).

**Kế hoạch** — 06A → 06B → 07 → 08 → 09 → 10 (beta) → 11 (ứng viên phát hành) → 12. Mỗi bước cần gate trước, với các lần mở có điều kiện theo [D67, D69, D79, D84 và D87](docs/DECISIONS.md). Đóng hết bước con vẫn phải kiểm gate tích hợp của phase cha.

| Phase chưa đóng | Sau | Mục tiêu | Gate cấp phase |
|---|---|---|---|
| [06A · Player Movement & Game Feel](phases/06a-player.md) | 06 | Ổn định pose, camera, điều khiển và tay | PA-01–04, WORLD-01–04, FISH-01–05, SAVE-01–05 |
| [06B · World Interaction & Physical Simulation](phases/06b-interaction.md) | 06A, ngoại lệ PB-01–04, PB-05A, PB-05B và PB-06 theo D67 và D69 | Chọn đúng đích, tác động một lần, phản hồi khớp vật | PB-01–04, PB-05A, PB-05B, PB-06, WORLD-01–04, FARM-01–07, AN-01–04 và AN-06, FISH-01–05, SAVE-01–05 |
| [07 · Homestead & Daily Life](phases/07-homestead.md) | D79 trên 06A/06B PARTIAL | Nội thất dùng được, bếp, trang trí, sổ | LIFE-03–06, lối đi, SAVE-01–05, FISH-01–05 |
| [08 · Weather, Time & Audio](phases/08-environment.md) | 07 PARTIAL, D84 đã mở tới tích hợp 08 | Một nguồn môi trường cho hình, âm và gameplay | ENV-01–07, UX-05, hồi quy chung |
| [09 · Visual Overhaul & Immersion](phases/09-visuals.md) | 08 PARTIAL, D87 riêng 09.0 và D88 riêng 09.0A | Hình nhất quán từ cảnh xa đến tay người chơi | VA-00–09, VA-00A, VA-03A, VA-08A, VA-08B, VA-08C, UX-04 và UX-07, đủ quyền, hết placeholder, hồi quy qua |
| [10 · UI/UX Overhaul](phases/10-ux.md) | 09 | Luồng dễ đọc, thao tác được trên hai loại input | UI-00–05, UI-01A, UX-01–03 và UX-06, SAVE-01–05 |
| [11 · Performance Optimization & QA](phases/11-qa.md) | 10 | Đo, tối ưu và thử ứng viên phát hành | PF-00–05, AN-05, QA-01–05 và mọi AC lõi |
| [12 · Release & Deployment](phases/12-release.md) | 11 | Đóng gói, preview, hướng dẫn và phát hành khi có quyền | REL-01–04, không còn blocker nghiêm trọng |

[Roadmap](docs/ROADMAP.md) ghi ước tính từng bước và quota tương đối. Quy mô danh mục 09–12 khoảng 36–60 phiên, từ 09.8A còn 24–40 phiên. Xét lại sau mẫu mặt bằng A. Thời gian chờ duyệt, thiết bị, công việc ngoài và phiên bổ sung tính riêng.

## 11. Phạm vi và Acceptance Criteria của các bước kế tiếp

Đối chiếu [ACCEPTANCE](docs/ACCEPTANCE.md) và từng file phase. Các mã VA, UI, PF ánh xạ tới 28 bước trong danh mục 09–11. Giữ nguyên AC cũ. Dù tách hay gộp 09.3A, tổng hợp đủ VA-03A tại 09.9.

### 06A · Chuyển động, camera và tay

| Lát công việc | Thay đổi cần đạt | Cách nghiệm thu |
|---|---|---|
| PA-01 · Movement | Lấy baseline trước sửa. Vận tốc ngang, hãm, grounded, độ cao, bậc, dốc, trượt, nhảy, đáp, quãng đường thật. | Replay 10 giây ở 30/60/90/144 FPS, cùng tick và không bỏ bước, lệch cuối ≤0,05 m và ≤0,5°. Lặp 10 lần đi–dừng không trôi, không lặp bước/đáp. Đi đủ tuyến, hai phía ngưỡng và mép bến. |
| PA-02 · Camera | Tách hướng ngắm khỏi bob, sway, thở, đáp và FOV. Xử lý trần, tường, giảm chuyển động. | Ma trận đứng yên và reset giữ chuẩn. Ngắm/cast không lệch. Ở 30/60 ổn định, ≥30 mẫu mỗi kiểu nhìn, p95 từ event tới frame đổi hướng ≤2 chu kỳ hiển thị. |
| PA-03 · Input | Độ nhạy chuột/touch riêng, remap, giữ hoặc bật/tắt, chạy touch, joystick, đệm lệnh có giới hạn và migration settings. | Thử đổi thiết bị, ba ngón, hủy riêng, mất capture, blur, xoay, phím trùng, reload, lỗi lưu. Không kẹt giữ, tự nhảy hoặc quăng. |
| PA-04 · First-person rig | Hai tay và cẳng tay, neo cầm của 6 slot tay trống, cuốc, hạt, bình, giỏ, cần. Dùng lại tackle. Cuốc hai tay, tưới từ đầu vòi, giỏ hiển thị theo thời gian chơi. | Kiểm ở FOV 65/70/90°, cạnh tường, khi nhảy và đổi nhanh. Tay không xuyên, tư thế liên tục, phao còn rõ. T3 tự động đạt 75/75. Còn trễ vuốt 60 Hz giả lập, khung dài và playtest thường/giảm. |

[Player Experience](docs/PLAYER_EXPERIENCE.md) đề xuất thử 0,20 giây tăng tới tốc độ đi, ≤0,18 giây hãm từ đi, bậc 0,18 m và dốc 25°. Đây là điểm bắt đầu để hiệu chỉnh. 06A chỉ làm mẫu bậc/dốc, địa hình hoàn chỉnh thuộc 09.1. Giữ WORLD về tuyến, camera, touch và khả năng câu.

### 06B · Tương tác và mô phỏng vật lý nhẹ

PB-01–04, PB-05A, PB-05B và PB-06 đã triển khai. D69 mở riêng tới PB-06. D79 cho mở 07 có điều kiện, giữ nguyên mọi yêu cầu nghiệm thu 06A và 06B. Giữ [hợp đồng proxy](docs/TECHNICAL.md) khi nối nội dung nhà. Kiểm cả chuột/phím và touch theo [World Interaction](docs/WORLD_INTERACTION.md) và từng ID trong ma trận.

| Lát công việc | Phạm vi | Cách nghiệm thu |
|---|---|---|
| PB-01 · Chọn đích | Một kết quả cho nhãn, viền và hành động. Dung sai, ưu tiên theo ngữ cảnh, đường nhìn và khóa ID. | Hai ô sát, con trước máng, vật khuất, biên 2,5 m. Không chọn xuyên, đổi nhầm hoặc tự kích hoạt hành động phá hủy. |
| PB-02 · Giao dịch | Mỗi ý định có mốc chạm, kiểm điều kiện, hủy và trạng thái kết quả. | Replay 1/5 tick mỗi frame, nhấn đúp, bỏ clip, lặp cue, lỗi ghi, reload trước/sau commit. Tối đa một kết quả, hủy sớm không trừ đồ. |
| PB-03 · Vật có thể dùng | Proxy cổng, cửa, cửa sổ, ngăn kéo, công tắc, ghế/giường và nhấc–xoay–đặt snap. | Hình, âm, collider khớp. Có hủy và lối ra, không kẹp người hay chắn spawn. Mẫu thử chưa bao gồm lưu nhà. |
| PB-04 · Vườn | Chạm đất, rắc hạt, bón, dòng nước, van, hái theo loại và giữ kéo qua ô. | Thử dãy ô xen khóa/chín, quay lại, thiếu hạt, túi đầy. Giữ đúng nguồn, cooldown và số lứa. |
| PB-05A · Animal Interaction & Animation | Phản ứng 5 loài, chăm, vuốt và thu. | Hủy trước ngưỡng, đổi ID sản phẩm, không nhân sản phẩm. |
| PB-05B · Immersive Fishing Interaction & Animation | Hai tay khi quăng, giật, quay máy, chịu lực, bắt và thả. Giữ neo PA-04. Chi tiết model, vật liệu và hiệu ứng ở 09.4. | Dây, phao, cá quẫy, mở sổ giữa bite, reload pending. Cùng seed cho cùng thưởng. |
| PB-06 · Vật liệu và mái | Nhịp bước, cỏ/lá, dấu chân tạm, nước bắn, gió, vùng trong/ngoài trời bằng mẫu cục bộ. | Qua đất, gỗ, mái và kính dưới mưa thử. Không xuyên mái hoặc tưới sai, âm khớp bước, thu hồi hiệu ứng. Nguồn live thuộc 08. |

### 07 · Hoạt động trong nhà

[Kế hoạch](phases/07-homestead.md) và [kết quả 07A](docs/evidence/07A/README.md). Base tích lũy 07 là `6d02ffd`. 07A Home Interaction & Daily Activities dùng tay, proxy và đồng hồ active trên nền 06B. Cửa kho hai cánh, ghế trong nhà, lò sưởi và hai bàn trà dùng được. Nhắm bàn, tương tác rồi chọn bằng nút hoặc phím hai ô đầu. Nhấn lại khi đang uống để dừng. X, rời đích, đổi dụng cụ hoặc pause đều ngắt. Trạng thái nhà chỉ trong phiên, giữ world v5.

[07B Persistence & Data Migration](docs/evidence/07B/README.md) đã thêm [world v6](docs/TECHNICAL.md), sổ cây và món, khóa thành phẩm và vị trí vật. Giữ dữ liệu phiên của 07A ngoài save. [07C](docs/evidence/07C/README.md) dùng ID công thức để mở khóa khi đã lưu lần nấu đầu. [07D](docs/evidence/07D/README.md) dùng [vị trí kệ](src/world/decor.ts), [mô hình](src/render/decor.ts) và [nhật ký](src/ui/Homestead.tsx). Dùng mặt kệ mở bảng, chọn món hoặc Creative, nhắm vật để nhấc lại. Trang đã mở lấy từ snapshot ghi thành công, không suy ngược từ túi. Giữ Creative thử đồ độc lập với W11. [Nghiệm thu từ `6d02ffd`](docs/evidence/integration-07/README.md) còn mở. Không thêm chỉ số đói hoặc tự tua giờ khi nghỉ.

**08D · Môi trường và âm thanh** — [Shelter](src/world/shelter.ts) và [Surroundings](src/world/surroundings.ts) cung cấp mái và cover. [Fixtures](src/world/fixtures.ts) giữ cửa nhà, đèn theo ID, override Auto/on/off, gió qua cửa sổ và lò. [Lake](src/render/Lake.tsx) chuyển draft/crackle cho [âm thanh](src/audio/farm.ts). Giữ trạng thái phiên ngoài world v6, thời gian môi trường độc lập tiến trình farm. 08C dùng [Atmosphere](src/world/atmosphere.ts) để nội suy hình trên cùng nguồn 08A–B. [Soundscape](src/audio/soundscape.ts) dùng lại nội suy của 08C, hướng nhìn, bờ hồ/ao, vật liệu và trạng thái thế giới. Từ Tạm dừng → Âm lượng chỉnh Tổng, Môi trường, Hiệu ứng. Nút Âm giữ mute qua tải lại. Settings v1 đọc thêm `audio` tùy chọn. Nếu không ghi được, mức âm vẫn có hiệu lực trong phiên. Chưa kiểm hoàng hôn thật hay nghe dài trên thiết bị đích.

- **LIFE-03** — Salad, trứng chiên, cá nướng, súp rau. Hành động active 2–5 giây. Kiểm nguyên liệu và chỗ trống ngay trước giao dịch. Hủy sớm không mất đồ, reload không nhân món, có thể dùng hoặc bán.
- **LIFE-04** — 12 vật trang trí đặt theo điểm snap, xem trước, xoay, xác nhận/hủy, lưu đúng và không chắn cửa hay tuyến đi.
- **LIFE-05–06** — Hoạt động tự chọn, không phạt. Sổ cây, cá, vật nuôi, công thức mở đúng mốc, không lặp unlock. Giữ sổ cá và thành tích cũ.

### 08 · Giờ, thời tiết và âm thanh

[Kế hoạch 08](phases/08-environment.md) gồm 08A hai đồng hồ và mô phỏng → 08B API và chế độ → 08C thời tiết và ánh sáng → 08D âm thanh không gian. D84 cho phép tới hết nghiệm thu tích hợp 08. [Nguồn](docs/TIME_WEATHER.md) mặc định Đà Lạt, Local tùy chọn, Creative tách thử kệ. Từ Tạm dừng chọn Thời tiết & giờ. Dùng `?env=V1` tới `?env=V6` để cố định mẫu và tránh mạng. V5 dùng mưa và mái 08C. Công tắc hiên điều khiển cả đèn trần. [Kiểm tích hợp](docs/evidence/integration-08/README.md) từ `a67ba2e` đến `3c381a5` theo D71/D75/D80. 08 vẫn PARTIAL. D87 mở riêng 09.0. Giữ base này khi bổ sung nghiệm thu 08.

- **ENV-01–03** — Pause, background và reload không tăng farm time. Đổi giờ hoặc mode không nhảy growth. Một snapshot mỗi tick cho cây, trú mưa và cá. Giữ nhà kính cách mưa và không đổi kết quả sau bite.
- **ENV-04–05** — Đã kiểm đơn vị và ghi nguồn Open-Meteo tại 08B. Kiểm lại điều khoản trước phát hành. Refresh mỗi 15 phút active, timeout 8 giây, stale 60 phút. Hủy yêu cầu cũ, loại phản hồi muộn. Thử từ chối quyền, offline, cache, fallback có nhãn. Creative không fetch.
- **ENV-06–07, UX-05** — Ánh sáng và âm chuyển mượt, Auto tôn trọng lựa chọn tay. Kiểm unlock, mute, crossfade và nghe thật. Thiếu lượt live ghi ENV-07 UNVERIFIED và chưa đóng phase.

### 09 · Visual Overhaul & Immersion

| Bước và mục tiêu | Sau | Phạm vi | Điều kiện nghiệm thu chính |
|---|---|---|---|
| [09.0 · Visual Audit & Art Direction](phases/09.0-audit.md) | 08 PARTIAL, D87 | Sáu góc V1–V6, ba cụm chuẩn, bảng màu và tỷ lệ. | **VA-00** · Đủ 6 góc tái lập trong dung sai, bảng quyết định có nguồn và chi phí, hướng mẫu được duyệt. |
| [09.0A · Graphics Foundation & Multi-device Support](phases/09.0A-graphics.md) | 09.0 + D88 | Nền ba mức, input, reset, gương, tải và tài nguyên. | **VA-00A** · Cấu hình lặp được, bảo toàn gameplay, kiểm chi phí từng pass, gương khi khuất và khi quay lại. |
| [09.1 · Terrain & Landscape](phases/09.1-terrain.md) | 09.0A | Đường đất, lớp đất/đá, bờ và chuyển tiếp sân–vườn. | **VA-01** · Đi đủ hai chiều và mọi nhánh không xuyên/rơi, bờ khớp cung 3–25 m, V1/V2/V4 không hở nền. |
| [09.2 · Vegetation & Nature](phases/09.2-vegetation.md) | 09.1 | Thông, cỏ, cẩm tú cầu, bụi, lá và gió. | **VA-02** · Đi qua cụm hai chiều không thấy vật thể bật đột ngột khi đổi LOD, gốc không trôi, tiếp xúc hồi phục, V1/V3 còn rõ tuyến. |
| [09.3 · Architecture & Interior](phases/09.3-architecture.md) | 09.2 | Nhà, hiên, kho, chuồng, kính, gỗ bến, nội thất và dụng cụ. | **VA-03** · Đi mọi lối, mở hết hành trình, 12 vật không xuyên nhau hoặc chặn lối, V3/V5/V6 không hở khe bất thường. |
| [09.3A · First-person Hands, Tools & Animation](phases/09.3A-hands.md) | 09.3 | Đánh giá từ 09.0. Chỉ thay chung khi cần. | **VA-03A** · Sáu slot, hai tay, điểm nắm, chạm đúng mốc và không đổi logic. Nếu gộp, ghi phân bổ cho 09.3–09.6 trước 09.4. |
| [09.4 · Water & Fishing Visuals](phases/09.4-water.md) | 09.3A hoặc 09.3 + quyết định phân bổ | Hồ, mép bờ, mưa, sóng, giọt, phản chiếu, khúc xạ và bộ cần. | **VA-04** · Thấy rõ phao và dây liên tục ở cả 3 m và 25 m, gợn trùng điểm rơi, đổi trời sau bite không đổi kết quả. FISH-01–05 qua. |
| [09.5 · Farming Visuals & Effects](phases/09.5-crops.md) | 09.4 | 8 cây × 4 giai đoạn, luống ngoài và kính, gieo/tưới/hái, tái sinh. | **VA-05** · 32 tổ hợp đúng với stage, cà chua/dâu đúng lứa, van chỉ tác động kính và không báo nhận trước ghi. |
| [09.6 · Animal Models & Animation](phases/09.6-animals.md) | 09.5 | Gà, vịt, dê, cừu, bò. Chất liệu da/lông, rig xương, blend và cue chăm. | **VA-06** · Năm loài qua checklist ANIMATION ở gần/xa, thu đúng mốc, 16 con không thay chu kỳ, V3 được so. |
| [09.7 · Lighting & Atmosphere](phases/09.7-lighting.md) | 09.6 | Trời động, ánh môi trường, đèn, bóng mềm, bóng tiếp xúc, AO và sương. | **VA-07** · Không nhảy sáng hoặc đè override. Đọc được biển và thao tác ở 4 buổi, bóng không rời chân. |
| [09.8 · Environmental VFX & Post-processing](phases/09.8-effects.md) | 09.7 | Mưa, giọt, nền ướt, bụi, lá rụng, côn trùng/đom đóm khi hợp cảnh, AA và màu. | **VA-08** · V5/V6 không có giọt trong nhà. W06/W07 phân biệt mái che và bề mặt ướt. Chuyển màu một lần, thu hồi hiệu ứng sau mưa. |
| [09.8A · Interior Overhaul](phases/09.8A-interior.md) | 09.8 | Phòng chính, góc ngủ và neo cho B/C. | **VA-08A** · Lối ra, LOS, H01–16 và snap cũ hoạt động. |
| [09.8B · Exterior Overhaul](phases/09.8B-exterior.md) | 09.8A | Mặt nhà, cửa kính, mái, hiên và đường về. | **VA-08B** · Hai hướng khớp, mưa, lò và P07 đúng. |
| [09.8C · Wake-up & Rest Experience](phases/09.8C-wake.md) | 09.8B | H17, H06 và P07 độc lập. | **VA-08C** · Một lần, bỏ qua an toàn, giữ pending và hai clock. |
| [09.9 · Visual Consistency & Quality Review](phases/09.9-review.md) | 09.8C | Nhà, mở phiên, sáu góc, đường đi, giờ, thời tiết, cận/xa, toàn bộ manifest. | **VA-09** · Đủ V1–V6, người dùng duyệt UX-04, đủ quyền UX-07, hết lỗi hình nghiêm trọng, hồi quy qua. |

### 10 · UI/UX Overhaul

| Bước và mục tiêu | Sau | Phạm vi | Điều kiện nghiệm thu chính |
|---|---|---|---|
| [10.0 · UI/UX Audit](phases/10.0-audit.md) | 09 | Từ mở trang tới rời phiên, gồm lỗi, mobile, pause, pending và nội dung 07/08. | **UI-00** · Mỗi màn có luồng hoàn tất, hủy và lỗi liên quan, bằng chứng trước sửa, chỉ số và nơi xử lý 10.1–10.5. |
| [10.1 · Cozy Design System](phases/10.1-design.md) | 10.0 | Token và thành phần chung trên các màn đại diện ở 10.0. | **UI-01** · Đủ trạng thái, đo tương phản ≥4,5:1 cho chữ thường và ≥3:1 cho chữ lớn/thành phần, vùng chạm ≥44×44 px, phóng chữ 200% dùng được. |
| [10.1A · Mouse Look](phases/10.1A-mouse-look.md) | 10.1 | P13, Pointer Lock, Escape và Kéo. | **UI-01A** · Không giữ nút, nhả đúng, không ảnh hưởng UI và touch. |
| [10.2 · Main Menu, HUD & Settings](phases/10.2-shell.md) | 10.1A + 09.8C | Chơi mới/Tiếp tục qua H17, credits, loading, pause, cài đặt, tutorial, HUD, tooltip và thông báo. | **UI-02** · Tiếp tục giữ world và pending, hủy tạo mới bảo toàn dữ liệu, pause dừng tick. Kiểm credits, ẩn HUD, toàn màn hình và bỏ qua/xem lại hướng dẫn (U01–U05/U08). |
| [10.3 · Gameplay UI](phases/10.3-gameplay.md) | 10.2 | Túi, kho, quầy, trồng, nuôi, câu, sổ bốn tab, bếp, trang trí, save/load. | **UI-03** · Kiểm các luồng bên trái, cả xác nhận nhổ và sổ đàn. Không mất hàng hoặc thêm bước thừa (I01–I14, F10, A14, C11–C14, H09–H16, S02–S06). |
| [10.4 · Mobile Controls & Responsive Design](phases/10.4-mobile.md) | 10.3 | Joystick, camera, nút chạy, nhảy, hold, slot, menu, bàn phím ảo, hướng và safe area. | **UI-04** · Ba ngón đi/nhìn/dùng đồng thời, hủy giải phóng độc lập, không kẹt sau xoay, bố trí lưu và reset được trên máy thật. |
| [10.5 · Accessibility & Interaction Polish](phases/10.5-accessibility.md) | 10.4 | Focus, remap, Assist, giảm chuyển động, mute/cue, micro-interaction, độ đọc và playtest. | **UI-05** · UX-01–03 và UX-06 đạt, luồng thừa bước đã giảm, không mất xác nhận an toàn, SAVE-01–05 qua. |

### 11 · Performance Optimization & QA

| Bước và mục tiêu | Sau | Phạm vi | Điều kiện nghiệm thu chính |
|---|---|---|---|
| [11.0 · Performance Audit & Profiling](phases/11.0-profiling.md) | 10 | Cold/warm, CPU, GPU, frame, draw, tam giác, heap, tải, asset, 3 cấu hình tham chiếu. | **PF-00** · Đủ ma trận số nền có thể lặp, trần theo thiết bị và danh sách chi phí xếp theo tác động. Không quy GPU từ rAF. |
| [11.1 · CPU & Game Loop](phases/11.1-cpu.md) | 11.0 | FixedLoop, AI, collision, query, đồng bộ vườn, HUD và React commits. | **PF-01** · Cùng seed và tick cho cùng pose trong dung sai, world, sản lượng và catch ID. Giảm chi phí đã xác định hoặc chứng minh đã trong trần. |
| [11.2 · GPU & Rendering](phases/11.2-gpu.md) | 11.1 | Culling, instancing, LOD, shader, vật liệu, bóng, gương, post và occlusion phù hợp. | **PF-02** · Giảm chi phí mục tiêu hoặc chứng minh trong trần, không vượt draw theo mức thử, V1–V6 không regression. |
| [11.3 · Memory & Asset Loading](phases/11.3-memory.md) | 11.2 | Cache, mesh, texture, streaming, lazy load, dispose, leak và phục hồi context. | **PF-03** · Sau 10 vòng và 60 phút, lượng bộ nhớ giữ lại ổn định. Không sót render target hoặc listener, reload còn save. |
| [11.4 · Adaptive Graphics Quality](phases/11.4-quality.md) | 11.3 | Low, Medium, High, Ultra nếu khả thi, DPR, Auto, settings 10.2. | **PF-04** · Ba mức hoạt động, Auto không dao động liên tục, lựa chọn thủ công được lưu, world giống nhau theo tick, mức thấp vẫn rõ phản hồi. |
| [11.5 · Regression, Stress & Stability Testing](phases/11.5-regression.md) | 11.4 | Toàn bộ gameplay, stress, lỗi, save, hình, audio, UX, browser và máy thật. | **PF-05** · AN-05, QA-01–05 và mọi AC core PASS trên bản ứng viên, không blocker, đủ playtest và máy thật. |

**Gate 11.5** — AN-05 thử 16 con trong cảnh đầy tải. QA-01 đo ba preset và stress 48+12 ô, đàn, mưa, câu và reload. QA-02 hoàn thành trồng, nuôi, câu và bán trên desktop/mobile. QA-03 kiểm focus, nền và mất context. QA-04 kiểm offline, từ chối quyền và lỗi lưu. QA-05 cần ít nhất 3 phiên chơi 20 phút, gồm lượt không hướng dẫn, Assist và đầy tải. Có soak 60 phút. Ghi điểm vướng, cảm giác thư giãn, độ rõ, sửa và thử lại.

### 12 · Release & Deployment

Sau gate 11, kiểm dist, preview, hướng dẫn chạy, backup/phục hồi, credits và license. **REL-01** build và smoke preview qua. **REL-02** không placeholder hoặc nút giả, quyền sử dụng đủ. **REL-03** mọi gate bắt buộc đạt hoặc giới hạn được chủ dự án chấp nhận rõ, không còn blocker nghiêm trọng. **REL-04** chỉ ghi URL đã truy cập và kiểm chứng sau khi được phép deploy. Hiện chưa có bản live được xác nhận.

## 12. Kế hoạch nâng chất lượng xuyên phase

| Trục | Thứ tự thực hiện và bằng chứng cần thu |
|---|---|
| Game Feel | Đo đi–dừng, quay, nhảy và latency trên build cha. Tách chuyển động camera phụ khỏi hướng điều khiển. Sau đó so clip thường, phát chậm và giảm chuyển động. Ghi nhận mỏi tay, say chuyển động và khả năng dừng đúng chỗ. |
| World Interaction | Dùng một đích cho ngắm và thao tác, kiểm lại ID khi commit. Đồng bộ tay, vật, âm và hiệu ứng theo [Animation](docs/ANIMATION.md). Kiểm sát ngưỡng, hủy giữa chừng, nhấn đúp, ghi lỗi và reload. |
| Visual Quality | Theo [Art Direction](docs/ART_DIRECTION.md), hướng bán hiện thực cao nguyên. Chốt mẫu rồi mới thay từng nhóm. So trước/sau ngoài trời, trong nhà, gần/xa và từng preset. Tách proxy gameplay khỏi mesh. Kiểm chi phí theo [Rendering](docs/RENDERING.md). |
| UI/UX | Làm phản hồi thiết yếu ngay khi thay hành vi. 10 kiểm từng luồng vào–thao tác–hủy–lỗi–quay về trên ảnh thật. Theo [UI Design System](docs/UI_DESIGN_SYSTEM.md) và [UX](docs/UX_ART.md), hỗ trợ chữ Việt, bàn phím, focus, Assist, reduced motion, mute và dấu hiệu ngoài màu. |
| Performance | [P0–P3](docs/PERFORMANCE_BUDGET.md) từ 06A. P0 không benchmark, P1 một lượt 30–60 s, P2 ba lượt 60 s mỗi bản cùng điều kiện, P3 cho nghiệm thu toàn diện 11, release, kiến trúc render lớn hoặc yêu cầu chủ dự án. Xem p95/p99, khung dài, input và ngân sách độc lập với FPS. Giữ gate cuối. |

**Sáu góc duyệt UX-04** theo [Visual Quality](docs/VISUAL_QUALITY.md) là V1 hiên lúc sớm, V2 vườn nắng với đất ẩm/khô, V3 gà tại máng, V4 phao ở bến lúc hoàng hôn, V5 trong kính khi mưa và V6 bếp/nhà ban đêm. Khóa fixture, giờ, pose và FOV 70°, ảnh đối chiếu 1366×768 DPR 1, thêm touch 844×390 và preset liên quan. Duyệt bằng ảnh game thực. So clip cho tiếp xúc và chuyển động. UX-07 đối chiếu [Asset Manifest](docs/ASSET_MANIFEST.md) với dist, quyền sửa/phân phối, attribution và credits.

**Ngân sách dự kiến, chưa nghiệm thu** theo [Performance Budget](docs/PERFORMANCE_BUDGET.md).

| Chỉ số | Low | Medium | High |
|---|---:|---:|---:|
| FPS đích | 30 | 45 | 60 |
| Thời gian một frame ở đích | 33,33 ms | 22,22 ms | 16,67 ms |
| DPR tối đa | 1 | 1,5 | 2 |
| Draw tối đa cả pass phụ | 120 | 220 | 350 |
| Cạnh shadow map | 512 | 1024 | 2048 |

Initial transfer ≤20 MB, tổng asset ≤100 MB. Thử khoảng 5 MB trước khi điều khiển, không là trần. Iris Xe ưu tiên Medium, hướng tới gần 60 FPS. Đo khung chính đầu, lúc nhận lệnh, tải lạnh/ấm và lần dùng đầu. Tại 11.5 mỗi cảnh đã làm nóng phải đạt cả FPS trung bình và trung vị, p95 ≤1,25 lần và p99 ≤2 lần thời gian frame mục tiêu. Truy từng khoảng >100 ms. Lặp thao tác 10 lần, hai spike cùng điểm là lỗi tái hiện. Không làm tròn 59,88 thành 60 để cho qua. Ultra chỉ xét khi có dư tài nguyên. Chế độ chọn tay cần được giữ qua reload.

## 13. Kiểm thử và performance metrics hiện có

### Lượt audit Kit v1.1 trên mã 6cbf4ab

Nguồn [PROGRESS](docs/PROGRESS.md), ngày 15/12/2026. Windows, Node 22.14.0, npm 11.6.4. Trình duyệt tự động là Chromium headless 160.0.8195.19, ANGLE D3D11, Intel Iris Xe.

| Kiểm tra đã chạy | Kết quả đã ghi nhận |
|---|---|
| `npm run typecheck`, `npm run lint` | PASS, cả hai exit 0 |
| `npm test` | PASS, Vitest 136/136 qua trong 11 file |
| `npm run build` | PASS, exit 0. `Lake-DdxQUiG7.js` 988,90 kB minify, 270,91 kB gzip, cảnh báo chunk >500 kB |
| Playwright `--project=chromium --reporter=list` | FAIL, exit 1, **45/47** trong 24,4 phút. Scene 14/14, farm 10/10, depth 7/7, fishing 5/5, inventory 8/8, animals 1/3 |
| Lọc `-g "chicken care"`, sau đó desktop riêng với `--trace=on` | FAIL, lần lượt 0/2 và 0/1. Cùng điểm chờ K11-01. Đây là các lượt chạy lại, không cộng vào 47 ca |

Scene có camera, reset, đa chạm, mất context và sáu viewport 1920×1080, 1366×768, 1024×768, 844×390, 667×375, 390×844. Có kết quả Chrome/Edge ở các phase trước với bộ lọc giới hạn. Lượt audit này không chạy lại Chrome/Edge. Touch giả lập không chứng minh thao tác trên điện thoại thật.

### Mốc đo dài của Phase 06

Build **`Lake-BLVuEe29.js` trước thay đổi D40**, cùng loại GPU và Chromium, 1366×768 DPR 1. Fixture 48 ô ngoài, 12 ô kính, 60 cây chín và 16 con. Camera đứng yên, chờ 3 giây rồi đo 60 giây mỗi cảnh. Mưa dùng để dựng dữ liệu cây, chưa vẽ mưa. Draw gồm pass phụ. Heap là hai điểm đo JS, không đo VRAM.

| Cảnh và log gốc | FPS TB / trung vị | Khoảng rAF p95 / max (ms) | Số khoảng >100 ms | Draw trung vị / đỉnh | Heap đầu → cuối (MiB) |
|---|---:|---:|---:|---:|---:|
| [Vườn](docs/evidence/06/garden.json) | 48,18 / 59,88 | 16,8 / 683,3 | 34 | 139 / 145 | 42,5 → 35,2 |
| [Nhà kính](docs/evidence/06/interior.json) | 56,34 / 59,88 | 16,8 / 383,3 | 18 | 30 / 30 | 15,5 → 18,1 |
| [Đồng cỏ](docs/evidence/06/meadow.json) | 59,99 / 59,88 | 16,7 / 33,3 | 0 | 78 / 98 | 33,5 → 40,0 |

**Mẫu ngắn trên build audit** — Vườn cùng độ phân giải và DPR, 102 khoảng rAF trong 2.216,7 ms. Trung bình 46,01 FPS, trung vị 59,88, p95 16,8 ms, max 450 ms, draw 142/142. Thời lượng và build khác nhau nên chưa thể kết luận xu hướng thay đổi hiệu năng.

**Ý nghĩa** — Vườn có nhiều đoạn khựng dù trung vị sát 60 FPS. Nên truy vết ở vườn trước và dùng đồng cỏ làm cảnh đối chiếu. Khoảng giữa hai callback rAF không xác định riêng thời gian GPU. Hai điểm heap không đủ kết luận có hay hết rò rỉ.

**UNVERIFIED** — Full suite trên thiết bị đích, Chrome Android và Safari iOS thật, cảm giác chơi và nghe/rung, thời tiết live, hình cuối, CPU/GPU theo pass, số tam giác thực, shader compile, tải lạnh trên máy đích, VRAM, retained heap dài hạn, ba preset, AN-05 và QA-01–05. Chưa có bằng chứng release.

## 14. Rủi ro kỹ thuật và khả năng phải làm lại

Các mục sau là đánh giá để sắp việc. Chúng chưa phải kết luận nguyên nhân của các lỗi đang mở.

| Thay đổi dự kiến | Vì sao dễ phát sinh rework | Việc cần làm trước |
|---|---|---|
| Sửa loop hoặc thời điểm sẵn sàng | Có thể che K11-01, đổi nhịp AI, bite, pause và ghi tiến trình cùng lúc. | Đo riêng thời điểm nhận input, frame, tick, quyền ghi và commit. Giữ test gốc và so snapshot. |
| Thêm gia tốc, cao độ, bob, FOV | Dừng ở vị trí khác làm lệch đường đi trong test. Ray đang dựa mắt trên nền, camera gương so pose rất sát. | Tách pose ngắm và hình mắt, đo số lượt vẽ lại gương. Kiểm biên bến, tầm 3/25 m, clip và reset trước thay mesh. |
| Gắn kết quả vào animation | Bỏ frame, blend, hủy hay tap đúp có thể làm mất hoặc nhân thưởng. | Lệnh có ID, domain kiểm guard lúc chạm và có duy nhất một kết quả. Thử trước/sau commit với lỗi lưu. |
| Nấu cá ở 07 | V6 đã có `consumed` theo loài, mặc định 0 cho save cũ. | 07C chặn pending, trừ đúng loài và tạo món trong cùng giao dịch. Bán món không tăng sold của cá. Giữ hồi quy hủy, reload và lỗi ghi khi đóng 07. |
| Live weather và nhiều nguồn giờ | Response cũ có thể ghi đè mode mới, làm ướt sai mái hoặc thay force cá. | Mock có thể replay, chung snapshot, kiểm generation sau parse, tách clock và giữ kết quả đã chốt. |
| Đổi đồng loạt art, UI hoặc shader | Sai tỷ lệ/pivot làm hỏng tay và collider. Shader mới có thể phá cách test quan sát camera. Tiện ích hình có thể che phao hoặc giảm FPS. | Khóa mẫu 09.0, thay từng nhóm, giữ proxy, so V1–V6 và trace, hiệu chuẩn test mà giữ nguyên yêu cầu hành vi. |

## 15. Thứ tự đề xuất và cách soạn prompt tiếp theo

> Đối chiếu checkpoint mới nhất trong PROGRESS, DECISIONS và hồ sơ bước được giao. D105 đã duyệt hình tay. D106 chỉ cho 09.4. VA-03A và VA-04 PARTIAL, lượt D tại D104 vẫn bị ngắt. Giữ lịch sử lỗi và các phần chưa nghiệm thu. Chưa mở 09.3B hay 09.5. Không suy quyền triển khai từ prompt mẫu hay việc thiết lập Cloud.

**Nghĩa vụ còn mở khi có điều kiện hoặc đụng phần liên quan**

1. **Giữ xác minh 06A khi có máy, không chặn audit độc lập.** Dùng [quy trình trên thiết bị đích](docs/evidence/06A/recheck-0e30cba/README.md#phần-cần-kiểm-trên-thiết-bị-đích). Ghi riêng lần xoay đầu, chọn cần, cảm giác khi chơi thường và Giảm rung. Phân tích PA02-01 theo từng mốc thời gian, giữ ngưỡng hiện hành. Khi đóng 06A dùng `--task phase --base a9f7402` cùng scope cả phase theo D71.
2. **Giữ hồi quy K11-01** khi đổi cách dựng cảnh. So cả hai input, mốc khung chính, revision, activeSeconds, tên, trứng, gắn bó và sản phẩm sau reload với thời hạn 10 giây. Duy trì hồi quy PA-01–04, câu, save và farm clock. Giữ thêm các ca PB-01 ở [unit](tests/unit/target.test.ts) và [browser](tests/browser/target.spec.ts). Giữ [unit PB-02](tests/unit/contact.test.ts) và [ca trình duyệt](tests/browser/contact.spec.ts) khi sửa tay, lệnh, kho đồ hoặc lưu. Giữ [unit PB-03](tests/unit/fixtures.test.ts) và [hành trình PB-03](tests/browser/fixtures.spec.ts). Giữ [unit PB-04](tests/unit/gardening.test.ts) và [hành trình vườn](tests/browser/gardening.spec.ts). Giữ [unit PB-05A](tests/unit/bonding.test.ts), [chăm gà](tests/browser/animals.spec.ts) và [hành trình bốn loài](tests/browser/depth.spec.ts). Giữ [kiểm tra tay và dây](tests/unit/hands.test.ts), [giao dịch cùng seed](tests/unit/fishing.test.ts) và [G02/G05/G06](tests/browser/fishing.spec.ts) của PB-05B. Giữ [unit PB-06](tests/unit/surroundings.test.ts) và [hành trình mưa thử](tests/browser/surroundings.spec.ts).
3. **Tiếp tục theo dependency ở mục 10–11.** Chốt tay và đích trước nội thất, migration trước bếp, vùng mái trước thời tiết, mẫu hình trước sản xuất hàng loạt, luồng đầy đủ trước chỉnh UI, profiling trước tối ưu. Mỗi lượt dừng sau phần được giao.

### Tài liệu tối thiểu cho AI có repository

Đọc [AGENTS](AGENTS.md), [PROGRESS](docs/PROGRESS.md), file phase được giao và tài liệu domain được dẫn. Kiểm `git status --short --branch`, `git rev-parse --short HEAD` và diff người dùng. [README](README.md) chỉ cách chạy và điều khiển. [TECHNICAL](docs/TECHNICAL.md) làm rõ ràng buộc kỹ thuật. Ưu tiên đặc tả Farm Retreat so với reference. Khi chỉ có tệp này, trích dẫn theo mục và mốc, ghi rõ những điểm cần kiểm lại trong repo.

### Mẫu prompt review độc lập

> Dựa trên PROJECT_HANDOVER.md tại mốc 6cbf4ab, review ranh giới giữa Lake, FixedLoop, Input, Interaction, FarmSession và persistence trước 06A. Xếp phát hiện theo ảnh hưởng tới dữ liệu, điều khiển và performance. Với mỗi phát hiện, dẫn bằng chứng, nêu điều chưa biết, phép thử phân biệt giả thuyết và phase chịu trách nhiệm. Kiểm nguy cơ ảnh hưởng K11-01, D40 và FISH. Chỉ phân tích, không sửa tệp hoặc chạy phase.

### Mẫu giao PA-01 đã dùng làm mốc

> Chỉ thực hiện PA-01 của Phase 06A trên baseline đã xác minh. Đọc tiến độ, 06A, Player Experience, Technical và QA. Ghi tình trạng K11-01, lấy baseline đi–dừng trước khi sửa. Giữ input chung và tách pose gameplay khỏi renderer. Triển khai vận tốc, hãm, grounded, dốc/bậc mẫu, nhảy/đáp và trượt theo config. Đối chiếu replay, 10 lần dừng, tuyến WORLD, mép bến và giới hạn ở mục 11. Đo trước/sau, hồi quy farm clock, câu và save. Báo file, AC, lệnh, kết quả, clip hoặc bằng chứng thay thế, hạn chế và phần chưa kiểm. Dừng trước PA-02. Không commit, push hay deploy khi chưa được phép.

**Gate chung khi triển khai** theo [QA](docs/QUALITY_ASSURANCE.md) và [TEST_STRATEGY](docs/TEST_STRATEGY.md). Chọn phạm vi bằng `npm run test:plan`, đối chiếu AC, ID, luồng phụ thuộc, cache, tuyến và mức P. Trước khi chạy báo T/P, phạm vi, lý do và ước lượng nếu có. Chạy `npm run test:changed` với cùng cờ. Dùng T0 cho tài liệu, T1 cho sửa nhỏ, T2 Fast, Standard hoặc Extended theo tác động. Đóng phase/milestone cần `--base` trước bước đầu. Chỉ T3 khi kiến trúc lõi rủi ro cao, không xác định đủ ảnh hưởng, release hoặc chủ dự án yêu cầu. Báo lý do cụ thể trước T3/P3. Giữ AC, kiểm thiết bị, SAVE-01–05, FISH và farm clock theo gate. Ghi thời gian thực, exit, nguồn tái dùng, lần đầu, thử lại và phần chưa chạy.

Sau mỗi phần triển khai, cập nhật PROGRESS, DECISIONS, KNOWN_ISSUES, ASSET_MANIFEST và tệp bàn giao khi trạng thái đổi. Thiếu gate bắt buộc ghi PARTIAL hoặc BLOCKED. Không tự sửa AC, bỏ test, ghi đè thay đổi người dùng, chạy tiếp phase hay mở rộng chi phí.

## 16. Những quyết định còn cần chủ dự án

| Thời điểm | Quyết định cần có | Đề xuất để cân nhắc |
|---|---|---|
| Trước khi chốt chỉ tiêu | Thiết bị desktop, Android, iOS tham chiếu, mức đồ họa cần hỗ trợ và người tham gia playtest | Xác nhận máy, browser, màn hình và input thật. Cloud là môi trường phát triển chính. Iris Xe là máy đối chứng thực. Xác nhận riêng các thiết bị phát hành. |
| Sau VA-00A | Xét lại Development Acceptance trước 09.1 | Xem ngân sách, các issue mở và điều kiện kiểm lại trước khi tăng tải. Không tự chuyển bước. |
| 09.0 và 09.9 | Duyệt hướng mỹ thuật mẫu, sau đó duyệt sáu góc ảnh thực | So ảnh, giá trị sử dụng, hiệu năng và quyền từng asset. Chỉ cân nhắc mua ngoài khi có nhu cầu và phê duyệt chi phí riêng. |
| Trước khi đóng 11–12 | Cân bằng dựa trên playtest, mức hỗ trợ thiết bị và giới hạn chấp nhận được | Giữ Ultra tùy chọn. Liệt kê rõ ngoại lệ còn lại và ảnh hưởng trước khi xin duyệt release. |
| Khi cần chia sẻ hoặc phát hành | Quyền tạo commit, push, dịch vụ trả phí hoặc deploy Vercel | Tách từng quyền theo nhiệm vụ. Tài liệu và các prompt mẫu không cấp các quyền này. |
