import './App.css';
import HomePage from './pages/HomePage';
import BookDetailPage from './pages/BookDetailPage';
import {BrowserRouter, Routes, Route} from 'react-router-dom';



// Our main for our application we change the website here
function App() {
return (
  <BrowserRouter>
  <Routes>
    <Route path="/" element ={<HomePage />} />

    <Route path="/books/:bookId" element={<BookDetailPage />} />
  </Routes>
  </BrowserRouter>
  );
}

export default App;

