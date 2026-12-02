import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './BookDetailPage.css';

const API = 'http://localhost:3000/api';

// Handles JSON responses, including responses without a body.
async function readResponse(response, fallback) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || fallback);
  }

  return data;
}

function BookDetailPage() {
  const { bookId } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [coverError, setCoverError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Saved books
  const [isSaved, setIsSaved] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [savedBooksLoading, setSavedBooksLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  // Editing reviews
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editText, setEditText] = useState('');

  // Load book details.
  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');
    setBook(null);
    setCoverError(false);
    setExpanded(false);
    setShowReviewForm(false);
    setEditingReviewId(null);
    setReviewText('');
    setRating(5);

    async function loadBook() {
      try {
        const response = await fetch(
          `${API}/books/${encodeURIComponent(bookId)}`,
          { signal: controller.signal }
        );

        const data = await readResponse(
          response,
          response.status === 404
            ? 'Book not found.'
            : 'Unable to load this book.'
        );

        setBook(data);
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

    loadBook();
    return () => controller.abort();
  }, [bookId]);

  // Check whether this book is already saved.
  useEffect(() => {
    const controller = new AbortController();
    const token = localStorage.getItem('token');

    setIsSaved(false);
    setIsFull(false);
    setSavedBooksLoading(true);

    if (!token) {
      setSavedBooksLoading(false);
      return;
    }

    async function checkSavedBooks() {
      try {
        const response = await fetch(`${API}/saved-books`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        const books = await readResponse(
          response,
          'Unable to check your bookshelf.'
        );

        setIsSaved(
          books.some((savedBook) => String(savedBook.bookId) === bookId)
        );
        setIsFull(books.length >= 4);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error checking saved books:', err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSavedBooksLoading(false);
        }
      }
    }

    checkSavedBooks();
    return () => controller.abort();
  }, [bookId]);

  // Load reviews.
  useEffect(() => {
    const controller = new AbortController();

    setReviews([]);
    setReviewsError('');
    setReviewsLoading(true);

    async function loadReviews() {
      try {
        const response = await fetch(
          `${API}/books/${encodeURIComponent(bookId)}/reviews`,
          { signal: controller.signal }
        );

        const data = await readResponse(
          response,
          'Unable to load reviews.'
        );

        setReviews(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setReviewsError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setReviewsLoading(false);
        }
      }
    }

    loadReviews();
    return () => controller.abort();
  }, [bookId]);

  async function refreshReviews() {
    setReviewsError('');

    try {
      const response = await fetch(
        `${API}/books/${encodeURIComponent(bookId)}/reviews`
      );

      const data = await readResponse(
        response,
        'Your change was saved, but reviews could not be refreshed. Please reload.'
      );

      setReviews(data);
    } catch (err) {
      setReviewsError(err.message);
    }
  }

  async function addBookToSavedList() {
    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please sign in to save books.');
      return;
    }

    if (saving || savedBooksLoading) return;

if (!isSaved && isFull) {
  alert('Your bookshelf is full. Remove a book first.');
  return;
}

const removing = isSaved;

    setSaving(true);

    try {
      const response = await fetch(
        `${API}/saved-books/${encodeURIComponent(bookId)}`,
        {
          method: removing ? 'DELETE' : 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      await readResponse(
  response,
  removing ? 'Unable to remove this book.' : 'Unable to save this book.'
);

setIsSaved(!removing);

if (removing) {
  setIsFull(false);
}
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openReviewForm() {
    if (!localStorage.getItem('token')) {
      alert('Please sign in to write a review.');
      return;
    }

    setShowReviewForm(true);
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please sign in to write a review.');
      return;
    }

    if (!reviewText.trim()) {
      alert('Please write a review.');
      return;
    }

    if (reviewBusy) return;
    setReviewBusy(true);

    try {
      const response = await fetch(`${API}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookId,
          rating,
          text: reviewText.trim(),
        }),
      });

      await readResponse(response, 'Unable to submit your review.');

      setReviewText('');
      setRating(5);
      setShowReviewForm(false);
      await refreshReviews();
    } catch (err) {
      alert(err.message);
    } finally {
      setReviewBusy(false);
    }
  }

  async function handleReviewUpdate(event) {
    event.preventDefault();

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please sign in to edit your review.');
      return;
    }

    if (!editText.trim()) {
      alert('Please write a review.');
      return;
    }

    if (reviewBusy) return;
    setReviewBusy(true);

    try {
      const response = await fetch(
        `${API}/reviews/${encodeURIComponent(editingReviewId)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating: editRating,
            text: editText.trim(),
          }),
        }
      );

      await readResponse(response, 'Unable to update your review.');

      setEditingReviewId(null);
      await refreshReviews();
    } catch (err) {
      alert(err.message);
    } finally {
      setReviewBusy(false);
    }
  }

  async function handleReviewDelete(reviewId) {
    if (reviewBusy) return;

    const token = localStorage.getItem('token');

    if (!token) {
      alert('Please sign in to delete your review.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    setReviewBusy(true);

    try {
      const response = await fetch(
        `${API}/reviews/${encodeURIComponent(reviewId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      await readResponse(response, 'Unable to delete your review.');

      setReviews((current) =>
        current.filter((review) => review.id !== reviewId)
      );

      if (editingReviewId === reviewId) {
        setEditingReviewId(null);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setReviewBusy(false);
    }
  }

  const validRatings = reviews
  .map((review) => Number(review.rating))
  .filter((rating) =>
    Number.isFinite(rating) && rating >= 1 && rating <= 5
  );

const averageRating = validRatings.length
  ? validRatings.reduce((total, rating) => total + rating, 0) /
    validRatings.length
  : 0;
  return (
    
    <div className="book-detail-page">
      <header className="book-detail-header">
        <Link to="/" className="detail-brand">
          <img
            src="/Books.png"
            alt=""
            className="book-detail-logo"
          />
          <span>The Reading Nook</span>
        </Link>

        <nav className="detail-navigation" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/saved-books">My Bookshelf</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>

      <Link to="/" className="back-link">
        ← Back to books
      </Link>

      {loading && (
        <p className="detail-notice" role="status">
          Opening your next chapter…
        </p>
      )}

      {error && (
        <p className="detail-notice" role="alert">
          {error}
        </p>
      )}

      {book && (
        <main>
          <section
            className="book-detail-card"
            aria-labelledby="detail-book-title"
          >
            <div className="book-cover-area">
              {book.coverImg && !coverError ? (
                <img
                  src={book.coverImg}
                  alt={`Cover of ${book.title}`}
                  className="detail-book-cover"
                  onError={() => setCoverError(true)}
                />
              ) : (
                <div className="detail-cover-placeholder">
                  <span aria-hidden="true">❦</span>
                  <p>{book.title}</p>
                  <small>Cover unavailable</small>
                </div>
              )}

              <p className="detail-cover-caption">
                <span aria-hidden="true">❦</span>
                One more chapter.
                <span aria-hidden="true">❦</span>
              </p>
            </div>

            <div className="book-information">
              <p className="detail-eyebrow">BETWEEN THE PAGES</p>
              <h1 id="detail-book-title">{book.title}</h1>

              <p className="book-author">
                by {book.author || 'Unknown author'}
              </p>
              <div className="book-rating-summary">
  {reviewsLoading ? (
    <span>Loading ratings…</span>
  ) : reviewsError ? (
    <span>Ratings unavailable</span>
  ) : validRatings.length === 0 ? (
    <span>No ratings yet</span>
  ) : (
    <>
      <span className="average-stars" aria-hidden="true">
        <span>★★★★★</span>
        <span
          className="average-stars-filled"
          style={{ width: `${(averageRating / 5) * 100}%` }}
        >
          ★★★★★
        </span>
      </span>

      <span>
        <strong>{averageRating.toFixed(1)}</strong> out of 5
      </span>

      <a href="#reader-reviews-heading">
        {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
      </a>
    </>
  )}
</div>

              <section className="book-description">
                <h2>About this book</h2>

                <p
                  id="detail-description"
                  className={expanded ? '' : 'clamped'}
                >
                  {book.description || 'No description available.'}
                </p>

                {book.description && (
                  <button
                    type="button"
                    className="read-more-button"
                    aria-expanded={expanded}
                    aria-controls="detail-description"
                    onClick={() => setExpanded((current) => !current)}
                  >
                    {expanded ? 'Show less' : 'Read more'}
                  </button>
                )}
              </section>

              <div className="book-actions">
                <button
  type="button"
  className={`save-book-button ${isSaved ? 'is-saved' : ''}`}
  onClick={addBookToSavedList}
  disabled={savedBooksLoading || saving}
>
  {savedBooksLoading
    ? 'Checking shelf…'
    : saving
      ? 'Updating…'
      : isSaved
        ? '✓ Saved to bookshelf'
        : isFull
          ? 'Bookshelf is full'
          : '+ Save to bookshelf'}

                </button>

                <button
                  type="button"
                  className="review-book-button"
                  onClick={openReviewForm}
                >
                  Add a review
                </button>

                <Link
                  to={`/books/${encodeURIComponent(bookId)}/forum`}
                  className="forum-link"
                >
                  Discuss this book
                </Link>
              </div>

              {showReviewForm && (
                <form
                  className="review-form"
                  onSubmit={handleReviewSubmit}
                  aria-busy={reviewBusy}
                >
                  <h2>
                    <span aria-hidden="true">❦ </span>
                    Write a Review
                  </h2>

                  <p className="form-subtitle">
                    What stayed with you after the last page?
                  </p>

                  <label htmlFor="new-review-rating">Your rating</label>
                  <select
                    id="new-review-rating"
                    value={rating}
                    disabled={reviewBusy}
                    onChange={(event) =>
                      setRating(Number(event.target.value))
                    }
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>

                  <label htmlFor="new-review-text">Your review</label>
                  <textarea
                    id="new-review-text"
                    placeholder="Share your thoughts about this book..."
                    value={reviewText}
                    disabled={reviewBusy}
                    required
                    onChange={(event) =>
                      setReviewText(event.target.value)
                    }
                  />

                  <div className="review-form-actions">
                    <button
                      type="submit"
                      className="submit-review-button"
                      disabled={reviewBusy}
                    >
                      {reviewBusy ? 'Saving…' : 'Submit review'}
                    </button>

                    <button
                      type="button"
                      className="cancel-review-button"
                      disabled={reviewBusy}
                      onClick={() => setShowReviewForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

          <section
            className="book-reviews"
            aria-labelledby="reader-reviews-heading"
          >
            <div className="reviews-section-heading">
              <div>
                <p className="detail-eyebrow">AROUND THE READING NOOK</p>
                <h2 id="reader-reviews-heading">Thoughts from readers</h2>
              </div>

              {!reviewsLoading && !reviewsError && (
                <span className="review-count">
                  {reviews.length}{' '}
                  {reviews.length === 1 ? 'review' : 'reviews'}
                </span>
              )}
            </div>

            {reviewsLoading && (
              <p className="detail-notice" role="status">
                Loading reader reviews…
              </p>
            )}

            {reviewsError && (
              <p className="detail-notice" role="alert">
                {reviewsError}
              </p>
            )}

            {!reviewsLoading &&
              !reviewsError &&
              reviews.length === 0 && (
                <div className="reviews-empty">
                  <span aria-hidden="true">❦</span>
                  <p>No reviews yet. Start the conversation!</p>

                  <button
                    type="button"
                    className="edit-review-button"
                    onClick={() => {
                      openReviewForm();
                      document
                        .getElementById('detail-book-title')
                        ?.scrollIntoView({ block: 'start' });
                    }}
                  >
                    Write the first review
                  </button>
                </div>
              )}

            {reviews.map((review) => {
              const stars = Math.max(
                0,
                Math.min(5, Math.round(Number(review.rating) || 0))
              );

              const ownReview =
                Boolean(localStorage.getItem('token')) &&
                review.username === localStorage.getItem('username');

              return (
                <article key={review.id} className="review">
                  <div className="reader-review-header">
                    <div className="reader-identity">
                      <span className="reader-avatar" aria-hidden="true">
                        {(review.username || 'R').charAt(0).toUpperCase()}
                      </span>

                      <div>
                        <h3>{review.username || 'Reader'}</h3>
                        {ownReview && (
                          <span className="your-review-label">
                            Your review
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className="review-rating"
                      role="img"
                      aria-label={`${stars} out of 5 stars`}
                    >
                      <span aria-hidden="true">
                        {'★'.repeat(stars)}
                        <span className="review-empty-stars">
                          {'☆'.repeat(5 - stars)}
                        </span>
                      </span>
                    </span>
                  </div>

                  <p className="reader-review-text">{review.text}</p>

                  {ownReview && editingReviewId === review.id ? (
                    <form
                      className="review-form"
                      onSubmit={handleReviewUpdate}
                      aria-busy={reviewBusy}
                    >
                      <h3>Edit your review</h3>

                      <label htmlFor={`edit-rating-${review.id}`}>
                        Your rating
                      </label>
                      <select
                        id={`edit-rating-${review.id}`}
                        value={editRating}
                        disabled={reviewBusy}
                        onChange={(event) =>
                          setEditRating(Number(event.target.value))
                        }
                      >
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                      </select>

                      <label htmlFor={`edit-text-${review.id}`}>
                        Your review
                      </label>
                      <textarea
                        id={`edit-text-${review.id}`}
                        value={editText}
                        disabled={reviewBusy}
                        required
                        onChange={(event) =>
                          setEditText(event.target.value)
                        }
                      />

                      <div className="review-form-actions">
                        <button
                          type="submit"
                          className="submit-review-button"
                          disabled={reviewBusy}
                        >
                          {reviewBusy ? 'Saving…' : 'Save changes'}
                        </button>

                        <button
                          type="button"
                          className="cancel-review-button"
                          disabled={reviewBusy}
                          onClick={() => setEditingReviewId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : ownReview ? (
                    <div className="review-actions">
                      <button
                        type="button"
                        className="edit-review-button"
                        disabled={reviewBusy}
                        onClick={() => {
                          setEditingReviewId(review.id);
                          setEditRating(review.rating);
                          setEditText(review.text);
                        }}
                      >
                        Edit review
                      </button>

                      <button
                        type="button"
                        className="delete-review-button"
                        disabled={reviewBusy}
                        onClick={() => handleReviewDelete(review.id)}
                      >
                        Delete review
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </section>
        </main>
      )}

      <footer className="detail-footer">
        A cozy corner for curious readers.
      </footer>
    </div>
  );
}

export default BookDetailPage;