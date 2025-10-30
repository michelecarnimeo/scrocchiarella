import React, { createContext, useCallback, useContext, useState } from 'react';

// Tipi
export type StatoOrdine = 
  | 'ricevuto'        // Appena inviato dal cliente
  | 'preparazione'    // Chef ha iniziato a preparare
  | 'in_forno'        // Pizza in cottura
  | 'pronto'          // Pronto per ritiro/consegna
  | 'in_consegna'     // In viaggio verso cliente
  | 'completato';     // Consegnato/Ritirato

export interface Pizza {
  id: number;
  nome: string;
  ingredienti: string;
  prezzo: number;
  quantita: number;
  categoria?: string;
  immagine?: string;
  badge?: string;
  note?: string;  // Note personalizzate
}

export interface Ordine {
  id: string;
  pizze: Pizza[];
  totale: number;
  stato: StatoOrdine;
  timestamp: number;  // Quando è stato creato
  timestampStato: number;  // Ultimo aggiornamento stato
  tavoloId?: string;  // Numero tavolo (da QR code)
  clienteNome?: string;
  clienteTelefono?: string;
  note?: string;  // Note generali ordine
  tipoConsegna: 'domicilio' | 'asporto';
  indirizzo?: string;
  tempoStimato?: number;  // Minuti stimati
}

interface OrdiniContextType {
  // Stato
  ordini: Ordine[];
  ordiniAttivi: Ordine[];  // Non completati
  ordiniCompletati: Ordine[];
  
  // Azioni Cliente
  creaOrdine: (pizze: Pizza[], tavoloId?: string, note?: string, tipoConsegna?: 'domicilio' | 'asporto') => string;
  
  // Azioni Cucina
  aggiornaStatoOrdine: (ordineId: string, nuovoStato: StatoOrdine) => void;
  cambiaStatoOrdine: (ordineId: string, nuovoStato: StatoOrdine) => void; // Alias
  
  // Utility
  getOrdine: (ordineId: string) => Ordine | undefined;
  getOrdiniPerStato: (stato: StatoOrdine) => Ordine[];
  getTempoTrascorso: (ordineId: string) => number;  // Minuti dall'ultimo aggiornamento
  
  // Gestione Dati
  cancellaTuttiOrdini: () => void;
}

const OrdiniContext = createContext<OrdiniContextType | undefined>(undefined);

// Ordini di esempio per demo (rimuovi in produzione)
const ORDINI_MOCK: Ordine[] = [
  {
    id: 'DEMO-001',
    pizze: [
      { id: 1, nome: 'Margherita', ingredienti: 'Pomodoro, Mozzarella, Basilico', prezzo: 6.50, quantita: 2 },
      { id: 5, nome: 'Diavola', ingredienti: 'Pomodoro, Mozzarella, Salame piccante', prezzo: 7.50, quantita: 1 },
    ],
    totale: 20.50,
    stato: 'ricevuto',
    timestamp: Date.now() - 300000, // 5 minuti fa
    timestampStato: Date.now() - 300000,
    tavoloId: '3',
    tipoConsegna: 'asporto',
    tempoStimato: 20,
  },
  {
    id: 'DEMO-002',
    pizze: [
      { id: 2, nome: 'Capricciosa', ingredienti: 'Pomodoro, Mozzarella, Prosciutto, Funghi, Carciofi', prezzo: 8.00, quantita: 1 },
    ],
    totale: 8.00,
    stato: 'preparazione',
    timestamp: Date.now() - 600000, // 10 minuti fa
    timestampStato: Date.now() - 180000, // 3 minuti fa
    tavoloId: '7',
    tipoConsegna: 'asporto',
    tempoStimato: 15,
  },
];

export const OrdiniProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ordini, setOrdini] = useState<Ordine[]>(ORDINI_MOCK); // Inizializza con ordini mock

  // Crea nuovo ordine (cliente)
  const creaOrdine = useCallback((
    pizze: Pizza[], 
    tavoloId?: string,
    note?: string, 
    tipoConsegna: 'domicilio' | 'asporto' = 'asporto'
  ): string => {
    const nuovoOrdine: Ordine = {
      id: `ORD-${Date.now()}`,
      pizze,
      totale: pizze.reduce((sum, p) => sum + (p.prezzo * p.quantita), 0),
      stato: 'ricevuto',
      timestamp: Date.now(),
      timestampStato: Date.now(),
      tavoloId,
      note,
      tipoConsegna,
      tempoStimato: 25,  // Stima iniziale 25 minuti
    };

    setOrdini(prev => [nuovoOrdine, ...prev]);
    return nuovoOrdine.id;
  }, []);

  // Aggiorna stato ordine (cucina)
  const aggiornaStatoOrdine = useCallback((ordineId: string, nuovoStato: StatoOrdine) => {
    setOrdini(prev => prev.map(ordine => {
      if (ordine.id === ordineId) {
        return {
          ...ordine,
          stato: nuovoStato,
          timestampStato: Date.now(),
        };
      }
      return ordine;
    }));
  }, []);

  // Alias per pannello ristoratore
  const cambiaStatoOrdine = aggiornaStatoOrdine;

  // Get singolo ordine
  const getOrdine = useCallback((ordineId: string): Ordine | undefined => {
    return ordini.find(o => o.id === ordineId);
  }, [ordini]);

  // Get ordini per stato
  const getOrdiniPerStato = useCallback((stato: StatoOrdine): Ordine[] => {
    return ordini.filter(o => o.stato === stato);
  }, [ordini]);

  // Calcola tempo trascorso dall'ultimo aggiornamento (in minuti)
  const getTempoTrascorso = useCallback((ordineId: string): number => {
    const ordine = ordini.find(o => o.id === ordineId);
    if (!ordine) return 0;
    return Math.floor((Date.now() - ordine.timestampStato) / 60000);
  }, [ordini]);

  // Cancella tutti gli ordini
  const cancellaTuttiOrdini = useCallback(() => {
    setOrdini([]);
  }, []);

  // Ordini attivi (non completati)
  const ordiniAttivi = ordini.filter(o => o.stato !== 'completato');
  
  // Ordini completati
  const ordiniCompletati = ordini.filter(o => o.stato === 'completato');

  return (
    <OrdiniContext.Provider
      value={{
        ordini,
        ordiniAttivi,
        ordiniCompletati,
        creaOrdine,
        aggiornaStatoOrdine,
        cambiaStatoOrdine,
        getOrdine,
        getOrdiniPerStato,
        getTempoTrascorso,
        cancellaTuttiOrdini,
      }}
    >
      {children}
    </OrdiniContext.Provider>
  );
};

export const useOrdini = () => {
  const context = useContext(OrdiniContext);
  if (!context) {
    throw new Error('useOrdini deve essere usato all\'interno di OrdiniProvider');
  }
  return context;
};

