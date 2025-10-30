import React, { useRef, useState } from 'react';
import {
    Dimensions,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { MastrociccioColors } from '../constants/mastrociccio-colors';
import { hapticFeedback } from '../utils/haptics';

interface Ingrediente {
  id: number;
  nome: string;
  emoji: string;
  categoria: string;
}

interface HorizontalIngredientCarouselProps {
  ingredienti: Ingrediente[];
  onCenterChange: (ingrediente: Ingrediente, index: number) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_WIDTH = 80;
const SPACING = 16;

export const HorizontalIngredientCarousel: React.FC<HorizontalIngredientCarouselProps> = ({
  ingredienti,
  onCenterChange,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [centerIndex, setCenterIndex] = useState(0);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (ITEM_WIDTH + SPACING));
    
    if (index !== centerIndex && index >= 0 && index < ingredienti.length) {
      setCenterIndex(index);
      hapticFeedback.selection();
      onCenterChange(ingredienti[index], index);
    }
  };

  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / (ITEM_WIDTH + SPACING));
    
    // Snap to center
    scrollViewRef.current?.scrollTo({
      x: index * (ITEM_WIDTH + SPACING),
      animated: true,
    });
  };

  // Padding per centrare il primo e ultimo elemento
  const paddingHorizontal = (SCREEN_WIDTH - ITEM_WIDTH) / 2;

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_WIDTH + SPACING}
        decelerationRate="fast"
        contentContainerStyle={{
          paddingHorizontal,
          gap: SPACING,
        }}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
      >
        {ingredienti.map((ing, index) => {
          const isCentered = index === centerIndex;
          
          return (
            <View key={ing.id} style={styles.itemContainer}>
              {/* Cerchio esterno bianco */}
              <View
                style={[
                  styles.outerCircle,
                  isCentered && styles.outerCircleActive,
                ]}
              >
                {/* Cerchio interno nero quando centrale */}
                {isCentered && (
                  <View style={styles.innerCircle}>
                    <Text style={styles.emojiActive}>{ing.emoji}</Text>
                  </View>
                )}
                
                {/* Emoji normale quando non centrale */}
                {!isCentered && (
                  <Text style={styles.emoji}>{ing.emoji}</Text>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 120,
    justifyContent: 'center',
  },
  itemContainer: {
    width: ITEM_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: MastrociccioColors.bianco,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  outerCircleActive: {
    borderColor: MastrociccioColors.nero,
    transform: [{ scale: 1.1 }],
  },
  innerCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: MastrociccioColors.nero,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 32,
  },
  emojiActive: {
    fontSize: 34,
  },
});

