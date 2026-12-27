# Cloud11 · Checkpoint và nghiệm thu

[D148](../../DECISIONS.md#d148) · 688d6c3 · Phase 11 và 12A · Development/Release PARTIAL. Resume theo commit cuối, cùng base, session cloud11 và workers 1. Xem test:report, khóa và hash trước khi resume runner.

- 11.0A · Fixture ripeFarm dùng chung depth và replay 600 tick × 4, 60 ô chín, 16 con, mưa, đi bến, giữ cần, hủy và so snapshot. Unit qua 251 ms lượt đầu nhưng runner loại do fingerprint đổi khi tạo cache Vite. Kiểm lại T1/P0 sau khi cache ổn định qua 2,05 s toàn CLI. Typecheck qua. Giữ riêng ba FAIL walk 12 s và J03 tại [D147](../10.5/final/README.md). Không suy PASS browser từ replay.
