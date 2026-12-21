# Đặc tả Cozy Soft Glass · Vòng 2

[So ảnh](README.md) · [Hệ chung](../../../UI_DESIGN_SYSTEM.md) · [Mã CSS](glass.css) · [Thành phần và trạng thái](prototype.js) · [Tài nguyên](assets/)

## Vật liệu và chữ

|Token|Giá trị ở bản duyệt|Cách dùng|
|---|---|---|
|`--cream`, `--ink`|#fff4db, #162f1c|Chữ nút chính và chữ trên kính. Từ kem #f5f1e8 và xanh #344e41 của đặc tả trước, tăng độ ấm và khoảng sáng tối.|
|`--sage`, `--forest`|#a3b18a, #283f26|Nền đỡ, nút chính có chuyển sắc xô thơm tới xanh rừng. Chọn có thêm hình thoi và viền vàng.|
|`--honey`, `--gold`|#bc9b78, #ffcf77|Gỗ, cạnh nút và đường chỉ tới luống.|
|`--milk`, `--edge`, `--line`|rgba(239,226,201,.66), rgba(255,250,231,.88), vạch mờ hai đầu|Kính kem, đường chia và vành trên. Phản sáng cục bộ ở góc, không dùng màn xám khi mở menu.|
|`--lift`, `--rim`, `--panel`|Bóng tiếp xúc, hắt sáng, bóng đổ và cạnh đáy|Tạo độ dày mà chữ vẫn thuộc DOM. Mỗi bảng chính dùng một backdrop 17 px, các cụm HUD nhỏ 8 px ngoại trừ gợi ý và dải vật tư. Không xếp blur lồng nhau. Chọn Kem đặc hoặc thiếu hỗ trợ dùng nền #eddfc6, gợi ý #233f29.|
|`--z`, `--speed`|1 hoặc 2, 145 ms|Kiểm phóng chữ và chuyển phản hồi. Giảm toàn cục đưa thời lượng về 0. Không có vòng vẽ liên tục.|
|`--sl/sr/st/sb`|Mỗi cạnh lấy giá trị lớn hơn giữa 10 px và safe area|Đặt điểm tì, nút và khung cuộn. Tâm và phao cần kiểm lại với thế giới chuyển động.|

Ở khung 1672×940, 1 rem = 10 px. Dùng nhịp 4/8/12/16/24/32 cho chi tiết và điều chỉnh biên theo từng vật thể. Cỡ chữ chính khoảng 57–64 px, tiêu đề phụ 42–50, nhãn 31–39, chỉ dẫn 18–26. Chữ mobile có mốc riêng, đích tối thiểu 44×44 CSS px ở 1:1. Cỡ chữ 200% dùng biến trong prototype, một số nhãn có giá trị tối thiểu riêng. Cần thử zoom và cỡ chữ hệ điều hành khi tích hợp.

Be Vietnam Pro 500 cho giải thích, 700 cho nhãn, tiêu đề và số. Hai độ đậm đủ tách cấp. Không tải 400/600. Chromium vẫn đo chữ số tỉ lệ dù yêu cầu tabular-nums, nên giờ, xu, lượng và số dư dùng ô 0,72 em mỗi chữ số. Logo duy nhất dùng Lobster Two Bold Italic, chữ cách điệu với nhánh lá, huy hiệu hồ, mặt trời và thông SVG riêng. Dòng tên phụ dùng Be Vietnam Pro.

## Thành phần và hành vi

|Thành phần|Ứng dụng và điều kiện|
|---|---|
|`panel`, `header`, `row`, `btn`, `named`|Chung đường tạo nút và nhãn truy cập. Phân biệt chính, phụ, nguy hiểm, focus hai vành, hover, nhấn, chọn, khóa. Bảng dọc hoặc hai cột đổi về cuộn nội bộ trên màn nhỏ.|
|`menu`, `pause`, `modal`|Có save, trống, tải, phục hồi, cá chờ và ghi lỗi. Chơi mới luôn hỏi, Hủy đầu tiên. Đóng trả màn và focus theo ngăn xếp. Lưu và khôi phục chỉ minh họa một nguồn luân phiên và phân biệt bản trước thay thế. Không đọc file hoặc thay world.|
|`hud`, `actions`, `perform`|P08, F02/06/07, U03. Dùng một bộ lệnh cho phím, chuột và chạm. Tưới +40 tới 100%, phân −1, chỉ với cây đang lớn chưa bón và còn phân. Không lặp giao dịch. Chọn lệnh khác có thể đổi sang dụng cụ tương ứng trong mô phỏng. Một lựa chọn thì bỏ nút thêm. Vuốt thử hai vị trí cùng luống. Điểm tì trái giữ chỗ, chưa điều khiển bước chân.|
|`bag`, `room`, `transfer`, `commit`|Gom theo loại, tính số ô theo tổng làm tròn lên từng loại chia 99, còn nhận phần chồng lẻ. 24 / 48 ô. Trống, đầy, không đủ chỗ, chờ 520 ms, thông báo, lỗi và thử lại. Không đổi số trước xác nhận. Giữ nguyên lưới khi chỉnh lượng trong cùng điều kiện chỗ trống.|
|`settings`, `choice`, `select`, `slider`|Chung, đồ họa, âm thanh, điều khiển, chuyển động. Mô phỏng `prefers-reduced-motion`, năm lựa chọn và trạng thái áp dụng. Khi giảm toàn cục, camera ổn định, H17 tĩnh nếu bật, bỏ qua nếu tắt. Tạm dừng hoạt ảnh phụ. Tắt giảm toàn cục khôi phục lựa chọn. Không sửa steady, H06, H17, FOV, mixer hoặc migration.|
|`journal`, `fish`, `kit`|Bốn mục sổ, trạng thái chưa khám phá, chi tiết. Khi chờ cá, chặn Esc thoát, chỉ cất, xác nhận Thả. Thư viện có token, bảng icon, switch, slider, progress, toast, lỗi và hộp xác nhận. Dữ liệu giới hạn theo fixture.|

## Danh mục và nguồn

|Tài nguyên|Nguồn và quyền|Phạm vi|
|---|---|---|
|[tools.webp](assets/tools.webp)|16 minh họa tạo mới bằng OpenAI ImageGen theo sáu tham chiếu do chủ dự án cung cấp. Phân phối cùng prototype theo điều khoản đầu ra của dịch vụ.|Cabin, mầm, bánh răng, sổ, ba lô, xu, nắng, rương, tay, cuốc, gói hạt, bình, giỏ, cần, kính lúp, phân.|
|[produce.webp](assets/produce.webp)|Cùng nguồn và điều kiện trên.|Dâu, bắp cải, cà chua, cà rốt, hướng dương, trứng, sữa, xà lách, khoai, bí, gà, cá, tranh, máy hát, tay cầm và lông vũ.|
|[details.webp](assets/details.webp)|Cùng nguồn và điều kiện trên.|Cẩm tú cầu, cặp dâu, mầm lá và hoa dâu. Cặp dâu dành cho ảnh chi tiết ở cả túi và thao tác.|
|[icons.js](icons.js)|SVG theo hình học vẽ cho prototype và tọa độ atlas. Không nhập dữ liệu Astra.|Dấu điều hướng, cộng trừ, đóng, xem, tạm dừng, tiến, cảnh báo, thời tiết đêm/mưa và huy hiệu.|
|[Be Vietnam Pro](assets/fonts/Be-Vietnam-Pro.txt) và [Lobster Two](assets/fonts/Lobster-Two.txt)|Fontsource `@fontsource/be-vietnam-pro` và `@fontsource/lobster-two` 5.3.1, SIL Open Font License 1.1. Bản sao giấy phép trong HTML offline.|4 WOFF2 Latin và Vietnamese 500/700, một Latin 700 italic cho chữ logo. Tải tệp bằng npm pack vào test-results. Giữ nguyên manifest và lock sản phẩm.|
|`lake-*.webp`, `garden-*.webp`|Ảnh chụp từ dự án, High, Chromium 1920×1080, H ẩn HUD và ẩn nút hiện lại trong trang kiểm. [Kịch bản](measurements/scenes.mjs) dùng studio 09.9 và fixture 09.0.|Hồ tại x 1,016 và z −7,685, yaw 0,21 và pitch −0,14. Vườn x 17,093 và z −3,533, pitch −0,79, đích plot-5. Trời ngày, đêm, mưa. WebP chất lượng 91.|
|`landing-*.webp`|[Chụp từ build](measurements/landing.mjs) bằng studio 09.9. Ba trời ngày, mưa, đêm, WebP 86. Chỉ đặt góc máy trên trang kiểm khi chụp.|Khung ngang 1920×1440, mắt (−3,9 / 4,05 / −29), trường nhìn dọc 48,70°. Khung dọc 810×1440, mắt (−4 / 4 / −31), trường nhìn 71°.|
|[Ảnh bàn giao](screenshots/)|Chromium chụp prototype từ HTML thật.|6 PNG và 5 WebP mobile theo D91. Không nạp ảnh kết quả vào prototype.|

Ba atlas RGBA đầu vào 1254×1254, mã hóa WebP chất lượng 93, định vị từng vật bằng khung CSS. Dùng chung một nguồn cho mỗi vật. Không dùng emoji, canvas hay WebGL để dựng icon. Chưa xác nhận quyền độc quyền hoặc duyệt tài sản cho phát hành. Một số khác biệt cần duyệt gồm góc nhìn của cuốc, cổ tay, độ mảnh của dây cần, tỷ lệ mái nhà, biểu tượng máy hát và sổ dùng chung cho Giới thiệu. Mưa và đêm dùng nét SVG đơn giản. Chưa có đủ tranh cho mọi giống cây, cá và món ăn.

Tái dùng [nghiên cứu Astra ngoại tuyến](../concepts/references.md) cho điều khiển có hai trạng thái, khoảng trống tâm và giao dịch chờ. Bố cục theo ảnh chủ dự án. Mã vòng 2 kế thừa cấu trúc dữ liệu mẫu, phép đếm ô, kiểm tra và cách dựng review của vòng 1. Tệp trong thư mục này không tham gia build game.
