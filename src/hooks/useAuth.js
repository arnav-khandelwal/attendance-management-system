/**
 * useAuth Hook
 * Handles authentication state and methods with username/password
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  getCurrentUser,
  signIn as supabaseSignIn, 
  signUp as supabaseSignUp, 
  signOut as supabaseSignOut
} from '../services/supabase';

export function useAuth() {
  const [user, setUser] = useState(() => getCurrentUser());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check for existing session on mount
  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);

  /**
   * Login with username and password
   */
  const login = useCallback(async (username, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const userData = await supabaseSignIn(username, password);
      setUser(userData);
      return userData;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Register with username and password
   */
  const register = useCallback(async (username, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const userData = await supabaseSignUp(username, password);
      setUser(userData);
      return userData;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Logout
   */
  const logout = useCallback(() => {
    supabaseSignOut();
    setUser(null);
  }, []);

  /**
   * Clear error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    clearError
  };
}

export default useAuth;
