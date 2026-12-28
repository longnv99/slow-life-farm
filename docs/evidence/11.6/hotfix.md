# 11.6 · Final Hotfix · PR #32

Base 8ed1939 trên `codex/phase-11-6-i18n`, phiên `mali116`. Phạm vi review chỉ gồm ba lỗi i18n.

- Auto giữ nguyên khi tải bảng tiếng Đức thất bại. Test giả lập trình duyệt kiểm English tạm thời, không ghi đè lựa chọn và tự đổi sang tiếng Pháp khi nhận `languagechange`. Cảnh báo tải được xóa khi phục hồi, tách biệt với lỗi lưu tùy chọn.
- Kiểm hai lời nhắc dừng uống trà và cà phê trên 11 locale. Trước sửa tái hiện “Dừng · Hot tea”. Sau sửa tiếng Anh hiển thị “Stop · Hot tea” và “Stop · Coffee”. Thêm mục “Dừng” vào 10 bảng đích, mỗi bảng hiện có 915 mục. Kiểm cmap với nội dung các bảng không thấy ký tự thiếu.
- Kiểm số trứng trong ổ cho gà và vịt, gồm “1 egg”, “2 eggs”, “1 duck egg”, “2 duck eggs”, số 0 và các ngôn ngữ không biến đổi danh từ. Số trứng gà trong tóm tắt túi dùng đúng đơn vị đếm thay vì “fruit”.

[Regression tests](../../../tests/unit/i18n.test.ts) · dDzEBG · exit 0, 1 file, 10/10 PASS, 3,76 giây cả lệnh.

```sh
npm run test:targeted -- --session mali116 --workers 1 --suite tests/unit/i18n.test.ts --reason 'PR 32 hotfix only: Auto fallback, drink HUD and egg counts'
```

Chỉ kiểm unit i18n và ký tự. Không chạy lại trình duyệt, full QA hay D108. Giữ nguyên [D151 và hàng đợi phần cứng](refinement/README.md). Kết quả QE4tsL thuộc bản trước hotfix. Ba lỗi walk, các mục D149 và phần chưa xác minh vẫn mở. Nghiệm thu phát triển và phát hành vẫn PARTIAL.
