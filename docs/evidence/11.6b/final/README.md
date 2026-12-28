# 11.6B · Final Visual Refinement

Mốc trước là `889229c` trên PR #34. Mỗi cặp dùng cùng góc nhìn, lượng đầy và fixture `expanded()` trong V2. Tái dùng ảnh gốc của [lượt 11.6B](../README.md) làm cột trái. Cột phải lấy từ bản build Vite mới trên Chromium Cloud với SwiftShader. Dùng cùng cách cố định camera qua Playwright khi chụp. Vị trí vịt và pha gợn có thể khác nhau. Không sửa camera của game.

## Desktop High · 1366 × 650

| Góc | Trước | Sau |
|---|---|---|
| Theo prototype | ![Góc mẫu trước](../d-sample-after.webp) | ![Góc mẫu sau](d-sample.webp) |
| Bờ hồ và phản chiếu | ![Hồ trước](../d-pond-after.webp) | ![Hồ sau](d-pond.webp) |
| Nước trong máng | ![Nước trước](../d-water-after.webp) | ![Nước sau](d-water.webp) |
| Hạt trên High, giữ nguyên | ![Hạt trước](../d-feed-after.webp) | ![Hạt sau](d-feed.webp) |

## Mobile Low giả lập · 844 × 390

| Góc | Trước | Sau |
|---|---|---|
| Theo prototype | ![Góc mẫu trước](../m-sample-after.webp) | ![Góc mẫu sau](m-sample.webp) |
| Bờ hồ và phản chiếu | ![Hồ trước](../m-pond-after.webp) | ![Hồ sau](m-pond.webp) |
| Nước trong máng | ![Nước trước](../m-water-after.webp) | ![Nước sau](m-water.webp) |
| Thóc và ngô | ![Hạt trước](../m-feed-after.webp) | ![Hạt sau](m-feed.webp) |

## Đối chiếu với 01-approved-target.png

- **Đá.** Vành cũ có độ cao và độ bóng gần như đồng đều. Đã thay đổi tiết diện, chiều dài theo cung bờ, góc nghiêng, độ chìm và tông màu. Đỉnh khô nhám hơn, dải đá sát nước tối và bắt sáng hơn. Lần review đầu thấy vân kéo dọc thành đá. Đã đổi phép chiếu vân và giảm độ nổi.
- **Hạt.** Đặt lệch ngẫu nhiên trong từng ô của lưới 90 × 24 để giảm khoảng trống. Mỗi hạt Low dùng hai mặt gấp. Đã hạ sống hạt và giảm độ sáng sau khi xem cận cảnh. Giữ nguyên hình học High và cỏ, rơm. Ảnh cận thức ăn chụp trước lần chỉnh cuối riêng cho shader nước.
- **Nước.** Tia phản chiếu lấy màu trời của cảnh và tán thông ở khoảng cách hữu hạn. Hàng rào ước lượng có hai hướng, cột và thanh ngang. Đã điều chỉnh tán cây thành cụm có khoảng hở khi thấy bóng song song trên Low. Tăng tương phản giữa lòng hồ và bờ nông, giữ đáy gỗ nhìn xuyên qua máng. High dùng thêm một lớp tán. Phản chiếu mô phỏng không tái hiện chính xác vị trí từng cây và cột.

## Chi phí và kiểm chứng

| Mỗi máng hạt Low | Trước | Sau |
|---|---:|---:|
| Hạt | 1.090 | 2.160 |
| Tam giác riêng lớp hạt | 4.360 | 4.320 |
| Đỉnh riêng lớp hạt | 5.450 | 8.640 |
| Mesh và vật liệu của máng hạt | 1 và 1 | 1 và 1 |

Chunk Lake sau gzip tăng từ 374,85 lên 375,80 kB theo Vite. Build vẫn cảnh báo chunk sau minify trên 500 kB. Các số trong bảng tính từ hình học. Số đỉnh tăng dù số tam giác giảm. Vẫn 48 đá lớn trong một batch, dùng lại vân đất và texture thông. Không thêm render pass hoặc texture. Shader có thêm phép tính, chưa đo chi phí GPU.

**Development Acceptance · TARGETED** · Session `water116b` · T1/P0 · Run `LvD6hS`.

```sh
npm run test:targeted -- --session water116b --workers 1 --suite tests/unit/bonding.test.ts --name '11.6B' --reason 'Final refinement: verify Low grain coverage and geometry budget, surface and ripple integration'
```

Ba ca qua, 66 ngoài bộ lọc. Hai ca mới kiểm phân bố đỉnh trong 144 vùng, giới hạn tam giác, thành máng, số mesh và mức vơi, rỗng của gà và vịt. Một ca kiểm đổ, tiêu thụ, chạm mỏ, gợn trong và ngoài hồ và giảm chuyển động. Sau khi chỉ đổi hàm phản chiếu GLSL, dùng `npm run build` và chụp lại góc mẫu, hồ và máng nước trên hai cấu hình.

**Release Acceptance · UNVERIFIED** trên máy thật. Không chạy full QA, D108 diện rộng, changed, final, toàn bộ unit/E2E hoặc benchmark. Không suy FPS, độ ổn định dài hạn hay độ tương thích Android/iOS từ ảnh tĩnh. Giữ nguyên kết quả lịch sử.
