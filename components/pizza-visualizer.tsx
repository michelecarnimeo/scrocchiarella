import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { borderRadius, spacing } from '../constants/styles';
import { ConfettiBurst } from './confetti-burst';
import { useThemedStyles } from './theme-context';

interface Ingrediente {
  id: number;
  nome: string;
  emoji: string;
}

interface PizzaVisualizerProps {
  pizzaImage?: string;
  ingredientiSelezionati: Ingrediente[];
  pizzaNome: string;
}

export const PizzaVisualizer: React.FC<PizzaVisualizerProps> = ({
  pizzaImage,
  ingredientiSelezionati,
  pizzaNome,
}) => {
  const themed = useThemedStyles();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const [showConfetti, setShowConfetti] = useState(false);
  const previousCount = useRef(ingredientiSelezionati.length);

  useEffect(() => {
    let isMounted = true;
    // Mostra confetti solo quando si aggiunge un ingrediente (non quando si rimuove)
    let confettiTimer: NodeJS.Timeout | null = null;
    if (ingredientiSelezionati.length > previousCount.current && ingredientiSelezionati.length > 0) {
      setShowConfetti(true);
      confettiTimer = setTimeout(() => {
        if (isMounted) setShowConfetti(false);
      }, 600);
    }
    previousCount.current = ingredientiSelezionati.length;
    
    // Animazione pulse + glow quando cambiano gli ingredienti
    let animation: Animated.CompositeAnimation | null = null;
    if (ingredientiSelezionati.length > 0) {
      animation = Animated.parallel([
        Animated.sequence([
          Animated.spring(pulseAnim, {
            toValue: 1.12,
            tension: 100,
            friction: 3,
            useNativeDriver: true,
          }),
          Animated.spring(pulseAnim, {
            toValue: 1,
            tension: 120,
            friction: 8,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 400,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
      ]);
      animation.start(({ finished }) => {
        if (finished && isMounted) {
          try {
            rotateAnim.setValue(0);
          } catch (e) {
            // Ignora errori se il componente è stato smontato
          }
        }
      });
    }

    return () => {
      isMounted = false;
      if (confettiTimer) clearTimeout(confettiTimer);
      if (animation) animation.stop();
    };
  }, [ingredientiSelezionati.length]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '5deg'],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.6],
  });

  return (
    <View style={styles.container}>
      {/* Pizza Image Container */}
      <BlurView
        intensity={themed.glass.blur}
        tint={themed.blurTint}
        style={[
          styles.pizzaContainer,
          {
            backgroundColor: themed.glass.background,
            borderColor: themed.glass.border,
          },
        ]}
      >
        {/* Confetti Burst */}
        <ConfettiBurst show={showConfetti} />

        {/* Glow Effect */}
        <Animated.View
          style={[
            styles.glowEffect,
            {
              opacity: glowOpacity,
              backgroundColor: themed.accent.primary,
            },
          ]}
        />

        <Animated.View
          style={[
            styles.pizzaImageWrapper,
            {
              transform: [{ scale: pulseAnim }, { rotate: rotation }],
            },
          ]}
        >
          {pizzaImage ? (
            <Image
              source={{ uri: pizzaImage }}
              style={styles.pizzaImage}
              contentFit="cover"
              transition={300}
              placeholder={require('../assets/images/partial-react-logo.png')}
            />
          ) : (
            <View style={[styles.pizzaPlaceholder, { backgroundColor: themed.accent.primary + '20' }]}>
              <Text style={{ fontSize: 80 }}>🍕</Text>
            </View>
          )}

          {/* Overlay Ingredienti Fluttuanti */}
          {ingredientiSelezionati.length > 0 && (
            <View style={styles.overlayContainer}>
              {ingredientiSelezionati.slice(0, 6).map((ing, index) => (
                <IngredientFloatingIcon
                  key={`${ing.id}-${index}`}
                  emoji={ing.emoji}
                  index={index}
                  total={Math.min(ingredientiSelezionati.length, 6)}
                />
              ))}
              {ingredientiSelezionati.length > 6 && (
                <View style={[styles.moreIndicator, { backgroundColor: themed.accent.primary }]}>
                  <Text style={styles.moreText}>+{ingredientiSelezionati.length - 6}</Text>
                </View>
              )}
            </View>
          )}
        </Animated.View>

        {/* Nome Pizza */}
        <BlurView
          intensity={40}
          tint={themed.blurTint}
          style={[
            styles.nameTag,
            {
              backgroundColor: themed.glass.background,
              borderColor: themed.glass.border,
            },
          ]}
        >
          <Text style={[styles.pizzaName, { color: themed.text.primary }]}>{pizzaNome}</Text>
        </BlurView>
      </BlurView>

      {/* Counter Ingredienti */}
      {ingredientiSelezionati.length > 0 && (
        <BlurView
          intensity={60}
          tint={themed.blurTint}
          style={[
            styles.counterBadge,
            {
              backgroundColor: themed.accent.primary + '90',
              borderColor: themed.accent.primary,
            },
          ]}
        >
          <Text style={styles.counterEmoji}>✨</Text>
          <Text style={styles.counterText}>
            {ingredientiSelezionati.length} {ingredientiSelezionati.length === 1 ? 'Extra' : 'Extras'}
          </Text>
        </BlurView>
      )}
    </View>
  );
};

// Componente per icone ingredienti fluttuanti
interface IngredientFloatingIconProps {
  emoji: string;
  index: number;
  total: number;
}

const IngredientFloatingIcon: React.FC<IngredientFloatingIconProps> = ({ emoji, index, total }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animazione di entrata scaglionata con bounce
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 100,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.3,
          delay: index * 100,
          tension: 80,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Animazione continua di floating
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: 1,
          duration: 1500 + index * 200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 1500 + index * 200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const bounceTranslate = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  // Posiziona le icone in cerchio attorno alla pizza
  const angle = (index / total) * Math.PI * 2;
  const radius = 85;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;

  return (
    <Animated.View
      style={[
        styles.floatingIcon,
        {
          transform: [
            { translateX: x }, 
            { translateY: y }, 
            { translateY: bounceTranslate },
            { scale: scaleAnim },
          ],
          opacity: fadeAnim,
        },
      ]}
    >
      <Text style={styles.floatingEmoji}>{emoji}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  pizzaContainer: {
    width: 280,
    height: 280,
    borderRadius: borderRadius.full,
    borderWidth: 3,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 15,
    overflow: 'visible',
  },
  glowEffect: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0,
    shadowColor: '#ff8c42',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 20,
  },
  pizzaImageWrapper: {
    width: 240,
    height: 240,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    position: 'relative',
  },
  pizzaImage: {
    width: '100%',
    height: '100%',
  },
  pizzaPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: borderRadius.full,
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingIcon: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ff8c42',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 2.5,
    borderColor: 'rgba(255, 140, 66, 0.4)',
  },
  floatingEmoji: {
    fontSize: 24,
  },
  moreIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  moreText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2d1e14',
    fontFamily: 'System',
  },
  nameTag: {
    position: 'absolute',
    bottom: -12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xl,
    borderWidth: 2,
  },
  pizzaName: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  counterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    marginTop: spacing.lg,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  counterEmoji: {
    fontSize: 18,
  },
  counterText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2d1e14',
    fontFamily: 'System',
  },
});

