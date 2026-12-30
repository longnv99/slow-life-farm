# PR #48 · Album 100 ảnh và khôi phục ảnh

Mốc so sánh `d0c9c4e`. [Cách chơi](../../PLAYING.vi.md#máy-ảnh-và-album) · [Tiêu chí PHOTO-05–07](../../../phases/13.2-instant-camera.md) · [Ảnh và video lần triển khai đầu](README.md)

## Giao diện bản production

![Báo gần đầy ở 90/100 với cả bốn nút lật trang](count-90.webp)

Nút trên **‹** và **›** lật từng cặp trang. Nút dưới **«** và **»** về đầu hoặc cuối sổ. Mỗi nút có vùng chạm 44 × 44 px. Nút **Quay lại** vẫn dùng mũi tên.

![Bộ đếm 24/100 và cụm bốn nút trên màn hình thấp 568 × 320](chevron-short.webp)


| Album trên điện thoại 844 × 390 | Vẫn có thể ghi chú và tải ảnh |
|---|---|
| ![Album đầy ở trang cuối](album-full.webp) | ![Ảnh mới khi album đầy](photo-full.webp) |
| **Xóa ảnh đang treo** | **Cất máy lúc mô hình chưa tải xong** |
| ![Hộp xác nhận xóa](delete.webp) | ![Nút thoát trên màn hình 568 × 320](loading.webp) |

![Hai lần ghi đều hết dung lượng. Ảnh và lời ghi vẫn có thể tải xuống hoặc lưu lại](rescue.webp)

Ảnh chụp giao diện qua Chromium với WebGL phần mềm, Low. Để kiểm tra giới hạn, Playwright sao chép các Blob **chụp thật trong game** vào hồ sơ thử nghiệm cô lập, mỗi ô có ID riêng. Vì vậy vài cảnh trong sổ thử trùng nhau. Mã game không tạo ảnh mẫu. Tấm thứ 100, ảnh chụp khi đầy và ảnh lấp chỗ trống đều được chụp mới.

![Giả lập bàn phím thu hẹp vùng hiển thị và đảo tay ở 568 × 188](draft.webp)

## Kết quả kiểm tra theo phạm vi

| Ca | Kết quả trên Chromium |
|---|---|
| P1 · Ghi ảnh và tự lưu thế giới cùng lỗi | Khi ghi ảnh lớn báo hết chỗ, giao dịch không để lại hình thu nhỏ. Lần tự lưu kế tiếp cũng báo hết chỗ. Nông trại dừng, nút tải PNG và thử lại vẫn dùng được. Đối chiếu chữ ký PNG, ID tệp, đúng một bản lưu và nguyên lời ghi. Hộp khôi phục hiện sau khi lưu thành công. |
| P1 · Sửa ghi chú ảnh cũ | Giữ bản nháp khi sửa ghi chú và tự lưu cùng lỗi. Đã tách bộ đếm ký tự khỏi nút tải ở chế độ đảo tay. Chạm tải PNG và thử lưu lại ở chiều cao 188 px. Đọc lại đúng lời ghi mới từ IndexedDB. |
| P2 · Tải Camera.glb bị treo | Chạm cất máy ngay và nhận lại công cụ. Mở lần hai với dụng cụ khác, chờ 8 giây, chụp qua khung 2D, xem ảnh, chụp lại rồi thoát. Công cụ được khôi phục cả hai lần. |
| P3 · Lỗi đọc ảnh lớn | Làm mất kết quả một lần đọc ảnh lớn ở ô 0 và ô 1. Thử lại mở đúng từng ảnh và ghi chú. |
| Sức chứa · Cảm ứng Low | Từ 99 sang 100. Dùng nút đầu và cuối. Khi đầy vẫn chụp, ghi và tải PNG. Hủy xóa giữ đủ 100 ảnh và ghim. Xác nhận xóa còn 99 bản ghi và 99 ảnh lớn, không còn ghim. Ảnh kế tiếp lấp ô 1, ID ô 0 và 2 không đổi. |
| Ngôn ngữ | Bộ khóa của 10 bản dịch trùng nhau, đủ nội dung. Tiếng Việt là bản gốc. Chưa đọc duyệt bằng người bản ngữ cho từng bản dịch. |

Kiểm tra bổ sung trên bản production với hoạt ảnh bật, mô hình trả HTTP 503. Đã chụp bốn ảnh ở nhà và hiên. Tại 89 ảnh chưa cảnh báo, 90 ảnh có cảnh báo. Đã lật bằng phím, dùng Home và End, mở xác nhận rồi bấm Esc để hủy. Khi một giao dịch khác dùng chỗ cuối cùng sau lúc chụp, lần thêm tiếp theo dừng ở 100, vẫn tải được ảnh đang cầm. Hồ sơ 101 ảnh vẫn mở được tấm cuối. Xóa tấm đó có xác nhận đưa sổ về đúng cặp trang cuối còn ảnh.

### Lệnh

Chạy lần lượt, một worker, phiên `photo132repair`. Chỉ kiểm thay đổi và luồng liên quan theo yêu cầu chủ dự án. Không chạy full suite, `test:changed`, `test:final`, `test:delta` hoặc benchmark.

```sh
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/browser/memory-quota.spec.ts --name '13.2 P1' --reason 'Recover the held print under simultaneous album and world autosave quota errors'
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/browser/memory-loading.spec.ts --name '13.2 P2' --reason 'Exit delayed Camera.glb and shoot with mobile Low fallback after timeout'
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/browser/memory-retry.spec.ts --name '13.2 P3' --reason 'Retry both a zero and a nonzero full-image slot'
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/browser/memory-capacity.spec.ts --name '13.2 capacity' --reason 'Old profile close to its limit, full-album PNG, delete, unpin, navigation and first free slot'
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/unit/i18n.test.ts --name 'every catalogue has the same' --reason 'Check catalogue parity after adding album navigation, capacity and confirmation text'
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/browser/memory-quota.spec.ts --name '13.2 stored' --reason 'Verify edited caption rescue and swapped download touch target with a short keyboard viewport'
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/browser/memory-capacity.spec.ts --name '13.2 capacity' --reason 'Check single and double chevrons, their four 44px touch targets and navigation on the updated album'
npm run test:targeted -- --session photo132repair --workers 1 --suite tests/browser/memory-capacity.spec.ts --name '13.2 capacity' --reason 'Removed premature screenshot link detected before browser launch. Verify four 44px chevron controls and all page directions on mobile Low'
```

Đã đạt cả sáu ca được chọn, gồm bốn ca hồi quy P1–P3, một ca giới hạn album và một ca ngôn ngữ. Đã kiểm lại riêng ca album sau khi đổi biểu tượng. Lần chạy đầu sau khi đổi dừng ở bước kiểm tra đường dẫn ảnh minh chứng chưa tạo. Sau khi sửa tham chiếu, ca cảm ứng đạt với đủ bốn nút. Đã đối chiếu thêm hai bố cục 568 × 320 và 1120 × 630 trên bản dựng, bật hoạt ảnh, lật bằng nút và phím Home/End. TypeScript, ESLint trên tệp thay đổi và bản dựng production đạt.

```sh
node_modules/.bin/tsc --noEmit
node_modules/.bin/eslint --max-warnings 0 $(git diff --name-only d0c9c4e -- '*.ts' '*.tsx' '*.mjs')
```

## Dung lượng và chi phí

Trước khi cập nhật, đo 12 lần chụp thật trên Chromium Low, DPR 2, nhà gỗ và hiên nhà với ba màu. Đọc `Blob.size` của hai bản WebP trong IndexedDB. Lần cập nhật này giữ nguyên bộ mã hóa. KB và MB dùng cơ số 1.000.

| Khung hiển thị | Kích thước ảnh | Bình quân cả ảnh thu nhỏ | Ước tính cho 100 ảnh |
|---|---|---:|---:|
| 568 × 320 | 400 × 300 | 51,1 KB | 5,11 MB |
| 844 × 390 | 488 × 366 | 68,2 KB | 6,82 MB |
| 12 mẫu | Ảnh chính + bản 320 × 240 | 59,7 KB | 5,97 MB |

Trung bình 45,3 KB cho ảnh chính và 14,3 KB cho bản thu nhỏ. Tổng mỗi cặp từ 42,7 đến 83,7 KB. Chưa tính metadata, chỉ mục, bộ đệm ngoại tuyến hoặc tệp PNG đã tải. Cảnh, độ phân giải và định dạng có thể thay đổi kết quả. Nếu phải lưu cả hai bản bằng PNG, phép mã hóa đối chứng trên cùng khung hình cho khoảng 41,3 MB/100 ảnh.

Hạn mức phụ thuộc trình duyệt, chế độ duyệt và dung lượng trống. Xem [MDN về hạn mức và việc thu hồi dữ liệu](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) và [chính sách WebKit](https://webkit.org/blog/14403/updates-to-storage-policy/). Cần tải PNG để giữ ảnh ngoài trình duyệt. Tệp JSON nông trại chỉ giữ liên kết hồ sơ.

JS và CSS do Vite tạo đạt 660.908 byte sau gzip từng tệp, so với 658.889 byte ở [lần đo 13.2 ban đầu](README.md#chi-phí-và-giới-hạn). Giữ nguyên Camera.glb và Album.webp. Sổ dùng khóa cuối để tìm trang, lấy tối đa bốn ảnh thu nhỏ mỗi lần đọc một cặp trang. Thêm ảnh tìm chỗ trống trên tối đa 100 khóa, không đọc hàng loạt Blob. Khi xóa, cùng một giao dịch gỡ ghim, xóa dữ liệu ảnh lớn và ảnh nhỏ, cập nhật số lượng. Thời điểm hệ điều hành thu hồi dung lượng thực tế tùy trình duyệt.

## Giới hạn

Chromium 156 với ANGLE và Mesa llvmpipe. Mô phỏng cảm ứng, mạng treo và ngoại lệ hết dung lượng. Chưa làm đầy đĩa thật, chưa xác minh Android Low, Safari iOS, bàn phím IME và tải PNG trên thiết bị thật. Chưa đánh giá FPS hay bộ nhớ toàn game. Phạm vi phát hành vẫn PARTIAL.
