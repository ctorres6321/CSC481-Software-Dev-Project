const express = require('express');
const cors = require('cors');
const { setupFTS, searchBooks } = require('./sq-db');

const app = express();
app.use(cors());

setupFTS();

// Our search endpoint, which takes in a query parameter 'q' and returns the search results
// We use express to handle the request and response, and call our searchBooks function to perform the search
// req is our request and res is our response, which we will send back to the client
app.get('/api/search', (req, res) => {
  const q = req.query.q;
  if (!q) return res.json([]);

  try {
    const results = searchBooks(q);
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Search failed' });
  }
});

app.listen(3000, () => console.log('Backend running on http://localhost:3000'));