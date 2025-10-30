import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface HomeAnimatedBackgroundProps {
  colors: readonly [string, string, ...string[]];
  children: React.ReactNode;
}

export const HomeAnimatedBackground: React.FC<HomeAnimatedBackgroundProps> = ({ colors, children }) => {
  // Blob shapes animate
  const blob1Y = useRef(new Animated.Value(0)).current;
  const blob2Y = useRef(new Animated.Value(0)).current;
  const blob3Y = useRef(new Animated.Value(0)).current;
  const blob1Scale = useRef(new Animated.Value(1)).current;
  const blob2Scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Blob 1 animation
    const blob1Animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(blob1Y, {
            toValue: -30,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(blob1Scale, {
            toValue: 1.1,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(blob1Y, {
            toValue: 0,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(blob1Scale, {
            toValue: 1,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    blob1Animation.start();

    // Blob 2 animation
    const blob2Animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(blob2Y, {
            toValue: 40,
            duration: 5000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(blob2Scale, {
            toValue: 0.9,
            duration: 5000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(blob2Y, {
            toValue: 0,
            duration: 5000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(blob2Scale, {
            toValue: 1,
            duration: 5000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    blob2Animation.start();

    // Blob 3 animation
    const blob3Animation = Animated.loop(
      Animated.sequence([
        Animated.timing(blob3Y, {
          toValue: -25,
          duration: 6000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(blob3Y, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    blob3Animation.start();

    return () => {
      blob1Animation.stop();
      blob2Animation.stop();
      blob3Animation.stop();
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Gradient Background */}
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />

      {/* Animated Blobs */}
      <View style={styles.blobsContainer}>
        <Animated.View
          style={[
            styles.blob1,
            {
              transform: [{ translateY: blob1Y }, { scale: blob1Scale }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.blob2,
            {
              transform: [{ translateY: blob2Y }, { scale: blob2Scale }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.blob3,
            {
              transform: [{ translateY: blob3Y }],
            },
          ]}
        />
      </View>

      {/* Content */}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  blobsContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  blob1: {
    position: 'absolute',
    top: -50,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',  // Più trasparente
    shadowColor: '#ff6b35',
    shadowOpacity: 0.15,  // Ombra più leggera
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 10 },
  },
  blob2: {
    position: 'absolute',
    bottom: -100,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(255, 107, 53, 0.04)',  // Più trasparente
    shadowColor: '#ff6b35',
    shadowOpacity: 0.1,  // Ombra più leggera
    shadowRadius: 25,
    shadowOffset: { width: 0, height: 8 },
  },
  blob3: {
    position: 'absolute',
    top: '45%',
    right: -120,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(0, 0, 0, 0.02)',  // Più trasparente
  },
});


