import type { PropsWithChildren, ReactElement } from 'react';
import { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PADDING = SCREEN_WIDTH < 375 ? 12 : 16; // Mobile piccoli: 12px, altri: 16px

const HEADER_HEIGHT = 250;

type Props = PropsWithChildren<{
  headerImage: ReactElement;
  headerBackgroundColor: { dark: string; light: string };
}>;

export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor,
}: Props) {
  const backgroundColor = useThemeColor({}, 'background');
  const colorScheme = useColorScheme() ?? 'light';
  const scrollY = useRef(new Animated.Value(0)).current;
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      try {
        scrollY.stopAnimation();
      } catch (e) {
        // Ignora errori durante il cleanup
      }
    };
  }, []);

  const headerTranslateY = scrollY.interpolate({
    inputRange: [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
    outputRange: [-HEADER_HEIGHT / 2, 0, HEADER_HEIGHT * 0.75],
    extrapolate: 'clamp',
  });

  const headerScale = scrollY.interpolate({
    inputRange: [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
    outputRange: [2, 1, 1],
    extrapolate: 'clamp',
  });

  const headerBgColor = headerBackgroundColor[colorScheme];
  
  return (
    <Animated.ScrollView
      style={{ backgroundColor: 'transparent', flex: 1 }}
      scrollEventThrottle={16}
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: true }
      )}>
      <Animated.View
        style={[
          styles.header,
          { backgroundColor: headerBgColor === 'transparent' ? 'transparent' : headerBgColor },
          {
            transform: [
              { translateY: headerTranslateY },
              { scale: headerScale },
            ],
          },
        ]}>
        {headerImage}
      </Animated.View>
      <ThemedView style={[styles.content, { backgroundColor: 'transparent' }]}>{children}</ThemedView>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: HEADER_HEIGHT,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    padding: PADDING,
    paddingBottom: 120,
    gap: 16,
    overflow: 'hidden',
  },
});
