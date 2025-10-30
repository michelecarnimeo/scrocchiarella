// Palette colori ispirata a Mastrociccio e alla tradizione pugliese
// Colori caldi, vivaci e mediterranei

export const colors = {
    // Primari - Arancione bruciato (tipico della Puglia)
    primary: {
        main: '#e85d04',        // Arancione principale
        light: '#ff8534',       // Arancione chiaro
        dark: '#b84c03',        // Arancione scuro
        lighter: '#ffb366',     // Arancione molto chiaro
    },
    
    // Secondari - Rosso terracotta
    secondary: {
        main: '#d84315',        // Rosso terracotta
        light: '#ff6e40',       // Rosso chiaro
        dark: '#bf360c',        // Rosso scuro
    },
    
    // Accent - Verde oliva (tipico pugliese)
    accent: {
        olive: '#6b8e23',       // Verde oliva
        gold: '#ffd700',        // Oro
        cream: '#f5deb3',       // Crema
    },
    
    // Neutri - Beige/Sabbia
    neutral: {
        lightest: '#faf8f5',   // Bianco sporco
        lighter: '#f5e6d3',    // Beige chiarissimo
        light: '#e8d5c4',      // Beige chiaro
        medium: '#d4b5a0',     // Beige medio
        dark: '#8b7355',       // Marrone chiaro
        darker: '#5c4033',     // Marrone scuro
        darkest: '#2d1e14',    // Marrone molto scuro
    },
    
    // Gradienti per tema chiaro (vivaci e caldi)
    gradients: {
        light: {
            start: '#ffe4cc',   // Pesca chiaro
            middle: '#ffd4a3',  // Arancione pastello
            end: '#ffb366',     // Arancione cremoso
        },
        // Gradienti per tema scuro (intensi e profondi)
        dark: {
            start: '#1a0f0a',   // Marrone molto scuro
            middle: '#3d2314',  // Marrone cioccolato
            end: '#5c3a24',     // Marrone caldo
        },
    },
    
    // Testo
    text: {
        light: {
            primary: '#2d1e14',     // Marrone scurissimo
            secondary: '#5c4033',   // Marrone scuro
            tertiary: '#8b7355',    // Marrone medio
        },
        dark: {
            primary: '#faf8f5',     // Bianco sporco
            secondary: '#f5e6d3',   // Beige chiaro
            tertiary: '#e8d5c4',    // Beige
        },
    },
    
    // Glass/Blur
    glass: {
        light: {
            background: 'rgba(250, 248, 245, 0.75)',  // Bianco sporco semi-trasparente
            border: 'rgba(139, 115, 85, 0.25)',       // Bordo marrone chiaro
        },
        dark: {
            background: 'rgba(42, 23, 10, 0.85)',     // Marrone scuro semi-trasparente
            border: 'rgba(245, 230, 211, 0.2)',       // Bordo beige
        },
    },
    
    // Stati
    success: '#6b8e23',     // Verde oliva
    warning: '#ffd700',     // Oro
    error: '#d84315',       // Rosso terracotta
    info: '#e85d04',        // Arancione
};

// Helper per ottenere colori basati sul tema
export const getColorScheme = (isDark: boolean) => ({
    primary: isDark ? colors.primary.light : colors.primary.main,
    secondary: isDark ? colors.secondary.light : colors.secondary.main,
    background: isDark ? colors.neutral.darkest : colors.neutral.lightest,
    text: isDark ? colors.text.dark : colors.text.light,
    glass: isDark ? colors.glass.dark : colors.glass.light,
    gradient: isDark ? colors.gradients.dark : colors.gradients.light,
    accent: colors.accent,
});

