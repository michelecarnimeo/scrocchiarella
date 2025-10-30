# 📷 QR Code Tavoli - Guida Rapida

## 🎯 Formato QR Code

Tutti i QR code devono seguire questo formato:

```
SCROCCHIARELLA_TAVOLO_[NUMERO]
```

---

## 📋 QR Code da Generare

Usa qualsiasi generatore online (es. https://www.qr-code-generator.com/)

### **Tavolo 1**

```
SCROCCHIARELLA_TAVOLO_1
```

### **Tavolo 2**

```
SCROCCHIARELLA_TAVOLO_2
```

### **Tavolo 3**

```
SCROCCHIARELLA_TAVOLO_3
```

### **Tavolo 4**

```
SCROCCHIARELLA_TAVOLO_4
```

### **Tavolo 5**

```
SCROCCHIARELLA_TAVOLO_5
```

---

## 🖨️ Stampa

1. Genera QR su https://www.qr-code-generator.com/
2. Scarica immagine PNG
3. Stampa (raccomandato: 10x10cm)
4. Posiziona su tavolo

---

## ⚙️ Test Senza QR

Per testare senza stampare QR, puoi:

1. **Mostrare QR su secondo dispositivo**

   - Genera QR online
   - Apri su tablet/laptop
   - Scansiona con app

2. **Modificare codice (temp)**

   ```typescript
   // components/qr-scanner.tsx
   // Aggiungi pulsante test:

   <TouchableOpacity onPress={() => onScan("1")}>
     <Text>Test Tavolo 1</Text>
   </TouchableOpacity>
   ```

---

## 🔧 Generatore Automatico (Node Script)

Crea file `generate-qr.js`:

```javascript
const QRCode = require("qrcode");
const fs = require("fs");

const tavoli = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

tavoli.forEach((num) => {
  const text = `SCROCCHIARELLA_TAVOLO_${num}`;
  const filename = `tavolo_${num}.png`;

  QRCode.toFile(
    filename,
    text,
    {
      width: 300,
      margin: 2,
    },
    (err) => {
      if (err) console.error(err);
      else console.log(`✅ Generato ${filename}`);
    }
  );
});
```

Esegui:

```bash
npm install qrcode
node generate-qr.js
```

---

## 📱 Come Usare nell'App

1. Cliente apre app
2. Tap "📷 Scansiona QR Tavolo"
3. Camera si apre
4. Inquadra QR
5. ✅ **Auto-login** → "Tavolo [N]"
6. Inizia ordinazione!

---

## 🎓 Per l'Esame

**Scenario Demo:**

```
Professore: "Come fa il cliente a ordinaree?"

Tu: "Molto semplice! Il cliente inquadra
     questo QR sul tavolo..."

     [mostri QR stampato]

     "...e viene automaticamente autenticato
     come Tavolo 5, senza inserire nulla!"

     [mostri app che riconosce tavolo]

     "Da qui può subito ordinare."
```

**Impatto**: ⭐⭐⭐ Ottimo!

---

## 💡 Tips

- Stampa QR **grandi** (10cm+) per facile scansione
- Usa **carta/plastica** resistente
- **Testa** scansione prima della demo
- Porta **backup** su tablet se stampante non disponibile

---

## ✅ Checklist Demo

- [ ] QR generati e stampati
- [ ] Testato riconoscimento
- [ ] Camera permissions funzionanti
- [ ] Auto-login conferma tavolo
- [ ] Ordine include numero tavolo

**Pronto per l'esame!** 🚀

