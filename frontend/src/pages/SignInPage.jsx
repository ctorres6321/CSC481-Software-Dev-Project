import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './SignInPage.css';

function SignInPage() {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      if (mode === 'register') {
        const res = await fetch('http://localhost:3000/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password }),
        });
        const data = await res.json();
        if (!res.ok) return setError(data.error);
        // after registering, fall through to log them in
      }

      const res = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error);

      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      navigate('/');
    } catch {
      setError('Could not reach the server');
    }
  }

  return (
    <div className="signin-page page">
    <h1 className="signin-title">The Reading Nook</h1>

    <div className="signin-card">
      <h2>{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>

      <form className="signin-form" onSubmit={handleSubmit}>
        <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        {mode === 'register' && (
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        )}
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <p className="error">{error}</p>}
        <button type="submit" className="signin-submit">
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <button type="button" className="signin-toggle" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Need an account? Register' : 'Have an account? Sign in'}
      </button>
    </div>

    <Link to="/" className="signin-back">← Back to home</Link>
  </div>
  );
}

export default SignInPage;