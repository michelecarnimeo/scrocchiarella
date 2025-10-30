# 🎨 Sistema CSS Modulare - Scrocchiarella

Questo documento spiega come utilizzare il sistema di stili modulare dell'app.

## 📁 Struttura

```
constants/
  └── styles.ts           # Stili comuni, spacing, colori, shadows
utils/
  └── theme-utils.ts      # Funzioni helper per generare stili dinamici
components/
  └── theme-context.tsx   # Context per gestione temi + hooks
```

## 🚀 Come Usare

### 1. **Import degli Stili Comuni**

```typescript
import {
  commonStyles, // Stili riutilizzabili
  spacing, // Sistema di spaziature
  borderRadius, // Border radius predefiniti
  fontSize, // Dimensioni font
  fontWeight, // Pesi font
  shadows, // Ombre predefinite
  textShadow, // Ombre testo
  glassStyles, // Varianti glassmorphism
} from "@/constants/styles";
```

### 2. **Hook per Temi Dinamici**

```typescript
import { useThemedStyles } from "@/components/theme-context";

function MyComponent() {
  const themed = useThemedStyles();

  return (
    <LinearGradient colors={themed.gradient}>
      <BlurView intensity={themed.glass.blur} style={themed.createSection()}>
        <Text style={{ color: themed.text.primary }}>Ciao!</Text>
      </BlurView>
    </LinearGradient>
  );
}
```

### 3. **Utilizzo degli Stili Comuni**

```typescript
import { commonStyles } from "@/constants/styles";

const styles = StyleSheet.create({
  container: commonStyles.container, // Riusa stili comuni
  customCard: {
    ...commonStyles.card, // Estendi stili esistenti
    marginTop: 20,
  },
});
```

## 📦 Stili Disponibili

### **Spacing System**

```typescript
spacing.xs; // 4
spacing.sm; // 8
spacing.md; // 12
spacing.lg; // 16
spacing.xl; // 20
spacing.xxl; // 24
spacing.xxxl; // 32
```

### **Border Radius**

```typescript
borderRadius.sm; // 8
borderRadius.md; // 12
borderRadius.lg; // 16
borderRadius.xl; // 20
borderRadius.xxl; // 24
borderRadius.round; // 30
borderRadius.circle; // 999
```

### **Font Sizes**

```typescript
fontSize.xs; // 12
fontSize.sm; // 14
fontSize.md; // 16
fontSize.lg; // 18
fontSize.xl; // 20
fontSize.xxl; // 24
fontSize.xxxl; // 28
fontSize.huge; // 32
```

### **Font Weights**

```typescript
fontWeight.regular; // '400'
fontWeight.medium; // '600'
fontWeight.bold; // '700'
fontWeight.black; // '900'
```

### **Shadows**

```typescript
shadows.sm; // Ombra piccola
shadows.md; // Ombra media
shadows.lg; // Ombra grande
shadows.xl; // Ombra extra large
```

### **Common Styles**

```typescript
commonStyles.container; // Container principale
commonStyles.headerBlur; // Header con blur
commonStyles.section; // Sezione/Card
commonStyles.card; // Card generica
commonStyles.title; // Titolo
commonStyles.subtitle; // Sottotitolo
commonStyles.bodyText; // Testo body
commonStyles.sectionTitle; // Titolo sezione
commonStyles.button; // Bottone
commonStyles.listItem; // Item lista
commonStyles.row; // Flexbox row
commonStyles.rowBetween; // Row con space-between
commonStyles.center; // Centra contenuto
```

## 🎨 Funzioni Helper

### **createGlassmorph**

Crea effetto glassmorphism personalizzato:

```typescript
import { createGlassmorph } from "@/utils/theme-utils";

const glassCard = createGlassmorph({
  background: "rgba(255, 255, 255, 0.2)",
  border: "rgba(255, 255, 255, 0.35)",
  radius: 16,
  shadow: "lg",
});
```

### **createGlassButton**

Crea bottone con effetto glass:

```typescript
import { createGlassButton } from "@/utils/theme-utils";

const button = createGlassButton({
  background: "rgba(232, 93, 4, 0.8)",
  borderColor: "rgba(255, 255, 255, 0.3)",
});
```

### **createTextWithShadow**

Testo con ombra personalizzata:

```typescript
import { createTextWithShadow } from "@/utils/theme-utils";

const text = createTextWithShadow(
  "#fff", // color
  24, // fontSize
  "900", // fontWeight
  "md" // shadowSize: 'sm' | 'md' | 'lg'
);
```

## 🌓 Hook Tema

### **useThemedStyles()**

Restituisce oggetto con:

```typescript
{
  isDark: boolean,
  gradient: [string, string],           // Colori gradiente
  glass: {
    background: string,
    border: string,
    blur: number,
  },
  text: {
    primary: string,
    secondary: string,
    tertiary: string,
  },
  accent: {
    primary: string,
    secondary: string,
  },
  // Helper functions
  createGlassmorph: (config?) => ViewStyle,
  createGlassButton: (config) => ViewStyle,
  createTextWithShadow: (...) => TextStyle,
  createHeaderBlur: () => ViewStyle,
  createSection: () => ViewStyle,
  createBadge: (bg, border?) => ViewStyle,
}
```

## ✨ Best Practices

1. **Usa sempre `spacing` invece di valori hardcoded**

   ```typescript
   // ❌ Non fare
   marginTop: 16,

   // ✅ Fai
   marginTop: spacing.lg,
   ```

2. **Riusa `commonStyles` quando possibile**

   ```typescript
   // ❌ Non fare
   const styles = StyleSheet.create({
     title: {
       fontSize: 32,
       fontWeight: "900",
       color: "#fff",
       // ...
     },
   });

   // ✅ Fai
   <Text style={commonStyles.title}>Titolo</Text>;
   ```

3. **Usa `themed` per stili dinamici**

   ```typescript
   // ✅ Si adatta automaticamente al tema
   const themed = useThemedStyles();

   <LinearGradient colors={themed.gradient}>
     <Text style={{ color: themed.text.primary }}>Testo</Text>
   </LinearGradient>;
   ```

4. **Combina stili per personalizzazioni**
   ```typescript
   const styles = StyleSheet.create({
     customCard: {
       ...commonStyles.card,
       ...shadows.xl,
       backgroundColor: themed.glass.background,
     },
   });
   ```

## 📝 Esempio Completo

```typescript
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useThemedStyles } from "@/components/theme-context";
import {
  commonStyles,
  spacing,
  borderRadius,
  fontSize,
} from "@/constants/styles";

export default function MyScreen() {
  const themed = useThemedStyles();

  return (
    <LinearGradient colors={themed.gradient} style={{ flex: 1 }}>
      <View style={commonStyles.container}>
        <BlurView
          intensity={themed.glass.blur}
          style={themed.createHeaderBlur()}
        >
          <Text style={commonStyles.title}>Titolo</Text>
        </BlurView>

        <BlurView intensity={themed.glass.blur} style={themed.createSection()}>
          <Text style={commonStyles.sectionTitle}>Sezione</Text>
          <Text style={commonStyles.bodyText}>Contenuto</Text>
        </BlurView>
      </View>
    </LinearGradient>
  );
}
```

## 🎯 Vantaggi

- ✅ **Consistenza**: Stili uniformi in tutta l'app
- ✅ **Manutenibilità**: Modifica in un posto, applica ovunque
- ✅ **Type-safe**: TypeScript autocomplete
- ✅ **Tema dinamico**: Supporto automatico light/dark
- ✅ **DRY**: Don't Repeat Yourself
- ✅ **Performance**: Stili precompilati

---

**Creato per Scrocchiarella App** 🍕
