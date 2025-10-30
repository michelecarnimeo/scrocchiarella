import { Animated, Platform } from 'react-native';

/**
 * Wrapper globale per proteggere tutte le animazioni su mobile
 * Previene errori "stopTracking" wrappando le funzioni factory
 */

let isPatched = false;

const wrapAnimation = (animation: any) => {
  if (!animation) return animation;

  const originalStop = animation.stop;
  const originalStart = animation.start;

  if (originalStop) {
    animation.stop = function() {
      try {
        return originalStop.call(this);
      } catch (e) {
        // Ignora silenziosamente errori di stopTracking
        const errorMsg = e instanceof Error ? e.message : String(e);
        if (!errorMsg.includes('stopTracking')) {
          console.warn('[Animation] Stop error:', e);
        }
      }
    };
  }

  if (originalStart) {
    animation.start = function(callback?: (result: Animated.EndResult) => void) {
      try {
        return originalStart.call(this, (result: Animated.EndResult) => {
          try {
            if (callback) {
              callback(result);
            }
          } catch (e) {
            // Ignora silenziosamente
          }
        });
      } catch (e) {
        // Ignora silenziosamente errori di stopTracking
        const errorMsg = e instanceof Error ? e.message : String(e);
        if (!errorMsg.includes('stopTracking')) {
          console.warn('[Animation] Start error:', e);
        }
        if (callback) {
          callback({ finished: false });
        }
      }
    };
  }

  return animation;
};

export const patchAnimatedForMobile = () => {
  if (isPatched || Platform.OS === 'web') {
    return;
  }

  console.log('[Animation Wrapper] Patching Animated for mobile...');

  // Wrapper per timing
  const originalTiming = Animated.timing;
  (Animated as any).timing = function(...args: any[]) {
    const animation = originalTiming.apply(this, args as any);
    return wrapAnimation(animation);
  };

  // Wrapper per spring
  const originalSpring = Animated.spring;
  (Animated as any).spring = function(...args: any[]) {
    const animation = originalSpring.apply(this, args as any);
    return wrapAnimation(animation);
  };

  // Wrapper per decay
  const originalDecay = Animated.decay;
  (Animated as any).decay = function(...args: any[]) {
    const animation = originalDecay.apply(this, args as any);
    return wrapAnimation(animation);
  };

  // Wrapper per sequence
  const originalSequence = Animated.sequence;
  (Animated as any).sequence = function(animations: any[]) {
    const animation = originalSequence(animations);
    return wrapAnimation(animation);
  };

  // Wrapper per parallel
  const originalParallel = Animated.parallel;
  (Animated as any).parallel = function(animations: any[], config?: any) {
    const animation = originalParallel(animations, config);
    return wrapAnimation(animation);
  };

  // Wrapper per loop
  const originalLoop = Animated.loop;
  (Animated as any).loop = function(animation: any, config?: any) {
    const loopAnimation = originalLoop(animation, config);
    return wrapAnimation(loopAnimation);
  };

  // Wrapper per stagger
  const originalStagger = Animated.stagger;
  (Animated as any).stagger = function(delay: number, animations: any[]) {
    const animation = originalStagger(delay, animations);
    return wrapAnimation(animation);
  };

  isPatched = true;
  console.log('[Animation Wrapper] Mobile animations patched successfully');
};

