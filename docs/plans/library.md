# Plan: Quản lý thư viện câu lạc bộ đọc sách

**Spec:** `docs/specs/library.md`

### Task 1: Tiện ích chuẩn hóa và lệnh `books`

- **Files:**
  - Create: `src/library.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData` từ `src/store.js`
  - Produces: `normalizeCode`, `stripAccents`, `countActiveLoans`, `formatBookLine`, `cmdBooks` trong `src/library.js`; định tuyến `books` trong `src/app.js`
- **Các bước:**
  1. Tạo `src/library.js` với `normalizeCode(s)` (trim và viết hoa), `stripAccents(s)` (chuẩn hóa NFD, bỏ dấu tiếng Việt, đổi `đ`/`Đ`, viết thường), `countActiveLoans(loans, bookCode)` và `formatBookLine(book, loans)`.
  2. Viết `cmdBooks()` đọc `books` và `loans` qua `readData`, trả về `{ code: 0, lines }` theo thứ tự trong `books.json`.
  3. Cập nhật `run(params)` trong `src/app.js` để gọi `cmdBooks()` khi lệnh là `books`; giữ nguyên trả `{ code: 1, errors: USAGE }` khi thiếu hoặc sai lệnh.
  4. Dừng để người dùng đọc diff.
- Run: `node scripts/try.js books`
- Expected: In 8 dòng sách, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`.
- Run: `node scripts/try.js unknown`
- Expected: In khối `Cách dùng:` ra stderr, `mã thoát 1`.

### Task 2: Lệnh `borrow` tạo phiếu mượn theo thứ tự kiểm lỗi

- **Files:**
  - Modify: `src/library.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `normalizeCode`, `countActiveLoans` (Task 1), `readData`, `writeData` từ `src/store.js`, `today`, `addDays`, `formatDate` từ `src/dates.js`
  - Produces: `cmdBorrow`, `nextLoanCode` trong `src/library.js`; định tuyến `borrow` trong `src/app.js`
- **Các bước:**
  1. Thêm `nextLoanCode(loans)` tìm số lớn nhất của mã `PMxxx`, cộng 1 và đệm đủ 3 chữ số.
  2. Thêm `cmdBorrow(rawBookCode, rawReaderCode)` kiểm tra đúng 6 bước theo hợp đồng: thiếu tham số → không có sách → không có bạn đọc → bạn đọc có phiếu quá hạn (`due_date < today()`) → bạn đọc đang giữ 3 cuốn → sách hết bản.
  3. Khi hợp lệ, thêm phiếu mới (`borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`), ghi bằng `writeData('loans', loans)`, trả về dòng thông báo thành công.
  4. Nối lệnh `borrow` vào `run(params)` trong `src/app.js`.
  5. Dừng để người dùng đọc diff.
- Run: `node scripts/try.js borrow s03 bd05 + books`
- Expected: In `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`.
- Run: `node scripts/try.js borrow S01`
- Expected: In `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, `mã thoát 1`.
- Run: `node scripts/try.js borrow S99 BD01`
- Expected: In `Không có sách S99`, `mã thoát 1`.
- Run: `node scripts/try.js borrow S01 BD09`
- Expected: In `Không có bạn đọc BD09`, `mã thoát 1`.
- Run: `node scripts/try.js borrow S05 BD04`
- Expected: In `BD04 có sách quá hạn, cần trả trước khi mượn`, `mã thoát 1`.
- Run: `node scripts/try.js borrow S03 BD03`
- Expected: In `BD03 đang mượn 3 cuốn, không mượn thêm được`, `mã thoát 1`.
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: In `Sách S02 đã hết bản`, `mã thoát 1`.

### Task 3: Lệnh `return` trả sách và tính số ngày trễ

- **Files:**
  - Modify: `src/library.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `normalizeCode` (Task 1), `readData`, `writeData` từ `src/store.js`, `today`, `daysBetween`, `formatDate` từ `src/dates.js`
  - Produces: `cmdReturn` trong `src/library.js`; định tuyến `return` trong `src/app.js`
- **Các bước:**
  1. Thêm `cmdReturn(rawLoanCode)` trong `src/library.js` kiểm tra: thiếu mã → không có phiếu → phiếu đã trả (`return_date !== null`).
  2. Khi hợp lệ, cập nhật `return_date = today()`, lưu bằng `writeData('loans', loans)`; nếu `daysBetween(loan.due_date, today()) > 0` thì thêm ` (trễ <n> ngày)`.
  3. Nối lệnh `return` vào `run(params)` trong `src/app.js`.
  4. Dừng để người dùng đọc diff.
- Run: `node scripts/try.js return PM004`
- Expected: In `Đã trả phiếu PM004: S03 của BD03`, `mã thoát 0`.
- Run: `node scripts/try.js return PM003`
- Expected: In `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, `mã thoát 0`.
- Run: `node scripts/try.js return PM001`
- Expected: In `Phiếu PM001 đã trả ngày 02/12/2026`, `mã thoát 1`.
- Run: `node scripts/try.js return PM999`
- Expected: In `Không có phiếu PM999`, `mã thoát 1`.

### Task 4: Lệnh `overdue` liệt kê phiếu quá hạn

- **Files:**
  - Modify: `src/library.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData` từ `src/store.js`, `today`, `daysBetween`, `formatDate` từ `src/dates.js`, `cmdReturn` (Task 3)
  - Produces: `cmdOverdue` trong `src/library.js`; định tuyến `overdue` trong `src/app.js`
- **Các bước:**
  1. Thêm `cmdOverdue()` lọc các phiếu có `return_date === null && loan.due_date < today()`.
  2. Sắp xếp theo `due_date` tăng dần, nếu cùng hạn thì theo `code` tăng dần; nếu rỗng trả `Không có phiếu quá hạn`.
  3. Nối lệnh `overdue` vào `run(params)` trong `src/app.js`.
  4. Dừng để người dùng đọc diff.
- Run: `node scripts/try.js overdue`
- Expected: In `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, `mã thoát 0`.
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
- Expected: In `Không có phiếu quá hạn`, `mã thoát 0`.
- Run: `npm test`
- Expected: `18/18` ca trong `test/contract.test.js` `pass`.

### Task 5: Lệnh `search` tìm sách không dấu và cập nhật `AGENTS.md`

- **Files:**
  - Modify: `src/library.js`
  - Modify: `src/app.js`
  - Modify: `AGENTS.md`
- **Interfaces:**
  - Consumes: `stripAccents`, `formatBookLine` (Task 1), `readData` từ `src/store.js`
  - Produces: `cmdSearch` trong `src/library.js`; cập nhật `USAGE` và định tuyến `search` trong `src/app.js`
- **Các bước:**
  1. Thêm `cmdSearch(rawQuery)` trong `src/library.js`: nếu từ khóa rỗng trả lỗi `Cách dùng: node src/app.js search <từ khóa>` với mã thoát 1; ngược lại chuẩn hóa `stripAccents` để tìm trong `book.name` hoặc `book.author`, in các dòng bằng `formatBookLine` hoặc `Không tìm thấy sách phù hợp với "<từ khóa>"`.
  2. Thêm dòng `search` vào `USAGE` và định tuyến `search` (gộp các tham số sau `search` bằng dấu cách) trong `src/app.js`.
  3. Thêm ví dụ `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
  4. Dừng để người dùng đọc diff.
- Run: `node scripts/try.js search mang`
- Expected: In `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `mã thoát 0`.
- Run: `node scripts/try.js search hung`
- Expected: In `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `mã thoát 0`.
- Run: `node scripts/try.js search python`
- Expected: In `Không tìm thấy sách phù hợp với "python"`, `mã thoát 0`.
- Run: `node scripts/try.js search`
- Expected: In `Cách dùng: node src/app.js search <từ khóa>`, `mã thoát 1`.
- Run: `npm test`
- Expected: `18/18` ca `pass`.
