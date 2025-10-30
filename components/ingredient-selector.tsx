import { BlurView } from 'expo-blur';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { borderRadius, fontSize, fontWeight, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { useThemedStyles } from './theme-context';

export interface Ingrediente {
  id: number;
  nome: string;
  categoria: string;
  prezzo: number;
  emoji: string;
  disponibile: boolean;
}

interface IngredientSelectorProps {
  ingredienti: Ingrediente[];
  ingredientiSelezionati: number[];
  onToggleIngrediente: (ingredienteId: number) => void;
}

interface CategoriaInfo {
  id: string;
  nome: string;
  emoji: string;
  colore: string;
}

const CATEGORIE: CategoriaInfo[] = [
  { id: 'formaggi', nome: 'Formaggi', emoji: '🧀', colore: '#f39c12' },
  { id: 'carni', nome: 'Carni', emoji: '🥓', colore: '#e74c3c' },
  { id: 'verdure', nome: 'Verdure', emoji: '🌿', colore: '#2ecc71' },
  { id: 'condimenti', nome: 'Condimenti', emoji: '🌶️', colore: '#e67e22' },
  { id: 'speciali', nome: 'Speciali', emoji: '✨', colore: '#9b59b6' },
];

// Componente animato per singolo ingrediente
interface IngredienteAnimatoProps {
  ingrediente: Ingrediente;
  isSelezionato: boolean;
  categoria: CategoriaInfo;
  index: number;
  onToggle: () => void;
  themed: any;
}

const IngredienteAnimato: React.FC<IngredienteAnimatoProps> = ({
  ingrediente,
  isSelezionato,
  categoria,
  index,
  onToggle,
  themed,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animazione di entrata
    const animation = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        delay: index * 50,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        delay: index * 50,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]);
    animation.start();

    return () => animation.stop();
  }, []);

  useEffect(() => {
    let isMounted = true;
    // Animazione quando si seleziona/deseleziona
    let animation: Animated.CompositeAnimation | null = null;
    if (isSelezionato) {
      animation = Animated.sequence([
        Animated.spring(checkAnim, {
          toValue: 1.2,
          tension: 200,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.spring(checkAnim, {
          toValue: 1,
          tension: 150,
          friction: 7,
          useNativeDriver: true,
        }),
      ]);
      animation.start();
    } else {
      try {
        if (isMounted) {
          checkAnim.setValue(0);
        }
      } catch (e) {
        // Ignora errori se il componente è stato smontato
      }
    }

    return () => {
      isMounted = false;
      if (animation) animation.stop();
    };
  }, [isSelezionato]);

  const handlePress = () => {
    hapticFeedback.impact();
    const animation = Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 150,
        friction: 6,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    onToggle();
  };

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }],
      }}
    >
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <BlurView
          intensity={themed.glass.blur}
          tint={themed.blurTint}
          style={[
            styles.ingredienteItem,
            {
              backgroundColor: isSelezionato
                ? categoria.colore + '30'
                : themed.glass.background,
              borderColor: isSelezionato ? categoria.colore : themed.glass.border,
              borderWidth: isSelezionato ? 2.5 : 1.5,
            },
          ]}
        >
          {/* Checkbox Visual Animato */}
          <Animated.View
            style={[
              styles.checkbox,
              {
                backgroundColor: isSelezionato ? categoria.colore : 'transparent',
                borderColor: isSelezionato ? categoria.colore : themed.glass.border,
                transform: [{ scale: checkAnim }],
              },
            ]}
          >
            {isSelezionato && <Text style={styles.checkIcon}>✓</Text>}
          </Animated.View>

          {/* Emoji Ingrediente */}
          <Text style={styles.ingredienteEmoji}>{ingrediente.emoji}</Text>

          {/* Nome Ingrediente */}
          <View style={styles.ingredienteInfo}>
            <Text
              style={[
                styles.ingredienteNome,
                {
                  color: isSelezionato ? categoria.colore : themed.text.primary,
                  fontWeight: isSelezionato ? 'bold' : '600',
                },
              ]}
            >
              {ingrediente.nome}
            </Text>
          </View>

          {/* Prezzo */}
          <Text
            style={[
              styles.ingredientePrezzo,
              {
                color: isSelezionato ? categoria.colore : themed.text.secondary,
                fontWeight: isSelezionato ? 'bold' : '600',
              },
            ]}
          >
            +€ {ingrediente.prezzo.toFixed(2)}
          </Text>
        </BlurView>
      </TouchableOpacity>
    </Animated.View>
  );
};

export const IngredientSelector: React.FC<IngredientSelectorProps> = ({
  ingredienti,
  ingredientiSelezionati,
  onToggleIngrediente,
}) => {
  const themed = useThemedStyles();
  const [categoriaAperta, setCategoriaAperta] = useState<string>('formaggi');

  const toggleCategoria = (categoriaId: string) => {
    hapticFeedback.light();
    setCategoriaAperta(categoriaAperta === categoriaId ? '' : categoriaId);
  };

  const handleToggleIngrediente = (ingredienteId: number) => {
    hapticFeedback.selection();
    onToggleIngrediente(ingredienteId);
  };

  // Raggruppa ingredienti per categoria
  const ingredientiPerCategoria = (categoriaId: string) => {
    return ingredienti.filter((ing) => ing.categoria === categoriaId && ing.disponibile);
  };

  const countSelezionatiInCategoria = (categoriaId: string) => {
    const ingredientiCat = ingredientiPerCategoria(categoriaId);
    return ingredientiCat.filter((ing) => ingredientiSelezionati.includes(ing.id)).length;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: themed.text.primary, ...themed.textShadow.sm }]}>
        🍴 Personalizza la tua Pizza
      </Text>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {CATEGORIE.map((categoria) => {
          const ingredientiCat = ingredientiPerCategoria(categoria.id);
          if (ingredientiCat.length === 0) return null;

          const isAperta = categoriaAperta === categoria.id;
          const countSelezionati = countSelezionatiInCategoria(categoria.id);

          return (
            <View key={categoria.id} style={styles.categoriaContainer}>
              {/* Header Categoria */}
              <TouchableOpacity
                onPress={() => toggleCategoria(categoria.id)}
                activeOpacity={0.8}
              >
                <BlurView
                  intensity={themed.glass.blur}
                  tint={themed.blurTint}
                  style={[
                    styles.categoriaHeader,
                    {
                      backgroundColor: isAperta
                        ? categoria.colore + '30'
                        : themed.glass.background,
                      borderColor: isAperta ? categoria.colore : themed.glass.border,
                      borderWidth: isAperta ? 2.5 : 1.5,
                    },
                  ]}
                >
                  <View style={styles.categoriaHeaderLeft}>
                    <Text style={styles.categoriaEmoji}>{categoria.emoji}</Text>
                    <Text
                      style={[
                        styles.categoriaNome,
                        {
                          color: isAperta ? categoria.colore : themed.text.primary,
                          fontWeight: isAperta ? 'bold' : '600',
                        },
                      ]}
                    >
                      {categoria.nome}
                    </Text>
                    {countSelezionati > 0 && (
                      <View
                        style={[
                          styles.categoriaCountBadge,
                          { backgroundColor: categoria.colore },
                        ]}
                      >
                        <Text style={styles.categoriaCountText}>{countSelezionati}</Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.categoriaChevron,
                      { color: themed.text.tertiary },
                    ]}
                  >
                    {isAperta ? '▼' : '▶'}
                  </Text>
                </BlurView>
              </TouchableOpacity>

              {/* Lista Ingredienti */}
              {isAperta && (
                <View style={styles.ingredientiList}>
                  {ingredientiCat.map((ingrediente, index) => (
                    <IngredienteAnimato
                      key={ingrediente.id}
                      ingrediente={ingrediente}
                      isSelezionato={ingredientiSelezionati.includes(ingrediente.id)}
                      categoria={categoria}
                      index={index}
                      onToggle={() => handleToggleIngrediente(ingrediente.id)}
                      themed={themed}
                    />
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    fontFamily: 'System',
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  categoriaContainer: {
    marginBottom: spacing.md,
  },
  categoriaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.xl,
  },
  categoriaHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  categoriaEmoji: {
    fontSize: 24,
  },
  categoriaNome: {
    fontSize: fontSize.lg,
    fontFamily: 'System',
  },
  categoriaCountBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.xs,
  },
  categoriaCountText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: '#fff',
    fontFamily: 'System',
  },
  categoriaChevron: {
    fontSize: 14,
  },
  ingredientiList: {
    marginTop: spacing.sm,
    gap: spacing.sm,
    paddingLeft: spacing.md,
  },
  ingredienteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  ingredienteEmoji: {
    fontSize: 20,
  },
  ingredienteInfo: {
    flex: 1,
  },
  ingredienteNome: {
    fontSize: fontSize.md,
    fontFamily: 'System',
  },
  ingredientePrezzo: {
    fontSize: fontSize.md,
    fontFamily: 'System',
  },
});

