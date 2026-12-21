# VA-08C · Hiệu năng trước và sau

[Waterfall và thời gian Skip](timeline.md) · [Trace production](startup.json) · [Góc đứng và timeline](render.json) · [Kiểm thử](tests.md)

**OFF đến HUD còn cách A warm khoảng 0,75 giây.** Camera A đứng ở hiên, C ở giường. Skip đến HUD sau khi bấm giảm 7,364 → 0,122 giây. Kết quả cải thiện phần giao điều khiển, chưa đạt các mục tiêu tải tuyệt đối. Thời gian nhìn thấy bước đầu khi Skip tính từ navigation thậm chí tăng nhẹ.

A = 1256eb4, B = 7e9d76d, C = 5e9a0da. 936cc5e chỉ chỉnh test. Trung vị [min–max] của 3 mẫu mỗi ô HUD, đơn vị ms. Cột cuối đối chiếu cold với cold, ba đường còn lại với A warm. A chưa có H17 nên không có nút Skip hay cài đặt OFF.

| HUD (ms) | A | B | C | Δ C/B | Δ C/A cùng cache |
|---|---:|---:|---:|---:|---:|
| cold | 14045.7 [11949.2–14186.6] | 36071 [31404.9–40094.9] | 24362.4 [24226.8–30993.7] | -11708.6 (-32.5%) | +10316.7 (+73.5%) |
| warm | 17190.3 [12536–20793.5] | 36443.3 [32584.2–41856] | 27605.2 [25788.8–30557.7] | -8838.1 (-24.3%) | +10414.9 (+60.6%) |
| skip | — | 28660.3 [27436.8–34523.2] | 23965 [19929–31835.1] | -4695.3 (-16.4%) | +6774.7 (+39.4%) |
| off | — | 26969.3 [24592.1–27616.4] | 17938.9 [17054.4–19094.5] | -9030.4 (-33.5%) | +748.6 (+4.4%) |

| Mốc | A cold | A warm | B cold | B warm | B skip | B off | C cold | C warm | C skip | C off |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Gương đầu | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Draw đầu | 104 | 104 | 139 | 139 | 139 | 139 | 139 | 139 | 139 | 122 |
| Tam giác đầu | 1554777 | 1554777 | 1645417 | 1645417 | 1645417 | 1645417 | 1645421 | 1645421 | 1645421 | 1635511 |
| Program đầu | 35 | 35 | 46 | 46 | 46 | 46 | 46 | 46 | 46 | 39 |
| useProgram đầu | 43 | 43 | 59 | 59 | 59 | 59 | 59 | 59 | 59 | 50 |
| Framebuffer tạo | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| Heap MiB | 69.6 | 103 | 52.3 | 76.8 | 62.6 | 72.8 | 81.3 | 69.4 | 71.2 | 70.1 |

### Chi phí chuyển giao

| Trung vị (ms) | B | C | Chênh lệch |
|---|---:|---:|---:|
| Độ dài H17 thực warm | 8.568 | 8.160 | −408 (−4,8%) |
| H17 complete → HUD warm | 3.614 | 25 | −3.589 (−99,3%) |
| H17 complete → HUD OFF | 4.739 | 10 | −4.729 (−99,8%) |
| HUD → rAF sau bước đầu warm | 7.027 | 11.689 | +4.662 (+66,4%) |
| Navigation → rAF sau bước đầu cold | 46.776 | 37.973 | −8.803 (−18,8%) |
| Navigation → rAF sau bước đầu warm | 43.470 | 38.876 | −4.594 (−10,6%) |
| Navigation → rAF sau bước đầu Skip | 36.905 | 37.483 | +578 (+1,6%) |
| Navigation → rAF sau bước đầu OFF | 36.667 | 29.930 | −6.737 (−18,4%) |

Warm full vượt mốc 11 s khoảng 16,61 s. Skip và OFF vượt mốc 6 s khoảng 17,97 và 11,94 s. Thời gian chủ ý trên timeline là 5 s. Trên Cloud, frame đến quá muộn để hiển thị đủ nhịp trong 5 s. Không sửa budget. HUD đến sớm hơn so với rAF và renderer còn phải hoàn tất hình. Cả 30 lượt có đúng một scene, activeSeconds bằng 0 ở footer, phím W được nhận. Giữ frame đầu chơi không bù delta lúc tải, đổi góc hay pause. Vì vậy HUD nhanh hơn không có nghĩa bước đầu đã mượt hơn. Sau click Skip đến rAF sau bước đầu giảm 17,11 → 13,30 s, song thời gian trước click lại tăng. Chưa có bằng chứng đạt mục tiêu dài hạn ở GPU thật.

### Cách đọc chi phí render

Bảng mở đầu cộng gl.info của pass phản chiếu đầu và pass chính đầu, gồm phần bóng ghi nhận được. Đếm useProgram đến hết lần nộp đầu, framebuffer đến lúc đọc trace. Heap JS lấy ở rAF sau chuyển động, qua performance.memory, không ép GC. Không suy rò bộ nhớ từ độ lệch này. OFF ở C giảm 17 draw (−12,2%), 9.906 tam giác (−0,6%), 7 program (−15,2%) và 9 lần gọi useProgram (−15,3%) trên frame đầu. Góc nằm giữ nguyên số draw và program, sai khác 4 tam giác. Một program có thể phát sinh khi tay vào khung. Trên full của C, động tác vẫn cần các frame đổi gương trong quá trình xoay.

### Cùng góc đứng OFF

Một mẫu mỗi bên, reset gl.info trước bước dt = 0 ngay sau khi HUD gắn. PNG hai lần giống hệt. Tài nguyên nạp khác nhau vì B đi qua tư thế nằm.

| Chỉ số | 7e9d76d | 5e9a0da | Δ |
|---|---:|---:|---:|
| Draw | 79 | 79 | 0 |
| Tam giác | 726.071 | 726.071 | 0 |
| Program | 46 | 39 | −7 (−15,2%) |
| Geometry | 93 | 76 | −17 (−18,3%) |
| Texture | 19 | 18 | −1 (−5,3%) |
| Buffer theo bufferData, B | 7.304.836 | 6.992.908 | −311.928 (−4,3%) |
| Texture ước tính, B | 21.933.772 | 21.584.240 | −349.532 (−1,6%) |

Ước tính texture dùng texStorage2D và bốn byte mỗi texel kể cả mip, cập nhật theo bind và delete. Không bao hết renderbuffer, vùng cấp phát ẩn, driver hoặc ảnh giải mã. Đây là mức nạp trong lịch sử camera ngắn. Chưa khẳng định giảm VRAM sau khi quay hết phòng. Sau P07 frame có gương của C ghi nhận 76 draw và 1.112.930 tam giác, trùng mức cao trong [trace cũ](../performance.md). Cần P2 cabin để loại trừ hồi quy gameplay dài hạn.

## Cách đo

Vite production, Chromium 156.0.8078.79 Linux headless, WebGL2 ANGLE Vulkan SwiftShader, một worker, cùng máy Cloud, 854 × 480 DPR 1, V2 Low trên loopback. Tạo ba trình duyệt mới cho mỗi bản. Mỗi trình duyệt mở lần đầu rồi reload cùng trang với cùng cache theo thứ tự full, Skip ngay khi có nút, OFF lưu sẵn. A chỉ có cold và warm, đứng ở hiên. B và C đứng cạnh giường. Cùng nông trại mới và cùng cảnh V2, góc nhìn khác theo thiết kế. Cold ở đây là cache trình duyệt mới. Không xóa cache hệ điều hành. Reload trong tab đang vẽ có thể vướng hàng đợi GPU của tài liệu cũ. Số đo từ navigation chưa gồm thời gian Playwright chờ lệnh reload trước navigation.

[Trace](startup.json) không ghi video. Mỗi lần gửi KeyW ngay khi footer vào DOM, xác nhận defaultPrevented, chờ camera dịch chuyển ngang rồi nhả. Xác định lần đầu ứng dụng nhận phím, frame main có tọa độ thay đổi và rAF sau đó. HUD vào DOM có thể đi trước lúc nhìn thấy. Không suy ra thời gian scanout hay độ trễ chân thực của cảm ứng. Đường Skip dùng click tổng hợp nên chờ người chơi xấp xỉ 0. Khoảng từ nhận đến chốt còn gồm chờ callback của renderer. Không dùng p95 từ ba mẫu.

Probe ban đầu dừng thu ở 30 s khi B vẫn chưa có HUD. [Lượt bị cắt](truncated.json) không tham gia bảng. Đã bỏ điều kiện dừng sớm đó trong công cụ đo. A đã thu đủ mọi mốc trước ngưỡng. Giới hạn của kiểm thử nghiệm thu giữ nguyên. Trước đây D125 đo 7e9d76d một lần ở 17.157 / 17.707 / 13.828 / 11.228 ms. A đợt này cũng chậm hơn 4.872 / 5.251 ms của phiên trước. Không so chéo hai máy như thí nghiệm kiểm soát. Mức tải máy khác nhau giữa các lượt tuần tự là yếu tố nhiễu.

## Vì sao phải đợi

1. **Trước khi vẽ.** Main tạo một WebGL probe để kiểm hỗ trợ rồi giải phóng. Canvas tạo context dùng thật. React DOM gọi lazy Lake qua Suspense, trong khi hiệu ứng App khởi động PlayRequest.load. Writer và giao dịch đọc cần đúng thứ tự. Bản có mark riêng cho thấy module và phiên sẵn sàng trước phần lớn tải hình. Không tìm thấy chuỗi promise độc lập đáng tháo thêm, StrictMode ở entry hay lần load lại vì hoàn tất H17. A không có mark farm:loaded, dùng session:read riêng.
2. **Vẽ đầu.** Khi waiting, Canvas demand. View chỉ dựng khi session hết loading. Cùng một scene, một lần build và một lần paint trong các trace chi tiết. Memo giữ world, maps, rig, nội thất và Reflection. Render React và commit View lặp lại khi HUD đổi, không đồng nghĩa dựng scene lại. So các dấu world:begin và paint:begin với View:commit. WebGL nạp thêm tài nguyên theo frustum và biến thể shader. Dấu compile là lúc gọi API, không đo thời điểm GPU biên dịch xong. WebGLRenderer có thể chặn khi dùng program. Không có cubemap động. Gương phẳng dùng render target riêng, kiểm lại frustum, vị trí, hướng và projection khi camera dịch chuyển. Bóng mặt trời cập nhật khi cần. Low giữ bóng 512 và gương 384 × 256, không bỏ chi tiết cabin. Framebuffer tạo còn gồm tài nguyên do renderer quản lý, không coi tất cả là gương.
3. **Sau khi gửi.** useFirstFrame bỏ pass gương, kiểm mất context và chờ rAF sau main. Khoảng submit → rAF lớn hơn nhiều so với thời gian ghi lệnh của nhiều frame sau đó. Chuyển demand → always và React DOM → R3F không nhất thiết trùng một lượt. Ở B có cả trường hợp vẽ lặp khi vẫn paused và trường hợp bắt đầu ngay. Ở mẫu Skip đầu, button vào DOM ở 16.772 ms, có thêm một pass nằm 735 nghìn tam giác rồi mới chốt lúc 23.660 ms. Cuối cùng HUD ở 27.437 ms. OFF mẫu đầu cũng vẽ nằm, rAF sau main 18.990 ms, H17 chưa tới 1 ms ở 23.296 ms rồi HUD 27.616 ms. Vì vậy kể cả tắt vẫn chịu phần dựng cảnh, góc nằm, chuyển góc và đợi React.
4. **Chuyển giao.** B gọi props.complete trong useFrame, còn cả cập nhật scene, gương và main trước khi React DOM xử lý hàng đợi. useLayoutEffect đã bind input cùng commit footer. Không có bộ hẹn giờ sau H17. C chuẩn bị tư thế đứng cho OFF, kiểm lại vị trí, writer, tab, phục hồi và context khi main đã qua cổng. Nếu tư thế không còn đúng thì không giao quyền từ frame đó. C chỉ ép commit đồng bộ tại hai ranh giới mở cảnh và hoàn tất. Skip được ghi nhận tại handler, dừng cue ngay và có thể xử lý khi DOM đã sẵn sàng trong khi Canvas còn mang props tải cũ. Reset chuyển động và xóa input trước khi bind. Vẫn cần lượt vẽ pose cuối và tick chơi thật để thấy bước chân. Trên máy thường phải kiểm tác động của flushSync lên độ dài frame.
5. **Giới hạn quy kết.** Ghi nhận khoảng trống rAF nhiều giây trên SwiftShader, gồm xử lý GPU bằng CPU, đợi trình duyệt, scheduling và công việc chưa tách. Không có cặp GPU thật để kết luận phần nào chỉ phát sinh trên SwiftShader. Chi phí JS, tạo hình học, sơn texture, shader, overdraw, đổi pass phản chiếu, chuyển pose và hàng đợi commit đều có thể ảnh hưởng thiết bị thật. Không suy FPS gameplay, p95, nhiệt hay pin từ đây.

## Phương án đã loại

[Thử thứ tự vẽ](pairs.json) ở góc OFF của B. Cố định camera và scene, xen kẽ thứ tự thường với đưa nội thất, chăn và plank lên trước. Mỗi lần render main rồi đọc RGBA để ép hoàn tất, tách khỏi benchmark startup. Ba cặp không khác byte nào ở góc này. Trung vị 2.760,7 → 3.388,0 ms. Không đưa thay đổi này vào runtime. Không thay FOV, dải phản chiếu, shader, số bóng hay chất lượng để lấy chỉ số đẹp.
