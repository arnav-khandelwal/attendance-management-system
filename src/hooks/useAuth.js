/**
 * useAuth Hook
 * Handles authentication state and methods
 */

import { useState, useEffect } from 'react';
import { 
  supabase, 
  signIn, 
  signUp, 
  signOut, 
  onAuthStateChange,
  isSupabaseConfigured 
} from '../services/supabase';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const configured = isSupabaseConfigured();

  // Check initial auth state
  useEffect(() => {
    // If Supabase isn't configured, skip auth check
    if (!configured || !supabase) {
      setLoading(false);
      return;
    }

    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user || null);
      } catch (err) {
        console.error('Error checking auth:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    // Listen for auth changes
    const unsubscribe = onAuthStateChange((event, session) => {
      setUser(session?.user || null);
      setLoading(false);
      
      if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, [configured]);

  /**
   * Login with email and password
   */
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await signIn(email, password);
      setUser(data.user);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Register new user
   */
  const register = async (email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await signUp(email, password);
      // Note: User may need to confirm email depending on Supabase settings
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout current user
   */
  const logout = async () => {
    setLoading(true);
    setError(null);
    
    try {
      await signOut();
      setUser(null);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Clear error state
   */
  const clearError = () => setError(null);

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isConfigured: isSupabaseConfigured(),
    login,
    register,
    logout,
    clearError
  };
}

export default useAuth;
