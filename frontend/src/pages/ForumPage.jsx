import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import './ForumPage.css';

function ForumPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [signedIn, setSignedIn] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(`http://localhost:3000/api/books/${encodeURIComponent(bookId)}/forum`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load discussions');
        return res.json();
      })
      .then((data) => {
        setDiscussions(data.discussions || []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [bookId]);

  async function handleCreate(e) {
    e.preventDefault();
    const title = e.target.title.value.trim();
    const body = e.target.body.value.trim();
    if (!title || !body) {
      alert('Please enter a title and a message.');
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/SignInPage');
      return;
    }
    try {
      const res = await fetch(`http://localhost:3000/api/books/${bookId}/forum`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to create discussion');
        return;
      }
      e.target.title.value = '';
      e.target.body.value = '';
      setDiscussions((prev) => [data, ...prev]);
    } catch {
      alert('Could not connect to the server');
    }
  }

  function formatTime(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  function truncate(text, max = 160) {
    const plain = text.replace(/<[^>]+>/g, '').trim();
    return plain.length > max ? plain.slice(0, max) + '…' : plain;
  }

  return (
    <div className="forum-page">
      <header className="forum-header">
        <h1><img src="/Books.png" alt="" className="forum-logo" />The Reading Nook</h1>
      </header>

      <Link to={`/books/${bookId}`} className="back-link">← Back to book</Link>

      {!signedIn && (
        <p className="signin-note">
          <Link to="/SignInPage">Sign in</Link> to start or join a discussion.
        </p>
      )}

      <section className="forum-card">
        <div className="forum-header-meta">
          <h2>Discussions</h2>
          <span className="discussion-count">
            {discussions.length} discussion{discussions.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading && <p className="forum-loading">Loading discussions...</p>}
        {error && <p className="forum-error">{error}</p>}

        {!loading && !error && discussions.length === 0 && (
          <p className="forum-empty">No discussions yet. Start the conversation!</p>
        )}

        {!loading && !error && discussions.length > 0 && (
          <ul className="forum-list">
            {discussions.map((d) => (
              <li key={d.id} className="forum-post">
                <Link to={`/books/${bookId}/forum/discussion/${d.id}`} className="forum-post-link">
                  <div className="forum-post-title">{d.title}</div>
                  <div className="forum-post-meta">
                    <span className="forum-post-author">by {d.username || 'Deleted user'}</span>
                    <span className="forum-post-time">{formatTime(d.created_at)}</span>
                  </div>
                  <div className="forum-post-snippet">{truncate(d.body)}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="forum-create">
        <h3>Start a discussion</h3>
        <form className="forum-form" onSubmit={handleCreate}>
          <input name="title" placeholder="Topic title" autoComplete="off" />
          <textarea
            name="body"
            rows={4}
            placeholder="What would you like to discuss about this book?"
            autoComplete="off"
          />
          <button type="submit" className="forum-submit">Post Discussion</button>
        </form>
      </section>
    </div>
  );
}

export default ForumPage;
