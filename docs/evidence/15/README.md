# Phase 15 · Đà Lạt in Bloom

> [Đo lại sau tối ưu · D176](optimization/README.md) ghi kết quả mới và quyết định về phần cứng. Các số liệu và trạng thái bên dưới thuộc lượt đầu của PR #61.

[BL-01–07](../../../phases/15-dalat-in-bloom.md) · `2a08f81` (#60) → `22e9013`. **Development PARTIAL · Release UNVERIFIED**. Giữ PR mở để kiểm P2, thiết bị thật và thẩm mỹ. Không thay mô phỏng, dữ liệu tương tác, điều kiện câu, schema v8, thời gian tích lũy hay thuật toán lưu. Không chạy hồi quy toàn dự án.

## Cùng góc nhìn

| Trước | Sau |
|---|---|
| ![Từ hiên](before-desktop-V2-path.webp) | ![Hiên tháng 6](desktop-V2-path.webp) |
| ![Bụi cũ](before-desktop-V2-head.webp) | ![Nhóm cây mới](desktop-V2-head.webp) |
| ![Hiên cũ Low](before-mobile-V2-porch.webp) | ![Hiên mới Low](mobile-V2-porch.webp) |

[Thư viện ảnh](review.html) · [Vị trí, ma trận và SHA-256](views.json) · [Chi phí và mẫu thô](cost.json)

[Video trước](before.mp4) · [Video sau](after.mp4) · đi từ hiên với HUD tiếng Việt, V2 ngày 17/12. Mỗi clip dài khoảng 20 giây, cắt phần tải và thức dậy. Hai lượt giữ W trong 15 giây. Giữ thời gian thực của trình duyệt chạy phần mềm nên khung hình bị giật và vị trí cuối có thể khác. Xem ảnh bên trên để so lúc nở rộ.

<details>
<summary>Đối chiếu theo khu vực và thời tiết</summary>

| Khu vực | Góc thứ nhất | Góc thứ hai |
|---|---|---|
| Đường xuống bến | ![Tháng 6](desktop-V2-close.webp) | ![Tháng 11](mobile-V2-nov.webp) |
| Chậu và giỏ | ![Păng xê](desktop-V2-pansy.webp) | ![Lồng đèn](mobile-V2-fuchsia.webp) |
| Hiên | ![Hồng](desktop-V2-rose.webp) | ![Qua cửa kính](desktop-V2-cabin.webp) |
| Kho và quầy | ![Cúc bất tử](desktop-V2-straw.webp) | ![Giỏ khô](desktop-V2-dry.webp) |
| Khúc cua và hàng rào | ![Dã quỳ](desktop-V2-wild.webp) | ![Đồng cỏ](mobile-V2-fence.webp) |
| Nhà kính | ![Sao nhái](desktop-V2-cosmos.webp) | ![Đồng tiền](desktop-V2-gerb.webp) |
| Cây lớn | ![Mai anh đào](desktop-V2-cherrywide.webp) | ![Phượng tím](desktop-V2-jacwide.webp) |
| Dưới thông và góc ao | ![Cỏ hồng](desktop-V2-grass.webp) | ![Súng tím](desktop-V2-lilies.webp) |
| Ven đá | ![Dương xỉ và cúc dại](desktop-V2-ferns.webp) | ![Đi bộ](mobile-V2-walk.webp) |
| Sương và mưa | ![Sương](desktop-V1-path.webp) | ![Mưa](mobile-V5-head.webp) |
| Dưới mưa và ban đêm | ![Cây trên bờ](desktop-V5-cherrywide.webp) | ![Hiên](mobile-V6-porch.webp) |

</details>

## Quan sát và tinh chỉnh

- **BL-01.** Trước đây 16 bụi ở hai bờ lối đi, 6 ở vườn, 8 ở kho và 2 trong chậu. Giữ 7 bụi với khoảng trống trước biển, bậc và lối ngang. Mỗi bụi có 6–9 cành, mỗi đầu 43 hoa nhỏ. Hai bảng màu lam và tím, mỗi bảng 5 sắc độ. Xoay, thay độ dẹt, độ nghiêng và phân cấp chiều cao theo cành. Lần đầu còn khoảng rỗng giữa các cánh. Thêm tầng nụ khuất, thu nhỏ tâm và giảm màu trắng ở mép. Khi hết mùa bỏ cả lượt chi tiết lẫn chỉ số đầu hoa ở lượt bóng.
- **BL-02.** Hai chậu păng xê, hai giỏ lồng đèn và một dây hồng, mỗi loài 4 phối màu. Đã thêm nụ nhánh, sửa điểm bám lá và làm dày tán giỏ sau vòng Low. Giữ mặt kính, thường xuân, lối vào và tầm nhìn từ ghế. Không đặt vật mới lên lối đi.
- **BL-03.** Cúc bất tử và sao nhái có 5 sắc, dã quỳ 4, đồng tiền 5. Dùng lại 12 chậu treo trong nhà kính. Giỏ khô dùng cúc bất tử giảm bão hoà xen bông lúa. Đã dịch cụm dã quỳ khỏi mép đường, hướng đồng tiền xuống phía người chơi và tăng lá kép của sao nhái. Cúc dại 4 sắc trong nhóm 1–5 cây ngoài bãi.
- **BL-04.** Bốn bông súng giữa lá chẻ ở góc ao. Thêm 6 cụm dương xỉ khác độ vươn, tăng bề rộng lá sau lần thử đầu. Các bông cỏ hồng ban đầu thành nón đặc, đã tách thành sợi trên 4 ô atlas, thay đổi nhịp, độ cao và độ nghiêng. Chùm hoa trên cây có 4 dáng, mai anh đào nghiêng về bờ bắc, phượng tím tán ngang tại gốc thông cũ. Một số nhánh vẫn mỏng khi nhìn gần theo cạnh mặt cắt.
- **BL-05/06.** Tán và thân giữ nguyên, nở theo lịch UTC+7. Gió uốn cành, lá và cánh theo độ mềm. Mưa làm sẫm màu và trĩu cành. Giỏ khô và hoa trong kính được che. Cánh có sáng ngược từ đèn hướng, dùng sương của cảnh. Hoa rơi từ nhánh hai loài cây, tắt khi giảm chuyển động. Bướm dùng điểm đậu theo đỉnh cụm cẩm tú cầu và tâm cúc dại, cúc bất tử, dã quỳ và sao nhái, chỉ chọn hoa theo mùa khi gần nở trọn. Không mời bướm tới giỏ khô, ao hay chậu kính.
- **BL-07.** Giữ chuỗi số ngẫu nhiên cho phần còn lại của cảnh, vùng va chạm và điểm dừng hiện tại. Instancing cho cẩm tú cầu và cúc dại. Các cụm khác gộp theo địa điểm, loại các cụm ở xa hoặc ngoài khung nhìn. Mỗi cụm một draw khi hiện, cây và cỏ hồng dùng atlas thủ tục. Không thêm tài nguyên tải ngoài. Vẫn phải kiểm máy thật trước khi kết luận không hồi quy.

## Chi phí tại hiên tháng 12

Trên cùng máy Linux Cloud, Chromium 156.0.8078.79, ANGLE Vulkan SwiftShader, DPR thiết bị 1. Phục vụ bản production qua HTTP cục bộ, context sạch, chặn service worker, không thay bundle, `?env=V2` (17/12, 10:00), `quality=low` hoặc `medium`. Mở game, bỏ qua thức dậy, chạm hoặc nhấp Đặt lại góc nhìn, đợi ít nhất 4,2 giây. Đứng tại P07, một cửa sổ ≥30 giây mỗi bản, không quay trong lượt đo. Đếm WebGL2 drawArrays, drawElements và hai biến thể instanced trên canvas, gồm gương và bóng. Một số khung có gương và một số không nên dùng trung bình các khung cho chi phí vẽ. FPS tính từ số khoảng khung và thời gian tổng. p95 theo nearest rank. Mỗi dòng thô gồm ms, draw, tam giác và byte JS heap.

| Chỉ số | Low 844×390 trước | Low sau | Vừa 1152×648 trước | Vừa sau |
|---|---:|---:|---:|---:|
| Khoảng khung | 47 | 44 | 28 | 29 |
| FPS phần mềm | 1,547 | 1,466 | 0,920 | 0,967 |
| p95 (ms) | 802,8 | 816,8 | 1.291,1 | 1.252,1 |
| Draw/khung trung bình | 37,62 | 41,75 | 45,89 | 52,45 |
| Tam giác/khung trung bình | 742.121 | 609.270 | 921.862 | 780.827 |
| Draw cao nhất ghi nhận | 56 | 62 | 59 | 67 |
| RAM Chromium PSS đầu → cuối (MiB) | 574 → 566 | 660 → 585 | 713 → 623 | 702 → 701 |
| JS heap trung vị (MiB) | 43,81 | 48,51 | 46,12 | 71,95 |
| Điều hướng → HUD (s) | 11,22 | 11,06 | 17,76 | 19,66 |
| Tài nguyên đến HUD (byte) | 5.534.446 | 5.560.668 | 5.509.946 | 5.536.486 |

PSS là tổng phần RAM phân bổ theo tỷ lệ từ `smaps_rollup` của 8 tiến trình Chromium theo CDP. Không ép GC. Tháng 12 cẩm tú cầu chỉ còn thân lá. Khi tải bản sau có vài lệnh kiểm unit ngắn trên CPU, kết thúc trước cửa sổ đo khung hình. Trang có thể tải âm thanh khác nhau, thời gian đến HUD gồm thao tác tự động. 150 tệp trong cả hai bản. Tổng dist tăng 26.540 byte, JS/CSS gzip mức 6 tăng 11.120 byte (797.840 → 808.960).

Các khung gửi ít tam giác hơn nhưng nhiều lệnh hơn. Low giảm khoảng 5,2% FPS, p95 tăng 14 ms. Trên desktop thời gian đến HUD tăng 1,90 giây, RAM cuối tăng 78 MiB, đầu lượt lại thấp hơn nền. Chưa phân biệt được phần dao động do thu gom rác với chi phí giữ bộ nhớ. Cần kiểm profile và GC trên phần cứng. Không suy ra FPS GPU, mức đạt ngân sách hay rò rỉ từ lượt ngắn này.

Kiểm riêng bộ đệm hình học trong Node bằng cùng trình dựng cảnh, bỏ biển và giả lập Canvas 2D. Cộng byte của thuộc tính đỉnh, chỉ số và dữ liệu instance cho hoa cũ, bụi, cúc dại cùng các cụm mới. Low tăng từ 189.768 lên 4.200.572 byte (+3,83 MiB). Vừa từ 221.992 lên 5.548.666 byte (+5,08 MiB). Chưa tính mảng tạm, bản sao GPU, driver hoặc hai atlas khoảng 2 MiB RGBA8 gồm mip. Sau khi dựng cảnh, số ngẫu nhiên tiếp theo của cả bốn trường hợp đều là 0,4524292622227222. Xem `flowerBuffers` trong [dữ liệu thô](cost.json). Các trường draw trong phần này chỉ mô tả trạng thái khởi tạo trước frustum.

### Khi cẩm tú cầu nở · tháng 6

Cùng máy và cấu hình, V2 tại hiên, góc nghiêng −0,24 rad. Kịch bản chụp cố định ngày 17/6, đứng yên qua 5 khung khởi động rồi lấy mẫu trong ít nhất 30 giây. Đọc `gl.info.render` ở cuối lượt vẽ chính. Bộ đếm này không cộng các lượt phụ như bảng tháng 12. Đối chiếu theo hàng trong từng bảng. Nền dùng Vite preview, bản sau dùng HTTP tĩnh nên không so thời gian tải giữa hai máy chủ.

| Chỉ số | Low trước | Low sau | Vừa trước | Vừa sau |
|---|---:|---:|---:|---:|
| Khoảng khung | 42 | 42 | 28 | 27 |
| FPS phần mềm | 1,396 | 1,361 | 0,897 | 0,894 |
| p95 (ms) | 855,4 | 855,7 | 1.288,8 | 1.264,2 |
| Draw trung vị | 33,0 | 37,0 | 34,0 | 39,0 |
| Tam giác trung vị | 621.047 | 540.763 | 648.423 | 582.838 |
| JS heap trung vị (MiB) | 57,29 | 58,67 | 68,57 | 60,84 |

Cả hai cấu hình giảm tam giác khi nở rộ. Tăng 4–5 draw trung vị. p95 Low tăng 0,3 ms, Vừa giảm 24,6 ms. Số mẫu ít và tải CPU biến động nên chưa thể kết luận về chênh lệch thời gian thực trên GPU.

## Cách kiểm và phạm vi bằng chứng

- Linux Cloud hạn mức 4 CPU, trình duyệt Playwright Chromium 156.0.8078.79, ANGLE Vulkan SwiftShader. Desktop 1152×648 mức Vừa và mobile ngang 844×390 giả lập touch mức Low. Không có GPU đích, Android hay iOS thật. Dùng cùng checkout và dependency sẵn có. Ảnh không thay cho kiểm phần cứng.
- Ảnh thư viện là canvas thực trên bản production, không HUD. Kịch bản chẩn đoán dùng Playwright route trong phiên tạm để đọc camera và lấy khung sau lượt vẽ chính, đặt pose đi bộ, ghim ngày môi trường cho từng mùa. Không có API chụp hoặc ghi đè đồng hồ trong bản phát hành. Vị trí theo mét trong [views.json](views.json), Y mục tiêu tương đối mặt đất. Môi trường seed 808, V2 10:00, V1 sương 05:45, V5 mưa 14:00, V6 21:00. Con vật, bướm, pha gió và tick có thể lệch giữa ảnh. Không coi đây là so pixel hoặc receipt D108.
- Đã xem 244 khung hợp lệ của bản sau. Trên mỗi cấu hình, 53 khung ban ngày và 23 khung cho từng điều kiện sương, mưa, đêm. Đã loại hai góc mỗi cấu hình do đặt camera chẩn đoán sát vách kho và van tưới. Chụp bù từ phía cổng, lối giữa luống và nhìn ngược về hiên. Không thấy lỗi WebGL hay JavaScript trong các lượt chụp. Giữ ba cặp trước/sau và 22 ảnh đặc trưng, liệt kê các góc khác trong `captured`. Các phần tử `poses` lần lượt là X, Y, Z camera, X, Y, Z điểm ngắm và tháng.
- Nhóm ảnh có cận, vừa, xa, đường xuống bến và nhìn từ cabin. Kiểm bối cảnh xa theo từng khu, không thấy được mọi loài từ cửa kính. Các loài ngoài tầm được cắt theo khoảng cách. Không xác nhận mọi tổ hợp cự ly × thời tiết × máy thật. Không sửa màn chơi, trang bị hay save của người dùng.
- Các lượt phát triển đã sửa đầu hoa rỗng, cây leo thưa, cỏ hồng thành hình nón, dương xỉ chìm trong nền và hình tán cây quá giống nhau. Lượt thêm điểm đậu từng lỗi chỉ số mùa `-2` do ghi trước khi có thông tin hoa. Đã chuyển sang ghi một lần khi tạo đầu hoa, thêm kiểm thử và chạy lại. Kiểm cả nửa đêm giao năm, năm nhuận, chuyển tháng, bướm rời cây, Reduce Motion và đứng yên đổi mùa.

## QA có lọc · bloom15

- Xem plan từ nền sạch với `npm run test:plan -- --session bloom15 --task phase --base 2a08f81 --scope landscape,living --baseline --perf P2 --route porch --conditions bloom15 --workers 1`. Kết quả T2 Standard, P2 porch, 16 ca Cloud mới/0 dùng lại theo kế hoạch, đo DEFERRED_HARDWARE. Không chạy toàn danh sách, không dùng test:changed, final hay full regression theo yêu cầu chỉ QA trực tiếp.
- `npm run test:targeted -- --session bloom15 --workers 1 --suite tests/unit/<tệp>.test.ts --name "<bộ lọc>"`. Xem [nhật trình từng lần](checks.json). Lúc đầu static dừng vì chưa ghi trang bằng chứng liên kết từ handover, bảy chọn lọc tiếp theo bị chặn trước Vitest. Sau khi bổ sung trang, chạy lại có lý do. Test mới về bướm từng lấy mẫu ở giây cố định khi bướm còn bay, 12 qua/1 lỗi. Đã kiểm lại bằng cách yêu cầu đậu liên tục 15 khung trong một vòng bay với vị trí khớp cánh hoa. Cũng kiểm bướm không đậu khi hoa đã tàn.
- Kết quả cuối 58 unit đạt. Graphics VA-02 14, butterflies 13.3 13, walking from the porch 16, targeting every outdoor 1, W01 rustles 1, G01 WORLD-04 1, first bare branch 1, Bug butterfly 11. Ca ngoài bộ lọc không được tính.
- `npm run typecheck`, ESLint 18 tệp TypeScript thay đổi với `--max-warnings 0`, `git diff --check`, `npm run build` đạt. Vite còn cảnh báo chunk trên 500 kB. Không có mã thay đổi save nên không chạy bộ persistence rộng.
- `npm run test:targeted -- --session bloom15 --workers 1 --suite tests/browser/surroundings.spec.ts --name "VA-02 W01 vertical clearance"` đạt 1/1 Chromium. Shader WebGL2 dùng chung tách lực tác động trên cao và sát đất.
- `npm run test:report -- --session bloom15` ghi 18 lần gọi có lọc, 9 đạt và 9 lỗi ban đầu nêu trên. Tổng 70 unit đạt tính cả 12 ca chạy hai lần. Chưa có lượt regression hay phép đo chính thức trong runner.
- Cần P2 trên Chromium đã xác minh GPU, cùng tuyến porch ở cả hai revision, 3 × 60 giây mỗi bản. So p95, RAM sau GC, độ trễ tải và chuyển LOD. Kiểm thêm Android, iOS thật, cảm nhận điều khiển, từ cửa sổ qua hiên đến vị trí câu và duyệt hình trước khi gộp. Không có kết quả PASS cho phần chưa đo.

### Bàn giao kiểm GPU

Kế hoạch cuối dùng lại lệnh ban đầu và bỏ `--baseline`. T2 Extended đề xuất 198 ca Chromium, trong đó 67 có thể chạy ở Cloud và 137 cần máy thật, có ca thuộc cả hai nhóm. Dự kiến 873 giây nối tiếp ở Cloud. Chỉ xem kế hoạch, không chạy tập mở rộng vì vượt phạm vi QA đã giao. Tạo [yêu cầu riêng P2](hardware-bloom15.json) bằng `writeQueue` và kiểm nguồn qua `combine` của kho. Tệp chỉ chứa yêu cầu đo, không có ID kiểm tra, kết quả hay bằng chứng PASS. Chạy lệnh dưới với `--list` đã đọc được tệp, xác nhận DEFERRED_HARDWARE. Sau khi có đối chứng ba lượt tại `2a08f81`, dùng cùng cấu hình và điều kiện `bloom15` ở nhánh này. Không chuyển kết quả giữa các máy.

```powershell
npm run test:hardware -- --queue docs/evidence/15/hardware-bloom15.json --workers 1
```

Xét lại BL-07 sau khi có P2, kiểm di chuyển, vùng tương tác và duyệt trên thiết bị thật. Các phép đo trên chỉ dùng chẩn đoán.

## Tham khảo

Đối chiếu ảnh công khai để quan sát hình thái. Không đóng gói ảnh, mô hình, nhạc hoặc mã bên ngoài. Tìm “flowers” và “grass” trong Astra Three.js không có kết quả khớp.

- [Cẩm tú cầu](https://en.wikipedia.org/wiki/Hydrangea_macrophylla) có tầng hoa nhỏ, lá mọc đối và mép răng cưa. [Cúc dại](https://en.wikipedia.org/wiki/Bellis_perennis) mọc thành nhóm không đều.
- [Păng xê](https://en.wikipedia.org/wiki/Pansy) có họng tối và môi rộng. [Lồng đèn](https://en.wikipedia.org/wiki/Fuchsia) có lá đài lật, váy rủ và nhị dài. [Hồng leo](https://en.wikipedia.org/wiki/Garden_roses) có cánh cuộn và nụ bên.
- So sánh lá bắc [bất tử](https://en.wikipedia.org/wiki/Xerochrysum_bracteatum), tia cánh [đồng tiền](https://en.wikipedia.org/wiki/Gerbera_jamesonii), lá [dã quỳ](https://en.wikipedia.org/wiki/Tithonia_diversifolia) và [sao nhái](https://en.wikipedia.org/wiki/Cosmos_bipinnatus).
- [Súng tím](https://en.wikipedia.org/wiki/Nymphaea_nouchali) có lá chẻ, cánh nhọn và nhị vàng. [Dương xỉ](https://en.wikipedia.org/wiki/Nephrolepis_exaltata) có lá kép uốn cong. [Cỏ hồng](https://en.wikipedia.org/wiki/Muhlenbergia_capillaris) có lớp bông nhẹ và gốc xanh.
- [Mai anh đào](https://en.wikipedia.org/wiki/File:Wild_Himalaya_Cherry%27s_blooming_at_Doi_suthep-pui_national_park.jpg) có năm cánh hồng nhạt. [Phượng tím](https://en.wikipedia.org/wiki/File:Jacaranda1212.jpg) có chùm hoa hình kèn, cành vươn ngang.
