import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import bevandeData from '../assets/bevande.json';
import comboData from '../assets/combo.json';
import dessertData from '../assets/dessert.json';
import pizzeData from '../assets/pizze.json';
import { borderRadius, fontSize, fontWeight, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { useCarrello } from './carrello-context';
import { CartToast } from './cart-toast';
import { CategoriesBottomSheet } from './categories-bottom-sheet';
import { MastrociccoPizzaConstructor } from './mastrociccio-pizza-constructor';
import { usePreferiti } from './preferiti-context';
import { ScrollToTopButton } from './scroll-to-top-button';
import { SearchBar } from './search-bar';
import { PizzaCardSkeleton } from './skeleton-loader';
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

interface ComboItem {
    tipo: string;
    nome: string;
    prezzo: number;
}

interface Combo {
    id: number;
    nome: string;
    descrizione: string;
    immagine: string;
    prezzoOriginale: number;
    prezzoCombo: number;
    badge: string;
    categoria: string;
    items: ComboItem[];
}

interface Bevanda {
    id: number;
    nome: string;
    descrizione: string;
    prezzo: number;
    categoria: string;
    tipo: string;
    immagine: string;
    badge?: string;
}

interface Dessert {
    id: number;
    nome: string;
    descrizione: string;
    prezzo: number;
    categoria: string;
    tipo: string;
    immagine: string;
    badge?: string;
}

interface CategoryTab {
    id: string;
    label: string;
    emoji: string;
}

interface VisualFilter {
    id: string;
    label: string;
    emoji: string;
    color: string;
    keywords: string[];
}

// Componente Pulsante Preferito Animato
const AnimatedFavoriteButton: React.FC<{ 
    isPizzaPreferita: boolean; 
    onPress: (e: any) => void;
    blurIntensity: number;
    blurTint: 'light' | 'dark' | 'default';
}> = ({ isPizzaPreferita, onPress, blurIntensity, blurTint }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const animationRef = useRef<Animated.CompositeAnimation | null>(null);
    
    useEffect(() => {
        return () => {
            if (animationRef.current) {
                animationRef.current.stop();
            }
        };
    }, []);
    
    const handlePressIn = () => {
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.spring(scaleAnim, {
            toValue: 0.85,
            useNativeDriver: true,
            friction: 3,
        });
        animationRef.current.start();
    };
    
    const handlePressOut = () => {
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.sequence([
            Animated.spring(scaleAnim, {
                toValue: 1.15,
                useNativeDriver: true,
                friction: 3,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                useNativeDriver: true,
                friction: 3,
            })
        ]);
        animationRef.current.start();
    };
    
    return (
        <TouchableOpacity
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={1}
        >
            <Animated.View style={[
                styles.favoriteButtonWrapper,
                { transform: [{ scale: scaleAnim }] }
            ]}>
                {/* Gradiente animato sottile */}
                <View style={StyleSheet.absoluteFill}>
                <LinearGradient
                    colors={(isPizzaPreferita
                        ? ['rgba(255, 59, 48, 0.2)', 'rgba(255, 107, 53, 0.15)', 'rgba(255, 183, 77, 0.1)']
                        : ['rgba(255, 255, 255, 0.08)', 'rgba(255, 183, 77, 0.05)', 'rgba(255, 107, 53, 0.03)']
                    ) as const}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
                </View>
                
                {/* Glass Refraction Effect */}
                <View style={StyleSheet.absoluteFill}>
                    {/* Top highlight */}
                    <View style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 1.5,
                        backgroundColor: 'rgba(255, 255, 255, 0.5)',
                        borderTopLeftRadius: 18,
                        borderTopRightRadius: 18,
                    }} />
                    
                    {/* Bottom shadow */}
                    <View style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 1.5,
                        backgroundColor: 'rgba(0, 0, 0, 0.15)',
                        borderBottomLeftRadius: 18,
                        borderBottomRightRadius: 18,
                    }} />
                    
                    {/* Left edge */}
                    <View style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: 1,
                        backgroundColor: 'rgba(255, 255, 255, 0.4)',
                    }} />
                    
                    {/* Right edge */}
                    <View style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        right: 0,
                        width: 1,
                        backgroundColor: 'rgba(255, 255, 255, 0.4)',
                    }} />
                    
                    {/* Chromatic aberration */}
                    <View style={{
                        position: 'absolute',
                        top: 1,
                        left: '20%',
                        right: '20%',
                        height: 0.5,
                        backgroundColor: isPizzaPreferita
                            ? 'rgba(255, 59, 48, 0.3)'
                            : 'rgba(255, 183, 77, 0.25)',
                    }} />
                </View>
                
                <BlurView
                    intensity={blurIntensity}
                    tint={blurTint}
                    style={[
                        styles.favoriteButton,
                        {
                            backgroundColor: 'transparent',
                            borderColor: isPizzaPreferita
                                ? 'rgba(255, 59, 48, 0.6)'
                                : 'rgba(255, 183, 77, 0.4)',
                        }
                    ]}
                >
                    <Text style={{ fontSize: 18 }}>
                        {isPizzaPreferita ? '❤️' : '🤍'}
                    </Text>
                </BlurView>
            </Animated.View>
        </TouchableOpacity>
    );
};

// Componente Pulsante Carrello Animato
const AnimatedCartButton: React.FC<{ 
    quantitaCarrello: number; 
    onPress: (e: any) => void;
    isDark: boolean;
    blurIntensity: number;
    blurTint: 'light' | 'dark' | 'default';
    accentSecondary: string;
}> = ({ quantitaCarrello, onPress, isDark, blurIntensity, blurTint, accentSecondary }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const animationRef = useRef<Animated.CompositeAnimation | null>(null);
    
    useEffect(() => {
        return () => {
            if (animationRef.current) {
                animationRef.current.stop();
            }
        };
    }, []);
    
    const handlePressIn = () => {
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.spring(scaleAnim, {
            toValue: 0.85,
            useNativeDriver: true,
            friction: 3,
        });
        animationRef.current.start();
    };
    
    const handlePressOut = () => {
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.sequence([
            Animated.spring(scaleAnim, {
                toValue: 1.2,
                useNativeDriver: true,
                friction: 3,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                useNativeDriver: true,
                friction: 3,
            })
        ]);
        animationRef.current.start();
    };
    
    return (
        <TouchableOpacity 
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={1}
        >
            <Animated.View style={[
                styles.addToCartButtonWrapper,
                { transform: [{ scale: scaleAnim }] }
            ]}>
                {/* Gradiente animato sottile */}
                <View style={StyleSheet.absoluteFill}>
                <LinearGradient
                    colors={(quantitaCarrello > 0
                        ? ['rgba(255, 107, 53, 0.25)', 'rgba(255, 183, 77, 0.18)', 'rgba(255, 107, 53, 0.12)']
                        : ['rgba(255, 183, 77, 0.08)', 'rgba(255, 107, 53, 0.05)', 'rgba(255, 255, 255, 0.03)']
                    ) as const}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
                </View>
                
                {/* Glass Refraction Effect */}
                <View style={StyleSheet.absoluteFill}>
                    {/* Top highlight */}
                    <View style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 2,
                        backgroundColor: 'rgba(255, 255, 255, 0.5)',
                        borderTopLeftRadius: 22,
                        borderTopRightRadius: 22,
                    }} />
                    
                    {/* Bottom shadow */}
                    <View style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 2,
                        backgroundColor: 'rgba(0, 0, 0, 0.15)',
                        borderBottomLeftRadius: 22,
                        borderBottomRightRadius: 22,
                    }} />
                    
                    {/* Left edge */}
                    <View style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: 1.5,
                        backgroundColor: 'rgba(255, 255, 255, 0.45)',
                    }} />
                    
                    {/* Right edge */}
                    <View style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        right: 0,
                        width: 1.5,
                        backgroundColor: 'rgba(255, 255, 255, 0.45)',
                    }} />
                    
                    {/* Chromatic aberration Mastrociccio */}
                    <View style={{
                        position: 'absolute',
                        top: 1.5,
                        left: '15%',
                        right: '15%',
                        height: 0.6,
                        backgroundColor: 'rgba(255, 107, 53, 0.35)', // Arancione
                    }} />
                    <View style={{
                        position: 'absolute',
                        bottom: 1.5,
                        left: '15%',
                        right: '15%',
                        height: 0.6,
                        backgroundColor: 'rgba(220, 53, 34, 0.3)', // Rosso
                    }} />
                </View>
                
                <BlurView
                    intensity={blurIntensity}
                    tint={blurTint}
                    style={[
                        styles.addToCartButton,
                        {
                            backgroundColor: 'transparent',
                            borderColor: quantitaCarrello > 0
                                ? 'rgba(255, 107, 53, 0.7)'
                                : 'rgba(255, 183, 77, 0.4)',
                        }
                    ]}
                >
                    <Text style={styles.addToCartIcon}>🛒</Text>
                    {quantitaCarrello > 0 && (
                        <View style={[styles.quickAddBadge, { backgroundColor: accentSecondary }]}>
                            <Text style={[styles.quickAddBadgeText, { color: isDark ? '#2d1e14' : '#faf8f5' }]}>
                                {quantitaCarrello}
                            </Text>
                        </View>
                    )}
                </BlurView>
            </Animated.View>
        </TouchableOpacity>
    );
};

// Componente Gradiente Animato per sfondo
const AnimatedGradientBackground: React.FC<{ isDark: boolean }> = ({ isDark }) => {
    const colorShift = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(colorShift, {
                    toValue: 1,
                    duration: 10000,
                    useNativeDriver: false,
                }),
                Animated.timing(colorShift, {
                    toValue: 0,
                    duration: 10000,
                    useNativeDriver: false,
                }),
            ])
        );
        animation.start();

        return () => {
            animation.stop();
        };
    }, []);

    const color1 = colorShift.interpolate({
        inputRange: [0, 1],
        outputRange: isDark 
            ? ['rgba(139, 69, 19, 0.08)', 'rgba(178, 34, 34, 0.08)']  // Marrone → Rosso scuro
            : ['rgba(255, 107, 53, 0.08)', 'rgba(255, 183, 77, 0.08)'], // Arancione → Oro
    });

    const color2 = colorShift.interpolate({
        inputRange: [0, 1],
        outputRange: isDark
            ? ['rgba(178, 34, 34, 0.08)', 'rgba(205, 92, 92, 0.08)']   // Rosso scuro → Rosa scuro
            : ['rgba(255, 183, 77, 0.08)', 'rgba(255, 160, 122, 0.08)'], // Oro → Salmone
    });

    return (
        <Animated.View style={StyleSheet.absoluteFill}>
            <LinearGradient
                colors={[color1, color2, color1] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
        </Animated.View>
    );
};

// Componente Gradiente Animato per le card
const AnimatedCardGradient: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
    const colorAnim = useRef(new Animated.Value(0)).current;
    const animationRef = useRef<Animated.CompositeAnimation | null>(null);

    useEffect(() => {
        const timeout = setTimeout(() => {
            animationRef.current = Animated.loop(
                Animated.sequence([
                    Animated.timing(colorAnim, {
                        toValue: 1,
                        duration: 4000,
                        useNativeDriver: false,
                    }),
                    Animated.timing(colorAnim, {
                        toValue: 0,
                        duration: 4000,
                        useNativeDriver: false,
                    }),
                ])
            );
            animationRef.current.start();
        }, delay);

        return () => {
            clearTimeout(timeout);
            if (animationRef.current) {
                animationRef.current.stop();
            }
        };
    }, [delay]);

    // Anima i colori MASTROCICCIO: Arancione → Rosso → Bianco
    const color1 = colorAnim.interpolate({
        inputRange: [0, 0.25, 0.5, 0.75, 1],
        outputRange: [
            'rgba(255, 107, 53, 0.15)',  // Arancione Mastrociccio
            'rgba(255, 82, 44, 0.16)',   // Arancione-Rosso
            'rgba(220, 53, 34, 0.14)',   // Rosso Mastrociccio
            'rgba(255, 200, 180, 0.12)', // Rosso-Bianco (pesca)
            'rgba(255, 107, 53, 0.15)',  // Ritorno arancione
        ],
    });

    const color2 = colorAnim.interpolate({
        inputRange: [0, 0.25, 0.5, 0.75, 1],
        outputRange: [
            'rgba(220, 53, 34, 0.12)',   // Rosso Mastrociccio
            'rgba(255, 255, 255, 0.10)', // Bianco semitrasparente
            'rgba(255, 235, 220, 0.14)', // Bianco cremoso
            'rgba(255, 107, 53, 0.12)',  // Bianco-Arancione
            'rgba(220, 53, 34, 0.12)',   // Ritorno rosso
        ],
    });

    const color3 = colorAnim.interpolate({
        inputRange: [0, 0.25, 0.5, 0.75, 1],
        outputRange: [
            'rgba(255, 235, 220, 0.10)', // Bianco cremoso chiaro
            'rgba(255, 107, 53, 0.11)',  // Bianco-Arancione
            'rgba(255, 82, 44, 0.13)',   // Arancione-Rosso
            'rgba(220, 53, 34, 0.11)',   // Rosso
            'rgba(255, 235, 220, 0.10)', // Ritorno bianco
        ],
    });

    return (
        <>
            {/* Base gradient animato */}
            <Animated.View style={StyleSheet.absoluteFill}>
                <LinearGradient
                    colors={[color1, color2, color3] as const}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
            </Animated.View>
            
            {/* Shimmer overlay MASTROCICCIO per brillantezza extra */}
            <Animated.View
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    opacity: colorAnim.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [0.4, 0.9, 0.4],
                    }),
                }}
            >
                <LinearGradient
                    colors={[
                        'rgba(255, 255, 255, 0)',
                        'rgba(255, 107, 53, 0.12)',  // Arancione
                        'rgba(220, 53, 34, 0.15)',   // Rosso
                        'rgba(255, 255, 255, 0.18)', // Bianco brillante
                        'rgba(255, 107, 53, 0.12)',  // Arancione
                        'rgba(255, 255, 255, 0)',
                    ] as const}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                />
            </Animated.View>
        </>
    );
};

// Componente Blob Animato discreto
const AnimatedBlob: React.FC<{ delay: number; color: string; top: string; left: string }> = ({ delay, color, top, left }) => {
    const translateX = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(1)).current;
    const opacity = useRef(new Animated.Value(0.3)).current;
    const animationRef = useRef<Animated.CompositeAnimation | null>(null);

    useEffect(() => {
        const timeout = setTimeout(() => {
            animationRef.current = Animated.loop(
                Animated.sequence([
                    Animated.parallel([
                        Animated.timing(translateX, {
                            toValue: Math.random() * 40 - 20,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                        Animated.timing(translateY, {
                            toValue: Math.random() * 40 - 20,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                        Animated.timing(scale, {
                            toValue: 1.2,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                        Animated.timing(opacity, {
                            toValue: 0.5,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                    ]),
                    Animated.parallel([
                        Animated.timing(translateX, {
                            toValue: 0,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                        Animated.timing(translateY, {
                            toValue: 0,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                        Animated.timing(scale, {
                            toValue: 1,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                        Animated.timing(opacity, {
                            toValue: 0.3,
                            duration: 6000,
                            useNativeDriver: true,
                        }),
                    ]),
                ])
            );
            animationRef.current.start();
        }, delay);

        return () => {
            clearTimeout(timeout);
            if (animationRef.current) {
                animationRef.current.stop();
            }
        };
    }, [delay]);

    return (
        <Animated.View
            style={{
                position: 'absolute',
                width: 200,
                height: 200,
                borderRadius: 100,
                backgroundColor: color,
                top,
                left,
                transform: [{ translateX }, { translateY }, { scale }],
                opacity,
            }}
        />
    );
};

// Componente animato per pulsanti
const AnimatedButton: React.FC<{ children: React.ReactNode; onPress: () => void; style?: any }> = ({ children, onPress, style }) => {
    const scale = useRef(new Animated.Value(1)).current;
    const animationRef = useRef<Animated.CompositeAnimation | null>(null);

    useEffect(() => {
        return () => {
            // Cleanup: ferma l'animazione quando il componente viene smontato
            if (animationRef.current) {
                animationRef.current.stop();
            }
        };
    }, []);

    const handlePressIn = () => {
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.spring(scale, {
            toValue: 0.95,
            useNativeDriver: true,
            speed: 50,
            bounciness: 4,
        });
        animationRef.current.start();
    };

    const handlePressOut = () => {
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 50,
            bounciness: 4,
        });
        animationRef.current.start();
    };

    return (
        <TouchableOpacity
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={onPress}
            activeOpacity={0.9}
        >
            <Animated.View style={[style, { transform: [{ scale }] }]}>
                {children}
            </Animated.View>
        </TouchableOpacity>
    );
};

// Componente per animare l'entrata delle card
const AnimatedCard: React.FC<{ 
    children: React.ReactNode; 
    index: number;
    category?: string; // Aggiunto per resettare l'animazione quando cambia categoria
    focusKey?: number; // Aggiunto per resettare quando cambia tab
}> = ({ children, index, category, focusKey }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        // Reset animazioni
        fadeAnim.setValue(0);
        slideAnim.setValue(30);

        // Avvia animazioni
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                delay: index * 100, // Delay progressivo
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                delay: index * 100,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, [index, category, focusKey]); // Riesegui quando cambia categoria o focus

    return (
        <Animated.View
            style={{
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
            }}
        >
            {children}
        </Animated.View>
    );
};

const UnifiedMenu: React.FC = () => {
    const params = useLocalSearchParams<{ categoria?: string }>();
    const categoriaIniziale = params.categoria || 'Tutte';
    
    const [pizze, setPizze] = useState<Pizza[]>([]);
    const [combos, setCombos] = useState<Combo[]>([]);
    const [bevande, setBevande] = useState<Bevanda[]>([]);
    const [dessert, setDessert] = useState<Dessert[]>([]);
    const [selectedPizza, setSelectedPizza] = useState<Pizza | null>(null);
    const [selectedCombo, setSelectedCombo] = useState<Combo | null>(null);
    const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>(categoriaIniziale);
    const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSearchExpanded, setIsSearchExpanded] = useState(false);
    const [screenFocusKey, setScreenFocusKey] = useState(0); // Per triggare le animazioni
    const searchExpandAnim = useRef(new Animated.Value(0)).current;
    const { carrello, aggiungiPizza, totale } = useCarrello();
    const { isPizzaPreferita, togglePreferito } = usePreferiti();
    const themed = useThemedStyles();
    
    // Fallback per i colori del gradiente (fix Android)
    const fallbackColors = ['#ffe4cc', '#ffd4a3', '#ffb366'] as const;
    const gradientColors: readonly [string, string, ...string[]] = themed.gradient || fallbackColors;
    
    // Stati toast carrello
    const [showCartToast, setShowCartToast] = useState(false);
    const [lastAddedItem, setLastAddedItem] = useState<{ nome: string; prezzo: number } | null>(null);
    const [showCategoriesSheet, setShowCategoriesSheet] = useState(false);
    
    // Scroll to top button
    const [showScrollButton, setShowScrollButton] = useState(false);
    const flatListRef = useRef<FlatList>(null);
    
    // Resetta le animazioni quando la schermata riceve il focus (cambio tab)
    useFocusEffect(
        useCallback(() => {
            setScreenFocusKey(prev => prev + 1);
        }, [])
    );
    
    // Aggiorna la categoria selezionata quando cambiano i parametri
    useEffect(() => {
        if (params.categoria) {
            setSelectedCategory(params.categoria);
        }
    }, [params.categoria]);

    useEffect(() => {
        // Simula caricamento da API
        const timer = setTimeout(() => {
            setPizze(pizzeData);
            setCombos(comboData);
            setBevande(bevandeData);
            setDessert(dessertData);
            setIsLoading(false);
        }, 800);

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        // Anima l'espansione della search bar
        const animation = Animated.spring(searchExpandAnim, {
            toValue: isSearchExpanded ? 1 : 0,
            useNativeDriver: false,
            friction: 8,
            tension: 50,
        });
        animation.start();
        
        return () => {
            animation.stop();
        };
    }, [isSearchExpanded]);

    // Categorie complete
    const categories: CategoryTab[] = useMemo(() => {
        const uniqueCategories = Array.from(new Set(pizze.map(p => p.categoria).filter(Boolean)));
        
        const cats = [
            { id: 'Tutte', label: 'Tutte', emoji: '🍕' },
            { id: 'Combo', label: 'Combo', emoji: '🎁' },
            ...uniqueCategories.map(cat => ({
                id: cat!,
                label: cat!,
                emoji: cat === 'Pizze' ? '🍕' : 
                       cat === 'Focacce' ? '🥖' : 
                       cat === 'Calzone' ? '🥙' : 
                       cat === 'Antipasti' ? '🥗' : 
                       '🍴',
            })),
            { id: 'Bevande', label: 'Bevande', emoji: '🍺' },
            { id: 'Dessert', label: 'Dessert', emoji: '🍰' },
        ];
        
        return cats;
    }, [pizze]);

    // Categorie con colori e conteggi per il bottom sheet
    const categoriesWithData = useMemo(() => {
        const getCategoryColor = (id: string): string => {
            const colorMap: Record<string, string> = {
                'Tutte': '#ff6b35',
                'Pizze': '#ff6b35',
                'Combo': '#f39c12',
                'Focacce': '#e67e22',
                'Calzone': '#d35400',
                'Antipasti': '#8ac926',
                'Bevande': '#3498db',
                'Dessert': '#9b59b6',
            };
            return colorMap[id] || '#ff6b35';
        };

        const getCategoryCount = (id: string): number => {
            if (id === 'Tutte') return pizze.length + combos.length + bevande.length + dessert.length;
            if (id === 'Combo') return combos.length;
            if (id === 'Bevande') return bevande.length;
            if (id === 'Dessert') return dessert.length;
            return pizze.filter(p => p.categoria === id).length;
        };

        return categories.map(cat => ({
            id: cat.id,
            label: cat.label,
            emoji: cat.emoji,
            color: getCategoryColor(cat.id),
            count: getCategoryCount(cat.id),
        }));
    }, [categories, pizze, combos, bevande, dessert]);

    // Filtri per Pizze
    const pizzaFilters: VisualFilter[] = useMemo(() => [
        {
            id: 'vegetariana',
            label: 'Vegetariana',
            emoji: '🌱',
            color: '#2ecc71',
            keywords: ['funghi', 'verdure', 'zucchine', 'melanzane', 'peperoni', 'carciofi', 'pomodorini'],
        },
        {
            id: 'piccante',
            label: 'Piccante',
            emoji: '🌶️',
            color: '#e74c3c',
            keywords: ['piccante', 'salame piccante', 'peperoncino', 'nduja'],
        },
        {
            id: 'gourmet',
            label: 'Gourmet',
            emoji: '⭐',
            color: '#f39c12',
            keywords: ['prosciutto crudo', 'bufala', 'tartufo', 'porcini', 'salmone', 'speck'],
        },
        {
            id: 'economica',
            label: 'Sotto €7',
            emoji: '💰',
            color: '#3498db',
            keywords: [],
        },
    ], []);

    // Filtri per Bevande
    const bevandeFilters: VisualFilter[] = useMemo(() => [
        {
            id: 'analcoliche',
            label: 'Analcoliche',
            emoji: '🥤',
            color: '#3498db',
            keywords: ['acqua', 'coca', 'fanta', 'sprite', 'the', 'succo'],
        },
        {
            id: 'birre',
            label: 'Birre',
            emoji: '🍺',
            color: '#f39c12',
            keywords: ['birra', 'lager', 'ipa', 'weiss'],
        },
        {
            id: 'vini',
            label: 'Vini',
            emoji: '🍷',
            color: '#e74c3c',
            keywords: ['vino', 'rosso', 'bianco', 'prosecco', 'spumante'],
        },
        {
            id: 'cocktail',
            label: 'Cocktail',
            emoji: '🍹',
            color: '#9b59b6',
            keywords: ['spritz', 'mojito', 'negroni', 'aperol'],
        },
    ], []);

    // Filtri per Dessert
    const dessertFilters: VisualFilter[] = useMemo(() => [
        {
            id: 'cioccolato',
            label: 'Al Cioccolato',
            emoji: '🍫',
            color: '#8b4513',
            keywords: ['cioccolato', 'nutella', 'cacao', 'brownies'],
        },
        {
            id: 'frutta',
            label: 'Alla Frutta',
            emoji: '🍓',
            color: '#e74c3c',
            keywords: ['fragola', 'limone', 'frutta', 'frutti di bosco'],
        },
        {
            id: 'cremosi',
            label: 'Cremosi',
            emoji: '🍮',
            color: '#f39c12',
            keywords: ['tiramisu', 'panna', 'mascarpone', 'crema'],
        },
        {
            id: 'freddi',
            label: 'Freddi',
            emoji: '🍨',
            color: '#3498db',
            keywords: ['gelato', 'sorbetto', 'semifreddo', 'coppa'],
        },
    ], []);

    // Filtri per Focacce
    const focacceFilters: VisualFilter[] = useMemo(() => [
        {
            id: 'classica',
            label: 'Classiche',
            emoji: '🥖',
            color: '#e67e22',
            keywords: ['classica', 'rosmarino', 'olio', 'pomodorini'],
        },
        {
            id: 'farcita',
            label: 'Farcite',
            emoji: '🥪',
            color: '#f39c12',
            keywords: ['mortadella', 'burrata', 'crudo', 'prosciutto', 'stracchino'],
        },
        {
            id: 'pugliese',
            label: 'Pugliesi',
            emoji: '🇮🇹',
            color: '#27ae60',
            keywords: ['puccia', 'pugliese', 'caprese'],
        },
        {
            id: 'economica_focacce',
            label: 'Sotto €6',
            emoji: '💰',
            color: '#3498db',
            keywords: [],
        },
    ], []);

    // Filtri per Antipasti
    const antipastiFilters: VisualFilter[] = useMemo(() => [
        {
            id: 'fritti',
            label: 'Fritti',
            emoji: '🍟',
            color: '#f39c12',
            keywords: ['fritto', 'crocchè', 'panzerotti', 'olive ascolane', 'arancini'],
        },
        {
            id: 'formaggi',
            label: 'Formaggi',
            emoji: '🧀',
            color: '#e67e22',
            keywords: ['burrata', 'formaggi', 'tagliere'],
        },
        {
            id: 'vegetariani',
            label: 'Vegetariani',
            emoji: '🌱',
            color: '#27ae60',
            keywords: ['bruschette', 'melanzane', 'parmigiana', 'verdure'],
        },
        {
            id: 'da_condividere',
            label: 'Da Condividere',
            emoji: '👥',
            color: '#9b59b6',
            keywords: ['tagliere', 'miste'],
        },
    ], []);

    // Filtri per Calzone
    const calzoneFilters: VisualFilter[] = useMemo(() => [
        {
            id: 'classico_calzone',
            label: 'Classici',
            emoji: '🥙',
            color: '#e67e22',
            keywords: ['classico', 'funghi', 'prosciutto cotto'],
        },
        {
            id: 'piccante_calzone',
            label: 'Piccanti',
            emoji: '🌶️',
            color: '#e74c3c',
            keywords: ['piccante', 'salame'],
        },
        {
            id: 'vegetariano_calzone',
            label: 'Vegetariani',
            emoji: '🌱',
            color: '#27ae60',
            keywords: ['verdure', 'vegetariano'],
        },
    ], []);

    // Filtri dinamici in base alla categoria
    const visualFilters: VisualFilter[] = useMemo(() => {
        if (selectedCategory === 'Bevande') return bevandeFilters;
        if (selectedCategory === 'Dessert') return dessertFilters;
        if (selectedCategory === 'Focacce') return focacceFilters;
        if (selectedCategory === 'Antipasti') return antipastiFilters;
        if (selectedCategory === 'Calzone') return calzoneFilters;
        if (selectedCategory === 'Combo' || selectedCategory === 'Tutte') return [];
        return pizzaFilters;
    }, [selectedCategory, pizzaFilters, bevandeFilters, dessertFilters, focacceFilters, antipastiFilters, calzoneFilters]);

    // Reset filtri quando cambia categoria
    useEffect(() => {
        setSelectedFilters([]);
    }, [selectedCategory]);

    const toggleFilter = (filterId: string) => {
        hapticFeedback.selection();
        setSelectedFilters(prev => 
            prev.includes(filterId) 
                ? prev.filter(f => f !== filterId)
                : [...prev, filterId]
        );
    };

    const aggiungiAlCarrelloRapido = (pizza: Pizza, e: any) => {
        e.stopPropagation();
        hapticFeedback.medium();
        aggiungiPizza(pizza);
    };

    const handlePizzaPress = (pizza: Pizza) => {
        hapticFeedback.light();
        setSelectedPizza(pizza);
        setIsBottomSheetVisible(true);
    };

    const handleBottomSheetClose = () => {
        setIsBottomSheetVisible(false);
        setTimeout(() => setSelectedPizza(null), 300);
    };

    const handleAddFromBottomSheet = (pizza: Pizza, quantity: number) => {
        for (let i = 0; i < quantity; i++) {
            aggiungiPizza(pizza);
        }
        // Mostra toast
        setLastAddedItem({ nome: pizza.nome, prezzo: pizza.prezzo * quantity });
        setShowCartToast(true);
    };

    // Filtra le pizze con search, categoria e filtri visivi
    const pizzeFiltrate = useMemo(() => {
        let filtered = pizze;

        // Filtro per categoria (escludi categorie con handler separati)
        if (selectedCategory !== 'Tutte' && selectedCategory !== 'Combo' && selectedCategory !== 'Bevande' && selectedCategory !== 'Dessert') {
            filtered = filtered.filter(p => p.categoria === selectedCategory);
        }

        // Filtro per search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(p => 
                p.nome.toLowerCase().includes(query) || 
                p.ingredienti.toLowerCase().includes(query)
            );
        }

        // Filtri visivi
        if (selectedFilters.length > 0) {
            filtered = filtered.filter(pizza => {
                return selectedFilters.every(filterId => {
                    const filter = visualFilters.find(f => f.id === filterId);
                    if (!filter) return true;

                    // Filtro economico per pizze (prezzo < €7)
                    if (filter.id === 'economica') {
                        return pizza.prezzo < 7;
                    }

                    // Filtro economico per focacce (prezzo < €6)
                    if (filter.id === 'economica_focacce') {
                        return pizza.prezzo < 6;
                    }

                    // Altri filtri basati su keywords negli ingredienti
                    const ingredientiLower = pizza.ingredienti.toLowerCase();
                    return filter.keywords.some(keyword => ingredientiLower.includes(keyword));
                });
            });
        }

        return filtered;
    }, [pizze, selectedCategory, searchQuery, selectedFilters, visualFilters]);

    // Filtra le combo con search
    const comboFiltrate = useMemo(() => {
        let filtered = combos;

        // Filtro per search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(c => 
                c.nome.toLowerCase().includes(query) || 
                c.descrizione.toLowerCase().includes(query)
            );
        }

        return filtered;
    }, [combos, searchQuery]);

    // Filtra le bevande con search e filtri visivi
    const bevandeFiltrate = useMemo(() => {
        let filtered = bevande;

        // Filtro per search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(b => 
                b.nome.toLowerCase().includes(query) || 
                b.descrizione.toLowerCase().includes(query)
            );
        }

        // Filtri visivi per bevande
        if (selectedFilters.length > 0 && selectedCategory === 'Bevande') {
            filtered = filtered.filter(bevanda => {
                return selectedFilters.every(filterId => {
                    const filter = visualFilters.find(f => f.id === filterId);
                    if (!filter) return true;

                    // Filtro basato su keywords nel nome e descrizione
                    const testText = (bevanda.nome + ' ' + bevanda.descrizione).toLowerCase();
                    return filter.keywords.some(keyword => testText.includes(keyword));
                });
            });
        }

        return filtered;
    }, [bevande, searchQuery, selectedFilters, selectedCategory, visualFilters]);

    // Filtra i dessert con search e filtri visivi
    const dessertFiltrate = useMemo(() => {
        let filtered = dessert;

        // Filtro per search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(d => 
                d.nome.toLowerCase().includes(query) || 
                d.descrizione.toLowerCase().includes(query)
            );
        }

        // Filtri visivi per dessert
        if (selectedFilters.length > 0 && selectedCategory === 'Dessert') {
            filtered = filtered.filter(dessertItem => {
                return selectedFilters.every(filterId => {
                    const filter = visualFilters.find(f => f.id === filterId);
                    if (!filter) return true;

                    // Filtro basato su keywords nel nome e descrizione
                    const testText = (dessertItem.nome + ' ' + dessertItem.descrizione).toLowerCase();
                    return filter.keywords.some(keyword => testText.includes(keyword));
                });
            });
        }

        return filtered;
    }, [dessert, searchQuery, selectedFilters, selectedCategory, visualFilters]);

    // Lista combinata per categoria "Tutte"
    const tuttiGliElementi = useMemo(() => {
        if (selectedCategory !== 'Tutte') return [];
        
        const items: any[] = [];
        
        // Aggiungi tutte le pizze filtrate
        pizzeFiltrate.forEach(pizza => {
            items.push({ ...pizza, tipo: 'pizza' });
        });
        
        // Aggiungi tutte le combo filtrate
        comboFiltrate.forEach(combo => {
            items.push({ ...combo, tipo: 'combo' });
        });
        
        // Aggiungi tutte le bevande filtrate
        bevandeFiltrate.forEach(bevanda => {
            items.push({ ...bevanda, tipo: 'bevanda' });
        });
        
        // Aggiungi tutti i dessert filtrati
        dessertFiltrate.forEach(dessertItem => {
            items.push({ ...dessertItem, tipo: 'dessert' });
        });
        
        return items;
    }, [selectedCategory, pizzeFiltrate, comboFiltrate, bevandeFiltrate, dessertFiltrate]);

    return (
        <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            {/* Hybrid Background: Gradiente Animato + Blob discreti */}
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
                {/* Gradiente animato a colori sfumati */}
                <AnimatedGradientBackground isDark={themed.isDark} />
                
                {/* 2 Blob discreti per profondità */}
                <AnimatedBlob delay={0} color="rgba(255, 107, 53, 0.06)" top="25%" left="15%" />
                <AnimatedBlob delay={3000} color="rgba(255, 183, 77, 0.06)" top="65%" left="70%" />
            </View>

            {/* Header */}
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
                <View style={styles.headerContent}>
                    <View style={styles.headerLeft}>
                        <Image
                            source={require('../assets/images/logo.png')}
                            style={styles.headerLogo}
                            contentFit="contain"
                        />
                        <Text style={[styles.title, { color: themed.text.primary }]}>
                            Il Nostro Menù
                        </Text>
                    </View>
                    
                    {/* Search Button */}
                    <TouchableOpacity
                        onPress={() => {
                            hapticFeedback.light();
                            setIsSearchExpanded(true);
                        }}
                        activeOpacity={0.7}
                    >
                        <BlurView
                            intensity={themed.glass.blur}
                            tint={themed.blurTint}
                            style={[
                                styles.roundSearchButton,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            <Text style={{ fontSize: 24 }}>🔍</Text>
                        </BlurView>
                    </TouchableOpacity>
                </View>
            </BlurView>

            {/* Categories Container */}
            <View style={styles.searchCategoriesContainer}>
                {/* Tabs Categorie Scrollabili */}
                <Animated.View 
                    style={{ 
                        width: '100%',
                        opacity: isSearchExpanded ? searchExpandAnim.interpolate({
                            inputRange: [0, 0.5, 1],
                            outputRange: [1, 0.5, 1],
                        }) : 1,
                    }}
                >
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoriesScroll}
                    >
                            {/* Pulsante "Tutte le Categorie" Animato */}
                            <AnimatedButton
                                onPress={() => {
                                    hapticFeedback.medium();
                                    setShowCategoriesSheet(true);
                                }}
                                style={{}}
                            >
                                <BlurView
                                    intensity={themed.glass.blur + 5}
                                    tint={themed.blurTint}
                                    style={[
                                        styles.allCategoriesButton,
                                        {
                                            backgroundColor: 'rgba(255, 107, 53, 0.2)',
                                            borderColor: themed.accent.primary,
                                        }
                                    ]}
                                >
                                    <Text style={styles.allCategoriesIcon}>☰</Text>
                                </BlurView>
                            </AnimatedButton>

                            {categories.map((cat) => {
                                const isSelected = selectedCategory === cat.id;
                                return (
                                    <AnimatedButton
                                        key={cat.id}
                                        onPress={() => {
                                            hapticFeedback.light();
                                            setSelectedCategory(cat.id);
                                        }}
                                        style={{}}
                                    >
                                        <BlurView
                                            intensity={isSelected ? themed.glass.blur + 10 : themed.glass.blur}
                                            tint={themed.blurTint}
                                            style={[
                                                styles.categoryTab,
                                                {
                                                    backgroundColor: isSelected 
                                                        ? themed.accent.primary + '25'
                                                        : 'rgba(255, 255, 255, 0.08)',
                                                    borderColor: isSelected 
                                                        ? themed.accent.primary
                                                        : themed.glass.border,
                                                    borderWidth: isSelected ? 2.5 : 1.5,
                                                    shadowColor: isSelected ? themed.accent.primary : 'transparent',
                                                    shadowOffset: { width: 0, height: 3 },
                                                    shadowOpacity: isSelected ? 0.3 : 0,
                                                    shadowRadius: 6,
                                                    elevation: isSelected ? 3 : 0,
                                                }
                                            ]}
                                        >
                                            <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                                            <Text 
                                                style={[
                                                    styles.categoryLabel, 
                                                    { 
                                                        color: isSelected ? themed.accent.primary : themed.text.primary,
                                                        fontWeight: isSelected ? 'bold' : '600',
                                                    }
                                                ]}
                                            >
                                                {cat.label}
                                            </Text>
                                        </BlurView>
                                    </AnimatedButton>
                                );
                            })}
                        </ScrollView>
                    </Animated.View>
                </View>

                {/* Barra di ricerca espansa */}
                {isSearchExpanded && (
                    <Animated.View 
                        style={[
                            styles.expandedSearchContainerStandalone,
                            {
                                opacity: searchExpandAnim,
                                transform: [{
                                    scale: searchExpandAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [0.9, 1],
                                    })
                                }],
                            }
                        ]}
                    >
                        <SearchBar 
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder="Cerca pizza o ingredienti..."
                        />
                        <TouchableOpacity
                            onPress={() => {
                                hapticFeedback.light();
                                setIsSearchExpanded(false);
                                setSearchQuery('');
                            }}
                            style={styles.closeSearchButton}
                        >
                            <Text style={{ fontSize: 24, color: themed.text.secondary }}>✕</Text>
                        </TouchableOpacity>
                    </Animated.View>
                )}

            {/* Filtri Visivi */}
            <View style={styles.filtersSection}>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filtersScroll}
                >
                    {visualFilters.map((filter) => {
                        const isActive = selectedFilters.includes(filter.id);
                        return (
                            <AnimatedButton
                                key={filter.id}
                                onPress={() => toggleFilter(filter.id)}
                                style={{}}
                            >
                                <BlurView
                                    intensity={isActive ? themed.glass.blur + 10 : themed.glass.blur}
                                    tint={themed.blurTint}
                                    style={[
                                        styles.filterChip,
                                        {
                                            backgroundColor: isActive 
                                                ? filter.color + '25'
                                                : 'rgba(255, 255, 255, 0.08)',
                                            borderColor: isActive 
                                                ? filter.color
                                                : themed.glass.border,
                                            borderWidth: isActive ? 2 : 1.5,
                                            shadowColor: isActive ? filter.color : 'transparent',
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: isActive ? 0.25 : 0,
                                            shadowRadius: 5,
                                            elevation: isActive ? 2 : 0,
                                        }
                                    ]}
                                >
                                    <Text style={styles.filterEmoji}>{filter.emoji}</Text>
                                    <Text 
                                        style={[
                                            styles.filterLabel, 
                                            { 
                                                color: isActive ? filter.color : themed.text.secondary,
                                                fontWeight: isActive ? 'bold' : '600',
                                            }
                                        ]}
                                    >
                                        {filter.label}
                                    </Text>
                                </BlurView>
                            </AnimatedButton>
                        );
                    })}
                </ScrollView>
            </View>

            {/* Lista Pizze o Combo */}
            {isLoading ? (
                <View style={{ paddingHorizontal: spacing.lg }}>
                    <PizzaCardSkeleton />
                    <PizzaCardSkeleton />
                    <PizzaCardSkeleton />
                    <PizzaCardSkeleton />
                </View>
            ) : selectedCategory === 'Tutte' ? (
                <FlatList
                    ref={flatListRef}
                    data={tuttiGliElementi}
                    keyExtractor={(item) => `${item.tipo}-${item.id}`}
                    onScroll={(event) => {
                        const offsetY = event.nativeEvent.contentOffset.y;
                        setShowScrollButton(offsetY > 300);
                    }}
                    scrollEventThrottle={16}
                    renderItem={({ item, index }) => {
                        // Determina il tipo di elemento e renderizza di conseguenza
                        if (item.tipo === 'pizza') {
                            const carrelloItem = carrello.find(c => c.pizza.id === item.id);
                            const quantitaCarrello = carrelloItem?.quantita || 0;
                            
                            return (
                                <AnimatedCard index={index} category={selectedCategory} focusKey={screenFocusKey}>
                                    <TouchableOpacity 
                                        activeOpacity={0.9}
                                        onPress={() => handlePizzaPress(item)}
                                    >
                                        <View style={styles.liquidGlassWrapper}>
                                            <AnimatedCardGradient delay={item.id * 150} />
                                        
                                        <BlurView 
                                            intensity={themed.glass.blur + 10} 
                                            tint={themed.blurTint} 
                                            style={[
                                                styles.card,
                                                {
                                                    backgroundColor: themed.glass.background,
                                                    borderColor: themed.glass.border,
                                                    borderWidth: 1.5,
                                                }
                                            ]}
                                        >
                                        <View style={styles.cardContentMcDonalds}>
                                            {item.immagine && (
                                                <View style={styles.imageContainerMcDonalds}>
                                                    <Image
                                                        source={{ uri: item.immagine }}
                                                        style={styles.pizzaImageMcDonalds}
                                                        contentFit="cover"
                                                        transition={300}
                                                        placeholder={require('../assets/images/partial-react-logo.png')}
                                                    />
                                                    {item.badge && (
                                                        <View style={[styles.badgeMcDonalds, { backgroundColor: themed.accent.primary }]}>
                                                            <Text style={styles.badgeText}>{item.badge}</Text>
                                                        </View>
                                                    )}
                                                    
                                                    <View style={styles.favoriteOverlay}>
                                                        <AnimatedFavoriteButton
                                                            isPizzaPreferita={isPizzaPreferita(item.id)}
                                                            blurIntensity={themed.glass.blur + 8}
                                                            blurTint={themed.blurTint}
                                                            onPress={(e) => {
                                                                e.stopPropagation();
                                                                hapticFeedback.selection();
                                                                togglePreferito(item);
                                                            }}
                                                        />
                                                    </View>
                                                </View>
                                            )}
                                            
                                            <View style={styles.infoContainerMcDonalds}>
                                                <Text style={[styles.pizzaNameMcDonalds, { color: themed.text.primary }]} numberOfLines={1} ellipsizeMode="tail">
                                                    {item.nome}
                                                </Text>
                                                <Text style={[styles.pizzaPriceMcDonalds, { color: themed.accent.secondary }]}>
                                                    € {item.prezzo.toFixed(2)}
                                                </Text>
                                            </View>
                                        </View>
                                    </BlurView>
                                    </View>
                                </TouchableOpacity>
                                </AnimatedCard>
                            );
                        } else {
                            // Per combo, bevande e dessert, usiamo un layout simile
                            const prezzo = item.prezzoCombo || item.prezzo;
                            const descrizione = item.descrizione;
                            
                            return (
                                <AnimatedCard index={index} category={selectedCategory} focusKey={screenFocusKey}>
                                    <TouchableOpacity 
                                        activeOpacity={0.9}
                                        onPress={() => {
                                            hapticFeedback.medium();
                                            const convertedItem: Pizza = {
                                                id: item.id + (item.tipo === 'combo' ? 10000 : item.tipo === 'bevanda' ? 20000 : 30000),
                                                nome: item.nome,
                                                ingredienti: descrizione,
                                                prezzo: prezzo,
                                                categoria: item.tipo === 'combo' ? 'Combo' : item.tipo === 'bevanda' ? 'Bevande' : 'Dessert',
                                                immagine: item.immagine,
                                                badge: item.badge,
                                            };
                                            aggiungiPizza(convertedItem);
                                            setLastAddedItem({ nome: item.nome, prezzo: prezzo });
                                            setShowCartToast(true);
                                        }}
                                    >
                                        <View style={styles.liquidGlassWrapper}>
                                            <AnimatedCardGradient delay={item.id * 150} />
                                        
                                        <BlurView 
                                            intensity={themed.glass.blur + 10} 
                                            tint={themed.blurTint} 
                                            style={[
                                                styles.card,
                                                {
                                                    backgroundColor: themed.glass.background,
                                                    borderColor: item.tipo === 'combo' ? '#ff6b35' : themed.glass.border,
                                                    borderWidth: item.tipo === 'combo' ? 2 : 1.5,
                                                }
                                            ]}
                                        >
                                        <View style={styles.cardContentMcDonalds}>
                                            {item.immagine && (
                                                <View style={styles.imageContainerMcDonalds}>
                                                    <Image
                                                        source={{ uri: item.immagine }}
                                                        style={styles.pizzaImageMcDonalds}
                                                        contentFit="cover"
                                                        transition={300}
                                                        placeholder={require('../assets/images/partial-react-logo.png')}
                                                    />
                                                    {item.badge && (
                                                        <View style={[styles.badgeMcDonalds, { backgroundColor: themed.accent.primary }]}>
                                                            <Text style={styles.badgeText}>{item.badge}</Text>
                                                        </View>
                                                    )}
                                                </View>
                                            )}
                                            
                                            <View style={styles.infoContainerMcDonalds}>
                                                <Text style={[styles.pizzaNameMcDonalds, { color: themed.text.primary }]} numberOfLines={1} ellipsizeMode="tail">
                                                    {item.nome}
                                                </Text>
                                                <Text style={[styles.pizzaPriceMcDonalds, { color: themed.accent.secondary }]}>
                                                    € {prezzo.toFixed(2)}
                                                </Text>
                                            </View>
                                        </View>
                                    </BlurView>
                                    </View>
                                </TouchableOpacity>
                                </AnimatedCard>
                            );
                        }
                    }}
                    contentContainerStyle={{ paddingBottom: 200, paddingHorizontal: spacing.lg }}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={8}
                    maxToRenderPerBatch={10}
                    windowSize={11}
                    removeClippedSubviews={true}
                />
            ) : selectedCategory === 'Combo' ? (
                <FlatList
                    data={comboFiltrate}
                    keyExtractor={(item) => `combo-${item.id}`}
                    renderItem={({ item, index }) => {
                        return (
                            <AnimatedCard index={index} category="Combo" focusKey={screenFocusKey}>
                                <TouchableOpacity 
                                    activeOpacity={0.9}
                                    onPress={() => {
                                        hapticFeedback.medium();
                                        // Converti la combo in una pizza per il carrello
                                        const comboPizza: Pizza = {
                                            id: item.id + 10000, // Offset per evitare conflitti con ID pizze
                                            nome: item.nome,
                                            ingredienti: item.descrizione,
                                            prezzo: item.prezzoCombo,
                                            categoria: 'Combo',
                                            immagine: item.immagine,
                                            badge: item.badge,
                                        };
                                        aggiungiPizza(comboPizza);
                                        // Mostra toast
                                        setLastAddedItem({ nome: item.nome, prezzo: item.prezzoCombo });
                                        setShowCartToast(true);
                                    }}
                                >
                                    <View style={styles.liquidGlassWrapper}>
                                        <AnimatedCardGradient delay={item.id * 150} />
                                    
                                    <BlurView 
                                        intensity={themed.glass.blur + 10} 
                                        tint={themed.blurTint} 
                                        style={[
                                            styles.card,
                                            {
                                                backgroundColor: themed.glass.background,
                                                borderColor: '#ff6b35',
                                                borderWidth: 2,
                                            }
                                        ]}
                                    >
                                        <View style={styles.cardContentMcDonalds}>
                                            {/* Immagine Combo */}
                                            <View style={styles.imageContainerMcDonalds}>
                                                <Image
                                                    source={{ uri: item.immagine }}
                                                    style={styles.pizzaImageMcDonalds}
                                                    contentFit="cover"
                                                    transition={300}
                                                />
                                                {/* Badge risparmio */}
                                                <View style={[styles.badgeMcDonalds, { backgroundColor: '#ff6b35' }]}>
                                                    <Text style={styles.badgeText}>{item.badge}</Text>
                                                </View>
                                            </View>
                                            
                                            {/* Info Combo */}
                                            <View style={[styles.infoContainerMcDonalds, { paddingHorizontal: 12 }]}>
                                                <Text style={[styles.pizzaNameMcDonalds, { color: themed.text.primary, fontSize: 18 }]} numberOfLines={1}>
                                                    {item.nome}
                                                </Text>
                                                <Text style={[styles.comboDescription, { color: themed.text.secondary }]} numberOfLines={2}>
                                                    {item.descrizione}
                                                </Text>
                                                
                                                {/* Prezzi */}
                                                <View style={styles.comboPriceContainer}>
                                                    <Text style={[styles.comboPrezzoOriginale, { color: themed.text.tertiary }]}>
                                                        €{item.prezzoOriginale.toFixed(2)}
                                                    </Text>
                                                    <Text style={[styles.pizzaPriceMcDonalds, { color: '#27ae60', fontSize: 22 }]}>
                                                        €{item.prezzoCombo.toFixed(2)}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </BlurView>
                                </View>
                            </TouchableOpacity>
                            </AnimatedCard>
                        );
                    }}
                    contentContainerStyle={{ paddingBottom: 180, paddingHorizontal: spacing.lg }}
                    ListEmptyComponent={
                        <BlurView
                            intensity={themed.glass.blur}
                            tint={themed.blurTint}
                            style={[
                                styles.emptyState,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            <Text style={{ fontSize: 60, marginBottom: spacing.md }}>🎁</Text>
                            <Text style={[styles.emptyText, { color: themed.text.primary }]}>
                                Nessuna combo disponibile
                            </Text>
                        </BlurView>
                    }
                />
            ) : selectedCategory === 'Bevande' ? (
                <FlatList
                    data={bevandeFiltrate}
                    keyExtractor={(item) => `bevanda-${item.id}`}
                    renderItem={({ item, index }) => {
                        return (
                            <AnimatedCard index={index} category="Bevande" focusKey={screenFocusKey}>
                                <TouchableOpacity 
                                    activeOpacity={0.9}
                                    onPress={() => {
                                        hapticFeedback.medium();
                                        // Converti la bevanda in una pizza per il carrello
                                        const bevandaPizza: Pizza = {
                                            id: item.id + 20000, // Offset per bevande
                                            nome: item.nome,
                                            ingredienti: item.descrizione,
                                            prezzo: item.prezzo,
                                            categoria: 'Bevande',
                                            immagine: item.immagine,
                                            badge: item.badge,
                                        };
                                        aggiungiPizza(bevandaPizza);
                                        setLastAddedItem({ nome: item.nome, prezzo: item.prezzo });
                                        setShowCartToast(true);
                                    }}
                                >
                                    <View style={styles.liquidGlassWrapper}>
                                        <AnimatedCardGradient delay={item.id * 150} />
                                    
                                    <BlurView 
                                        intensity={themed.glass.blur + 10} 
                                        tint={themed.blurTint} 
                                        style={[
                                            styles.card,
                                            {
                                                backgroundColor: themed.glass.background,
                                                borderColor: themed.glass.border,
                                                borderWidth: 1.5,
                                            }
                                        ]}
                                    >
                                        <View style={styles.cardContentMcDonalds}>
                                            <View style={styles.imageContainerMcDonalds}>
                                                <Image
                                                    source={{ uri: item.immagine }}
                                                    style={styles.pizzaImageMcDonalds}
                                                    contentFit="cover"
                                                    transition={300}
                                                />
                                                {item.badge && (
                                                    <View style={[styles.badgeMcDonalds, { backgroundColor: '#1982c4' }]}>
                                                        <Text style={styles.badgeText}>{item.badge}</Text>
                                                    </View>
                                                )}
                                            </View>
                                            
                                            <View style={[styles.infoContainerMcDonalds, { paddingHorizontal: 12 }]}>
                                                <Text style={[styles.pizzaNameMcDonalds, { color: themed.text.primary }]} numberOfLines={1}>
                                                    {item.nome}
                                                </Text>
                                                <Text style={[styles.comboDescription, { color: themed.text.secondary }]} numberOfLines={1}>
                                                    {item.descrizione}
                                                </Text>
                                                <Text style={[styles.pizzaPriceMcDonalds, { color: themed.accent.secondary }]}>
                                                    €{item.prezzo.toFixed(2)}
                                                </Text>
                                            </View>
                                        </View>
                                    </BlurView>
                                </View>
                            </TouchableOpacity>
                            </AnimatedCard>
                        );
                    }}
                    contentContainerStyle={{ paddingBottom: 180, paddingHorizontal: spacing.lg }}
                    ListEmptyComponent={
                        <BlurView
                            intensity={themed.glass.blur}
                            tint={themed.blurTint}
                            style={[
                                styles.emptyState,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            <Text style={{ fontSize: 60, marginBottom: spacing.md }}>🍺</Text>
                            <Text style={[styles.emptyText, { color: themed.text.primary }]}>
                                Nessuna bevanda disponibile
                            </Text>
                        </BlurView>
                    }
                />
            ) : selectedCategory === 'Dessert' ? (
                <FlatList
                    data={dessertFiltrate}
                    keyExtractor={(item) => `dessert-${item.id}`}
                    renderItem={({ item, index }) => {
                        return (
                            <AnimatedCard index={index} category="Dessert" focusKey={screenFocusKey}>
                                <TouchableOpacity 
                                activeOpacity={0.9}
                                onPress={() => {
                                    hapticFeedback.medium();
                                    // Converti il dessert in una pizza per il carrello
                                    const dessertPizza: Pizza = {
                                        id: item.id + 30000, // Offset per dessert
                                        nome: item.nome,
                                        ingredienti: item.descrizione,
                                        prezzo: item.prezzo,
                                        categoria: 'Dessert',
                                        immagine: item.immagine,
                                        badge: item.badge,
                                    };
                                    aggiungiPizza(dessertPizza);
                                    setLastAddedItem({ nome: item.nome, prezzo: item.prezzo });
                                    setShowCartToast(true);
                                }}
                            >
                                <View style={styles.liquidGlassWrapper}>
                                    <AnimatedCardGradient delay={item.id * 150} />
                                    
                                    <BlurView 
                                        intensity={themed.glass.blur + 10} 
                                        tint={themed.blurTint} 
                                        style={[
                                            styles.card,
                                            {
                                                backgroundColor: themed.glass.background,
                                                borderColor: themed.glass.border,
                                                borderWidth: 1.5,
                                            }
                                        ]}
                                    >
                                        <View style={styles.cardContentMcDonalds}>
                                            <View style={styles.imageContainerMcDonalds}>
                                                <Image
                                                    source={{ uri: item.immagine }}
                                                    style={styles.pizzaImageMcDonalds}
                                                    contentFit="cover"
                                                    transition={300}
                                                />
                                                {item.badge && (
                                                    <View style={[styles.badgeMcDonalds, { backgroundColor: '#d946ef' }]}>
                                                        <Text style={styles.badgeText}>{item.badge}</Text>
                                                    </View>
                                                )}
                                            </View>
                                            
                                            <View style={[styles.infoContainerMcDonalds, { paddingHorizontal: 12 }]}>
                                                <Text style={[styles.pizzaNameMcDonalds, { color: themed.text.primary }]} numberOfLines={1}>
                                                    {item.nome}
                                                </Text>
                                                <Text style={[styles.comboDescription, { color: themed.text.secondary }]} numberOfLines={1}>
                                                    {item.descrizione}
                                                </Text>
                                                <Text style={[styles.pizzaPriceMcDonalds, { color: themed.accent.secondary }]}>
                                                    €{item.prezzo.toFixed(2)}
                                                </Text>
                                            </View>
                                        </View>
                                    </BlurView>
                                </View>
                            </TouchableOpacity>
                            </AnimatedCard>
                        );
                    }}
                    contentContainerStyle={{ paddingBottom: 180, paddingHorizontal: spacing.lg }}
                    ListEmptyComponent={
                        <BlurView
                            intensity={themed.glass.blur}
                            tint={themed.blurTint}
                            style={[
                                styles.emptyState,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            <Text style={{ fontSize: 60, marginBottom: spacing.md }}>🍰</Text>
                            <Text style={[styles.emptyText, { color: themed.text.primary }]}>
                                Nessun dessert disponibile
                            </Text>
                        </BlurView>
                    }
                />
            ) : (
                <FlatList
                    data={pizzeFiltrate}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => {
                        const carrelloItem = carrello.find(c => c.pizza.id === item.id);
                        const quantitaCarrello = carrelloItem?.quantita || 0;
                        
                        return (
                            <AnimatedCard index={index} category={selectedCategory} focusKey={screenFocusKey}>
                                <TouchableOpacity 
                                activeOpacity={0.9}
                                onPress={() => handlePizzaPress(item)}
                            >
                                {/* Liquid Glass Effect con Gradiente Animato */}
                                <View style={styles.liquidGlassWrapper}>
                                    {/* Gradiente animato con sfumature ricche */}
                                    <AnimatedCardGradient delay={item.id * 150} />
                                    
                                    
                                    <BlurView 
                                        intensity={themed.glass.blur + 10} 
                                        tint={themed.blurTint} 
                                        style={[
                                            styles.card,
                                            {
                                                backgroundColor: themed.glass.background,
                                                borderColor: themed.glass.border,
                                                borderWidth: 1.5,
                                            }
                                        ]}
                                    >
                                    {/* LAYOUT STILE McDONALD'S */}
                                    <View style={styles.cardContentMcDonalds}>
                                        {/* Immagine Pizza - Full Width */}
                                        {item.immagine && (
                                            <View style={styles.imageContainerMcDonalds}>
                                                <Image
                                                    source={{ uri: item.immagine }}
                                                    style={styles.pizzaImageMcDonalds}
                                                    contentFit="cover"
                                                    transition={300}
                                                    placeholder={require('../assets/images/partial-react-logo.png')}
                                                />
                                                {item.badge && (
                                                    <View style={[styles.badgeMcDonalds, { backgroundColor: themed.accent.primary }]}>
                                                        <Text style={styles.badgeText}>{item.badge}</Text>
                                                    </View>
                                                )}
                                                
                                                {/* Bottone Preferiti sovrapposto all'immagine */}
                                                <View style={styles.favoriteOverlay}>
                                                    <AnimatedFavoriteButton
                                                        isPizzaPreferita={isPizzaPreferita(item.id)}
                                                        blurIntensity={themed.glass.blur + 8}
                                                        blurTint={themed.blurTint}
                                                        onPress={(e) => {
                                                            e.stopPropagation();
                                                            hapticFeedback.selection();
                                                            togglePreferito(item);
                                                        }}
                                                    />
                                                </View>
                                            </View>
                                        )}
                                        
                                        {/* Info Pizza - Solo Nome e Prezzo */}
                                        <View style={styles.infoContainerMcDonalds}>
                                            <Text style={[styles.pizzaNameMcDonalds, { color: themed.text.primary }]} numberOfLines={1} ellipsizeMode="tail">
                                                {item.nome}
                                            </Text>
                                            <Text style={[styles.pizzaPriceMcDonalds, { color: themed.accent.secondary }]}>
                                                € {item.prezzo.toFixed(2)}
                                            </Text>
                                        </View>
                                    </View>
                                </BlurView>
                                </View>
                            </TouchableOpacity>
                            </AnimatedCard>
                        );
                    }}
                    contentContainerStyle={{ paddingBottom: 180, paddingHorizontal: spacing.lg }}
                    ListEmptyComponent={
                        <BlurView
                            intensity={themed.glass.blur}
                            tint={themed.blurTint}
                            style={[
                                styles.emptyState,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            <Text style={{ fontSize: 60, marginBottom: spacing.md }}>😔</Text>
                            <Text style={[styles.emptyText, { color: themed.text.primary }]}>
                                Nessuna pizza trovata
                            </Text>
                            <Text style={[styles.emptySubtext, { color: themed.text.secondary }]}>
                                Prova a modificare i filtri o la ricerca
                            </Text>
                        </BlurView>
                    }
                />
            )}

            {/* Mastrociccio Pizza Constructor */}
            <MastrociccoPizzaConstructor
                pizza={selectedPizza}
                isVisible={isBottomSheetVisible}
                onClose={handleBottomSheetClose}
                onAddToCart={handleAddFromBottomSheet}
            />

            {/* Cart Toast */}
            <CartToast
                visible={showCartToast}
                itemName={lastAddedItem?.nome || ''}
                itemCount={carrello.length}
                totalPrice={lastAddedItem?.prezzo || 0}
                onHide={() => setShowCartToast(false)}
            />

            {/* Bottom Sheet Categorie */}
            <CategoriesBottomSheet
                visible={showCategoriesSheet}
                categories={categoriesWithData}
                onSelectCategory={(categoryId) => {
                    setSelectedCategory(categoryId);
                    setShowCategoriesSheet(false);
                }}
                onClose={() => setShowCategoriesSheet(false)}
            />

            {/* Scroll to Top Button */}
            <ScrollToTopButton
                visible={showScrollButton}
                onPress={() => {
                    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
                }}
            />
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 40,
    },
    headerBlur: {
        paddingHorizontal: spacing.xl,
        paddingTop: 0,
        paddingBottom: spacing.sm,
        marginBottom: spacing.sm,
        borderBottomWidth: 1.5,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    headerLogo: {
        width: 32,
        height: 32,
        borderRadius: 8,
    },
    title: {
        fontSize: fontSize.xxxl,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
    },
    searchCategoriesContainer: {
        marginBottom: spacing.sm,
        marginTop: spacing.xs,
    },
    searchCategoriesRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        gap: spacing.sm,
    },
    roundSearchButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    expandedSearchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    expandedSearchContainerStandalone: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingTop: spacing.sm,
    },
    closeSearchButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    categoriesScroll: {
        gap: spacing.sm,
    },
    allCategoriesButton: {
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: borderRadius.lg,
        borderWidth: 2,
        marginLeft: spacing.md,
        marginRight: spacing.sm,
        overflow: 'hidden',
    },
    allCategoriesIcon: {
        fontSize: 22,
        color: '#ff6b35',
    },
    categoryTab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.xl,
        gap: spacing.xs,
        marginRight: spacing.sm,
        overflow: 'hidden',
    },
    categoryEmoji: {
        fontSize: 20,
    },
    categoryLabel: {
        fontSize: fontSize.md,
        fontFamily: 'System',
    },
    filtersSection: {
        marginBottom: spacing.lg,
    },
    filtersScroll: {
        paddingHorizontal: spacing.lg,
        gap: spacing.xs,
    },
    filterChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.lg,
        gap: spacing.xs,
        marginRight: spacing.xs,
        overflow: 'hidden',
    },
    filterEmoji: {
        fontSize: 18,
    },
    filterLabel: {
        fontSize: fontSize.sm,
        fontFamily: 'System',
    },
    liquidGlassWrapper: {
        marginBottom: spacing.md,
        marginHorizontal: 4,
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#ffb74d',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    card: {
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
    },
    // ==========================================
    // STILI McDONALD'S LAYOUT
    // ==========================================
    cardContentMcDonalds: {
        flexDirection: 'column',
    },
    imageContainerMcDonalds: {
        width: '100%',
        height: 180,
        position: 'relative',
        overflow: 'hidden',
    },
    pizzaImageMcDonalds: {
        width: '100%',
        height: '100%',
    },
    badgeMcDonalds: {
        position: 'absolute',
        top: 12,
        left: 12,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    favoriteOverlay: {
        position: 'absolute',
        top: 12,
        right: 12,
    },
    infoContainerMcDonalds: {
        padding: 12,
        gap: 4,
    },
    pizzaNameMcDonalds: {
        fontSize: fontSize.lg,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
    },
    pizzaPriceMcDonalds: {
        fontSize: fontSize.xl,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
    },
    
    // ==========================================
    // STILI COMBO
    // ==========================================
    comboDescription: {
        fontSize: fontSize.sm,
        lineHeight: 18,
        marginTop: 4,
        marginBottom: 8,
        fontFamily: 'System',
    },
    comboPriceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
        marginTop: 4,
    },
    comboPrezzoOriginale: {
        fontSize: fontSize.md,
        textDecorationLine: 'line-through',
        fontFamily: 'System',
    },
    
    // ==========================================
    // STILI VECCHI (MANTENUTI PER COMPATIBILITÀ)
    // ==========================================
    cardContent: {
        flexDirection: 'row',
        padding: 12,
        gap: spacing.md,
    },
    imageContainer: {
        width: 100,
        height: 100,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        position: 'relative',
    },
    pizzaImage: {
        width: '100%',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        top: 6,
        left: 6,
        paddingHorizontal: spacing.xs,
        paddingVertical: spacing.xs / 2,
        borderRadius: borderRadius.sm,
    },
    badgeText: {
        fontSize: fontSize.xs,
        fontWeight: fontWeight.bold,
        color: '#2d1e14',
        fontFamily: 'System',
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'space-between',
        minHeight: 100, // Altezza minima per simmetria con l'immagine
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.xs,
    },
    favoriteButtonWrapper: {
        width: 36,
        height: 36,
        borderRadius: 18,
        overflow: 'hidden',
    },
    favoriteButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        shadowColor: '#ff3b30',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    pizzaName: {
        fontSize: fontSize.lg,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
        lineHeight: 22,
    },
    pizzaIngredients: {
        fontSize: fontSize.sm,
        marginBottom: spacing.sm,
        fontFamily: 'System',
        lineHeight: 18,
        height: 36, // 2 righe fisse (18px * 2) per simmetria
    },
    footerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    pizzaPrice: {
        fontSize: fontSize.xl,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
    },
    addToCartButtonWrapper: {
        width: 44,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
    },
    addToCartButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        position: 'relative',
        overflow: 'hidden',
        shadowColor: '#ff6b35',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    addToCartIcon: {
        fontSize: 22,
    },
    quickAddBadge: {
        position: 'absolute',
        top: -6,
        right: -6,
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    quickAddBadgeText: {
        fontSize: fontSize.xs,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
    },
    emptyState: {
        padding: spacing.xxxl,
        borderRadius: borderRadius.xl,
        alignItems: 'center',
        marginTop: spacing.xl,
        borderWidth: 1.5,
        marginHorizontal: spacing.lg,
        overflow: 'hidden',
    },
    emptyText: {
        fontSize: fontSize.xl,
        fontWeight: fontWeight.bold,
        marginBottom: spacing.xs,
        fontFamily: 'System',
    },
    emptySubtext: {
        fontSize: fontSize.md,
        textAlign: 'center',
        fontFamily: 'System',
    },
});

export default UnifiedMenu;

