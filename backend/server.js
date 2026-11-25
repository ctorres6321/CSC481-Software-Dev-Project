const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const { setupFTS, searchBooks, setupAccounts, createAccount, getBookById,
  getAccountByUsername, setupSavedBooks, saveBook, unsaveBook, getSavedBooks} = require('./sq-db');


const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'; // In production
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const app = express();
app.use(cors());
app.use(express.json());

setupFTS();
//creates our accounts table
setupAccounts();
//creates our saved_books table
setupSavedBooks();

//registers a new account
app.post('/api/register', async (req, res) =>
  {
    const {username, email, password } = req.body;

    //this will check if any account information is missing
   if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string' ||
    !username.trim() || !email.trim() || !password)
      {
        return res.status(400).json({ error: 'All fields are required' });
      }

      //check for password length
      if (password.length < 8)
        {
          return res.status(400).json({ error: 'Password must be at least 8 characters'});
        }

        //check for email formatting
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
          {
            return res.status(400).json({error: 'Invalid email address'});
          }

      //saves new account
      try
      {
      //hash the password before saving it
      const passwordHash = await bcrypt.hash(password, 12);


      //generate a unique ID for account
      const id = crypto.randomUUID();


        createAccount(id, username.trim(), email.trim(), passwordHash);

        return res.status(201).json
        ({
          message: 'Account created successfully',
          id: id,
          username: username.trim()
        });
      }

      catch(err)
      {
        if(err.code === 'SQLITE_CONSTRAINT_UNIQUE' || err.code ==='SQLITE_CONSTRAINT_PRIMARYKEY')
          {
            return res.status(409).json({ error: 'Username or email already exists'});
          }
          console.error(err);
          return res.status(500).json({error: 'Account creation failed'});
      }

  });

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    const account = getAccountByUsername(username.trim());

    // Same error for "no such user" and "wrong password" so attackers can't tell which
    if (!account || !(await bcrypt.compare(password, account.password_hash))) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { id: account.id, username: account.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, username: account.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Saved books (all require sign-in)
app.get('/api/saved-books', requireAuth, (req, res) => {
  res.json(getSavedBooks(req.user.id));
});

/*app.post('/api/saved-books/:bookId', requireAuth, (req, res) => {
  if (!getBookById(req.params.bookId)) return res.status(404).json({ error: 'Book not found' });
  saveBook(req.user.id, req.params.bookId);
  res.status(201).json({ saved: true });
});
*/

//enforcing 4 boook limit in db
app.post('/api/saved-books/:bookId', requireAuth, (req, res) =>
{
  try
  {
  const book_id= req.params.bookId;
  const account_id= req.user.id;
  //check if book exists
   if (!getBookById(book_id))
   {
      return res.status(404).json({ error: 'Book not found' });
   }



  const current_books = getSavedBooks(account_id);
   //checking if book is already saved in list
  const already_saved = current_books.some(book => String(book.bookId) === String(book_id));
   if(already_saved)
    {
      return res.status(200).json({saved: true, message:"Book is already in Saved Books List."});
    }

    //check if saved list is full
    if (current_books.length >= 4)
    {
      return res.status(409).json({error: "Saved Books List is full"});
    }

  //Save book after being validated
  const result = saveBook(account_id, book_id);
  if(result.changes  === 0)
  {
    return res.status(409).json({saved: false, error: "book cannot be added to list."});

  }
  return res.status(201).json({saved: true, already_saved});
} catch (err)
{
  console.error(err);
  return res.status(500).json({error: "Failed to save book"});
}


});

app.delete('/api/saved-books/:bookId', requireAuth, (req, res) => {
  unsaveBook(req.user.id, req.params.bookId);
  res.json({ saved: false });
});

// Use this on any route that requires being signed in
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Not signed in' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}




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

//gets the information for the selected book
app.get('/api/books/:bookId', (req, res) =>
{
  try{
  const book = getBookById(req.params.bookId);
  if(!book){
    return res.status(404).json({ error: 'Book not found' });
  }
  res.json(book);
}
 catch (err) {
  console.error(err);
  return res.status(500).json({ error: 'Failed to load book' });
}
});

app.listen(3000, () => console.log('Backend running on http://localhost:3000'));