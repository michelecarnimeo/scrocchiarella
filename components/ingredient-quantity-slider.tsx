import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MastrociccioColors } from '../constants/mastrociccio-colors';
import { hapticFeedback } from '../utils/haptics';

interface IngredientQuantitySliderProps {
  ingredienteNome: string;
  ingredienteEmoji: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string; // 'oz', 'g', 'pz'
  value: number;
  onChange: (value: number) => void;
}

export const IngredientQuantitySlider: React.FC<IngredientQuantitySliderProps> = ({
  ingredienteNome,
  ingredienteEmoji,
  min = 0,
  max = 10,
  step = 0.1,
  unit = 'oz',
  value,
  onChange,
}) => {
  const [currentValue, setCurrentValue] = useState(value);

  const handleValueChange = (newValue: number) => {
    setCurrentValue(newValue);
  };

  const handleSlidingComplete = (finalValue: number) => {
    hapticFeedback.light();
    onChange(finalValue);
  };

  return (
    <View style={styles.container}>
      {/* Domanda */}
      <View style={styles.questionContainer}>
        <Text style={styles.emoji}>{ingredienteEmoji}</Text>
        <Text style={styles.questionText}>
          How many{'\n'}
          <Text style={styles.ingredientName}>{ingredienteNome}</Text> do you want?
        </Text>
      </View>

      {/* Badge valore */}
      <View style={styles.valueBadge}>
        <Text style={styles.valueText}>
          {currentValue.toFixed(1)} {unit}
        </Text>
      </View>

      {/* Slider */}
      <View style={styles.sliderContainer}>
        <Slider
          style={styles.slider}
          minimumValue={min}
          maximumValue={max}
          step={step}
          value={currentValue}
          onValueChange={handleValueChange}
          onSlidingComplete={handleSlidingComplete}
          minimumTrackTintColor={MastrociccioColors.arancione}
          maximumTrackTintColor={MastrociccioColors.grigioMedio}
          thumbTintColor={MastrociccioColors.nero}
        />
      </View>

      {/* Labels min/max */}
      <View style={styles.labelsContainer}>
        <Text style={styles.labelText}>
          {min} {unit}
        </Text>
        <Text style={styles.labelText}>
          {max} {unit}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  },
  questionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 12,
  },
  emoji: {
    fontSize: 32,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: MastrociccioColors.nero,
    textAlign: 'center',
    fontFamily: 'System',
    lineHeight: 24,
  },
  ingredientName: {
    fontWeight: 'bold',
    color: MastrociccioColors.arancione,
  },
  valueBadge: {
    alignSelf: 'center',
    backgroundColor: MastrociccioColors.nero,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  valueText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: MastrociccioColors.bianco,
    fontFamily: 'System',
  },
  sliderContainer: {
    paddingHorizontal: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 4,
  },
  labelText: {
    fontSize: 12,
    color: MastrociccioColors.grigioScuro,
    fontWeight: '600',
    fontFamily: 'System',
  },
});

