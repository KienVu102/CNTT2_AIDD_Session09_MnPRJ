const { readData } = require('./store');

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

module.exports = {
  normalizeCode,
  stripAccents,
  countActiveLoans,
  formatBookLine,
  cmdBooks,
};
