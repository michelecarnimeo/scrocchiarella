import { Animated, Platform } from 'react-native';

/**
 * Configurazione animazioni ottimizzata per evitare bug di React Native Web
 * Su web, le animazioni sono molto ridotte per evitare crash
 */

const IS_WEB = Platform.OS === 'web';

export const AnimationConfig = {
  // Durate ridotte su web per evitare problemi
  duration: {
    instant: IS_WEB ? 1 : 100,
    fast: IS_WEB ? 1 : 200,
    normal: IS_WEB ? 1 : 300,
    slow: IS_WEB ? 1 : 500,
  },
  
  // Spring config ridotta su web
  spring: {
    light: {
      tension: IS_WEB ? 500 : 100,
      friction: IS_WEB ? 50 : 8,
    },
    medium: {
      tension: IS_WEB ? 500 : 80,
      friction: IS_WEB ? 40 : 10,
    },
    heavy: {
      tension: IS_WEB ? 500 : 40,
      friction: IS_WEB ? 40 : 12,
    },
  },
};

/**
 * Esegue un'animazione in modo sicuro, con durata ridotta su web
 */
export function safeAnimate(
  animation: Animated.CompositeAnimation,
  callback?: (result: Animated.EndResult) => void
): Animated.CompositeAnimation {
  if (IS_WEB) {
    // Su web, esegui l'animazione immediatamente e chiama il callback
    setTimeout(() => {
      if (callback) {
        callback({ finished: true });
      }
    }, 10);
  } else {
    // Su mobile, esegui normalmente
    try {
      animation.start(callback);
    } catch (e) {
      console.warn('[safeAnimate] Animation error:', e);
      if (callback) {
        callback({ finished: false });
      }
    }
  }
  
  return animation;
}

/**
 * Crea un timing animation sicuro
 */
export function safeTiming(
  value: Animated.Value | Animated.ValueXY,
  config: Animated.TimingAnimationConfig
): Animated.CompositeAnimation {
  if (IS_WEB) {
    // Su web, imposta il valore finale immediatamente
    return Animated.timing(value, {
      ...config,
      duration: 1,
      useNativeDriver: true,
    });
  }
  
  return Animated.timing(value, config);
}

/**
 * Crea un spring animation sicuro
 */
export function safeSpring(
  value: Animated.Value | Animated.ValueXY,
  config: Animated.SpringAnimationConfig
): Animated.CompositeAnimation {
  if (IS_WEB) {
    // Su web, usa timing molto veloce invece di spring
    return Animated.timing(value, {
      toValue: config.toValue as number,
      duration: 1,
      useNativeDriver: config.useNativeDriver ?? true,
    });
  }
  
  return Animated.spring(value, config);
}

/**
 * Crea un loop animation sicuro (solo su mobile)
 */
export function safeLoop(
  animation: Animated.CompositeAnimation
): Animated.CompositeAnimation {
  if (IS_WEB) {
    // Su web, non eseguire loop
    return animation;
  }
  
  return Animated.loop(animation);
}

/**
 * Stop sicuro di un'animazione
 */
export function safeStop(animation: Animated.CompositeAnimation | null | undefined): void {
  if (!animation) return;
  
  try {
    animation.stop();
  } catch (e) {
    // Ignora errori
  }
}

