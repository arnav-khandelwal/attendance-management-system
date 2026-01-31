/**
 * Auth Page
 * Login and Register forms
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const { login, register, loading, error, isConfigured } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccessMessage('');
    
    // Validate
    if (!email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }
    
    if (!isLogin && password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }
    
    try {
      if (isLogin) {
        await login(email, password);
        navigate('/');
      } else {
        await register(email, password);
        setSuccessMessage('Account created! Please check your email to confirm your account.');
        setIsLogin(true);
      }
    } catch (err) {
      // Error is handled by useAuth hook
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setLocalError('');
    setSuccessMessage('');
    setConfirmPassword('');
  };

  // Show configuration warning if Supabase is not set up
  if (!isConfigured) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-card__logo">
            <div className="logo-icon">
              <span>📚</span>
            </div>
            <h1>Attendance Tracker</h1>
            <p>Configuration Required</p>
          </div>
          
          <div className="alert alert--warning">
            <span className="alert__icon">⚠️</span>
            <div className="alert__content">
              <strong>Supabase Not Configured</strong>
              <p>
                Please set up your Supabase credentials in the environment variables or 
                update <code>src/services/supabase.js</code> with your project URL and anon key.
              </p>
            </div>
          </div>
          
          <div style={{ marginTop: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.5rem' }}>Setup Steps:</h4>
            <ol style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              <li>Create a project at <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">supabase.com</a></li>
              <li>Go to Project Settings → API</li>
              <li>Copy Project URL and anon/public key</li>
              <li>Create a <code>.env</code> file with:
                <pre style={{ 
                  background: 'var(--bg-secondary)', 
                  padding: '0.5rem', 
                  borderRadius: '4px',
                  marginTop: '0.5rem',
                  fontSize: '0.75rem'
                }}>
{`VITE_SUPABASE_URL=your_url_here
VITE_SUPABASE_ANON_KEY=your_key_here`}
                </pre>
              </li>
              <li>Run the SQL from <code>src/services/supabase.js</code> to create tables</li>
              <li>Restart the dev server</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__logo">
          <div className="logo-icon">
            <span>📚</span>
          </div>
          <h1>Attendance Tracker</h1>
          <p>Track your class attendance effortlessly</p>
        </div>
        
        <div className="auth-card__tabs">
          <button 
            className={isLogin ? 'active' : ''}
            onClick={() => switchMode()}
          >
            Sign In
          </button>
          <button 
            className={!isLogin ? 'active' : ''}
            onClick={() => switchMode()}
          >
            Sign Up
          </button>
        </div>
        
        <div className="auth-card__form">
          {/* Error Message */}
          {(error || localError) && (
            <div className="form-error">
              {localError || error}
            </div>
          )}
          
          {/* Success Message */}
          {successMessage && (
            <div className="form-success">
              {successMessage}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
            </div>
            
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </div>
            )}
            
            <Button 
              type="submit" 
              className="submit-btn"
              loading={loading}
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
          
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                onClick={switchMode}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--color-primary)',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;
