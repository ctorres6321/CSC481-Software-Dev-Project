import { useState, useEffect } from 'react';
import './BookDetailPage.css';
import { useParams, Link } from 'react-router-dom';

function BookDetailPage() {
  const { bookId } = useParams(); // This pulls the :bookId segment out of the URL
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [coverError, setCoverError] = useState(false); 
  
  //review system
  const [reviews, setReviews] = useState([]); //stores the reviews for selected book
  const [showReviewForm, setShowReviewForm] = useState(false); //controls whether the review form is visible
  const [rating, setRating] = useState(5); //stores the users rating and review text
  const [reviewText, setReviewText] = useState('');

  //edit review system
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editText, setEditText] = useState('');
  //gets the sected book from backend

  // this is to limit the descritpition to only a couple lines and expand on click
  const [expanded, setExpanded] = useState(false); 

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');
    setBook(null);
    setCoverError(false);

    fetch(`http://localhost:3000/api/books/${encodeURIComponent(bookId)}`,
    { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
        throw new Error(
          res.status === 404
          ? 'book not found'
          : 'Unable to load book'
        );
      }
      return res.json();
    })
    .then(data => 
      {
        setBook(data);
        setLoading(false);
      })
    .catch(err => {
      if (err.name !== 'AbortError') {
        setError(err.message);
        setLoading(false);
      }
    });

    return () => controller.abort();
  }, [bookId]);

  //gets the reviews for selected book
useEffect(() => {
    const controller = new AbortController();

    setReviews([]);

    fetch(`http://localhost:3000/api/books/${encodeURIComponent(bookId)}/reviews`,
    { signal: controller.signal })
        .then(res => 
          {
            if (!res.ok) 
              {
                throw new Error('Failed to load reviews');
            }
            return res.json();
        })
        .then(data => 
          {
            setReviews(data);
        })
        .catch(err => 
          {
            if (err.name !== 'AbortError') 
              {
                console.error(err);
            }
        });

    return () => controller.abort();
}, [bookId]);

//submits a review for the selected book
async function handleReviewSubmit()
{
    const token = localStorage.getItem('token');

    if (!token)
    {
        alert('Please sign in to write a review');
        return;
    }

    if (!reviewText.trim())
    {
        alert('Please write a review');
        return;
    }

    try
    {
        const response = await fetch('http://localhost:3000/api/reviews', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                bookId: bookId,
                rating: rating,
                text: reviewText
            })
        });

        const data = await response.json();   

        if (!response.ok)
        {
            alert(data.error || 'Failed to submit review');
            return;
        }

        alert('Review submitted successfully!');
        setReviewText('');
        setRating(5);
        setShowReviewForm(false);

        //reload reviews after submitting
        const reviewsResponse = await fetch(
            `http://localhost:3000/api/books/${encodeURIComponent(bookId)}/reviews`
        );

        if (reviewsResponse.ok)
        {
            const updatedReviews = await reviewsResponse.json();
            setReviews(updatedReviews);
        }
    }
    catch (err)
    {
        console.error(err);
        alert('Could not connect to the server');
    }
}

//saves changes to an existing review
async function handleReviewUpdate()
{
    const token = localStorage.getItem('token');

    if (!token)
    {
        alert('Please sign in to edit your review');
        return;
    }

    if (!editText.trim())
    {
        alert('Please write a review');
        return;
    }

    try
    {
        const response = await fetch(
            `http://localhost:3000/api/reviews/${editingReviewId}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    rating: editRating,
                    text: editText
                })
            }
        );

       const data = await response.json();

        if (!response.ok)
        {
            alert(data.error || 'Failed to update review');
            return;
        }

        alert('Review updated successfully!');
        setEditingReviewId(null);

        //reload reviews after editing
        const reviewsResponse = await fetch(
            `http://localhost:3000/api/books/${encodeURIComponent(bookId)}/reviews`
        );

        if (reviewsResponse.ok)
        {
            const updatedReviews = await reviewsResponse.json();
            setReviews(updatedReviews);
        }
    }
    catch (err)
    {
        console.error(err);
        alert('Could not connect to the server');
    }
}
  //deletes a review
  async function handleReviewDelete(reviewId)
  {
    const confirmDelete = window.confirm('Are you sure you want to delete this review?');

    if (!confirmDelete)
    {
        return;
    }

    const token = localStorage.getItem('token');

    if (!token)
    {
        alert('You must be logged in to delete a review.');
        return;
    }

    try
    {
        const response = await fetch(`http://localhost:3000/api/reviews/${reviewId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

         const data = await response.json(); 

        if (!response.ok)
        {
            alert(data.error || 'Failed to delete review.');
            return;
        }

        alert('Review deleted successfully!');

        //reload the reviews
        const reviewsResponse = await fetch(`http://localhost:3000/api/books/${bookId}/reviews`);
        const reviewsData = await reviewsResponse.json();

        setReviews(reviewsData);
    }
    catch (err)
    {
        alert('Could not connect to the server.');
    }
}
  return (
    <div className="book-detail-page">
    {/* page title */}
    <header className="book-detail-header">
      <h1>
        <img
        src="/Books.png"
        alt=""
        className="book-detail-logo"
        />
        The Reading Nook
      </h1>
    </header>
    {/*back to homepage */}
      <Link to="/" className="back-link">
        Back to search
      </Link>
      {/*loading and error messages */}
      {loading && <p role="status">Loading book details...</p>}
      {error && <p role="alert">{error}</p>}
      {book && (
        <>
        <main className="book-detail-card">
          {/*left side: book cover */}
          <div className="book-cover-area">
            {book.coverImg && !coverError ? (
              <img
                src={book.coverImg}
                alt={`Cover of ${book.title}`}
                className="detail-book-cover"
                onError={() => setCoverError(true)}
              />
            ) : (
              <p>Cover unavailable</p>
            )}
          </div>
          {/*right side: book information */}
          <div className="book-information">
            <h2>{book.title}</h2>

            <p className="book-author">
              by {book.author || 'Unknown author'}

            </p>
            <section className="book-description">
              <h3>About this book</h3>

              <p className={expanded ? '' : 'clamped'}>
                {book.description || 'No description available.'}
              </p>

              {(book.description || '').length > 280 && (
                  <button
                    type="button"
                    className="read-more-button"
                    onClick={() => setExpanded(!expanded)}
                  >
                    {expanded ? 'Show less' : 'Read more'}
                  </button>
                )}

            </section>
            {/*save book button*/}

            <div className="book-actions">
              <button type="button" className="save-book-button">+ Add to saved books</button>
              <button type="button" className="review-book-button" onClick={() => setShowReviewForm(true)}>
                + Add a review
              </button>
              <Link to={`/books/${bookId}/forum`} className="forum-link">+ Discuss this book</Link>
            </div>
            {showReviewForm && (
    <div className="review-form">
        <h3>Write a Review</h3>

        <label>Rating:</label>
        <select
            value={rating}
            onChange={e => setRating(Number(e.target.value))}
        >
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
        </select>

        <textarea
            placeholder="Write your review here..."
            value={reviewText}
            onChange={e => setReviewText(e.target.value)}
        />

       <div className="review-form-actions">
        <button type="button" className="submit-review-button" onClick={handleReviewSubmit}>
          Submit Review
        </button>
        <button type="button" className="cancel-review-button" onClick={() => setShowReviewForm(false)}>
          Cancel
        </button>
      </div>
    </div>
)}

          </div>
        </main> 
        {/* displays reviews for the selected book */}
<section className="book-reviews">
    <h3>Book Reviews</h3>

    {reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review this book!</p>
    ) : (
       reviews.map(review => (
    <div key={review.id} className="review">
        <h4>{review.username}</h4>
        <p>Rating: {review.rating}/5</p>
        <p>{review.text}</p>

        {/*edit review form*/}
{editingReviewId === review.id && (
    <div className="review-form">
        <h3>Edit Your Review</h3>

        <label>Rating:</label>
        <select
            value={editRating}
            onChange={e => setEditRating(Number(e.target.value))}
        >
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
        </select>

        <textarea
            value={editText}
            onChange={e => setEditText(e.target.value)}
        />
      <div className="review-form-actions">
        <button
            type="button"
            className="submit-review-button"
            onClick={handleReviewUpdate}
        >
          Save Changes
        </button>
        <button type="button" className="cancel-review-button" onClick={() => setEditingReviewId(null)}>
          Cancel
        </button>
      </div>
    </div>
)}

       {/*only show edit and delete buttons for your own reviews*/}
{localStorage.getItem('token') &&
 review.username === localStorage.getItem('username') && (
    <>
        <button
            type="button"
            className="edit-review-button"
            onClick={() => {
                setEditingReviewId(review.id);
                setEditRating(review.rating);
                setEditText(review.text);
            }}
        >
            Edit Review
        </button>

        <button
            type="button"
            className="delete-review-button"
            onClick={() => handleReviewDelete(review.id)}
        >
            Delete Review
        </button>
    </>
)}
    </div>
))
)}
</section>
    </>
      )}
      </div>
  );
}

export default BookDetailPage;