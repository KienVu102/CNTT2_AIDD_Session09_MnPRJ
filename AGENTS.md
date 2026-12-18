# Quy ước làm việc: Thư viện câu lạc bộ đọc sách

## Lệnh
- `npm test`: chạy bộ test hợp đồng trong `test/contract.test.js`.
- `node scripts/try.js books`: chạy thử lệnh trên bản sao dữ liệu với hôm nay là 18/12/2026.
- `node scripts/try.js borrow S03 BD05 + books`: chạy nhiều lệnh nối tiếp bằng dấu `+` trên cùng bản sao.
- `node scripts/try.js search mang`: tìm sách theo chủ đề hoặc tác giả không dấu.

## Cấu trúc thư mục
- `src/app.js`: điểm vào chương trình (`run`, `USAGE`) và xử lý các lệnh.
- `src/store.js`: `readData`, `writeData` đọc ghi JSON qua `APP_DATA` hoặc `data/`.
- `src/dates.js`: `today`, `addDays`, `daysBetween`, `formatDate` xử lý ngày `YYYY-MM-DD`.
- `data/`: dữ liệu thật `data/books.json`, `data/readers.json`, `data/loans.json`.
- `docs/contract.md`: hợp đồng 4 lệnh cố định (`books`, `borrow`, `return`, `overdue`).
- `scripts/try.js`: script chạy thử trên bản sao dữ liệu.
- `test/contract.test.js`: bộ test hợp đồng (18 ca).

## Quy ước code
- Dùng Node.js thuần (CommonJS), không cài thêm gói npm ngoài.
- Đọc, ghi dữ liệu chỉ qua `readData` và `writeData` trong `src/store.js`; lấy ngày hôm nay qua `today()` trong `src/dates.js`.
- Mã sách, mã bạn đọc, mã phiếu nhập vào bỏ khoảng trắng hai đầu và không phân biệt hoa thường; khi in kết quả dùng mã viết hoa chuẩn trong dữ liệu.
- Thành công in qua `console.log` (mã thoát 0); lỗi người dùng in đúng 1 câu qua `console.error` (mã thoát 1, giữ nguyên dữ liệu); câu in ra khớp từng chữ với `docs/contract.md`.

## Không được làm
- Không sửa tay các tệp trong `data/`.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`.
- Không cài thêm gói npm (`npm install`).
- Không tự chạy `git add` hoặc `git commit`.
