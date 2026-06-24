export const lightTheme = {
  colors: {
    primary: '#6C63FF', 
    secondary: '#00CEC9',
    danger: '#FF7675', 
    warning: '#FFD166',
    success: '#55EFC4', 
    background: '#F8F9FA', 
    surface: '#FFFFFF', 
    text: '#2D3436', 
    textLight: '#636E72', 
    border: '#DFE6E9',
  },
  spacing: {
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    s: 8,
    m: 12,
    l: 20,
    xl: 30,
    round: 999,
  }
};

export const darkTheme = {
  ...lightTheme,
  colors: {
    primary: '#8C85FF', // Slightly lighter primary for dark mode
    secondary: '#00CEC9',
    danger: '#FF7675',
    warning: '#FFD166',
    success: '#55EFC4',
    background: '#121212', // Dark background
    surface: '#1E1E1E', // Dark surface for cards
    text: '#F8F9FA', // Light text
    textLight: '#B2BEC3', // Light gray text
    border: '#2D3436', // Dark border
  }
};

export type Theme = typeof lightTheme;
