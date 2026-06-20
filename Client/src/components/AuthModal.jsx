import React, { useState } from 'react';
import { User, Lock, Ticket } from 'lucide-react';

const API_BASE = 'http://localhost:5050/api/auth';

export default function AuthModal({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = isLogin ? '/login' : '/signup';
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed. Please try again.');
      }

      onLoginSuccess(data.token, data.user.username);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-modal glass-elevated fade-in">
        <div className="auth-logo">
          <Ticket size={40} className="logo-icon" />
          <h2>VibeTickets</h2>
        </div>
        <p className="auth-subtitle">
          {isLogin ? 'Log in to your account to reserve seats.' : 'Create an account to book your tickets.'}
        </p>
        
        <form onSubmit={handleSubmit} className="auth-form">
          {/* Username */}
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <div className="input-wrapper">
              <User size={18} className="input-icon" />
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                placeholder="e.g. JohnDoe"
                disabled={isLoading}
                autoFocus
              />
            </div>
          </div>

          {/* Password */}
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="••••••••"
                disabled={isLoading}
              />
            </div>
          </div>

          {error && <div className="error-message-box">{error}</div>}

          <button type="submit" className="btn btn-primary w-full" disabled={isLoading}>
            {isLoading ? 'Verifying...' : isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-toggle">
          <span>{isLogin ? "Don't have an account?" : "Already have an account?"}</span>
          <button 
            type="button" 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setUsername('');
              setPassword('');
            }}
            className="toggle-link-btn"
            disabled={isLoading}
          >
            {isLogin ? 'Create Account' : 'Log In Instead'}
          </button>
        </div>
      </div>

      <style>{`
        .auth-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(5, 7, 12, 0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }
        .auth-modal {
          width: 100%;
          max-width: 420px;
          padding: 2.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .auth-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .auth-logo h2 {
          font-size: 2rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .logo-icon {
          color: var(--color-primary);
        }
        .auth-subtitle {
          color: var(--text-secondary);
          font-size: 0.95rem;
          margin-bottom: 2rem;
        }
        .auth-form {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .input-group {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.5rem;
          width: 100%;
        }
        .input-group label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .input-wrapper {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
        }
        .input-wrapper input {
          width: 100%;
          padding: 0.85rem 1rem 0.85rem 2.5rem;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          font-family: inherit;
          font-size: 1rem;
          transition: var(--transition-smooth);
        }
        .input-wrapper input:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.06);
          border-color: var(--color-primary);
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.2);
        }
        .error-message-box {
          background: rgba(244, 63, 94, 0.1);
          color: var(--color-booked);
          border: 1px solid rgba(244, 63, 94, 0.2);
          border-radius: 6px;
          padding: 0.6rem;
          font-size: 0.85rem;
          font-weight: 500;
          text-align: left;
          width: 100%;
        }
        .w-full {
          width: 100%;
        }
        .auth-toggle {
          margin-top: 1.5rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        .toggle-link-btn {
          background: transparent;
          border: none;
          color: var(--color-secondary);
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
        }
        .toggle-link-btn:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
