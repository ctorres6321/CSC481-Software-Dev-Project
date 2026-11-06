import './HomePage.css';
import SearchBar from '../SearchBar';


function HomePage()
{ 
    return(
    <div className="homepage page">
    {/*Title*/}
    <header className = "page-title">
        <h1><img src="/Books.png" alt="" className="title-books" />
        The Reading Nook</h1>
    </header>

    {/* Search and links section*/}
    <section className = "main-container">
        {/*Left side: Search box*/}
        <div className = "search-area">
            <SearchBar />
            {/*<div className = "search-box">
                <input type = "text" placeholder = "Search..." />
                <span className = "search-icon">🔍</span>
            </div> */}
        </div> 

        {/* ride side: links to three pages */}
        {/* <a> will be replaced with <link> later */}
        <nav className = "side-links">
            <a href = "#">Account</a>
            <a href = "#">Review</a>
            <a href = "#">About</a>
        </nav>

    </section>

    {/*Saved book */}
    <section className = "saved-books">
        <h2>Saved Books</h2>
        {/*Book row: shows four saved books */}
        <div className = "book-row">
            <div className = "book-icon">
                <button type = "buttom" className="add-book-icon" aira-label="add book 1">+
            </button>
            </div>

            <div className = "book-icon">
                <button type = "buttom" className="add-book-icon" aira-label="add book 2">+
            </button>
            </div>

            <div className = "book-icon">
               <button type = "buttom" className="add-book-icon" aira-label="add book 3">+
            </button>
            </div>

            <div className = "book-icon">
                <button type = "buttom" className="add-book-icon" aira-label="add book 4">+
            </button>
            </div>

        </div>
    </section>
    </div>
    );
}
export default HomePage;
