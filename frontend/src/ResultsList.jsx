import { Link } from "react-router-dom";

// This function handles the books we return when we search we return unordered list of books 
function ResultsList ({ books = [] }) {
    return (
        <ul>
            {books.map(book => (
                <li key={book.bookId}>
                    <Link to={`/books/${book.bookId}`}>
                        <strong>{book.title} </strong> by {book.author}
                    </Link>
                </li>
            ))}
        </ul>
    );
}


export default ResultsList;