/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🏠 HOMESCREEN - Schermata Principale
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Questa è la schermata home dell'app Pizzeria Scrocchiarella.
 * 
 * Funzionalità principali:
 * • Video background animato con overlay
 * • Hero banner con CTA per scansione QR tavolo
 * • Sezione preferiti (pizze salvate dall'utente)
 * • Pizza del Giorno con offerta speciale
 * • Quick access alle categorie del menu
 * • Animazioni entry che si re-triggano ad ogni focus
 * • Pannello ristoratore nascosto (accesso tramite PIN)
 * • Floating cart button e toast notifiche
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

// ═══════════════════════════════════════════════════════════════════════════
// IMPORT - Context, Components & Utils
// ═══════════════════════════════════════════════════════════════════════════
import { useCarrello } from '@/components/carrello-context';
import { CartToast } from '@/components/cart-toast';
import { FloatingCartButton } from '@/components/floating-cart-button';
import { MastrociccoPizzaConstructor } from '@/components/mastrociccio-pizza-constructor';
import { PannelloRistoratore } from '@/components/pannello-ristoratore';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { PinModal } from '@/components/pin-modal';
import { usePreferiti } from '@/components/preferiti-context';
import { QRScanner } from '@/components/qr-scanner';
import { useTavolo } from '@/components/tavolo-context';
import { useThemedStyles } from '@/components/theme-context';
import { usePulse } from '@/utils/animations';
import { hapticFeedback } from '@/utils/haptics';
import { useFocusEffect } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// ═══════════════════════════════════════════════════════════════════════════
// COSTANTI - Categorie & Offerte
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Categorie Quick Access per navigazione rapida al menu
 * Ogni categoria ha un colore gradient unico e un emoji rappresentativo
 */
const CATEGORIE_QUICK = [
  { id: 'Pizze', nome: 'Pizze', emoji: '🍕', gradient: ['#ff6b35', '#ff8c5a'] },
  { id: 'Focacce', nome: 'Focacce', emoji: '🥖', gradient: ['#ffc857', '#ffdd87'] },
  { id: 'Antipasti', nome: 'Antipasti', emoji: '🥗', gradient: ['#8ac926', '#a8e040'] },
  { id: 'Bevande', nome: 'Bevande', emoji: '🍺', gradient: ['#1982c4', '#3aa0e5'] },
];

/**
 * Pizza del Giorno - Offerta promozionale giornaliera
 * Questa offerta cambia ogni giorno con uno sconto speciale
 */
const PIZZA_DEL_GIORNO = {
  id: 1,
  nome: "Margherita DOP",
  ingredienti: "Pomodoro San Marzano, Mozzarella di Bufala, Basilico fresco",
  prezzo: 8.50,
  prezzoScontato: 6.90,
  categoria: "Pizze",
  immagine: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80",
  badge: "🔥 OFFERTA DEL GIORNO"
};

/**
 * Informazioni Pizzeria - Posizione e Orari
 */
const INFO_PIZZERIA = {
  nome: "Pizzeria Scrocchiarella",
  indirizzo: "Apulia Digital Maker, Piazza Aldo Moro, 37",
  citta: "70121 Bari BA",
  telefono: "+39 080 123 4567",
  orari: {
    lunedi: { aperto: true, orario: "18:00 - 23:30" },
    martedi: { aperto: true, orario: "18:00 - 23:30" },
    mercoledi: { aperto: true, orario: "18:00 - 23:30" },
    giovedi: { aperto: true, orario: "18:00 - 23:30" },
    venerdi: { aperto: true, orario: "18:00 - 00:30" },
    sabato: { aperto: true, orario: "18:00 - 00:30" },
    domenica: { aperto: true, orario: "18:00 - 23:30" },
  },
  coordinate: {
    latitude: 41.1089,
    longitude: 16.8531,
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// COMPONENTE PRINCIPALE - HomeScreen
// ═══════════════════════════════════════════════════════════════════════════

/**
 * HomeScreen - Schermata principale dell'applicazione
 * 
 * Gestisce:
 * • Video background loop con controlli automatici
 * • Animazioni entry (fade-in + slide-up) che si re-triggano ad ogni focus
 * • Scansione QR per assegnazione tavolo
 * • Gestione pannello ristoratore con PIN
 * • Navigazione verso menu e carrello
 * • Toast notifiche per aggiunte al carrello
 */
export default function HomeScreen() {
  // ─────────────────────────────────────────────────────────────────────────
  // CONTEXT & NAVIGATION
  // ─────────────────────────────────────────────────────────────────────────
  const themed = useThemedStyles();           // Tema (dark/light) e stili
  const router = useRouter();                 // Navigazione tra schermate
  const { preferiti } = usePreferiti();       // Pizze preferite dell'utente
  const { aggiungiPizza, carrello } = useCarrello(); // Gestione carrello
  const { tavoloId, setTavoloId, isRistoratore, logoutRistoratore } = useTavolo(); // Gestione tavolo
  
  // ─────────────────────────────────────────────────────────────────────────
  // STATI - Video Player
  // ─────────────────────────────────────────────────────────────────────────
  const [videoReady, setVideoReady] = useState(false);
  const videoPlayer = useVideoPlayer(require('@/assets/videos/home1.mp4'), player => {
    player.loop = true;  // Video in loop continuo
    player.muted = true; // Video senza audio
  });
  
  // ─────────────────────────────────────────────────────────────────────────
  // STATI - Modali
  // ─────────────────────────────────────────────────────────────────────────
  const [showQRScanner, setShowQRScanner] = useState(false);              // Scanner QR tavolo
  const [showPinModal, setShowPinModal] = useState(false);                // Modale PIN ristoratore
  const [showPannelloRistoratore, setShowPannelloRistoratore] = useState(false); // Pannello gestione
  const [showPizzaConstructor, setShowPizzaConstructor] = useState(false); // Costruttore pizza
  
  // ─────────────────────────────────────────────────────────────────────────
  // STATI - Toast & Notifiche
  // ─────────────────────────────────────────────────────────────────────────
  const [showCartToast, setShowCartToast] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<{ nome: string; prezzo: number } | null>(null);
  const [screenFocusKey, setScreenFocusKey] = useState(0); // Key per re-trigger animazioni
  
  // ─────────────────────────────────────────────────────────────────────────
  // ANIMAZIONI - Entry Sections (fade-in + slide-up)
  // ─────────────────────────────────────────────────────────────────────────
  // Si resettano e ripartono ogni volta che la schermata riceve il focus
  const welcomeOpacity = useRef(new Animated.Value(0)).current;
  const welcomeTranslateY = useRef(new Animated.Value(30)).current;
  const preferitiOpacity = useRef(new Animated.Value(0)).current;
  const preferitiTranslateY = useRef(new Animated.Value(30)).current;
  const promoOpacity = useRef(new Animated.Value(0)).current;
  const promoTranslateY = useRef(new Animated.Value(30)).current;
  const categorieOpacity = useRef(new Animated.Value(0)).current;
  const categorieTranslateY = useRef(new Animated.Value(30)).current;
  const infoOpacity = useRef(new Animated.Value(0)).current;
  const infoTranslateY = useRef(new Animated.Value(30)).current;
  
  // ─────────────────────────────────────────────────────────────────────────
  // ANIMAZIONI - Continuous (pulse)
  // ─────────────────────────────────────────────────────────────────────────
  const pulseDotScale = usePulse(1, 1.3, 1200);          // Dot "Aperto Ora"
  const promoButtonScale = usePulse(1, 1.02, 2000);      // Bottone CTA promo
  
  // ─────────────────────────────────────────────────────────────────────────
  // EFFECT - Focus Re-Trigger Animazioni
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Incrementa screenFocusKey ogni volta che la schermata riceve il focus.
   * Questo triggera il re-avvio delle animazioni entry tramite l'useEffect successivo.
   */
  useFocusEffect(
    useCallback(() => {
      setScreenFocusKey(prev => prev + 1);
    }, [])
  );
  
  // ─────────────────────────────────────────────────────────────────────────
  // EFFECT - Avvio Animazioni Entry
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Gestisce le animazioni entry di tutte le sezioni.
   * 
   * Timeline:
   * 1. Welcome Banner  → 0ms delay    (fade-in + slide-up)
   * 2. Preferiti       → 200ms delay  (fade-in + slide-up)
   * 3. Promo del Giorno → 300ms delay (fade-in + slide-up)
   * 4. Categorie Menu  → 400ms delay  (fade-in + slide-up)
   * 5. Info Pizzeria   → 500ms delay  (fade-in + slide-up)
   * 
   * Tutte le animazioni usano Easing.back per un effetto "bounce" piacevole.
   */
  useEffect(() => {
    // Reset
    welcomeOpacity.setValue(0);
    welcomeTranslateY.setValue(30);
    preferitiOpacity.setValue(0);
    preferitiTranslateY.setValue(30);
    promoOpacity.setValue(0);
    promoTranslateY.setValue(30);
    categorieOpacity.setValue(0);
    categorieTranslateY.setValue(30);
    infoOpacity.setValue(0);
    infoTranslateY.setValue(30);
    
    // Avvia animazioni
    Animated.parallel([
      Animated.timing(welcomeOpacity, {
        toValue: 1,
        duration: 600,
        delay: 0,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(welcomeTranslateY, {
        toValue: 0,
        duration: 600,
        delay: 0,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.timing(preferitiOpacity, {
        toValue: 1,
        duration: 600,
        delay: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(preferitiTranslateY, {
        toValue: 0,
        duration: 600,
        delay: 200,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.timing(promoOpacity, {
        toValue: 1,
        duration: 600,
        delay: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(promoTranslateY, {
        toValue: 0,
        duration: 600,
        delay: 300,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.timing(categorieOpacity, {
        toValue: 1,
        duration: 600,
        delay: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(categorieTranslateY, {
        toValue: 0,
        duration: 600,
        delay: 400,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.timing(infoOpacity, {
        toValue: 1,
        duration: 600,
        delay: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(infoTranslateY, {
        toValue: 0,
        duration: 600,
        delay: 500,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
    ]).start();
  }, [screenFocusKey]);

  // ─────────────────────────────────────────────────────────────────────────
  // EFFECT - Video Player Initialization
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Inizializza e avvia il video background.
   * Usa un timeout per evitare race conditions al mount del componente.
   */
  useEffect(() => {
    if (videoPlayer) {
      const timer = setTimeout(() => {
        try {
          videoPlayer.play();
          setVideoReady(true);
        } catch (e) {
          console.log('Errore avvio video:', e);
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [videoPlayer]);

  // ─────────────────────────────────────────────────────────────────────────
  // EFFECT - Video Player Cleanup
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Ferma il video quando il componente viene smontato per liberare risorse.
   */
  useEffect(() => {
    return () => {
      try {
        if (videoPlayer) {
          videoPlayer.pause();
        }
      } catch (e) {
        // Ignora errori durante lo smontaggio
      }
    };
  }, [videoPlayer]);

  // ─────────────────────────────────────────────────────────────────────────
  // HANDLERS - QR Scanner & Tavolo
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Gestisce la scansione del QR code e assegna il tavolo all'utente.
   */
  const handleQRScan = (tavolo: string) => {
    setTavoloId(tavolo);
    hapticFeedback.success();
  };

  // ─────────────────────────────────────────────────────────────────────────
  // HANDLERS - Pannello Ristoratore
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Apre il pannello ristoratore dopo inserimento PIN corretto.
   */
  const handlePinSuccess = () => {
    setShowPinModal(false);
    setShowPannelloRistoratore(true);
  };

  /**
   * Chiude il pannello ristoratore ed effettua il logout.
   */
  const handleClosePannelloRistoratore = () => {
    setShowPannelloRistoratore(false);
    logoutRistoratore();
  };

  // ─────────────────────────────────────────────────────────────────────────
  // HANDLERS - Preferiti
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Aggiunge una pizza preferita al carrello.
   * Converte il formato PizzaPreferita in Pizza per compatibilità con il carrello.
   */
  const handleAggiungiPreferito = (pizza: any) => {
    try {
      hapticFeedback.medium();
      // Converti PizzaPreferita in Pizza per il carrello
      const pizzaPerCarrello = {
        id: pizza.id,
        nome: pizza.nome,
        ingredienti: pizza.ingredienti,
        prezzo: pizza.prezzo,
      };
      aggiungiPizza(pizzaPerCarrello);
      Alert.alert(
        '✅ Aggiunto al carrello!',
        `${pizza.nome} è stato aggiunto al carrello.`,
        [{ text: 'OK', style: 'default' }]
      );
    } catch (error) {
      hapticFeedback.error();
      Alert.alert(
        'Errore',
        'Non è stato possibile aggiungere la pizza al carrello.',
        [{ text: 'OK', style: 'default' }]
      );
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // HANDLERS - Mappa
  // ─────────────────────────────────────────────────────────────────────────
  /**
   * Apre l'app di mappe del dispositivo con le coordinate della pizzeria.
   */
  const handleOpenMap = () => {
    hapticFeedback.light();
    const { latitude, longitude } = INFO_PIZZERIA.coordinate;
    const label = encodeURIComponent(INFO_PIZZERIA.nome);
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}&query_place_id=${label}`;
    Linking.openURL(url);
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER - Pannello Ristoratore (Full Screen)
  // ═══════════════════════════════════════════════════════════════════════════
  /**
   * Se il pannello ristoratore è aperto, renderizza solo quello (fullscreen).
   */
  if (showPannelloRistoratore) {
    return (
      <PannelloRistoratore
        visible={true}
        onClose={handleClosePannelloRistoratore}
      />
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER - Homescreen Principale
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {/* ─────────────────────────────────────────────────────────────────────
          VIDEO BACKGROUND (Layer 0)
          Video in loop muto come sfondo immersivo
      ───────────────────────────────────────────────────────────────────── */}
      {videoPlayer && (
        <VideoView
          player={videoPlayer}
          style={[StyleSheet.absoluteFill, { zIndex: 0 }]}
          contentFit="cover"
          nativeControls={false}
          allowsPictureInPicture={false}
        />
      )}
      
      {/* ─────────────────────────────────────────────────────────────────────
          OVERLAY SCURO (Layer 1)
          Rende leggibile il testo sopra il video
      ───────────────────────────────────────────────────────────────────── */}
      <View style={[StyleSheet.absoluteFill, { 
        backgroundColor: themed.isDark ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)',
        zIndex: 1
      }]} />
      
      {/* ─────────────────────────────────────────────────────────────────────
          CONTENUTO SCROLLABILE (Layer 2)
      ───────────────────────────────────────────────────────────────────── */}
      <View style={{ flex: 1, zIndex: 2 }}>
        <ParallaxScrollView
          headerBackgroundColor={{ light: 'transparent', dark: 'transparent' }}
          headerImage={<View />}>
        
        {/* ──────────────────────────────────────────────────────────────────
            HERO BANNER
            CTA principale per scansione QR o Welcome message
        ────────────────────────────────────────────────────────────────── */}
        <Animated.View style={{ opacity: welcomeOpacity, transform: [{ translateY: welcomeTranslateY }] }}>
          <View style={styles.heroContainer}>
            <LinearGradient
              colors={themed.isDark 
                ? (['rgba(255, 107, 53, 0.25)', 'rgba(139, 115, 85, 0.15)'] as const)
                : (['rgba(255, 107, 53, 0.15)', 'rgba(255, 255, 255, 0.4)'] as const)
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <BlurView intensity={themed.glass.blur * 0.8} tint={themed.blurTint} style={[
              StyleSheet.absoluteFill,
              { borderRadius: 24 }
            ]} />
            
            <View style={styles.heroContent}>
              {/* Se non c'è tavolo → HERO CTA per scansione QR */}
              {!tavoloId && !isRistoratore ? (
                <View style={styles.heroCTAContainer}>
                  {/* Tagline più compatta */}
                  <Text style={[styles.heroWelcomeTitle, { color: themed.text.primary, ...themed.textShadow.md }]}>
                    Benvenuto! 👋
                  </Text>
                  <Text style={[styles.heroWelcomeSubtitle, { color: themed.text.secondary }]}>
                    Pizzeria Scrocchiarella
                  </Text>

                  {/* CTA BUTTON - SCANSIONA QR - più prominente */}
                  <TouchableOpacity
                    style={styles.heroQRButton}
                    onPress={() => {
                      hapticFeedback.medium();
                      setShowQRScanner(true);
                    }}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={['#ff6b35', '#ff8c5a'] as const}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.heroQRButtonGradient}
                    >
                      <Text style={styles.heroQRIcon}>📱</Text>
                      <Text style={styles.heroQRButtonText}>Scansiona QR del Tavolo</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  {/* Helper text più breve */}
                  <Text style={[styles.heroHelperText, { color: themed.text.tertiary }]}>
                    Inquadra il QR sul tuo tavolo
                  </Text>
                </View>
              ) : (
                /* Se c'è tavolo → Layout normale */
                <>
                  {/* Tagline */}
                  <Text style={[styles.heroTagline, { color: themed.text.primary, ...themed.textShadow.sm }]}>
                    Tradizione Pugliese dal 1987
                  </Text>

                  {/* Indicatore Tavolo Assegnato */}
                  <View style={[styles.tavoloIndicator, { 
                    backgroundColor: themed.accent.primary + '20',
                    borderColor: themed.accent.primary,
                  }]}>
                    <Text style={[styles.tavoloIndicatorText, { color: themed.accent.primary }]}>
                      🍕 Tavolo {tavoloId} • {isRistoratore ? 'Ristoratore' : 'Cliente'}
                    </Text>
                  </View>

                  {/* Badge Container */}
                  <View style={styles.heroBadgesContainer}>
                    {/* Badge Aperto Ora */}
                    <LinearGradient
                      colors={['#10b98150', '#10b98130'] as const}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.heroBadge, styles.heroBadgeOpen]}
                    >
                      <Animated.View style={[styles.pulseDot, { transform: [{ scale: pulseDotScale }] }]} />
                      <Text style={styles.heroBadgeText}>Aperto Ora</Text>
                    </LinearGradient>

                    {/* Badge Info */}
                    <LinearGradient
                      colors={[themed.accent.primary + '30', themed.accent.primary + '15'] as const}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.heroBadge, { borderColor: themed.accent.primary }]}
                    >
                      <Text style={[styles.heroBadgeTextSecondary, { color: themed.accent.primary }]}>
                        🍕 Consegna 30min
                      </Text>
                    </LinearGradient>
                  </View>

                  {/* Greeting personalizzato */}
                  <Text style={[styles.heroGreeting, { color: themed.text.secondary }]}>
                    Ciao! Cosa ordiniamo oggi? 👋
                  </Text>
                </>
              )}
            </View>
          </View>
        </Animated.View>
        
        {/* ──────────────────────────────────────────────────────────────────
            SEZIONE PREFERITI
            Mostra le pizze salvate dall'utente per riordino rapido
        ────────────────────────────────────────────────────────────────── */}
        {preferiti.length > 0 && (
          <Animated.View style={{ opacity: preferitiOpacity, transform: [{ translateY: preferitiTranslateY }] }}>
            <BlurView intensity={themed.glass.blur} tint={themed.blurTint} style={[
              styles.preferitiContainer,
              {
                backgroundColor: themed.glass.background,
                borderColor: themed.glass.border,
              }
            ]}>
              <Text style={[
                styles.preferitiTitle,
                { 
                  color: themed.accent.primary,
                  ...themed.textShadow.sm,
                }
              ]}>
                ❤️ I Tuoi Preferiti
              </Text>
              <Text style={[
                styles.preferitiSubtitle,
                { color: themed.text.secondary, marginBottom: 12 }
              ]}>
                Riordina rapidamente le tue pizze preferite!
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {preferiti.map((pizza) => (
                  <TouchableOpacity
                    key={pizza.id}
                    activeOpacity={0.8}
                    onPress={() => handleAggiungiPreferito(pizza)}
                  >
                    <BlurView 
                      intensity={themed.glass.blur} 
                      tint={themed.blurTint} 
                      style={[
                        styles.preferitoCard,
                        {
                          backgroundColor: themed.glass.background,
                          borderColor: themed.glass.border,
                        }
                      ]}
                    >
                      {pizza.immagine && (
                        <Image
                          source={{ uri: pizza.immagine }}
                          style={styles.preferitoImage}
                          contentFit="cover"
                          transition={200}
                        />
                      )}
                      <View style={styles.preferitoInfo}>
                        <Text style={[styles.preferitoNome, { color: themed.text.primary }]} numberOfLines={1}>
                          {pizza.nome}
                        </Text>
                        <Text style={[styles.preferitoPrezzo, { color: themed.accent.secondary }]}>
                          € {pizza.prezzo.toFixed(2)}
                        </Text>
                        <View style={[styles.preferitoButton, { backgroundColor: themed.accent.primary }]}>
                          <Text style={[styles.preferitoButtonText, { color: themed.isDark ? '#2d1e14' : '#faf8f5' }]}>
                            + Aggiungi
                          </Text>
                        </View>
                      </View>
                    </BlurView>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </BlurView>
          </Animated.View>
        )}
        
        {/* ──────────────────────────────────────────────────────────────────
            PIZZA DEL GIORNO - Offerta Speciale
            Card promozionale con sconto giornaliero
        ────────────────────────────────────────────────────────────────── */}
        <Animated.View style={{ opacity: promoOpacity, transform: [{ translateY: promoTranslateY }] }}>
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() => {
              hapticFeedback.medium();
              setShowPizzaConstructor(true);
            }}
          >
            <BlurView intensity={themed.glass.blur * 1.2} tint={themed.blurTint} style={[
              styles.pizzaDelGiornoCard,
              {
                backgroundColor: themed.glass.background,
                borderColor: '#ff6b35',
              }
            ]}>
              {/* Badge "OFFERTA DEL GIORNO" */}
              <View style={styles.offerBadge}>
                <LinearGradient
                  colors={['#ff6b35', '#ff8c5a'] as const}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.offerBadgeGradient}
                >
                  <Text style={styles.offerBadgeText}>{PIZZA_DEL_GIORNO.badge}</Text>
                </LinearGradient>
              </View>

              {/* Immagine Pizza Grande */}
              <View style={styles.pizzaDelGiornoImageContainer}>
                <Image
                  source={{ uri: PIZZA_DEL_GIORNO.immagine }}
                  style={styles.pizzaDelGiornoImage}
                  contentFit="cover"
                  transition={300}
                />
                {/* Glow effect dietro immagine */}
                <View style={styles.imageGlow} />
              </View>

              {/* Info Pizza */}
              <View style={styles.pizzaDelGiornoInfo}>
                <Text style={[styles.pizzaDelGiornoTitle, { color: themed.text.primary, ...themed.textShadow.md }]}>
                  {PIZZA_DEL_GIORNO.nome}
                </Text>
                <Text style={[styles.pizzaDelGiornoIngredienti, { color: themed.text.secondary }]}>
                  {PIZZA_DEL_GIORNO.ingredienti}
                </Text>

                {/* Prezzi */}
                <View style={styles.prezzoContainer}>
                  <View style={styles.prezziLeft}>
                    <Text style={[styles.prezzoOriginale, { color: themed.text.tertiary }]}>
                      €{PIZZA_DEL_GIORNO.prezzo.toFixed(2)}
                    </Text>
                    <Text style={styles.prezzoScontato}>
                      €{PIZZA_DEL_GIORNO.prezzoScontato.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.scontoPercentuale}>
                    <Text style={styles.scontoPercentualeText}>
                      -{Math.round((1 - PIZZA_DEL_GIORNO.prezzoScontato / PIZZA_DEL_GIORNO.prezzo) * 100)}%
                    </Text>
                  </View>
                </View>

                {/* Timer "Solo Oggi" */}
                <View style={styles.timerContainer}>
                  <Text style={[styles.timerText, { color: '#ff6b35' }]}>
                    ⏰ Offerta valida solo oggi
                  </Text>
                </View>

                {/* CTA Button */}
                <LinearGradient
                  colors={['#ff6b35', '#ff8c5a'] as const}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.ctaButton}
                >
                  <Text style={styles.ctaButtonText}>Aggiungi al Carrello</Text>
                  <Animated.View style={[{ transform: [{ scale: promoButtonScale }] }]}>
                    <Text style={styles.ctaArrow}>🛒</Text>
                  </Animated.View>
                </LinearGradient>
              </View>
            </BlurView>
          </TouchableOpacity>
        </Animated.View>

        {/* ──────────────────────────────────────────────────────────────────
            QUICK ACCESS CATEGORIE
            Navigazione rapida alle categorie del menu
        ────────────────────────────────────────────────────────────────── */}
        <Animated.View style={{ opacity: categorieOpacity, transform: [{ translateY: categorieTranslateY }] }}>
          <Text style={[styles.categorieTitle, { color: themed.text.primary, ...themed.textShadow.sm }]}>
            Esplora il Menu
          </Text>
          
          {CATEGORIE_QUICK.map((categoria) => (
            <TouchableOpacity
              key={categoria.id}
              activeOpacity={0.8}
              onPress={() => {
                hapticFeedback.light();
                router.push({
                  pathname: '/menu',
                  params: { categoria: categoria.id }
                } as any);
              }}
            >
              <BlurView 
                intensity={themed.glass.blur * 1.2} 
                tint={themed.blurTint} 
                style={[
                  styles.categoriaCard,
                  {
                    backgroundColor: themed.glass.background,
                    borderColor: themed.glass.border,
                  }
                ]}
              >
                <View style={styles.categoriaContent}>
                  <Text style={styles.categoriaEmoji}>
                    {categoria.emoji}
                  </Text>
                  <Text style={[styles.categoriaNome, { color: themed.text.primary }]}>
                    {categoria.nome}
                  </Text>
                </View>
              </BlurView>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* ──────────────────────────────────────────────────────────────────
            INFO PIZZERIA - Posizione e Orari
            Card con informazioni su dove trovarci e quando siamo aperti
        ────────────────────────────────────────────────────────────────── */}
        <Animated.View style={{ opacity: infoOpacity, transform: [{ translateY: infoTranslateY }] }}>
          <BlurView 
            intensity={themed.glass.blur * 1.2} 
            tint={themed.blurTint} 
            style={[
              styles.infoCard,
              {
                backgroundColor: themed.glass.background,
                borderColor: themed.glass.border,
              }
            ]}
          >
            {/* Header */}
            <View style={styles.infoHeader}>
              <Text style={[styles.infoTitle, { color: themed.text.primary, ...themed.textShadow.sm }]}>
                📍 Dove Trovarci
              </Text>
            </View>

            {/* Mini Mappa Placeholder */}
            <TouchableOpacity 
              style={styles.mapContainer}
              onPress={handleOpenMap}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[
                  themed.isDark ? '#1a2634' : '#e8f4f8',
                  themed.isDark ? '#0f1922' : '#d4e9f0',
                ] as const}
                style={styles.mapPlaceholder}
              >
                {/* Griglia stile mappa */}
                <View style={styles.mapGrid}>
                  {[...Array(4)].map((_, i) => (
                    <View key={`h-${i}`} style={[styles.mapGridLine, { top: `${(i + 1) * 20}%` }]} />
                  ))}
                  {[...Array(4)].map((_, i) => (
                    <View key={`v-${i}`} style={[styles.mapGridLine, styles.mapGridLineVertical, { left: `${(i + 1) * 20}%` }]} />
                  ))}
                </View>

                {/* Pin centrale */}
                <View style={styles.mapPinContainer}>
                  <View style={styles.mapPin}>
                    <LinearGradient
                      colors={['#ff6b35', '#ff8c5a'] as const}
                      style={styles.mapPinGradient}
                    >
                      <Text style={styles.mapPinIcon}>📍</Text>
                    </LinearGradient>
                  </View>
                  <View style={styles.mapPinShadow} />
                </View>

                {/* Dettagli location */}
                <View style={styles.mapDetails}>
                  <BlurView
                    intensity={themed.glass.blur}
                    tint={themed.blurTint}
                    style={styles.mapDetailsBlur}
                  >
                    <Text style={[styles.mapDetailsTitle, { color: themed.text.primary }]}>
                      Piazza Aldo Moro
                    </Text>
                    <Text style={[styles.mapDetailsSubtitle, { color: themed.text.secondary }]}>
                      Centro di Bari
                    </Text>
                  </BlurView>
                </View>
              </LinearGradient>

              {/* Pulsante Apri Maps */}
              <View style={styles.mapButtonContainer}>
                <LinearGradient
                  colors={['#ff6b35', '#ff8c5a'] as const}
                  style={styles.mapButtonGradient}
                >
                  <Text style={styles.mapButtonIcon}>🗺️</Text>
                  <Text style={styles.mapButtonTextWhite}>Apri in Google Maps</Text>
                </LinearGradient>
              </View>
            </TouchableOpacity>

            {/* Indirizzo */}
            <TouchableOpacity 
              style={styles.infoRow}
              onPress={handleOpenMap}
              activeOpacity={0.7}
            >
              <View style={[styles.infoIconContainer, { backgroundColor: themed.accent.primary + '20' }]}>
                <Text style={styles.infoIcon}>📍</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: themed.text.tertiary }]}>
                  Indirizzo
                </Text>
                <Text style={[styles.infoValue, { color: themed.text.primary }]}>
                  {INFO_PIZZERIA.indirizzo}
                </Text>
                <Text style={[styles.infoValue, { color: themed.text.secondary, fontSize: 13 }]}>
                  {INFO_PIZZERIA.citta}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Telefono */}
            <View style={styles.infoRow}>
              <View style={[styles.infoIconContainer, { backgroundColor: themed.accent.primary + '20' }]}>
                <Text style={styles.infoIcon}>📞</Text>
              </View>
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: themed.text.tertiary }]}>
                  Telefono
                </Text>
                <Text style={[styles.infoValue, { color: themed.text.primary }]}>
                  {INFO_PIZZERIA.telefono}
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={[styles.infoDivider, { backgroundColor: themed.glass.border }]} />

            {/* Orari Header */}
            <View style={styles.infoHeader}>
              <Text style={[styles.infoTitle, { color: themed.text.primary, ...themed.textShadow.sm }]}>
                🕐 Orari di Apertura
              </Text>
            </View>

            {/* Orari Lista */}
            <View style={styles.orariContainer}>
              {Object.entries(INFO_PIZZERIA.orari).map(([giorno, info]) => {
                const oggi = new Date().toLocaleDateString('it-IT', { weekday: 'long' }).toLowerCase();
                const isOggi = giorno === oggi;
                
                return (
                  <View 
                    key={giorno} 
                    style={[
                      styles.orarioRow,
                      isOggi && { 
                        backgroundColor: themed.accent.primary + '15',
                        borderLeftWidth: 3,
                        borderLeftColor: themed.accent.primary,
                        paddingLeft: 9,
                      }
                    ]}
                  >
                    <Text style={[
                      styles.orarioGiorno, 
                      { color: isOggi ? themed.accent.primary : themed.text.secondary },
                      isOggi && { fontWeight: 'bold' }
                    ]}>
                      {giorno.charAt(0).toUpperCase() + giorno.slice(1)}
                      {isOggi && ' (Oggi)'}
                    </Text>
                    <Text style={[
                      styles.orarioOrario, 
                      { color: info.aperto ? (isOggi ? themed.accent.primary : themed.text.primary) : '#ff4444' },
                      isOggi && { fontWeight: 'bold' }
                    ]}>
                      {info.aperto ? info.orario : 'Chiuso'}
                    </Text>
                  </View>
                );
              })}
            </View>
          </BlurView>
        </Animated.View>

        </ParallaxScrollView>
      </View>

      {/* ─────────────────────────────────────────────────────────────────────
          LOGO PIZZERIA (Fixed Top Left)
      ───────────────────────────────────────────────────────────────────── */}
      <View style={[styles.topLeftLogo, { zIndex: 10 }]}>
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.topLeftLogoImage}
          contentFit="cover"
        />
      </View>

      {/* ─────────────────────────────────────────────────────────────────────
          ICONA PANNELLO RISTORATORE (Fixed Top Right - Hidden)
          Touch nascosto per accesso pannello gestione ristoratore
      ───────────────────────────────────────────────────────────────────── */}
      <TouchableOpacity
        style={[styles.ristoratoreIcon, { zIndex: 10 }]}
        onPress={() => {
          hapticFeedback.light();
          setShowPinModal(true);
        }}
        activeOpacity={0.7}
      >
        <Text style={styles.ristoratoreIconText}>🔧</Text>
      </TouchableOpacity>

      {/* ─────────────────────────────────────────────────────────────────────
          MODALI
      ───────────────────────────────────────────────────────────────────── */}
      
      {/* Scanner QR per assegnazione tavolo */}
      <QRScanner
        visible={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScan={handleQRScan}
      />

      {/* Modale PIN per accesso ristoratore */}
      <PinModal
        visible={showPinModal}
        onClose={() => setShowPinModal(false)}
        onSuccess={handlePinSuccess}
      />

      {/* Costruttore pizza con personalizzazione */}
      <MastrociccoPizzaConstructor
        pizza={PIZZA_DEL_GIORNO}
        isVisible={showPizzaConstructor}
        onClose={() => setShowPizzaConstructor(false)}
        onAddToCart={(pizza: any, quantity: number) => {
          for (let i = 0; i < quantity; i++) {
            aggiungiPizza(pizza);
          }
          // Mostra toast di conferma
          setLastAddedItem({ nome: pizza.nome, prezzo: pizza.prezzo * quantity });
          setShowCartToast(true);
        }}
      />

      {/* ─────────────────────────────────────────────────────────────────────
          COMPONENTI FLOATING
      ───────────────────────────────────────────────────────────────────── */}
      
      {/* Floating Cart Button (Fixed Bottom Right) */}
      <FloatingCartButton />

      {/* Cart Toast Notification (animato) */}
      <CartToast
        visible={showCartToast}
        itemName={lastAddedItem?.nome || ''}
        itemCount={carrello.length}
        totalPrice={lastAddedItem?.prezzo || 0}
        onHide={() => setShowCartToast(false)}
      />
    </View>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// STYLES - StyleSheet
// ═══════════════════════════════════════════════════════════════════════════

const styles = StyleSheet.create({
  // ─────────────────────────────────────────────────────────────────────────
  // Fixed Elements (Logo, Icons)
  // ─────────────────────────────────────────────────────────────────────────
  topLeftLogo: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 1000,
  },
  topLeftLogoImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: '#ff6b35',
    shadowColor: '#ff6b35',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // Hero Banner Styles
  // ─────────────────────────────────────────────────────────────────────────
  heroContainer: {
    marginTop: 48,
    marginBottom: 24,
    marginHorizontal: 16,
    borderRadius: 24,
    borderWidth: 2.5,
    borderColor: '#ff6b35',
    shadowColor: '#ff6b35',
    shadowOpacity: 0.35,
    shadowRadius: 25,
    shadowOffset: { width: 0, height: 10 },
    elevation: 15,
    overflow: 'hidden',
  },
  heroContent: {
    padding: 24,
    alignItems: 'center',
  },
  // Hero CTA Container (quando non c'è tavolo)
  heroCTAContainer: {
    alignItems: 'center',
    gap: 8,
  },
  heroWelcomeTitle: {
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    fontFamily: 'System',
    letterSpacing: 0.5,
  },
  heroWelcomeSubtitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: 'System',
  },
  heroTaglineCTA: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    fontFamily: 'System',
    marginBottom: 8,
  },
  heroQRButton: {
    width: '100%',
    marginTop: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 12,
  },
  heroQRButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 28,
    gap: 12,
  },
  heroQRIcon: {
    fontSize: 26,
  },
  heroQRButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
    letterSpacing: 0.5,
  },
  heroHelperText: {
    fontSize: 13,
    textAlign: 'center',
    fontFamily: 'System',
    marginTop: 8,
  },
  heroTagline: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'System',
    letterSpacing: 0.5,
  },
  // Indicatore Tavolo Assegnato
  tavoloIndicator: {
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  tavoloIndicatorText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'System',
  },
  heroBadgesContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  heroBadgeOpen: {
    backgroundColor: '#10b98130',
    borderColor: '#10b981',
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    marginRight: 6,
    shadowColor: '#10b981',
    shadowOpacity: 0.6,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  heroBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#10b981',
    fontFamily: 'System',
  },
  heroBadgeTextSecondary: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'System',
  },
  heroGreeting: {
    fontSize: 15,
    textAlign: 'center',
    fontFamily: 'System',
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // Legacy Promo Card (Not Used - Keep for compatibility)
  // ─────────────────────────────────────────────────────────────────────────
  promoCard: {
    marginHorizontal: 8,
    marginBottom: 18,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: '#ff6b35',
    shadowColor: '#ff6b35',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
    overflow: 'hidden',
  },
  promoContent: {
    padding: 18,
  },
  promoHeader: {
    marginBottom: 12,
  },
  promoLabel: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: 'flex-start',
    shadowColor: '#ff6b35',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  promoLabelText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
    fontFamily: 'System',
    letterSpacing: 0.5,
  },
  promoTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 6,
    fontFamily: 'System',
  },
  promoDesc: {
    fontSize: 15,
    marginBottom: 14,
    fontFamily: 'System',
  },
  promoButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#ff6b35',
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  promoButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    fontFamily: 'System',
    letterSpacing: 0.3,
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // Categorie Quick Access Styles
  // ─────────────────────────────────────────────────────────────────────────
  categorieTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 14,
    marginLeft: 4,
    fontFamily: 'System',
  },
  categoriaGridItem: {
  },
  categoriaCard: {
    marginHorizontal: 4,
    marginBottom: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    minHeight: 110,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    overflow: 'hidden',
  },
  categoriaContent: {
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 110,
    gap: 18,
  },
  categoriaEmoji: {
    fontSize: 48,
  },
  categoriaNome: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'left',
    fontFamily: 'System',
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // Info Pizzeria Card Styles
  // ─────────────────────────────────────────────────────────────────────────
  infoCard: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 32,
    borderRadius: 20,
    borderWidth: 2,
    overflow: 'hidden',
    shadowColor: '#8b7355',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    padding: 20,
  },
  infoHeader: {
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 14,
  },
  infoIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIcon: {
    fontSize: 24,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
    fontFamily: 'System',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'System',
  },
  mapContainer: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 53, 0.3)',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  mapPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mapGrid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
  mapGridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#8b7355',
  },
  mapGridLineVertical: {
    top: 0,
    bottom: 0,
    width: 1,
    height: 'auto',
  },
  mapPinContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  mapPin: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  mapPinGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 25,
  },
  mapPinIcon: {
    fontSize: 26,
  },
  mapPinShadow: {
    width: 30,
    height: 8,
    borderRadius: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    marginTop: 4,
  },
  mapDetails: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
  },
  mapDetailsBlur: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  mapDetailsTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: 'System',
    marginBottom: 2,
  },
  mapDetailsSubtitle: {
    fontSize: 12,
    fontFamily: 'System',
  },
  mapButtonContainer: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
  },
  mapButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  mapButtonIcon: {
    fontSize: 20,
  },
  mapButtonTextWhite: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  infoDivider: {
    height: 1,
    marginVertical: 20,
    opacity: 0.5,
  },
  orariContainer: {
    gap: 8,
  },
  orarioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  orarioGiorno: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'System',
    textTransform: 'capitalize',
  },
  orarioOrario: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'System',
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // Preferiti Section Styles
  // ─────────────────────────────────────────────────────────────────────────
  preferitiContainer: {
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 24,
    shadowColor: '#8b7355',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  preferitiTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'System',
  },
  preferitiSubtitle: {
    fontSize: 14,
    fontFamily: 'System',
  },
  preferitoCard: {
    width: 140,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  preferitoImage: {
    width: '100%',
    height: 100,
  },
  preferitoInfo: {
    padding: 10,
  },
  preferitoNome: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'System',
  },
  preferitoPrezzo: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'System',
  },
  preferitoButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  preferitoButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  // Icona nascosta QR Scanner
  qrIcon: {
    position: 'absolute',
    bottom: 120,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.6,
  },
  qrIconText: {
    fontSize: 24,
  },
  // Icona nascosta pannello ristoratore
  ristoratoreIcon: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.3,
  },
  ristoratoreIconText: {
    fontSize: 24,
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // Pizza del Giorno Styles
  // ─────────────────────────────────────────────────────────────────────────
  pizzaDelGiornoCard: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 28,
    borderRadius: 24,
    borderWidth: 2.5,
    overflow: 'hidden',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 16,
  },
  offerBadge: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 10,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  offerBadgeGradient: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  offerBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  pizzaDelGiornoImageContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
  },
  pizzaDelGiornoImage: {
    width: '100%',
    height: '100%',
  },
  imageGlow: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    right: -30,
    height: 100,
    backgroundColor: '#ff6b35',
    opacity: 0.15,
    borderRadius: 100,
    shadowColor: '#ff6b35',
    shadowOpacity: 0.5,
    shadowRadius: 30,
  },
  pizzaDelGiornoInfo: {
    padding: 24,
    gap: 12,
  },
  pizzaDelGiornoTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'System',
  },
  pizzaDelGiornoIngredienti: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'System',
  },
  prezzoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  prezziLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  prezzoOriginale: {
    fontSize: 18,
    textDecorationLine: 'line-through',
    fontFamily: 'System',
  },
  prezzoScontato: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#27ae60',
    fontFamily: 'System',
  },
  scontoPercentuale: {
    backgroundColor: '#ff6b35',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scontoPercentualeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  timerContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  timerText: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'System',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 28,
    borderRadius: 16,
    gap: 12,
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
    marginTop: 8,
  },
  ctaButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'System',
    letterSpacing: 0.5,
  },
  ctaArrow: {
    fontSize: 22,
  },
});
