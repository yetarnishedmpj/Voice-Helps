import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState(systemColorScheme || 'light');

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const colors = theme === 'light' ? {
    primary: '#6c5ce7',
    secondary: '#a29bfe',
    bg: '#f8f9fa',
    text: '#2d3436',
    white: '#ffffff',
    danger: '#ff7675',
    success: '#55efc4',
    accent: '#fd79a8',
    gray: '#a0aec0',
    lightGray: '#edf2f7',
    navBg: '#ffffff',
    cardBg: '#ffffff',
    border: '#edf2f7',
  } : {
    primary: '#6c5ce7',
    secondary: '#8e7dff',
    bg: '#1a1a1a',
    text: '#f0f0f0',
    white: '#2d2d2d',
    danger: '#ff7675',
    success: '#55efc4',
    accent: '#fd79a8',
    gray: '#a0aec0',
    lightGray: '#444444',
    navBg: '#121212',
    cardBg: '#2d2d2d',
    border: '#444444',
  };

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
