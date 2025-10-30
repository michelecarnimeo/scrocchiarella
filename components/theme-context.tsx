import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';
import {
    createBadge,
    createGlassButton,
    createGlassmorph,
    createHeaderBlur,
    createSection,
    createTextWithShadow,
    getAccentColors,
    getBackgroundColor,
    getGlassColors,
    getGradientColors,
    getTextColors,
    getTextShadow,
} from '../utils/theme-utils';

export type ThemeMode = 'sistema' | 'chiaro' | 'scuro';

interface ThemeContextType {
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [themeMode, setThemeMode] = useState<ThemeMode>('sistema');
    const systemColorScheme = useColorScheme();
    
    const isDark = themeMode === 'sistema' 
        ? systemColorScheme === 'dark'
        : themeMode === 'scuro';

    return (
        <ThemeContext.Provider value={{ themeMode, setThemeMode, isDark }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme deve essere usato all\'interno di ThemeProvider');
    }
    return context;
};

// Hook esteso con utilities
export const useThemedStyles = () => {
    const { isDark } = useTheme();
    
    return {
        isDark,
        gradient: getGradientColors(isDark),
        glass: getGlassColors(isDark),
        text: getTextColors(isDark),
        accent: getAccentColors(isDark),
        backgroundColor: getBackgroundColor(isDark),
        // Blur tint per BlurView
        blurTint: (isDark ? 'dark' : 'extraLight') as 'light' | 'dark' | 'extraLight',
        // Text shadows dinamiche
        textShadow: {
            sm: getTextShadow(isDark, 'sm'),
            md: getTextShadow(isDark, 'md'),
            lg: getTextShadow(isDark, 'lg'),
        },
        // Helper functions
        createGlassmorph: (config = {}) => createGlassmorph({ ...config }),
        createGlassButton,
        createTextWithShadow,
        createHeaderBlur: () => createHeaderBlur(isDark),
        createSection: () => createSection(isDark),
        createBadge,
    };
};

// Colori per tema chiaro
export const lightTheme = {
    gradient: {
        start: '#ffd89b',
        end: '#19547b',
    },
    text: {
        primary: '#fff',
        secondary: 'rgba(255, 255, 255, 0.9)',
        tertiary: 'rgba(255, 255, 255, 0.7)',
    },
    glass: {
        background: 'rgba(255, 255, 255, 0.2)',
        border: 'rgba(255, 255, 255, 0.35)',
        blur: 60,
    },
    accent: {
        primary: '#e85d04',
        secondary: '#ffd700',
    },
};

// Colori per tema scuro
export const darkTheme = {
    gradient: {
        start: '#1a1a2e',
        end: '#0f3460',
    },
    text: {
        primary: '#fff',
        secondary: 'rgba(255, 255, 255, 0.85)',
        tertiary: 'rgba(255, 255, 255, 0.6)',
    },
    glass: {
        background: 'rgba(255, 255, 255, 0.1)',
        border: 'rgba(255, 255, 255, 0.2)',
        blur: 80,
    },
    accent: {
        primary: '#ff6b35',
        secondary: '#f7b801',
    },
};

export const getTheme = (isDark: boolean) => isDark ? darkTheme : lightTheme;

