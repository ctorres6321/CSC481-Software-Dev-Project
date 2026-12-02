import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './SignInPage.css';

function SignInPage() {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const registering = mode === 'register';

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError('');
    setLoading(true);

    let accountCreated = false;

    try {
      if (registering) {
        const response = await fetch(
          'http://localhost:3000/api/register',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username,
              email,
              password,
            }),
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.error || 'Unable to create your account.');
        }

        accountCreated = true;
      }

      const response = await fetch(
        'http://localhost:3000/api/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || 'Unable to sign in. Please try again.'
        );
      }

      if (!data.token || !data.username) {
        throw new Error('The server returned an incomplete sign-in response.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      navigate('/');
    } catch (err) {
      if (accountCreated) {
        setMode('login');
        setError(
          'Your account was created, but automatic sign-in failed. Please sign in below.'
        );
      } else {
        setError(
          err instanceof TypeError
            ? 'Could not reach the server. Please try again.'
            : err.message
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setMode((current) =>
      current === 'login' ? 'register' : 'login'
    );
    setError('');
    setPassword('');
    setShowPassword(false);
  }

  return (
    <main className="signin-page">
      <Link to="/" className="signin-brand">
        <img src="/Books.png" alt="" />
        <span>The Reading Nook</span>
      </Link>

      <div className="signin-intro">
        <p className="signin-eyebrow">
          YOUR NEXT CHAPTER STARTS HERE
        </p>

        <p>
          A cozy place for your books, your thoughts, and you.
        </p>
      </div>

      <section
        className="signin-card"
        aria-labelledby="signin-heading"
      >
        <div className="signin-card-heading">
          <span className="signin-ornament" aria-hidden="true">
            ❦
          </span>

          <h1 id="signin-heading">
            {registering
              ? 'Make yourself at home.'
              : 'Welcome back to your nook.'}
          </h1>

          <p>
            {registering
              ? 'Create an account and start your own little bookshelf.'
              : 'Your bookshelf is right where you left it.'}
          </p>
        </div>

        <form
          className="signin-form"
          onSubmit={handleSubmit}
          aria-busy={loading}
        >
          <div className="signin-field">
            <label htmlFor="signin-username">Username</label>
            <input
              id="signin-username"
              name="username"
              type="text"
              placeholder="Enter your username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              disabled={loading}
              required
              onChange={(event) => setUsername(event.target.value)}
            />
          </div>

          {registering && (
            <div className="signin-field">
              <label htmlFor="signin-email">Email address</label>
              <input
                id="signin-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                disabled={loading}
                required
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          )}

          <div className="signin-field">
            <label htmlFor="signin-password">Password</label>

            <div className="signin-password-field">
              <input
                id="signin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={
                  registering
                    ? 'Create your password'
                    : 'Enter your password'
                }
                autoComplete={
                  registering ? 'new-password' : 'current-password'
                }
                value={password}
                disabled={loading}
                required
                onChange={(event) => setPassword(event.target.value)}
              />

              <button
                type="button"
                className="signin-password-toggle"
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                aria-controls="signin-password"
                aria-pressed={showPassword}
                disabled={loading}
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <p className="signin-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="signin-submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait…'
              : registering
                ? 'Create my account →'
                : 'Sign in →'}
          </button>
        </form>

        <div className="signin-divider" aria-hidden="true">
          <span />
          ❦
          <span />
        </div>

        <p className="signin-switch-copy">
          {registering
            ? 'Already have a little nook?'
            : 'New around here?'}
        </p>

        <button
          type="button"
          className="signin-toggle"
          disabled={loading}
          onClick={toggleMode}
        >
          {registering ? 'Sign in to your account' : 'Create an account'}
        </button>
      </section>

      <Link to="/" className="signin-back">
        ← Back to home
      </Link>

      <p className="signin-footer">
        One more chapter. One more discovery.
      </p>
    </main>
  );
}

export default SignInPage;