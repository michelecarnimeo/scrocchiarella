import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { hapticFeedback } from '../utils/haptics';
import { StatoOrdine, useOrdini } from './ordini-context';
import { useThemedStyles } from './theme-context';

const STATI_EMOJI: Record<StatoOrdine, string> = {
  ricevuto: '📝',
  preparazione: '👨‍🍳',
  in_forno: '🔥',
  pronto: '✅',
  in_consegna: '🚗',
  completato: '🎉',
};

const STATI_COLOR: Record<StatoOrdine, string> = {
  ricevuto: '#ff4444',
  preparazione: '#ff6b35',
  in_forno: '#ffc857',
  pronto: '#10b981',
  in_consegna: '#1982c4',
  completato: '#8b7355',
};

const PROSSIMO_STATO: Record<StatoOrdine, StatoOrdine | null> = {
  ricevuto: 'preparazione',
  preparazione: 'in_forno',
  in_forno: 'pronto',
  pronto: 'in_consegna',
  in_consegna: 'completato',
  completato: null,
};

interface PannelloRistoratoreProps {
  visible: boolean;
  onClose: () => void;
}

export const PannelloRistoratore: React.FC<PannelloRistoratoreProps> = ({ visible, onClose }) => {
  const themed = useThemedStyles();
  const { ordini, cambiaStatoOrdine } = useOrdini();
  const [selectedOrdine, setSelectedOrdine] = useState<string | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  
  // Modale conferma cambio stato
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusModalData, setStatusModalData] = useState<{
    type: 'success' | 'warning';
    title: string;
    message: string;
    ordineId?: string;
    nuovoStato?: StatoOrdine;
  } | null>(null);

  // Reset stati quando il modal si chiude
  useEffect(() => {
    if (!visible) {
      setSelectedOrdine(null);
      setShowExitConfirm(false);
    }
  }, [visible]);

  // ==========================================
  // ANIMAZIONI
  // ==========================================
  
  // 1. Header slide in + fade
  const headerSlideAnim = useRef(new Animated.Value(-100)).current;
  const headerFadeAnim = useRef(new Animated.Value(0)).current;
  
  // 2. Stats cards stagger entry
  const statsAnimations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;
  
  // 3. Stats numbers pulse quando cambiano
  const statsPulseAnimations = useRef([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]).current;
  
  // 4. Exit modal scale
  const exitModalScaleAnim = useRef(new Animated.Value(0)).current;
  
  // 5. Status modal scale
  const statusModalScaleAnim = useRef(new Animated.Value(0)).current;
  const statusModalOpacityAnim = useRef(new Animated.Value(0)).current;
  
  // 6. Empty state breathing
  const emptyStateBreathAnim = useRef(new Animated.Value(1)).current;

  // Track previous stats values to detect changes
  const prevStatsRef = useRef([0, 0, 0, 0]);

  useEffect(() => {
    let isMounted = true;
    const animations: Animated.CompositeAnimation[] = [];

    if (visible) {
      // Reset animations
      try {
        if (isMounted) {
          headerSlideAnim.setValue(-100);
          headerFadeAnim.setValue(0);
          statsAnimations.forEach(anim => anim.setValue(0));
        }
      } catch (e) {
        // Ignora errori durante il reset
      }

      // Header entrance
      const headerAnimation = Animated.parallel([
        Animated.timing(headerSlideAnim, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(headerFadeAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
      animations.push(headerAnimation);
      headerAnimation.start();

      // Stats cards stagger entry
      const staggerAnimation = Animated.stagger(
        100,
        statsAnimations.map(anim =>
          Animated.spring(anim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
          })
        )
      );
      animations.push(staggerAnimation);
      staggerAnimation.start();

      // Empty state breathing loop
      const breathAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(emptyStateBreathAnim, {
            toValue: 1.05,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(emptyStateBreathAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      animations.push(breathAnimation);
      breathAnimation.start();
    }

    return () => {
      animations.forEach(anim => {
        try {
          anim.stop();
        } catch (e) {
          // Ignora errori se l'animazione è già terminata
        }
      });
    };
  }, [visible]);

  // Filtra solo ordini attivi (non completati)
  const ordiniAttivi = ordini.filter((o) => o.stato !== 'completato');

  // Raggruppa per stato
  const ordiniPerStato = (stato: StatoOrdine) => ordiniAttivi.filter((o) => o.stato === stato);

  // Stats pulse when values change
  const currentStats = [
    ordiniPerStato('ricevuto').length,
    ordiniPerStato('preparazione').length,
    ordiniPerStato('in_forno').length,
    ordiniPerStato('pronto').length,
  ];

  useEffect(() => {
    currentStats.forEach((value, index) => {
      if (value !== prevStatsRef.current[index]) {
        // Value changed, trigger pulse
        Animated.sequence([
          Animated.timing(statsPulseAnimations[index], {
            toValue: 1.3,
            duration: 200,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(statsPulseAnimations[index], {
            toValue: 1,
            friction: 4,
            tension: 100,
            useNativeDriver: true,
          }),
        ]).start();
      }
    });
    prevStatsRef.current = currentStats;
  }, currentStats);

  // Exit modal animation
  useEffect(() => {
    let isMounted = true;
    if (showExitConfirm) {
      try {
        if (isMounted) {
          exitModalScaleAnim.setValue(0);
        }
      } catch (e) {
        // Ignora errori
      }
      Animated.spring(exitModalScaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    }
  }, [showExitConfirm]);

  // Animazione Status Modal
  useEffect(() => {
    if (showStatusModal) {
      statusModalScaleAnim.setValue(0.8);
      statusModalOpacityAnim.setValue(0);
      
      Animated.parallel([
        Animated.spring(statusModalScaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(statusModalOpacityAnim, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [showStatusModal]);

  const handleCambiaStato = (ordineId: string, statoAttuale: StatoOrdine) => {
    const prossimoStato = PROSSIMO_STATO[statoAttuale];
    if (!prossimoStato) {
      // Mostra modale di warning
      setStatusModalData({
        type: 'warning',
        title: '✅ Ordine completato!',
        message: 'L\'ordine è già nello stato finale.',
      });
      setShowStatusModal(true);
      return;
    }

    hapticFeedback.medium();
    cambiaStatoOrdine(ordineId, prossimoStato);
    
    // Mostra modale di successo
    setStatusModalData({
      type: 'success',
      title: '✅ Stato aggiornato!',
      message: `Ordine #${ordineId.slice(-4)} → ${STATI_EMOJI[prossimoStato]} ${prossimoStato.toUpperCase()}`,
      ordineId,
      nuovoStato: prossimoStato,
    });
    setShowStatusModal(true);
  };

  const handleChiudi = () => {
    hapticFeedback.light();
    setShowExitConfirm(true);
  };

  const handleConfirmExit = () => {
    hapticFeedback.medium();
    setShowExitConfirm(false);
    onClose();
  };

  const ordineSelezionato = ordini.find((o) => o.id === selectedOrdine);

  // ==========================================
  // COMPONENTI ANIMATI
  // ==========================================

  const AnimatedOrderCard: React.FC<{ ordine: any; index: number }> = ({ ordine, index }) => {
    const entryAnim = useRef(new Animated.Value(0)).current;
    const cardPressAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.timing(entryAnim, {
          toValue: 1,
          duration: 400,
          delay: index * 80,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }, []);

    const handlePressIn = () => {
      Animated.spring(cardPressAnim, {
        toValue: 0.95,
        friction: 6,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(cardPressAnim, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Animated.View
        style={{
          opacity: entryAnim,
          transform: [
            {
              translateY: entryAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            },
            { scale: cardPressAnim },
          ],
        }}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelectedOrdine(ordine.id)}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <View style={[styles.ordineCard, { borderColor: STATI_COLOR[ordine.stato] }]}>
            <LinearGradient
              colors={[STATI_COLOR[ordine.stato] + '20', STATI_COLOR[ordine.stato] + '05'] as const}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.ordineHeader}>
              <View>
                <Text style={styles.ordineId}>#{ordine.id.slice(-4).toUpperCase()}</Text>
                <Text style={styles.ordineTavolo}>Tavolo {ordine.tavoloId || 'N/A'}</Text>
              </View>
              <AnimatedStatoBadge stato={ordine.stato} />
            </View>

            <View style={styles.ordineBody}>
              <Text style={styles.pizzeCount}>
                🍕 {ordine.pizze.reduce((sum: number, p: any) => sum + p.quantita, 0)} pizze
              </Text>
              <Text style={styles.ordineTempo}>⏱️ {getTempoOrdine(ordine.timestamp)}</Text>
            </View>

            <View style={styles.ordineFooter}>
              <Text style={styles.ordineTotale}>€ {ordine.totale.toFixed(2)}</Text>
              {PROSSIMO_STATO[ordine.stato] && (
                <AnimatedActionButton
                  stato={ordine.stato}
                  onPress={() => handleCambiaStato(ordine.id, ordine.stato)}
                />
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const AnimatedStatoBadge: React.FC<{ stato: StatoOrdine }> = ({ stato }) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      let animation: Animated.CompositeAnimation | null = null;
      if (stato !== 'completato') {
        animation = Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.15,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 800,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        );
        animation.start();
      }

      return () => {
        if (animation) animation.stop();
      };
    }, [stato]);

    return (
      <Animated.View
        style={[
          styles.statoBadge,
          {
            backgroundColor: STATI_COLOR[stato],
            borderColor: STATI_COLOR[stato],
            transform: [{ scale: pulseAnim }],
          },
        ]}
      >
        <Text style={styles.statoEmoji}>{STATI_EMOJI[stato]}</Text>
      </Animated.View>
    );
  };

  const AnimatedActionButton: React.FC<{ stato: StatoOrdine; onPress: () => void }> = ({ stato, onPress }) => {
    const pressAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
      Animated.spring(pressAnim, {
        toValue: 0.9,
        friction: 6,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.sequence([
        Animated.spring(pressAnim, {
          toValue: 1.1,
          friction: 4,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.spring(pressAnim, {
          toValue: 1,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();
    };

    const prossimoStato = PROSSIMO_STATO[stato];
    if (!prossimoStato) return null;

    return (
      <Animated.View style={{ transform: [{ scale: pressAnim }] }}>
        <TouchableOpacity
          style={[
            styles.azioneButton,
            { backgroundColor: STATI_COLOR[prossimoStato] },
          ]}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Text style={styles.azioneButtonText}>
            {STATI_EMOJI[prossimoStato]} {getNomeAzione(stato)}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (!visible) return null;

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={['#1a1a1a', '#2d2d2d'] as const} style={styles.container}>
        {/* Header */}
        <Animated.View 
          style={[
            styles.header,
            {
              transform: [{ translateY: headerSlideAnim }],
              opacity: headerFadeAnim,
            },
          ]}
        >
          <View>
            <Text style={styles.headerTitle}>🔥 Pannello Cucina</Text>
            <Text style={styles.headerSubtitle}>Gestione Ordini in Tempo Reale</Text>
          </View>
          <TouchableOpacity style={styles.exitButton} onPress={handleChiudi}>
            <Text style={styles.exitButtonText}>🔒 Esci</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          {[
            { stato: 'ricevuto', label: 'Nuovi', color: '#ff4444' },
            { stato: 'preparazione', label: 'In Prep', color: '#ff6b35' },
            { stato: 'in_forno', label: 'In Forno', color: '#ffc857' },
            { stato: 'pronto', label: 'Pronti', color: '#10b981' },
          ].map((stat, index) => (
            <Animated.View
              key={stat.stato}
              style={[
                styles.statCard,
                {
                  backgroundColor: stat.color + '20',
                  borderColor: stat.color,
                  opacity: statsAnimations[index],
                  transform: [
                    {
                      translateY: statsAnimations[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [30, 0],
                      }),
                    },
                    { scale: statsPulseAnimations[index] },
                  ],
                },
              ]}
            >
              <Text style={styles.statNumber}>
                {ordiniPerStato(stat.stato as StatoOrdine).length}
              </Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </Animated.View>
          ))}
        </View>

        {/* Lista Ordini */}
        {ordiniAttivi.length === 0 ? (
          <Animated.View 
            style={[
              styles.emptyState,
              { transform: [{ scale: emptyStateBreathAnim }] },
            ]}
          >
            <Text style={styles.emptyStateEmoji}>🍕</Text>
            <Text style={styles.emptyStateText}>Nessun ordine attivo</Text>
            <Text style={styles.emptyStateSubtext}>Gli ordini appariranno qui in tempo reale</Text>
          </Animated.View>
        ) : (
          <FlatList
            data={ordiniAttivi}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item, index }) => (
              <AnimatedOrderCard ordine={item} index={index} />
            )}
          />
        )}

        {/* Modal Dettaglio Ordine */}
        <Modal
          visible={!!selectedOrdine}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedOrdine(null)}
        >
          {ordineSelezionato && (
            <View style={[styles.detailModal, { backgroundColor: themed.isDark ? '#1a1a1a' : '#fff' }]}>
              <View style={styles.detailHeader}>
                <Text style={[styles.detailTitle, { color: themed.text.primary }]}>
                  Ordine #{ordineSelezionato.id.slice(-4).toUpperCase()}
                </Text>
                <TouchableOpacity onPress={() => setSelectedOrdine(null)}>
                  <Text style={[styles.detailClose, { color: themed.text.secondary }]}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.detailContent}>
                <Text style={[styles.detailSection, { color: themed.text.primary }]}>📋 Dettaglio Pizze</Text>
                {ordineSelezionato.pizze.map((pizza, index) => (
                  <View key={index} style={[styles.pizzaDetailItem, { borderColor: themed.glass.border }]}>
                    <Text style={[styles.pizzaDetailNome, { color: themed.text.primary }]}>
                      🍕 {pizza.nome} x{pizza.quantita}
                    </Text>
                    <Text style={[styles.pizzaDetailIngredienti, { color: themed.text.tertiary }]}>
                      {pizza.ingredienti}
                    </Text>
                    <Text style={[styles.pizzaDetailPrezzo, { color: themed.accent.primary }]}>
                      € {(pizza.prezzo * pizza.quantita).toFixed(2)}
                    </Text>
                  </View>
                ))}

                <View style={[styles.detailTotale, { borderColor: themed.glass.border }]}>
                  <Text style={[styles.detailTotaleLabel, { color: themed.text.secondary }]}>TOTALE</Text>
                  <Text style={[styles.detailTotaleValue, { color: themed.accent.primary }]}>
                    € {ordineSelezionato.totale.toFixed(2)}
                  </Text>
                </View>
              </ScrollView>

              <View style={styles.detailActions}>
                {PROSSIMO_STATO[ordineSelezionato.stato] && (
                  <TouchableOpacity
                    style={[
                      styles.detailActionButton,
                      { backgroundColor: STATI_COLOR[PROSSIMO_STATO[ordineSelezionato.stato]!] },
                    ]}
                    onPress={() => {
                      handleCambiaStato(ordineSelezionato.id, ordineSelezionato.stato);
                      setSelectedOrdine(null);
                    }}
                  >
                    <Text style={styles.detailActionButtonText}>
                      {STATI_EMOJI[PROSSIMO_STATO[ordineSelezionato.stato]!]}{' '}
                      {getNomeAzione(ordineSelezionato.stato)}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </Modal>

        {/* Modale Conferma Uscita */}
        <Modal
          visible={showExitConfirm}
          animationType="fade"
          transparent
          onRequestClose={() => setShowExitConfirm(false)}
        >
          <View style={styles.confirmOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setShowExitConfirm(false)}
            />
            <Animated.View 
              style={[
                styles.confirmModal,
                {
                  transform: [{ scale: exitModalScaleAnim }],
                  opacity: exitModalScaleAnim,
                },
              ]}
            >
              <LinearGradient
                colors={['#2d2d2d', '#1a1a1a'] as const}
                style={styles.confirmContent}
              >
                <Text style={styles.confirmIcon}>🔒</Text>
                <Text style={styles.confirmTitle}>Esci da Pannello Ristoratore?</Text>
                <Text style={styles.confirmSubtitle}>
                  Tornerai alla modalità cliente
                </Text>

                <View style={styles.confirmActions}>
                  <TouchableOpacity
                    style={styles.confirmButtonCancel}
                    onPress={() => {
                      hapticFeedback.light();
                      setShowExitConfirm(false);
                    }}
                  >
                    <Text style={styles.confirmButtonCancelText}>Annulla</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmButtonExit}
                    onPress={handleConfirmExit}
                  >
                    <Text style={styles.confirmButtonExitText}>Esci</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </Animated.View>
          </View>
        </Modal>

        {/* Modale Status Ordine */}
        <Modal
          visible={showStatusModal}
          animationType="fade"
          transparent
          onRequestClose={() => setShowStatusModal(false)}
        >
          <View style={styles.confirmOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setShowStatusModal(false)}
            />
            <Animated.View 
              style={[
                styles.statusModal,
                {
                  transform: [{ scale: statusModalScaleAnim }],
                  opacity: statusModalOpacityAnim,
                },
              ]}
            >
              <LinearGradient
                colors={
                  statusModalData?.type === 'success'
                    ? (['#10b98120', '#10b98140', '#10b98160'] as const)
                    : (['#ff444420', '#ff444440', '#ff444460'] as const)
                }
                style={styles.statusContent}
              >
                {/* Icon con animazione pulse */}
                <View style={styles.statusIconContainer}>
                  <Text style={styles.statusIcon}>
                    {statusModalData?.type === 'success' ? '✅' : '⚠️'}
                  </Text>
                </View>

                {/* Titolo */}
                <Text style={styles.statusTitle}>
                  {statusModalData?.title}
                </Text>

                {/* Messaggio */}
                <Text style={styles.statusMessage}>
                  {statusModalData?.message}
                </Text>

                {/* Badge stato nuovo (solo per success) */}
                {statusModalData?.type === 'success' && statusModalData.nuovoStato && (
                  <View 
                    style={[
                      styles.statusBadge,
                      { 
                        backgroundColor: STATI_COLOR[statusModalData.nuovoStato] + '30',
                        borderColor: STATI_COLOR[statusModalData.nuovoStato],
                      }
                    ]}
                  >
                    <Text style={styles.statusBadgeEmoji}>
                      {STATI_EMOJI[statusModalData.nuovoStato]}
                    </Text>
                    <Text 
                      style={[
                        styles.statusBadgeText,
                        { color: STATI_COLOR[statusModalData.nuovoStato] }
                      ]}
                    >
                      {statusModalData.nuovoStato.toUpperCase()}
                    </Text>
                  </View>
                )}

                {/* Pulsante OK */}
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    {
                      backgroundColor: statusModalData?.type === 'success' 
                        ? '#10b981' 
                        : '#ff4444',
                    }
                  ]}
                  onPress={() => {
                    hapticFeedback.light();
                    setShowStatusModal(false);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.statusButtonText}>OK</Text>
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>
          </View>
        </Modal>
      </LinearGradient>
    </View>
  );
};

const getTempoOrdine = (timestamp: number): string => {
  const minuti = Math.floor((Date.now() - timestamp) / 1000 / 60);
  if (minuti < 1) return 'Adesso';
  if (minuti === 1) return '1 min fa';
  return `${minuti} min fa`;
};

const getNomeAzione = (statoAttuale: StatoOrdine): string => {
  const azioni: Record<StatoOrdine, string> = {
    ricevuto: 'Inizia Preparazione',
    preparazione: 'Metti in Forno',
    in_forno: 'Segna Pronto',
    pronto: 'In Consegna',
    in_consegna: 'Completa',
    completato: '',
  };
  return azioni[statoAttuale];
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 4,
    fontFamily: 'System',
  },
  exitButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  exitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'System',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  statLabel: {
    fontSize: 12,
    color: '#ccc',
    marginTop: 4,
    fontFamily: 'System',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  emptyStateEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyStateText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    fontFamily: 'System',
  },
  emptyStateSubtext: {
    fontSize: 16,
    color: '#999',
    fontFamily: 'System',
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  ordineCard: {
    borderRadius: 16,
    borderWidth: 2.5,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  ordineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
  },
  ordineId: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  ordineTavolo: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 2,
    fontFamily: 'System',
  },
  statoBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  statoEmoji: {
    fontSize: 24,
  },
  ordineBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  pizzeCount: {
    fontSize: 16,
    color: '#fff',
    fontFamily: 'System',
  },
  ordineTempo: {
    fontSize: 14,
    color: '#ccc',
    fontFamily: 'System',
  },
  ordineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  ordineTotale: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  azioneButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  azioneButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  detailModal: {
    flex: 1,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  detailClose: {
    fontSize: 30,
    fontFamily: 'System',
  },
  detailContent: {
    flex: 1,
    padding: 20,
  },
  detailSection: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    fontFamily: 'System',
  },
  pizzaDetailItem: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  pizzaDetailNome: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
    fontFamily: 'System',
  },
  pizzaDetailIngredienti: {
    fontSize: 14,
    marginBottom: 8,
    fontFamily: 'System',
  },
  pizzaDetailPrezzo: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  detailTotale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: 10,
    borderTopWidth: 2,
  },
  detailTotaleLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  detailTotaleValue: {
    fontSize: 28,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  detailActions: {
    padding: 20,
    paddingBottom: 40,
  },
  detailActionButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  detailActionButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  // Modale Conferma Uscita
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmModal: {
    width: '85%',
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 15,
  },
  confirmContent: {
    padding: 30,
    alignItems: 'center',
  },
  confirmIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: 'System',
  },
  confirmSubtitle: {
    fontSize: 15,
    color: '#aaa',
    marginBottom: 30,
    textAlign: 'center',
    fontFamily: 'System',
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  confirmButtonCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  confirmButtonCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'System',
  },
  confirmButtonExit: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#ff4444',
    alignItems: 'center',
    shadowColor: '#ff4444',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  confirmButtonExitText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  // Modale Status Ordine
  statusModal: {
    width: '80%',
    maxWidth: 360,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 15,
  },
  statusContent: {
    padding: 32,
    alignItems: 'center',
  },
  statusIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusIcon: {
    fontSize: 48,
  },
  statusTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
    fontFamily: 'System',
  },
  statusMessage: {
    fontSize: 16,
    color: '#ddd',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'System',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 24,
    gap: 8,
  },
  statusBadgeEmoji: {
    fontSize: 20,
  },
  statusBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  statusButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  statusButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
});

