# PR #51 · Bug từ đồng cỏ đến ghế cửa sổ

CAT-03, CAT-04 · Gốc `7817040` · [Đường về hiên](home.md) · [Tương tác với bướm](README.md)

## Tái hiện

Mở cửa, gọi Bug tới (−20,3 m, 18,7 m), để Bug đến chào, rồi về nhà và ngồi ghế cạnh radio. Sau khi đổi thời tiết, theo dõi thêm 60 giây. Trong lượt trước sửa `run-zxSfcA`, cả bốn ca đều FAIL. Với cửa mở, Bug vẫn ở trong bãi khi mưa hoặc trời tối. Với cửa đóng, Bug đứng chờ ở cửa thay vì nghỉ hoặc ngủ trên hiên.

Ước lượng đường tới ghế trước đó bỏ qua góc kho và lối lên hiên vì điểm bật nhảy nằm trong nhà. Bản sửa tính cả quãng đường tới cửa trước khi hướng tới đệm. Chỉ thay thứ tự tìm kiếm, giữ giới hạn 640 lượt lấy nút, kiểm tra từng đoạn và quy tắc nhảy cũ.

Khi mưa hoặc trời tối và người chơi đang ngồi, Bug ưu tiên chỗ trú nếu cửa đóng hoặc không có đường đến ghế. Khi cửa vẫn mở nhưng đường bị chặn, Bug không liên tục thử lại trong cùng lượt ngồi. Có thể gọi lại khi lối đi trống. Khi cửa mở lại, Bug tự tìm đường đến ghế.

## Quan sát sau 60 giây mưa

| Chromium trên Mesa llvmpipe | Cửa mở | Cửa đóng |
|---|---|---|
| Desktop High 1024 × 576 | ![Ngủ cạnh người chơi](seat-desktop-open.webp) | ![Nghỉ ngoài hiên](seat-desktop-closed.webp) |
| Mobile Low cảm ứng giả lập 844 × 390 | ![Ngủ trên đệm cạnh radio](seat-mobile-open.webp) | ![Nằm nghỉ dưới mái hiên](seat-mobile-closed.webp) |

Bản kiểm thử riêng dùng điều khiển chạy để về nhà sau khi Bug tới chào. Người chơi ngồi ghế cạnh cửa sổ, radio phát tệp WAV im lặng cục bộ suốt thời gian kiểm. Không kiểm nội dung âm thanh. Trong lượt đầu, kết xuất phản chiếu phần mềm quá chậm nên dừng trước khi có kết quả. Lượt lấy ảnh bỏ qua các lần vẽ phản chiếu trung gian, cập nhật lại ở ảnh cuối. Vẫn mô phỏng đủ 3.600 bước ở 60 Hz. Không đưa mã hỗ trợ vào game.

| Thời gian mô phỏng từ lúc chuyển sang mưa | Qua cửa mở | Đáp lên đệm | Ngủ trên đệm | Nghỉ ở hiên khi cửa đóng |
|---|---:|---:|---:|---:|
| Desktop High | 19,00 s | 22,72 s | 27,90 s | 17,37 s |
| Mobile Low giả lập | 19,63 s | 23,37 s | 28,55 s | 17,37 s |

Khi người chơi chạy về nhà, Bug đã ra khỏi cổng trước lúc mưa khoảng 0,77–1,57 giây. Hai lượt cửa mở đều ghi nhận Bug vờn bướm trước khi chạy về. Ca đổi thời tiết khi Bug còn trong bãi được kiểm riêng bằng mô phỏng 60 Hz. Không phát hiện đoạn đi xuyên vật cản. Bước đi dài tối đa 4,2 cm, bước nhảy ba chiều tối đa 7,56 cm. Khi cửa đóng, Bug không đi qua cửa và chỉ tìm đường tới chỗ trú một lần sau lúc chuyển mưa. Các ca đêm được kiểm trong mô phỏng có lọc bên dưới.

## Kiểm tra có lọc

Đạt 31 ca riêng biệt với các bộ lọc dưới đây. TypeScript và ESLint đạt trên hai tệp mã nguồn và tệp kiểm thử thay đổi.

```bash
npm run test:targeted -- --session bugseat --workers 1 --suite tests/unit/cat-navigation.test.ts --name "$filter" --reason "$reason"
```

| Bộ lọc | Lượt | Kết quả |
|---|---|---|
| Bug meadow to window | run-YohZDq | 6/6 · Mưa và đêm với cửa mở hoặc đóng, lối bị chắn dù cửa mở, mở lại cửa khi mưa |
| 13.1 porch | run-1sK1py | 7/7 · Lối lên hiên, đèn, cửa và ghế |
| Bug butterfly | run-GazYNY | 11/11 · Vờn bướm và nhường ưu tiên |
| Bug meadow return | run-DoSSbl | 4/4 · Trú ở hiên và gọi về |
| 13.1 cat waits before joining | run-dgOlXo | 1/1 · Nhảy lên, ngủ và rời đệm |
| 13.1 cat waits outside | run-tDSHfU | 1/1 · Chờ cửa lúc trời khô |
| 13.1 cat habits cancel a visit | run-32kF6Z | 1/1 · Người chơi đứng lên |

Bốn ca gốc đã đạt ở `run-mOLqok` trước khi thêm hai ca về vật cản và mở lại cửa. Không cộng các lần chạy lặp. Theo yêu cầu chỉ chạy targeted và QA phần thay đổi. Không chạy full suite, full QA, changed, final, delta hay benchmark toàn game. Development Acceptance và Release Acceptance giữ PARTIAL. Hiệu năng máy thật **UNVERIFIED**.
