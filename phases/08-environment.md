# Phase 08 · Weather, Time & Audio

**Mục tiêu** — Trời, cây, đàn, cá, âm thanh và đèn cùng phản hồi một môi trường, chơi được khi mất dịch vụ.

**Phụ thuộc** — [07](07-homestead.md), vùng mái và bề mặt 06B, clock và input 06A. [TIME_WEATHER](../docs/TIME_WEATHER.md) giữ thời gian và luật, [UX_ART](../docs/UX_ART.md) giữ audio, [ma trận W01–W13](../docs/INTERACTION_MATRIX.md) giữ phản hồi.

**Hiện trạng** — Lake truyền normal, FarmSession nhận night tùy chọn, angle dùng daylight khi thiếu mẫu. Có FarmAudio, đèn theo phiên và test mưa/đêm từ domain. Chưa có bằng chứng live.

## Phạm vi và yêu cầu theo phiên

1. Mock trước live. Tách EnvironmentClock và adapter chuẩn hóa, cung cấp seed/giờ/mẫu tái lập cho V1–V6. Ghép snapshot cùng tick vào step và angle. Không cấp thời gian farm từ đồng hồ trời.
2. Da Lat Reality mặc định, Local Reality opt-in, Creative không fetch. Kiểm schema, đơn vị, quyền, nguồn, attribution và điều kiện sử dụng trước tích hợp. Hủy yêu cầu cũ, timeout, cache có timestamp và fallback. Không lưu vị trí chính xác.
3. Ánh sáng, sương, gió, mưa và bề mặt ướt chuyển 10–30 s. Vùng che nhà/cửa/kính/chuồng dùng proxy 06B và trạng thái 07. Bật đèn Auto/On/Off. Ngăn mưa xuyên mái. Giữ ảnh hưởng mô phỏng riêng với trình diễn.
4. Audio không gian từ FarmAudio, bước chân, chim, gió, nước, mái nhà và kính, đàn, bếp, cửa, lửa, dụng cụ và câu. Crossfade theo vùng/giờ, mixer master, ambient, SFX và nhạc nếu có. Không nút giả. Kiểm mute, nền và gesture.

## Nghiệm thu

- **Luật và AC** — ENV-01–07 và UX-05 đầy đủ. Chuyển mode không đổi tick đã tính, force sau bite hoặc giờ nghỉ. Manual không bị Auto ghi đè. Không khóa gameplay do giờ thật.
- **Kỹ thuật** — Cùng một resolver cho nguồn mẫu, không fetch trong render. Gắn generation ID, bỏ response muộn. Giữ client local-first, không backend hay secret.
- **Hình và trải nghiệm** — Phân biệt rõ nguồn, tuổi và quyền, nghe khác dưới mái, thấy lối ban đêm và phao khi sương. Đưa mốc tái lập cho 09.0.
- **Hiệu năng** — [Budget](../docs/PERFORMANCE_BUDGET.md) trước/sau mưa tại kính, bến và 16 con. Đếm request, giọng, hạt và pass, kiểm đóng/mở không tăng listener.
- **Kiểm thử** — [QA](../docs/QUALITY_ASSURANCE.md), fake clock/race, denied, offline, timeout, stale và Creative. Lặp chuyển mưa lúc chờ/cắn/kéo, vào mái, reload, nghe thử thật. ENV-07 phải có lượt live thực, thiếu ghi UNVERIFIED.
- **Bàn giao** — Clock, adapter, mock, bằng chứng live đã loại dữ liệu riêng, mixer, ảnh và log. **Ngoài phạm vi** — PWA, mùa nâng cao, nhạc trả phí, art cuối.
- **Hoàn tất** khi ENV-01–07, UX-05 và hồi quy bắt buộc PASS. Không có live hoặc thiếu gate ghi PARTIAL/BLOCKED.

## Prompt Codex

Đọc AGENTS.md, docs/PROGRESS.md và phases/08-environment.md. Chỉ làm lát môi trường được giao, từ mock tới nguồn thật sau khi đủ điều kiện. Kiểm hai clock, hồi quy save/câu, cập nhật hồ sơ và dừng trước 09.
