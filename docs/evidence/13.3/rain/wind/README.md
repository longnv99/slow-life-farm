# PR #50 · Mưa và gió 20 m/s trên hồ

So với `7f3e407` ở cùng góc, cùng thời gian và cùng mức mưa. [Ảnh mobile Low](mobile.webp) · [Góc rộng desktop](wide.webp) · [Góc gần desktop](close.webp) · [Bản in 1,26× với Sương Mai](print.webp) · [Gợn khi gió nhẹ](../README.md).

## Điều kiện và quan sát

Hai bản dựng WebGL độc lập dùng giờ 10:00, tốc độ 20 m/s, hướng 275°, mưa ổn định, seed thời tiết 808. Điều khiển máy và thời gian qua bản QA tách riêng. Clip bàn giao dài 30 giây ở 30 khung/giây. Bên trái là bản trước, bên phải là bản sau. Nửa đầu ở (0,18 m, −16,3 m) nhìn từ bến, nửa sau ở (0 m, −17,9 m) và zoom 1,26×. Đối chiếu chỉ số khung, thời gian mô phỏng, vị trí, zoom, mưa và gió của cả 900 cặp.

- VA-04 · Ở góc rộng, mặt hồ nhô và hạ, đổi độ dốc theo từng cụm sóng. Đỉnh cao có vệt bọt đứt đoạn. Bọt giảm theo khoảng cách và ánh sáng. Mặt hồ vẫn phản chiếu rừng. Biên độ tổng tối đa theo thiết kế là 16,2 cm tính từ mực nước trung bình. Vùng sát bờ giảm dần về 0.
- W06 · Giọt xiên chạm mặt nước đang chuyển động. Vòng mưa nghiêng theo tam giác tại tâm, biến dạng dọc gió và tan thành cung. Mép vòng có thể bị sườn sóng bên cạnh che. Ở 20 m/s thời gian tan khoảng 0,53–0,79 giây tùy kích thước giọt.
- C02–08 · Vòng ngắm, phao, dây và tia nước theo độ cao bề mặt. Không thay đổi điểm câu hợp lệ, nhịp cá cắn, độ khó hay phần thưởng. Không ghi dữ liệu mới.
- NAT-08 · Mức Low dùng lại nhiễu bề mặt khi vẽ bọt. Không thêm lượt vẽ, đèn, texture hay lượt phản chiếu. Giảm chuyển động thiên nhiên tắt nhô sóng, bạc đầu và vòng mưa động. Gió nhẹ tới 5 m/s dùng lưới cũ.

## Chi phí ở hai góc

Chromium 156, ANGLE Mesa llvmpipe, DPR 1. Low cảm ứng ngang 844 × 390, High 1280 × 720. Mỗi góc làm nóng 10 khung, đo 20 khung theo bước cố định 1/30 giây, cùng ma trận camera, mức zoom, độ trôi theo gió và thời gian mô phỏng giữa hai bản. Trung vị từng chỉ số. Thời gian gồm cập nhật, vẽ và chờ đọc một điểm ảnh, tách khỏi quay video. Số lệnh và tam giác gồm các lượt phụ trong khung. JS heap là số lấy mẫu, không phải VRAM.

| Cấu hình và góc | ms/khung | Lệnh vẽ | Tam giác | JS MiB |
|---|---:|---:|---:|---:|
| Mobile Low · rộng | 173,00 → 160,55 | 22 → 22 | 406.803 → 415.089 | 39,40 → 39,97 |
| Mobile Low · gần | 60,15 → 56,10 | 20 → 20 | 406.240 → 414.518 | 39,25 → 39,45 |
| Desktop High · rộng | 244,65 → 301,75 | 24 → 24 | 436.998 → 482.378 | 42,79 → 44,04 |
| Desktop High · gần | 110,15 → 134,95 | 21 → 21 | 492.245 → 537.612 | 42,33 → 43,18 |

Low có thêm một lưới khi có sóng. Giữ 33 texture, 80 chương trình shader và 2 khung cập nhật phản chiếu trên 20 khung mỗi góc. Lưới Low chiếm khoảng 174 KiB cho chỉ mục, vị trí và khoảng cách tới bờ. Tái sử dụng lưới đến khi đổi cấu hình hoặc rời cảnh. Tải khởi tạo lần đầu và FPS máy thật **UNVERIFIED**. Không suy hiệu năng phần cứng từ số đo phần mềm hoặc tốc độ phát clip.

High dùng lưới 46.590 tam giác và thêm chi tiết bọt ở gần. Thời gian trung vị trên llvmpipe tăng khoảng 23% trong lượt đo riêng. Đã kiểm tra chéo trên cùng trình duyệt với bốn nhóm 8 khung mỗi bản, luân phiên bản được đo trước, bỏ một khung làm nóng mỗi lần chuyển. So khớp thời gian và lượt phản chiếu của 32 cặp khung mỗi góc. Góc rộng tăng từ 268,15 lên 302,45 ms (+12,8%). Góc cận tăng từ 125,15 lên 146,55 ms (+17,1%). Số lệnh vẽ giữ nguyên ở cả hai lượt. High có thêm chi phí khi gió mạnh trên trình kết xuất phần mềm. Cần đối chiếu riêng trên GPU thật trước khi nghiệm thu hiệu năng.

## Kiểm tra theo phạm vi

Đạt 30 ca targeted (T1/P0). TypeScript và ESLint kiểm riêng 10 tệp mã và kiểm thử đã sửa. Lệnh trong phiên `nature133` có thêm `--reason` ghi lý do cho từng nhóm.

```bash
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/graphics.test.ts --name 'VA-04' --reason 'PR 50 lake wind at 20 m/s, grid height, foam limits, overlapping impacts and reflection'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name '13.3 rain reaches' --reason 'PR 50 lake wind at 20 m/s, slanted drop contact on a moving triangle, pier, shore and delayed draw'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name 'W06' --reason 'PR 50 lake wind at 20 m/s, reused pool and occlusion during strong wind'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name 'W05–08 W11 blends' --reason 'PR 50 lake wind at 20 m/s, preserve gradual wind and weather on retarget'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/hands.test.ts --name 'VA-04' --reason 'PR 50 lake wind at 20 m/s, float, tackle, thread, marker and sprays'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/fishing.test.ts --name 'VA-04' --reason 'PR 50 lake wind at 20 m/s, post-bite rain fight and reward unchanged'
npm run test:targeted -- --session nature133 --workers 1 --suite tests/unit/surroundings.test.ts --name 'VA-08B' --reason 'PR 50 lake wind at 20 m/s, shared traces in wet weather and on steps'
```

Các lượt theo thứ tự trên gồm `run-h8gU8v` (8), `run-mfa4Kr` (4), `run-bmNqTS` (5), `run-jE9bGz` (1), `run-9HxFMS` (4), `run-PL0cDV` (2), `run-85EeSf` (6).

Theo phạm vi chủ dự án yêu cầu, không chạy bộ kiểm thử đầy đủ, changed, final, delta hoặc benchmark toàn game. Development Acceptance PARTIAL, chờ duyệt chuyển động. Release Acceptance PARTIAL, cần đo Android/iOS và GPU thật. Chưa merge hoặc phát hành.
