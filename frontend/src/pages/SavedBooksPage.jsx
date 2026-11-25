import './SavedBooksPage.css';
import {useState, useEffect,useRef } from 'react';
import {Link} from 'react-router-dom';


function SavedBooksPage(){
    //storing books saved by user
    const [savedBooks, setSavedBooks]= useState([]);
    //storing what the user types into search bar
    const [query, setQuery] = useState('');
    //storing the book matches returned by our database
    const [searchResults, setSearchResults]= useState([]);
    const searchRef= useRef(null);

    //book will represent the book user wants to add
    const addbook = async (book)=>
    {
        //checking if user is logged in
        //retrieving the user's authentication token
        const token = localStorage.getItem('token');
        //checking if token exists
        if(!token)
        {
            alert('You must be signed in to add books to your List');
            return;
        }

        //enfore 4 book limit with no duplicates
        if (savedBooks.some(b => b.bookId ===book.bookId))
        {
            alert('This book is already in your list.');
            return;
        }
        if (savedBooks.length>=4)
        {
            alert('Cannot add more books, List is full.');
            return;
        }
//sending book to db
try
{
//first, sending request to backend
const response = await fetch(`http://localhost:3000/api/saved-books/${encodeURIComponent(book.bookId)}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }}
);

//check if book was added successfully
const data = await response.json();
 if (!response.ok)
{
    alert(data.error || 'Failed to add book');
    return;
}

//retriving updated list of saved books from database
const update_response = await fetch('http://localhost:3000/api/saved-books',{headers:{'Authorization':`Bearer ${token}`}});

//checking if retrieval was successful
if (!update_response.ok)
{
throw new Error('Unable to update saved books');
}

//update saved books page
const updatedBooks =await update_response.json();
setSavedBooks (updatedBooks);


}catch(err)
{
    console.error("Failed to add book:", err);
}

};


    //wait for backend response before removing books from list using book id
    const removebook = async(bookId) =>
    {
        //signed in users token
        const token = localStorage.getItem('token');

        if (!token)
        {
            alert('To remove a book, you must be signed in.');
            return;
        }

        try
        {
            //requesting removal of book from list
            const response = await fetch(`http://localhost:3000/api/saved-books/${encodeURIComponent(bookId)}`,
                {method :'DELETE', headers:{Authorization:`Bearer ${token}`}});

                //checking if backend request was successful
                if(!response.ok)
                {
                    throw new Error('Failed to remove book');
                }
                //updatimg the books on display after the request was successful
                setSavedBooks((currentBooks) => currentBooks.filter((book)=> book.bookId !== bookId));
        }catch(err){
            console.error("Action to Remove failed:", err);
        }

    };


useEffect(() =>
{
    if(!query.trim())
    {
        setSearchResults([]);
        return;
    }

    //waiting for 250ms after user stops typing
    const timeout= setTimeout(() =>
    {
        fetch
        (
            `http://localhost:3000/api/search?q=${encodeURIComponent(query)}`,
        )
        .then(res=> res.json())
        .then(data => setSearchResults(data))
        .catch (err => console.error('Failed Search: ',err));

}, 250);
return () => clearTimeout(timeout);}, [query]);

useEffect(() => {
//retirving user token
const token =localStorage.getItem('token');
//check if the user is signed in
if (!token)
{
    setSavedBooks([]);
    //leave ifthe token does not exsits
    return;
}
//if the token exists fetch users saved books
fetch ('http://localhost:3000/api/saved-books',{headers:{'Authorization':`Bearer ${token}`}})
.then(res=> {if(!res.ok) {throw new Error('Falied to get saved books');}
return res.json();}
)
//updating react state so book place holders display the
//users saved books with their respective covers
//.then (data => setSavedBooks(data))
.then(data =>{
    console.log("Books received for database:", data);
    setSavedBooks(data);
})
.catch(err =>console.error("Failed to get saved books:", err));
}, []);





const focusSearchBar = () =>
{
    searchRef.current?.focus();
};


    return(
<section className="saved-page">
    {/*Header navigation*/}
    <header className="saved-page-header">
    {/*logo and name */}
    <Link to="/" className="saved-page-site-name">
        <img src="/Books.png" alt="Logo" className="saved-page-logo"/>
        <span>The Reading Nook</span>
    </Link>

    {/* left corner Links */}
    <nav className="saved-page-navigation" aria-label="Main navigation">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/saved-books" className="active-link">
        Saved Books
        </Link>
    </nav>
 </header>

 {/*Saved Books page title*/}
 <h1
    className="saved-page-title">
    Your Bookshelf
</h1>

{/*Browse available books to add to list */}
    <div className ="saved-books-search">
        <input
            ref = {searchRef}
            type="text"
            placeholder="Search books..."
            //display current value of query and update query
            value={query}
            onChange={(e) =>setQuery(e.target.value)}
            />
    </div>

     <div className= "book-grid search-results-grid">
        {searchResults.slice(0,4).map((book)=>
        {
        const isSaved = savedBooks.some((b) => b.bookId === book.bookId);
        const isFull = savedBooks.length >=4;
        return (
            //each book is given react key
            <div className="book-card search-result-card" key={book.bookId}>
            <div className="search-result-info">
                <h3>{book.title}</h3>
                <p>{book.author||"Author Unknown"}</p>
            </div>

            {/*isSaved will check if book is in the saved list */}
            {/*isFull will check if has reach limit of 4 saved books */}
            {/*disabled  will prevent the user form adding more book with limit is reached */}

            {isSaved ?(
                <button type= "button"
                className= "remove-button"
                onClick={()=> removebook(book.bookId)}>
                Remove
                </button>
            ):(


                <button
                type= "button"
                className ="add-button"
                onClick={()=> addbook(book)}
                    disabled={isFull} >
                    {/*if the list is full, message will be displayed, is isFull is false the add button remains active*/}
                   {isFull ? "List is Full":"Add"}
                </button>
            )}
            </div>
        );

        })}
    </div>

     {/*Users Saved Books:has four book placeholders*/}


<div className="saved-books-display">
    <div className="saved-book-sections">
        {Array.from({length:4}, (_, index)=>
        {
            const book=savedBooks[index];
            return(
                <div className="saved-book-section" key={index}>
                    {book ? (
                                <div className="saved-book-picture">
                                   {book.coverImg ?(
                                    <img src={book.coverImg} alt={`Cover of ${book.title}`}
                                    className= "saved-book-cover"/>
                                   ):(
                                        <p>Cover Unavailable</p>
                                     )}


                                    <button
                                        type="button" onClick={()=> removebook(book.bookId)}>Remove</button>
                                </div>
                            ):(

                                <button
                                type="button" className="empty-book-icon"
                                onClick={focusSearchBar} aria-label="Search for book to add">+</button>

                                )}
                                </div>
            );
        })}

    </div>

    {/*book shelf strucuture for saved books*/}
    <div className="book-shelf">
        <img
        src="shelf.png"
        alt=""
        className="bookshelf-image"/>
        </div>
</div>




</section>
    )

}
export default SavedBooksPage;