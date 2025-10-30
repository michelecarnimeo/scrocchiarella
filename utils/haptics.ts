import * as Haptics from 'expo-haptics';

/**
 * Modulo Haptic Feedback per migliorare UX
 * Usa con parsimonia per non sovraccaricare!
 */

export const hapticFeedback = {
    // Feedback leggero per tap generici
    light: async () => {
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (error) {
            // Fallback silenzioso se haptics non supportato
        }
    },

    // Feedback medio per azioni importanti
    medium: async () => {
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch (error) {
            // Fallback silenzioso
        }
    },

    // Feedback pesante per azioni critiche
    heavy: async () => {
        try {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch (error) {
            // Fallback silenzioso
        }
    },

    // Feedback di successo
    success: async () => {
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (error) {
            // Fallback silenzioso
        }
    },

    // Feedback di errore
    error: async () => {
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } catch (error) {
            // Fallback silenzioso
        }
    },

    // Feedback di warning
    warning: async () => {
        try {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        } catch (error) {
            // Fallback silenzioso
        }
    },

    // Selezione (per switch, picker)
    selection: async () => {
        try {
            await Haptics.selectionAsync();
        } catch (error) {
            // Fallback silenzioso
        }
    },
};

