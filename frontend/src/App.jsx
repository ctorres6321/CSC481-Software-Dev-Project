import './App.css';
import HomePage from './pages/HomePage';
import BookDetailPage from './pages/BookDetailPage';
import SignInPage from './pages/SignInPage';
import ForumPage from './pages/ForumPage';
import DiscussionPage from './pages/DiscussionPage';
import {BrowserRouter, Routes, Route} from 'react-router-dom';
import SavedBooksPage from './pages/SavedBooksPage';
import AboutPage from './pages/AboutPage';


// Our main for our application we change the website here
function App() {
return (
  <BrowserRouter>
  <Routes>
    <Route path="/" element ={<HomePage />} />
    <Route path="/books/:bookId" element={<BookDetailPage />} />
    <Route path="/books/:bookId/forum" element={<ForumPage />} />
    <Route path="/books/:bookId/forum/discussion/:discussionId" element={<DiscussionPage />} />
    <Route path="/SignInPage" element={<SignInPage />} />
    <Route path="/saved-books" element={<SavedBooksPage/>} />
    <Route path="/about" element={<AboutPage />} />
  </Routes>
  </BrowserRouter>
  );
}

export default App;
