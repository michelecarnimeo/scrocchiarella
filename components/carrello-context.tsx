import { createContext, ReactNode, useContext, useState } from 'react';

export interface Personalizzazioni {
    impasto: string;
    impastoPrezzo?: number;
    cornicione: string;
    cornicionePrezzo?: number;
    ingredientiRimossi: string[];
    ingredientiExtra: { nome: string; quantita: number; prezzo?: number }[];
}

export interface Pizza {
    id: number;
    nome: string;
    ingredienti: string;
    prezzo: number;
    categoria?: string;
    immagine?: string;
    badge?: string;
    personalizzazioni?: Personalizzazioni;
}

export interface CarrelloItem {
    pizza: Pizza;
    quantita: number;
}

interface CarrelloContextType {
    carrello: CarrelloItem[];
    totale: number;
    aggiungiPizza: (pizza: Pizza) => void;
    rimuoviPizza: (index: number) => void;
    incrementaQuantita: (index: number) => void;
    decrementaQuantita: (index: number) => void;
    svuotaCarrello: () => void;
    ordini: CarrelloItem[][];
    inviaOrdine: () => void;
}

const CarrelloContext = createContext<CarrelloContextType | undefined>(undefined);

export const useCarrello = () => {
    const context = useContext(CarrelloContext);
    if (!context) throw new Error('useCarrello deve essere usato dentro CarrelloProvider');
    return context;
};

export const CarrelloProvider = ({ children }: { children: ReactNode }) => {
    const [carrello, setCarrello] = useState<CarrelloItem[]>([]);
    const [ordini, setOrdini] = useState<CarrelloItem[][]>([]);

    // Calcola il totale del carrello includendo personalizzazioni
    const calcolaTotaleConPersonalizzazioni = (item: CarrelloItem): number => {
        let prezzoUnitario = item.pizza.prezzo;
        
        // Aggiungi prezzo impasto speciale
        if (item.pizza.personalizzazioni?.impastoPrezzo) {
            prezzoUnitario += item.pizza.personalizzazioni.impastoPrezzo;
        }
        
        // Aggiungi prezzo cornicione speciale
        if (item.pizza.personalizzazioni?.cornicionePrezzo) {
            prezzoUnitario += item.pizza.personalizzazioni.cornicionePrezzo;
        }
        
        // Aggiungi prezzo ingredienti extra
        if (item.pizza.personalizzazioni?.ingredientiExtra) {
            item.pizza.personalizzazioni.ingredientiExtra.forEach(extra => {
                if (extra.prezzo) {
                    prezzoUnitario += extra.prezzo * extra.quantita;
                }
            });
        }
        
        return prezzoUnitario * item.quantita;
    };
    
    const totale = carrello.reduce((sum, item) => sum + calcolaTotaleConPersonalizzazioni(item), 0);

    const aggiungiPizza = (pizza: Pizza) => {
        setCarrello(prev => {
            // Controlla se esiste la stessa pizza con le stesse personalizzazioni
            const idx = prev.findIndex(item => {
                if (item.pizza.id !== pizza.id) return false;
                
                // Se entrambe non hanno personalizzazioni (aggiunte dal pulsante rapido), sono uguali
                if (!item.pizza.personalizzazioni && !pizza.personalizzazioni) return true;
                
                // Se solo una ha personalizzazioni, sono diverse
                if (!item.pizza.personalizzazioni || !pizza.personalizzazioni) return false;
                
                // Confronta le personalizzazioni
                return JSON.stringify(item.pizza.personalizzazioni) === JSON.stringify(pizza.personalizzazioni);
            });
            
            if (idx > -1) {
                // Incrementa quantità
                const nuovo = [...prev];
                nuovo[idx].quantita += 1;
                return nuovo;
            } else {
                return [...prev, { pizza, quantita: 1 }];
            }
        });
    };
    const rimuoviPizza = (index: number) => setCarrello(prev => prev.filter((_, i) => i !== index));
    
    const incrementaQuantita = (index: number) => {
        setCarrello(prev => prev.map((item, i) => 
            i === index ? { ...item, quantita: item.quantita + 1 } : item
        ));
    };
    
    const decrementaQuantita = (index: number) => {
        setCarrello(prev => prev.map((item, i) => {
            if (i === index) {
                // Se quantità diventa 0, rimuovi l'item
                if (item.quantita <= 1) {
                    return null;
                }
                return { ...item, quantita: item.quantita - 1 };
            }
            return item;
        }).filter(Boolean) as CarrelloItem[]);
    };
    
    const svuotaCarrello = () => setCarrello([]);
    const inviaOrdine = () => {
        if (carrello.length > 0) {
            setOrdini(prev => [...prev, carrello]);
            setCarrello([]);
        }
    };

    return (
        <CarrelloContext.Provider value={{ 
            carrello,
            totale,
            aggiungiPizza, 
            rimuoviPizza, 
            incrementaQuantita,
            decrementaQuantita,
            svuotaCarrello, 
            ordini, 
            inviaOrdine 
        }}>
            {children}
        </CarrelloContext.Provider>
    );
};
