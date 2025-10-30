import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useThemedStyles } from './theme-context';

interface CartToastProps {
  visible: boolean;
  itemName: string;
  itemCount: number;
  totalPrice: number;
  onHide: () => void;
}

export const CartToast: React.FC<CartToastProps> = ({ 
  visible, 
  itemName, 
  itemCount, 
  totalPrice,
  onHide 
}) => {
  const themed = useThemedStyles();
  const slideAnim = useRef(new Animated.Value(200)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    
    if (visible) {
      // Anima l'entrata
      animationRef.current = Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 8,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(100),
          Animated.spring(checkmarkScale, {
            toValue: 1,
            useNativeDriver: true,
            tension: 100,
            friction: 5,
          }),
        ]),
      ]);
      animationRef.current.start();

      // Auto-nascondi dopo 3 secondi
      const timer = setTimeout(() => {
        if (isMounted.current) {
          hideToast();
        }
      }, 3000);

      return () => {
        isMounted.current = false;
        clearTimeout(timer);
        if (animationRef.current) {
          try {
            animationRef.current.stop();
          } catch (e) {
            // Ignora errori se l'animazione è già terminata
          }
        }
      };
    } else {
      hideToast();
    }
  }, [visible]);

  const hideToast = () => {
    if (!isMounted.current) {
      onHide();
      return;
    }
    
    animationRef.current = Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 200,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]);
    try {
      animationRef.current.start(({ finished }) => {
        if (finished && isMounted.current) {
          try {
            checkmarkScale.setValue(0);
          } catch (e) {
            // Ignora errori
          }
        }
        if (isMounted.current) {
          onHide();
        }
      });
    } catch (e) {
      // Se fallisce, chiama comunque onHide
      if (isMounted.current) {
        onHide();
      }
    }
  };

  if (!visible) return null;

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        }
      ]}
    >
      <BlurView 
        intensity={themed.glass.blur * 1.5} 
        tint={themed.blurTint}
        style={styles.toastContainer}
      >
        <LinearGradient
          colors={['rgba(39, 174, 96, 0.15)', 'rgba(46, 204, 113, 0.1)'] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.content}>
          {/* Checkmark animato */}
          <Animated.View 
            style={[
              styles.checkmarkContainer,
              { transform: [{ scale: checkmarkScale }] }
            ]}
          >
            <LinearGradient
              colors={['#27ae60', '#2ecc71'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.checkmarkGradient}
            >
              <Text style={styles.checkmark}>✓</Text>
            </LinearGradient>
          </Animated.View>

          {/* Testo */}
          <View style={styles.textContainer}>
            <Text style={[styles.title, { color: themed.text.primary }]}>
              Aggiunto al carrello!
            </Text>
            <Text style={[styles.subtitle, { color: themed.text.secondary }]} numberOfLines={1}>
              {itemName}
            </Text>
          </View>

          {/* Info */}
          <View style={styles.infoContainer}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{itemCount}</Text>
            </View>
            <Text style={[styles.price, { color: themed.accent.secondary }]}>
              €{totalPrice.toFixed(2)}
            </Text>
          </View>
        </View>
      </BlurView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  toastContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(39, 174, 96, 0.3)',
    shadowColor: '#27ae60',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  checkmarkContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#27ae60',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  checkmarkGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'System',
  },
  infoContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  badge: {
    backgroundColor: '#ff6b35',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 28,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
});

