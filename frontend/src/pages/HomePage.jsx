import './HomePage.css';
import SearchBar from '../SearchBar';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

function HomePage() {
  const username = localStorage.getItem('username');
  const [savedBooks, setSavedBooks] = useState([]);
  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem('token'))
  );
  const [error, setError] = useState('');

  function handleSignOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.reload();
  }

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setSavedBooks([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadSavedBooks() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          'http://localhost:3000/api/saved-books',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? 'Your session has expired. Please sign out and sign in again.'
              : 'We couldn’t load your bookshelf. Please try refreshing.'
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

    loadSavedBooks();

    return () => controller.abort();
  }, []);

  return (
    <div className="homepage page">
      <header className="nook-header">
        <Link to="/" className="nook-brand" aria-label="The Reading Nook home">
          <img src="/Books.png" alt="" />
          <span>The Reading Nook</span>
        </Link>

        <nav className="nook-nav" aria-label="Main navigation">
          <Link to="/" className="nook-nav-active" aria-current="page">
            Home
          </Link>
          <Link to="/saved-books">My Bookshelf</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>

      <div className="nook-auth">
        {username ? (
          <>
            <span>
              Welcome back, <strong>{username}</strong>
            </span>
            <button type="button" onClick={handleSignOut}>
              Sign out
            </button>
          </>
        ) : (
          <Link to="/SignInPage">Sign in →</Link>
        )}
      </div>

      <main>
        <section className="nook-hero" aria-labelledby="nook-heading">
          <div className="nook-hero-copy">
            <p className="nook-eyebrow">
              A LITTLE SHELF. ENDLESS STORIES.
            </p>

            <h1 id="nook-heading">
              Your next chapter
              <br />
              starts here.
            </h1>

            <p className="nook-intro">
              Discover books, save your favorites, and share your thoughts.
            </p>
          </div>

          <div className="nook-hero-art" aria-hidden="true">
            <span className="nook-sparkle">✦</span>
            <img src="/Books.png" alt="" />
            <p>Stay for one more chapter.</p>
          </div>

          <div className="search-area">
            <SearchBar />
          </div>
        </section>

        <section className="saved-books" aria-labelledby="bookshelf-heading">
          <div className="nook-section-heading">
            <div className="nook-shelf-title">
              <h2 id="bookshelf-heading">Your bookshelf</h2>

              {!loading && !error && (
                <span className="nook-book-count">
                  {savedBooks.length} saved{' '}
                  {savedBooks.length === 1 ? 'book' : 'books'}
                </span>
              )}
            </div>

            <Link to="/saved-books" className="nook-view-all">
              View all →
            </Link>
          </div>

          {loading ? (
            <p className="nook-notice" role="status">
              Gathering your books…
            </p>
          ) : error ? (
            <p className="nook-notice nook-error" role="alert">
              {error}
            </p>
          ) : (
            <>
              {savedBooks.length === 0 && (
                <p className="nook-empty-message">
                  {username
                    ? 'Your shelf is waiting for its first story. Search above to find a book you love.'
                    : 'Sign in to start a bookshelf of your own.'}
                </p>
              )}

              <div className="book-row">
                {Array.from({ length: 4 }, (_, index) => {
                  const book = savedBooks[index];

                  return (
                    <article
                      className={`nook-book-card nook-card-${index + 1}`}
                      key={book ? book.bookId : `empty-${index}`}
                    >
                      {book ? (
                        <Link
                          to={`/books/${encodeURIComponent(book.bookId)}`}
                          className="nook-book-link"
                        >
                          <div className="nook-cover">
                            <span className="nook-cover-fallback">
                              {book.title}
                            </span>

                            {book.coverImg && (
                              <img
                                src={book.coverImg}
                                alt=""
                                className="homepage-book-cover"
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.style.display = 'none';
                                }}
                              />
                            )}
                          </div>

                          <h3>{book.title}</h3>
                          <p className="nook-author">
                            {book.author || 'Unknown author'}
                          </p>
                          <span className="nook-book-action">
                            View book →
                          </span>
                        </Link>
                      ) : (
                        <Link
                          to={username ? '/saved-books' : '/SignInPage'}
                          className="nook-book-link"
                        >
                          <div className="nook-placeholder-cover">
                            <span className="nook-placeholder-label">
                              YOUR NEXT
                            </span>
                            <span className="nook-placeholder-title">
                              Great Read
                            </span>
                            <span className="nook-add-symbol" aria-hidden="true">
                              +
                            </span>
                            <span className="nook-placeholder-flourish">
                              ❦
                            </span>
                          </div>

                          <h3>A little room for more</h3>
                          <p className="nook-author">
                            A new favorite belongs here.
                          </p>
                          <span className="nook-book-action">
                            {username ? 'Find a book →' : 'Sign in to save →'}
                          </span>
                        </Link>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="nook-footer">
        <span aria-hidden="true">❦</span>
        <p>A cozy corner for curious readers.</p>
        <Link to="/about">Our story →</Link>
      </footer>
    </div>
  );
}

export default HomePage;