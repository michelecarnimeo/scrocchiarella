import { Animated } from 'react-native';

/**
 * Wrapper sicuro per Animated.Value che gestisce correttamente il cleanup
 * Previene errori "stopTracking" in react-native-web
 */
export class SafeAnimatedValue {
  private value: Animated.Value;
  private _isActive = true;

  constructor(initialValue: number) {
    this.value = new Animated.Value(initialValue);
  }

  getValue(): Animated.Value {
    return this.value;
  }

  setValue(value: number): void {
    if (this._isActive) {
      try {
        this.value.setValue(value);
      } catch (e) {
        // Ignora errori se l'animazione non è più attiva
      }
    }
  }

  cleanup(): void {
    this._isActive = false;
    try {
      this.value.stopAnimation();
    } catch (e) {
      // Ignora errori durante il cleanup
    }
  }
}

/**
 * Wrapper sicuro per avviare animazioni con callback
 * Previene callback su componenti smontati
 */
export const safeStartAnimation = (
  animation: Animated.CompositeAnimation,
  callback?: (result: Animated.EndResult) => void,
  isMountedRef?: { current: boolean }
): void => {
  if (callback && isMountedRef) {
    animation.start((result) => {
      if (isMountedRef.current) {
        try {
          callback(result);
        } catch (e) {
          console.warn('Animation callback error:', e);
        }
      }
    });
  } else if (callback) {
    animation.start((result) => {
      try {
        callback(result);
      } catch (e) {
        console.warn('Animation callback error:', e);
      }
    });
  } else {
    animation.start();
  }
};

/**
 * Wrapper sicuro per fermare animazioni
 */
export const safeStopAnimation = (
  animation: Animated.CompositeAnimation | Animated.Value | null | undefined
): void => {
  if (!animation) return;
  
  try {
    if ('stop' in animation) {
      animation.stop();
    } else if ('stopAnimation' in animation) {
      animation.stopAnimation();
    }
  } catch (e) {
    // Ignora errori durante lo stop
  }
};

/**
 * Hook helper per creare un valore animato con cleanup automatico
 */
export const createSafeAnimatedValue = (initialValue: number): SafeAnimatedValue => {
  return new SafeAnimatedValue(initialValue);
};
