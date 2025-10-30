import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Hook per animazione di fade-in (ispirato alla dinamicità di Mastrociccio)
 */
export const useFadeIn = (duration: number = 600, delay: number = 0) => {
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.timing(opacity, {
            toValue: 1,
            duration,
            delay,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        });
        animation.start();

        return () => {
            animation.stop();
        };
    }, []);

    return opacity;
};

/**
 * Hook per animazione di slide-up (dal basso verso l'alto)
 */
export const useSlideUp = (duration: number = 600, delay: number = 0, distance: number = 50) => {
    const translateY = useRef(new Animated.Value(distance)).current;

    useEffect(() => {
        const animation = Animated.timing(translateY, {
            toValue: 0,
            duration,
            delay,
            easing: Easing.out(Easing.back(1.2)),  // Effetto bounce leggero
            useNativeDriver: true,
        });
        animation.start();

        return () => {
            animation.stop();
        };
    }, []);

    return translateY;
};

/**
 * Hook per animazione di scala (zoom-in)
 */
export const useScaleIn = (duration: number = 500, delay: number = 0) => {
    const scale = useRef(new Animated.Value(0.8)).current;

    useEffect(() => {
        const animation = Animated.spring(scale, {
            toValue: 1,
            friction: 6,
            tension: 40,
            delay,
            useNativeDriver: true,
        });
        animation.start();

        return () => {
            animation.stop();
        };
    }, []);

    return scale;
};

/**
 * Hook per animazione combinata (fade + slide)
 */
export const useFadeSlideIn = (duration: number = 600, delay: number = 0) => {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        const animation = Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration,
                delay,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: 0,
                duration,
                delay,
                easing: Easing.out(Easing.back(1.2)),
                useNativeDriver: true,
            }),
        ]);
        animation.start();

        return () => {
            animation.stop();
        };
    }, []);

    return { opacity, translateY };
};

/**
 * Animazione di pulsazione continua (per elementi interattivi)
 */
export const usePulse = (minScale: number = 0.95, maxScale: number = 1.05, duration: number = 1500) => {
    const scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(scale, {
                    toValue: maxScale,
                    duration: duration / 2,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(scale, {
                    toValue: minScale,
                    duration: duration / 2,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );
        
        animation.start();

        return () => {
            animation.stop();
        };
    }, [minScale, maxScale, duration]);

    return scale;
};

/**
 * Animazione di rotazione continua
 */
export const useRotate = (duration: number = 2000) => {
    const rotate = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.timing(rotate, {
                toValue: 1,
                duration,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );
        
        animation.start();

        return () => {
            animation.stop();
        };
    }, [duration]);

    return rotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });
};

/**
 * Hook per animazione di pressione (quando si preme un pulsante)
 */
export const usePressAnimation = () => {
    const scale = useRef(new Animated.Value(1)).current;

    const pressIn = () => {
        Animated.spring(scale, {
            toValue: 0.95,
            useNativeDriver: true,
        }).start();
    };

    const pressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            friction: 5,
            tension: 40,
            useNativeDriver: true,
        }).start();
    };

    return { scale, pressIn, pressOut };
};

/**
 * Animazione di shake (scuotimento) per errori o attenzione
 */
export const useShake = () => {
    const translateX = useRef(new Animated.Value(0)).current;

    const shake = () => {
        Animated.sequence([
            Animated.timing(translateX, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(translateX, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(translateX, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(translateX, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
    };

    return { translateX, shake };
};

/**
 * Preset di animazioni comuni
 */
export const AnimationPresets = {
    // Fade in veloce
    fastFadeIn: { duration: 300, delay: 0 },
    
    // Fade in normale
    normalFadeIn: { duration: 600, delay: 0 },
    
    // Fade in lento
    slowFadeIn: { duration: 1000, delay: 0 },
    
    // Slide up con fade
    cardEnter: { duration: 500, delay: 0, distance: 30 },
    
    // Scala con bounce
    buttonEnter: { duration: 400, delay: 0 },
};

