import { useState, useEffect } from 'react';
import './BookDetailPage.css';
import { useParams, Link } from 'react-router-dom';

function BookDetailPage() {
  const { bookId } = useParams(); // This pulls the :bookId segment out of the URL
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [coverError, setCoverError] = useState(false);
  const[isSaved,setIsSaved] = useState(false);
  const[isFull,setIsFull] = useState(false);
  const[savedBooksLoading, setSavedBooksLoading]= useState(true);

  //gets the selected book from backend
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
      c

    }, [bookId]);

  //checking if the current book being displayed in book detail page  is already saved
  useEffect(() => {
    const token = localStorage.getItem('token');
    const controller = new AbortController();
    setIsSaved(false);
    setIsFull(false);
    setSavedBooksLoading(true);
    if(!token)
    {
      setSavedBooksLoading(false);
      return;
    }

    fetch('http://localhost:3000/api/saved-books',{
      headers:{Authorization: `Bearer ${token}`},signal:controller.signal})
      .then(res=> {
        if (!res.ok)
        {
          throw new Error("Failed to load saved books");
        }
        return res.json();})

    .then(books=>{
      setIsSaved(books.some(book => book.bookId === bookId));
      setIsFull(books.length >=4); })

    .catch(err=>{
      if(err.name !== 'AbortError')
      {
        console.error("Error checking saved books:", err);
      }
    })

    .finally(()=> {
      if(!controller.signal.aborted)
      {
       setSavedBooksLoading(false);
      }
    });


return () => controller.abort();

  }, [bookId]);

//make add book in bookdetail page, save selected book to users account
  const addBookToSavedList = async()=>
  {
    const token = localStorage.getItem('token');
    if(!token)
    {
      alert("Sign in to save books");
      return;
    }

    try
    {
    const response = await fetch (`http://localhost:3000/api/saved-books/${encodeURIComponent(bookId)}`,
    {method: 'POST', headers:{Authorization: `Bearer ${token}`} });

    const data = await response.json();
    if (!response.ok)
    {
      alert(data.error || 'Unable to save book from book detail page');
      return;
    }
    setIsSaved(true);

    } catch(err){
          console.error("Error saving book:", err);
          alert('Failed to save book.');
       }



  }

//temp lines
console.log('Book already saved:', isSaved);
console.log('Saved list full:', isFull);
console.log('Checking saved books:', savedBooksLoading);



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
            {/*connected to saved books functionality */}

            <div className="book-actions">
              <button type="button" className="save-book-button"
                onClick={addBookToSavedList} disabled={savedBooksLoading|| isSaved|| isFull}>
                {savedBooksLoading ? "Checking list..." : isSaved ? "Saved in list"
                 : isFull ? "List is full" : "+ Add to saved books"}
                </button>

              <button type="button" className="review-book-button" onClick={() => setShowReviewForm(true)}>
                + Add a review
              </button>
              <Link to={`/books/${bookId}/forum`} className="forum-link">+ Discuss this book</Link>
            </div>

          </div>
        </main>
      )}
      </div>

  );
}

export default BookDetailPage;