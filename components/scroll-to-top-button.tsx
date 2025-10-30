import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native';
import { hapticFeedback } from '../utils/haptics';
import { useThemedStyles } from './theme-context';

interface ScrollToTopButtonProps {
  visible: boolean;
  onPress: () => void;
}

export const ScrollToTopButton: React.FC<ScrollToTopButtonProps> = ({ visible, onPress }) => {
  const themed = useThemedStyles();
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: visible ? 1 : 0,
        useNativeDriver: true,
        friction: 5,
        tension: 100,
      }),
      Animated.timing(rotateAnim, {
        toValue: visible ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible]);

  const handlePress = () => {
    hapticFeedback.medium();
    onPress();
  };

  if (!visible && scaleAnim._value === 0) return null;

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '0deg'],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: scaleAnim }, { rotate }],
        },
      ]}
    >
      <TouchableOpacity activeOpacity={0.8} onPress={handlePress}>
        <View style={styles.buttonWrapper}>
          <BlurView
            intensity={themed.glass.blur + 10}
            tint={themed.blurTint}
            style={[
              styles.button,
              {
                backgroundColor: themed.glass.background,
                borderColor: themed.glass.border,
              },
            ]}
          >
            <LinearGradient
              colors={['#ff6b35', '#ff8c5a'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFill, { borderRadius: 28 }]}
            />
            <BlurView
              intensity={themed.glass.blur * 0.5}
              tint={themed.blurTint}
              style={[StyleSheet.absoluteFill, { borderRadius: 28 }]}
            />
            <Animated.Text style={styles.icon}>↑</Animated.Text>
          </BlurView>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    zIndex: 1000,
  },
  buttonWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  icon: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
});

