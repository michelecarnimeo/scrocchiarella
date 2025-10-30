import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Easing,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { MastrociccioColors } from '../constants/mastrociccio-colors';
import { hapticFeedback } from '../utils/haptics';

interface Ingrediente {
  id: number;
  nome: string;
  emoji: string;
  categoria: string;
}

interface WaveWithIngredientsProps {
  topColor: string;
  bottomColor: string;
  ingredienti: Ingrediente[];
  onCenterChange: (ingrediente: Ingrediente, index: number) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_WIDTH = 90;
const SPACING = 10;
const WAVE_HEIGHT = 100;

export const WaveWithIngredients: React.FC<WaveWithIngredientsProps> = ({
  topColor,
  bottomColor,
  ingredienti,
  onCenterChange,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [centerIndex, setCenterIndex] = useState(0);
  const waveAnim = useRef(new Animated.Value(0)).current;

  // Animazione ondulante continua
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, []);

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
      {/* Layer superiore (verde) */}
      <View style={[styles.topLayer, { backgroundColor: topColor, height: WAVE_HEIGHT * 0.4 }]} />

      {/* Layer inferiore (giallo) */}
      <View style={[styles.bottomLayer, { backgroundColor: bottomColor, height: WAVE_HEIGHT * 0.6 }]} />

      {/* Wave curve ondulata più pronunciata */}
      <View style={styles.waveWrapper}>
        {/* Curva superiore */}
        <View
          style={[
            styles.waveTop,
            {
              backgroundColor: topColor,
              height: WAVE_HEIGHT * 0.6,
              borderBottomLeftRadius: WAVE_HEIGHT * 2,
              borderBottomRightRadius: WAVE_HEIGHT * 2,
            },
          ]}
        />
        
        {/* Banda bianca ondulata */}
        <View
          style={[
            styles.waveBand,
            {
              backgroundColor: MastrociccioColors.bianco,
              height: WAVE_HEIGHT * 0.3,
              borderTopLeftRadius: WAVE_HEIGHT * 1.5,
              borderTopRightRadius: WAVE_HEIGHT * 1.5,
              borderBottomLeftRadius: WAVE_HEIGHT * 1.5,
              borderBottomRightRadius: WAVE_HEIGHT * 1.5,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.2,
              shadowRadius: 12,
              elevation: 10,
              marginTop: -WAVE_HEIGHT * 0.15,
            },
          ]}
        />
        
        {/* Curva inferiore */}
        <View
          style={[
            styles.waveBottom,
            {
              backgroundColor: bottomColor,
              height: WAVE_HEIGHT * 0.6,
              borderTopLeftRadius: WAVE_HEIGHT * 2,
              borderTopRightRadius: WAVE_HEIGHT * 2,
              marginTop: -WAVE_HEIGHT * 0.15,
            },
          ]}
        />
      </View>

      {/* Ingredienti posizionati sulla wave */}
      <View style={styles.ingredientsContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={ITEM_WIDTH + SPACING}
          decelerationRate="fast"
          contentContainerStyle={{
            paddingHorizontal,
            gap: SPACING,
            alignItems: 'center',
          }}
          onScroll={handleScroll}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          scrollEventThrottle={16}
        >
          {ingredienti.map((ing, index) => {
            const isCentered = index === centerIndex;
            const circleSize = isCentered ? 80 : 56;
            const innerSize = isCentered ? 72 : 48;

            // Animazione ondulante verticale per ogni cerchio
            const floatOffset = waveAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, index % 2 === 0 ? -8 : 8],
            });

            return (
              <Animated.View
                key={ing.id}
                style={[
                  styles.itemContainer,
                  {
                    width: ITEM_WIDTH,
                    transform: [{ translateY: floatOffset }],
                  },
                ]}
              >
                {/* Cerchio esterno bianco */}
                <View
                  style={[
                    styles.outerCircle,
                    {
                      width: circleSize,
                      height: circleSize,
                      borderRadius: circleSize / 2,
                    },
                  ]}
                >
                  {/* Cerchio interno nero quando centrale */}
                  {isCentered && (
                    <View
                      style={[
                        styles.innerCircle,
                        {
                          width: innerSize,
                          height: innerSize,
                          borderRadius: innerSize / 2,
                        },
                      ]}
                    >
                      <Text style={styles.emojiActive}>{ing.emoji}</Text>
                    </View>
                  )}

                  {/* Emoji normale quando non centrale */}
                  {!isCentered && <Text style={styles.emoji}>{ing.emoji}</Text>}
                </View>
              </Animated.View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: WAVE_HEIGHT,
    width: '100%',
    position: 'relative',
    overflow: 'visible',
  },
  topLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomLayer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  waveWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    zIndex: 5,
  },
  waveTop: {
    width: '100%',
  },
  waveBand: {
    width: '100%',
  },
  waveBottom: {
    width: '100%',
  },
  ingredientsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    zIndex: 10,
  },
  itemContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    backgroundColor: MastrociccioColors.bianco,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 15,
    borderWidth: 4,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  innerCircle: {
    backgroundColor: MastrociccioColors.nero,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: MastrociccioColors.nero,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  emoji: {
    fontSize: 28,
  },
  emojiActive: {
    fontSize: 36,
  },
});

