# PlatformGlass Component 🪟

## Problema
Il componente `BlurView` di Expo non funziona bene su Android, producendo effetti visivi scadenti o inconsistenti rispetto a iOS.

## Soluzione
`PlatformGlass` è un wrapper intelligente che:
- **Su iOS**: Usa `BlurView` nativo per il vero effetto glassmorphism
- **Su Android**: Usa background semi-trasparenti con opacità maggiore + shadow per simulare l'effetto

## Utilizzo

### Prima (solo BlurView)
```tsx
import { BlurView } from 'expo-blur';

<BlurView 
    intensity={60} 
    tint="dark" 
    style={styles.card}
>
    {children}
</BlurView>
```

### Dopo (cross-platform)
```tsx
import { PlatformGlass } from './platform-glass';

<PlatformGlass 
    intensity={60} 
    tint="dark" 
    style={styles.card}
>
    {children}
</PlatformGlass>
```

## Props
Stesse props di `BlurView`:
- `intensity?: number` - Intensità blur (default: 60)
- `tint?: 'light' | 'dark' | 'default' | 'extraLight'` - Tinta (default: 'default')
- `style?: ViewStyle | ViewStyle[]` - Stili
- `children: React.ReactNode` - Contenuto

## Differenze Android
Su Android il componente:
1. Aumenta automaticamente l'opacità del background (+0.25, minimo 0.85)
2. Aggiunge ombre native (`elevation` e `shadow*`)
3. Aggiunge un layer semi-trasparente per simulare profondità

## File già aggiornati
✅ `carrello-screen.tsx` - Tutte le card e i box

## File da aggiornare
Se riscontri problemi di glassmorphism su Android in altri componenti, sostituisci `BlurView` con `PlatformGlass`:
- `unified-menu.tsx`
- `ordini-screen.tsx`
- `pizza-list.tsx`
- `menu-categorie.tsx`
- Altri componenti con card/glassmorphism

## Note
- Il componente mantiene la compatibilità API con `BlurView`
- Non è necessario modificare gli stili esistenti
- L'effetto su iOS rimane identico (usa ancora BlurView nativo)

