import { useFocusEffect } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { hapticFeedback } from '../utils/haptics';
import { useCarrello } from './carrello-context';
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

const STATI_LABEL: Record<StatoOrdine, string> = {
    ricevuto: 'Ricevuto',
    preparazione: 'In Preparazione',
    in_forno: 'In Forno',
    pronto: 'Pronto',
    in_consegna: 'In Consegna',
    completato: 'Completato',
};

// Componente Badge Stato Animato con Pulse
const AnimatedStatoBadge: React.FC<{
    stato: StatoOrdine;
    themed: any;
}> = ({ stato, themed }) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Pulse solo per stati attivi (non completato)
        let animation: Animated.CompositeAnimation | null = null;
        if (stato !== 'completato') {
            animation = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.1,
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
                styles.activeOrderStatus, 
                { 
                    backgroundColor: stato === 'completato' ? '#27ae60' + '30' : themed.accent.primary + '30',
                    borderColor: stato === 'completato' ? '#27ae60' : themed.accent.primary,
                    transform: [{ scale: pulseAnim }],
                }
            ]}
        >
            <Text style={{ fontSize: 14 }}>{STATI_EMOJI[stato]}</Text>
            <Text style={[styles.activeOrderStatusText, { 
                color: stato === 'completato' ? '#27ae60' : themed.accent.primary 
            }]}>
                {STATI_LABEL[stato]}
            </Text>
        </Animated.View>
    );
};

// Componente Ordine Attivo Animato
const AnimatedActiveOrder: React.FC<{
    ordine: any;
    index: number;
    themed: any;
    focusKey?: number;
}> = ({ ordine, index, themed, focusKey }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        // Reset animazioni
        fadeAnim.setValue(0);
        slideAnim.setValue(30);

        // Entry animation con stagger
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 400,
                delay: index * 100,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                delay: index * 100,
                tension: 100,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, [index, focusKey]);

    return (
        <Animated.View
            key={ordine.id}
            style={{
                opacity: fadeAnim,
                transform: [
                    { translateY: slideAnim },
                    { scale: fadeAnim },
                ],
            }}
        >
            <View style={styles.activeOrderWrapper}>
                <BlurView 
                    intensity={themed.glass.blur + 10}
                    tint={themed.blurTint}
                    style={[
                        styles.activeOrderItem,
                        {
                            backgroundColor: themed.glass.background,
                            borderColor: themed.glass.border,
                        }
                    ]}
                >
                    {/* REFRACTION LAYERS */}
                    <View style={styles.orderRefractionTop} />
                    <View style={styles.orderRefractionBottom} />
                    <View style={[styles.orderRefractionLeft, { backgroundColor: themed.isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 255, 255, 0.4)' }]} />
                    
                    <View style={styles.activeOrderHeader}>
                <Text style={[styles.activeOrderId, { color: themed.text.primary }]}>
                    🍕 {ordine.id}
                </Text>
                <AnimatedStatoBadge stato={ordine.stato} themed={themed} />
            </View>
            <Text style={[styles.activeOrderTotal, { color: themed.accent.secondary }]}>
                💰 Totale: € {ordine.totale.toFixed(2)}
            </Text>
                </BlurView>
            </View>
        </Animated.View>
    );
};

// Componente Ordine Completato Animato
const AnimatedCompletedOrder: React.FC<{
    item: any;
    index: number;
    themed: any;
    onRiordina: () => void;
    focusKey?: number;
}> = ({ item, index, themed, onRiordina, focusKey }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        // Reset animazioni
        fadeAnim.setValue(0);
        slideAnim.setValue(30);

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
    }, [index, focusKey]);

    const dataOrdine = new Date(item.timestamp);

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
            <View style={styles.ordineCardWrapper}>
                <BlurView 
                    intensity={themed.glass.blur + 10} 
                    tint={themed.blurTint} 
                    style={[
                        styles.ordineCard,
                        {
                            backgroundColor: themed.glass.background,
                            borderColor: themed.glass.border,
                        }
                    ]}
                >
                    {/* REFRACTION LAYERS */}
                    <View style={styles.orderRefractionTop} />
                    <View style={styles.orderRefractionBottom} />
                    <View style={[styles.orderRefractionLeft, { backgroundColor: themed.isDark ? 'rgba(255, 183, 77, 0.15)' : 'rgba(255, 255, 255, 0.4)' }]} />
                    
                    {/* Header */}
                <View style={styles.ordineHeader}>
                    <Text style={[styles.ordineId, { color: themed.text.primary }]}>
                        🍕 {item.id}
                    </Text>
                    <View style={[styles.statoContainer, { 
                        backgroundColor: '#27ae60' + '30',
                        borderColor: '#27ae60',
                    }]}>
                        <Text style={{ fontSize: 16 }}>{STATI_EMOJI[item.stato]}</Text>
                        <Text style={[styles.statoText, { color: '#27ae60' }]}>
                            {STATI_LABEL[item.stato]}
                        </Text>
                    </View>
                </View>

                {/* Data e Ora */}
                <Text style={[styles.ordineData, { color: themed.text.tertiary }]}>
                    📅 {dataOrdine.toLocaleDateString('it-IT')} • {dataOrdine.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                </Text>

                {/* Pizze */}
                <View style={styles.pizzeList}>
                    {item.pizze.map((pizza: any, idx: number) => (
                        <View key={idx} style={styles.pizzaRow}>
                            <Text style={[styles.pizzaNome, { color: themed.text.primary }]}>
                                {pizza.quantita}x {pizza.nome}
                            </Text>
                            <Text style={[styles.pizzaPrezzo, { color: themed.accent.secondary }]}>
                                € {(pizza.prezzo * pizza.quantita).toFixed(2)}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Totale */}
                <View style={styles.totaleRow}>
                    <Text style={[styles.totaleLabel, { color: themed.text.primary }]}>
                        💰 Totale
                    </Text>
                    <Text style={[styles.totaleValue, { color: themed.accent.secondary }]}>
                        € {item.totale.toFixed(2)}
                    </Text>
                </View>

                {/* Pulsante Riordina */}
                <TouchableOpacity 
                    style={[
                        styles.riordinaButton,
                        { 
                            backgroundColor: themed.accent.primary + '40',
                            borderColor: themed.accent.primary,
                        }
                    ]} 
                    onPress={onRiordina}
                    activeOpacity={0.7}
                >
                    <Text style={[styles.riordinaText, { color: themed.accent.primary }]}>
                        🔄 Riordina
                    </Text>
                </TouchableOpacity>
                </BlurView>
            </View>
        </Animated.View>
    );
};

const OrdiniScreen: React.FC = () => {
    const { ordini, ordiniAttivi } = useOrdini();
    const { aggiungiPizza } = useCarrello();
    const themed = useThemedStyles();
    const [screenFocusKey, setScreenFocusKey] = useState(0);
    
    // Fallback per i colori del gradiente (fix Android)
    const fallbackColors = ['#ffe4cc', '#ffd4a3', '#ffb366'] as const;
    const gradientColors: readonly [string, string, ...string[]] = themed.gradient || fallbackColors;

    // Resetta le animazioni quando la schermata riceve il focus
    useFocusEffect(
        useCallback(() => {
            setScreenFocusKey(prev => prev + 1);
        }, [])
    );

    const handleRiordina = (ordine: any) => {
        hapticFeedback.success();
        // Aggiungi tutte le pizze dell'ordine al carrello
        ordine.pizze.forEach((pizza: any) => {
            for (let i = 0; i < pizza.quantita; i++) {
                aggiungiPizza(pizza);
            }
        });
        Alert.alert(
            '✅ Aggiunto al Carrello!',
            `${ordine.pizze.length} ${ordine.pizze.length === 1 ? 'pizza è stata aggiunta' : 'pizze sono state aggiunte'} al carrello.`,
            [{ text: 'OK', style: 'default' }]
        );
    };

    return (
        <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            <BlurView 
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
                <Text style={[styles.title, { color: themed.text.primary, ...themed.textShadow.md }]}>
                    📋 Ordini inviati
                </Text>
            </BlurView>

            {/* Sezione Ordini in Corso */}
            {ordiniAttivi.length > 0 && (
                <BlurView 
                    intensity={themed.glass.blur} 
                    tint={themed.blurTint} 
                    style={[
                        styles.activeOrdersSection,
                        {
                            backgroundColor: themed.glass.background,
                            borderColor: themed.glass.border,
                        }
                    ]}
                >
                    <Text style={[styles.activeOrdersTitle, { color: themed.text.primary }]}>
                        🔥 Ordini in Corso
                    </Text>
                    {ordiniAttivi.map((ordine, index) => (
                        <AnimatedActiveOrder
                            key={ordine.id}
                            ordine={ordine}
                            index={index}
                            themed={themed}
                            focusKey={screenFocusKey}
                        />
                    ))}
                </BlurView>
            )}

            {ordini.length === 0 ? (
                <BlurView 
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
                        Nessun ordine inviato.
                    </Text>
                </BlurView>
            ) : (
                <>
                    {/* Titolo Ordini Completati */}
                    {ordini.filter(ordine => ordine.stato === 'completato').length > 0 && (
                        <BlurView 
                            intensity={themed.glass.blur} 
                            tint={themed.blurTint} 
                            style={[
                                styles.completedOrdersTitle,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            <Text style={[styles.completedTitle, { color: themed.text.primary }]}>
                                ✅ Ordini Completati
                            </Text>
                        </BlurView>
                    )}
                    
                    <FlatList
                        data={ordini.filter(ordine => ordine.stato === 'completato')}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item, index }) => (
                            <AnimatedCompletedOrder
                                item={item}
                                index={index}
                                themed={themed}
                                onRiordina={() => handleRiordina(item)}
                                focusKey={screenFocusKey}
                            />
                        )}
                        contentContainerStyle={{ paddingBottom: 120 }}
                    />
                </>
            )}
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
    // Sezione Ordini in Corso
    activeOrdersSection: {
        marginBottom: 16,
        marginHorizontal: 4,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    activeOrdersTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
        fontFamily: 'System',
    },
    activeOrderWrapper: {
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 12,
    },
    activeOrderItem: {
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    activeOrderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    activeOrderId: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    activeOrderStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        gap: 4,
    },
    activeOrderStatusText: {
        fontSize: 12,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    activeOrderTotal: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'System',
    },
    // Titolo Ordini Completati
    completedOrdersTitle: {
        marginBottom: 12,
        marginHorizontal: 4,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    completedTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'System',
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
    ordineCardWrapper: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 22,
        marginHorizontal: 4,
    },
    ordineCard: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1.5,
        shadowColor: '#8b7355',
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
        overflow: 'hidden',
    },
    orderRefractionTop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
    },
    orderRefractionBottom: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: 'rgba(255, 183, 77, 0.3)',
    },
    orderRefractionLeft: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        width: 2,
    },
    ordineBox: {
        marginBottom: 22,
        marginHorizontal: 4,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1.5,
        shadowColor: '#8b7355',
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
        overflow: 'hidden',
    },
    ordineId: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    statoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        borderWidth: 1.5,
        gap: 5,
    },
    pizzeList: {
        marginVertical: 8,
    },
    pizzaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    pizzaNome: {
        fontSize: 15,
        fontFamily: 'System',
        flex: 1,
    },
    pizzaPrezzo: {
        fontSize: 15,
        fontWeight: '600',
        fontFamily: 'System',
    },
    totaleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    totaleLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    totaleValue: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    riordinaText: {
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'System',
    },
    ordineHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    ordineTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    statoBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        borderWidth: 1.5,
        gap: 5,
    },
    statoText: {
        fontSize: 12,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    dataOrdine: {
        fontSize: 13,
        marginBottom: 12,
        fontFamily: 'System',
    },
    quantita: {
        fontSize: 15,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    pizzaItem: {
        fontSize: 16,
        marginBottom: 6,
        fontFamily: 'System',
    },
    divisore: {
        height: 1,
        marginVertical: 10,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    totale: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'System',
        flex: 1,
    },
    riordinaButton: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1.5,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 5,
    },
    riordinaButtonText: {
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
});

export default OrdiniScreen;
