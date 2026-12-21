# Nguồn và phạm vi sử dụng

[Awesome GPT-6.3 Astra](https://github.com/flowith-ai/awesome-gpt-6.3-astra) do Flowith duy trì. Phiên bản đã kiểm tra là [1dd424d66cb6e52defe51ad000e5717389ca0492](https://github.com/flowith-ai/awesome-gpt-6.3-astra/tree/1dd424d66cb6e52defe51ad000e5717389ca0492).

- [LICENSE](https://github.com/flowith-ai/awesome-gpt-6.3-astra/blob/1dd424d66cb6e52defe51ad000e5717389ca0492/LICENSE) và [README](https://github.com/flowith-ai/awesome-gpt-6.3-astra/blob/1dd424d66cb6e52defe51ad000e5717389ca0492/README.md) xác nhận CC0 1.0 Universal áp dụng cho văn bản danh sách và script. Tác phẩm, bài viết, ảnh và video vẫn thuộc tác giả. Xác minh riêng giấy phép mã và tài sản ở từng link.
- Đối chiếu [skill gốc](https://github.com/flowith-ai/awesome-gpt-6.3-astra/tree/1dd424d66cb6e52defe51ad000e5717389ca0492/skills/gpt-6-3-astra-cases) và [JSONL gốc](https://cdn.jsdelivr.net/gh/flowith-ai/awesome-gpt-6.3-astra@1dd424d66cb6e52defe51ad000e5717389ca0492/data/cases.jsonl) qua jsDelivr. Header `x-jsd-version` khớp SHA trên, loại `commit`. SHA-256 của 3.811.735 byte gốc là `3b7373c2f12bfe245488fa240c1f5642d4eae5bbf8d23d493b91dbfd3e28e923`.
- Từ 2.896 mục, [danh sách duyệt](references/selection.json) giữ 52 ID theo chủ đề, category, stack, tiêu đề, mô tả, công cụ, ghi chú và tài nguyên có sẵn. Có 29 môi trường, 6 hoạt ảnh, 9 gameplay, 3 UI và 5 hiệu năng. Nhãn do dự án gắn mô tả khía cạnh có thể tham khảo. Không suy ra kỹ thuật tối ưu từ hình ảnh.
- [Bản rút gọn](references/slow-life-cases.jsonl) giữ tiêu đề và mô tả tiếng Anh do danh sách biên soạn (`wording=ours`), tên và tài khoản tác giả, URL bài gốc, phân loại, công cụ, tài nguyên, liên kết và tóm tắt nhận xét tác giả. Bỏ nhãn Blender khi nguồn phủ nhận sử dụng. Không lưu prompt, trích dẫn gốc, engagement, quảng cáo, tài sản hay mã của bên thứ ba.
- Viết lại chỉ dẫn và công cụ tìm kiếm bằng Node, thay tải mỗi phiên và xếp theo lượt xem bằng lọc offline. Bốn ghi chú tiếng Việt ghi nguồn từng tác giả, tách ý tưởng cho Slow Life khỏi mô tả upstream. Trường `recipe` dẫn đến bản gốc theo SHA.

## Khi chủ dự án yêu cầu đổi phiên bản

1. Chốt SHA commit đầy đủ. Xem lại LICENSE, README, cấu trúc JSONL và quyền dùng từng trường. Lấy `data/cases.jsonl` đúng SHA ngoài repo, giữ nguyên byte. Đối chiếu nguồn và tính `sha256sum /path/to/cases.jsonl` hoặc `Get-FileHash` trên Windows.
2. Duyệt ID, ghi chú, liên kết, nhãn và nhóm. Ưu tiên mã có ích, recipe, demo, prompt, rồi ví dụ thị giác. Loại nội dung quảng cáo và chỉ dẫn ngoài. Sửa `commit`, `sha256` và `groups` trong selection.json bằng tay. Ghi chú recipe mới cần được biên soạn và kiểm riêng.
3. Chạy [dry-run và nhập](README.md). Công cụ xác thực từng dòng, gộp dòng trùng hệt, từ chối ID xung đột, thiếu mục đã duyệt hoặc trùng bài. Chỉ thay JSONL qua đổi tên tệp tạm cùng thư mục khi thành công.
4. Kiểm diff, nguồn, SHA, số lượng và sáu truy vấn mẫu. Cập nhật tài liệu và kiểm thử tương ứng trong cùng PR. Nếu lỗi, giữ nguyên JSONL cũ và hoàn lại riêng thay đổi ghim đang thử. Không đưa tệp nguồn đầy đủ vào Git.
