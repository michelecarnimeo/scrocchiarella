import { BlurView } from 'expo-blur';
import React from 'react';
import { Platform, View, ViewStyle } from 'react-native';

interface PlatformGlassProps {
    intensity?: number;
    tint?: 'light' | 'dark' | 'default' | 'extraLight';
    style?: ViewStyle | ViewStyle[];
    children: React.ReactNode;
}

/**
 * Componente glassmorphism cross-platform
 * - iOS: Usa BlurView nativo per effetto vetro
 * - Android: Usa background semi-trasparente con più opacità (BlurView su Android non funziona bene)
 */
export const PlatformGlass: React.FC<PlatformGlassProps> = ({
    intensity = 60,
    tint = 'default',
    style,
    children,
}) => {
    if (Platform.OS === 'ios') {
        // iOS: BlurView nativo
        return (
            <BlurView intensity={intensity} tint={tint} style={style}>
                {children}
            </BlurView>
        );
    }

    // Android: Background semi-trasparente con più opacità
    // Estrai backgroundColor e altri stili dall'array/oggetto style
    const flatStyle = Array.isArray(style) 
        ? Object.assign({}, ...style) 
        : (style || {});

    // Crea uno sfondo più opaco per Android
    const androidBackground = getAndroidBackground(flatStyle.backgroundColor as string | undefined, tint);

    return (
        <View
            style={[
                style,
                {
                    backgroundColor: androidBackground,
                    // Aggiungi un leggero sfondo sfumato per simulare profondità
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 4,
                },
            ]}
        >
            {/* Layer aggiuntivo per simulare glassmorphism */}
            <View
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: tint === 'dark' 
                        ? 'rgba(0, 0, 0, 0.08)' 
                        : 'rgba(255, 255, 255, 0.12)',
                    pointerEvents: 'none',
                }}
            />
            {children}
        </View>
    );
};

/**
 * Converte il background semi-trasparente in uno più opaco per Android
 */
function getAndroidBackground(backgroundColor: string | undefined, tint: string): string {
    if (!backgroundColor) {
        // Default basato sul tint
        return tint === 'dark' 
            ? 'rgba(30, 20, 15, 0.92)' 
            : 'rgba(250, 248, 245, 0.95)';
    }

    // Estrai i valori RGBA se presenti
    const rgbaMatch = backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    
    if (rgbaMatch) {
        const [, r, g, b, a] = rgbaMatch;
        const alpha = a ? parseFloat(a) : 1;
        
        // Aumenta l'opacità per Android (minimo 0.85)
        const newAlpha = Math.max(0.85, Math.min(1, alpha + 0.25));
        
        return `rgba(${r}, ${g}, ${b}, ${newAlpha})`;
    }

    return backgroundColor;
}

