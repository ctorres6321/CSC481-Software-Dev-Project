const path = require('path');
const Database = require('better-sqlite3');
const db = new Database(path.join(__dirname, 'library.db'));


// One-time setup: create the FTS5 index over the books table
// Safe to call every server start
function setupFTS() {
  db.exec(`
    CREATE VIRTUAL TABLE IF NOT EXISTS books_fts USING fts5(
      title, author, content='books', content_rowid='rowid'
    );
  `);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM books_fts').get();
  if (count === 0) {
    db.exec(`INSERT INTO books_fts(books_fts) VALUES('rebuild');`);
  }
}

// Our search which takes in a query
// We use the bm25 for a best match and weight
// title higher than author, so that a search for "Harry" will return "Harry Potter" before "Potter, Harry"
function searchBooks(query) {
  const stmt = db.prepare(`
    SELECT books.* FROM books_fts
    JOIN books ON books.rowid = books_fts.rowid
    WHERE books_fts MATCH ?
    ORDER BY bm25(books_fts, 10.0, 1.0) 
    LIMIT 20
  `);
  // appending * turns this into a prefix search, so "harr" matches "Harry"
  return stmt.all(query.trim() + '*');
}

module.exports = { db, setupFTS, searchBooks };