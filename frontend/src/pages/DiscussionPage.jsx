import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import './DiscussionPage.css';

function DiscussionPage() {
  const { bookId, discussionId } = useParams();
  const navigate = useNavigate();
  const [tree, setTree] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [signedIn, setSignedIn] = useState(!!localStorage.getItem('token'));
  const [replyBody, setReplyBody] = useState('');
  const [targetId, setTargetId] = useState(null);
  const [targetLabel, setTargetLabel] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setTargetId(null);
    setTargetLabel('');
    fetch(
      `http://localhost:3000/api/books/${encodeURIComponent(bookId)}/forum/discussion/${discussionId}`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (!res.ok) throw new Error('Discussion not found');
        return res.json();
      })
      .then((data) => {
        setTree(data.discussion);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [bookId, discussionId]);

  async function submitReply(e) {
    e.preventDefault();
    const body = replyBody.trim();
    if (!body) {
      alert('Please write a reply.');
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/SignInPage');
      return;
    }
    try {
      const res = await fetch(`http://localhost:3000/api/books/${bookId}/forum/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ parentId: targetId || discussionId, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to add reply');
        return;
      }
      setTargetId(null);
      setTargetLabel('');
      setReplyBody('');
      const r = await fetch(
        `http://localhost:3000/api/books/${bookId}/forum/discussion/${discussionId}`
      );
      if (r.ok) {
        const d = await r.json();
        setTree(d.discussion);
      }
    } catch {
      alert('Could not connect to the server');
    }
  }

  function startReply(node) {
    setTargetId(node.parent_id ? node.id : null);
    setTargetLabel(node.title);
    setReplyBody('');
    const form = document.querySelector('.discussion-reply-form');
    form?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function resetReply() {
    setTargetId(null);
    setTargetLabel('');
    setReplyBody('');
  }

  if (loading) {
    return (
      <div className="discussion-page">
        <p className="forum-loading">Loading discussion...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="discussion-page">
        <p className="forum-error">{error}</p>
        <Link to={`/books/${bookId}/forum`} className="back-link">
          Back to discussions
        </Link>
      </div>
    );
  }
  if (!tree) {
    return (
      <div className="discussion-page">
        <p>Discussion not found.</p>
        <Link to={`/books/${bookId}/forum`} className="back-link">
          Back to discussions
        </Link>
      </div>
    );
  }

  return (
    <div className="discussion-page">
      <header className="discussion-header">
        <Link to={`/books/${bookId}/forum`} className="back-link">
          ← Back to discussions
        </Link>
        <h1>{tree.title}</h1>
      </header>

      {!signedIn && <p className="signin-note">Sign in to reply.</p>}

      <section className="discussion-thread">{renderNode(tree, 0, startReply)}</section>

      <section className="discussion-reply-form">
        <h3>Reply</h3>
        <p className="reply-to">
          {targetLabel ? (
            <span>Replying to <strong>{targetLabel}</strong></span>
          ) : (
            <span>Replying to <strong>the original post</strong></span>
          )}
        </p>
        <form className="forum-form" onSubmit={submitReply}>
          <textarea
            rows={4}
            placeholder="Write your reply..."
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            autoComplete="off"
          />
          <div className="forum-form-actions">
            <button type="submit" className="forum-submit">
              Post Reply
            </button>
            <button type="button" className="forum-cancel" onClick={resetReply}>
              Cancel
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function renderNode(node, depth, onReply) {
  const isReply = node.parent_id != null;
  return (
    <div className="discussion-thread" key={node.id} style={{ marginLeft: depth * 24 + 'px' }}>
      <div className="discussion-card">
        <div className="discussion-card-header">
          <span className="discussion-card-author">{node.username || 'Deleted user'}</span>
          <span className="discussion-card-time">{formatTime(node.created_at)}</span>
          {isReply && <span className="discussion-card-badge">Reply</span>}
        </div>
        <h3 className="discussion-card-title">{node.title}</h3>
        <p className="discussion-card-body">{node.body}</p>
        <div className="discussion-card-actions">
          <button
            type="button"
            className="discussion-reply-link"
            onClick={() => onReply(node)}
          >
            {isReply ? 'Reply to this reply' : 'Reply to original post'}
          </button>
        </div>
        {node.children?.map((child) => renderNode(child, depth + 1, onReply))}
      </div>
    </div>
  );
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

export default DiscussionPage;
