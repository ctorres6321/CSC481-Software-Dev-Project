import './SavedBooksPage.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const API = 'http://localhost:3000/api';

function SavedBooksPage() {
  const [savedBooks, setSavedBooks] = useState([]);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [searchError, setSearchError] = useState('');
  const [busy, setBusy] = useState(false);

  const searchRef = useRef(null);
  const signedIn = Boolean(localStorage.getItem('token'));

  async function getError(response, fallback) {
    const data = await response.json().catch(() => ({}));
    return data.error || fallback;
  }

  // Load the signed-in user's bookshelf.
  useEffect(() => {
    const token = localStorage.getItem('token');
    const controller = new AbortController();

    if (!token) {
      setLoading(false);
      return;
    }

    async function loadBooks() {
      try {
        const response = await fetch(`${API}/saved-books`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            await getError(response, 'Unable to load your saved books.')
          );
        }

        const data = await response.json();
        setSavedBooks(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, []);

  // Search after the user stops typing.
  useEffect(() => {
    const term = query.trim();
    const controller = new AbortController();

    setSearchResults([]);
    setSearchError('');

    if (!term) {
      setSearching(false);
      return;
    }

    setSearching(true);

    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(
          `${API}/search?q=${encodeURIComponent(term)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to search. Please try again.');
        }

        const data = await response.json();
        setSearchResults(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSearchError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  async function addBook(book) {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please sign in to save books.');
      return;
    }

    if (busy || loading) return;

    if (savedBooks.some((saved) => saved.bookId === book.bookId)) {
      return;
    }

    if (savedBooks.length >= 4) {
      setError('Your shelf is full. Remove a book to make room.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const response = await fetch(
        `${API}/saved-books/${encodeURIComponent(book.bookId)}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error(
          await getError(response, 'Unable to add this book.')
        );
      }

      // Update immediately after a successful save.
      setSavedBooks((current) => [...current, book]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeBook(bookId) {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please sign in to remove books.');
      return;
    }

    if (busy || loading) return;

    setBusy(true);
    setError('');

    try {
      const response = await fetch(
        `${API}/saved-books/${encodeURIComponent(bookId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error(
          await getError(response, 'Unable to remove this book.')
        );
      }

      setSavedBooks((current) =>
        current.filter((book) => book.bookId !== bookId)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function focusSearchBar() {
    searchRef.current?.focus();
    searchRef.current?.scrollIntoView({
      block: 'center',
    });
  }

  return (
    <div className="saved-page">
      <header className="saved-page-header">
        <Link to="/" className="saved-page-site-name">
          <img
            src="/Books.png"
            alt=""
            className="saved-page-logo"
          />
          <span>The Reading Nook</span>
        </Link>

        <nav
          className="saved-page-navigation"
          aria-label="Main navigation"
        >
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link
            to="/saved-books"
            className="active-link"
            aria-current="page"
          >
            Saved Books
          </Link>
        </nav>
      </header>

      <main className="saved-page-main">
        <div className="saved-page-intro">
          <p className="saved-eyebrow">A SPACE FOR YOUR STORIES</p>
          <h1 className="saved-page-title">Your Bookshelf</h1>
          <p className="saved-page-subtitle">
            Your personal little library.
          </p>

          <div className="saved-count-row">
            <span aria-hidden="true">❦</span>
            <span className="saved-count">
              {loading
                ? 'Loading your shelf…'
                : `${savedBooks.length} of 4 spaces filled`}
            </span>
            <span aria-hidden="true">❦</span>
          </div>
        </div>

        <section
          className="saved-library-panel"
          aria-label="Search and saved bookshelf"
        >
          <div className="saved-books-search">
            <label htmlFor="saved-book-search">
              Find a place for your next favorite
            </label>

            <input
              id="saved-book-search"
              ref={searchRef}
              type="search"
              placeholder="Search books by title or author..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          {!signedIn && (
            <p className="saved-message">
              <Link to="/SignInPage">Sign in</Link> to start saving
              books to your shelf.
            </p>
          )}

          {error && (
            <p className="saved-message saved-error" role="alert">
              {error}
            </p>
          )}

          {searching && (
            <p className="saved-message" role="status">
              Searching the stacks…
            </p>
          )}

          {searchError && (
            <p className="saved-message saved-error" role="alert">
              {searchError}
            </p>
          )}

          {query.trim() &&
            !searching &&
            !searchError &&
            searchResults.length === 0 && (
              <p className="saved-message" role="status">
                No books found. Try another title or author.
              </p>
            )}

          {searchResults.length > 0 && (
            <div className="search-results-grid">
              {searchResults.slice(0, 4).map((book) => {
                const isSaved = savedBooks.some(
                  (saved) => saved.bookId === book.bookId
                );
                const isFull = savedBooks.length >= 4;

                return (
                  <article
                    className="search-result-card"
                    key={book.bookId}
                  >
                    <div className="search-result-info">
                      <h2>
                        <Link
                          to={`/books/${encodeURIComponent(book.bookId)}`}
                        >
                          {book.title}
                        </Link>
                      </h2>
                      <p>{book.author || 'Unknown author'}</p>
                    </div>

                    <button
                      type="button"
                      className={
                        isSaved ? 'remove-button' : 'add-button'
                      }
                      disabled={
                        busy || loading || (!isSaved && isFull)
                      }
                      onClick={() =>
                        isSaved
                          ? removeBook(book.bookId)
                          : addBook(book)
                      }
                    >
                      {isSaved
                        ? 'Remove'
                        : isFull
                          ? 'Shelf full'
                          : 'Add'}
                    </button>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && (
            <div
              className="saved-books-display"
              aria-busy={busy}
            >
              <div className="saved-book-sections">
                {Array.from({ length: 4 }, (_, index) => {
                  const book = savedBooks[index];

                  return (
                    <article
                      className={`saved-slot saved-slot-${index + 1}`}
                      key={book ? book.bookId : `empty-${index}`}
                    >
                      {book ? (
                        <>
                          <Link
                            to={`/books/${encodeURIComponent(book.bookId)}`}
                            className="saved-cover-link"
                            aria-label={`View details for ${book.title}`}
                          >
                            <div className="saved-book-section">
                              <span className="saved-cover-fallback">
                                {book.title}
                              </span>

                              {book.coverImg && (
                                <img
                                  src={book.coverImg}
                                  alt=""
                                  className="saved-book-cover"
                                  onError={(event) => {
                                    event.currentTarget.style.display =
                                      'none';
                                  }}
                                />
                              )}
                            </div>
                          </Link>

                          <Link
                            to={`/books/${encodeURIComponent(book.bookId)}`}
                            className="saved-nameplate"
                            title={book.title}
                          >
                            {book.title}
                          </Link>

                          <button
                            type="button"
                            className="saved-remove"
                            disabled={busy}
                            onClick={() => removeBook(book.bookId)}
                            aria-label={`Remove ${book.title} from your shelf`}
                          >
                            Remove
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="saved-book-section saved-empty-book"
                            onClick={focusSearchBar}
                            aria-label={`Search for a book for space ${index + 1}`}
                          >
                            <span className="saved-empty-flourish">
                              ❦
                            </span>
                            <span className="empty-book-icon">+</span>
                            <span className="saved-empty-flourish">
                              ❦
                            </span>
                          </button>

                          <button
                            type="button"
                            className="saved-nameplate"
                            onClick={focusSearchBar}
                          >
                            Add a book
                          </button>
                        </>
                      )}
                    </article>
                  );
                })}
              </div>

              <img
                src="/shelf.png"
                alt=""
                className="bookshelf-image"
              />
            </div>
          )}

          <p className="saved-panel-footer">
            <span aria-hidden="true">❦</span>
            Make a little room for your next favorite.
            <span aria-hidden="true">❦</span>
          </p>
        </section>
      </main>
    </div>
  );
}

export default SavedBooksPage;