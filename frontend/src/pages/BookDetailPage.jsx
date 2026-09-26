import { useParams, Link } from 'react-router-dom';

function BookDetailPage() {
  const { bookId } = useParams(); // This pulls the :bookId segment out of the URL

  return (
    <div>
      <Link to="/">Back to search</Link>
      <h1>Book detail page</h1>
      <p>Showing details for book ID: {bookId}</p>
      {/* TODO: fetch real book data using bookId and render title, author, description, reviews, etc and fill the page out */}
    </div>
  );
}

export default BookDetailPage;