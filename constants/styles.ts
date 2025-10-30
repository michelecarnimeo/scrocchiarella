import { StyleSheet } from 'react-native';

// Spacing System
export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
};

// Border Radius
export const borderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    round: 30,
    circle: 999,
};

// Font Sizes
export const fontSize = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 28,
    huge: 32,
};

// Font Weights
export const fontWeight = {
    regular: '400' as const,
    medium: '600' as const,
    bold: '700' as const,
    black: '900' as const,
};

// Shadow Presets
export const shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 12,
    },
};

// Text Shadow
export const textShadow = {
    sm: {
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    md: {
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    lg: {
        textShadowColor: 'rgba(0, 0, 0, 0.4)',
        textShadowOffset: { width: 0, height: 3 },
        textShadowRadius: 6,
    },
};

// Glassmorphism Styles Generator
export const createGlassStyle = (
    background: string = 'rgba(255, 255, 255, 0.2)',
    border: string = 'rgba(255, 255, 255, 0.35)',
    radius: number = borderRadius.lg
) => ({
    backgroundColor: background,
    borderWidth: 1.5,
    borderColor: border,
    borderRadius: radius,
    overflow: 'hidden' as const,
});

// Common Glass Variants
export const glassStyles = {
    light: createGlassStyle('rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.35)'),
    lighter: createGlassStyle('rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.3)'),
    dark: createGlassStyle('rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.2)'),
    darker: createGlassStyle('rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.15)'),
};

// Common Layout Styles
export const commonStyles = StyleSheet.create({
    container: {
        flex: 1,
        padding: spacing.lg,
    },
    
    // Headers
    headerBlur: {
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.lg,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        overflow: 'hidden',
    },
    
    // Sections/Cards
    section: {
        marginHorizontal: 4,
        marginBottom: spacing.xxl,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        ...shadows.md,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.35)',
    },
    
    card: {
        marginBottom: spacing.lg,
        marginHorizontal: 4,
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        ...shadows.lg,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.35)',
        overflow: 'hidden',
    },
    
    // Typography (usa themed.text per colori e themed.textShadow per ombre dinamiche)
    title: {
        fontSize: fontSize.xxxl,
        fontWeight: fontWeight.black,
        textAlign: 'center',
        letterSpacing: 1.5,
        fontFamily: 'System',
    },
    
    subtitle: {
        fontSize: fontSize.xxl,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
    },
    
    bodyText: {
        fontSize: fontSize.md,
        fontFamily: 'System',
    },
    
    secondaryText: {
        fontSize: fontSize.md,
        fontFamily: 'System',
    },
    
    sectionTitle: {
        fontSize: fontSize.sm,
        fontWeight: fontWeight.bold,
        textTransform: 'uppercase',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.lg,
        paddingBottom: spacing.sm,
        letterSpacing: 0.5,
        fontFamily: 'System',
        opacity: 0.8,
    },
    
    // Buttons
    button: {
        padding: spacing.md,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    
    buttonText: {
        fontSize: fontSize.md,
        fontWeight: fontWeight.bold,
        color: '#fff',
        fontFamily: 'System',
        ...textShadow.sm,
    },
    
    // List Items
    listItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    },
    
    // Flex Helpers
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    
    rowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});

// Animation Durations
export const duration = {
    fast: 150,
    normal: 250,
    slow: 350,
};

