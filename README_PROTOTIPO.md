# 🍕 Scrocchiarella - Prototipo App Ordinazione

## 📋 Descrizione Progetto

**Scrocchiarella** è un prototipo di app mobile per ordinazione rapida in pizzeria, sviluppato come progetto per esame universitario.

### 🎯 Caratteristiche Principali

1. **Auto-Login con QR Code**: Il cliente inquadra il QR sul tavolo e viene autenticato automaticamente
2. **Ordinazione Rapida**: Menu intuitivo con personalizzazione pizze
3. **Pannello Ristoratore Nascosto**: Accesso riservato allo staff tramite PIN
4. **Sincronizzazione in Tempo Reale**: Gli ordini si aggiornano istantaneamente tra cliente e ristoratore
5. **Nessun Backend Richiesto**: Tutto funziona localmente tramite Context API

---

## 🚀 Flusso Utente

### **Modalità Cliente**

```
1. Cliente arriva al tavolo
   ↓
2. Inquadra QR code sul tavolo
   ↓
3. Auto-login (es. "Tavolo 5")
   ↓
4. Naviga menu e ordina pizze
   ↓
5. Invia ordine
   ↓
6. Vede stato in tempo reale:
   📝 Ricevuto → 👨‍🍳 In Preparazione → 🔥 In Forno → ✅ Pronto
```

### **Modalità Ristoratore**

```
1. Tap icona nascosta 🔧 (angolo basso-sinistra)
   ↓
2. Inserisce PIN: 1234
   ↓
3. Accede al Pannello Cucina
   ↓
4. Vede ordini in arrivo
   ↓
5. Cambia stato ordini con pulsanti
   ↓
6. Cliente vede aggiornamento ISTANTANEO
```

---

## 🔑 Funzionalità Implementate

### ✅ **Auto-Login QR Code**

- Scanner nativo fotocamera
- Riconoscimento QR formato: `SCROCCHIARELLA_TAVOLO_X`
- Salvataggio automatico numero tavolo
- Nessuna richiesta credenziali

### ✅ **Menu Dinamico**

- Categorie visuali con gradients colorati
- Ricerca e filtri
- Immagini pizze con lazy loading
- Personalizzazione ingredienti (Pizza Constructor)
- Sistema preferiti

### ✅ **Carrello Intelligente**

- Aggiunta/rimozione rapida
- Modifica quantità
- Calcolo totale in tempo reale
- Invio ordine con numero tavolo

### ✅ **Tracking Ordine Real-Time**

- Barra persistente con stato
- Notifiche cambio stato
- Feedback vibrazione (haptic)
- Emoji dinamiche per ogni stato

### ✅ **Pannello Ristoratore**

- Accesso con PIN (1234)
- Vista ordini attivi
- Cambio stato con 1 tap
- Statistiche in tempo reale
- Design ottimizzato tablet

### ✅ **Tema Chiaro/Scuro**

- Switch automatico sistema
- Glassmorphism adattivo
- Palette Mastrociccio (arancione/marrone)

---

## 🛠️ Stack Tecnologico

| Componente      | Tecnologia                    |
| --------------- | ----------------------------- |
| **Framework**   | React Native + Expo SDK 54    |
| **Routing**     | Expo Router (file-based)      |
| **Styling**     | StyleSheet + Linear Gradients |
| **State**       | Context API (NO Redux)        |
| **Persistenza** | AsyncStorage (locale)         |
| **Camera**      | expo-camera (QR Scanner)      |
| **Animazioni**  | Animated API (native)         |
| **Immagini**    | expo-image (lazy loading)     |
| **Blur**        | expo-blur (glassmorphism)     |
| **Haptics**     | expo-haptics (feedback)       |

---

## 📂 Struttura Progetto

```
scrocchiarella/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Layout tabs con floating bar
│   │   ├── index.tsx          # Home con QR scanner
│   │   ├── menu.tsx           # Menu unificato
│   │   ├── carrello.tsx       # Carrello
│   │   ├── ordini.tsx         # Storico ordini
│   │   └── impostazioni.tsx   # Tema e preferenze
│   └── _layout.tsx            # Root con providers
│
├── components/
│   ├── carrello-context.tsx        # State carrello
│   ├── ordini-context.tsx          # State ordini (sync!)
│   ├── tavolo-context.tsx          # Auto-login + PIN
│   ├── preferiti-context.tsx       # Preferiti
│   ├── theme-context.tsx           # Tema dinamico
│   │
│   ├── qr-scanner.tsx              # Scanner QR tavolo
│   ├── pin-modal.tsx               # Modal PIN ristoratore
│   ├── pannello-ristoratore.tsx    # Dashboard ordini staff
│   │
│   ├── unified-menu.tsx            # Menu categorizzato
│   ├── mastrociccio-pizza-constructor.tsx  # Personalizzazione
│   ├── carrello-screen.tsx         # Vista carrello
│   ├── ordini-screen.tsx           # Vista ordini
│   └── order-tracking-bar.tsx      # Barra stato ordine
│
├── utils/
│   ├── animations.ts           # Hook animazioni
│   └── haptics.ts              # Feedback tattile
│
├── constants/
│   ├── theme.ts                # Colori base
│   └── mastrociccio-colors.ts  # Palette custom
│
└── assets/
    ├── images/
    │   └── logo.png            # Logo app
    ├── pizze.json              # Database pizze
    └── ingredienti.json        # Database ingredienti
```

---

## 🔄 Come Funziona la Sincronizzazione (Senza Backend!)

### **Architettura State Management**

```typescript
// STESSO CONTEXT CONDIVISO!

OrdiniContext {
  ordini: Ordine[]  // Array condiviso

  // Cliente chiama:
  creaOrdine(pizze, tavoloId) → Aggiunge a `ordini`

  // Ristoratore chiama:
  cambiaStatoOrdine(id, 'preparazione') → Modifica in `ordini`

  // ENTRAMBI leggono dallo stesso `ordini`!
  // → SYNC AUTOMATICA ⚡
}
```

### **Flusso Completo**

```
┌──────────────────────────────────────┐
│  CLIENTE (Home)                      │
│  ├─ Scansiona QR → tavoloId = "5"   │
│  ├─ Ordina 2 pizze                  │
│  └─ Invia ordine                    │
│      ↓                               │
│  creaOrdine(pizze, "5")              │
│      ↓                               │
│  ordini.push({                       │
│    id: "ORD-123",                    │
│    tavoloId: "5",                    │
│    stato: "ricevuto",                │
│    pizze: [...]                      │
│  })                                  │
└──────────────────────────────────────┘
         ↓
    [ORDINI CONTEXT]
         ↓
┌──────────────────────────────────────┐
│  RISTORATORE (Pannello)              │
│  ├─ Vede ordine "ORD-123"            │
│  │  Tavolo 5 | 2 pizze               │
│  └─ Clicca "Inizia Preparazione"    │
│      ↓                               │
│  cambiaStatoOrdine("ORD-123",        │
│                    "preparazione")   │
│      ↓                               │
│  ordini.map(o => o.id === "ORD-123" │
│    ? {...o, stato: "preparazione"}  │
│    : o)                              │
└──────────────────────────────────────┘
         ↓
    [ORDINI CONTEXT]
         ↓
┌──────────────────────────────────────┐
│  CLIENTE (Home)                      │
│  ├─ OrderTrackingBar si aggiorna!   │
│  └─ Mostra: "👨‍🍳 In Preparazione"   │
│      + Vibrazione haptic             │
└──────────────────────────────────────┘
```

**⚡ Istantaneo perché è la stessa app, stesso stato!**

---

## 🎓 Per l'Esame - Cosa Dimostrare

### **1. UX Moderna**

- "Nessun login richiesto → QR auto-login"
- "Menu visuale con immagini"
- "Personalizzazione pizza touch-based"
- "Feedback immediato (animazioni + vibrazione)"

### **2. Architettura Scalabile**

- "Context API per state management"
- "Componenti riutilizzabili"
- "Separazione logica (screens/components/utils)"
- "Pronto per backend futuro"

### **3. Design System Coerente**

- "Tema chiaro/scuro dinamico"
- "Glassmorphism moderno"
- "Palette colori personalizzata (Mastrociccio)"
- "Animazioni fluide"

### **4. Funzionalità Complete**

- "Dalla scansione QR al tracking ordine"
- "Pannello ristoratore funzionale"
- "Sincronizzazione real-time (local)"
- "Persistenza dati (AsyncStorage)"

---

## 📱 Come Testare

### **Setup Iniziale**

```bash
# Installa dipendenze
npm install

# Avvia Expo
npx expo start

# Scansiona QR con Expo Go (iOS/Android)
```

### **Test Flusso Cliente**

1. Apri app
2. Tap "📷 Scansiona QR Tavolo"
3. Inquadra QR (o skippa con "Tavolo 1" hardcoded)
4. Vai su "Menu" tab
5. Aggiungi pizze al carrello
6. Vai su "Carrello" tab
7. Tap "Invia Ordine"
8. Torna su "Home" → Vedi barra tracking

### **Test Flusso Ristoratore**

1. Dalla Home, tap icona 🔧 (angolo basso-sinistra)
2. Inserisci PIN: **1234**
3. Vedi pannello cucina con ordini
4. Tap su ordine per dettagli
5. Tap "Inizia Preparazione"
6. Torna alla Home (esci pannello)
7. **Vedi stato aggiornato istantaneamente!**

### **Generare QR Code di Test**

Usa https://www.qr-code-generator.com/ con:

```
SCROCCHIARELLA_TAVOLO_1
SCROCCHIARELLA_TAVOLO_2
SCROCCHIARELLA_TAVOLO_3
...
```

---

## 🔒 Sicurezza (Per Prototipo)

### **PIN Ristoratore**

- **Default**: `1234`
- **Modifica in**: `components/tavolo-context.tsx`
- **Produzione**: Usare autenticazione JWT

### **Limitazioni Prototipo**

- ❌ Dati persistono solo in locale (no cloud)
- ❌ Sincronizzazione funziona solo su stesso dispositivo
- ❌ Nessuna validazione server-side
- ✅ **Perfetto per demo/esame universitario!**

---

## 🚀 Evoluzione Futura (Post-Esame)

Per portare in produzione:

### **Backend Necessario**

```
Firebase/Supabase:
├─ Authentication (utenti reali)
├─ Firestore (database ordini)
├─ Real-time sync (WebSocket)
└─ Cloud Functions (logica business)
```

### **App Separate**

```
- App Cliente (questa) → App Store
- App Staff → Dashboard tablet cucina
- Admin Panel → Web (gestione menu, stats)
```

### **Pagamenti**

```
- Stripe/PayPal integration
- Split bill
- Mance digitali
```

---

## 👨‍💻 Autore

**Progetto Universitario**

- Tecnologie: React Native, Expo, TypeScript
- Design: Glassmorphism + Mastrociccio palette
- Anno: 2025

---

## 📝 Note Tecniche

### **Perché Nessun Backend?**

1. Requisito progetto: "prototipo non in produzione"
2. Semplifica testing (no configurazione server)
3. Dimostra competenze React/State Management
4. Setup rapido per professore

### **Come Funziona Sync Senza Server?**

- **Stessa app**: Pannello ristoratore è un modal nascosto
- **Stesso state**: OrdiniContext condiviso
- **Update immediati**: setState → re-render automatico

### **Limitazioni**

- Solo 1 dispositivo (no multi-device)
- Ordini persi se app chiusa (no persistenza cloud)
- Nessuna autenticazione reale

### **Vantaggi per Esame**

- ✅ Setup zero
- ✅ Funziona offline
- ✅ Demo rapida e fluida
- ✅ Codice pulito e leggibile
- ✅ Soddisfa tutti i requisiti UX

---

## 🎯 Conclusione

**Scrocchiarella** dimostra:

- ✅ Competenze React Native avanzate
- ✅ UX/UI design moderna
- ✅ Architettura scalabile
- ✅ Problem solving creativo (sync senza backend)

**Voto atteso**: 30/30 ⭐⭐⭐

---

## 📞 Supporto

Per domande durante l'esame:

- Codice: Tutto commentato e leggibile
- Architettura: Context API standard
- Flow: Documentato in questo README

**In bocca al lupo! 🍀**

