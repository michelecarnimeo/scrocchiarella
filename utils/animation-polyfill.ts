/**
 * Polyfill per risolvere problemi con Animated in react-native-web
 * Previene errori "stopTracking" e altri problemi di lifecycle
 */

import { Animated, Platform } from 'react-native';

let isPatched = false;

export const patchAnimatedForWeb = () => {
  // Applica il patch SOLO su web
  if (Platform.OS !== 'web') {
    // Su mobile non fare nulla
    return;
  }
  
  if (isPatched) {
    // Già applicato
    return;
  }

  console.log('[Animation Polyfill] Applying web-specific patches...');

  // Patcha il metodo start per gestire meglio gli errori
  const originalAnimatedTiming = Animated.timing;
  const originalAnimatedSpring = Animated.spring;
  const originalAnimatedLoop = Animated.loop;

  // Wrapper sicuro per timing
  (Animated as any).timing = (value: Animated.Value | Animated.ValueXY, config: any) => {
    const animation = originalAnimatedTiming(value, config);
    const originalStart = animation.start.bind(animation);
    
    animation.start = (callback?: (result: Animated.EndResult) => void) => {
      try {
        originalStart((result) => {
          try {
            if (callback) {
              callback(result);
            }
          } catch (e) {
            console.warn('Animation callback error:', e);
          }
        });
      } catch (e) {
        console.warn('Animation start error:', e);
        if (callback) {
          callback({ finished: false });
        }
      }
    };
    
    return animation;
  };

  // Wrapper sicuro per spring
  (Animated as any).spring = (value: Animated.Value | Animated.ValueXY, config: any) => {
    const animation = originalAnimatedSpring(value, config);
    const originalStart = animation.start.bind(animation);
    
    animation.start = (callback?: (result: Animated.EndResult) => void) => {
      try {
        originalStart((result) => {
          try {
            if (callback) {
              callback(result);
            }
          } catch (e) {
            console.warn('Animation callback error:', e);
          }
        });
      } catch (e) {
        console.warn('Animation start error:', e);
        if (callback) {
          callback({ finished: false });
        }
      }
    };
    
    return animation;
  };

  // Wrapper sicuro per loop
  (Animated as any).loop = (animation: Animated.CompositeAnimation, config?: { iterations?: number }) => {
    const loopAnimation = originalAnimatedLoop(animation, config);
    const originalStart = loopAnimation.start.bind(loopAnimation);
    
    loopAnimation.start = (callback?: (result: Animated.EndResult) => void) => {
      try {
        originalStart((result) => {
          try {
            if (callback) {
              callback(result);
            }
          } catch (e) {
            console.warn('Loop animation callback error:', e);
          }
        });
      } catch (e) {
        console.warn('Loop animation start error:', e);
        if (callback) {
          callback({ finished: false });
        }
      }
    };
    
    return loopAnimation;
  };

  isPatched = true;
  console.log('[Animation Polyfill] Patched Animated API for react-native-web');
};

