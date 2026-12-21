# Slow Life · Tổng duyệt Phase 09.9

**PARTIAL · Chờ chủ dự án duyệt hình và giữ gate hồi quy.** [Mở trang tổng duyệt](review.html) · [Xem từng ảnh và tuyến](visual-matrix.md) · [Đọc quyết định nghiệm thu](acceptance.md)

## Xem trong ba phút

1. Mở `review.html` trong trình duyệt tại thư mục này. Nếu dùng gói ZIP, giải nén và giữ nguyên `shots`, `clips`, `gallery.js`, `cue.svg` và `review.css`. GitHub hiển thị mã nguồn HTML. Bản HTML độc lập đi cùng báo cáo chứa sẵn ảnh và video, không cần máy chủ hoặc truy cập game.
2. Giữ **A ↔ C** ở D91, chọn V1–V6. Kéo vạch hoặc dùng phím mũi tên. Để xem hình đủ kích thước, chọn **Phóng to** rồi **Xem 1:1**. Ở V6, chọn **B ↔ C** và kéo vạch qua góc phải dưới. Mở “Hai lỗi đã sửa” để xem khay và [gợn nước](cue.svg).
3. Chọn **C** để xem Low, Medium và High, gồm cả đêm mưa. **Chạm** hiển thị sáu ảnh Low 844 × 390. Bộ điều khiển tự giới hạn các tổ hợp có bằng chứng. A chỉ có cấu hình gốc ở D91. B có Low. Nhãn trái/phải ghi nguồn thực.
4. Để xét nhịp thức giấc, xem [J01](clips/J01.mp4) cùng [realtime](clips/live.mp4). Xem [J03](clips/J03.mp4) ở đoạn thu dây, [J04](clips/J04.mp4) lúc đứng dậy bên kính và xoay khay, [J05](clips/J05.mp4) khi nhìn từ bến về trong nhà, [J06](clips/J06.mp4) lúc phục hồi. Phát video bằng điều khiển gốc của trình duyệt. Bản chọn khung giữ thứ tự thao tác, không có âm và không biểu diễn FPS.
5. Khi phản hồi, ghi góc, mốc A/B/C, mức đồ họa, thời tiết hoặc số clip kèm thời điểm. Cần quyết định riêng với hình câu 09.4 và hình tích hợp. Không cần kiểm máy thật trong phiên này.

## Hồi quy trên C

[558 unit PASS](units-D.json) và [124 ID trình duyệt](browser-ids.md) · 2 PASS, 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED. [Hồ sơ trượt](failures.json) · [Hàng đợi riêng](hardware.json) gồm 122 ID, 33 ưu tiên và P2 cabin. Giữ VA-09 PARTIAL.

## Căn cứ

| Mốc | Nguồn và cách sử dụng |
|---|---|
| A · trước Phase 09 | `aca5bf1d1f7c155c00549ec69f2a6bf1fa459c87`. Xem bố cục tích lũy ở D91. Dùng lại [fixture](../09.0/farm.json), đối chiếu [hash gốc](../09.0/build.json) |
| B · sau 09.8C | `b9a6e01fa77f75e1959bd0ba8afaf3305c8d5f41`, main sau PR #14. B và C dùng cùng điều kiện Low |
| C · 09.9 | `7436568ed55cedcdd825fa2b4728216f42251f6d`, Lake-DXW5zdix. Các commit hồ sơ không thay mã runtime. [Nguồn và dung lượng](builds.json) |

- **Hình** · [90 khung C desktop và 6 chạm](visual-matrix.md), 30 khung B, 6 khung A. 132 bản ghi logic, dùng chung tệp cho ảnh trùng byte. [Ma trận thật, tick, GPU, SHA-256 và đường dẫn nguồn](measurements.json). Bộ PNG D91 gốc gồm HUD và H ở `originals/`. Gói review nhẹ tách thư mục này thành ZIP riêng. [Kiểm băm](SHA256SUMS) áp dụng khi ghép hai phần trong cùng thư mục như repository.
- **Phạm vi** · [VA-00 đến VA-09, UX-04 và UX-07](acceptance.md). [Hai P2 đã sửa và một P3 theo dõi](issues.md). [Kiểm kê](asset-audit.md) · [Chi phí](performance.md) · [Test theo ID, công cụ và cách tái lập](tests.md).
- **Hồ sơ cũ** · [D120](../09.8A/refinement/README.md), [D123](../09.8B/refinement/README.md), [D126](../09.8C/refinement/README.md) và [D127–128](../../DECISIONS.md#d127). Không thay trạng thái, không gộp receipt giữa các build. Giữ 19 FAIL, 83 DEFERRED_HARDWARE, 102 ID và 25 ưu tiên của D126. Chỉ kiểm thiết bị ở [11](../../../phases/11-qa.md).
- **Điểm dừng** · Không kết luận hiệu năng máy yếu từ renderer phần mềm. Không tự duyệt UX-04, đóng gate cha hoặc mở Phase 10. Không thay điều khiển, HUD, luật nông trại, save hay clock.
