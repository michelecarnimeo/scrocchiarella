import React from 'react';
import { StyleSheet, View } from 'react-native';

interface WaveDividerProps {
  topColor: string;
  bottomColor: string;
  height?: number;
  flip?: boolean;
}

export const WaveDivider: React.FC<WaveDividerProps> = ({
  topColor,
  bottomColor,
  height = 60,
  flip = false,
}) => {
  // Usa una serie di View sovrapposte per creare un effetto onda
  // Compatibile con web e mobile senza SVG
  return (
    <View style={[styles.container, { height }]}>
      {/* Layer superiore */}
      <View style={[styles.topLayer, { backgroundColor: topColor, height: height / 2 }]} />
      
      {/* Layer inferiore */}
      <View style={[styles.bottomLayer, { backgroundColor: bottomColor, height: height / 2 }]} />
      
      {/* Effetto curva usando border radius */}
      <View 
        style={[
          styles.curve,
          {
            backgroundColor: flip ? bottomColor : topColor,
            borderRadius: height * 2,
            height: height * 1.5,
            top: flip ? -height * 0.5 : -height * 0.25,
          }
        ]} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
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
  curve: {
    position: 'absolute',
    left: -20,
    right: -20,
    width: '110%',
  },
});

