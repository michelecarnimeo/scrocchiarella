import { BlurView } from 'expo-blur';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { borderRadius, fontSize, fontWeight, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { Ingrediente } from './ingredient-selector';
import { useThemedStyles } from './theme-context';

interface PizzaSummaryProps {
  prezzoBase: number;
  ingredientiSelezionati: Ingrediente[];
  quantita: number;
  onQuantitaChange: (nuovaQuantita: number) => void;
  onAddToCart: () => void;
}

export const PizzaSummary: React.FC<PizzaSummaryProps> = ({
  prezzoBase,
  ingredientiSelezionati,
  quantita,
  onQuantitaChange,
  onAddToCart,
}) => {
  const themed = useThemedStyles();

  // Animazioni
  const totalSlideAnim = useRef(new Animated.Value(0)).current;
  const totalOpacityAnim = useRef(new Animated.Value(1)).current;
  const buttonPulseAnim = useRef(new Animated.Value(1)).current;
  const quantityScaleAnim = useRef(new Animated.Value(1)).current;

  // Calcola prezzo extras
  const prezzoExtras = ingredientiSelezionati.reduce((sum, ing) => sum + ing.prezzo, 0);
  const prezzoTotalePerPizza = prezzoBase + prezzoExtras;
  const prezzoTotale = prezzoTotalePerPizza * quantita;

  // Animazione quando cambia il prezzo totale
  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(totalSlideAnim, {
          toValue: -10,
          duration: 150,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(totalOpacityAnim, {
          toValue: 0.3,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(totalSlideAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(totalOpacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [prezzoTotalePerPizza]);

  // Animazione quando cambia la quantità
  useEffect(() => {
    Animated.sequence([
      Animated.spring(quantityScaleAnim, {
        toValue: 1.3,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.spring(quantityScaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, [quantita]);

  // Animazione continua del pulsante "Aggiungi al Carrello"
  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulseAnim, {
          toValue: 1.03,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(buttonPulseAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();

    return () => pulseAnimation.stop();
  }, []);

  const handleDecrementa = () => {
    if (quantita > 1) {
      hapticFeedback.light();
      onQuantitaChange(quantita - 1);
    }
  };

  const handleIncrementa = () => {
    hapticFeedback.light();
    onQuantitaChange(quantita + 1);
  };

  const handleAddToCart = () => {
    hapticFeedback.medium();
    onAddToCart();
  };

  return (
    <View style={styles.container}>
      {/* Sommario Ingredienti */}
      {ingredientiSelezionati.length > 0 && (
        <BlurView
          intensity={themed.glass.blur}
          tint={themed.blurTint}
          style={[
            styles.summaryBox,
            {
              backgroundColor: themed.glass.background,
              borderColor: themed.glass.border,
            },
          ]}
        >
          <Text style={[styles.summaryTitle, { color: themed.text.primary }]}>
            ✨ Extras Aggiunti
          </Text>
          <View style={styles.summaryList}>
            {ingredientiSelezionati.map((ing, index) => (
              <View key={`${ing.id}-${index}`} style={styles.summaryItem}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flex: 1 }}>
                  <Text style={styles.summaryEmoji}>{ing.emoji}</Text>
                  <Text style={[styles.summaryItemName, { color: themed.text.secondary }]}>
                    {ing.nome}
                  </Text>
                </View>
                <Text style={[styles.summaryItemPrice, { color: themed.accent.primary }]}>
                  +€ {ing.prezzo.toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        </BlurView>
      )}

      {/* Breakdown Prezzo */}
      <BlurView
        intensity={themed.glass.blur}
        tint={themed.blurTint}
        style={[
          styles.priceBreakdown,
          {
            backgroundColor: themed.glass.background,
            borderColor: themed.glass.border,
          },
        ]}
      >
        <View style={styles.priceRow}>
          <Text style={[styles.priceLabel, { color: themed.text.secondary }]}>Prezzo base</Text>
          <Text style={[styles.priceValue, { color: themed.text.primary }]}>
            € {prezzoBase.toFixed(2)}
          </Text>
        </View>

        {prezzoExtras > 0 && (
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: themed.text.secondary }]}>
              Extras ({ingredientiSelezionati.length})
            </Text>
            <Text style={[styles.priceValue, { color: themed.accent.primary }]}>
              +€ {prezzoExtras.toFixed(2)}
            </Text>
          </View>
        )}

        <View style={[styles.divider, { backgroundColor: themed.glass.border }]} />

        <View style={styles.priceRow}>
          <Text style={[styles.priceLabelTotal, { color: themed.text.primary }]}>
            Totale per pizza
          </Text>
          <Animated.Text 
            style={[
              styles.priceValueTotal, 
              { 
                color: themed.accent.secondary,
                transform: [{ translateY: totalSlideAnim }],
                opacity: totalOpacityAnim,
              }
            ]}
          >
            € {prezzoTotalePerPizza.toFixed(2)}
          </Animated.Text>
        </View>
      </BlurView>

      {/* Selettore Quantità */}
      <View style={styles.quantitySection}>
        <Text style={[styles.quantityLabel, { color: themed.text.primary }]}>Quantità</Text>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            onPress={handleDecrementa}
            disabled={quantita <= 1}
            style={[
              styles.quantityButton,
              {
                backgroundColor: quantita <= 1 ? themed.glass.background : themed.accent.primary,
                borderColor: themed.glass.border,
                opacity: quantita <= 1 ? 0.5 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.quantityButtonText,
                { color: quantita <= 1 ? themed.text.tertiary : '#2d1e14' },
              ]}
            >
              −
            </Text>
          </TouchableOpacity>

          <Animated.View
            style={{
              transform: [{ scale: quantityScaleAnim }],
            }}
          >
            <BlurView
              intensity={themed.glass.blur}
              tint={themed.blurTint}
              style={[
                styles.quantityDisplay,
                {
                  backgroundColor: themed.glass.background,
                  borderColor: themed.glass.border,
                },
              ]}
            >
              <Text style={[styles.quantityValue, { color: themed.text.primary }]}>{quantita}</Text>
            </BlurView>
          </Animated.View>

          <TouchableOpacity
            onPress={handleIncrementa}
            style={[
              styles.quantityButton,
              {
                backgroundColor: themed.accent.primary,
                borderColor: themed.glass.border,
              },
            ]}
          >
            <Text style={[styles.quantityButtonText, { color: '#2d1e14' }]}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pulsante Aggiungi al Carrello */}
      <Animated.View
        style={{
          transform: [{ scale: buttonPulseAnim }],
        }}
      >
        <TouchableOpacity
          onPress={handleAddToCart}
          activeOpacity={0.8}
          style={[
            styles.addToCartButton,
            {
              backgroundColor: themed.accent.primary,
              borderColor: themed.accent.secondary,
            },
          ]}
        >
          <View style={styles.addToCartContent}>
            <Text style={styles.addToCartIcon}>🛒</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.addToCartText}>Aggiungi al Carrello</Text>
              <Text style={styles.addToCartQuantity}>
                {quantita} {quantita === 1 ? 'pizza' : 'pizze'}
              </Text>
            </View>
            <Text style={styles.addToCartPrice}>€ {prezzoTotale.toFixed(2)}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  summaryBox: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
  },
  summaryTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    fontFamily: 'System',
    marginBottom: spacing.md,
  },
  summaryList: {
    gap: spacing.sm,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryEmoji: {
    fontSize: 16,
  },
  summaryItemName: {
    fontSize: fontSize.sm,
    fontFamily: 'System',
  },
  summaryItemPrice: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
    fontFamily: 'System',
  },
  priceBreakdown: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
    gap: spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: fontSize.md,
    fontFamily: 'System',
  },
  priceValue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    fontFamily: 'System',
  },
  divider: {
    height: 1.5,
    marginVertical: spacing.xs,
  },
  priceLabelTotal: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    fontFamily: 'System',
  },
  priceValueTotal: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    fontFamily: 'System',
  },
  quantitySection: {
    alignItems: 'center',
    gap: spacing.md,
  },
  quantityLabel: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    fontFamily: 'System',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  quantityButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  quantityButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  quantityDisplay: {
    width: 80,
    height: 48,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityValue: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    fontFamily: 'System',
  },
  addToCartButton: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  addToCartContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  addToCartIcon: {
    fontSize: 28,
  },
  addToCartText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    color: '#2d1e14',
    fontFamily: 'System',
  },
  addToCartQuantity: {
    fontSize: fontSize.sm,
    color: '#2d1e14',
    opacity: 0.8,
    fontFamily: 'System',
  },
  addToCartPrice: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    color: '#2d1e14',
    fontFamily: 'System',
  },
});

