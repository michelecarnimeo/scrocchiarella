# 🍕 Pannello Cucina - Implementazione Separata

## ⚠️ IMPORTANTE

Il Pannello Cucina **NON** deve essere visibile nell'app cliente per motivi di:

- **Sicurezza**: Gli utenti non devono poter cambiare lo stato degli ordini
- **UX**: Interfacce diverse per clienti e staff
- **Separazione dei ruoli**: Funzionalità riservate solo allo staff

---

## 🎯 OPZIONE 1: APP SEPARATA (CONSIGLIATA) ⭐⭐⭐

### Struttura del Progetto

```
scrocchiarella/           # App Cliente (questa)
scrocchiarella-staff/     # App Staff (nuova)
```

### Vantaggi

✅ **Sicurezza massima**: Codice completamente separato
✅ **Build separate**: Release indipendenti
✅ **Permessi diversi**: Notifiche push, accesso a ordini, ecc.
✅ **Store separati**: "Scrocchiarella" per clienti, "Scrocchiarella Staff" per chef
✅ **UX dedicata**: Design ottimizzato per tablet/chef

### Stack Tecnico

```bash
# Crea nuovo progetto Expo
npx create-expo-app scrocchiarella-staff --template blank-typescript

# Condividi logica comune via package
# Puoi creare un package @scrocchiarella/shared con:
# - Context ordini
# - Tipi TypeScript
# - Utilities
```

### Struttura App Staff

```
scrocchiarella-staff/
├─ app/
│  ├─ login.tsx              # Login con PIN/password
│  ├─ dashboard.tsx          # Dashboard ordini
│  ├─ ordine-detail.tsx      # Dettaglio singolo ordine
│  └─ impostazioni.tsx       # Impostazioni chef
├─ components/
│  ├─ ordine-card.tsx        # Card ordine con pulsanti stato
│  ├─ stato-selector.tsx     # Cambio stato rapido
│  └─ notifica-badge.tsx     # Badge nuovi ordini
└─ services/
   └─ api.ts                 # Chiamate API condivise
```

### Features Pannello Staff

- 🔐 **Login con PIN**: Accesso protetto
- 📦 **Ordini in Tempo Reale**: WebSocket o polling
- 🎛️ **Cambio Stato**: Pulsanti rapidi (Ricevuto → Preparazione → In Forno → Pronto)
- 🔔 **Notifiche Push**: Nuovo ordine ricevuto
- 📊 **Statistiche**: Ordini completati oggi, tempo medio, ecc.
- 🖨️ **Stampa Ricevute**: Integrazione stampante cucina

---

## 🎯 OPZIONE 2: WEB DASHBOARD ⭐⭐

### URL

```
https://admin.scrocchiarella.it/cucina
```

### Vantaggi

✅ **Multi-device**: Tablet, PC, smartphone
✅ **Deploy rapido**: No app store approval
✅ **Aggiornamenti istantanei**: No build native
✅ **Accesso remoto**: Dashboard da casa per gestione

### Stack Tecnico

```javascript
// Next.js + TailwindCSS + ShadcnUI
scrocchiarella-dashboard/
├─ app/
│  ├─ login/
│  ├─ cucina/
│  │  ├─ page.tsx          # Pannello ordini
│  │  └─ [id]/page.tsx     # Dettaglio ordine
│  └─ statistiche/
└─ components/
   └─ ordini-realtime.tsx  # Componente con WebSocket
```

### Deploy

```bash
# Vercel (gratis)
vercel deploy

# Oppure Netlify
netlify deploy
```

---

## 🎯 OPZIONE 3: MODAL NASCOSTO (NON CONSIGLIATA) ⭐

### Implementazione

```typescript
// app/(tabs)/index.tsx
const [tapCount, setTapCount] = useState(0);
const [showChefModal, setShowChefModal] = useState(false);

const handleLogoPress = () => {
  setTapCount((prev) => prev + 1);
  if (tapCount === 4) {
    // 5 tap totali
    setShowChefModal(true);
    setTapCount(0);
  }
  setTimeout(() => setTapCount(0), 3000);
};

// Modal con PIN
<Modal visible={showChefModal}>
  <PinInput onCorrect={() => setIsChef(true)} />
</Modal>;
```

### Svantaggi

❌ **Sicurezza bassa**: Utenti potrebbero scoprire il PIN
❌ **Codice nel bundle**: Aumenta dimensione app
❌ **UX confusa**: Stesso design per ruoli diversi
❌ **Review store**: Apple potrebbe rifiutare per "hidden features"

---

## 🚀 IMPLEMENTAZIONE CONSIGLIATA

### Step 1: Backend API

```typescript
// API Routes necessarie
POST   /api/orders              # Crea ordine (app cliente)
GET    /api/orders              # Lista ordini (app staff)
PATCH  /api/orders/:id/status   # Cambia stato (app staff)
GET    /api/orders/:id          # Dettaglio ordine

// Autenticazione
POST   /api/auth/login          # Login staff
POST   /api/auth/verify         # Verifica token
```

### Step 2: Database (Firebase/Supabase)

```javascript
// Schema Firestore
orders/
  {orderId}/
    - clientId: string
    - pizze: array
    - totale: number
    - stato: 'ricevuto' | 'preparazione' | ...
    - timestamp: timestamp
    - chef: string (chi sta preparando)
    - tempoPreparazione: number
```

### Step 3: Real-time Sync

```typescript
// App Cliente: Ascolta cambio stato
const ordineRef = doc(db, "orders", orderId);
onSnapshot(ordineRef, (doc) => {
  setStatoOrdine(doc.data().stato);
  // Mostra notifica: "Il tuo ordine è in preparazione!"
});

// App Staff: Cambia stato
const cambiaStato = async (orderId, nuovoStato) => {
  await updateDoc(doc(db, "orders", orderId), {
    stato: nuovoStato,
    aggiornato: serverTimestamp(),
  });
};
```

---

## 📱 UI/UX PANNELLO STAFF

### Dashboard Ordini (tablet landscape)

```
┌────────────────────────────────────────────┐
│ 🔥 SCROCCHIARELLA CUCINA    👨‍🍳 Mario   │
├────────────────────────────────────────────┤
│                                            │
│  NUOVI (3)    IN PREP (2)    IN FORNO (1) │
│                                            │
│  ┌──────┐    ┌──────┐       ┌──────┐      │
│  │ #042 │    │ #039 │       │ #038 │      │
│  │ 2🍕  │    │ 1🍕  │       │ 3🍕  │      │
│  │ 5min │    │ 8min │       │ 2min │      │
│  │[Inizia]   │[In Forno]    │[Pronto]     │
│  └──────┘    └──────┘       └──────┘      │
│                                            │
│  ┌──────┐    ┌──────┐                     │
│  │ #041 │    │ #040 │                     │
│  │ ...  │    │ ...  │                     │
│                                            │
└────────────────────────────────────────────┘
```

### Card Ordine Espansa

```
┌─────────────────────────┐
│ ORDINE #042             │
│ ⏰ Ricevuto: 12:34      │
├─────────────────────────┤
│ 🍕 Margherita x2        │
│    + Mozzarella extra   │
│                         │
│ 🍕 Diavola x1           │
│    + Salame piccante    │
├─────────────────────────┤
│ 💶 Totale: €18.00       │
├─────────────────────────┤
│ [Ricevuto]              │
│ [✅ Inizia Prep]        │
│ [In Forno]              │
│ [Pronto]                │
└─────────────────────────┘
```

---

## 🔒 SICUREZZA

### Autenticazione

```typescript
// Login con PIN numerico (4-6 cifre)
const PIN_CHEF = process.env.CHEF_PIN; // Memorizzato in env

// Oppure account multipli
const CHEFS = {
  mario: { pin: "1234", nome: "Mario" },
  luigi: { pin: "5678", nome: "Luigi" },
};
```

### Permissions (Firebase Rules)

```javascript
// Solo staff autenticato può modificare ordini
match /orders/{orderId} {
  allow read: if request.auth != null;
  allow update: if request.auth.token.role == 'chef';
}
```

---

## 📊 STATISTICHE TEMPO REALE

### Dashboard Stats

```typescript
interface StatsGiornaliere {
  ordiniTotali: number;
  ordiniCompletati: number;
  ordiniInCorso: number;
  tempoMedioPreparazione: number; // minuti
  pizzePiuOrdinate: { nome: string; count: number }[];
  fatturatoGiornaliero: number;
}
```

---

## 🎨 DESIGN PANNELLO STAFF

### Colori (tema scuro per cucina)

```css
--bg-dark: #1a1a1a;
--accent-red: #ff4444; /* Urgente */
--accent-orange: #ff6b35; /* In corso */
--accent-green: #10b981; /* Completato */
--accent-yellow: #ffc857; /* Attenzione */
```

### Font Grande (leggibile da lontano)

```css
font-size: 24px; /* Titoli */
font-size: 18px; /* Testo */
font-size: 32px; /* Numeri ordine */
```

---

## 🔔 NOTIFICHE

### Push Notification (App Staff)

```typescript
// Quando arriva nuovo ordine
expo -
  notifications.scheduleNotificationAsync({
    content: {
      title: "🍕 Nuovo Ordine!",
      body: "Ordine #042: 2 pizze",
      sound: "kitchen-bell.mp3",
      priority: "high",
    },
  });
```

### Audio Alert (Web Dashboard)

```typescript
const audio = new Audio("/sounds/new-order.mp3");
audio.play();
```

---

## 📝 CONCLUSIONE

**Scelta consigliata**: **OPZIONE 1 (App Separata)**

### Timeline Implementazione

```
Settimana 1: Setup backend API + database
Settimana 2: App staff (login + dashboard)
Settimana 3: Integrazione real-time + notifiche
Settimana 4: Testing + deploy
```

### Costi

- Firebase Realtime: ~$25/mese (per 100k operazioni)
- Expo Application Services: Gratis per development
- Deploy: Gratis (Vercel/Netlify per dashboard web)

---

## 📞 PROSSIMI PASSI

1. Decidi quale opzione implementare
2. Setup backend (Firebase/Supabase)
3. Crea progetto app staff oppure web dashboard
4. Integra real-time sync
5. Deploy e test

**Vuoi che ti aiuti con uno di questi step?** 🚀

