import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import bevandeData from '../assets/bevande.json';
import dessertData from '../assets/dessert.json';
import ingredientiData from '../assets/ingredienti.json';
import { MastrociccioColors } from '../constants/mastrociccio-colors';
import { hapticFeedback } from '../utils/haptics';
import { useThemedStyles } from './theme-context';

interface Pizza {
  id: number;
  nome: string;
  ingredienti: string;
  prezzo: number;
  categoria?: string;
  immagine?: string;
  badge?: string;
}

interface Ingrediente {
  id: number;
  nome: string;
  categoria: string;
  prezzo: number;
  emoji: string;
  disponibile: boolean;
}

interface Suggerito {
  id: number;
  nome: string;
  descrizione: string;
  prezzo: number;
  categoria: string;
  immagine: string;
  badge?: string;
  tipo: string;
}

interface MastrocciccioPizzaConstructorProps {
  pizza: Pizza | null;
  isVisible: boolean;
  onClose: () => void;
  onAddToCart: (pizza: Pizza, quantity: number) => void;
}

// Tipi per impasti e cornicioni
type TipoImpasto = 'classico' | 'integrale' | 'multicereali' | 'senza-glutine';
type TipoCornicione = 'normale' | 'ricotta' | 'philadelphia' | 'fontina';

export const MastrociccoPizzaConstructor: React.FC<MastrocciccioPizzaConstructorProps> = ({
  pizza,
  isVisible,
  onClose,
  onAddToCart,
}) => {
  const themed = useThemedStyles();
  const [ingredienti, setIngredienti] = useState<Ingrediente[]>([]);
  const [quantitaPizza, setQuantitaPizza] = useState(1);
  
  // STEP BY STEP STATES
  const [currentStep, setCurrentStep] = useState(1); // 1: Impasto, 2: Quantità Base, 3: Extra, 4: Cornicione, 5: Suggeriti
  const [impastaSelezionato, setImpastaSelezionato] = useState<TipoImpasto>('classico');
  const [cornicioneSelezionato, setCornicioneSelezionato] = useState<TipoCornicione>('normale');
  const [showRiepilogo, setShowRiepilogo] = useState(false);
  
  // Stati ingredienti
  const [ingredientiBase, setIngredientiBase] = useState<string[]>([]);
  const [ingredientiExtra, setIngredientiExtra] = useState<Record<number, number>>({});
  const [ingredientiBaseQuantity, setIngredientiBaseQuantity] = useState<Record<string, number>>({});
  
  // Stati suggeriti (bevande e dessert)
  const [suggeritiSelezionati, setSuggeritiSelezionati] = useState<Record<number, number>>({});

  // Animazioni
  const totalSlideAnim = useRef(new Animated.Value(0)).current;
  const totalOpacityAnim = useRef(new Animated.Value(1)).current;
  const buttonPulseAnim = useRef(new Animated.Value(1)).current;
  const quantityScaleAnim = useRef(new Animated.Value(1)).current;

  // Liste impasti e cornicioni
  const impasti = [
    { id: 'classico' as TipoImpasto, nome: 'Classico', emoji: '🍞', prezzo: 0, descrizione: 'Impasto tradizionale napoletano' },
    { id: 'integrale' as TipoImpasto, nome: 'Integrale', emoji: '🌾', prezzo: 1.5, descrizione: 'Con farina integrale' },
    { id: 'multicereali' as TipoImpasto, nome: 'Multicereali', emoji: '🌽', prezzo: 2.0, descrizione: 'Mix di cereali e semi' },
    { id: 'senza-glutine' as TipoImpasto, nome: 'Senza Glutine', emoji: '✨', prezzo: 3.0, descrizione: 'Per intolleranze' },
  ];

  const cornicioni = [
    { id: 'normale' as TipoCornicione, nome: 'Normale', emoji: '🍕', prezzo: 0, descrizione: 'Cornicione classico' },
    { id: 'ricotta' as TipoCornicione, nome: 'Ricotta', emoji: '🧀', prezzo: 2.0, descrizione: 'Ripieno di ricotta fresca' },
    { id: 'philadelphia' as TipoCornicione, nome: 'Philadelphia', emoji: '🧈', prezzo: 2.5, descrizione: 'Cremoso e delicato' },
    { id: 'fontina' as TipoCornicione, nome: 'Fontina', emoji: '🧀', prezzo: 2.0, descrizione: 'Morbida e burrosa' },
  ];

  // Ingredienti extra popolari in Italia (limitati)
  const ingredientiExtraFiltrati = ingredienti.filter(ing => 
    ['Mozzarella Extra', 'Bufala', 'Prosciutto Cotto', 'Prosciutto Crudo', 'Salame Piccante', 
     'Funghi', 'Rucola', 'Pomodorini', 'Basilico Fresco', 'Olive Nere', 
     'Gorgonzola', 'Nduja', 'Bresaola'].includes(ing.nome)
  );

  // Top suggeriti: bevande e dessert più popolari
  const topBevande: Suggerito[] = [
    bevandeData[0], // Coca-Cola
    bevandeData[4], // Acqua Naturale
    bevandeData[6], // Birra Moretti
  ];

  const topDessert: Suggerito[] = [
    dessertData[0], // Tiramisù
    dessertData[4], // Gelato Artigianale
    dessertData[2], // Cheesecake
  ];

  // Mappatura emoji
  const emojiMap: Record<string, string> = {
    'pomodoro': '🍅',
    'mozzarella': '🧀',
    'basilico': '🌿',
    'funghi': '🍄',
    'prosciutto': '🥓',
    'prosciutto cotto': '🥓',
    'prosciutto crudo': '🥓',
    'salame': '🌶️',
    'salame piccante': '🌶️',
    'salsiccia': '🌭',
    'olive': '🫒',
    'olive nere': '🫒',
    'cipolle': '🧅',
    'tonno': '🐟',
    'acciughe': '🐟',
    'gorgonzola': '🧀',
    'bufala': '🧀',
    'parmigiano': '🧀',
    'ricotta': '🧀',
    'rucola': '🌿',
    'melanzane': '🍆',
    'zucchine': '🥒',
    'peperoni': '🌶️',
    'carciofi': '🌿',
    'uovo': '🥚',
    'nduja': '🌶️',
    'bresaola': '🥩',
    'speck': '🥓',
    'pancetta': '🥓',
  };

  useEffect(() => {
    const ingredientiDisponibili = (ingredientiData as Ingrediente[]).filter(i => i.disponibile);
    setIngredienti(ingredientiDisponibili);
  }, []);

  useEffect(() => {
    if (isVisible && pizza) {
      // Reset all'apertura
      setCurrentStep(1);
      setQuantitaPizza(1);
      setIngredientiExtra({});
      setImpastaSelezionato('classico');
      setCornicioneSelezionato('normale');
      setSuggeritiSelezionati({});
      
      // Estrai ingredienti base
      const baseIngredienti = pizza.ingredienti
        .split(',')
        .map(ing => ing.trim())
        .filter(ing => ing.length > 0);
      
      setIngredientiBase(baseIngredienti);
      
      // Inizializza quantità base a 1
      const initialQuantities: Record<string, number> = {};
      baseIngredienti.forEach(ing => {
        initialQuantities[ing] = 1;
      });
      setIngredientiBaseQuantity(initialQuantities);
    }
  }, [isVisible, pizza?.id]);

  // Animazione quando cambia il prezzo totale
  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(totalSlideAnim, {
          toValue: -10,
          duration: 150,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(totalOpacityAnim, {
          toValue: 0.3,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(totalSlideAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(totalOpacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [impastaSelezionato, cornicioneSelezionato, ingredientiExtra, ingredientiBaseQuantity, suggeritiSelezionati, quantitaPizza]);

  // Animazione quando cambia la quantità
  useEffect(() => {
    Animated.sequence([
      Animated.spring(quantityScaleAnim, {
        toValue: 1.3,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.spring(quantityScaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, [quantitaPizza]);

  // Animazione continua del pulsante quando si è all'ultimo step
  useEffect(() => {
    if (currentStep === 5) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(buttonPulseAnim, {
            toValue: 1.03,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(buttonPulseAnim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      return () => pulseAnimation.stop();
    }
  }, [currentStep]);

  // Navigazione
  const goToNextStep = () => {
    if (currentStep < 5) {
      hapticFeedback.light();
      setCurrentStep(currentStep + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      hapticFeedback.light();
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (step: number) => {
    console.log('🔄 goToStep called:', step, 'currentStep:', currentStep);
    if (step >= 1 && step <= 5 && step <= currentStep) {
      hapticFeedback.medium();
      setCurrentStep(step);
      setShowRiepilogo(false);
    }
  };

  // Funzioni ingredienti
  const incrementaIngredienteExtra = (ingredienteId: number) => {
    hapticFeedback.selection();
    const quantitaAttuale = ingredientiExtra[ingredienteId] || 0;
    setIngredientiExtra({
      ...ingredientiExtra,
      [ingredienteId]: quantitaAttuale + 1,
    });
  };

  const decrementaIngredienteExtra = (ingredienteId: number) => {
    hapticFeedback.selection();
    const quantitaAttuale = ingredientiExtra[ingredienteId] || 0;
    if (quantitaAttuale > 1) {
      setIngredientiExtra({
        ...ingredientiExtra,
        [ingredienteId]: quantitaAttuale - 1,
      });
    } else {
      const { [ingredienteId]: _, ...resto } = ingredientiExtra;
      setIngredientiExtra(resto);
    }
  };

  const incrementaIngredienteBase = (ingredienteNome: string) => {
    hapticFeedback.light();
    setIngredientiBaseQuantity(prev => ({
      ...prev,
      [ingredienteNome]: (prev[ingredienteNome] || 0) + 1
    }));
  };

  const decrementaIngredienteBase = (ingredienteNome: string) => {
    hapticFeedback.light();
    setIngredientiBaseQuantity(prev => {
      const currentQty = prev[ingredienteNome] || 0;
      if (currentQty > 0) {
        return {
          ...prev,
          [ingredienteNome]: currentQty - 1
        };
      }
      return prev;
    });
  };

  const calcolaPrezzoTotale = () => {
    if (!pizza) return 0;
    let totale = pizza.prezzo;

    // Impasto
    const impasto = impasti.find(i => i.id === impastaSelezionato);
    if (impasto) totale += impasto.prezzo;

    // Cornicione
    const cornicione = cornicioni.find(c => c.id === cornicioneSelezionato);
    if (cornicione) totale += cornicione.prezzo;

    // Ingredienti base extra (oltre la quantità standard di 1)
    Object.entries(ingredientiBaseQuantity).forEach(([_, quantita]) => {
      if (quantita > 1) {
        // €1.00 per ogni porzione extra oltre la prima
        totale += (quantita - 1) * 1.0;
      }
    });

    // Extra
    Object.entries(ingredientiExtra).forEach(([ingredienteIdStr, quantita]) => {
      const ingredienteId = parseInt(ingredienteIdStr);
      const ing = ingredienti.find(i => i.id === ingredienteId);
      if (ing) totale += ing.prezzo * quantita;
    });

    return totale * quantitaPizza;
  };

  const handleAddToCart = () => {
    if (pizza) {
      hapticFeedback.success();
      
      // Crea la pizza con personalizzazioni
      // Calcola ingredienti rimossi (quelli con quantità 0)
      const ingredientiRimossi = ingredientiBase.filter(
        ing => ingredientiBaseQuantity[ing] === 0
      );
      
      // Prepara impasto e cornicione con prezzi
      const impasto = impasti.find(i => i.id === impastaSelezionato);
      const cornicione = cornicioni.find(c => c.id === cornicioneSelezionato);
      
      const extraList = Object.entries(ingredientiExtra)
        .filter(([_, q]) => q > 0)
        .map(([id, quantita]) => {
          const ing = ingredienti.find(i => i.id === parseInt(id));
          return {
            nome: ing?.nome || '',
            quantita,
            prezzo: ing?.prezzo || 0,
          };
        });
      
      const personalizzazioni = {
        impasto: impasto?.nome || impastaSelezionato,
        impastoPrezzo: impasto?.prezzo || 0,
        cornicione: cornicione?.nome || cornicioneSelezionato,
        cornicionePrezzo: cornicione?.prezzo || 0,
        ingredientiRimossi: ingredientiRimossi.length > 0 ? ingredientiRimossi : [],
        ingredientiExtra: extraList.length > 0 ? extraList : [],
      };
      
      const pizzaPersonalizzata = {
        ...pizza,
        personalizzazioni,
      };
      
      // Aggiungi la pizza
      onAddToCart(pizzaPersonalizzata, quantitaPizza);
      
      // Aggiungi i prodotti suggeriti (bevande e dessert)
      Object.entries(suggeritiSelezionati).forEach(([idKey, quantita]) => {
        const id = parseInt(idKey);
        
        // Bevande hanno id > 20000
        if (id >= 20000 && id < 30000) {
          const bevendaId = id - 20000;
          const bevanda = topBevande.find(b => b.id === bevendaId);
          if (bevanda) {
            // Aggiungi la bevanda al carrello
            for (let i = 0; i < quantita; i++) {
              onAddToCart(bevanda as any, 1);
            }
          }
        }
        
        // Dessert hanno id >= 30000
        if (id >= 30000) {
          const dessertId = id - 30000;
          const dessert = topDessert.find(d => d.id === dessertId);
          if (dessert) {
            // Aggiungi il dessert al carrello
            for (let i = 0; i < quantita; i++) {
              onAddToCart(dessert as any, 1);
            }
          }
        }
      });
      
      onClose();
    }
  };

  if (!pizza) return null;

  const totale = calcolaPrezzoTotale();

  return (
    <Modal visible={isVisible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: themed?.background?.primary || '#121212' }]}>
        {/* NAVBAR FISSA */}
        <View style={[styles.fixedNavbar, { 
          backgroundColor: themed?.isDark ? 'rgba(18, 18, 18, 0.95)' : 'rgba(255, 107, 53, 0.95)',
          borderBottomColor: themed?.isDark ? 'rgba(255, 107, 53, 0.3)' : 'rgba(255, 255, 255, 0.2)',
        }]}>
          <TouchableOpacity style={styles.navbarBackButton} onPress={currentStep > 1 ? goToPreviousStep : onClose}>
            <Text style={styles.navbarBackIcon}>←</Text>
          </TouchableOpacity>

          <View style={styles.navbarTitleContainer}>
            <Text style={[styles.navbarTitle, { color: themed?.isDark ? (themed?.text?.primary || '#fff') : MastrociccioColors.bianco }]}>
              {pizza.nome}
            </Text>
            <Text style={[styles.navbarSubtitle, { color: themed?.isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.8)' }]}>
              Step {currentStep} di 5
            </Text>
          </View>

          <View style={styles.navbarActions}>
            {/* Pulsante Riepilogo */}
            <TouchableOpacity 
              style={styles.navbarRiepilogoButton} 
              onPress={() => {
                hapticFeedback.medium();
                setShowRiepilogo(true);
              }}
            >
              <Text style={[styles.navbarRiepilogoIcon, { color: themed?.isDark ? (themed?.text?.primary || '#fff') : MastrociccioColors.bianco }]}>📋</Text>
            </TouchableOpacity>

            {/* Pulsante Chiudi */}
          <TouchableOpacity style={styles.navbarCloseButton} onPress={onClose}>
            <Text style={[styles.navbarCloseIcon, { color: themed?.isDark ? (themed?.text?.primary || '#fff') : MastrociccioColors.bianco }]}>✕</Text>
          </TouchableOpacity>
          </View>
        </View>

        {/* STEP INDICATOR CLICCABILE */}
        <View style={[styles.stepIndicator, { 
          backgroundColor: themed?.isDark ? 'rgba(18, 18, 18, 0.95)' : 'rgba(255, 107, 53, 0.15)',
        }]}>
          {[1, 2, 3, 4, 5].map((step) => (
            <View key={step} style={styles.stepItem}>
              <TouchableOpacity
                onPress={() => goToStep(step)}
                disabled={step > currentStep}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.stepCircle,
                  { 
                    backgroundColor: step <= currentStep 
                      ? MastrociccioColors.arancione
                      : 'rgba(150, 150, 150, 0.2)',
                    borderColor: step === currentStep 
                      ? '#fff'
                      : step < currentStep
                        ? MastrociccioColors.arancione
                        : 'rgba(150, 150, 150, 0.4)',
                  }
                ]}>
                  <Text style={[styles.stepNumber, { 
                    color: step <= currentStep ? MastrociccioColors.bianco : '#888' 
                  }]}>
                    {step < currentStep ? '✓' : step}
                  </Text>
                </View>
              </TouchableOpacity>
              {step < 5 && (
                <View style={[
                  styles.stepLine,
                  { backgroundColor: step < currentStep ? MastrociccioColors.arancione : 'rgba(150, 150, 150, 0.25)' }
                ]} />
              )}
            </View>
          ))}
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* STEP 1: SELEZIONE IMPASTO */}
          {currentStep === 1 && (
            <View style={[styles.stepContent, { backgroundColor: themed?.background?.secondary || '#1e1e1e' }]}>
              <Text style={[styles.stepMainTitle, { color: themed?.text?.primary || '#fff' }]}>
                🍞 Seleziona l'Impasto
              </Text>
              <Text style={[styles.stepSubtitle, { color: themed?.text?.secondary || '#999' }]}>
                Scegli la base perfetta per la tua pizza
              </Text>

              <View style={styles.optionsList}>
                {impasti.map((impasto) => (
                  <TouchableOpacity
                    key={impasto.id}
                    style={[
                      styles.optionCard,
                      { 
                        backgroundColor: themed?.isDark ? 'rgba(255, 183, 77, 0.12)' : 'rgba(255, 183, 77, 0.15)',
                        borderColor: impastaSelezionato === impasto.id 
                          ? MastrociccioColors.arancione 
                          : 'rgba(255, 183, 77, 0.3)',
                        borderWidth: impastaSelezionato === impasto.id ? 2 : 1.5,
                      }
                    ]}
                    onPress={() => {
                      hapticFeedback.selection();
                      setImpastaSelezionato(impasto.id);
                    }}
                  >
                    <Text style={styles.optionEmoji}>{impasto.emoji}</Text>
                    <View style={styles.optionInfo}>
                      <Text style={[
                        styles.optionNome,
                        { color: impastaSelezionato === impasto.id ? MastrociccioColors.arancione : (themed?.text?.primary || '#fff') }
                      ]}>
                        {impasto.nome}
                          </Text>
                      <Text style={[styles.optionDescrizione, { color: themed?.text?.secondary || '#999' }]}>
                        {impasto.descrizione}
                      </Text>
                      {impasto.prezzo > 0 && (
                        <Text style={[styles.optionPrezzo, { color: '#27ae60' }]}>
                          +€{impasto.prezzo.toFixed(2)}
                        </Text>
                      )}
                            </View>
                    {impastaSelezionato === impasto.id && (
                      <Text style={styles.checkIcon}>✓</Text>
                          )}
                  </TouchableOpacity>
                ))}
                        </View>
                </View>
              )}

          {/* STEP 2: QUANTITÀ INGREDIENTI BASE */}
          {currentStep === 2 && (
            <View style={[styles.stepContent, { backgroundColor: themed?.background?.secondary || '#1e1e1e' }]}>
              <Text style={[styles.stepMainTitle, { color: themed?.text?.primary || '#fff' }]}>
                📊 Quantità Ingredienti
                      </Text>
              <Text style={[styles.stepSubtitle, { color: themed?.text?.secondary || '#999' }]}>
                Aumenta o diminuisci gli ingredienti base
              </Text>
              
              {/* Nota informativa prezzo */}
              <View style={[styles.infoBox, { 
                backgroundColor: themed?.isDark ? 'rgba(255, 183, 77, 0.1)' : 'rgba(255, 183, 77, 0.15)',
                borderColor: 'rgba(255, 183, 77, 0.3)',
              }]}>
                <Text style={[styles.infoBoxText, { color: themed?.text?.secondary || '#999' }]}>
                  💡 Quantità extra: +€1.00 per ogni porzione aggiuntiva
                    </Text>
                </View>
            
            <View style={styles.ingredientiList}>
              {ingredientiBase.map((ingrediente, index) => {
                const quantita = ingredientiBaseQuantity[ingrediente] || 0;
                  const ingredienteLower = ingrediente.toLowerCase().trim();
                  const emoji = emojiMap[ingredienteLower] || '🍕';
                  
                return (
                  <View key={index} style={styles.ingredienteWrapper}>
                      <View
                      style={[
                        styles.ingredienteItem,
                          { 
                            backgroundColor: themed?.isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 183, 77, 0.1)',
                            opacity: quantita === 0 ? 0.5 : 1,
                          }
                        ]}
                      >
                        <Text style={styles.ingredienteEmoji}>{emoji}</Text>
                      
                      <View style={styles.ingredienteInfoContainer}>
                        <Text style={[
                          styles.ingredienteNome,
                            { color: quantita === 0 ? '#999' : (themed?.isDark ? MastrociccioColors.arancione : (themed?.text?.primary || '#000')) }
                        ]}>
                          {ingrediente}
                        </Text>
                        {quantita === 0 && (
                          <Text style={[styles.ingredienteLabel, { color: themed?.text?.secondary || '#999' }]}>(Rimosso)</Text>
                        )}
                          {quantita > 1 && (
                            <Text style={[styles.ingredientePrezzo, { color: '#27ae60' }]}>
                              +€{((quantita - 1) * 1.0).toFixed(2)}
                            </Text>
                        )}
                      </View>
                    
                    <View style={styles.ingredienteQuantityControls}>
                      <TouchableOpacity
                        style={styles.ingredienteQuantityButton}
                        onPress={() => decrementaIngredienteBase(ingrediente)}
                        disabled={quantita === 0}
                      >
                        <Text style={[
                          styles.ingredienteQuantityButtonText,
                              { color: quantita === 0 ? '#666' : '#fff' }
                        ]}>−</Text>
                      </TouchableOpacity>
                      
                      {quantita > 0 && (
                        <Text style={[styles.ingredienteQuantityBadge, { 
                          color: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.rosso,
                          fontWeight: 'bold'
                        }]}>
                          {quantita}
                        </Text>
                      )}
                      
                      <TouchableOpacity
                        style={styles.ingredienteQuantityButton}
                        onPress={() => incrementaIngredienteBase(ingrediente)}
                      >
                        <Text style={[
                          styles.ingredienteQuantityButtonText,
                              { color: '#fff' }
                        ]}>+</Text>
                      </TouchableOpacity>
                    </View>
                      </View>
                  </View>
                );
              })}
            </View>
          </View>
          )}

          {/* STEP 3: AGGIUNGI EXTRA */}
          {currentStep === 3 && (
            <View style={[styles.stepContent, { backgroundColor: themed?.background?.primary || '#000' }]}>
              <Text style={[styles.stepMainTitle, { color: themed?.text?.primary || '#fff' }]}>
                ➕ Aggiungi Extra
              </Text>
              <Text style={[styles.stepSubtitle, { color: themed?.text?.secondary || '#999' }]}>
                Ingredienti popolari per personalizzare
              </Text>
            
            <View style={styles.ingredientiList}>
                {ingredientiExtraFiltrati.map((ingrediente) => {
                const quantita = ingredientiExtra[ingrediente.id] || 0;
                const isSelezionato = quantita > 0;
                
                return (
                  <View key={ingrediente.id} style={styles.ingredienteWrapper}>
                      <View
                      style={[
                        styles.ingredienteItem,
                          { 
                            backgroundColor: themed?.isDark ? 'rgba(255, 224, 208, 0.12)' : 'rgba(255, 224, 208, 0.2)',
                            borderColor: isSelezionato ? MastrociccioColors.arancione : 'rgba(255, 224, 208, 0.5)',
                            borderWidth: isSelezionato ? 2 : 1.5,
                          }
                        ]}
                      >
                      <Text style={styles.ingredienteEmoji}>{ingrediente.emoji}</Text>
                      
                      <View style={styles.ingredienteInfoContainer}>
                      <Text style={[
                        styles.ingredienteNome,
                            { color: isSelezionato ? MastrociccioColors.arancione : (themed?.text?.primary || '#fff') }
                      ]}>
                        {ingrediente.nome}
                      </Text>
                          <Text style={[styles.ingredientePrezzo, { color: '#27ae60' }]}>
                        €{ingrediente.prezzo.toFixed(2)} cad.
                      </Text>
                    </View>

                    <View style={styles.ingredienteQuantityControls}>
                      <TouchableOpacity
                        style={styles.ingredienteQuantityButton}
                        onPress={() => decrementaIngredienteExtra(ingrediente.id)}
                        disabled={quantita === 0}
                      >
                        <Text style={[
                          styles.ingredienteQuantityButtonText,
                              { color: quantita === 0 ? '#666' : '#fff' }
                            ]}>−</Text>
                      </TouchableOpacity>
                      
                      <View style={styles.ingredienteQuantityDisplay}>
                            <Text style={[styles.ingredienteQuantityText, { color: themed?.text?.primary }]}>{quantita}</Text>
                      </View>
                      
                      <TouchableOpacity
                        style={styles.ingredienteQuantityButton}
                        onPress={() => incrementaIngredienteExtra(ingrediente.id)}
                      >
                            <Text style={[styles.ingredienteQuantityButtonText, { color: '#fff' }]}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* STEP 4: CORNICIONE RIPIENO */}
          {currentStep === 4 && (
            <View style={[styles.stepContent, { backgroundColor: themed?.background?.secondary || '#1e1e1e' }]}>
              <Text style={[styles.stepMainTitle, { color: themed?.text?.primary || '#fff' }]}>
                🥖 Cornicione Ripieno
              </Text>
              <Text style={[styles.stepSubtitle, { color: themed?.text?.secondary || '#999' }]}>
                Rendi il bordo ancora più speciale
              </Text>

              <View style={styles.optionsList}>
                {cornicioni.map((cornicione) => (
                  <TouchableOpacity
                    key={cornicione.id}
                    style={[
                      styles.optionCard,
                      { 
                        backgroundColor: themed?.isDark ? 'rgba(255, 183, 77, 0.12)' : 'rgba(255, 183, 77, 0.15)',
                        borderColor: cornicioneSelezionato === cornicione.id 
                          ? MastrociccioColors.arancione 
                          : 'rgba(255, 183, 77, 0.3)',
                        borderWidth: cornicioneSelezionato === cornicione.id ? 2 : 1.5,
                      }
                    ]}
                    onPress={() => {
                      hapticFeedback.selection();
                      setCornicioneSelezionato(cornicione.id);
                    }}
                  >
                    <Text style={styles.optionEmoji}>{cornicione.emoji}</Text>
                    <View style={styles.optionInfo}>
                        <Text style={[
                        styles.optionNome,
                        { color: cornicioneSelezionato === cornicione.id ? MastrociccioColors.arancione : (themed?.text?.primary || '#fff') }
                      ]}>
                        {cornicione.nome}
                      </Text>
                      <Text style={[styles.optionDescrizione, { color: themed?.text?.secondary || '#999' }]}>
                        {cornicione.descrizione}
                      </Text>
                      {cornicione.prezzo > 0 && (
                        <Text style={[styles.optionPrezzo, { color: '#27ae60' }]}>
                          +€{cornicione.prezzo.toFixed(2)}
                        </Text>
                      )}
                    </View>
                    {cornicioneSelezionato === cornicione.id && (
                      <Text style={styles.checkIcon}>✓</Text>
                    )}
                      </TouchableOpacity>
                ))}
                    </View>
            </View>
          )}

          {/* STEP 5: SUGGERITI (Bevande e Dessert) */}
          {currentStep === 5 && (
            <View style={[styles.stepContent, { backgroundColor: themed?.background?.secondary || '#1e1e1e' }]}>
              <Text style={[styles.stepMainTitle, { color: themed?.text?.primary || '#fff' }]}>
                💡 Completa il tuo ordine
              </Text>
              <Text style={[styles.stepSubtitle, { color: themed?.text?.secondary || '#999' }]}>
                Aggiungi bevande e dessert (opzionale)
              </Text>

              {/* Bevande Suggerite */}
              <Text style={[styles.sectionTitle, { color: themed?.text?.primary || '#fff', marginTop: 16 }]}>
                🍺 Bevande
              </Text>
              <View style={styles.suggeritiList}>
                {topBevande.map((bevanda) => {
                  const quantita = suggeritiSelezionati[bevanda.id + 20000] || 0;
                  return (
                    <View
                      key={`bevanda-${bevanda.id}`}
                      style={[
                        styles.suggeritoCard,
                        { 
                          backgroundColor: themed?.isDark ? 'rgba(25, 130, 196, 0.12)' : 'rgba(25, 130, 196, 0.15)',
                          borderColor: quantita > 0 ? '#1982c4' : 'rgba(25, 130, 196, 0.3)',
                          borderWidth: quantita > 0 ? 2 : 1.5,
                        }
                      ]}
                    >
                      <Image
                        source={{ uri: bevanda.immagine }}
                        style={styles.suggeritoImage}
                        contentFit="cover"
                      />
                      <View style={styles.suggeritoInfo}>
                        <Text style={[styles.suggeritoNome, { color: themed?.text?.primary || '#fff' }]}>
                          {bevanda.nome}
                        </Text>
                        <Text style={[styles.suggeritoDescrizione, { color: themed?.text?.secondary || '#999' }]}>
                          {bevanda.descrizione}
                        </Text>
                        <Text style={[styles.suggeritoPrezzo, { color: '#27ae60' }]}>
                          €{bevanda.prezzo.toFixed(2)}
                        </Text>
                      </View>
                      <View style={styles.suggeritoControls}>
                        {quantita === 0 ? (
                          <TouchableOpacity
                            style={[styles.addSuggeritoButton, { backgroundColor: '#1982c4' }]}
                            onPress={() => {
                              hapticFeedback.selection();
                              setSuggeritiSelezionati(prev => ({
                                ...prev,
                                [bevanda.id + 20000]: 1
                              }));
                            }}
                          >
                            <Text style={styles.addSuggeritoText}>Aggiungi</Text>
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.quantityControlsSmall}>
                            <TouchableOpacity
                              style={[styles.quantityButtonSmall, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}
                              onPress={() => {
                                hapticFeedback.light();
                                setSuggeritiSelezionati(prev => {
                                  const newValue = (prev[bevanda.id + 20000] || 0) - 1;
                                  if (newValue <= 0) {
                                    const { [bevanda.id + 20000]: _, ...rest } = prev;
                                    return rest;
                                  }
                                  return { ...prev, [bevanda.id + 20000]: newValue };
                                });
                              }}
                            >
                              <Text style={styles.quantityButtonTextSmall}>−</Text>
                            </TouchableOpacity>
                            <Text style={[styles.quantityTextSmall, { color: themed?.text?.primary || '#fff' }]}>
                              {quantita}
                            </Text>
                            <TouchableOpacity
                              style={[styles.quantityButtonSmall, { backgroundColor: '#1982c4' }]}
                              onPress={() => {
                                hapticFeedback.light();
                                setSuggeritiSelezionati(prev => ({
                                  ...prev,
                                  [bevanda.id + 20000]: (prev[bevanda.id + 20000] || 0) + 1
                                }));
                              }}
                            >
                              <Text style={styles.quantityButtonTextSmall}>+</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                  </View>
                );
              })}
            </View>

              {/* Dessert Suggeriti */}
              <Text style={[styles.sectionTitle, { color: themed?.text?.primary || '#fff', marginTop: 24 }]}>
                🍰 Dessert
              </Text>
              <View style={styles.suggeritiList}>
                {topDessert.map((dessert) => {
                  const quantita = suggeritiSelezionati[dessert.id + 30000] || 0;
                  return (
                    <View
                      key={`dessert-${dessert.id}`}
                      style={[
                        styles.suggeritoCard,
                        { 
                          backgroundColor: themed?.isDark ? 'rgba(217, 70, 239, 0.12)' : 'rgba(217, 70, 239, 0.15)',
                          borderColor: quantita > 0 ? '#d946ef' : 'rgba(217, 70, 239, 0.3)',
                          borderWidth: quantita > 0 ? 2 : 1.5,
                        }
                      ]}
                    >
                      <Image
                        source={{ uri: dessert.immagine }}
                        style={styles.suggeritoImage}
                        contentFit="cover"
                      />
                      <View style={styles.suggeritoInfo}>
                        <Text style={[styles.suggeritoNome, { color: themed?.text?.primary || '#fff' }]}>
                          {dessert.nome}
                        </Text>
                        <Text style={[styles.suggeritoDescrizione, { color: themed?.text?.secondary || '#999' }]}>
                          {dessert.descrizione}
                        </Text>
                        <Text style={[styles.suggeritoPrezzo, { color: '#27ae60' }]}>
                          €{dessert.prezzo.toFixed(2)}
                        </Text>
          </View>
                      <View style={styles.suggeritoControls}>
                        {quantita === 0 ? (
                          <TouchableOpacity
                            style={[styles.addSuggeritoButton, { backgroundColor: '#d946ef' }]}
                            onPress={() => {
                              hapticFeedback.selection();
                              setSuggeritiSelezionati(prev => ({
                                ...prev,
                                [dessert.id + 30000]: 1
                              }));
                            }}
                          >
                            <Text style={styles.addSuggeritoText}>Aggiungi</Text>
                          </TouchableOpacity>
                        ) : (
                          <View style={styles.quantityControlsSmall}>
                            <TouchableOpacity
                              style={[styles.quantityButtonSmall, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}
                              onPress={() => {
                                hapticFeedback.light();
                                setSuggeritiSelezionati(prev => {
                                  const newValue = (prev[dessert.id + 30000] || 0) - 1;
                                  if (newValue <= 0) {
                                    const { [dessert.id + 30000]: _, ...rest } = prev;
                                    return rest;
                                  }
                                  return { ...prev, [dessert.id + 30000]: newValue };
                                });
                              }}
                            >
                              <Text style={styles.quantityButtonTextSmall}>−</Text>
                            </TouchableOpacity>
                            <Text style={[styles.quantityTextSmall, { color: themed?.text?.primary || '#fff' }]}>
                              {quantita}
                            </Text>
                            <TouchableOpacity
                              style={[styles.quantityButtonSmall, { backgroundColor: '#d946ef' }]}
                              onPress={() => {
                                hapticFeedback.light();
                                setSuggeritiSelezionati(prev => ({
                                  ...prev,
                                  [dessert.id + 30000]: (prev[dessert.id + 30000] || 0) + 1
                                }));
                              }}
                            >
                              <Text style={styles.quantityButtonTextSmall}>+</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>

        {/* BOTTOM NAVBAR FISSA */}
        <View
          style={[styles.bottomNavbar, { 
            backgroundColor: themed?.isDark ? 'rgba(30, 20, 15, 0.98)' : 'rgba(255, 107, 53, 0.98)',
            borderTopWidth: 1.5,
            borderTopColor: themed?.isDark ? 'rgba(255, 107, 53, 0.4)' : 'rgba(255, 255, 255, 0.5)',
          }]}
        >
          <View style={styles.bottomCompactContainer}>
            {/* Riga 1: Quantità + Prezzo */}
            <View style={styles.bottomTopRow}>
              <View style={styles.bottomQuantityControls}>
                <TouchableOpacity
                  style={[
                    styles.bottomQuantityButton, 
                    { 
                      backgroundColor: quantitaPizza === 1 
                        ? 'rgba(255, 255, 255, 0.15)'
                        : 'rgba(255, 255, 255, 0.35)',
                      borderColor: quantitaPizza === 1
                        ? 'rgba(255, 255, 255, 0.3)'
                        : 'rgba(255, 255, 255, 0.6)',
                    }
                  ]}
                  onPress={() => {
                    if (quantitaPizza > 1) {
                      hapticFeedback.light();
                      setQuantitaPizza(quantitaPizza - 1);
                    }
                  }}
                  disabled={quantitaPizza === 1}
                >
                  <Text style={[
                    styles.bottomQuantityButtonText, 
                    { color: quantitaPizza === 1 ? 'rgba(255, 255, 255, 0.4)' : MastrociccioColors.bianco }
                  ]}>−</Text>
                </TouchableOpacity>

                <Animated.View 
                  style={[
                    styles.bottomQuantityDisplay,
                    {
                      transform: [{ scale: quantityScaleAnim }],
                    }
                  ]}
                >
                  <Text style={[styles.bottomQuantityText, { 
                    color: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.bianco,
                  }]}>
                    {quantitaPizza}
                  </Text>
                </Animated.View>

                <TouchableOpacity
                  style={[
                    styles.bottomQuantityButton,
                    { backgroundColor: 'rgba(255, 255, 255, 0.35)', borderColor: 'rgba(255, 255, 255, 0.6)' }
                  ]}
                  onPress={() => {
                    hapticFeedback.light();
                    setQuantitaPizza(quantitaPizza + 1);
                  }}
                >
                  <Text style={[styles.bottomQuantityButtonText, { color: MastrociccioColors.bianco }]}>+</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.bottomPriceInfo}>
                <Text style={[styles.bottomPriceLabel, { 
                  color: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.bianco,
                }]}>
                  Totale
                </Text>
                <Animated.Text 
                  style={[
                    styles.bottomPriceValue, 
                    { 
                      color: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.bianco,
                      transform: [{ translateY: totalSlideAnim }],
                      opacity: totalOpacityAnim,
                    }
                  ]}
                >
                  €{totale.toFixed(2)}
                </Animated.Text>
              </View>
            </View>

            {/* Riga 2: Bottone CTA */}
            <Animated.View
              style={{
                transform: [{ scale: currentStep === 5 ? buttonPulseAnim : 1 }],
              }}
            >
              <TouchableOpacity 
                style={[styles.bottomOrderButton, { 
                  backgroundColor: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.bianco,
                }]} 
                onPress={currentStep < 5 ? goToNextStep : handleAddToCart}
              >
                <Text style={[styles.bottomOrderButtonText, { 
                  color: themed?.isDark ? MastrociccioColors.bianco : MastrociccioColors.arancione,
                }]}>
                  {currentStep < 5 ? 'Continua' : 'Aggiungi al Carrello'}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>

        {/* RIEPILOGO BOTTOM SHEET */}
        {showRiepilogo && (
          <View style={styles.riepilogoOverlay} pointerEvents="box-none">
            <TouchableOpacity 
              style={StyleSheet.absoluteFill} 
              activeOpacity={1}
              onPress={() => setShowRiepilogo(false)}
            >
              <View style={[styles.riepilogoBackdrop, {
                backgroundColor: 'rgba(0, 0, 0, 0.6)'
              }]} />
            </TouchableOpacity>

            <View style={[styles.riepilogoContainer, {
              backgroundColor: themed?.background?.primary || '#1e1e1e',
              borderTopColor: MastrociccioColors.arancione,
            }]}>
              {/* Header Riepilogo */}
              <View style={[styles.riepilogoHeader, {
                borderBottomColor: themed?.isDark ? 'rgba(255, 107, 53, 0.3)' : 'rgba(255, 107, 53, 0.2)',
              }]}>
                <Text style={[styles.riepilogoTitle, { color: themed?.text?.primary || '#fff' }]}>
                  📋 Riepilogo Ordine
                </Text>
                <TouchableOpacity onPress={() => setShowRiepilogo(false)}>
                  <Text style={[styles.riepilogoCloseIcon, { color: themed?.text?.secondary || '#999' }]}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Contenuto Riepilogo */}
              <ScrollView 
                style={styles.riepilogoContent} 
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                bounces={false}
              >
                {/* Step 1: Impasto */}
                <TouchableOpacity 
                  style={[styles.riepilogoItem, {
                    backgroundColor: currentStep === 1 
                      ? (themed?.isDark ? 'rgba(255, 107, 53, 0.15)' : 'rgba(255, 107, 53, 0.2)')
                      : (themed?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 107, 53, 0.1)'),
                    borderColor: currentStep === 1 
                      ? MastrociccioColors.arancione
                      : (themed?.isDark ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255, 107, 53, 0.3)'),
                    borderWidth: currentStep === 1 ? 2 : 1,
                    opacity: 1 <= currentStep ? 1 : 0.5,
                  }]}
                  onPress={() => {
                    console.log('👆 Step 1 tapped, currentStep:', currentStep);
                    if (1 <= currentStep) {
                      goToStep(1);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.riepilogoIcon}>✅</Text>
                  <View style={styles.riepilogoItemContent}>
                    <View style={styles.riepilogoLabelRow}>
                      <Text style={[styles.riepilogoItemLabel, { color: themed?.text?.secondary || '#999' }]}>Impasto</Text>
                      {currentStep === 1 && (
                        <View style={[styles.currentStepBadge, { backgroundColor: MastrociccioColors.arancione }]}>
                          <Text style={styles.currentStepBadgeText}>Sei qui 📍</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.riepilogoItemValue, { color: themed?.text?.primary || '#fff' }]}>
                      {impasti.find(i => i.id === impastaSelezionato)?.nome || 'Classico'}
                    </Text>
                  </View>
                  <Text style={[styles.riepilogoArrow, { color: themed?.text?.tertiary || '#666' }]}>→</Text>
                </TouchableOpacity>

                {/* Step 2: Ingredienti Base */}
                <TouchableOpacity 
                  style={[styles.riepilogoItem, {
                    backgroundColor: currentStep === 2 
                      ? (themed?.isDark ? 'rgba(255, 107, 53, 0.15)' : 'rgba(255, 107, 53, 0.2)')
                      : (themed?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 107, 53, 0.1)'),
                    borderColor: currentStep === 2 
                      ? MastrociccioColors.arancione
                      : (themed?.isDark ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255, 107, 53, 0.3)'),
                    borderWidth: currentStep === 2 ? 2 : 1,
                    opacity: 2 <= currentStep ? 1 : 0.5,
                  }]}
                  onPress={() => {
                    if (2 <= currentStep) {
                      goToStep(2);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.riepilogoIcon}>
                    {Object.values(ingredientiBaseQuantity).some(q => q > 1) ? '✅' : '⚠️'}
                  </Text>
                  <View style={styles.riepilogoItemContent}>
                    <View style={styles.riepilogoLabelRow}>
                      <Text style={[styles.riepilogoItemLabel, { color: themed?.text?.secondary || '#999' }]}>Ingredienti Base</Text>
                      {currentStep === 2 && (
                        <View style={[styles.currentStepBadge, { backgroundColor: MastrociccioColors.arancione }]}>
                          <Text style={styles.currentStepBadgeText}>Sei qui 📍</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.riepilogoItemValue, { color: themed?.text?.primary || '#fff' }]}>
                      {Object.entries(ingredientiBaseQuantity)
                        .filter(([_, q]) => q > 1)
                        .map(([nome, q]) => `${nome} x${q}`)
                        .join(', ') || 'Quantità standard'}
                    </Text>
                  </View>
                  <Text style={[styles.riepilogoArrow, { color: themed?.text?.tertiary || '#666' }]}>→</Text>
                </TouchableOpacity>

                {/* Step 3: Ingredienti Extra */}
                <TouchableOpacity 
                  style={[styles.riepilogoItem, {
                    backgroundColor: currentStep === 3 
                      ? (themed?.isDark ? 'rgba(255, 107, 53, 0.15)' : 'rgba(255, 107, 53, 0.2)')
                      : (themed?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 107, 53, 0.1)'),
                    borderColor: currentStep === 3 
                      ? MastrociccioColors.arancione
                      : (themed?.isDark ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255, 107, 53, 0.3)'),
                    borderWidth: currentStep === 3 ? 2 : 1,
                    opacity: 3 <= currentStep ? 1 : 0.5,
                  }]}
                  onPress={() => {
                    if (3 <= currentStep) {
                      goToStep(3);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.riepilogoIcon}>
                    {Object.keys(ingredientiExtra).length > 0 ? '✅' : '⚠️'}
                  </Text>
                  <View style={styles.riepilogoItemContent}>
                    <View style={styles.riepilogoLabelRow}>
                      <Text style={[styles.riepilogoItemLabel, { color: themed?.text?.secondary || '#999' }]}>Ingredienti Extra</Text>
                      {currentStep === 3 && (
                        <View style={[styles.currentStepBadge, { backgroundColor: MastrociccioColors.arancione }]}>
                          <Text style={styles.currentStepBadgeText}>Sei qui 📍</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.riepilogoItemValue, { color: themed?.text?.primary || '#fff' }]}>
                      {Object.keys(ingredientiExtra).length > 0 
                        ? `${Object.keys(ingredientiExtra).length} selezionati`
                        : 'Nessuno'}
                    </Text>
                  </View>
                  <Text style={[styles.riepilogoArrow, { color: themed?.text?.tertiary || '#666' }]}>→</Text>
                </TouchableOpacity>

                {/* Step 4: Cornicione */}
                <TouchableOpacity 
                  style={[styles.riepilogoItem, {
                    backgroundColor: currentStep === 4 
                      ? (themed?.isDark ? 'rgba(255, 107, 53, 0.15)' : 'rgba(255, 107, 53, 0.2)')
                      : (themed?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 107, 53, 0.1)'),
                    borderColor: currentStep === 4 
                      ? MastrociccioColors.arancione
                      : (themed?.isDark ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255, 107, 53, 0.3)'),
                    borderWidth: currentStep === 4 ? 2 : 1,
                    opacity: 4 <= currentStep ? 1 : 0.5,
                  }]}
                  onPress={() => {
                    if (4 <= currentStep) {
                      goToStep(4);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.riepilogoIcon}>✅</Text>
                  <View style={styles.riepilogoItemContent}>
                    <View style={styles.riepilogoLabelRow}>
                      <Text style={[styles.riepilogoItemLabel, { color: themed?.text?.secondary || '#999' }]}>Cornicione</Text>
                      {currentStep === 4 && (
                        <View style={[styles.currentStepBadge, { backgroundColor: MastrociccioColors.arancione }]}>
                          <Text style={styles.currentStepBadgeText}>Sei qui 📍</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.riepilogoItemValue, { color: themed?.text?.primary || '#fff' }]}>
                      {cornicioni.find(c => c.id === cornicioneSelezionato)?.nome || 'Normale'}
                    </Text>
                  </View>
                  <Text style={[styles.riepilogoArrow, { color: themed?.text?.tertiary || '#666' }]}>→</Text>
                </TouchableOpacity>

                {/* Step 5: Suggeriti */}
                <TouchableOpacity 
                  style={[styles.riepilogoItem, {
                    backgroundColor: currentStep === 5 
                      ? (themed?.isDark ? 'rgba(255, 107, 53, 0.15)' : 'rgba(255, 107, 53, 0.2)')
                      : (themed?.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 107, 53, 0.1)'),
                    borderColor: currentStep === 5 
                      ? MastrociccioColors.arancione
                      : (themed?.isDark ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255, 107, 53, 0.3)'),
                    borderWidth: currentStep === 5 ? 2 : 1,
                    opacity: 5 <= currentStep ? 1 : 0.5,
                  }]}
                  onPress={() => {
                    if (5 <= currentStep) {
                      goToStep(5);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.riepilogoIcon}>
                    {Object.keys(suggeritiSelezionati).length > 0 ? '✅' : '⚠️'}
                  </Text>
                  <View style={styles.riepilogoItemContent}>
                    <View style={styles.riepilogoLabelRow}>
                      <Text style={[styles.riepilogoItemLabel, { color: themed?.text?.secondary || '#999' }]}>Suggeriti</Text>
                      {currentStep === 5 && (
                        <View style={[styles.currentStepBadge, { backgroundColor: MastrociccioColors.arancione }]}>
                          <Text style={styles.currentStepBadgeText}>Sei qui 📍</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.riepilogoItemValue, { color: themed?.text?.primary || '#fff' }]}>
                      {Object.keys(suggeritiSelezionati).length > 0 
                        ? `${Object.keys(suggeritiSelezionati).length} selezionati`
                        : 'Nessuno'}
                    </Text>
                  </View>
                  <Text style={[styles.riepilogoArrow, { color: themed?.text?.tertiary || '#666' }]}>→</Text>
                </TouchableOpacity>

                {/* Totale */}
                <View style={[styles.riepilogoTotale, {
                  backgroundColor: MastrociccioColors.arancione + '20',
                  borderColor: MastrociccioColors.arancione,
                }]}>
                  <Text style={[styles.riepilogoTotaleLabel, { color: themed?.text?.primary || '#fff' }]}>
                    Totale
                  </Text>
                  <Animated.Text 
                    style={[
                      styles.riepilogoTotaleValue, 
                      { 
                        color: MastrociccioColors.arancione,
                        transform: [{ translateY: totalSlideAnim }],
                        opacity: totalOpacityAnim,
                      }
                    ]}
                  >
                    €{calcolaPrezzoTotale().toFixed(2)}
                  </Animated.Text>
                </View>
              </ScrollView>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  fixedNavbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
  },
  navbarBackButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  navbarBackIcon: {
    fontSize: 24,
    color: MastrociccioColors.bianco,
    fontWeight: 'bold',
  },
  navbarTitleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
  },
  navbarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  navbarSubtitle: {
    fontSize: 12,
  },
  navbarCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  navbarCloseIcon: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  // STEP INDICATOR
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
    gap: 4,
    overflow: 'visible',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'visible',
  },
  stepCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
    shadowColor: MastrociccioColors.arancione,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepLine: {
    width: 24,
    height: 3,
    marginHorizontal: 0,
    borderRadius: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 140,
  },
  // STEP CONTENT
  stepContent: {
    flex: 1,
    paddingVertical: 30,
    paddingHorizontal: 20,
    minHeight: 400,
  },
  stepMainTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepSubtitle: {
    fontSize: 14,
    marginBottom: 30,
    textAlign: 'center',
  },
  infoBox: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
  },
  infoBoxText: {
    fontSize: 13,
    textAlign: 'center',
  },
  // OPTIONS (impasti e cornicioni)
  optionsList: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 12,
  },
  optionEmoji: {
    fontSize: 32,
  },
  optionInfo: {
    flex: 1,
  },
  optionNome: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  optionDescrizione: {
    fontSize: 13,
    marginBottom: 4,
  },
  optionPrezzo: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  checkIcon: {
    fontSize: 24,
    color: MastrociccioColors.arancione,
    fontWeight: 'bold',
  },
  // INGREDIENTI
  ingredientiList: {
    gap: 12,
  },
  ingredienteWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  ingredienteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 183, 77, 0.4)',
    gap: 12,
    minHeight: 60,
  },
  ingredienteEmoji: {
    fontSize: 24,
  },
  ingredienteInfoContainer: {
    flex: 1,
    marginLeft: 12,
  },
  ingredienteNome: {
    fontSize: 16,
    fontWeight: '600',
  },
  ingredienteLabel: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  ingredientePrezzo: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  ingredienteQuantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ingredienteQuantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: MastrociccioColors.arancione,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  ingredienteQuantityButtonText: {
    fontSize: 20,
    fontWeight: '800',
  },
  ingredienteQuantityBadge: {
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 24,
    textAlign: 'center',
  },
  ingredienteQuantityDisplay: {
    minWidth: 24,
    alignItems: 'center',
  },
  ingredienteQuantityText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  // BOTTOM NAVBAR
  bottomNavbar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
  },
  bottomCompactContainer: {
    gap: 12,
  },
  bottomTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomQuantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bottomQuantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  bottomQuantityButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  bottomQuantityDisplay: {
    minWidth: 40,
    alignItems: 'center',
  },
  bottomQuantityText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomPriceInfo: {
    alignItems: 'flex-end',
  },
  bottomPriceLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  bottomPriceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: 28,
  },
  bottomOrderButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOrderButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  pizzaPreviewSection: {
    paddingTop: 0,
    paddingBottom: 0,
    paddingHorizontal: 0,
    alignItems: 'center',
  },
  pizzaContainer: {
    width: '100%',
    height: 250,
    marginBottom: 0,
    marginHorizontal: 0,
    position: 'relative',
    overflow: 'hidden',
  },
  pizzaImage: {
    width: '100%',
    height: '100%',
  },
  imageFadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 10,
  },
  // SUGGERITI (Bevande e Dessert)
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    fontFamily: 'System',
  },
  suggeritiList: {
    gap: 12,
  },
  suggeritoCard: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1.5,
  },
  suggeritoImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  suggeritoInfo: {
    flex: 1,
    gap: 4,
  },
  suggeritoNome: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  suggeritoDescrizione: {
    fontSize: 13,
    fontFamily: 'System',
  },
  suggeritoPrezzo: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  suggeritoControls: {
    justifyContent: 'center',
  },
  addSuggeritoButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addSuggeritoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  quantityControlsSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButtonSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonTextSmall: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantityTextSmall: {
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 24,
    textAlign: 'center',
  },
  // NAVBAR ACTIONS
  navbarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navbarRiepilogoButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  navbarRiepilogoIcon: {
    fontSize: 18,
  },
  // RIEPILOGO BOTTOM SHEET
  riepilogoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 9999,
    elevation: 10,
  },
  riepilogoBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  riepilogoContainer: {
    maxHeight: '70%',
    minHeight: 300,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 3,
    paddingBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  riepilogoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  riepilogoTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  riepilogoCloseIcon: {
    fontSize: 24,
  },
  riepilogoContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  riepilogoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  riepilogoIcon: {
    fontSize: 24,
  },
  riepilogoItemContent: {
    flex: 1,
  },
  riepilogoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  riepilogoItemLabel: {
    fontSize: 12,
  },
  currentStepBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  currentStepBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  riepilogoItemValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  riepilogoArrow: {
    fontSize: 20,
  },
  riepilogoTotale: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    marginTop: 8,
    marginBottom: 16,
  },
  riepilogoTotaleLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  riepilogoTotaleValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

