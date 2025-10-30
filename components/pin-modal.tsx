import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Easing,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { hapticFeedback } from '../utils/haptics';
import { useTavolo } from './tavolo-context';
import { useThemedStyles } from './theme-context';

interface PinModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({ visible, onClose, onSuccess }) => {
  const themed = useThemedStyles();
  const { loginRistoratore } = useTavolo();
  const [pin, setPin] = useState('');

  // ==========================================
  // ANIMAZIONI
  // ==========================================
  
  // 1. Modal scale in/out
  const modalScaleAnim = useRef(new Animated.Value(0)).current;
  
  // 2. Pin dots pop quando aggiunto un numero
  const dotAnimations = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;
  
  // 3. Shake animation per errore
  const shakeAnim = useRef(new Animated.Value(0)).current;
  
  // 4. Number button press animation
  const buttonPressAnimations = useRef(
    Array.from({ length: 10 }, () => new Animated.Value(1))
  ).current;
  
  // 5. Icon rotation/bounce
  const iconBounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let isMounted = true;
    let entranceAnimation: Animated.CompositeAnimation | null = null;
    let bounceAnimation: Animated.CompositeAnimation | null = null;
    let exitAnimation: Animated.CompositeAnimation | null = null;

    if (visible) {
      // Reset
      try {
        if (isMounted) {
          modalScaleAnim.setValue(0);
          shakeAnim.setValue(0);
          iconBounceAnim.setValue(0);
        }
      } catch (e) {
        // Ignora errori
      }

      // Modal entrance
      entranceAnimation = Animated.spring(modalScaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      });
      entranceAnimation.start();

      // Icon bounce loop
      bounceAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(iconBounceAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(iconBounceAnim, {
            toValue: 0,
            duration: 1000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      bounceAnimation.start();
    } else {
      // Modal exit
      exitAnimation = Animated.timing(modalScaleAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      });
      exitAnimation.start();
    }

    return () => {
      isMounted = false;
      if (entranceAnimation) entranceAnimation.stop();
      if (bounceAnimation) bounceAnimation.stop();
      if (exitAnimation) exitAnimation.stop();
    };
  }, [visible]);

  // Dot pop quando aggiunto numero
  useEffect(() => {
    let isMounted = true;
    let dotAnimation: Animated.CompositeAnimation | null = null;
    if (pin.length > 0 && pin.length <= 4) {
      const index = pin.length - 1;
      try {
        if (isMounted) {
          dotAnimations[index].setValue(0);
        }
      } catch (e) {
        // Ignora errori
      }
      dotAnimation = Animated.spring(dotAnimations[index], {
        toValue: 1,
        friction: 4,
        tension: 100,
        useNativeDriver: true,
      });
      dotAnimation.start();
    }

    return () => {
      isMounted = false;
      if (dotAnimation) dotAnimation.stop();
    };
  }, [pin]);

  const triggerShake = () => {
    try {
      shakeAnim.setValue(0);
    } catch (e) {
      // Ignora errori
    }
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const animateButtonPress = (index: number) => {
    Animated.sequence([
      Animated.timing(buttonPressAnimations[index], {
        toValue: 0.85,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(buttonPressAnimations[index], {
        toValue: 1,
        friction: 4,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSubmit = () => {
    if (loginRistoratore(pin)) {
      hapticFeedback.success();
      setPin('');
      onSuccess();
    } else {
      hapticFeedback.error();
      triggerShake();
      Alert.alert('❌ PIN Errato', 'Il PIN inserito non è valido.', [
        {
          text: 'Riprova',
          onPress: () => {
            setPin('');
            // Reset dot animations
            try {
              dotAnimations.forEach(anim => anim.setValue(1));
            } catch (e) {
              // Ignora errori
            }
          },
        },
      ]);
    }
  };

  const handleNumberPress = (num: string, index: number) => {
    if (pin.length < 4) {
      hapticFeedback.light();
      animateButtonPress(index);
      setPin(pin + num);
    }
  };

  const handleDelete = () => {
    hapticFeedback.light();
    setPin(pin.slice(0, -1));
  };

  const handleCancel = () => {
    setPin('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleCancel}
        />

        <Animated.View 
          style={[
            styles.modalContainer,
            {
              transform: [
                { scale: modalScaleAnim },
                { translateX: shakeAnim },
              ],
              opacity: modalScaleAnim,
            },
          ]}
        >
          <LinearGradient
            colors={themed.isDark ? (['#2d2d2d', '#1a1a1a'] as const) : (['#ffffff', '#f5f5f5'] as const)}
            style={styles.modalContent}
          >
            <BlurView
              intensity={themed.glass.blur}
              tint={themed.blurTint}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.content}>
              {/* Header */}
              <View style={styles.header}>
                <Animated.Text 
                  style={[
                    styles.icon, 
                    { 
                      color: themed.accent.primary,
                      transform: [
                        {
                          rotate: iconBounceAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['-5deg', '5deg'],
                          }),
                        },
                        {
                          scale: iconBounceAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 1.1],
                          }),
                        },
                      ],
                    }
                  ]}
                >
                  🔒
                </Animated.Text>
                <Text style={[styles.title, { color: themed.text.primary }]}>
                  Pannello Ristoratore
                </Text>
                <Text style={[styles.subtitle, { color: themed.text.tertiary }]}>
                  Inserisci il PIN di accesso
                </Text>
              </View>

              {/* Pin Display */}
              <View style={styles.pinDisplay}>
                {[0, 1, 2, 3].map((index) => (
                  <Animated.View
                    key={index}
                    style={[
                      styles.pinDot,
                      {
                        backgroundColor:
                          pin.length > index ? themed.accent.primary : 'transparent',
                        borderColor: themed.accent.primary,
                        transform: [{ scale: dotAnimations[index] }],
                      },
                    ]}
                  />
                ))}
              </View>

              {/* Number Pad */}
              <View style={styles.numpad}>
                {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']].map(
                  (row, rowIndex) => (
                    <View key={rowIndex} style={styles.numpadRow}>
                      {row.map((num, colIndex) => {
                        if (num === '') {
                          return <View key={colIndex} style={styles.numpadButton} />;
                        }

                        if (num === '⌫') {
                          return (
                            <TouchableOpacity
                              key={colIndex}
                              activeOpacity={0.8}
                              style={[
                                styles.numpadButton,
                                {
                                  backgroundColor: themed.isDark
                                    ? 'rgba(255,255,255,0.1)'
                                    : 'rgba(0,0,0,0.05)',
                                },
                              ]}
                              onPress={handleDelete}
                            >
                              <Text style={[styles.numpadText, { color: themed.text.primary }]}>
                                {num}
                              </Text>
                            </TouchableOpacity>
                          );
                        }

                        const buttonIndex = parseInt(num);
                        return (
                          <Animated.View
                            key={colIndex}
                            style={{
                              transform: [{ scale: buttonPressAnimations[buttonIndex] }],
                            }}
                          >
                            <TouchableOpacity
                              activeOpacity={0.8}
                              style={[
                                styles.numpadButton,
                                {
                                  backgroundColor: themed.isDark
                                    ? 'rgba(255,255,255,0.1)'
                                    : 'rgba(0,0,0,0.05)',
                                },
                              ]}
                              onPress={() => handleNumberPress(num, buttonIndex)}
                            >
                              <Text style={[styles.numpadText, { color: themed.text.primary }]}>
                                {num}
                              </Text>
                            </TouchableOpacity>
                          </Animated.View>
                        );
                      })}
                    </View>
                  )
                )}
              </View>

              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    {
                      backgroundColor: pin.length === 4 ? themed.accent.primary : '#666',
                      opacity: pin.length === 4 ? 1 : 0.5,
                    },
                  ]}
                  onPress={handleSubmit}
                  disabled={pin.length !== 4}
                >
                  <Text style={styles.submitButtonText}>Accedi</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                  <Text style={[styles.cancelButtonText, { color: themed.text.secondary }]}>
                    Annulla
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Hint */}
              <Text style={[styles.hint, { color: themed.text.tertiary }]}>
                💡 PIN predefinito: 1234
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 15,
  },
  modalContent: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  icon: {
    fontSize: 50,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 6,
    fontFamily: 'System',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'System',
  },
  pinDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 30,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  numpad: {
    marginBottom: 24,
  },
  numpadRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 12,
  },
  numpadButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  numpadText: {
    fontSize: 26,
    fontWeight: '600',
    fontFamily: 'System',
  },
  actions: {
    gap: 12,
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'System',
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
    fontFamily: 'System',
  },
});


