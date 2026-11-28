const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const { db, setupFTS, searchBooks, setupAccounts, setupReviews, addReview, getReviews, updateReviews, deleteReview, createAccount, getBookById,
  getAccountByUsername, setupSavedBooks, saveBook, unsaveBook, getSavedBooks, setupDiscussions, createDiscussion, getDiscussionsForBook, getDiscussionTree, discussionTreeWithUsernames,
  createReply, deleteDiscussionAndReplies, deleteReply, isAuthorOrModerator } = require('./sq-db');



const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'; // In production
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const app = express();
app.use(cors());
app.use(express.json());

setupFTS();
//creates our accounts table
setupAccounts();

//creates review table
setupReviews();

//creates our saved_books table
setupSavedBooks();

setupDiscussions();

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

//allows signed in users to write a review
app.post('/api/reviews', requireAuth, (req, res) =>
  {
    const {bookId, rating, text } = req.body;

    //this will check if review information is missing or is invalid
    if (!bookId || !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      typeof text !=='string' || !text.trim())
      {
        return res.status(400).json({error: 'Invalid review information' });
      }

      //checks if book exists
      if (!getBookById(bookId))
        {
          return res.status(404).json({error: 'Book not found'});
        }

      try
      {
        const id = crypto.randomUUID();

        addReview(id, req.user.id, bookId, rating, text.trim());

        return res.status(201).json({
          message: 'Review added successfully',
          id: id
        });
      }
      catch (err)
      {
        console.error(err);
        return res.status(500).json({error: 'Failed to add review'});
      }
  });

  //get all reviews for a specific book
app.get('/api/books/:bookId/reviews', (req, res) =>
{
    try
    {
        const reviews = getReviews(req.params.bookId);

        return res.json(reviews);
    }
    catch (err)
    {
        console.error(err);
        return res.status(500).json({error: 'Failed to load reviews'});
    }
});

//will allow users to edit their own response/review
app.put('/api/reviews/:reviewId', requireAuth, (req, res) =>
  {
    const {rating, text} = req.body;

    //checks if the review information is valid
    if (!Number.isInteger(rating) || rating < 1 || rating > 5
  || typeof text !== 'string' || !text.trim())
  {
    return res.status(400).json({error: 'Invalid review information'});
  }

  try
  {
    //update the review only if it belongs to the signed in user
    const result = updateReviews(
      req.params.reviewId,
      req.user.id,
      rating,
      text.trim()
    );

    //no matching review belonging to this user was found
    if(result.changes == 0)
      {
        return res.status(404).json({error: 'Review not found or not yours'});
      }
      return res.json({message: 'Review updated successfully'});
  }
  catch (err)
  {
    console.error(err);
    return res.status(500).json({error: 'Failed to update review'});
  }
  });

  //deletes a review only if it belongs to the signed in user
 app.delete('/api/reviews/:reviewId', requireAuth, (req, res) =>
    {
      const reviewId = req.params.reviewId;
      const accountId = req.user.id;

      try
      {
        const result = deleteReview(reviewId, accountId);

        if (result.changes == 0)
          {
            return res.status(404).json({
              error: 'Review not found or you do not have permission to delete it'
            });
          }
          res.json({message: 'Review deleted successfully'});
      }
      catch(err)
      {
        console.error(err);
        res.status(500).json({error: 'Failed to delete review'});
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

// ---- Forum (discussions + threaded replies) ----

// List the top-level discussions for a book
app.get('/api/books/:bookId/forum', (req, res) => {
  const { bookId } = req.params;
  try {
    const discussions = getDiscussionsForBook(bookId);
    res.json({ discussions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load discussions' });
  }
});

// Full threaded tree for one discussion
app.get('/api/books/:bookId/forum/discussion/:discussionId', (req, res) => {
  const { bookId, discussionId } = req.params;
  try {
    const tree = discussionTreeWithUsernames(discussionId);
    if (!tree) return res.status(404).json({ error: 'Discussion not found' });
    res.json({ discussion: tree });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load discussion' });
  }
});

// Create a new top-level discussion
app.post('/api/books/:bookId/forum', requireAuth, (req, res) => {
  const { bookId } = req.params;
  const { title, body } = req.body || {};
  if (!title || !body || !String(title).trim() || !String(body).trim()) {
    return res.status(400).json({ error: 'Title and body are required' });
  }
  try {
    if (!getBookById(bookId)) return res.status(404).json({ error: 'Book not found' });
    const id = crypto.randomUUID();
    createDiscussion(id, bookId, req.user.id, null, String(title).trim(), String(body).trim());
    res.status(201).json({ id, book_id: bookId, author_id: req.user.id, parent_id: null, title: String(title).trim(), body: String(body).trim() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create discussion' });
  }
});

// Reply to a discussion (or to another reply)
app.post('/api/books/:bookId/forum/replies', requireAuth, (req, res) => {
  const { bookId } = req.params;
  const { parentId, body } = req.body || {};
  if (!parentId || !body || !String(body).trim()) {
    return res.status(400).json({ error: 'parent_id and body are required' });
  }
  try {
    if (!getBookById(bookId)) return res.status(404).json({ error: 'Book not found' });
    const parent = db.prepare('SELECT id, title FROM discussions WHERE id = ?').get(parentId);
    if (!parent) return res.status(404).json({ error: 'Parent discussion not found' });
    const id = crypto.randomUUID();
    createReply(id, bookId, req.user.id, parentId, String(body).trim(), parent.title);
    res.status(201).json({ id, book_id: bookId, author_id: req.user.id, parent_id: parentId, body: String(body).trim() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add reply' });
  }
});

// Delete a discussion and all of its replies (author or moderator only)
app.delete('/api/books/:bookId/forum/discussion/:discussionId', requireAuth, (req, res) => {
  const { bookId, discussionId } = req.params;
  try {
    if (!getBookById(bookId)) return res.status(404).json({ error: 'Book not found' });
    if (!isAuthorOrModerator(discussionId, req.user.id)) {
      return res.status(403).json({ error: 'Not allowed to delete this discussion' });
    }
    deleteDiscussionAndReplies(discussionId, req.user.id);
    res.json({ message: 'Discussion and replies deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete discussion' });
  }
});

// Delete a single reply (author or moderator only)
app.delete('/api/books/:bookId/forum/discussion/:discussionId/comment/:commentId', requireAuth, (req, res) => {
  const { bookId, discussionId, commentId } = req.params;
  try {
    if (!getBookById(bookId)) return res.status(404).json({ error: 'Book not found' });
    const comment = db.prepare('SELECT * FROM discussions WHERE id = ?').get(commentId);
    if (!comment) return res.status(404).json({ error: 'Reply not found' });
    if (comment.parent_id !== discussionId) return res.status(400).json({ error: 'Reply does not belong to this discussion' });
    if (!isAuthorOrModerator(commentId, req.user.id)) {
      return res.status(403).json({ error: 'Not allowed to delete this reply' });
    }
    const result = deleteReply(commentId, req.user.id);
    res.json({ message: 'Reply deleted', changes: result.changes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete reply' });
  }
});

app.listen(3000, () => console.log('Backend running on http://localhost:3000'));