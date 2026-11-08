const express = require('express');
const cors = require('cors');
const { setupFTS, searchBooks, setupAccounts, createAccount, getBookById} = require('./sq-db');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const app = express();
app.use(cors());
app.use(express.json());  
setupFTS();

//acounts table
setupAccounts();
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