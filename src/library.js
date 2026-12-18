const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

function normalizeCode(s) {
  return String(s || '').trim().toUpperCase();
}

function stripAccents(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function countActiveLoans(loans, bookCode) {
  return loans.filter(l => l.book === bookCode && l.return_date === null).length;
}

function formatBookLine(book, loans) {
  const remaining = book.copies - countActiveLoans(loans, book.code);
  return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies}`;
}

function cmdBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return { code: 0, lines: books.map(b => formatBookLine(b, loans)) };
}

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, l) => {
    const n = Number(String(l.code).replace(/^PM/i, '')) || 0;
    return n > max ? n : max;
  }, 0);
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function cmdBorrow(rawBookCode, rawReaderCode) {
  const trimmedBook = String(rawBookCode || '').trim();
  const trimmedReader = String(rawReaderCode || '').trim();
  if (!trimmedBook || !trimmedReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const book = books.find(b => b.code === normalizeCode(trimmedBook));
  if (!book) return { code: 1, errors: [`Không có sách ${trimmedBook}`] };
  const reader = readers.find(r => r.code === normalizeCode(trimmedReader));
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${trimmedReader}`] };

  const currentToday = today();
  const readerLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (readerLoans.some(l => l.due_date < currentToday)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (readerLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (book.copies - countActiveLoans(loans, book.code) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const loanCode = nextLoanCode(loans);
  const dueDate = addDays(currentToday, 14);
  loans.push({
    code: loanCode,
    book: book.code,
    reader: reader.code,
    borrow_date: currentToday,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${loanCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function cmdReturn(rawLoanCode) {
  const trimmedCode = String(rawLoanCode || '').trim();
  if (!trimmedCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loans = readData('loans');
  const loan = loans.find(l => l.code === normalizeCode(trimmedCode));
  if (!loan) return { code: 1, errors: [`Không có phiếu ${trimmedCode}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }
  const currentToday = today();
  loan.return_date = currentToday;
  writeData('loans', loans);
  const lateDays = daysBetween(loan.due_date, currentToday);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`] };
}

function cmdOverdue() {
  const currentToday = today();
  const overdue = readData('loans')
    .filter(l => l.return_date === null && l.due_date < currentToday)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (!overdue.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  const lines = overdue.map(
    l => `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${daysBetween(l.due_date, currentToday)} ngày`
  );
  return { code: 0, lines };
}

function cmdSearch(rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const needle = stripAccents(query);
  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter(
    b => stripAccents(b.name).includes(needle) || stripAccents(b.author).includes(needle)
  );
  if (!matches.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với "${query}"`] };
  }
  return { code: 0, lines: matches.map(b => formatBookLine(b, loans)) };
}

module.exports = {
  normalizeCode,
  stripAccents,
  countActiveLoans,
  formatBookLine,
  nextLoanCode,
  cmdBooks,
  cmdBorrow,
  cmdReturn,
  cmdOverdue,
  cmdSearch,
};
