import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_STORAGE_KEY = '@wellcare_theme';

const palettes = {
  freud: {
    name: 'Freud',
    primary: '#AAB396',
    primaryLight: '#D0D6C3',
    primaryDark: '#858E71',
    accent: '#F4A47D',
    background: '#FDFCF9',
    surface: '#FFFFFF',
    surfaceAlt: '#F4F2EC',
    text: '#2D241E',
    textSecondary: '#6B5F55',
    textLight: '#9E948C',
    success: '#8EB396',
    warning: '#E2A96B',
    danger: '#D97A7A',
    cardShadow: 'rgba(45,36,30,0.06)',
    gradient: ['#FDFCF9', '#F4F2EC'],
    moodColors: ['#D97A7A', '#E2A96B', '#F4A47D', '#AAB396', '#858E71'],
    isDark: false,
  },
  softBlue: {
    name: 'Soft Blue',
    primary: '#6C9BCF',
    primaryLight: '#A7C7E7',
    primaryDark: '#4A7FB5',
    accent: '#F9D876',
    background: '#F0F4FA',
    surface: '#FFFFFF',
    surfaceAlt: '#E8EFF8',
    text: '#2D3748',
    textSecondary: '#718096',
    textLight: '#A0AEC0',
    success: '#68D391',
    warning: '#F6AD55',
    danger: '#FC8181',
    cardShadow: 'rgba(108,155,207,0.12)',
    gradient: ['#A7C7E7', '#6C9BCF'],
    moodColors: ['#FC8181', '#F6AD55', '#F9D876', '#68D391', '#4FD1C5'],
    isDark: false,
  },
  warmSunset: {
    name: 'Warm Sunset',
    primary: '#E8835A',
    primaryLight: '#F4B89A',
    primaryDark: '#D06A40',
    accent: '#FFD166',
    background: '#FFF8F2',
    surface: '#FFFFFF',
    surfaceAlt: '#FFF0E6',
    text: '#3D2C2C',
    textSecondary: '#8B6F6F',
    textLight: '#B89A9A',
    success: '#7BC67E',
    warning: '#FFB347',
    danger: '#E57373',
    cardShadow: 'rgba(232,131,90,0.12)',
    gradient: ['#F4B89A', '#E8835A'],
    moodColors: ['#E57373', '#FFB347', '#FFD166', '#7BC67E', '#4DB6AC'],
    isDark: false,
  },
  pastelGreen: {
    name: 'Pastel Green',
    primary: '#7CB69D',
    primaryLight: '#A8D5BA',
    primaryDark: '#5A9A7E',
    accent: '#FFE08A',
    background: '#F2F8F4',
    surface: '#FFFFFF',
    surfaceAlt: '#E6F2EB',
    text: '#2D4A3E',
    textSecondary: '#6B8F7F',
    textLight: '#9AB5A8',
    success: '#66BB6A',
    warning: '#FFB74D',
    danger: '#EF5350',
    cardShadow: 'rgba(124,182,157,0.12)',
    gradient: ['#A8D5BA', '#7CB69D'],
    moodColors: ['#EF5350', '#FFB74D', '#FFE08A', '#66BB6A', '#26A69A'],
    isDark: false,
  },
  darkMode: {
    name: 'Dark Mode',
    primary: '#7B9FD4',
    primaryLight: '#5A7FB8',
    primaryDark: '#9DBFEF',
    accent: '#F9D876',
    background: '#1A1D23',
    surface: '#252830',
    surfaceAlt: '#2E3240',
    text: '#E2E8F0',
    textSecondary: '#A0AEC0',
    textLight: '#718096',
    success: '#68D391',
    warning: '#F6AD55',
    danger: '#FC8181',
    cardShadow: 'rgba(0,0,0,0.3)',
    gradient: ['#2E3240', '#1A1D23'],
    moodColors: ['#FC8181', '#F6AD55', '#F9D876', '#68D391', '#4FD1C5'],
    isDark: true,
  },
};

const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

const borderRadius = {
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  full: 999,
};

const typography = {
  h1: { fontSize: 28, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  h2: { fontSize: 22, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  h3: { fontSize: 18, fontWeight: '600', fontFamily: 'Inter_600SemiBold' },
  body: { fontSize: 16, fontWeight: '400', fontFamily: 'Inter_400Regular' },
  bodySmall: { fontSize: 14, fontWeight: '400', fontFamily: 'Inter_400Regular' },
  caption: { fontSize: 12, fontWeight: '400', fontFamily: 'Inter_400Regular' },
  button: { fontSize: 16, fontWeight: '600', fontFamily: 'Inter_600SemiBold' },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState('freud');
  const [backgroundMode, setBackgroundMode] = useState('solid');
  const [customImageUri, setCustomImageUri] = useState(null);

  const colors = palettes[themeName] || palettes.freud;

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setThemeName(parsed.themeName || 'freud');
        setBackgroundMode(parsed.backgroundMode || 'solid');
        setCustomImageUri(parsed.customImageUri || null);
      }
    } catch (e) {
      console.log('Theme load error', e);
    }
  };

  const saveTheme = async (name, bgMode, imgUri) => {
    try {
      await AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({ themeName: name, backgroundMode: bgMode, customImageUri: imgUri })
      );
    } catch (e) {
      console.log('Theme save error', e);
    }
  };

  const switchTheme = (name) => {
    setThemeName(name);
    saveTheme(name, backgroundMode, customImageUri);
  };

  const switchBackgroundMode = (mode) => {
    setBackgroundMode(mode);
    saveTheme(themeName, mode, customImageUri);
  };

  const setCustomBackground = (uri) => {
    setCustomImageUri(uri);
    setBackgroundMode('image');
    saveTheme(themeName, 'image', uri);
  };

  const resetTheme = () => {
    setThemeName('freud');
    setBackgroundMode('solid');
    setCustomImageUri(null);
    saveTheme('freud', 'solid', null);
  };

  return (
    <ThemeContext.Provider
      value={{
        colors,
        spacing,
        borderRadius,
        typography,
        themeName,
        backgroundMode,
        customImageUri,
        palettes,
        switchTheme,
        switchBackgroundMode,
        setCustomBackground,
        resetTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider');
  return ctx;
}
