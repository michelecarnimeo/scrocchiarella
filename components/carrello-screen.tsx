import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, FlatList, Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { borderRadius, fontSize, fontWeight, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { useCarrello } from './carrello-context';
import { useOrdini } from './ordini-context';
import { PlatformGlass } from './platform-glass';
import { useTavolo } from './tavolo-context';
import { useThemedStyles } from './theme-context';

interface Pizza {
    id: number;
    nome: string;
    ingredienti: string;
    prezzo: number;
}

// Componente Card Pizza Animata
const AnimatedPizzaCard: React.FC<{
    item: any;
    index: number;
    themed: any;
    calcolaPrezzoUnitario: (item: any) => number;
    onIncrement: () => void;
    onDecrement: () => void;
    onRemove: () => void;
}> = ({ item, index, themed, calcolaPrezzoUnitario, onIncrement, onDecrement, onRemove }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const quantityAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Entry animation con stagger
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 400,
                delay: index * 80,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                delay: index * 80,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleIncrement = () => {
        // Bounce animation sulla quantità
        Animated.sequence([
            Animated.spring(quantityAnim, {
                toValue: 1.3,
                tension: 200,
                friction: 3,
                useNativeDriver: true,
            }),
            Animated.spring(quantityAnim, {
                toValue: 1,
                tension: 150,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
        onIncrement();
    };

    const handleDecrement = () => {
        // Squeeze animation sulla quantità
        Animated.sequence([
            Animated.spring(quantityAnim, {
                toValue: 0.7,
                tension: 200,
                friction: 3,
                useNativeDriver: true,
            }),
            Animated.spring(quantityAnim, {
                toValue: 1,
                tension: 150,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
        onDecrement();
    };

    return (
        <Animated.View
            style={{
                opacity: fadeAnim,
                transform: [
                    { translateY: slideAnim },
                    { scale: fadeAnim },
                ],
            }}
        >
            <View style={styles.pizzaItemWrapper}>
                <View style={styles.cardBorderFix}>
                    <PlatformGlass 
                        intensity={themed.glass.blur + 10} 
                        tint={themed.blurTint} 
                        style={[
                            styles.pizzaItem,
                            {
                                backgroundColor: themed.glass.background,
                                borderColor: themed.glass.border,
                            }
                        ]}
                    >
                    {/* REFRACTION LAYERS */}
                    <View style={styles.pizzaRefractionTop} />
                    <View style={styles.pizzaRefractionBottom} />
                    <View style={[styles.pizzaRefractionLeft, { backgroundColor: themed.isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 255, 255, 0.4)' }]} />
                    
                    {/* Layout orizzontale: Immagine + Contenuto */}
                    <View style={styles.mainContent}>
                        {/* Immagine Prodotto */}
                        {item.pizza.immagine && (
                            <View style={styles.imageWrapper}>
                                <View style={styles.imageContainer}>
                                    <Image 
                                        source={{ uri: item.pizza.immagine }} 
                                        style={styles.pizzaImage}
                                        resizeMode="cover"
                                    />
                                </View>
                            </View>
                        )}
                        
                        {/* Contenuto Testuale */}
                        <View style={styles.contentContainer}>
                            {/* Header: Nome e Prezzo */}
                            <View style={styles.itemHeader}>
                                <Text style={[styles.pizzaName, { color: themed.text.primary, flex: 1 }]}>
                                    {item.pizza.nome}
                                </Text>
                                <Text style={[styles.pizzaPrice, { color: themed.accent.secondary }]}>
                                    € {(calcolaPrezzoUnitario(item) * item.quantita).toFixed(2)}
                                </Text>
                            </View>

                {/* Prezzo unitario */}
                <Text style={[styles.pizzaUnitPrice, { color: themed.text.tertiary }]}>
                    € {calcolaPrezzoUnitario(item).toFixed(2)} cad.
                </Text>

                {/* Riepilogo Ingredienti - SOLO PER PIZZE */}
                {item.pizza.categoria === 'Pizze' && (
                    <View style={styles.riepilogoContainer}>
                        {/* Ingredienti Base */}
                        {item.pizza.ingredienti && (
                            <Text style={[styles.ingredientiText, { color: themed.text.secondary }]}>
                                🍕 {item.pizza.ingredienti}
                            </Text>
                        )}
                        
                        {/* Impasto - SEMPRE */}
                        <Text style={[styles.personalizzazioneText, { color: themed.text.secondary }]}>
                            🌾 Impasto: {item.pizza.personalizzazioni?.impasto 
                                ? item.pizza.personalizzazioni.impasto.charAt(0).toUpperCase() + item.pizza.personalizzazioni.impasto.slice(1)
                                : 'Classico'}
                        </Text>
                        
                        {/* Cornicione - SEMPRE */}
                        <Text style={[styles.personalizzazioneText, { color: themed.text.secondary }]}>
                            🧀 Cornicione: {item.pizza.personalizzazioni?.cornicione 
                                ? item.pizza.personalizzazioni.cornicione.charAt(0).toUpperCase() + item.pizza.personalizzazioni.cornicione.slice(1)
                                : 'Normale'}
                        </Text>
                        
                        {/* Ingredienti Rimossi - SEMPRE */}
                        <Text style={[styles.personalizzazioneText, { color: themed.text.secondary }]}>
                            ➖ Ingredienti rimossi: {item.pizza.personalizzazioni?.ingredientiRimossi?.length > 0
                                ? item.pizza.personalizzazioni.ingredientiRimossi.join(', ')
                                : 'Nessuno'}
                        </Text>
                        
                        {/* Ingredienti Extra - SEMPRE */}
                        {item.pizza.personalizzazioni?.ingredientiExtra?.length > 0 ? (
                            <View>
                                <Text style={[styles.personalizzazioneText, { color: themed.text.secondary }]}>
                                    ➕ Ingredienti extra:
                                </Text>
                                {item.pizza.personalizzazioni.ingredientiExtra.map((extra: any, idx: number) => (
                                    <Text key={idx} style={[styles.personalizzazioneExtraText, { color: themed.text.secondary }]}>
                                        • {extra.nome} {extra.quantita > 1 ? `x${extra.quantita}` : ''}
                                    </Text>
                                ))}
                            </View>
                        ) : (
                            <Text style={[styles.personalizzazioneText, { color: themed.text.secondary }]}>
                                ➕ Ingredienti extra: Nessuno
                            </Text>
                        )}
                    </View>
                )}
                        </View>
                    </View>

                {/* Controlli - Layout diverso per Pizze vs Altri prodotti */}
                {item.pizza.categoria === 'Pizze' ? (
                    /* Fixed Bottom Bar per PIZZE */
                    <View style={[styles.bottomBar, { 
                        backgroundColor: themed.isDark ? 'rgba(40, 40, 40, 0.95)' : 'rgba(255, 107, 53, 0.95)',
                        borderTopColor: themed.isDark ? 'rgba(255, 107, 53, 0.3)' : 'rgba(255, 255, 255, 0.3)',
                    }]}>
                        {/* Controlli Quantità */}
                        <View style={styles.bottomQuantitySection}>
                            <TouchableOpacity
                                style={[styles.bottomQuantityBtn, { 
                                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                    opacity: item.quantita === 1 ? 0.5 : 1,
                                }]}
                                onPress={handleDecrement}
                                disabled={item.quantita === 1}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.bottomQuantityBtnText, { 
                                    color: themed.isDark ? '#fff' : '#2d1e14'
                                }]}>−</Text>
                            </TouchableOpacity>

                            <Animated.View style={[styles.bottomQuantityDisplay, {
                                transform: [{ scale: quantityAnim }],
                            }]}>
                                <Text style={[styles.bottomQuantityText, { 
                                    color: themed.isDark ? '#ff6b35' : '#fff'
                                }]}>
                                    {item.quantita}
                                </Text>
                            </Animated.View>

                            <TouchableOpacity
                                style={[styles.bottomQuantityBtn, { 
                                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                                }]}
                                onPress={handleIncrement}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.bottomQuantityBtnText, { 
                                    color: themed.isDark ? '#fff' : '#2d1e14'
                                }]}>+</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Pulsanti Azioni */}
                        <View style={styles.bottomActions}>
                            {item.pizza.personalizzazioni && (
                                <TouchableOpacity 
                                    style={[styles.bottomActionBtn, {
                                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                        flex: 1,
                                    }]}
                                    activeOpacity={0.7}
                                    onPress={() => {
                                        hapticFeedback.light();
                                        alert('Funzionalità in arrivo! 🚀');
                                    }}
                                >
                                    <Text style={[styles.bottomActionBtnText, { 
                                        color: themed.isDark ? '#fff' : '#2d1e14'
                                    }]}>
                                        ✏️ Modifica
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity 
                                style={[styles.bottomActionBtn, {
                                    backgroundColor: themed.isDark ? 'rgba(211, 47, 47, 0.8)' : 'rgba(180, 40, 40, 0.9)',
                                    flex: 1,
                                }]}
                                onPress={onRemove}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.bottomActionBtnText, { color: '#fff' }]}>
                                    🗑️ Rimuovi
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    /* Layout compatto per BEVANDE/DESSERT */
                    <View style={styles.compactControls}>
                        {/* Controlli Quantità Compatti */}
                        <View style={styles.compactQuantity}>
                            <TouchableOpacity
                                style={[styles.compactBtn, { 
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                    opacity: item.quantita === 1 ? 0.5 : 1,
                                }]}
                                onPress={handleDecrement}
                                disabled={item.quantita === 1}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.compactBtnText, { color: themed.text.primary }]}>−</Text>
                            </TouchableOpacity>

                            <Animated.View style={[styles.compactQtyDisplay, {
                                transform: [{ scale: quantityAnim }],
                            }]}>
                                <Text style={[styles.compactQtyText, { color: themed.accent.primary }]}>
                                    {item.quantita}
                                </Text>
                            </Animated.View>

                            <TouchableOpacity
                                style={[styles.compactBtn, { 
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }]}
                                onPress={handleIncrement}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.compactBtnText, { color: themed.text.primary }]}>+</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Pulsante Rimuovi Compatto */}
                        <TouchableOpacity 
                            style={[styles.compactRemoveBtn, {
                                backgroundColor: themed.isDark ? 'rgba(211, 47, 47, 0.7)' : 'rgba(244, 67, 54, 0.8)',
                            }]}
                            onPress={onRemove}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.compactRemoveBtnText}>🗑️</Text>
                        </TouchableOpacity>
                    </View>
                )}
                </PlatformGlass>
                </View>
            </View>
        </Animated.View>
    );
};

// Componente Pulsante Ordine Animato
const AnimatedOrderButton: React.FC<{
    onPress: () => void;
    themed: any;
}> = ({ onPress, themed }) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Pulse animation continua
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.05,
                    duration: 1200,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1200,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();

        return () => animation.stop();
    }, []);

    return (
        <TouchableOpacity style={styles.orderButton} onPress={onPress}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <PlatformGlass 
                    intensity={themed.glass.blur} 
                    tint={themed.blurTint} 
                    style={[
                        styles.orderButtonBlur,
                        {
                            backgroundColor: themed.accent.primary,
                            borderColor: themed.glass.border,
                        }
                    ]}
                >
                    <Text style={[styles.orderButtonText, { color: themed.isDark ? '#2d1e14' : '#faf8f5' }]}>
                        🍕 Invia ordine al tavolo
                    </Text>
                </PlatformGlass>
            </Animated.View>
        </TouchableOpacity>
    );
};

// Componente Totale Animato (count-up)
const AnimatedTotal: React.FC<{
    total: number;
    themed: any;
}> = ({ total, themed }) => {
    const displayValue = useRef(new Animated.Value(0)).current;
    const prevTotal = useRef(0);

    useEffect(() => {
        Animated.timing(displayValue, {
            toValue: total,
            duration: 600,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false, // Non possiamo usare native driver per interpolazioni numeriche
        }).start();
        prevTotal.current = total;
    }, [total]);

    const animatedTotal = displayValue.interpolate({
        inputRange: [0, total || 1],
        outputRange: ['0.00', total.toFixed(2)],
    });

    return (
        <PlatformGlass 
            intensity={80} 
            tint={themed.blurTint} 
            style={[
                styles.totaleBox,
                {
                    backgroundColor: themed.glass.background,
                    borderColor: themed.glass.border,
                }
            ]}
        >
            <Text style={[styles.totaleText, { color: themed.text.primary, ...themed.textShadow.sm }]}>
                💰 Totale: € {total.toFixed(2)}
            </Text>
        </PlatformGlass>
    );
};

// Componente Banner Promozionale Animato
const AnimatedPromoBanner: React.FC<{
    totale: number;
    themed: any;
}> = ({ totale, themed }) => {
    const slideAnim = useRef(new Animated.Value(-100)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const iconRotateAnim = useRef(new Animated.Value(0)).current;
    const glowAnim = useRef(new Animated.Value(0)).current;
    
    const hasReachedGoal = totale >= 50;

    // Entry animation
    useEffect(() => {
        Animated.spring(slideAnim, {
            toValue: 0,
            tension: 50,
            friction: 8,
            useNativeDriver: true,
        }).start();
    }, []);

    // Pulse animation continua
    useEffect(() => {
        const pulseAnimation = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.08,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );
        pulseAnimation.start();

        return () => pulseAnimation.stop();
    }, []);

    // Icon rotation animation
    useEffect(() => {
        const rotateAnimation = Animated.loop(
            Animated.timing(iconRotateAnim, {
                toValue: 1,
                duration: 3000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );
        rotateAnimation.start();

        return () => rotateAnimation.stop();
    }, []);

    // Glow animation quando si raggiunge l'obiettivo
    useEffect(() => {
        if (hasReachedGoal) {
            const glowAnimation = Animated.loop(
                Animated.sequence([
                    Animated.timing(glowAnim, {
                        toValue: 1,
                        duration: 1000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: false,
                    }),
                    Animated.timing(glowAnim, {
                        toValue: 0,
                        duration: 1000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: false,
                    }),
                ])
            );
            glowAnimation.start();

            return () => glowAnimation.stop();
        }
    }, [hasReachedGoal]);

    const iconRotate = iconRotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    const borderOpacity = glowAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.4, 0.8],
    });

    return (
        <Animated.View
            style={{
                transform: [
                    { translateY: slideAnim },
                ],
            }}
        >
            <PlatformGlass
                intensity={themed.glass.blur + 15}
                tint={themed.blurTint}
                style={[styles.promoBanner, {
                    backgroundColor: hasReachedGoal 
                        ? 'rgba(46, 213, 115, 0.2)' 
                        : themed.isDark 
                            ? 'rgba(255, 183, 77, 0.2)' 
                            : 'rgba(255, 107, 53, 0.15)',
                    borderColor: hasReachedGoal 
                        ? 'rgba(46, 213, 115, 0.4)' 
                        : themed.isDark 
                            ? 'rgba(255, 183, 77, 0.4)' 
                            : 'rgba(255, 107, 53, 0.3)',
                    borderWidth: hasReachedGoal ? 2.5 : 2,
                }]}
            >
                <Animated.View 
                    style={[
                        styles.promoIconContainer,
                        {
                            transform: [
                                { scale: pulseAnim },
                                { rotate: hasReachedGoal ? iconRotate : '0deg' },
                            ],
                        }
                    ]}
                >
                    <Text style={styles.promoIcon}>{hasReachedGoal ? '🎉' : '💰'}</Text>
                </Animated.View>
                <View style={styles.promoTextContainer}>
                    {hasReachedGoal ? (
                        <>
                            <Text style={[styles.promoTitle, { color: '#2ed573' }]}>
                                Hai diritto allo sconto! ✨
                            </Text>
                            <Text style={[styles.promoSubtitle, { color: '#2ed573' }]}>
                                Usa il codice <Text style={{ fontWeight: '900' }}>SCONTO5</Text> per risparmiare il 5%
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text style={[styles.promoTitle, { color: themed.accent.primary }]}>
                                5% di sconto con 50€ di spesa! 🔥
                            </Text>
                            <Text style={[styles.promoSubtitle, { color: themed.text.secondary }]}>
                                Ancora €{(50 - totale).toFixed(2)} per ottenere lo sconto
                            </Text>
                        </>
                    )}
                </View>
            </PlatformGlass>
        </Animated.View>
    );
};

const CarrelloScreen: React.FC = () => {
    const { carrello, rimuoviPizza, incrementaQuantita, decrementaQuantita, inviaOrdine, svuotaCarrello } = useCarrello();
    const { creaOrdine } = useOrdini();
    const { tavoloId } = useTavolo();
    const themed = useThemedStyles();
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [ordineId, setOrdineId] = useState<string>('');
    const [codiceSconto, setCodiceSconto] = useState<string>('');
    const [scontoApplicato, setScontoApplicato] = useState<{ codice: string; percentuale: number } | null>(null);
    const [screenFocusKey, setScreenFocusKey] = useState(0);

    // Animazioni per le sezioni
    const headerOpacity = useRef(new Animated.Value(0)).current;
    const headerTranslateY = useRef(new Animated.Value(-20)).current;
    const promoOpacity = useRef(new Animated.Value(0)).current;
    const promoTranslateY = useRef(new Animated.Value(30)).current;
    const listOpacity = useRef(new Animated.Value(0)).current;
    const listTranslateY = useRef(new Animated.Value(30)).current;
    const footerOpacity = useRef(new Animated.Value(0)).current;
    const footerTranslateY = useRef(new Animated.Value(30)).current;

    // Resetta le animazioni quando la schermata riceve il focus
    useFocusEffect(
        useCallback(() => {
            setScreenFocusKey(prev => prev + 1);
        }, [])
    );

    // Avvia le animazioni quando cambia screenFocusKey
    useEffect(() => {
        // Reset
        headerOpacity.setValue(0);
        headerTranslateY.setValue(-20);
        promoOpacity.setValue(0);
        promoTranslateY.setValue(30);
        listOpacity.setValue(0);
        listTranslateY.setValue(30);
        footerOpacity.setValue(0);
        footerTranslateY.setValue(30);

        // Avvia animazioni
        Animated.parallel([
            // Header (slide down)
            Animated.timing(headerOpacity, {
                toValue: 1,
                duration: 500,
                delay: 0,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(headerTranslateY, {
                toValue: 0,
                delay: 0,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
            // Banner promo
            Animated.timing(promoOpacity, {
                toValue: 1,
                duration: 600,
                delay: 100,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(promoTranslateY, {
                toValue: 0,
                delay: 100,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
            // Lista
            Animated.timing(listOpacity, {
                toValue: 1,
                duration: 600,
                delay: 200,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(listTranslateY, {
                toValue: 0,
                delay: 200,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
            // Footer (totale e checkout)
            Animated.timing(footerOpacity, {
                toValue: 1,
                duration: 600,
                delay: 300,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(footerTranslateY, {
                toValue: 0,
                delay: 300,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, [screenFocusKey]);

    // Funzione per calcolare il prezzo unitario con personalizzazioni
    const calcolaPrezzoUnitario = (item: any): number => {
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
            item.pizza.personalizzazioni.ingredientiExtra.forEach((extra: any) => {
                if (extra.prezzo) {
                    prezzoUnitario += extra.prezzo * extra.quantita;
                }
            });
        }
        
        return prezzoUnitario;
    };

    const totale = carrello.reduce((sum, item) => sum + calcolaPrezzoUnitario(item) * item.quantita, 0);
    
    // Fallback per i colori del gradiente (fix Android)
    const fallbackColors = ['#ffe4cc', '#ffd4a3', '#ffb366'] as const;
    const gradientColors: readonly [string, string, ...string[]] = themed.gradient || fallbackColors;
    
    // Codici sconto disponibili
    const codiciValidi = [
        { codice: 'SCONTO10', percentuale: 10, descrizione: '10% di sconto' },
        { codice: 'SCONTO5', percentuale: 5, descrizione: '5% di sconto', minSpesa: 20 },
        { codice: 'BENVENUTO', percentuale: 15, descrizione: '15% di benvenuto', minSpesa: 30 },
        { codice: 'PIZZA20', percentuale: 20, descrizione: '20% sulle pizze', minSpesa: 25 },
    ];
    
    // Calcola sconto
    const sconto = scontoApplicato ? (totale * scontoApplicato.percentuale) / 100 : 0;
    const totaleScontato = totale - sconto;

    const handleInviaOrdine = () => {
        if (carrello.length === 0) {
            hapticFeedback.error();
            Alert.alert('Carrello vuoto', 'Aggiungi almeno una pizza prima di ordinare.');
            return;
        }
        
        // Converto il carrello nel formato Ordine
        const pizzeOrdine = carrello.map(item => ({
            ...item.pizza,
            quantita: item.quantita,
        }));
        
        // Crea ordine nel sistema globale (con numero tavolo)
        const nuovoOrdineId = creaOrdine(pizzeOrdine, tavoloId || undefined, undefined, 'asporto');
        
        // Svuota carrello
        inviaOrdine();
        
        hapticFeedback.success();
        
        // Mostra modale di successo
        setOrdineId(nuovoOrdineId);
        setTimeout(() => {
            setShowSuccessModal(true);
        }, 300);
    };

    const handleRimuovi = (index: number) => {
        hapticFeedback.warning();
        rimuoviPizza(index);
    };

    const handleIncrementa = (index: number) => {
        hapticFeedback.light();
        incrementaQuantita(index);
    };

    const handleDecrementa = (index: number) => {
        hapticFeedback.light();
        decrementaQuantita(index);
    };

    const handleApplicaSconto = () => {
        const codice = codiceSconto.trim().toUpperCase();
        const codiceTrovato = codiciValidi.find(c => c.codice === codice);
        
        if (!codiceTrovato) {
            hapticFeedback.error();
            Alert.alert('❌ Codice non valido', 'Il codice sconto inserito non è valido.');
            return;
        }
        
        if (codiceTrovato.minSpesa && totale < codiceTrovato.minSpesa) {
            hapticFeedback.error();
            Alert.alert(
                '⚠️ Spesa minima non raggiunta', 
                `Questo codice richiede una spesa minima di €${codiceTrovato.minSpesa.toFixed(2)}`
            );
            return;
        }
        
        hapticFeedback.success();
        setScontoApplicato({ codice: codiceTrovato.codice, percentuale: codiceTrovato.percentuale });
    };
    
    const handleRimuoviSconto = () => {
        hapticFeedback.light();
        setScontoApplicato(null);
        setCodiceSconto('');
    };

    const handleSvuotaCarrello = () => {
        hapticFeedback.warning();
        Alert.alert(
            '⚠️ Svuota Carrello',
            'Sei sicuro di voler rimuovere tutti i prodotti dal carrello?',
            [
                {
                    text: 'Annulla',
                    style: 'cancel',
                    onPress: () => hapticFeedback.light(),
                },
                {
                    text: 'Svuota',
                    style: 'destructive',
                    onPress: () => {
                        hapticFeedback.success();
                        svuotaCarrello();
                        setScontoApplicato(null);
                        setCodiceSconto('');
                    },
                },
            ]
        );
    };

    return (
        <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            <Animated.View
                style={{
                    opacity: headerOpacity,
                    transform: [{ translateY: headerTranslateY }],
                }}
            >
                <PlatformGlass 
                    intensity={20} 
                    tint={themed.blurTint} 
                    style={[
                        styles.headerBlur,
                        {
                            backgroundColor: themed.glass.background,
                            borderColor: themed.glass.border,
                        }
                    ]}
                >
                    <View style={styles.headerContent}>
                        <View>
                            <Text style={[styles.title, { color: themed.text.primary, ...themed.textShadow.md }]}>
                                🛒 Il tuo carrello
                            </Text>
                            {tavoloId && (
                                <Text style={[styles.tavoloText, { color: themed.accent.primary }]}>
                                    📍 Tavolo {tavoloId}
                                </Text>
                            )}
                        </View>
                        {carrello.length > 0 && (
                            <TouchableOpacity
                                onPress={handleSvuotaCarrello}
                                style={[styles.clearButton, {
                                    backgroundColor: themed.isDark ? 'rgba(255, 59, 48, 0.15)' : 'rgba(255, 59, 48, 0.1)',
                                    borderColor: '#ff3b30',
                                }]}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.clearButtonText}>🗑️</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </PlatformGlass>
            </Animated.View>

            {/* Banner Promozionale Animato - Solo se ci sono prodotti */}
            {carrello.length > 0 && (
                <Animated.View
                    style={{
                        opacity: promoOpacity,
                        transform: [{ translateY: promoTranslateY }],
                    }}
                >
                    <AnimatedPromoBanner totale={totale} themed={themed} />
                </Animated.View>
            )}

            {carrello.length === 0 ? (
                <Animated.View
                    style={{
                        opacity: listOpacity,
                        transform: [{ translateY: listTranslateY }],
                    }}
                >
                    <PlatformGlass 
                        intensity={40} 
                        tint={themed.blurTint} 
                        style={[
                            styles.emptyBox,
                            {
                                backgroundColor: themed.glass.background,
                                borderColor: themed.glass.border,
                            }
                        ]}
                    >
                        <Text style={[styles.empty, { color: themed.text.secondary }]}>
                            Il carrello è vuoto.
                        </Text>
                    </PlatformGlass>
                </Animated.View>
            ) : (
                <Animated.View
                    style={{
                        flex: 1,
                        opacity: listOpacity,
                        transform: [{ translateY: listTranslateY }],
                    }}
                >
                    <FlatList
                    data={carrello}
                    keyExtractor={(item, idx) => item.pizza.id + '-' + idx}
                    renderItem={({ item, index }) => (
                        <AnimatedPizzaCard
                            item={item}
                            index={index}
                            themed={themed}
                            calcolaPrezzoUnitario={calcolaPrezzoUnitario}
                            onIncrement={() => handleIncrementa(index)}
                            onDecrement={() => handleDecrementa(index)}
                            onRemove={() => handleRimuovi(index)}
                        />
                    )}
                    ListFooterComponent={
                        <Animated.View
                            style={{
                                opacity: footerOpacity,
                                transform: [{ translateY: footerTranslateY }],
                            }}
                        >
                            {/* Codice Sconto */}
                            <PlatformGlass
                                intensity={themed.glass.blur + 10}
                                tint={themed.blurTint}
                                style={[styles.scontoContainer, {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }]}
                            >
                                <Text style={[styles.scontoTitle, { color: themed.text.primary }]}>
                                    🎁 Codice Sconto
                                </Text>
                                
                                {!scontoApplicato ? (
                                    <View style={styles.scontoInputRow}>
                                        <TextInput
                                            style={[styles.scontoInput, {
                                                backgroundColor: themed.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                                                borderColor: themed.glass.border,
                                                color: themed.text.primary,
                                            }]}
                                            placeholder="Inserisci codice"
                                            placeholderTextColor={themed.text.tertiary}
                                            value={codiceSconto}
                                            onChangeText={setCodiceSconto}
                                            autoCapitalize="characters"
                                            autoCorrect={false}
                                        />
                                        <TouchableOpacity
                                            style={[styles.scontoApplicaBtn, {
                                                backgroundColor: themed.accent.primary,
                                            }]}
                                            onPress={handleApplicaSconto}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={[styles.scontoApplicaBtnText, {
                                                color: themed.isDark ? '#2d1e14' : '#fff'
                                            }]}>
                                                Applica
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <View style={[styles.scontoApplicatoBox, {
                                        backgroundColor: 'rgba(46, 213, 115, 0.15)',
                                        borderColor: '#2ed573',
                                    }]}>
                                        <View style={styles.scontoApplicatoInfo}>
                                            <Text style={[styles.scontoApplicatoText, { color: '#2ed573' }]}>
                                                ✅ {scontoApplicato.codice}
                                            </Text>
                                            <Text style={[styles.scontoApplicatoPerc, { color: '#2ed573' }]}>
                                                -{scontoApplicato.percentuale}%
                                            </Text>
                                        </View>
                                        <TouchableOpacity onPress={handleRimuoviSconto}>
                                            <Text style={[styles.scontoRimuoviBtn, { color: themed.text.secondary }]}>
                                                ✕
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </PlatformGlass>

                            {/* Riepilogo Prezzi */}
                            {scontoApplicato && (
                                <PlatformGlass
                                    intensity={themed.glass.blur}
                                    tint={themed.blurTint}
                                    style={[styles.riepilogoBox, {
                                        backgroundColor: themed.glass.background,
                                        borderColor: themed.glass.border,
                                    }]}
                                >
                                    <View style={styles.riepilogoRow}>
                                        <Text style={[styles.riepilogoLabel, { color: themed.text.secondary }]}>
                                            Subtotale:
                                        </Text>
                                        <Text style={[styles.riepilogoValue, { color: themed.text.secondary }]}>
                                            €{totale.toFixed(2)}
                                        </Text>
                                    </View>
                                    <View style={styles.riepilogoRow}>
                                        <Text style={[styles.riepilogoLabel, { color: '#2ed573' }]}>
                                            Sconto ({scontoApplicato.percentuale}%):
                                        </Text>
                                        <Text style={[styles.riepilogoValue, { color: '#2ed573' }]}>
                                            -€{sconto.toFixed(2)}
                                        </Text>
                                    </View>
                                </PlatformGlass>
                            )}

                            <AnimatedTotal total={totaleScontato} themed={themed} />
                            <AnimatedOrderButton onPress={handleInviaOrdine} themed={themed} />
                        </Animated.View>
                    }
                    contentContainerStyle={{ paddingBottom: 120 }}
                />
                </Animated.View>
            )}

            {/* Modale Successo - Ordine Inviato */}
            <Modal
                visible={showSuccessModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowSuccessModal(false)}
            >
                <TouchableOpacity 
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowSuccessModal(false)}
                >
                    <TouchableOpacity 
                        activeOpacity={1} 
                        onPress={(e) => e.stopPropagation()}
                        style={styles.modalContent}
                    >
                        <PlatformGlass
                            intensity={themed.glass.blur + 20}
                            tint={themed.blurTint}
                            style={[
                                styles.modalInner,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            {/* Icona Successo */}
                            <View style={[styles.modalIcon, { backgroundColor: 'rgba(39, 174, 96, 0.15)' }]}>
                                <Text style={styles.modalIconText}>🎉</Text>
                            </View>

                            {/* Titolo */}
                            <Text style={[styles.modalTitle, { color: themed.text.primary }]}>
                                Ordine Inviato!
                            </Text>

                            {/* Descrizione */}
                            <Text style={[styles.modalDescription, { color: themed.text.secondary }]}>
                                Ordine <Text style={{ color: themed.accent.primary, fontWeight: 'bold' }}>#{ordineId}</Text> ricevuto con successo
                            </Text>
                            <Text style={[styles.modalDescription, { color: themed.text.secondary }]}>
                                Vai alla tab Cucina 🔥 per gestirlo!
                            </Text>

                            {/* Pulsante OK */}
                            <View style={styles.modalButtons}>
                                <TouchableOpacity
                                    style={[styles.modalButton, { flex: 1 }]}
                                    onPress={() => setShowSuccessModal(false)}
                                    activeOpacity={0.85}
                                >
                                    <View style={styles.buttonContainer}>
                                        <LinearGradient
                                            colors={['#27ae60', '#2ecc71'] as const}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={[StyleSheet.absoluteFill, { borderRadius: borderRadius.lg }]}
                                        />
                                        <View style={styles.modalButtonContent}>
                                            <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary, { color: '#fff' }]}>
                                                Perfetto!
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </PlatformGlass>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    headerBlur: {
        padding: 12,
        borderRadius: 16,
        marginTop: 32,
        marginBottom: 16,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        textAlign: 'center',
        letterSpacing: 1,
        fontFamily: 'System',
    },
    tavoloText: {
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        letterSpacing: 0.5,
        fontFamily: 'System',
        marginTop: 6,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    clearButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#ff3b30',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 4,
    },
    clearButtonText: {
        fontSize: 24,
    },
    emptyBox: {
        padding: 32,
        borderRadius: 16,
        marginTop: 32,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    empty: {
        fontSize: 16,
        textAlign: 'center',
        fontFamily: 'System',
    },
    pizzaItemWrapper: {
        marginBottom: 14,
        marginHorizontal: 4,
    },
    cardBorderFix: {
        borderRadius: 14,
        overflow: 'hidden',
        shadowColor: '#8b7355',
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
    },
    pizzaItem: {
        padding: 14,
        borderRadius: 14,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    mainContent: {
        flexDirection: 'row',
        gap: 12,
    },
    imageWrapper: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    imageContainer: {
        width: 90,
        height: 90,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        overflow: 'hidden',
    },
    pizzaImage: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    contentContainer: {
        flex: 1,
    },
    pizzaRefractionTop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
    },
    pizzaRefractionBottom: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: 'rgba(255, 183, 77, 0.3)',
    },
    pizzaRefractionLeft: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        width: 2,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    pizzaName: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    pizzaPrice: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    pizzaUnitPrice: {
        fontSize: 13,
        marginBottom: 8,
        fontFamily: 'System',
    },
    riepilogoContainer: {
        marginBottom: 12,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        gap: 6,
    },
    ingredientiText: {
        fontSize: 12,
        lineHeight: 18,
        fontFamily: 'System',
        fontStyle: 'italic',
    },
    personalizzazioneText: {
        fontSize: 12,
        lineHeight: 18,
        fontFamily: 'System',
        fontWeight: '600',
    },
    personalizzazioneExtraText: {
        fontSize: 12,
        lineHeight: 18,
        fontFamily: 'System',
        fontWeight: '500',
        marginLeft: 16,
    },
    bottomBar: {
        marginTop: 12,
        marginHorizontal: -14,
        marginBottom: -14,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderTopWidth: 2,
        gap: 10,
    },
    bottomQuantitySection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    bottomQuantityBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.4)',
    },
    bottomQuantityBtnText: {
        fontSize: 22,
        fontWeight: '900',
        fontFamily: 'System',
    },
    bottomQuantityDisplay: {
        minWidth: 50,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomQuantityText: {
        fontSize: 20,
        fontWeight: '900',
        fontFamily: 'System',
    },
    bottomActions: {
        flexDirection: 'row',
        gap: 10,
    },
    bottomActionBtn: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomActionBtnText: {
        fontSize: 14,
        fontWeight: '700',
        fontFamily: 'System',
        letterSpacing: 0.5,
    },
    compactControls: {
        marginTop: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    compactQuantity: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    compactBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
    },
    compactBtnText: {
        fontSize: 18,
        fontWeight: '700',
        fontFamily: 'System',
    },
    compactQtyDisplay: {
        minWidth: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    compactQtyText: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'System',
    },
    compactRemoveBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    compactRemoveBtnText: {
        fontSize: 18,
    },
    scontoContainer: {
        marginVertical: 16,
        marginHorizontal: 4,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    scontoTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
        fontFamily: 'System',
    },
    scontoInputRow: {
        flexDirection: 'row',
        gap: 10,
    },
    scontoInput: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1.5,
        fontSize: 15,
        fontWeight: '600',
        fontFamily: 'System',
    },
    scontoApplicaBtn: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scontoApplicaBtnText: {
        fontSize: 15,
        fontWeight: '700',
        fontFamily: 'System',
    },
    scontoApplicatoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        borderRadius: 12,
        borderWidth: 2,
    },
    scontoApplicatoInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    scontoApplicatoText: {
        fontSize: 15,
        fontWeight: '700',
        fontFamily: 'System',
    },
    scontoApplicatoPerc: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'System',
    },
    scontoRimuoviBtn: {
        fontSize: 24,
        fontWeight: '300',
        paddingHorizontal: 8,
    },
    riepilogoBox: {
        marginVertical: 8,
        marginHorizontal: 4,
        padding: 14,
        borderRadius: 14,
        borderWidth: 1.5,
        gap: 8,
    },
    riepilogoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    riepilogoLabel: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'System',
    },
    riepilogoValue: {
        fontSize: 15,
        fontWeight: '700',
        fontFamily: 'System',
    },
    totaleBox: {
        marginVertical: 18,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    totaleText: {
        fontSize: 19,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'System',
    },
    orderButton: {
        marginBottom: 100, // Spazio per tabs flottanti
        marginTop: 16,
    },
    orderButtonBlur: {
        padding: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    orderButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'System',
    },
    // Stili Modale
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
    },
    modalInner: {
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
        alignItems: 'center',
        borderWidth: 1,
    },
    modalIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    modalIconText: {
        fontSize: 48,
    },
    modalTitle: {
        fontSize: fontSize.xxl,
        fontWeight: fontWeight.bold,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    modalDescription: {
        fontSize: fontSize.md,
        textAlign: 'center',
        marginBottom: spacing.sm,
        lineHeight: 22,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: spacing.md,
        marginTop: spacing.lg,
        width: '100%',
    },
    modalButton: {
        borderRadius: borderRadius.lg,
    },
    buttonContainer: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        position: 'relative',
    },
    modalButtonContent: {
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalButtonText: {
        fontSize: fontSize.md,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
        letterSpacing: 0.5,
    },
    modalButtonTextPrimary: {
        fontWeight: '700',
        letterSpacing: 0.6,
    },
    // Stili Banner Promozionale
    promoBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 12,
        marginHorizontal: 4,
        padding: 14,
        borderRadius: 16,
        borderWidth: 2,
        gap: 12,
        overflow: 'hidden',
    },
    promoIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    promoIcon: {
        fontSize: 28,
    },
    promoTextContainer: {
        flex: 1,
        gap: 4,
    },
    promoTitle: {
        fontSize: 16,
        fontWeight: '800',
        fontFamily: 'System',
        letterSpacing: 0.3,
    },
    promoSubtitle: {
        fontSize: 13,
        fontWeight: '600',
        fontFamily: 'System',
        lineHeight: 18,
    },
});

export default CarrelloScreen;
