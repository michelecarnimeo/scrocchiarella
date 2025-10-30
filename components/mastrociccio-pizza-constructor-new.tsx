import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ingredientiData from '../assets/ingredienti.json';
import { MastrociccioColors } from '../constants/mastrociccio-colors';
import { hapticFeedback } from '../utils/haptics';
import { AnimatedBackground } from './animated-background';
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

interface MastrocciccioPizzaConstructorProps {
  pizza: Pizza | null;
  isVisible: boolean;
  onClose: () => void;
  onAddToCart: (pizza: Pizza, quantity: number) => void;
}

// Tipi per impasti e cornicioni
type TipoImpasto = 'classico' | 'integrale' | 'multicereali' | 'senza-glutine';
type TipoCornicione = 'normale' | 'ricotta' | 'philadelphia' | 'nutella' | 'pistacchio';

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
  const [currentStep, setCurrentStep] = useState(1); // 1: Impasto, 2: Quantità Base, 3: Extra, 4: Cornicione
  const [impastaSelezionato, setImpastaSelezionato] = useState<TipoImpasto>('classico');
  const [cornicioneSelezionato, setCornicioneSelezionato] = useState<TipoCornicione>('normale');
  
  // Stati ingredienti
  const [ingredientiBase, setIngredientiBase] = useState<string[]>([]);
  const [ingredientiExtra, setIngredientiExtra] = useState<Record<number, number>>({});
  const [ingredientiBaseQuantity, setIngredientiBaseQuantity] = useState<Record<string, number>>({});

  // Animazioni per il riepilogo ordine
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
    { id: 'nutella' as TipoCornicione, nome: 'Nutella', emoji: '🍫', prezzo: 3.0, descrizione: 'Per i più golosi' },
    { id: 'pistacchio' as TipoCornicione, nome: 'Pistacchio', emoji: '🥜', prezzo: 3.5, descrizione: 'Crema di pistacchio' },
  ];

  // Ingredienti extra popolari in Italia (limitati)
  const ingredientiExtraFiltrati = ingredienti.filter(ing => 
    ['Mozzarella Extra', 'Bufala', 'Prosciutto Cotto', 'Prosciutto Crudo', 'Salame Piccante', 
     'Funghi', 'Rucola', 'Pomodorini', 'Basilico Fresco', 'Olive Nere', 
     'Gorgonzola', 'Nduja', 'Bresaola'].includes(ing.nome)
  );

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

  // Navigazione
  const goToNextStep = () => {
    if (currentStep < 4) {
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

    // Extra
    Object.entries(ingredientiExtra).forEach(([ingredienteIdStr, quantita]) => {
      const ingredienteId = parseInt(ingredienteIdStr);
      const ing = ingredienti.find(i => i.id === ingredienteId);
      if (ing) totale += ing.prezzo * quantita;
    });

    return totale * quantitaPizza;
  };

  // Animazione quando il totale cambia
  useEffect(() => {
    // Slide da destra con fade
    Animated.parallel([
      Animated.sequence([
        Animated.timing(totalOpacityAnim, {
          toValue: 0.3,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(totalOpacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(totalSlideAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(totalSlideAnim, {
          toValue: 0,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [calcolaPrezzoTotale()]);

  // Pulse animation continua per il bottone quando siamo all'ultimo step
  useEffect(() => {
    if (currentStep === 4) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(buttonPulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(buttonPulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      return () => pulseAnimation.stop();
    }
  }, [currentStep]);

  const handleAddToCart = () => {
    if (pizza) {
      hapticFeedback.success();
      
      // Crea una copia della pizza con le personalizzazioni che includono i prezzi
      const impasto = impasti.find(i => i.id === impastaSelezionato);
      const cornicione = cornicioni.find(c => c.id === cornicioneSelezionato);
      
      // Prepara gli ingredienti extra con i prezzi
      const ingredientiExtraConPrezzi = Object.entries(ingredientiExtra).map(([ingredienteIdStr, quantita]) => {
        const ingredienteId = parseInt(ingredienteIdStr);
        const ing = ingredienti.find(i => i.id === ingredienteId);
        return {
          nome: ing?.nome || '',
          quantita,
          prezzo: ing?.prezzo || 0,
        };
      });
      
      const pizzaConPersonalizzazioni = {
        ...pizza,
        personalizzazioni: {
          impasto: impasto?.nome || 'Classico',
          impastoPrezzo: impasto?.prezzo || 0,
          cornicione: cornicione?.nome || 'Normale',
          cornicionePrezzo: cornicione?.prezzo || 0,
          ingredientiRimossi: [],
          ingredientiExtra: ingredientiExtraConPrezzi,
        },
      };
      
      onAddToCart(pizzaConPersonalizzazioni, quantitaPizza);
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
              Step {currentStep} di 4
            </Text>
          </View>

          <TouchableOpacity style={styles.navbarCloseButton} onPress={onClose}>
            <Text style={[styles.navbarCloseIcon, { color: themed?.isDark ? (themed?.text?.primary || '#fff') : MastrociccioColors.bianco }]}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* STEP INDICATOR */}
        <View style={[styles.stepIndicator, { 
          backgroundColor: themed?.isDark ? 'rgba(18, 18, 18, 0.95)' : 'rgba(255, 107, 53, 0.15)',
        }]}>
          {[1, 2, 3, 4].map((step) => (
            <View key={step} style={styles.stepItem}>
              <View style={[
                styles.stepCircle,
                { 
                  backgroundColor: step <= currentStep 
                    ? MastrociccioColors.arancione
                    : 'rgba(150, 150, 150, 0.3)',
                  borderColor: step === currentStep 
                    ? MastrociccioColors.arancione
                    : 'rgba(150, 150, 150, 0.5)',
                }
              ]}>
                <Text style={[styles.stepNumber, { 
                  color: step <= currentStep ? MastrociccioColors.bianco : '#999' 
                }]}>
                  {step < currentStep ? '✓' : step}
                </Text>
              </View>
              {step < 4 && (
                <View style={[
                  styles.stepLine,
                  { backgroundColor: step < currentStep ? MastrociccioColors.arancione : 'rgba(150, 150, 150, 0.3)' }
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
                      // Animazione bounce quando cambia quantità
                      Animated.sequence([
                        Animated.spring(quantityScaleAnim, {
                          toValue: 0.8,
                          tension: 300,
                          friction: 3,
                          useNativeDriver: true,
                        }),
                        Animated.spring(quantityScaleAnim, {
                          toValue: 1,
                          tension: 150,
                          friction: 7,
                          useNativeDriver: true,
                        }),
                      ]).start();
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
                    // Animazione bounce quando cambia quantità
                    Animated.sequence([
                      Animated.spring(quantityScaleAnim, {
                        toValue: 1.3,
                        tension: 300,
                        friction: 3,
                        useNativeDriver: true,
                      }),
                      Animated.spring(quantityScaleAnim, {
                        toValue: 1,
                        tension: 150,
                        friction: 7,
                        useNativeDriver: true,
                      }),
                    ]).start();
                  }}
                >
                  <Text style={[styles.bottomQuantityButtonText, { color: MastrociccioColors.bianco }]}>+</Text>
                </TouchableOpacity>
              </View>

              <Animated.View 
                style={[
                  styles.bottomPriceInfo,
                  {
                    opacity: totalOpacityAnim,
                    transform: [{ translateX: totalSlideAnim }],
                  }
                ]}
              >
                <Text style={[styles.bottomPriceLabel, { 
                  color: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.bianco,
                }]}>
                  Totale
                </Text>
                <Text style={[styles.bottomPriceValue, { 
                  color: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.bianco,
                }]}>
                  €{totale.toFixed(2)}
                </Text>
              </Animated.View>
            </View>

            {/* Riga 2: Bottone CTA */}
            <Animated.View style={{ transform: [{ scale: buttonPulseAnim }] }}>
              <TouchableOpacity 
                style={[styles.bottomOrderButton, { 
                  backgroundColor: themed?.isDark ? MastrociccioColors.arancione : MastrociccioColors.bianco,
                }]} 
                onPress={currentStep < 4 ? goToNextStep : handleAddToCart}
              >
                <Text style={[styles.bottomOrderButtonText, { 
                  color: themed?.isDark ? MastrociccioColors.bianco : MastrociccioColors.arancione,
                }]}>
                  {currentStep < 4 ? 'Continua' : 'Aggiungi al Carrello'}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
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
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepLine: {
    width: 40,
    height: 2,
    marginHorizontal: 4,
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
});

