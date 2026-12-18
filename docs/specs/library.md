# Spec: Quản lý thư viện câu lạc bộ đọc sách

Người duyệt: Vũ Đình Kiên · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn có chương trình dòng lệnh quản lý mượn trả, theo dõi sách quá hạn và tìm kiếm sách theo chủ đề hoặc tác giả, để trả lời nhanh bạn đọc mà không phải dò sổ tay từng dòng.

## Các cách đã cân nhắc

- **Cách 1 (đề xuất):** Thêm lệnh `search <từ khóa>` tìm chuỗi con không dấu, không phân biệt hoa thường trên cả tên sách (`name`) và tác giả (`author`), in danh sách theo đúng định dạng lệnh `books` (kèm số bản còn/tổng số bản).
- **Cách 2:** Tách hai lệnh `search-title` và `search-author`. Không chọn vì chị Ngọc muốn gõ một chữ là ra cả chủ đề lẫn tác giả.

## Tiêu chí chấp nhận

1. Xem danh sách sách: `node scripts/try.js books` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ: `node scripts/try.js borrow S03 BD05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách với mã viết thường và cập nhật số bản còn: `node scripts/try.js borrow s03 bd05 + books` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Lỗi thiếu tham số khi mượn: `node scripts/try.js borrow S01` → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Lỗi không có sách: `node scripts/try.js borrow S99 BD01` → in `Không có sách S99` → mã thoát 1.
6. Lỗi không có bạn đọc: `node scripts/try.js borrow S01 BD09` → in `Không có bạn đọc BD09` → mã thoát 1.
7. Lỗi bạn đọc có sách quá hạn (kiểm trước khi kiểm số lượng/hết bản): `node scripts/try.js borrow S05 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Lỗi bạn đọc đang giữ 3 cuốn: `node scripts/try.js borrow S03 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Lỗi sách hết bản và giữ nguyên dữ liệu: `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
10. Trả sách đúng hạn: `node scripts/try.js return PM004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
11. Trả sách trễ hạn: `node scripts/try.js return PM003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
12. Lỗi trả phiếu đã trả: `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
13. Lỗi trả phiếu không tồn tại: `node scripts/try.js return PM999` → in `Không có phiếu PM999` → mã thoát 1.
14. Xem phiếu quá hạn (sắp xếp hạn sớm trước): `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
15. Trả hết phiếu quá hạn rồi kiểm lại: `node scripts/try.js return PM003 + return PM009 + overdue` → in `Không có phiếu quá hạn` → mã thoát 0.
16. Tìm sách theo chủ đề không dấu: `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
17. Tìm sách theo tên tác giả không dấu: `node scripts/try.js search hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
18. Tìm sách không có kết quả: `node scripts/try.js search python` → in `Không tìm thấy sách phù hợp với "python"` → mã thoát 0.
19. Lỗi thiếu từ khóa khi tìm sách: `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa, xóa sách hay bạn đọc (chị Ngọc tự cập nhật tệp JSON khi cần).
- Không phân trang, không sắp xếp nâng cao cho kết quả tìm kiếm vì thư viện chỉ có vài chục cuốn.
- Không xây dựng giao diện web hay lưu trữ cơ sở dữ liệu ngoài thư mục `data/`.
