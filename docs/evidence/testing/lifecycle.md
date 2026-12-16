# D80 · Kiểm chứng thứ tự chạy test

Phiên `qa80` bắt đầu 16/12/2026 trên main sạch tại `c147ce57ef0b2d508df790eb81ab3d96636a9c78`. Node 22.14.0, npm 11.6.4, Windows. Task sub-phase hạ tầng, scope infra. Không đổi runtime game, không mở 07B. [Quy trình](../../TEST_STRATEGY.md) giữ các gate D71 và D75.

## Đối chiếu log

- [07A trước chỉnh shader](../07A/t2.txt) và [sau chỉnh](../07A/t2-final.txt) lần lượt 1.333,77 và 1.287,49 giây, mỗi lần 326 unit, 86 Chromium chạy mới và P2 cabin. Tổng hai lượt 2.621,26 giây. [Chẩn đoán lần rót đầu](../07A/README.md) tìm thấy khựng sau lượt rộng đầu tiên. Thay shader đổi hash source, dist và khóa ca browser. Kết quả cũ không đủ chứng nhận build mới. Ảnh cuối được cập nhật, clip cũ giữ kèm giới hạn. Không có bằng chứng mọi clip đều từng quay lại.
- **Ước lượng có điều kiện.** Nếu kiểm lần đầu ở C phát hiện được cùng lỗi, có thể tránh một lượt trung gian, tối đa 1.333,77 giây trước chi phí bổ sung. Giả định kiểm thêm 120–240 giây thì giảm khoảng 42–46% riêng so với hai lượt trên. Chưa đo tổng phiên tương đương. Không cộng trùng P2 đã nằm trong thời gian CLI. Mục tiêu 30–50% toàn nhiệm vụ còn UNVERIFIED.
- `node scripts/test-history.mjs` đối chiếu [PB-02–04](v2.md) qua diff Git. Vẫn chọn T2 Extended, khớp 65/65, 68/69, 69/77 ca Chromium có log. Dự báo một worker 1.130, 1.222, 996 giây. Không thực thi lại các phase và không tính dự báo là PASS.

## Kiểm thực tế

| Bước | Lệnh và kết quả |
|---|---|
| A | `npm.cmd run test:plan -- --task sub-phase --scope infra --base c147ce5` chọn T2 Standard/P0. Không đo baseline. |
| B/C | Kiểm test mới trước module gặp ERR_MODULE_NOT_FOUND như dự kiến. Sau triển khai qua 4 ca rồi 6 ca chọn bằng `node --test --test-name-pattern`. `test:dev` typecheck và lint qua 15,06 s. |
| C | `test:targeted -- --session qa80 --suite tests/unit/loop.test.ts --name "retains interpolation"` chạy 1 ca. `--suite tests/browser/loading.spec.ts --name "spawn waits" --workers 1` chạy 1 Chromium trên dist, 12,91 s gồm build. Sau tách khóa chẩn đoán, cùng bộ lọc unit chạy mới 1,64 s ở `run-a6SlMa`, gọi lại 0,46 s ở `run-4sGGLg`, dùng lại đúng một file theo khóa lọc. Không suy tốc độ E2E từ mẫu này. |
| D | `npm.cmd run test:plan -- --session qa80 --task sub-phase --scope infra --base c147ce5 --workers 1`, `test:final` cùng cờ thêm `--list` rồi `test:changed` cùng cờ gốc. Discovery 5 ca, 0 dự kiến tái dùng. PB-05A ước lượng 41 s phần browser. |
| D thực thi | `run-Pj530h` exit 0 trong 65,65 s. Static, 38/38 selector, typecheck, lint và 61/61 Vitest thuộc 5 file qua. Dùng lại build từ `run-4AFPnn`. Chromium mới 5/5 trong 42,2 s, gồm FISH-05, SAVE-01, loading và PA-01 bàn phím/cần ảo. Không bỏ ca, không benchmark. |

Snapshot cục bộ `test-results/run-Pj530h/snapshot.json` có 159 đường dẫn, 5 ID browser và dist SHA-256 `8c4d309ca60520a4af7f9971b9baf03876fd71f092b91cc875c54e888fbe1bdc`. Kiểm collection sau D dự báo 0 mới và 5 có thể dùng lại, không tính là lượt chạy. Dùng bản sao danh sách hash trong bộ nhớ, lần lượt thay một hash và chọn lại cùng infra. Đổi suite loop giữ T2 Standard/P0, đổi loop runtime chọn T2 Extended/P2, đổi helper browser support chọn 15 spec. Đây là mô phỏng, không sửa mã game hay chạy các ca đó.

Sau D, kiểm hồ sơ bằng `npm.cmd run test:plan -- --mode delta --session qa80` và `npm.cmd run test:delta -- --session qa80`. Đối chiếu `npm.cmd run test:report -- --session qa80`. Tổng trước E từ nhật ký là 97,354 giây cho năm lệnh cục bộ và một lượt rộng. Thời gian này loại trừ plan/list, replay, test Node thủ công và thao tác viết tài liệu. Log cục bộ nằm trong `test-results/`, không đưa dữ liệu máy vào Git.
