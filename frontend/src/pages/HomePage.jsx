import './HomePage.css';
import SearchBar from '../SearchBar';
import { Link } from 'react-router-dom';
import SignIn from './SignInPage';



function HomePage()
{ 
    const username = localStorage.getItem('username');

    function handleSignOut() {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.reload();
    }

    return(
  <div className="homepage page">
      {/*Title*/}
      <header className="page-title">
        <h1><img src="/Books.png" alt="" className="title-books" />
        The Reading Nook</h1>
      </header>

      {/* Sign in / welcome bar, below the title on the right */}
      <div className="auth-bar">
        {username ? (
          <>
            <span>Welcome! {username}</span>
            <button type="button" className="sign-out-btn" onClick={handleSignOut}>
              Sign Out
            </button>
          </>
        ) : (
          <Link to="/SignInPage">Sign In</Link>
        )}
      </div>

      {/* Search and links section*/}
      <section className="main-container">
        <div className="search-area">
          <SearchBar />
        </div>

        <nav className="side-links">
          <a href="#">About</a>
        </nav>
      </section>





     {/*Saved book */}
    <section className = "saved-books">
        <h2>Saved Books</h2>
        {/*Book row: shows four saved books */}
        <div className = "book-row">
            <div className = "book-icon">
                <button type = "button" className="add-book-icon" aira-label="add book 1">+
            </button>
            </div>

            <div className = "book-icon">
                <button type = "button" className="add-book-icon" aira-label="add book 2">+
            </button>
            </div>

            <div className = "book-icon">
               <button type = "button" className="add-book-icon" aira-label="add book 3">+
            </button>
            </div>

            <div className = "book-icon">
                <button type = "button" className="add-book-icon" aira-label="add book 4">+
            </button>
            </div>

        </div>
    </section>
    </div>
    );
}
export default HomePage;
