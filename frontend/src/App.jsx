import './App.css';
import HomePage from './pages/HomePage';
import BookDetailPage from './pages/BookDetailPage';
import SignInPage from './pages/SignInPage';
import {BrowserRouter, Routes, Route} from 'react-router-dom';
import SavedBooksPage from './pages/SavedBooksPage';



// Our main for our application we change the website here
function App() {
return (
  <BrowserRouter>
  <Routes>
    <Route path="/" element ={<HomePage />} />
    <Route path="/books/:bookId" element={<BookDetailPage />} />
    <Route path="/SignInPage" element={<SignInPage />} />
    <Route path="/saved-books" element={<SavedBooksPage/>} />
  </Routes>
  </BrowserRouter>
  );
}

export default App;

