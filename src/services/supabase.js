/**
 * Supabase Client Configuration
 * Username/Password authentication with custom users table
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Session storage key
const SESSION_KEY = 'attendance_user_session';

/**
 * Get current user from session
 * @returns {Object|null}
 */
export function getCurrentUser() {
  const session = sessionStorage.getItem(SESSION_KEY);
  if (!session) return null;
  try {
    return JSON.parse(session);
  } catch {
    return null;
  }
}

/**
 * Set current user session
 * @param {Object} user 
 */
function setCurrentUser(user) {
  if (user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

/**
 * Hash password using SHA-256
 * @param {string} password 
 * @returns {Promise<string>}
 */
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Sign up with username and password
 * @param {string} username 
 * @param {string} password 
 * @returns {Promise<Object>}
 */
export async function signUp(username, password) {
  // Check if username already exists
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('username', username.toLowerCase())
    .single();
  
  if (existing) {
    throw new Error('Username already taken');
  }
  
  // Hash password and create user
  const passwordHash = await hashPassword(password);
  
  const { data, error } = await supabase
    .from('users')
    .insert({
      username: username.toLowerCase(),
      password_hash: passwordHash
    })
    .select()
    .single();
  
  if (error) throw error;
  
  const user = { id: data.id, username: data.username };
  setCurrentUser(user);
  
  return user;
}

/**
 * Sign in with username and password
 * @param {string} username 
 * @param {string} password 
 * @returns {Promise<Object>}
 */
export async function signIn(username, password) {
  const passwordHash = await hashPassword(password);
  
  const { data, error } = await supabase
    .from('users')
    .select('id, username')
    .eq('username', username.toLowerCase())
    .eq('password_hash', passwordHash)
    .single();
  
  if (error || !data) {
    throw new Error('Invalid username or password');
  }
  
  const user = { id: data.id, username: data.username };
  setCurrentUser(user);
  
  return user;
}

/**
 * Sign out current user
 */
export function signOut() {
  setCurrentUser(null);
}

/**
 * Check if user is logged in
 * @returns {boolean}
 */
export function isAuthenticated() {
  return getCurrentUser() !== null;
}

export default supabase;

/*
==============================================
SUPABASE DATABASE SETUP
==============================================

Run this SQL in your Supabase SQL Editor:

-- Create users table for custom auth
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create subjects table
CREATE TABLE subjects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  semester INTEGER NOT NULL DEFAULT 1,
  required_percentage INTEGER NOT NULL DEFAULT 85,
  class_types TEXT[] DEFAULT ARRAY['Lecture', 'Tutorial', 'Practical'],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create attendance table
CREATE TABLE attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  is_present BOOLEAN NOT NULL DEFAULT true,
  class_type TEXT NOT NULL DEFAULT 'Lecture',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create indexes
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_subjects_user_id ON subjects(user_id);
CREATE INDEX idx_attendance_user_id ON attendance(user_id);
CREATE INDEX idx_attendance_subject_id ON attendance(subject_id);
CREATE INDEX idx_attendance_date ON attendance(date);

-- Disable RLS for simplicity (or create custom policies)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- Allow all operations (you can make these more restrictive)
CREATE POLICY "Allow all on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on subjects" ON subjects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on attendance" ON attendance FOR ALL USING (true) WITH CHECK (true);

*/
