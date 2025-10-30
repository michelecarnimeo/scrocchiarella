import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface TavoloContextType {
  tavoloId: string | null;
  isRistoratore: boolean;
  setTavoloId: (id: string) => void;
  logout: () => void;
  loginRistoratore: (pin: string) => boolean;
  logoutRistoratore: () => void;
}

const TavoloContext = createContext<TavoloContextType | undefined>(undefined);

const PIN_RISTORATORE = '1234'; // PIN per accesso pannello ristoratore

export const TavoloProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tavoloId, setTavoloIdState] = useState<string | null>(null);
  const [isRistoratore, setIsRistoratore] = useState(false);

  // Carica tavolo salvato all'avvio
  useEffect(() => {
    const loadTavolo = async () => {
      const saved = await AsyncStorage.getItem('tavoloId');
      if (saved) {
        setTavoloIdState(saved);
      }
    };
    loadTavolo();
  }, []);

  const setTavoloId = async (id: string) => {
    setTavoloIdState(id);
    await AsyncStorage.setItem('tavoloId', id);
  };

  const logout = async () => {
    setTavoloIdState(null);
    await AsyncStorage.removeItem('tavoloId');
  };

  const loginRistoratore = (pin: string): boolean => {
    if (pin === PIN_RISTORATORE) {
      setIsRistoratore(true);
      return true;
    }
    return false;
  };

  const logoutRistoratore = () => {
    setIsRistoratore(false);
  };

  return (
    <TavoloContext.Provider
      value={{
        tavoloId,
        isRistoratore,
        setTavoloId,
        logout,
        loginRistoratore,
        logoutRistoratore,
      }}
    >
      {children}
    </TavoloContext.Provider>
  );
};

export const useTavolo = () => {
  const context = useContext(TavoloContext);
  if (!context) {
    throw new Error('useTavolo must be used within TavoloProvider');
  }
  return context;
};


