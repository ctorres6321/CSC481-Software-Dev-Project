import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import './DiscussionPage.css';

const API = 'http://localhost:3000/api';

function DiscussionPage() {
  const { bookId, discussionId } = useParams();
  const navigate = useNavigate();

  const [tree, setTree] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyError, setReplyError] = useState('');
  const [notice, setNotice] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [targetId, setTargetId] = useState(null);
  const [targetLabel, setTargetLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const replyInputRef = useRef(null);
  const replyFormRef = useRef(null);

  const signedIn = Boolean(localStorage.getItem('token'));

  const forumPath = `/books/${encodeURIComponent(bookId)}/forum`;
  const discussionUrl =
    `${API}/books/${encodeURIComponent(bookId)}` +
    `/forum/discussion/${encodeURIComponent(discussionId)}`;

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');
    setTree(null);
    setTargetId(null);
    setTargetLabel('');
    setReplyBody('');
    setReplyError('');
    setNotice('');

    async function loadDiscussion() {
      try {
        const response = await fetch(discussionUrl, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? 'Discussion not found.'
              : 'Unable to load this discussion.'
          );
        }

        const data = await response.json();

        if (!data.discussion) {
          throw new Error('Discussion not found.');
        }

        setTree(data.discussion);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDiscussion();

    return () => controller.abort();
  }, [discussionUrl]);

  async function submitReply(event) {
    event.preventDefault();

    if (submitting) return;

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/SignInPage');
      return;
    }

    const body = replyBody.trim();

    if (!body) {
      setReplyError('Please write a reply before posting.');
      return;
    }

    setSubmitting(true);
    setReplyError('');
    setNotice('');

    try {
      const response = await fetch(
        `${API}/books/${encodeURIComponent(bookId)}/forum/replies`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            parentId: targetId ?? discussionId,
            body,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'Unable to post your reply.');
      }

      setTargetId(null);
      setTargetLabel('');
      setReplyBody('');
      setNotice('Your reply has been posted.');

      // Refresh separately so a refresh failure does not imply
      // that posting failed.
      try {
        const refreshResponse = await fetch(discussionUrl);

        if (!refreshResponse.ok) {
          throw new Error('Unable to refresh discussion.');
        }

        const refreshed = await refreshResponse.json();

        if (!refreshed.discussion) {
          throw new Error('Unable to refresh discussion.');
        }

        setTree(refreshed.discussion);
      } catch {
        setNotice(
          'Your reply was posted, but the conversation could not refresh. Reload the page to see it.'
        );
      }
    } catch (err) {
      setReplyError(
        err instanceof TypeError
          ? 'Could not reach the server. Please try again.'
          : err.message
      );
    } finally {
      setSubmitting(false);
    }
  }

  function startReply(node) {
    if (!signedIn) {
      navigate('/SignInPage');
      return;
    }

    if (submitting) return;

    setTargetId(node.id);
    setTargetLabel(
      node.parent_id != null
        ? `${node.username || 'Deleted user'}’s reply`
        : 'the original post'
    );

    setReplyError('');
    setNotice('');

    // Preserve anything already typed.
    replyFormRef.current?.scrollIntoView({ block: 'center' });
    replyInputRef.current?.focus({ preventScroll: true });
  }

  function resetReply() {
    setTargetId(null);
    setTargetLabel('');
    setReplyBody('');
    setReplyError('');
    setNotice('');
  }

  const replyCount = tree ? countReplies(tree) : 0;

  return (
    <div className="discussion-page">
      <header className="discussion-site-header">
        <Link to="/" className="discussion-brand">
          <img src="/Books.png" alt="" />
          <span>The Reading Nook</span>
        </Link>

        <nav
          className="discussion-navigation"
          aria-label="Main navigation"
        >
          <Link to="/">Home</Link>
          <Link to="/saved-books">My Bookshelf</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>

      <Link to={forumPath} className="discussion-back">
        ← Back to discussions
      </Link>

      {loading && (
        <p className="discussion-notice" role="status">
          Gathering the conversation…
        </p>
      )}

      {error && (
        <p className="discussion-notice discussion-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && tree && (
        <main>
          <header className="discussion-header">
            <p className="discussion-eyebrow">
              GOOD BOOKS. GREAT CONVERSATIONS.
            </p>

            <h1>{tree.title || 'Book discussion'}</h1>

            <p className="discussion-subtitle">
              A little space to share your perspective.
            </p>

            <span className="discussion-count">
              {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
            </span>
          </header>

          <section
            className="discussion-thread"
            aria-label="Discussion and replies"
          >
            <DiscussionNode
              node={tree}
              depth={0}
              onReply={startReply}
              disabled={submitting}
            />
          </section>

          {signedIn ? (
            <section
              className="discussion-reply-form"
              ref={replyFormRef}
              aria-labelledby="discussion-reply-heading"
            >
              <p className="discussion-eyebrow">ADD YOUR VOICE</p>

              <h2 id="discussion-reply-heading">
                <span aria-hidden="true">❦ </span>
                Keep the conversation going
              </h2>

              <p className="reply-to">
                Replying to{' '}
                <strong>{targetLabel || 'the original post'}</strong>
              </p>

              <form
                className="discussion-form"
                onSubmit={submitReply}
                aria-busy={submitting}
              >
                <label htmlFor="discussion-reply-body">
                  Your reply
                </label>

                <textarea
                  id="discussion-reply-body"
                  ref={replyInputRef}
                  rows={5}
                  placeholder="What did you think? Share your perspective..."
                  value={replyBody}
                  onChange={(event) => setReplyBody(event.target.value)}
                  disabled={submitting}
                  required
                />

                <p className="discussion-form-hint">
                  Keep it thoughtful, and give readers a heads-up
                  before sharing spoilers.
                </p>

                {replyError && (
                  <p
                    className="discussion-notice discussion-error"
                    role="alert"
                  >
                    {replyError}
                  </p>
                )}

                {notice && (
                  <p
                    className="discussion-notice discussion-success"
                    role="status"
                  >
                    {notice}
                  </p>
                )}

                <div className="discussion-form-actions">
                  <button
                    type="submit"
                    className="discussion-submit"
                    disabled={submitting}
                  >
                    {submitting ? 'Posting…' : 'Post reply →'}
                  </button>

                  <button
                    type="button"
                    className="discussion-cancel"
                    onClick={resetReply}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <section className="discussion-signin">
              <span aria-hidden="true">❦</span>
              <h2>There’s a seat for you here.</h2>
              <p>Sign in to join the conversation.</p>
              <Link to="/SignInPage">Sign in to reply →</Link>
            </section>
          )}
        </main>
      )}

      <footer className="discussion-footer">
        Every reader brings a different story.
      </footer>
    </div>
  );
}

function DiscussionNode({ node, depth, onReply, disabled }) {
  const isReply = node.parent_id != null;
  const author = node.username || 'Deleted user';
  const children = node.children || [];

  return (
    <div className="discussion-node">
      <article
        className={`discussion-card ${
          isReply ? '' : 'discussion-original'
        }`}
      >
        <div className="discussion-card-header">
          <div className="discussion-author-group">
            <span className="discussion-avatar" aria-hidden="true">
              {author.charAt(0).toUpperCase()}
            </span>

            <div className="discussion-author-details">
              <span className="discussion-card-author">
                {author}
              </span>

              <span className="discussion-card-time">
                {formatTime(node.created_at)}
              </span>
            </div>
          </div>

          <span className="discussion-card-badge">
            {isReply ? 'Reply' : 'Original post'}
          </span>
        </div>

        {node.title && (
          <h2 className="discussion-card-title">
            {node.title}
          </h2>
        )}

        <p className="discussion-card-body">{node.body}</p>

        <div className="discussion-card-actions">
          <button
            type="button"
            className="discussion-reply-link"
            onClick={() => onReply(node)}
            disabled={disabled}
          >
            {isReply ? 'Reply to this reader' : 'Join the conversation'}
            {' '}↗
          </button>
        </div>
      </article>

      {children.length > 0 && (
        <div
          className={`discussion-children ${
            depth >= 2 ? 'discussion-children-flat' : ''
          }`}
        >
          {children.map((child) => (
            <DiscussionNode
              key={child.id}
              node={child}
              depth={depth + 1}
              onReply={onReply}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function countReplies(node) {
  return (node.children || []).reduce(
    (total, child) => total + 1 + countReplies(child),
    0
  );
}

function formatTime(value) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default DiscussionPage;