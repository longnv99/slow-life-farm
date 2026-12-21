# Tra cứu Astra trên Cloud và Local

Dùng Node theo [package.json](../../../package.json) từ gốc repo. Không cần npm install, tài khoản, API key hoặc mạng để tìm. [SKILL.md](SKILL.md) quy định phạm vi sử dụng.

```sh
node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --query "cozy cabin"
node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --query "water shader" --stack threejs --limit 5
node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --query "first person hand animation"
node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --query "game inventory UI" --limit 3
node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --category 3d --resource code --json
node .agents/skills/gpt-6-3-astra-cases/scripts/search.mjs --group performance --query "draw calls"
```

Mọi từ phải khớp, không phân biệt hoa thường. Dấu gạch nối tách từ. Three.js và threejs tương đương. Tiêu đề có trọng số cao nhất, kế đến là tag và công nghệ, rồi nhóm, mô tả và ghi chú. Khi bằng điểm, ưu tiên code, recipe, demo, prompt, notes, cuối cùng ID. Không tính lượt xem. Mặc định tối đa 5 dòng kết quả. Nếu rỗng, có thể thu hẹp câu hỏi về một khía cạnh và ghi rõ phần còn thiếu.

| Bộ lọc kết hợp | Giá trị |
|---|---|
| `--category` | Phân loại gốc gồm 3d, games, visuals, ui, compare, av |
| `--group` | Nhóm Slow Life gồm environment, animation, gameplay, ui, performance |
| `--stack` | Một nhãn như threejs, blender, gpu, python. Dùng từ khóa để tìm WebGL2 hoặc GLSL |
| `--resource` | code, recipe, demo, prompt, notes theo upstream |

`--json` trả mảng với trường `post`, `authorNotes`, `links` và `recipe`. Cờ code có thể chỉ liên kết đến công cụ tác giả dùng. Cờ prompt chỉ báo nguồn có prompt. Không xác nhận link còn sống hay mã được phép tái sử dụng. Bốn ghi chú trong [recipes](recipes/) đọc được offline. Bài gốc và liên kết ngoài cần mạng.

## Kiểm tra và cập nhật thủ công

```sh
node --test .agents/skills/gpt-6-3-astra-cases/tests/astra.test.mjs
node .agents/skills/gpt-6-3-astra-cases/scripts/update.mjs --file /path/to/cases.jsonl --dry-run
node .agents/skills/gpt-6-3-astra-cases/scripts/update.mjs --file /path/to/cases.jsonl
```

Chỉ chạy hai lệnh cập nhật khi được yêu cầu. Có thể thay `--file /path/to/cases.jsonl` bằng `--download` nếu được phép đọc nguồn raw. Cả hai cách dùng commit và SHA-256 đã duyệt trong [selection.json](references/selection.json). Không có hook npm hoặc cập nhật chỉ dẫn. Xem [quy trình đổi phiên bản](SOURCE.md) trước khi đổi ghim. Nếu mạng bị chặn, giữ bản cũ hoặc chuyển tệp gốc từ máy có quyền đọc. Không đổi chính sách Cloud.
