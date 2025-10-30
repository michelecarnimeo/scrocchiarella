import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { hapticFeedback } from '../utils/haptics';
import { useCarrello } from './carrello-context';
import { useThemedStyles } from './theme-context';

export const FloatingCartButton: React.FC = () => {
  const themed = useThemedStyles();
  const { carrello, totale } = useCarrello();
  const router = useRouter();
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const prevCount = useRef(carrello.length);

  // Animazione quando il numero cambia
  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    if (carrello.length > prevCount.current) {
      // Nuovo item aggiunto - bounce animation
      animation = Animated.sequence([
        Animated.spring(bounceAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 3,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 5,
        }),
      ]);
      animation.start();
    }
    prevCount.current = carrello.length;

    return () => {
      if (animation) animation.stop();
    };
  }, [carrello.length]);

  const handlePress = () => {
    hapticFeedback.medium();
    
    // Animazione press
    const animation = Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 5,
      }),
    ]);
    animation.start();

    router.push('/(tabs)/carrello');
  };

  if (carrello.length === 0) return null;

  const bounceInterpolate = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          transform: [
            { scale: scaleAnim },
            { translateY: bounceInterpolate }
          ],
        }
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handlePress}
      >
        <BlurView
          intensity={themed.glass.blur}
          tint={themed.blurTint}
          style={styles.button}
        >
          <LinearGradient
            colors={['#ff6b35', '#ff8c5a'] as const}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            {/* Badge numero items */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{carrello.length}</Text>
            </View>

            {/* Icon carrello */}
            <Text style={styles.icon}>🛒</Text>

            {/* Totale */}
            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>Totale</Text>
              <Text style={styles.price}>€{totale.toFixed(2)}</Text>
            </View>
          </LinearGradient>
        </BlurView>
      </TouchableOpacity>

      {/* Glow effect */}
      <View style={styles.glow} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    zIndex: 99999,
  },
  button: {
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 14,
  },
  badge: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: '#e74c3c',
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 10,
    zIndex: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  icon: {
    fontSize: 28,
  },
  priceContainer: {
    gap: 3,
  },
  priceLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'System',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  price: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  glow: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: 36,
    backgroundColor: '#ff6b35',
    opacity: 0.3,
    zIndex: -1,
  },
});

