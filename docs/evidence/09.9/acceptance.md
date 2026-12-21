# Nghiệm thu tích lũy Phase 09

[Gate gốc](../../../phases/09-visuals.md) · [Quyết định](../../DECISIONS.md) · [Issue gốc](../../KNOWN_ISSUES.md) · [Kết quả bản C](tests.md) · [Hình và tuyến](visual-matrix.md)

**Đề nghị xét hình, chưa đóng Phase 09.** D128 mở độc lập phiên 09.9 sau PR #14. D85 chỉ cho phép bước được giao. D127 chuyển thời điểm kiểm máy thật sang Phase 11. Cả hai quyết định đều giữ nghĩa vụ hồi quy và không tự mở 10.0, 10.1 hay 10.1A.

## Bảng theo tiêu chí

Mỗi dòng dẫn đến hồ sơ của đúng bước. Cột kiểm thử ghi bằng chứng cục bộ và giới hạn, không gia hạn kết quả cũ sang C. “Có điều kiện” trong cột Dev chỉ phần được phép tiếp tục theo D85. “11” ở cột máy chỉ lịch xem xét, chưa có PASS trên phần cứng cho bản ghép. Release xét theo đúng tiêu chí dòng đó. VA-00 DONE là nghiệm thu hồ sơ baseline, không chứng nhận phát hành game.

| Phase | AC cần giữ | Triển khai | Chủ dự án duyệt hình | Kiểm thử | Bằng chứng | Còn mở | Máy | Dev | Release | Điều kiện tiếp |
|---|---|---|---|---|---|---|---|---|---|---|
| 09.0 | VA-00 · 6 góc, nguồn, chi phí và hướng mẫu | DONE | D88 | PASS baseline | [A](../09.0/README.md) | VA00-01/02 theo dõi ở bước sau | Có mốc cũ | Đạt | Đạt hồ sơ | Giữ fixture và hash |
| 09.0A + ổn định | VA-00A · 3 preset, cùng input và tick, giữ cue | Có | D88 cho triển khai, không có duyệt riêng toàn bản | Có số đo, còn khung dài | [Gốc](../09.0A/README.md) · [D89](../09.0A-stabilization/README.md) | VA00A-01–03 | Iris Xe cũ, 11 | Có điều kiện | PARTIAL | Bù cold, reload và lia |
| 09.1 A/B | VA-01 · địa hình hai chiều, bờ 3–25 m, V1/2/4 | Có | D92, D94 | 1B qua unit, G05 từng trượt | [A](../09.1A/README.md) · [B](../09.1B/README.md) | VA01A-01, VA01B-01/02 | Iris Xe cũ, 11 | Có điều kiện | PARTIAL | Kiểm vòng hồ, mưa và ném xa |
| 09.2 A–D | VA-02 · gốc, gió, hồi phục tiếp xúc và LOD hai chiều | Có | D96–99 | VA02D-01 được D100 xác nhận có giới hạn | [Thông](../09.2A/README.md) · [Cỏ](../09.2B/README.md) · [Hoa](../09.2C/README.md) · [Gió](../09.2D/README.md) · [PA-01](../09.2D-PA01/README.md) | VA02A/B/C, VA02D-02 | Iris Xe cũ, 11 | Có điều kiện | PARTIAL | Cận và xa, p95, focus, chạm |
| 09.3 | VA-03 · lối đi, biên cửa, 12 đồ, V3/5/6 | Có | D101 mẫu, D103 toàn 3 | Hồi quy cũ FAIL | [Kho](../09.3-store/README.md) · [D102](../09.3/README.md) | VA03-01–04 | 11 | Có điều kiện | PARTIAL | Thử đủ 12 đồ, H01–06, reload |
| 09.3A + chỉnh | VA-03A · sáu slot, một/hai tay, khớp đúng và giữ lệnh | Tách theo D103, sửa D104 | D105 | D103 FAIL, D104 dừng theo yêu cầu | [Tay](../09.3A/README.md) · [C08](cue.svg) | VA03A-01–03, PA02-01 | 11 | Có điều kiện | PARTIAL | Bù góc sát, FOV, chuột và chạm |
| 09.4 + ổn định | VA-04 · 3/25 m, dây, gợn, khóa bite, FISH-01–05 | Có, C08 sửa tại C | **Chờ**, D111 | D107 còn FAIL, probe C08 PASS | [Nước](../09.4/README.md) · [D107](../09.4/stabilization/README.md) · [B/C](issues.md) | VA04-01/02 | 11 | PARTIAL | PARTIAL | Duyệt V4, FISH, Assist và pending |
| 09.5 + 5A | VA-05 · 32 tổ hợp, dâu và cà chua, van, commit trước thưởng | Có | D111 | 5A có 11 FAIL trên 22 ca mới | [Trồng](../09.5/README.md) · [Giỏ](../09.5A/README.md) | VA05-01/02 | 11 | Có điều kiện | PARTIAL | Kiểm hàng liên tục, van và lỗi ghi |
| 09.6 + 6A | VA-06 · 5 loài, 16 con, thu đúng mốc, V3 | Có | D113 | Kiểm pose và tiếp xúc, còn SAVE | [Đàn](../09.6/README.md) · [Sửa](../09.6A/README.md) · [Đối chứng](../09.6A/INVESTIGATION.md) | VA06-01–03 | 11 | Có điều kiện | PARTIAL | Bù vòng chuồng, vắt, xén và save |
| 09.7 + 7A | VA-07 · bốn buổi, chân bóng, biển và override | Có | D115 | Có ảnh, còn ENV-06 và hồi quy | [Sáng](../09.7/README.md) · [Trời](../09.7A/README.md) | VA07-01–03 | 11 | Có điều kiện | PARTIAL | Xem liên tục, đọc biển và đèn |
| 09.8 + ổn định | VA-08 · kính và nhà khô, W06/07, màu, pool | Có | D117 | D116 giữ lỗi | [Hạt](../09.8/README.md) · [D116](../09.8/stabilization/TESTS.md) | VA08-01–03 | 11 | Có điều kiện | PARTIAL | Mưa kéo dài, mix âm và bộ nhớ |
| 09.8A + chỉnh | VA-08A · góc chính, ngủ, tầm hồ và H01–16 | Có, giữ D120 | D121 | D119/120 còn FAIL | [Gốc](../09.8A/README.md) · [Chỉnh](../09.8A/refinement/README.md) | VA08A-01–03 | 11 | Có điều kiện | PARTIAL | Hình ở mép, thao tác và chi phí cabin |
| 09.8B + chỉnh | VA-08B · nhìn hai chiều, kính, mưa, dốc | Có | D124 | D123 có 11 FAIL, VA08B-04 đã sửa | [Gốc](../09.8B/README.md) · [Chỉnh](../09.8B/refinement/README.md) | VA08B-01–03 | 11 | Có điều kiện | PARTIAL | Bù P2, góc thấp và bước liên tục |
| 09.8C + chỉnh và startup | VA-08C · H17 một lần, Skip, OFF, giảm chuyển động, H05/06, P07, phục hồi | Có | D127 | D126 có 506 unit PASS, browser 6 PASS / 19 FAIL / 83 hoãn | [Gốc](../09.8C/README.md) · [D126](../09.8C/refinement/tests.md) | VA08C-01–03, D125/126 | [102 ID](../09.8C/refinement/hardware.json), 25 urgent, 11 | Có điều kiện | PARTIAL | Kiểm quyền ghi, cold và nhịp mở |
| 09.9 | VA-09 · V1–6, giường ↔ bến, H17/H06/P07, save, pending, clock, UX và hồi quy | Review và hai sửa P2 | **Chờ** D128 | 558 unit PASS, [124 ID](browser-ids.md) · 2 PASS, 23 FAIL, 83 DEFERRED_HARDWARE, 16 UNVERIFIED | [Tổng duyệt](review.html) · [Ma trận](visual-matrix.md) | [V99](issues.md), lỗi trước | [11 riêng C](hardware.json), 122 ID, 33 ưu tiên | PARTIAL | Chưa đạt | Duyệt và đóng từng gate bắt buộc |
| 09 tổng hợp | UX-04 · trải nghiệm hình có người dùng duyệt | Có hồ sơ | Chờ 09.4, 09.9 và tổng thể | Review kỹ thuật | [6 góc](review.html#views) · [Tuyến](review.html#films) | Đọc đích xa, tay, chuyển cảnh | 11 | PARTIAL | Chưa đạt | Chủ dự án xét cùng build |
| 09 tổng hợp | UX-07 · nguồn, quyền, ghi công, fallback | Đã kiểm kê | Quyền độc lập với duyệt hình | Hash và metadata có, quyền cuối UNVERIFIED | [Kiểm quyền](asset-audit.md) | Notice, API, concept chỉ tham khảo | Kiểm fallback ở 11 | PARTIAL | Chưa đạt | Hoàn tất điều kiện phân phối |

## Phạm vi quyết định

- Có thể duyệt phần hình đã có bằng chứng. Nên xem A ↔ C ở sáu góc, B ↔ C ở V6 và các clip H17, câu, mưa, phục hồi trên C trước. Quyết định đó không thay thế D, UX-07 hay hàng đợi phần cứng.
- Không có căn cứ chuyển toàn 09 sang DONE. Giữ các nghĩa vụ 06A–08, E08-01/02, QA108-01 và các [vấn đề gốc](../../KNOWN_ISSUES.md) theo build. Không cộng, xóa hay đổi nhãn kết quả khi ID lặp.
- Chỉ xét bước sau khi đủ dependency hoặc có ủy quyền độc lập mới của chủ dự án theo D85. Theo lộ trình, 10.0 đi trước 10.1. Ước lượng 10.1 một phiên 2–4 giờ, không gồm Mouse Look, menu hoặc phần kiểm thiết bị của 11.
