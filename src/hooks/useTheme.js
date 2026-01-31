/**
 * useTheme Hook
 * Handles theme selection and persistence
 */

import { useState, useEffect } from 'react';

const THEME_KEY = 'attendance_theme';
const DEFAULT_THEME = 'default';

const AVAILABLE_THEMES = [
  { id: 'default', name: 'Default', description: 'Soft yellow & calm blue' },
  { id: 'candy', name: 'Candy', description: 'Pink & blue vibes' },
  { id: 'rose', name: 'Rose Garden', description: 'Elegant rose tones' },
  { id: 'aurora', name: 'Aurora', description: 'Purple & teal magic' },
  { id: 'ocean', name: 'Ocean', description: 'Cool blue tones' },
  { id: 'sunset', name: 'Sunset', description: 'Warm orange & yellow' },
  { id: 'forest', name: 'Forest', description: 'Natural green tones' },
  { id: 'dark', name: 'Dark', description: 'Classic dark mode' },
  { id: 'midnight', name: 'Midnight', description: 'Deep dark with neon accents' }
];

export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    // Get initial theme from localStorage or use default
    if (typeof window !== 'undefined') {
      return localStorage.getItem(THEME_KEY) || DEFAULT_THEME;
    }
    return DEFAULT_THEME;
  });

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  /**
   * Change theme
   * @param {string} newTheme - Theme ID
   */
  const setTheme = (newTheme) => {
    if (AVAILABLE_THEMES.some(t => t.id === newTheme)) {
      setThemeState(newTheme);
    }
  };

  /**
   * Toggle between light and dark
   */
  const toggleDarkMode = () => {
    setTheme(theme === 'dark' ? 'default' : 'dark');
  };

  /**
   * Cycle through themes
   */
  const cycleTheme = () => {
    const currentIndex = AVAILABLE_THEMES.findIndex(t => t.id === theme);
    const nextIndex = (currentIndex + 1) % AVAILABLE_THEMES.length;
    setTheme(AVAILABLE_THEMES[nextIndex].id);
  };

  /**
   * Get current theme info
   */
  const getCurrentTheme = () => {
    return AVAILABLE_THEMES.find(t => t.id === theme) || AVAILABLE_THEMES[0];
  };

  return {
    theme,
    themes: AVAILABLE_THEMES,
    setTheme,
    toggleDarkMode,
    cycleTheme,
    getCurrentTheme,
    isDark: theme === 'dark'
  };
}

export default useTheme;
