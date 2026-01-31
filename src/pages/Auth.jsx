/**
 * Auth Page
 * Login and Register forms with username/password
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiBook, FiUser, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  
  const { login, register, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    
    // Validate
    if (!username || !password) {
      setLocalError('Please fill in all fields');
      return;
    }
    
    if (username.length < 3) {
      setLocalError('Username must be at least 3 characters');
      return;
    }
    
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }
    
    if (!isLogin && password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }
    
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await register(username, password);
      }
      navigate('/');
    } catch (err) {
      // Error is handled by useAuth hook
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setLocalError('');
    setConfirmPassword('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__logo">
          <div className="logo-icon">
            <img src="/image.png" alt="Logo" />
          </div>
          <h1>Attendance Tracker</h1>
          <p>Track your class attendance effortlessly</p>
        </div>
        
        <div className="auth-card__tabs">
          <button 
            className={isLogin ? 'active' : ''}
            onClick={() => switchMode()}
            type="button"
          >
            Sign In
          </button>
          <button 
            className={!isLogin ? 'active' : ''}
            onClick={() => switchMode()}
            type="button"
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
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">
                <FiUser className="input-icon" />
                Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                placeholder="Enter username"
                autoComplete="username"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">
                <FiLock className="input-icon" />
                Password
              </label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
            
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="confirmPassword">
                  <FiLock className="input-icon" />
                  Confirm Password
                </label>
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
          
          <div className="auth-switch">
            <p>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button onClick={switchMode} type="button">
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
