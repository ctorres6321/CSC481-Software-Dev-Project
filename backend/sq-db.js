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

//store user accounts
function setupAccounts()
{
  db.exec(`
    CREATE TABLE IF NOT EXISTS  accounts (
    id TEXT PRIMARY KEY, 
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
    );
    `);
}

//Review table

// Create reviews table
function setupReviews()
{
    db.exec(`
        CREATE TABLE IF NOT EXISTS reviews (
            id TEXT PRIMARY KEY,
            account_id TEXT NOT NULL,
            bookId TEXT NOT NULL,
            rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
            text TEXT NOT NULL,
            edited_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (account_id) REFERENCES accounts(id)
        );
    `);
}

//saves a new review in the database
//save a new review in the database
function addReview(id, accountId, bookId, rating, text)
{
    const stmt = db.prepare(`
        INSERT INTO reviews (id, account_id, bookId, rating, text)
        VALUES (?, ?, ?, ?, ?)
    `);

    return stmt.run(id, accountId, bookId, rating, text);
}

//gets all reviews for a specific book
function getReviews(bookId)
{
    const stmt = db.prepare(`
        SELECT reviews.id, reviews.bookId, reviews.rating,
               reviews.text, reviews.edited_at, accounts.username
        FROM reviews
        JOIN accounts ON reviews.account_id = accounts.id
        WHERE reviews.bookId = ?
        ORDER BY reviews.edited_at DESC
    `);

    return stmt.all(bookId);
}

//updates a review only if its from that user
function updateReviews(reviewId, accountId, rating, text)
{
  const stmt = db.prepare(`
    UPDATE reviews
    SET rating = ?, text = ?, edited_at = CURRENT_TIMESTAMP
    WHERE id = ? AND account_id = ?
    `);
    return stmt.run(rating, text, reviewId, accountId);
}

//deletes a review only if it belongs to the user
function deleteReview(reviewId, accountId)
{
  const stmt = db.prepare(`
    DELETE FROM reviews
    WHERE id = ? AND account_id = ?
    `);
    return stmt.run(reviewId, accountId);
}
//saves a new account in the database
function createAccount(id, username, email, passwordHash)
{
  const stmt = db.prepare(`
    INSERT INTO accounts (id, username, email, password_hash, role)
    VALUES (?, ?, ?, ?, 'user')
    `);

    return stmt.run(id, username, email, passwordHash);
}

//get one book and its informarion from the database
function getBookById(bookId) {
  const stmt = db.prepare(
    'SELECT * FROM books WHERE bookId = ? LIMIT 1');
  return stmt.get(bookId);
}

function getAccountByUsername(username){
  return db.prepare(
    'SELECT * FROM accounts WHERE username = ?').get(username);
}

// Saved books: one row per (account, book) pair
function setupSavedBooks() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS saved_books (
      account_id TEXT NOT NULL,
      book_id TEXT NOT NULL,
      saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (account_id, book_id),
      FOREIGN KEY (account_id) REFERENCES accounts(id)
    );
  `);
}

function saveBook(accountId, bookId) {
  return db.prepare('INSERT OR IGNORE INTO saved_books (account_id, book_id) VALUES (?, ?)')
    .run(accountId, String(bookId));
}

function unsaveBook(accountId, bookId) {
  return db.prepare('DELETE FROM saved_books WHERE account_id = ? AND book_id = ?')
    .run(accountId, String(bookId));
}

function getSavedBooks(accountId) {
  return db.prepare(`
    SELECT books.* FROM saved_books
    JOIN books ON books.bookId = saved_books.book_id
    WHERE saved_books.account_id = ?
    ORDER BY saved_books.saved_at DESC
  `).all(accountId);
}

module.exports = {
  db, setupFTS, searchBooks, setupAccounts, setupReviews, addReview, getReviews, updateReviews, deleteReview, createAccount, getBookById,
  getAccountByUsername, setupSavedBooks, saveBook, unsaveBook, getSavedBooks
};
