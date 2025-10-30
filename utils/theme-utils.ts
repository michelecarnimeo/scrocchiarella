import { TextStyle, ViewStyle } from 'react-native';
import { borderRadius, shadows, textShadow } from '../constants/styles';

interface GlassConfig {
    background?: string;
    border?: string;
    radius?: number;
    shadow?: 'sm' | 'md' | 'lg' | 'xl';
}

interface ButtonConfig {
    background: string;
    textColor?: string;
    borderColor?: string;
}

// Crea stile glassmorphism con configurazione personalizzata
export const createGlassmorph = (config: GlassConfig = {}): ViewStyle => {
    const {
        background = 'rgba(255, 255, 255, 0.2)',
        border = 'rgba(255, 255, 255, 0.35)',
        radius = borderRadius.lg,
        shadow = 'md',
    } = config;

    return {
        backgroundColor: background,
        borderWidth: 1.5,
        borderColor: border,
        borderRadius: radius,
        overflow: 'hidden',
        ...shadows[shadow],
    };
};

// Crea stile per bottone glassmorphism
export const createGlassButton = (config: ButtonConfig): ViewStyle => {
    const {
        background,
        borderColor = 'rgba(255, 255, 255, 0.3)',
    } = config;

    return {
        backgroundColor: background,
        padding: 12,
        borderRadius: borderRadius.md,
        borderWidth: 1.5,
        borderColor,
        alignItems: 'center',
        justifyContent: 'center',
    };
};

// Crea stile testo con ombra
export const createTextWithShadow = (
    color: string = '#fff',
    size: number = 16,
    weight: '400' | '600' | '700' | '900' = '400',
    shadowSize: 'sm' | 'md' | 'lg' = 'sm'
): TextStyle => ({
    color,
    fontSize: size,
    fontWeight: weight,
    fontFamily: 'System',
    ...textShadow[shadowSize],
});

// Genera gradiente basato sul tema - Ispirato a Mastrociccio (vivace e pugliese!)
export const getGradientColors = (isDark: boolean): readonly [string, string, string] => {
    return isDark 
        ? ['#1a0f0a', '#3d2314', '#5c3a24'] as const  // Dark: Marrone cioccolato intenso
        : ['#ffe4cc', '#ffd4a3', '#ffb366'] as const; // Light: Arancione/pesca cremoso e caldo
};

// Ottieni colori glass basati sul tema - Stile Mastrociccio con toni caldi
export const getGlassColors = (isDark: boolean) => ({
    background: isDark ? 'rgba(42, 23, 10, 0.85)' : 'rgba(250, 248, 245, 0.75)',
    border: isDark ? 'rgba(245, 230, 211, 0.2)' : 'rgba(139, 115, 85, 0.25)',
    blur: isDark ? 80 : 60,
});

// Ottieni colore di background basato sul tema - Toni caldi pugliesi
export const getBackgroundColor = (isDark: boolean): string => {
    return isDark ? '#2d1e14' : '#faf8f5';  // Marrone scuro / Bianco sporco caldo
};

// Ottieni colori testo basati sul tema - Toni caldi e naturali
export const getTextColors = (isDark: boolean) => ({
    primary: isDark ? '#faf8f5' : '#2d1e14',        // Bianco sporco / Marrone scurissimo
    secondary: isDark ? '#f5e6d3' : '#5c4033',      // Beige chiaro / Marrone scuro  
    tertiary: isDark ? '#e8d5c4' : '#8b7355',       // Beige / Marrone medio
});

// Ottieni text shadow basato sul tema
export const getTextShadow = (isDark: boolean, size: 'sm' | 'md' | 'lg' = 'md') => {
    if (!isDark) {
        // Tema chiaro: NESSUNA ombra per massima leggibilità
        return {};
    }
    
    // Tema scuro: ombra nera per dare profondità
    return {
        sm: {
            textShadowColor: 'rgba(0, 0, 0, 0.3)',
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 3,
        },
        md: {
            textShadowColor: 'rgba(0, 0, 0, 0.4)',
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
        },
        lg: {
            textShadowColor: 'rgba(0, 0, 0, 0.5)',
            textShadowOffset: { width: 0, height: 3 },
            textShadowRadius: 6,
        },
    }[size];
};

// Ottieni colori accent basati sul tema - Arancione e oro pugliese!
export const getAccentColors = (isDark: boolean) => ({
    primary: isDark ? '#ff8534' : '#e85d04',        // Arancione vivace
    secondary: isDark ? '#ffd700' : '#d4af37',      // Oro brillante
    tertiary: isDark ? '#6b8e23' : '#556b2f',       // Verde oliva
});

// Crea stile per header blur - Con toni caldi pugliesi
export const createHeaderBlur = (isDark: boolean = false): ViewStyle => {
    const glass = getGlassColors(isDark);
    return {
        padding: 12,
        borderRadius: borderRadius.lg,
        marginBottom: 16,
        backgroundColor: glass.background,
        borderWidth: 1.5,
        borderColor: glass.border,
        overflow: 'hidden',
    };
};

// Crea stile per card/section
export const createSection = (isDark: boolean = false): ViewStyle => {
    const glass = getGlassColors(isDark);
    return {
        marginHorizontal: 4,
        marginBottom: 24,
        backgroundColor: glass.background,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        ...shadows.md,
        borderWidth: 1.5,
        borderColor: glass.border,
    };
};

// Crea stile per badge/tag
export const createBadge = (
    background: string,
    borderColor?: string
): ViewStyle => ({
    backgroundColor: background,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: borderColor || 'rgba(255, 255, 255, 0.4)',
});

// Padding uniforme
export const createPadding = (
    top: number,
    right?: number,
    bottom?: number,
    left?: number
): ViewStyle => ({
    paddingTop: top,
    paddingRight: right ?? top,
    paddingBottom: bottom ?? top,
    paddingLeft: left ?? right ?? top,
});

// Margin uniforme
export const createMargin = (
    top: number,
    right?: number,
    bottom?: number,
    left?: number
): ViewStyle => ({
    marginTop: top,
    marginRight: right ?? top,
    marginBottom: bottom ?? top,
    marginLeft: left ?? right ?? top,
});

