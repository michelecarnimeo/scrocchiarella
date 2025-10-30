import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider, Theme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { CarrelloProvider } from '../components/carrello-context';
import { OrdiniProvider } from '../components/ordini-context';
import { PreferitiProvider } from '../components/preferiti-context';
import { TavoloProvider } from '../components/tavolo-context';
import { ThemeProvider, useTheme } from '../components/theme-context';
import { patchAnimatedForWeb } from '../utils/animation-polyfill';
import { patchAnimatedForMobile } from '../utils/safe-animation-wrapper';

export const unstable_settings = {
  anchor: '(tabs)',
};

// Tema chiaro - Toni caldi ispirati a Mastrociccio 🍕
const CustomLightTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#faf8f5',      // Bianco sporco caldo
    card: '#f5e6d3',            // Beige chiaro
    text: '#2d1e14',            // Marrone scurissimo
    border: '#d4b5a0',          // Beige medio
    notification: '#e85d04',    // Arancione vivace
  },
};

// Tema scuro - Toni marrone cioccolato 🍫
const CustomDarkTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#2d1e14',      // Marrone molto scuro
    card: '#3d2314',            // Marrone cioccolato
    text: '#faf8f5',            // Bianco sporco
    border: '#5c4033',          // Marrone medio
    notification: '#ff8534',    // Arancione chiaro
  },
};

function RootNavigator() {
  const { isDark } = useTheme();
  
  return (
    <NavigationThemeProvider value={isDark ? CustomDarkTheme : CustomLightTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  // Applica patch per le animazioni
  useEffect(() => {
    patchAnimatedForWeb();     // Solo su web
    patchAnimatedForMobile();  // Solo su mobile
  }, []);

  return (
    <ThemeProvider>
      <TavoloProvider>
        <PreferitiProvider>
          <OrdiniProvider>
            <CarrelloProvider>
              <RootNavigator />
            </CarrelloProvider>
          </OrdiniProvider>
        </PreferitiProvider>
      </TavoloProvider>
    </ThemeProvider>
  );
}
