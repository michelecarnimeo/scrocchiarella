import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MastrociccioColors } from '../constants/mastrociccio-colors';
import { hapticFeedback } from '../utils/haptics';

interface CircularIngredientSelectorProps {
  ingredienti: Array<{
    id: number;
    nome: string;
    emoji: string;
    categoria: string;
  }>;
  ingredientiSelezionati: number[];
  onToggle: (id: number) => void;
  maxVisible?: number;
}

export const CircularIngredientSelector: React.FC<CircularIngredientSelectorProps> = ({
  ingredienti,
  ingredientiSelezionati,
  onToggle,
  maxVisible = 6,
}) => {
  const visibleIngredienti = ingredienti.slice(0, maxVisible);

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {visibleIngredienti.map((ing, index) => (
          <CircularButton
            key={ing.id}
            emoji={ing.emoji}
            nome={ing.nome}
            isSelected={ingredientiSelezionati.includes(ing.id)}
            onPress={() => {
              hapticFeedback.medium();
              onToggle(ing.id);
            }}
            index={index}
          />
        ))}
      </View>
    </View>
  );
};

interface CircularButtonProps {
  emoji: string;
  nome: string;
  isSelected: boolean;
  onPress: () => void;
  index: number;
}

const CircularButton: React.FC<CircularButtonProps> = ({
  emoji,
  nome,
  isSelected,
  onPress,
  index,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const selectAnim = useRef(new Animated.Value(isSelected ? 1 : 0)).current;

  useEffect(() => {
    // Animazione entrata
    const animation = Animated.spring(scaleAnim, {
      toValue: 1,
      delay: index * 60,
      tension: 100,
      friction: 7,
      useNativeDriver: true,
    });
    animation.start();

    return () => animation.stop();
  }, []);

  useEffect(() => {
    // Animazione selezione
    const animation = Animated.spring(selectAnim, {
      toValue: isSelected ? 1 : 0,
      tension: 150,
      friction: 6,
      useNativeDriver: true,
    });
    animation.start();

    return () => animation.stop();
  }, [isSelected]);

  const handlePress = () => {
    const animation = Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.85,
        duration: 100,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 200,
        friction: 5,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    onPress();
  };

  const innerScale = selectAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const ringOpacity = selectAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Animated.View
      style={[
        styles.buttonContainer,
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9} style={styles.button}>
        {/* Cerchio esterno bianco */}
        <View style={styles.outerCircle}>
          {/* Ring arancione quando selezionato */}
          <Animated.View
            style={[
              styles.selectionRing,
              {
                opacity: ringOpacity,
                transform: [{ scale: selectAnim }],
              },
            ]}
          />

          {/* Cerchio interno nero quando selezionato */}
          <Animated.View
            style={[
              styles.innerCircle,
              {
                transform: [{ scale: innerScale }],
              },
            ]}
          >
            <Text style={[styles.emoji, isSelected && styles.emojiSelected]}>{emoji}</Text>
          </Animated.View>
        </View>

        {/* Label sotto */}
        <Text style={[styles.label, isSelected && styles.labelSelected]} numberOfLines={1}>
          {nome}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 16,
  },
  buttonContainer: {
    alignItems: 'center',
    width: 80,
  },
  button: {
    alignItems: 'center',
  },
  outerCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: MastrociccioColors.bianco,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    position: 'relative',
  },
  selectionRing: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: MastrociccioColors.arancione,
  },
  innerCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: MastrociccioColors.nero,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 28,
  },
  emojiSelected: {
    fontSize: 30,
  },
  label: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '600',
    color: MastrociccioColors.grigioScuro,
    textAlign: 'center',
    fontFamily: 'System',
  },
  labelSelected: {
    color: MastrociccioColors.arancione,
    fontWeight: 'bold',
  },
});

