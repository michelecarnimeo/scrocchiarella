# 🍕 QR Code per Tavoli - Test Scrocchiarella

## 📱 Come Testare la Funzione QR

### **1. Genera QR Code per Tavoli**

Usa qualsiasi generatore QR online (es. qr-code-generator.com) e crea QR con questo formato:

```
SCROCCHIARELLA_TAVOLO_1
SCROCCHIARELLA_TAVOLO_2
SCROCCHIARELLA_TAVOLO_3
SCROCCHIARELLA_TAVOLO_5
SCROCCHIARELLA_TAVOLO_10
```

### **2. Test della Funzione**

1. **Apri l'app** su dispositivo mobile
2. **Tocca l'icona 📱** in basso a destra (visibile solo se non hai tavolo assegnato)
3. **Consenti** l'accesso alla fotocamera
4. **Inquadra** il QR code del tavolo
5. **Verifica** che appaia "✅ Tavolo identificato! Benvenuto al Tavolo X"
6. **Controlla** nelle Impostazioni che il tavolo sia assegnato

### **3. QR Code Pronti per Test**

**Tavolo 1:**

```
SCROCCHIARELLA_TAVOLO_1
```

**Tavolo 2:**

```
SCROCCHIARELLA_TAVOLO_2
```

**Tavolo 5:**

```
SCROCCHIARELLA_TAVOLO_5
```

### **4. Funzionalità Verificate**

- ✅ **Scansione QR** funzionante
- ✅ **Autologin** al tavolo
- ✅ **Gestione permessi** fotocamera
- ✅ **Validazione** formato QR
- ✅ **Feedback** visivo e haptic
- ✅ **UI** con overlay e istruzioni

### **5. Come Funziona**

1. **Formato QR**: `SCROCCHIARELLA_TAVOLO_[NUMERO]`
2. **Validazione**: Solo QR con formato corretto vengono accettati
3. **Autologin**: Il tavolo viene automaticamente assegnato
4. **Persistenza**: Il tavolo rimane assegnato fino a logout
5. **UI**: Icona QR visibile solo se nessun tavolo assegnato

### **6. Test Scenari**

- ✅ **QR Valido**: Tavolo assegnato correttamente
- ✅ **QR Non Valido**: Messaggio di errore + riprova
- ✅ **Permessi Negati**: Richiesta permessi fotocamera
- ✅ **Tavolo Già Assegnato**: Icona QR nascosta
- ✅ **Modalità Ristoratore**: Icona QR nascosta

---

## 🎯 **Risultato**

La funzione QR è **completamente funzionante** e pronta per la demo dell'esame universitario!

**Per testare**: Genera QR con il formato sopra e scansiona dall'app! 📱✨
