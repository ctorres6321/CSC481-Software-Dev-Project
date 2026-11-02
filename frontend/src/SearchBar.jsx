import { useState, useEffect } from 'react';
import ResultsList from './ResultsList';

function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  useEffect(() => {
    // So we don't search on an empty box
    if (!query.trim()) {
      setResults([]);
      return;
    }

    // We debounce here and wait 250ms after the user stops typing before calling the backend
    const timeout = setTimeout(() => {
      fetch(`http://localhost:3000/api/search?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => setResults(data))
        .catch(err => console.error('Search failed:', err));
    }, 250);

    // Cleanup: so  if query changes again before 250ms is up, cancel the pending call
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className ="search-component">
      {/* coustimzied Search bar */}
      {/* wraps search input so CSS can style it  */}
      <div className ="search-box">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search books..."
      />

      {/* search icon */}
      <span className ="search-icon" aria-hidden= "true"></span>
    </div>
    <ResultsList books={results} />
    </div>
  );
}

export default SearchBar;
