import { Link } from "react-router-dom";
import "./ResultsList.css";

// This function handles the books we return when we search we return unordered list of books 
function ResultsList({ books = [] })
{
    const displayedBooks = books
        .slice(0, 4)
        .sort((a, b) =>
            (a.title || "").localeCompare(
                b.title || "",
                undefined,
                {
                    sensitivity: "base",
                    numeric: true
                }
            )
        );

    return (
        <ul className="search-results">
            {displayedBooks.map(book => (
                <li key={book.bookId}>
                    <Link
                        to={`/books/${book.bookId}`}
                        className="search-result-link"
                    >
                        <strong>{book.title}</strong>
                        <span>
                            by {book.author || "Unknown author"}
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}



export default ResultsList;