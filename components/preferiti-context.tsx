import React, { createContext, useCallback, useContext, useState } from 'react';

export interface PizzaPreferita {
  id: number;
  nome: string;
  ingredienti: string;
  prezzo: number;
  categoria?: string;
  immagine?: string;
  badge?: string;
}

interface PreferitiContextType {
  preferiti: PizzaPreferita[];
  isPizzaPreferita: (pizzaId: number) => boolean;
  aggiungiPreferito: (pizza: PizzaPreferita) => void;
  rimuoviPreferito: (pizzaId: number) => void;
  togglePreferito: (pizza: PizzaPreferita) => void;
  rimuoviTuttiPreferiti: () => void;
}

const PreferitiContext = createContext<PreferitiContextType | undefined>(undefined);

export const PreferitiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferiti, setPreferiti] = useState<PizzaPreferita[]>([]);

  const isPizzaPreferita = useCallback(
    (pizzaId: number): boolean => {
      return preferiti.some((p) => p.id === pizzaId);
    },
    [preferiti]
  );

  const aggiungiPreferito = useCallback((pizza: PizzaPreferita) => {
    setPreferiti((prev) => {
      // Evita duplicati
      if (prev.some((p) => p.id === pizza.id)) {
        return prev;
      }
      return [...prev, pizza];
    });
  }, []);

  const rimuoviPreferito = useCallback((pizzaId: number) => {
    setPreferiti((prev) => prev.filter((p) => p.id !== pizzaId));
  }, []);

  const togglePreferito = useCallback(
    (pizza: PizzaPreferita) => {
      if (isPizzaPreferita(pizza.id)) {
        rimuoviPreferito(pizza.id);
      } else {
        aggiungiPreferito(pizza);
      }
    },
    [isPizzaPreferita, rimuoviPreferito, aggiungiPreferito]
  );

  const rimuoviTuttiPreferiti = useCallback(() => {
    setPreferiti([]);
  }, []);

  return (
    <PreferitiContext.Provider
      value={{
        preferiti,
        isPizzaPreferita,
        aggiungiPreferito,
        rimuoviPreferito,
        togglePreferito,
        rimuoviTuttiPreferiti,
      }}
    >
      {children}
    </PreferitiContext.Provider>
  );
};

export const usePreferiti = () => {
  const context = useContext(PreferitiContext);
  if (!context) {
    throw new Error('usePreferiti deve essere usato all\'interno di PreferitiProvider');
  }
  return context;
};

