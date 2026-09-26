import './App.css'
import BookDetailPage from './pages/BookDetailPage';
import SearchBar from './SearchBar'
import {BrowserRouter, Routes, Route} from 'react-router-dom';


// Our main for our application we change the website here
function App() {
return (
  <BrowserRouter>
  <Routes>
    <Route path="/" element={<SearchBar />} />
    <Route path="/books/:bookId" element={<BookDetailPage />} />
  </Routes>
  </BrowserRouter>
  );
}

export default App;
