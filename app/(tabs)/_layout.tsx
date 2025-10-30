import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Platform, Text, TouchableOpacity, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useCarrello } from '../../components/carrello-context';
import { useThemedStyles } from '../../components/theme-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IS_WEB = Platform.OS === 'web';
const TAB_BAR_MARGIN = IS_WEB ? '5%' : 4; // Web: 5%, Mobile: 4px (quasi full-width)

export default function TabLayout() {
  const themed = useThemedStyles();
  const { carrello } = useCarrello();
  const totaleCarrello = carrello.reduce((sum, c) => sum + c.quantita, 0);

  // Animazione doppia: bounce quando focused + squeeze quando pressed
  // Questa animazione rende le icone molto reattive e piacevoli al tocco
  const AnimatedIcon: React.FC<{ name: string; color: string; focused: boolean } & { size?: number }> = ({ name, color, focused, size = 28 }) => {
    const scale = useRef(new Animated.Value(1)).current;
    const pressScale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      Animated.spring(scale, {
        toValue: focused ? 1.15 : 1,
        useNativeDriver: true,
        friction: 5,
        tension: 200,
      }).start();
    }, [focused]);

    return (
      <Animated.View style={{ 
        transform: [
          { scale: Animated.multiply(scale, pressScale) }  // Combina focus bounce + press squeeze
        ] 
      }}>
        <IconSymbol size={size} name={name as any} color={color} />
      </Animated.View>
    );
  };

  // Componente wrapper per il tab button con animazione press
  const AnimatedTabButton: React.FC<{
    children: React.ReactNode;
    onPress?: (event: any) => void;
    accessibilityState?: any;
    style?: any;
  }> = ({ children, onPress, accessibilityState, style }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
      Animated.spring(scaleAnim, {
        toValue: 0.88,
        useNativeDriver: true,
        friction: 3,
        tension: 200,
      }).start();
    };

    const handlePressOut = () => {
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.08,
          useNativeDriver: true,
          friction: 3,
          tension: 200,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 4,
          tension: 200,
        })
      ]).start();
    };

    return (
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityState={accessibilityState}
        style={style}
        activeOpacity={1}
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          {children}
        </Animated.View>
      </TouchableOpacity>
    );
  };

  return (
    // Tabs principali: le dimensioni e i margini della barra sono controllati in tabBarStyle qui sotto
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: themed.accent.primary,        // Arancione vivace!
        tabBarInactiveTintColor: themed.text.tertiary,       // Testo terziario
        headerShown: false,
        tabBarShowLabel: false,   // Icon-only design (moderno, minimal)
        tabBarIconStyle: {
          marginTop: 0,           // Allineamento verticale delle icone
        },
        tabBarItemStyle: {
          paddingVertical: 12,    // Padding verticale uniforme per centrare icone
        },
        tabBarStyle: {
          position: 'absolute',
          bottom: 20,            // Distanza dal bordo inferiore (alza/abbassa la barra intera)
          left: TAB_BAR_MARGIN,  // Responsive: 5% web, 20px mobile
          right: TAB_BAR_MARGIN, // Responsive: 5% web, 20px mobile
          maxWidth: 600,         // Larghezza massima su schermi grandi (web/tablet)
          alignSelf: 'center',   // Centra la tab bar su schermi grandi
          marginHorizontal: 'auto', // Auto-centra quando maxWidth si applica
          backgroundColor: themed.glass.background, // Sfondo glassmorphism dinamico
          borderRadius: 30,       // Arrotondamento barra
          height: 64,             // Altezza ridotta (icon-only = più compatto)
          paddingBottom: 0,       // Zero padding (gestito da tabBarItemStyle)
          paddingTop: 0,          // Zero padding (gestito da tabBarItemStyle)
          paddingHorizontal: 0,   // Zero padding orizzontale per simmetria perfetta
          shadowColor: themed.isDark ? '#8b4513' : '#ffb74d',   // Glow marrone/oro
          shadowOffset: {
            width: 0,
            height: 8,
          },
          shadowOpacity: 0.4,
          shadowRadius: 24,
          elevation: 15,
          borderTopWidth: 0,      // Rimuove la linea superiore default
          borderWidth: 1.5,
          borderColor: themed.isDark 
            ? 'rgba(178, 34, 34, 0.3)'    // Rosso scuro semi-trasparente
            : 'rgba(255, 183, 77, 0.4)',  // Oro semi-trasparente
          overflow: 'hidden',
        },
        tabBarBackground: () => (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 30, overflow: 'hidden' }}>
            {/* Liquid Glass Gradient */}
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: themed.isDark 
                    ? 'rgba(139, 69, 19, 0.03)'
                    : 'rgba(255, 107, 53, 0.03)',
                  opacity: 0.25,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '50%',
                  right: 0,
                  bottom: 0,
                  backgroundColor: themed.isDark
                    ? 'rgba(178, 34, 34, 0.03)'
                    : 'rgba(255, 183, 77, 0.03)',
                  opacity: 0.25,
                }}
              />
            </View>
            
            {/* Glass Refraction Effect COMPLETO - Simulazione lente ottica */}
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
              {/* Top edge highlight intenso */}
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  backgroundColor: 'rgba(255, 255, 255, 0.6)',
                  shadowColor: '#fff',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.8,
                  shadowRadius: 4,
                }}
              />
              {/* Top inner glow */}
              <View
                style={{
                  position: 'absolute',
                  top: 3,
                  left: '5%',
                  right: '5%',
                  height: 8,
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  borderRadius: 4,
                }}
              />
              
              {/* Bottom edge shadow marcato */}
              <View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  backgroundColor: 'rgba(0, 0, 0, 0.2)',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: -2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                }}
              />
              {/* Bottom inner shadow */}
              <View
                style={{
                  position: 'absolute',
                  bottom: 3,
                  left: '5%',
                  right: '5%',
                  height: 8,
                  backgroundColor: 'rgba(0, 0, 0, 0.08)',
                  borderRadius: 4,
                }}
              />
              
              {/* Left edge con gradiente */}
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: 2,
                  backgroundColor: 'rgba(255, 255, 255, 0.5)',
                  shadowColor: '#fff',
                  shadowOffset: { width: 2, height: 0 },
                  shadowOpacity: 0.6,
                  shadowRadius: 3,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: 2,
                  width: 10,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  opacity: 0.8,
                }}
              />
              
              {/* Right edge con gradiente */}
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: 2,
                  backgroundColor: 'rgba(255, 255, 255, 0.5)',
                  shadowColor: '#fff',
                  shadowOffset: { width: -2, height: 0 },
                  shadowOpacity: 0.6,
                  shadowRadius: 3,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 2,
                  width: 10,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  opacity: 0.8,
                }}
              />
              
              {/* Chromatic aberration effect - Bordi colorati */}
              <View
                style={{
                  position: 'absolute',
                  top: 1,
                  left: '15%',
                  right: '15%',
                  height: 1,
                  backgroundColor: themed.isDark 
                    ? 'rgba(178, 34, 34, 0.3)'
                    : 'rgba(255, 183, 77, 0.4)',
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: 1,
                  left: '15%',
                  right: '15%',
                  height: 1,
                  backgroundColor: themed.isDark 
                    ? 'rgba(139, 69, 19, 0.3)'
                    : 'rgba(255, 107, 53, 0.4)',
                }}
              />
            </View>
            
            {/* BlurView sopra il gradiente (molto ridotto per massima trasparenza) */}
            <BlurView 
              intensity={themed.glass.blur - 25} 
              tint={themed.blurTint}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
          </View>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => <AnimatedIcon name="house.fill" color={color} focused={focused} />,
          tabBarButton: (props) => <AnimatedTabButton {...props} />,
        }}
      />
      <Tabs.Screen
        name="menu"
        options={{
          title: 'Menu',
          tabBarIcon: ({ color, focused }) => <AnimatedIcon name="fork.knife" color={color} focused={focused} />,
          tabBarButton: (props) => <AnimatedTabButton {...props} />,
        }}
      />
      <Tabs.Screen
        name="carrello"
        options={{
          title: 'Carrello',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ position: 'relative' }}>
              <AnimatedIcon name="cart.fill" color={color} focused={focused} />
              {totaleCarrello > 0 && (
                <View style={{
                  position: 'absolute',
                  top: -4,
                  right: -10,
                  backgroundColor: themed.accent.primary,           // Arancione dinamico!
                  borderRadius: 10,
                  minWidth: 20,
                  paddingHorizontal: 4,
                  paddingVertical: 2,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1.5,
                  borderColor: themed.glass.border,                 // Bordo dinamico
                  shadowColor: themed.accent.primary,               // Ombra arancione
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.6,
                  shadowRadius: 6,
                  elevation: 5,
                }}>
                  <Text style={{ 
                    color: themed.isDark ? '#2d1e14' : '#faf8f5',  // Testo contrastante
                    fontWeight: 'bold', 
                    fontSize: 12 
                  }}>
                    {totaleCarrello}
                  </Text>
                </View>
              )}
            </View>
          ),
          tabBarButton: (props) => <AnimatedTabButton {...props} />,
        }}
      />
      <Tabs.Screen
        name="ordini"
        options={{
          title: 'Ordini',
          tabBarIcon: ({ color, focused }) => <AnimatedIcon name="list.bullet" color={color} focused={focused} />,
          tabBarButton: (props) => <AnimatedTabButton {...props} />,
        }}
      />
      <Tabs.Screen
        name="impostazioni"
        options={{
          title: 'Impostazioni',
          tabBarIcon: ({ color, focused }) => <AnimatedIcon name="gearshape.fill" color={color} focused={focused} />,
          tabBarButton: (props) => <AnimatedTabButton {...props} />,
        }}
      />
    </Tabs>
  );
}
