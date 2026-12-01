import './HomePage.css';
import SearchBar from '../SearchBar';
import { Link,useNavigate } from 'react-router-dom';
import SignIn from './SignInPage';
import {useState, useEffect} from 'react';



function HomePage()
{
    const username = localStorage.getItem('username');
    //array of books retrived from db
    const[savedBooks, setSavedBooks] = useState([]);

    function handleSignOut() {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.reload();
    }
    const navigate = useNavigate();
    const openSavedBooks =() =>
    {
        navigate('/saved-books');
    }
    useEffect(()=> {
      const token = localStorage.getItem('token');

      if(!token)
      {
        setSavedBooks([]);
        return;
      }
      fetch('http://localhost:3000/api/saved-books', {headers:{Authorization: `Bearer ${token}`}})
      .then(res=> {
        //create error if request to backend fails
        //otherwise convert and update savedbooks
        if (!res.ok)
          {
          throw new Error ("Unable to load saved books");
          }
        return res.json();
        })

        .then(data=> {
          console.log("Saved books in Home Page:", data);
          setSavedBooks(data);
         })
         //handle error
         .catch(err =>{console.error("Error loading saved books to home page:", err);});
    },
    []);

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
          <Link to="/about">About</Link>
        </nav>
      </section>





     {/*Saved book */}
    <section className = "saved-books">
        <h2>
          <Link to="/saved-books"
          className = "saved-books-title-link">
          Saved Books
          </Link>
        </h2>

        {/*Book row: shows four saved books */}
        <div className = "book-row">
          {Array.from(
            {length: 4}, (_, index)=>{
              //check if book exist at curret position
              const book = savedBooks[index];
              return (
                <div className = "book-icon" key={index}>
                  {book ? (
                    <Link
                    to ={`/books/${encodeURIComponent(book.bookId)}`}
                    aria-label = {`Veiw details for ${book.title}`}
                    className="saved-book-link">
                    <img src ={book.coverImg}
                    alt ={`cover of ${book.title}`} className="homepage-book-cover"/>
                    </Link>

              ):(


                <button type = "button" className="add-book-icon"
                onClick={openSavedBooks}aria-label="open saved books page">+
                </button>
                )
                }
        </div>
      );
    })}
       </div>
    </section>
  </div>
  );
}

export default HomePage;
