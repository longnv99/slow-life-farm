# 13.5 · Sóng nước và HUD câu cá

[Phạm vi](../../../phases/13.5-fishing-water-hud.md) · [D169](../../DECISIONS.md#d169) · [Video Mobile Low mới](fishing.mp4)

**Bản sửa PR #53** · [Ảnh và kiểm tra mới](fixes/README.md) cho các vòng sóng độc lập, hướng bơi và thanh dụng cụ tự ẩn. [Video hiện tại](fishing.mp4) dài 13,83 giây.

## Hình và kết quả trước bản sửa PR #53

Phần dưới ghi nhận mốc `5366809`. [Video gốc 14,75 giây](https://github.com/longnv99/slow-life-farm/blob/5366809aa29be9d4c9a666d40f71ac85de8f6917/docs/evidence/13.5/fishing.mp4) giữ trong lịch sử Git.

| Trước, main `7630212` | Sau, 13.5 |
| --- | --- |
| ![Phao ở 10,1 m với HUD cũ](before.webp) | ![Giọt nước, sóng lan và hồ nhỏ sau khi phao chạm nước](rings.webp) |

Cùng góc ở bến, Low 844 × 390, 0,35 giây sau khi phao chạm nước. Bản trước dùng SwiftShader, bản sau dùng ANGLE Mesa llvmpipe. Đối chiếu bố cục và chuyển động, không so pixel hay tốc độ giữa hai máy kết xuất.

| Cá cắn, phao chìm và bọt | Cá vùng vẫy, nước bắn về bên trái |
| --- | --- |
| ![Đồng hồ còn 3,9 giây](bite.webp) | ![Cá còn 9,2 m, dây căng 61 phần trăm](surge.webp) |
| **Dây chùng khi nới quá lâu** | **Kéo sát bờ** |
| ![Nhắc kéo ở mức 16 phần trăm](slack.webp) | ![Cá dưới nước và vệt chữ V ở 1,6 m](wake.webp) |
| **Bắt được rô phi** | **Desktop Medium, dây căng** |
| ![Loài trên hồ nhỏ trùng với thẻ giữ hoặc thả](caught.webp) | ![Cảnh báo thả guồng trên desktop](desktop.webp) |

## Cách kiểm hình và tự rà soát

- Dùng video trong ZIP làm mẫu chính. Ghi trực tiếp từ bản Vite production trên Chromium 156, DPR 1, môi trường V4 lúc 18 giờ 05. Đặt nhân vật ở bến, cố định góc nhìn và hạt ngẫu nhiên 12389. Chọn cần, giữ lấy lực rồi thả, giật cần và giữ qua lúc chuyển sang thu dây. Game tính chuyển động phao và khoảng cách còn lại của cá.
- Mobile giả lập cảm ứng, Low 844 × 390. Lượt đầu đi hết thời gian chờ. Clip bản cuối rút ngắn phần giữa lúc chờ bằng cách đưa đồng hồ chờ đến khi còn 0,38 giây. 177 khung hình, phát 12 hình/giây, không âm thanh. Đây là nhịp ghép ảnh. Không dùng để đo FPS. Không sửa độ căng, khoảng cách, kết quả hay vẽ đè HUD. Lần lượt thấy 85% khi giữ, 16% khi nhả, 1,6 m sát bờ và thẻ quyết định giữ hoặc thả cá.
- Desktop Medium 1152 × 648, chọn cần bằng phím 6 và dùng chuột tới cảnh báo căng. Kiểm trực quan cùng vị trí của hồ thu nhỏ, lực ném, phao chạm nước, cắn câu và giữ guồng.
- Đo riêng LineHud trên Chromium ở 667 × 375 có vùng an toàn, 844 × 390 và 1366 × 768. 11 ngôn ngữ × 13 trạng thái × 3 khung = 429 mẫu. Không thấy cắt nội dung hiển thị, tràn ngang hay chồng nhãn. Cả 264 nút đều nhận đúng mục tiêu ở tâm và bốn điểm cách tâm 19 px. Chưa kiểm bản dịch với người bản ngữ hoặc dùng trình đọc màn hình thực.
- Theo yêu cầu thu nhỏ, so ở trạng thái kéo cá, tiếng Việt trên khung 844 × 390, thẻ từ 284 × 105 còn 228 × 81 px, giảm 38% diện tích. Nút guồng giữ đường kính 44 px. Mobile chỉ hiện lệnh **Thả ngay** hoặc **Kéo ngay**, giữ phần giải thích cho công nghệ hỗ trợ. Trên desktop 1366 × 768, thẻ từ 374 × 134 còn 316 × 111 px, nút 50 px và vẫn hiện lý do. Các nhãn dài được phép xuống dòng.
- Sau lượt đầu đã sửa phần khoảng cách bị cắt lúc chưa ném, thu gọn nhãn cảnh báo, tăng độ rõ cho giọt ở xa, tách cá chìm khỏi bọt và cho thẻ kết quả hiện đúng loài. Khi kéo, dùng biểu tượng cá chung để giữ thời điểm tiết lộ loài. Trên màn hình ngang từ 820 px, kết quả trực tiếp có thể nằm cạnh hồ nhỏ. Màn hẹp ưu tiên hộp thoại giữ/thả.

## Chi phí tĩnh

| Hạng mục | Trước | Sau |
| --- | ---: | ---: |
| Số hạt tối đa trong một lần bắn ở Low | 24 | 12 |
| Số tam giác của hạt ở mức tối đa trên Low | 1.152 | 576 |
| Số hạt tối đa ở Medium và High | 24 | 24 |
| JS index sau minify, byte | 588.036 | 590.058 |
| JS Lake sau minify, byte | 957.160 | 961.018 |
| CSS index sau minify, byte | 179.805 | 184.513 |
| Ảnh SVG hồ nhỏ, byte | 0 | 4.394 |

Dùng chung một InstancedMesh, vẫn cấp chỗ cho 24 hạt. Chế độ giảm chuyển động giới hạn 8 hạt. Bọt có thể kéo dài thời gian vẽ hạt lúc cá cắn. Thêm màu đỉnh cho giọt và một uniform vec4 cho cá trong shader nước, giới hạn phép tính theo vùng quanh phao, không thêm pass hay sampler. Cả hai bản Vite đều cảnh báo chunk vượt 500 kB. Chưa đo chi phí thực trên GPU.

## QA targeted

Dùng T1/P0 với đúng từng cặp tệp và tên dưới đây. Mỗi hàng tương ứng một lệnh. Bộ chạy ghi `targeted` là kiểm cục bộ (stage C), kể cả các ca được chọn cho bước D theo yêu cầu. Không tạo snapshot nghiệm thu rộng.

```sh
npm run test:targeted -- --session lake135 --workers 1 --suite "tests/unit/$file.test.ts" --name "$name"
```

| Bước | file | name | Ca đạt | Lượt |
| --- | --- | --- | ---: | --- |
| C | hands | 13.5 | 3 | run-iUum2r |
| C | fishing | 13.5 | 4 | run-aiPf6L |
| C | i18n | every catalogue | 1 | run-MR7kZN |
| D | hands | VA-04 · water and tackle | 4 | run-MuTpTo |
| D | hands | C02–08 aligns | 2 | run-YJNfbH |
| D | hands | VA-09 C08 | 1 | run-4aJEJf |
| D | hands | 13.5 | 3 | run-nWHJA2 |
| D | fishing | 13.5 | 4 | run-jhufYL |
| D | fishing | G04 FISH-02 | 1 | run-L9Irhy |
| D | fishing | FISH-04 | 1 | run-lOyJBb |

Bước D trước khi thu gọn CSS đạt 16/16 ca trong 56,53 giây theo tổng thời gian runner. Tính cả i18n ở bước C là 17 ca unit riêng biệt. Bảy ca mới của 13.5 đã kiểm lại sau tinh chỉnh nước và HUD.

### Bước D bổ sung sau khi thu gọn HUD

Thay đổi sau `9ec644d` chỉ liên quan đến CSS, kiểm tra giao diện và minh chứng. Kiểm lại hình trên bản production và chạy đúng một ca Chromium T1/P0 về vùng chạm.

```sh
npm run test:targeted -- --session lake135 --workers 1 --suite tests/browser/controls.spec.ts --name "field checks rod and cancel stay reachable with raised actions" --reason "Failure screenshot at 926x345 kept the hand selected. Synchronize the rod test with the post-travel viewport using the existing height check, and assert the rod is pressed. No change to input or timeouts."
```

**UI-04 đạt 1/1** ở `run-PNPuGQ`, 126,88 giây với Chromium 156 và Mesa llvmpipe. Kiểm chọn cần, quăng, hủy và về Idle. Không có lỗi vùng chạm hoặc chồng thẻ trong 144 mẫu của 2 trạng thái × 3 màn hình (926 × 345, 844 × 390, 667 × 375) × 24 cách đặt nút và vùng an toàn. Tổng cộng 18 ca riêng biệt qua các bước.

- `run-bkF8g8` trên SwiftShader hết thời gian tại nút đặt lại góc nhìn trước khi tới bến. Chuyển sang Mesa llvmpipe phần mềm bằng cấu hình Chromium tạm ngoài repo. `run-IHKn9H` chưa chạy ca vì khóa Vite của tiến trình đã dừng. Đã xác minh PID zombie và cổng trống trước khi dọn khóa.
- `run-E5OVB3` tới bến nhưng sau khi đổi khung từ 320 × 180 lên 926 × 345, ảnh lỗi vẫn cho thấy dụng cụ Bàn tay được chọn. Sửa riêng UI-04 để đợi chiều cao mới trước khi lấy tọa độ chạm và xác nhận cần thực sự được chọn. Giữ nguyên giới hạn thời gian, thao tác chạm và các kiểm tra cũ. Chưa đối chứng lại trên SwiftShader.

### Giới hạn và lịch sử

- Hai lượt unit ban đầu có lỗi. `run-BZmLip` dừng trước Vitest vì chưa có README minh chứng. Đã thêm tệp và tách bộ lọc tên. `run-Cq4pJT` qua 3 ca nhưng runner báo đầu vào thay đổi sau khi Vitest khởi tạo cache. Dùng `--reason` khi kiểm lại với đầu vào ổn định và khi kiểm hai nhóm 13.5 sau tinh chỉnh. Không tính hai lượt lỗi vào số ca đạt.
- **C02–10, FISH-02 và FISH-04** có bằng chứng từ các ca trên cho vị trí phao ở 3/25 m, thời điểm cắn, hướng nước bắn, hủy hoặc đổi công cụ, lưu lựa chọn và chống xử lý trùng. Kiểm riêng 13.5 gồm hướng giãy hai bên, tái sử dụng hạt, tạm dừng, cá chạy ra, Assist và thứ tự cảnh báo. Ca i18n kiểm các danh mục. Không sửa luật câu hoặc cấu trúc lưu.
- **Development Acceptance PARTIAL** chờ chủ dự án duyệt hình và thao tác. **Release Acceptance PARTIAL** chờ kiểm máy thật. Chưa kiểm tất cả luồng C01–14, FISH-01–05, từng loài, mọi tổ hợp môi trường hay tải lại trên thiết bị đích. Trước phát hành cần kiểm Android Low và iOS ngang, Iris Xe, độ rõ khi mưa và chi phí GPU. P0 không sinh hàng đợi đo phần cứng. Không chạy changed, final, delta, full suite hay benchmark theo yêu cầu.
