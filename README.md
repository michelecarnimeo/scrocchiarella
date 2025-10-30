# 🍕 Scrocchiarella

**App mobile per ordinazione rapida in pizzeria** con QR code auto-login, personalizzazione pizze, tracking ordini real-time e pannello ristoratore.

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-1B1F23?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)

---

## 📋 Descrizione

**Scrocchiarella** è un prototipo di app mobile per ordinazione rapida in pizzeria, sviluppato come progetto universitario. L'app simula un sistema completo di gestione ordini senza necessità di backend, utilizzando Context API per la sincronizzazione locale tra cliente e ristoratore.

### 🎯 Caratteristiche Principali

- 🔐 **Auto-Login con QR Code**: Scansiona il QR sul tavolo per autenticarti automaticamente
- 🍕 **Menu Interattivo**: Naviga il menu completo con immagini e personalizzazione pizze
- 🛒 **Carrello Intelligente**: Gestione ordini con calcolo totale in tempo reale
- 📊 **Tracking Ordini Real-Time**: Segui lo stato del tuo ordine dalla cucina al tavolo
- 👨‍🍳 **Pannello Ristoratore**: Dashboard nascosta per gestire ordini (PIN: 1234)
- 🎨 **Tema Chiaro/Scuro**: Design moderno con effetto glassmorphism
- 📱 **100% Offline**: Nessun backend richiesto, tutto funziona in locale

---

## 🚀 Flusso Utente

### Modalità Cliente

```
1. Scansiona QR code sul tavolo 📷
   ↓
2. Auto-login (es. "Tavolo 5")
   ↓
3. Sfoglia menu e personalizza pizze 🍕
   ↓
4. Aggiungi al carrello 🛒
   ↓
5. Invia ordine ✅
   ↓
6. Traccia stato in tempo reale:
   📝 Ricevuto → 👨‍🍳 In Preparazione → 🔥 In Forno → ✅ Pronto
```

### Modalità Ristoratore

```
1. Tap icona nascosta 🔧 (home, angolo basso-sinistra)
   ↓
2. Inserisci PIN: 1234 🔐
   ↓
3. Visualizza ordini in arrivo 📋
   ↓
4. Cambia stato ordini con un tap 👆
   ↓
5. Il cliente vede l'aggiornamento ISTANTANEO! ⚡
```

---

## 🛠️ Stack Tecnologico

| Componente      | Tecnologia                         |
| --------------- | ---------------------------------- |
| **Framework**   | React Native 0.81 + Expo SDK 54    |
| **Linguaggio**  | TypeScript 5.9                     |
| **Routing**     | Expo Router (file-based)           |
| **State**       | Context API (NO Redux)             |
| **Persistenza** | AsyncStorage (locale)              |
| **Camera**      | expo-camera (QR Scanner)           |
| **Animazioni**  | Animated API (native)              |
| **UI/UX**       | Linear Gradients + expo-blur       |
| **Feedback**    | expo-haptics (vibrazione)          |
| **Immagini**    | expo-image (lazy loading)          |

---

## 📂 Struttura Progetto

```
scrocchiarella/
├── app/
│   ├── (tabs)/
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
│   ├── theme-context.tsx           # Tema dinamico
│   ├── qr-scanner.tsx              # Scanner QR
│   ├── pannello-ristoratore.tsx    # Dashboard staff
│   ├── unified-menu.tsx            # Menu completo
│   ├── mastrociccio-pizza-constructor.tsx  # Personalizzazione
│   └── order-tracking-bar.tsx      # Barra tracking ordine
│
├── assets/
│   ├── pizze.json              # Database pizze
│   ├── ingredienti.json        # Database ingredienti
│   ├── bevande.json            # Bevande
│   ├── dessert.json            # Dessert
│   └── images/                 # Logo e icone
│
├── constants/
│   ├── theme.ts                # Colori base
│   ├── mastrociccio-colors.ts  # Palette custom
│   └── styles.ts               # Stili globali
│
└── utils/
    ├── animations.ts           # Hook animazioni
    └── haptics.ts              # Feedback tattile
```

---

## 📱 Setup & Installazione

### Prerequisiti

- Node.js 18+ 
- npm o yarn
- Expo Go app (iOS/Android) per testing

### Installazione

```bash
# Clona repository
git clone https://github.com/michelecarnimeo/scrocchiarella.git
cd scrocchiarella

# Installa dipendenze
npm install

# Avvia Expo
npx expo start
```

### Test su Dispositivo

1. Installa **Expo Go** dal tuo app store
2. Scansiona il QR code che appare nel terminale
3. L'app si aprirà automaticamente

---

## 🎮 Come Testare

### Test Flusso Cliente

1. Apri l'app
2. Tap **"📷 Scansiona QR Tavolo"**
3. Scansiona QR (o usa skip per "Tavolo 1")
4. Vai su tab **"Menu"**
5. Aggiungi pizze al carrello
6. Vai su tab **"Carrello"**
7. Tap **"Invia Ordine"**
8. Torna su **"Home"** → Vedi barra tracking ordine

### Test Flusso Ristoratore

1. Dalla Home, tap icona **🔧** (angolo basso-sinistra)
2. Inserisci PIN: **1234**
3. Vedi pannello cucina con ordini
4. Tap su un ordine per vedere dettagli
5. Tap **"Inizia Preparazione"**
6. Esci dal pannello
7. **Vedi stato aggiornato istantaneamente sulla Home!** ⚡

### Generare QR Code di Test

Usa [QR Code Generator](https://www.qr-code-generator.com/) con formato:

```
SCROCCHIARELLA_TAVOLO_1
SCROCCHIARELLA_TAVOLO_2
SCROCCHIARELLA_TAVOLO_3
```

---

## 🔄 Come Funziona la Sincronizzazione (Senza Backend!)

L'app utilizza un'architettura intelligente basata su **Context API condiviso**:

```typescript
// STESSO CONTEXT CONDIVISO tra Cliente e Ristoratore!

OrdiniContext {
  ordini: Ordine[]  // Array condiviso

  // Cliente chiama:
  creaOrdine(pizze, tavoloId) → Aggiunge a ordini[]

  // Ristoratore chiama:
  cambiaStatoOrdine(id, 'preparazione') → Modifica ordini[]

  // ENTRAMBI leggono dallo stesso ordini[] → SYNC AUTOMATICA! ⚡
}
```

**Vantaggi per il Prototipo:**
- ✅ Setup zero (no configurazione server)
- ✅ Funziona offline
- ✅ Demo rapida e fluida
- ✅ Codice pulito e leggibile

**Limitazioni:**
- ❌ Solo 1 dispositivo (no multi-device sync)
- ❌ Dati persi se app chiusa (no cloud)

---

## 🎨 Design & UX

### Tema Mastrociccio

Palette colori personalizzata ispirata alla tradizione pizzaiola:

- **Primario**: Arancione caldo (#FF6B35)
- **Secondario**: Marrone terra (#6B4226)
- **Accenti**: Oro (#FFB84D)
- **Glassmorphism**: Effetti blur adattivi

### Animazioni

- Transizioni fluide con Animated API
- Feedback haptic su ogni azione
- Skeleton loaders durante caricamento
- Confetti burst su ordine completato

---

## 📚 Funzionalità Dettagliate

### ✅ Auto-Login QR Code
- Scanner fotocamera nativo
- Riconoscimento formato `SCROCCHIARELLA_TAVOLO_X`
- Salvataggio automatico numero tavolo
- Nessuna richiesta credenziali

### ✅ Menu Dinamico
- Categorie con gradients colorati
- Ricerca e filtri multipli
- Lazy loading immagini
- Sistema preferiti persistente
- Pizza Constructor per personalizzazione

### ✅ Carrello Intelligente
- Aggiunta/rimozione rapida
- Modifica quantità
- Calcolo totale real-time
- Note speciali per pizza
- Validazione pre-invio

### ✅ Tracking Ordine
- Barra persistente con stato corrente
- 4 stati: Ricevuto → Preparazione → Forno → Pronto
- Notifiche cambio stato
- Feedback vibrazione haptic
- Timeline visuale

### ✅ Pannello Ristoratore
- Accesso protetto PIN (1234)
- Vista ordini attivi
- Dettagli ordine completi
- Cambio stato con 1 tap
- Design ottimizzato tablet

---

## 🔒 Sicurezza

### PIN Ristoratore
- **Default**: `1234`
- **Modifica in**: `components/tavolo-context.tsx` (riga 9)
- **Produzione**: Sostituire con autenticazione JWT

### Limitazioni Prototipo
- ⚠️ Dati solo in locale (no cloud)
- ⚠️ PIN hardcoded (no hash)
- ⚠️ Nessuna validazione server-side
- ✅ **Perfetto per demo/esame!**

---

## 🚀 Evoluzione Futura

Per portare l'app in produzione:

### Backend Necessario
```
Firebase/Supabase:
├─ Authentication (Google, Email)
├─ Firestore (database ordini real-time)
├─ Cloud Functions (logica business)
└─ Cloud Storage (immagini menu)
```

### Nuove Features
- 💳 Integrazione pagamenti (Stripe/PayPal)
- 🔔 Notifiche push ordini
- 📊 Analytics e statistiche
- 👥 Split bill / divisione conto
- 🌍 Multi-lingua (i18n)
- 🎁 Sistema fedeltà e sconti

### App Separate
```
- App Cliente → iOS/Android (questa)
- App Staff → Tablet cucina
- Admin Panel → Web dashboard
```

---

## 📄 Documentazione Aggiuntiva

- [README_PROTOTIPO.md](./README_PROTOTIPO.md) - Documentazione completa progetto
- [PANNELLO_CUCINA.md](./PANNELLO_CUCINA.md) - Guida pannello ristoratore
- [QR_TAVOLI.md](./QR_TAVOLI.md) - Sistema QR code tavoli
- [QR_TAVOLI_TEST.md](./QR_TAVOLI_TEST.md) - QR code per testing

---

## 🎓 Progetto Universitario

Questo progetto dimostra:

- ✅ Competenze React Native avanzate
- ✅ UX/UI design moderna
- ✅ Architettura scalabile e mantenibile
- ✅ Problem solving creativo (sync senza backend)
- ✅ Best practices TypeScript
- ✅ Gestione state complessa

**Stack**: React Native, Expo, TypeScript, Context API  
**Anno**: 2025  
**Tipologia**: Prototipo non in produzione  

---

## 👨‍💻 Autore

**Michele Carnimeo**

- GitHub: [@michelecarnimeo](https://github.com/michelecarnimeo)
- Repository: [scrocchiarella](https://github.com/michelecarnimeo/scrocchiarella)

---

## 📝 License

Progetto universitario - Uso educativo

---

## 🙏 Ringraziamenti

- **Expo Team** per il framework eccezionale
- **React Native Community** per le risorse
- **Mastrociccio** per l'ispirazione del nome e colori

---

## 📞 Supporto

Per domande o problemi:

1. Controlla la [documentazione completa](./README_PROTOTIPO.md)
2. Verifica i [QR code di test](./QR_TAVOLI_TEST.md)
3. Leggi la guida del [pannello cucina](./PANNELLO_CUCINA.md)

**In bocca al lupo! 🍀🍕**

---

<p align="center">
  Made with ❤️ and 🍕 in Italy
</p>
